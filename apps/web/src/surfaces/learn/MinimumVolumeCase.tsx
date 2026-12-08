import { useState } from "react";
import { compareMinimumVolume } from "@lab/engine";

const dollars = new Intl.NumberFormat("en-US", {
  style: "currency", currency: "USD", maximumFractionDigits: 0,
});
const money = (amount: number) => dollars.format(amount);

export function MinimumVolumeCase() {
  const [fee, setFee] = useState(35);
  const { rows, extraUnitCost } = compareMinimumVolume(fee);
  const [atDemand, atMinimum] = rows;
  const privateGain = atMinimum.buyer - atDemand.buyer;
  let verdict = "Either order gives the buyer the same payoff.";
  if (privateGain > 0) {
    verdict = `Ordering ${atMinimum.quantity} earns the buyer ${money(privateGain)} more.`;
  } else if (privateGain < 0) {
    verdict = `Ordering ${atDemand.quantity} earns the buyer ${money(-privateGain)} more.`;
  }

  return (
    <details className="minimum-volume-case">
      <summary>Buy the extra 50 units or pay the shortfall?</summary>
      <p>You have orders for {atDemand.quantity} substrates and a contract minimum of {atMinimum.quantity}.
        You can buy the extra 50 or pay the supplier a fee for each unit below the minimum.</p>
      <label>
        Fee per unit below the minimum{" "}
        <select value={fee} onChange={(event) => setFee(Number(event.target.value))}>
          {[35, 55, 65].map((amount) => <option key={amount} value={amount}>{money(amount)}</option>)}
        </select>
      </label>
      <div className="table-wrap">
        <table aria-label="Payoffs at each order quantity">
          <thead><tr><th scope="col">Order</th><th scope="col">Shortfall payment</th>
            <th scope="col">Buyer payoff</th><th scope="col">Supplier payoff</th><th scope="col">Joint payoff</th></tr></thead>
          <tbody>{rows.map((row) => (
            <tr key={row.quantity}><th scope="row">{row.quantity} units</th><td>{money(row.payment)}</td>
              <td>{money(row.buyer)}</td><td>{money(row.supplier)}</td><td>{money(row.joint)}</td></tr>
          ))}</tbody>
        </table>
      </div>
      <p aria-live="polite"><strong>{verdict}</strong> The buyer pays $50 to buy an extra unit
        and $5 to hold it. At {money(extraUnitCost)} the fee covers both.</p>
      <p>The supplier receives the entire shortfall payment. Ordering {atDemand.quantity} saves the
        pair {money(atDemand.joint - atMinimum.joint)} in production and holding costs at any of these fees.</p>
      <p>All quantities, prices and fees in this exercise are invented. It models only the shortfall payment.</p>
      <p>In November 2026, Arm disclosed a capacity reservation with minimum purchases and shortfall payments.
        The company also expected to recover part of its advances through future invoice credits tied to use
        of the reserved capacity.{" "}
        <a href="https://www.sec.gov/Archives/edgar/data/1973239/000197323926000142/R23.htm">Arm’s filing, subsequent events</a>
      </p>
    </details>
  );
}
