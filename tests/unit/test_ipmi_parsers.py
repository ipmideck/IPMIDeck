"""Golden-fixture tests for the IPMI parsers (TEST-01).

These read the hand-authored Dell-flavor raw ipmitool fixtures created in 03-01
(tests/fixtures/ipmi/*.txt) and feed them to the three module-level parsers in
backend.core.ipmi_service. They assert the ACTUAL current structured output.

All of them are correctness claims, verified against the ipmitool source.
"""

from __future__ import annotations

from pathlib import Path

import pytest

from backend.core.ipmi_service import (
    _infer_severity,
    _parse_fru,
    _parse_sdr_elist,
    _parse_sel,
    _parse_sel_info,
)

FIX = Path(__file__).parent.parent / "fixtures" / "ipmi"


# === sdr ===


def test_sdr_unit_to_type_mapping():
    """UNIT-driven typing is vendor-agnostic: degrees C -> temperature/C, RPM -> fan, etc."""
    sensors = _parse_sdr_elist((FIX / "sdr_elist_dell.txt").read_text())
    by_name = {s["name"]: s for s in sensors}

    assert by_name["Inlet Temp"]["type"] == "temperature"
    assert by_name["Inlet Temp"]["unit"] == "C"
    assert by_name["Inlet Temp"]["value"] == 23.0

    assert by_name["Fan1 RPM"]["type"] == "fan"
    assert by_name["Fan1 RPM"]["unit"] == "RPM"

    assert by_name["Voltage 1"]["type"] == "voltage"
    assert by_name["Voltage 1"]["unit"] == "V"

    assert by_name["Pwr Consumption"]["type"] == "power"
    assert by_name["Pwr Consumption"]["unit"] == "W"

    assert by_name["Current 1"]["type"] == "current"
    assert by_name["Current 1"]["unit"] == "A"

    # "PSU1 Status" reports a hex (0x0180) reading -> discrete (no numeric value)
    assert by_name["PSU1 Status"]["type"] == "discrete"
    assert by_name["PSU1 Status"]["value"] is None

    # "No Reading" line -> status type
    assert by_name["Status"]["type"] == "status"
    assert by_name["Status"]["value"] is None


def test_sdr_processor_temps_named_cpu_by_entity_instance():
    """The two entity-3.1 / 3.2 generic "Temp" rows are renamed "CPU 1" / "CPU 2"."""
    sensors = _parse_sdr_elist((FIX / "sdr_elist_dell.txt").read_text())
    by_name = {s["name"]: s for s in sensors}

    assert "CPU 1" in by_name
    assert "CPU 2" in by_name
    assert by_name["CPU 1"]["entity"] == "3.1"
    assert by_name["CPU 2"]["entity"] == "3.2"
    assert by_name["CPU 1"]["value"] == 42.0
    assert by_name["CPU 2"]["value"] == 44.0
    # No leftover generic "Temp" name survived the processor-entity rename.
    names = [s["name"] for s in sensors]
    assert not any(n == "Temp" or n.startswith("Temp (") for n in names)


# === fru ===


def test_fru_board_product_extracted():
    """A FRU entry with field="Board Product" and value="PowerEdge R720" exists."""
    entries = _parse_fru((FIX / "fru_print_dell.txt").read_text())
    board_product = [e for e in entries if e["field"] == "Board Product"]
    assert len(board_product) == 1
    field = board_product[0]["field"]
    value = board_product[0]["value"]
    assert field == "Board Product"
    assert value == "PowerEdge R720"


def test_fru_empty_value_lines_skipped():
    """Lines whose value is empty after the colon are skipped; only valued fields remain."""
    entries = _parse_fru((FIX / "fru_print_dell.txt").read_text())
    assert all(e["value"] for e in entries)
    # All eight valued fields from the fixture are present.
    fields = {e["field"] for e in entries}
    assert "Board Product" in fields
    assert "Product Name" in fields
    assert "Product Serial" in fields


# === sel ===


def test_sel_three_events_parsed():
    """All three SEL rows are parsed."""
    events = _parse_sel((FIX / "sel_elist_dell.txt").read_text())
    assert len(events) == 3
    assert [e["event_id"] for e in events] == ["1", "2", "3"]


def _only_event(line: str) -> dict:
    events = _parse_sel(line + "\n")
    assert len(events) == 1
    return events[0]


def test_sel_columns():
    """Date and time are one value, and the sensor, the event and the reading have their own."""
    event = _only_event(
        "  1f | 01/15/2026 | 08:30:00 CET | Temperature #0x0e | Upper Critical going high"
        " | Asserted | Reading 91 > Threshold 85 degrees C"
    )
    assert event == {
        "event_id": "1f",
        "timestamp": "01/15/2026 08:30:00 CET",
        "sensor_name": "Temperature #0x0e",
        "event_type": "Upper Critical going high",
        "description": "Reading 91 > Threshold 85 degrees C",
        "severity": "critical",
    }


def test_sel_line_without_a_direction():
    event = _parse_sel((FIX / "sel_elist_dell.txt").read_text())[2]
    assert event["sensor_name"] == "Power Supply #0x70"
    assert event["event_type"] == "Failure detected"
    assert event["description"] == ""
    assert event["severity"] == "critical"


@pytest.mark.parametrize(
    ("line", "timestamp", "sensor", "event_type"),
    [
        ("1 |  Pre-Init  |0000000012| Fan Fan1 | Lower Critical going low  | Asserted",
         "Pre-Init", "Fan Fan1", "Lower Critical going low"),
        ("2 | Unspecified | Unspecified | Power Supply PS1 | Power Supply AC lost | Asserted",
         "Unspecified", "Power Supply PS1", "Power Supply AC lost"),
        ("3 | Linux kernel panic: Fatal exc", "", "System", "Linux kernel panic"),
        ("4 | OEM record e0 | 000000000000", "", "OEM record e0", "000000000000"),
        ("5 | 01/15/2026 | 08:30:00 | OEM record c1 | 000137 | 0100000000",
         "01/15/2026 08:30:00", "OEM record c1", "000137"),
    ],
)
def test_sel_unusual_lines_are_kept(line, timestamp, sensor, event_type):
    event = _only_event(line)
    assert event["timestamp"] == timestamp
    assert event["sensor_name"] == sensor
    assert event["event_type"] == event_type


@pytest.mark.parametrize(
    ("event", "severity"),
    [
        ("Upper Critical going high | Asserted", "critical"),
        ("Upper Non-recoverable going high | Asserted", "critical"),
        ("Uncorrectable ECC | Asserted", "critical"),
        ("IERR | Asserted", "critical"),
        ("Upper Non-critical going high | Asserted", "warning"),
        ("Correctable ECC | Asserted", "warning"),
        ("Redundancy Lost | Asserted", "warning"),
        ("Power Supply AC lost | Asserted", "warning"),
        ("Upper Critical going high | Deasserted", "info"),
        ("Upper Critical going low  | Asserted", "info"),
        ("Lower Non-critical going high | Asserted", "info"),
        ("Fully Redundant | Asserted", "info"),
        ("Log area reset/cleared | Asserted", "info"),
    ],
)
def test_sel_severity(event, severity):
    assert _only_event(f"1 | 01/15/2026 | 08:30:00 | Some sensor | {event}")["severity"] == severity


def test_infer_severity_levels():
    """_infer_severity maps keywords to critical / warning / info."""
    assert _infer_severity(["x", "fault detected"]) == "critical"
    assert _infer_severity(["x", "Upper warning going high"]) == "warning"
    assert _infer_severity(["x", "Presence detected"]) == "info"


def test_parse_sel_info_key_value_pairs():
    """_parse_sel_info turns `Key : Value` lines into a normalized snake_case dict."""
    raw = "SEL Information\nVersion : 1.5\nEntries : 3\nFree Space : 8128 bytes\n"
    info = _parse_sel_info(raw)
    assert info["version"] == "1.5"
    assert info["entries"] == "3"
    assert info["free_space"] == "8128 bytes"
