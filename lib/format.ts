const TZ = "Asia/Tehran";
const num = new Intl.NumberFormat("fa-IR");
const dateFmt = new Intl.DateTimeFormat("fa-IR-u-ca-gregory", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: TZ,
});
const shortDateFmt = new Intl.DateTimeFormat("fa-IR-u-ca-gregory", {
  day: "numeric",
  month: "long",
  timeZone: TZ,
});
const dateTimeFmt = new Intl.DateTimeFormat("fa-IR-u-ca-gregory", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: TZ,
});

export const faNum = (n: number) => num.format(n);
export const toman = (n: number) => `${num.format(n)} تومان`;
export const faDate = (d: Date) => dateFmt.format(d);
export const faShortDate = (d: Date) => shortDateFmt.format(d);
export const faDateTime = (d: Date) => dateTimeFmt.format(d);

/** Nights/days label, e.g. «۳ شب و ۴ روز». */
export function durationLabel(from: Date, to: Date) {
  // Count calendar days in Tehran, not elapsed hours (07:00 → 19:00 two days later is 3 days).
  const ymd = (d: Date) => Date.parse(d.toLocaleDateString("en-CA", { timeZone: TZ }));
  const days = Math.max(1, Math.round((ymd(to) - ymd(from)) / 86_400_000) + 1);
  const nights = days - 1;
  return nights > 0 ? `${faNum(nights)} شب و ${faNum(days)} روز` : "یک‌روزه";
}

/** For <input type="datetime-local"> default values, in Tehran time. */
export function toLocalInput(d: Date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(d);
  const get = (t: string) => parts.find((p) => p.type === t)!.value;
  return `${get("year")}-${get("month")}-${get("day")}T${get("hour")}:${get("minute")}`;
}

/** Parse a datetime-local value as Tehran time (UTC+3:30, no DST since 2022). */
export function fromLocalInput(v: string) {
  return new Date(`${v}:00+03:30`);
}
