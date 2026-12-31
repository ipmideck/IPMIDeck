import { afterEach, beforeEach, expect, it } from "vitest";
import { cleanup, render } from "@testing-library/react";
import { FanPilotStatusWidget } from "@/modules/fanpilot/widgets/FanPilotStatusWidget";
import { useConnectionStore } from "@/stores/connection-store";
import { useFanpilotStore } from "@/stores/fanpilot-store";

beforeEach(() => useConnectionStore.setState({ wsStatus: "connected" }));
afterEach(cleanup);

it("shows a fixed speed as manual, not as automatic", () => {
  useFanpilotStore.setState({
    statusByServer: { a: { enabled: false, profile: null, mode: "manual", speedPct: 35 } },
  });
  const { container } = render(<FanPilotStatusWidget serverId="a" />);
  expect(container.textContent).toContain("35%");
  expect(container.textContent).toMatch(/fanpilot\.modeManual|Manual/);
  expect(container.textContent).not.toMatch(/widget\.(bmcAuto|auto)|BMC Auto/);
});
