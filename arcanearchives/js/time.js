// All display and input handling uses Europe/London, which switches between GMT and BST automatically.
export const TZ = "Europe/London";

export function formatLondon(iso) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: TZ, weekday: "short", day: "numeric", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit", timeZoneName: "short",
  }).format(new Date(iso));
}

function londonParts(date) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", {
    timeZone: TZ, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit",
  }).formatToParts(date).map((x) => [x.type, x.value]));
  return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute);
}

// Converts a <input type="datetime-local"> value (London wall-clock time) into a UTC ISO string.
export function londonLocalToISO(value) {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(value);
  if (!m) return null;
  const wall = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]);
  let guess = wall - (londonParts(new Date(wall)) - wall);
  guess = wall - (londonParts(new Date(guess)) - guess);
  return new Date(guess).toISOString();
}

// Converts a UTC ISO string to a datetime-local value in London time.
export function isoToLondonLocal(iso) {
  const d = new Date(londonParts(new Date(iso)));
  return d.toISOString().slice(0, 16);
}

export function withinHours(iso, hours, now = Date.now()) {
  const t = new Date(iso).getTime();
  return t >= now && t - now <= hours * 3600 * 1000;
}

export function relativeUntil(iso, now = Date.now()) {
  const mins = Math.max(0, Math.round((new Date(iso).getTime() - now) / 60000));
  if (mins < 60) return `in ${mins} minute${mins === 1 ? "" : "s"}`;
  const h = Math.round(mins / 60);
  if (h < 48) return `in ${h} hour${h === 1 ? "" : "s"}`;
  return `in ${Math.round(h / 24)} days`;
}
