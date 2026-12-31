import { describe, expect, it } from "vitest";
import { accepted, refusalText } from "@/lib/refusal";

describe("a write the server refused", () => {
  it("throws, with the reason the server gave", async () => {
    const answer = Promise.resolve({ success: false, error: "The BMC refused the command" });
    const refusal = await accepted(answer).catch((e) => e);
    expect(refusalText(refusal, "fallback")).toBe("The BMC refused the command");
  });

  it("passes an accepted answer through", async () => {
    await expect(accepted(Promise.resolve({ success: true, id: 7 }))).resolves.toEqual({
      success: true,
      id: 7,
    });
  });

  it.each([
    ["a bare code", { success: false, error: "out_of_range" }],
    ["no reason at all", { success: false }],
  ])("does not show %s to the user", async (_what, body) => {
    const refusal = await accepted(Promise.resolve(body)).catch((e) => e);
    expect(refusalText(refusal, "Could not save")).toBe("Could not save");
  });

  it("does not show a network error's own text", () => {
    expect(refusalText(new Error("API error: 500 Internal Server Error"), "Could not save")).toBe(
      "Could not save",
    );
  });
});
