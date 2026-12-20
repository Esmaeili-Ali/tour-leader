import assert from "node:assert";
import { calcTotal } from "./pricing";
import { canUserCancel } from "./status";

const services = [
  { id: "a", price: 1_200_000 },
  { id: "b", price: 150_000 },
];
assert.equal(calcTotal(4_850_000, services, []), 4_850_000);
assert.equal(calcTotal(4_850_000, services, ["a", "b"]), 6_200_000);
assert.equal(calcTotal(4_850_000, services, ["b", "zzz"]), 5_000_000, "unknown ids ignored");

const now = new Date("2027-01-01T12:00:00Z");
const at = (days: number) => ({ departureAt: new Date(now.getTime() + days * 86_400_000) });
assert.equal(canUserCancel({ status: "CONFIRMED", tour: at(5) }, now), true, "exactly 5 days: allowed");
assert.equal(canUserCancel({ status: "CONFIRMED", tour: at(4.9) }, now), false, "inside cutoff");
assert.equal(canUserCancel({ status: "CANCELLED", tour: at(30) }, now), false, "already cancelled");

console.log("booking rules ok");
