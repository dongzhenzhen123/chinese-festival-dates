import {readFileSync} from "node:fs";
import {parseArgs} from "node:util";
import {pathToFileURL} from "node:url";

const events = JSON.parse(readFileSync(new URL("festivals.json", import.meta.url), "utf8"));
const festivalIds = new Set(events.map(event => event.id));
const day = 86_400_000;

function instant(value) {
  const clock = /^(\d{4}-\d{2}-\d{2})T(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d{1,3})?)?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)$/;
  const match = clock.exec(value);
  const time = Date.parse(value);
  if (!match || !Number.isFinite(time) ||
      new Date(match[1] + "T00:00:00Z").toISOString().slice(0, 10) !== match[1]) {
    throw new RangeError("Use a valid ISO timestamp with Z or an explicit offset.");
  }
  return time;
}

export function nextFestival(asOf, id) {
  const time = instant(asOf);
  if (id !== undefined && !festivalIds.has(id)) {
    throw new RangeError("Choose a festival ID from " + [...festivalIds].join(", ") + ".");
  }
  if (time < Date.parse("2026-01-01T00:00:00+08:00")) {
    throw new RangeError("The dataset begins on January 1, 2026 in China.");
  }
  for (const event of events) {
    if (id !== undefined && event.id !== id) continue;
    const start = Date.parse(event.date + "T00:00:00+08:00");
    if (time >= start + day) continue;
    return {
      id: event.id, name: event.name, china_date: event.date,
      status: time >= start ? "ongoing" : "upcoming",
      seconds_until_start: Math.max(0, Math.ceil((start - time) / 1000)),
    };
  }
  return null;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const {values} = parseArgs({options: {at: {type: "string"}, festival: {type: "string"}}});
    const result = nextFestival(values.at ?? new Date().toISOString(), values.festival);
    console.log(JSON.stringify(result, null, 2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
