import { describe, expect, it } from "vitest";
import { compareMinimumVolume } from "./minimumVolume";

describe("minimum-volume example", () => {
  it.each([
    [35, 1_750, 13_250, 7_750],
    [55, 2_750, 12_250, 8_750],
    [65, 3_250, 11_750, 9_250],
  ])("moves a $%i shortfall fee from the buyer to the supplier", (fee, payment, buyer, supplier) => {
    const { rows, extraUnitCost } = compareMinimumVolume(fee);
    expect(extraUnitCost).toBe(55);
    expect(rows).toEqual([
      { quantity: 300, payment, buyer, supplier, joint: 21_000 },
      { quantity: 350, payment: 0, buyer: 12_250, supplier: 6_850, joint: 19_100 },
    ]);
  });
});
