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
  // The rendered card title (`>title<`), then the closest tour link before it; ignores streamed RSC script copies.
  const at = list.indexOf(`>${title}<`);
  return at < 0 ? undefined : [...list.slice(0, at).matchAll(/href="\/tours\/([a-z0-9]+)"/g)].at(-1)?.[1];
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
const cform = html.split("<form").slice(1).find((f) => f.includes('name="bookingId"'));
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

// ---------- Tour leader ----------
const dt = (days, hour) => {
  const d = new Date(Date.now() + days * 86_400_000);
  return `${d.toISOString().slice(0, 10)}T${String(hour).padStart(2, "0")}:00`;
};
/** Posts the tour form (create or edit page) with an explicit submit intent. */
async function saveTourForm(page, fields, intent) {
  const html = await (await get(page)).text();
  const form = html.split("<form").slice(1).find((f) => f.includes('name="coverImage"'));
  const fd = new FormData();
  for (const [k, v] of hidden(form)) fd.append(k, v);
  for (const [k, v] of Object.entries(fields)) fd.append(k, v);
  fd.append("intent", intent);
  const r = await fetch(B + page, { method: "POST", body: fd, headers: { cookie, origin: B }, redirect: "manual" });
  return { location: r.headers.get("location"), body: r.status === 200 ? await r.text() : "" };
}
const title = `تور آزمایشی قشم ${Date.now() % 10000}`;
const tourFields = {
  title, description: "سه روز در جزیره‌ی قشم: دره‌ی ستاره‌ها، جنگل حرا و روستای لافت.",
  origin: "بندرعباس", destination: "قشم", stops: "لافت، هرمز",
  departureAt: dt(30, 8), returnAt: dt(32, 18), transportation: "لنج و ون",
  minCapacity: "4", maxCapacity: "6", basePrice: "۳۵۰۰۰۰۰", requirements: "کفش راحت",
  visibility: "PUBLIC", coverImage: "/tours/mesr.jpg",
  "days.0.title": "ورود", "days.0.description": "رسیدن به قشم",
  "services.0.title": "قایق‌سواری حرا", "services.0.description": "", "services.0.price": "400000",
};

cookie = "";
await submit("/login", { email: "user@demo.ir", password: "demo1234" });
ok((await get("/leader")).headers.get("location")?.endsWith("/dashboard"), "traveller cannot open leader panel");

cookie = "";
await submit("/login", { email: "leader@demo.ir", password: "demo1234" });
html = await (await get("/leader")).text();
ok(html.includes("تورهای من") && html.includes("پیش‌نویس"), "leader dashboard lists own tours incl. draft");

res = await saveTourForm("/leader/tours/new", { ...tourFields, returnAt: dt(29, 8) }, "publish");
ok(res.body.includes("بازگشت باید بعد از حرکت باشد"), "return-before-departure rejected");

res = await saveTourForm("/leader/tours/new", tourFields, "publish");
ok(res.location?.includes("saved=published"), "new tour saved and published");
const newTour = res.location?.match(/tour=([a-z0-9]+)/)?.[1];
ok((await (await get("/tours")).text()).includes(title), "published tour appears in public listing");
html = await (await get(`/tours/${newTour}`)).text();
ok(html.includes("قایق‌سواری حرا") && html.includes("لافت"), "detail shows service and stops");

// Ownership: leader 1 cannot open or overwrite leader 2's tour
const yazd = await tourIdByTitle("یزد، شهر بادگیرها");
ok((await get(`/leader/tours/${yazd}/edit`)).status === 404, "other leader's tour edit page is 404");
ok((await get(`/leader/tours/${yazd}`)).status === 404, "other leader's bookings page is 404");
const myEdit = await (await get(`/leader/tours/${newTour}/edit`)).text();
const efd = new FormData();
for (const [k, v] of hidden(myEdit.split("<form").slice(1).find((f) => f.includes('name="coverImage"')))) efd.append(k, k === "tourId" ? yazd : v);
for (const [k, v] of Object.entries(tourFields)) efd.append(k, v);
efd.append("intent", "save");
let rr = await fetch(`${B}/leader/tours/${newTour}/edit`, { method: "POST", body: efd, headers: { cookie, origin: B }, redirect: "manual" });
ok((await rr.text()).includes("متعلق به شما نیست"), "saving with a forged tourId is refused");

// A traveller books the new tour; the leader sees it
const leaderCookie = cookie;
cookie = "";
await submit("/login", { email: "user@demo.ir", password: "demo1234" });
res = await book(newTour, ["قایق‌سواری حرا"]);
ok(res.location?.includes("success=1"), "traveller books the new tour");
const travellerBooking = res.location?.match(/\/bookings\/([a-z0-9]+)/)?.[1];
const userCookie = cookie;
cookie = leaderCookie;
html = await (await get(`/leader/tours/${newTour}`)).text();
ok(html.includes("سارا") && html.includes("قایق‌سواری حرا"), "leader sees the passenger and chosen service");
html = await (await get("/leader")).text();
ok(/۱<!-- --> از <!-- -->۶/.test(html) || html.includes("۱ از ۶"), "dashboard shows 1 of 6 booked");

// Edit: price change keeps the booking snapshot; capacity cannot drop below bookings
res = await saveTourForm(`/leader/tours/${newTour}/edit`, { ...tourFields, basePrice: "9000000", minCapacity: "1", maxCapacity: "0" }, "save");
ok(res.body.includes("حداکثر ظرفیت"), "max capacity below bookings/min rejected");
res = await saveTourForm(`/leader/tours/${newTour}/edit`, { ...tourFields, basePrice: "9000000" }, "save");
ok(res.location?.includes("saved=saved"), "published tour edited");
cookie = userCookie;
html = await (await get(`/bookings/${travellerBooking}`)).text();
ok(html.includes("۳٬۵۰۰٬۰۰۰") && !html.includes("۹٬۰۰۰٬۰۰۰"), "existing booking keeps its price snapshot");

// Cancel the tour: its booking is cancelled too, and it leaves public discovery
cookie = leaderCookie;
html = await (await get(`/leader/tours/${newTour}`)).text();
const tform = html.split("<form").slice(1).find((f) => f.includes('name="tourId"') && f.includes("لغو تور"));
const tfd = new FormData(); for (const [k, v] of hidden(tform)) tfd.append(k, v);
await fetch(`${B}/leader/tours/${newTour}`, { method: "POST", body: tfd, headers: { cookie, origin: B }, redirect: "manual" });
ok((await (await get(`/leader/tours/${newTour}`)).text()).includes("این تور لغو شده"), "tour cancelled");
ok(!(await (await get("/tours")).text()).includes(title), "cancelled tour hidden from listing");
cookie = userCookie;
ok((await (await get(`/bookings/${travellerBooking}`)).text()).includes("تور لغو شد"), "traveller sees booking cancelled by leader");
