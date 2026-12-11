import assert from "node:assert/strict";
import {test} from "node:test";
import {nextFestival} from "./next.mjs";

test("Spring Festival begins and ends at midnight in China", () => {
  const before = nextFestival("2027-02-05T15:59:59.999Z");
  assert.equal(before.china_date, "2027-02-06");
  assert.equal(before.seconds_until_start, 1);
  assert.equal(before.status, "upcoming");
  const start = nextFestival("2027-02-06T00:00:00+08:00");
  assert.equal(start.status, "ongoing");
  assert.equal(start.seconds_until_start, 0);
  assert.deepEqual(nextFestival("2027-02-05T16:00Z"), start);
  assert.deepEqual(nextFestival("2027-02-06T15:59:59.999Z"), start);
  assert.equal(nextFestival("2027-02-06T16:00Z").id, "lantern-festival");
  assert.equal(nextFestival("2027-02-06T16:00Z", "spring-festival").china_date, "2028-01-26");
});

test("coverage and input validation", () => {
  assert.equal(nextFestival("2036-01-01T00:00Z"), null);
  for (const invalid of ["2025-12-31T15:59Z", "2027-02-05T16:00", "2027-02-30T00:00Z", "invalid"]) {
    assert.throws(() => nextFestival(invalid), RangeError);
  }
  assert.throws(() => nextFestival("2027-01-01T00:00Z", "spring"), RangeError);
});
