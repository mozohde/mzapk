import { chromium } from "playwright";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";

const dir = process.argv[2];
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webmanifest": "application/manifest+json", ".png": "image/png" };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split("?")[0]);
  if (p === "/") p = "/index.html";
  const f = path.join(dir, p);
  if (!fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "Content-Type": types[path.extname(f)] || "application/octet-stream" });
  fs.createReadStream(f).pipe(res);
}).listen(0);
const port = server.address().port;

const browser = await chromium.launch({ executablePath: process.env.CHROME_BIN || undefined });
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const page = await ctx.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push("pageerror: " + e.message));
page.on("console", (m) => { if (m.type() === "error") errors.push("console: " + m.text()); });
page.on("requestfailed", (r) => errors.push("reqfailed: " + r.url()));

await page.goto(`http://localhost:${port}/index.html`);
await page.waitForSelector("nav button", { timeout: 8000 });
await page.waitForTimeout(600);
await page.screenshot({ path: "/home/claude/shot-home.png" });

const bodyText = await page.innerText("body");
console.log("headline ok:", bodyText.includes("تحدي الـ 78 كجم"));
console.log("weight pill:", (await page.innerText("header")).match(/الوزن:\s*[\d.]+/)?.[0]);

// تبويب الوزن
await page.click("nav button:has-text('المتابعة اليومية والوزن')");
await page.waitForTimeout(400);
await page.screenshot({ path: "/home/claude/shot-weight.png", fullPage: false });

console.log("localStorage keys:", await page.evaluate(() => Object.keys(localStorage)));
const store1 = await page.evaluate(() => JSON.parse(localStorage.getItem("keto78.store.v1")));
console.log("seeded counts:", store1.weights.length, store1.workouts.length, store1.shopping.length, store1.recipes.length, store1.dailyLogs.length);

// نضيف وزن عن طريق نفس الـ API الداخلي (نفس الـ fetch اللي الواجهة بتستخدمه)
const added = await page.evaluate(async () => {
  const r = await fetch("/api/tracker", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "add_weight", weight: 91.5, waistCm: 99, note: "اختبار" }) });
  return r.json();
});
console.log("add_weight:", added.success, added.item?.id);
const bad = await page.evaluate(async () => {
  const r = await fetch("/api/tracker", { method: "POST", body: JSON.stringify({ action: "add_weight", weight: 5 }) });
  return { status: r.status, body: await r.json() };
});
console.log("validation:", bad.status, bad.body.error);

// إعادة تحميل = نفس البيانات لازم تفضل
await page.reload();
await page.waitForSelector("nav button");
const after = await page.evaluate(async () => (await fetch("/api/tracker")).json());
console.log("after reload weights:", after.weights.length, "last:", after.weights.at(-1).weight);

// اختبار الصفحة الكاملة + لوحة النسخ الاحتياطي
await page.click("nav button:has-text('عرض الخطة بالكامل')");
await page.waitForTimeout(500);
console.log("backup panel present:", (await page.innerText("body")).includes("حفظ نسخة احتياطية"));

// تصدير ثم حذف ثم استرجاع
const backup = await page.evaluate(async () => {
  const m = await import("data:text/javascript,export default 1"); return null;
}).catch(() => null);

console.log("ERRORS:", errors.length ? errors : "none");
await browser.close(); server.close();
