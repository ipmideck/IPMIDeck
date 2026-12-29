"""The dashboard a new install starts with."""

from __future__ import annotations

from importlib import import_module

from backend.api.dashboard_routes import _default_layout

COLUMNS = 6


def test_the_starting_dashboard_fills_the_grid_without_overlaps():
    layout = _default_layout()
    cells = [
        (x, y)
        for w in layout
        for x in range(w["x"], w["x"] + w["w"])
        for y in range(w["y"], w["y"] + w["h"])
    ]
    rows = max(y for _x, y in cells) + 1
    assert sorted(cells) == [(x, y) for x in range(COLUMNS) for y in range(rows)]
    assert len({w["i"] for w in layout}) == len(layout)


def test_the_starting_dashboard_uses_widgets_that_exist():
    layout = _default_layout()
    for module_id in {w["module_id"] for w in layout}:
        module = import_module(f"backend.modules.{module_id}.manifest").module
        used = {w["widget_id"] for w in layout if w["module_id"] == module_id}
        assert used <= {w["id"] for w in module.widgets}
    assert "sensors-inside" in {w["widget_id"] for w in layout}
