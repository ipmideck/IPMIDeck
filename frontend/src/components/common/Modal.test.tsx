import { useState } from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import "@/i18n";
import { InfoTip } from "./InfoTip";
import { Modal } from "./Modal";

function Page({ onTap }: { onTap: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)}>Open it</button>
      <Modal open={open} onClose={() => setOpen(false)} title="New profile">
        <button onClick={onTap}>Under the text</button>
        <InfoTip name="Hysteresis">What it means</InfoTip>
      </Modal>
    </>
  );
}

it("closes the explanation before the window, and gives the focus back", async () => {
  const user = userEvent.setup();
  render(<Page onTap={vi.fn()} />);
  await user.click(screen.getByText("Open it"));
  await user.click(screen.getByRole("button", { name: /Hysteresis/ }));
  // The page behind a window takes no pointer, and this is drawn there.
  expect(screen.getByRole("tooltip")).toHaveClass("pointer-events-auto");
  // jsdom does not see that class, only what the page behind says.
  await userEvent.setup({ pointerEventsCheck: 0 }).click(screen.getByText("What it means"));
  expect(screen.getByRole("dialog")).toBeInTheDocument();

  await user.keyboard("{Escape}");
  expect(screen.queryByRole("tooltip")).toBeNull();
  expect(screen.getByRole("dialog")).toBeInTheDocument();

  await user.keyboard("{Escape}");
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  await waitFor(() => expect(screen.getByText("Open it")).toHaveFocus());
});
