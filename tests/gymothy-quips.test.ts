import { describe, expect, it } from "bun:test";
import { GYMOTHY_QUIPS, QUIP_COOLDOWN_MS, nextQuip } from "../src/lib/gymothyQuips";

describe("Gymothy pop-up quips", () => {
  it("shows the first quip straight away", () => {
    expect(nextQuip(null, null, 1000, 0)).toBe(0);
  });
  it("stays quiet during the cooldown so pop-ups do not nag", () => {
    expect(nextQuip(1000, 0, 1000 + QUIP_COOLDOWN_MS - 1, 0)).toBeNull();
    expect(nextQuip(1000, 0, 1000 + QUIP_COOLDOWN_MS, 0)).not.toBeNull();
  });
  it("never repeats the previous quip", () => {
    for (let last = 0; last < GYMOTHY_QUIPS.length; last++)
      for (const r of [0, 0.5, 0.999, 1]) expect(nextQuip(null, last, 0, r)).not.toBe(last);
  });
});
