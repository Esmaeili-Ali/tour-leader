// Drives real forms over HTTP (progressive enhancement): reads hidden action fields, posts multipart.
const B = process.env.BASE_URL ?? "http://localhost:3000";
let cookie = "";
async function get(p) { const r = await fetch(B + p, { headers: { cookie }, redirect: "manual" }); return r; }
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
  const r = await fetch(B + page, { method: "POST", body: fd, headers: { cookie }, redirect: "manual" });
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
const saraCookie = cookie; cookie = "";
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
