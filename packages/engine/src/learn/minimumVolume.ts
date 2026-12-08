import { z } from "zod";
import fixture from "../../../../scenarios/06-minimum-volume.json";
import { buildWeightedNashLedger, type NashScenario } from "../model/weightedNash";

const partyFields = z.object({
  role: z.enum(["buyer", "supplier"]),
  parameters: z.record(z.string(), z.number()),
});
const base: NashScenario = {
  ...fixture,
  currency: z.literal("USD").parse(fixture.currency),
  participants: fixture.participants.map((party) => ({ ...party, ...partyFields.parse(party) })),
};
const buyer = base.participants.find((party) => party.role === "buyer")!;
const supplier = base.participants.find((party) => party.role === "supplier")!;

export function compareMinimumVolume(fee: number) {
  const scenario = {
    ...base,
    participants: base.participants.map((party) => ({
      ...party,
      parameters: { ...party.parameters, fee },
    })),
  };
  const demand = base.products[0].demand_mean;
  const minimum = buyer.parameters.minimum;
  const rows = [demand, minimum].map((quantity) => {
    const ledger = buildWeightedNashLedger(scenario, {
      [buyer.id]: [quantity],
      [supplier.id]: [quantity],
    });
    return {
      quantity,
      payment: fee * Math.max(minimum - quantity, 0),
      buyer: ledger.local[buyer.id],
      supplier: ledger.local[supplier.id],
      joint: ledger.global_utility,
    };
  });
  return { rows, extraUnitCost: buyer.parameters.unit_price + buyer.parameters.holding_cost };
}
