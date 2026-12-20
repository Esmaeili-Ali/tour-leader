// Drives real forms over HTTP (progressive enhancement): reads hidden action fields, posts multipart.
const B = process.env.BASE_URL ?? "http://localhost:3000";
let cookie = "";
async function get(p) { const r = await fetch(B + p, { headers: { cookie, origin: B }, redirect: "manual" }); return r; }
function hidden(html) {
  const out = []; for (const m of html.matchAll(/<input type="hidden" name="([^"]+)"(?: value="([^"]*)")?/g)) out.push([m[1].replace(/&amp;/g,"&"), (m[2]??"").replace(/&quot;/g,"\"").replace(/&amp;/g,"&")]);
  return out;
}
async function submit(page, fields, formIndex = 0) {
  const html = await (await get(page)).text();
  const forms = html.split("<form").slice(1);
  const fd = new FormData();
  const form = forms.find((f) => Object.keys(fields).every((k) => k === "next" || f.includes(`name="${k}"`))) ?? forms[formIndex];
  for (const [k, v] of hidden(form)) fd.append(k, v);
  for (const [k, v] of Object.entries(fields)) fd.append(k, v);
  const r = await fetch(B + page, { method: "POST", body: fd, headers: { cookie, origin: B }, redirect: "manual" });
  const sc = r.headers.get("set-cookie"); if (sc) cookie = sc.split(";")[0];
  return r;
}
const ok = (c, m) => { if (!c) { console.error("FAIL", m); process.exitCode = 1; } else console.log("ok  ", m); };

let r = await submit("/login", { email: "user@demo.ir", password: "wrong" });
ok(!cookie && (await r.text()).includes("ایمیل یا رمز عبور درست نیست"), "wrong password rejected");
r = await submit("/login", { email: "user@demo.ir", password: "demo1234" });
ok(cookie.startsWith("session=") && r.headers.get("location")?.includes("/dashboard"), "login sets cookie, redirects to dashboard");
let html = await (await get("/dashboard")).text();
ok(html.includes("سارا") && html.includes("کاشان و باغ فین"), "dashboard shows seeded booking");
const bid = html.match(/href="\/bookings\/([a-z0-9]+)"/)[1];
ok((await (await get(`/bookings/${bid}`)).text()).includes("ناهار"), "booking detail shows service snapshot");
r = await submit("/dashboard/profile", { firstName: "سارا", lastName: "محمدی", email: "user@demo.ir", phone: "۰۹۱۲۱۲۳۴۵۶۷", birthDate: "1996-04-12", gender: "FEMALE" });
ok(r.headers.get("location")?.includes("saved=1"), "profile save with Persian digits");
r = await submit("/dashboard/profile", { firstName: "سارا", lastName: "محمدی", email: "user@demo.ir", phone: "123", birthDate: "1996-04-12", gender: "FEMALE" });
ok((await r.text()).includes("۱۱ رقم"), "invalid phone rejected");

// Another user cannot read Sara's booking
cookie = "";
const email = `t${Date.now()}@example.com`;
r = await submit("/register", { firstName: "تست", lastName: "کاربر", email, password: "password123" });
ok(cookie && r.headers.get("location")?.includes("/dashboard"), "register logs in");
ok((await get(`/bookings/${bid}`)).status === 404, "other user's booking is 404");
html = await (await get("/dashboard")).text();
ok(html.includes("تکمیل کنید"), "incomplete profile warning shown");
cookie = "";
ok((await get("/dashboard")).headers.get("location")?.includes("/login?next=%2Fdashboard"), "guest redirected to login");
r = await submit("/login", { email: "user@demo.ir", password: "demo1234", next: "//evil.com" });
ok(r.headers.get("location")?.endsWith("/dashboard"), "open redirect blocked");

// ---------- Booking ----------
const tourIdByTitle = async (title) => {
  const list = await (await get("/tours")).text();
  return list.split("<article").find((a) => a.includes(title))?.match(/href="\/tours\/([a-z0-9]+)"/)?.[1];
};
/** Posts the booking form on a tour page; `services` are matched by their visible titles. */
async function book(tourId, serviceTitles = [], ck = cookie) {
  const html = await (await fetch(`${B}/tours/${tourId}`, { headers: { cookie: ck } })).text();
  const form = html.split("<form").slice(1).find((f) => f.includes("پرداخت آزمایشی"));
  if (!form) return { error: "no booking form" };
  const fd = new FormData();
  for (const [k, v] of hidden(form)) fd.append(k, v);
  for (const t of serviceTitles) {
    const label = form.split("<label").find((l) => l.includes(t));
    fd.append("service", label.match(/name="service" value="([^"]+)"/)[1]);
  }
  const r = await fetch(`${B}/tours/${tourId}`, { method: "POST", body: fd, headers: { cookie: ck, origin: B }, redirect: "manual" });
  return { location: r.headers.get("location"), body: r.status === 200 ? await r.text() : "" };
}
const seatsOnPage = async (id) => Number(((await (await get(`/tours/${id}`)).text()).match(/([۰-۹]+)(?:<!-- -->)? جای خالی/)?.[1] ?? "").replace(/[۰-۹]/g, (d) => d.charCodeAt(0) - 0x6f0));

const isfahan = await tourIdByTitle("اصفهان، نصف جهان");
const before = await seatsOnPage(isfahan);
let res = await book(isfahan, ["اتاق یک‌نفره", "بیمه‌ی مسافرتی تکمیلی"]);
ok(res.location?.includes("success=1"), "booking redirects to success page");
const newBooking = res.location?.match(/\/bookings\/([a-z0-9]+)/)?.[1];
html = await (await get(`/bookings/${newBooking}?success=1`)).text();
ok(html.includes("رزرو شما ثبت شد") && html.includes("۶٬۲۰۰٬۰۰۰"), "success page shows total 6,200,000");
ok((await seatsOnPage(isfahan)) === before - 1, "remaining seats decreased by one");
ok((await (await get("/dashboard")).text()).includes("اصفهان، نصف جهان"), "booking listed on dashboard");
html = await (await get(`/tours/${isfahan}`)).text();
ok(html.includes("این تور را رزرو کرده‌اید"), "tour page shows already-booked state");

// Cancel (Isfahan departs in 18 days → allowed)
html = await (await get(`/bookings/${newBooking}`)).text();
const cform = html.split("<form").slice(1).find((f) => f.includes("لغو رزرو"));
const cfd = new FormData(); for (const [k, v] of hidden(cform)) cfd.append(k, v);
await fetch(`${B}/bookings/${newBooking}`, { method: "POST", body: cfd, headers: { cookie, origin: B }, redirect: "manual" });
html = await (await get(`/bookings/${newBooking}`)).text();
ok(html.includes("لغوشده") && html.includes("این رزرو لغو شد"), "booking cancelled and kept in history");
ok((await seatsOnPage(isfahan)) === before, "cancelled booking frees the seat");

// Guest sees login prompt, leader cannot book
cookie = "";
ok((await (await get(`/tours/${isfahan}`)).text()).includes("برای رزرو وارد شوید"), "guest is asked to log in");
await submit("/login", { email: "leader@demo.ir", password: "demo1234" });
ok((await book(isfahan)).error === "no booking form", "leader has no booking form");

// Concurrency: 12 travellers race for the 7 free seats of the Mesr tour
const mesr = await tourIdByTitle("شب‌های کویر مصر");
const sessions = [];
for (let i = 4; i <= 15; i++) {
  cookie = "";
  await submit("/login", { email: `traveller${i}@demo.ir`, password: "demo1234" });
  sessions.push(cookie);
}
const results = await Promise.all(sessions.map((c) => book(mesr, [], c)));
const wins = results.filter((x) => x.location?.includes("success=1")).length;
const fulls = results.filter((x) => x.body?.includes("ظرفیت این تور تکمیل شده است") || x.error === "no booking form").length;
ok(wins === 7, `exactly 7 of 12 concurrent bookings succeeded (got ${wins})`);
ok(wins + fulls === 12, "the rest were refused as full");
