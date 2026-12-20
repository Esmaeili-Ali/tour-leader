import assert from "node:assert";
import { durationLabel } from "./format";
const d = (s: string) => new Date(s);
assert.equal(durationLabel(d("2027-01-10T07:00:00+03:30"), d("2027-01-10T21:00:00+03:30")), "یک‌روزه");
assert.equal(durationLabel(d("2027-01-10T07:00:00+03:30"), d("2027-01-12T19:00:00+03:30")), "۲ شب و ۳ روز");
assert.equal(durationLabel(d("2027-01-10T23:30:00+03:30"), d("2027-01-11T01:00:00+03:30")), "۱ شب و ۲ روز");
console.log("format ok");
