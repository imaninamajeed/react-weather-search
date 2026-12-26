import { describe, expect, it } from "vitest";
import { roundTicks } from "./chart-ticks";

describe("roundTicks", () => {
  it("lands on round steps that cover the values and their padding", () => {
    // The case that gave 22, 27, 32, 37, 40.
    expect(roundTicks([23.4, 29.6, 38.1], { pad: 1 })).toEqual([20, 25, 30, 35, 40]);
  });

  it("widens the step with the range, so there are only a handful of ticks", () => {
    expect(roundTicks([41, 98])).toEqual([40, 60, 80, 100]);
    expect(roundTicks([3, 7])).toEqual([3, 4, 5, 6, 7]);
    for (const [lo, hi] of [
      [0, 3],
      [1, 11],
      [-4, 13],
      [12, 45],
      [0, 61],
      [-20, 120],
    ]) {
      expect(roundTicks([lo, hi]).length).toBeLessThanOrEqual(7);
    }
  });

  it("respects a floor and still gives an axis when every value is the same", () => {
    expect(roundTicks([0, 3, 8], { floor: 0 })).toEqual([0, 2, 4, 6, 8]);
    expect(roundTicks([0, 0], { floor: 0 })).toEqual([0, 1]);
    expect(roundTicks([-6, -2], { pad: 1 })).toEqual([-8, -6, -4, -2, 0]);
  });

  it("gives nothing for no values", () => {
    expect(roundTicks([])).toEqual([]);
  });
});
