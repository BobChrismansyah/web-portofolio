#!/usr/bin/env node
// Phone check in a real browser engine (Chromium emulating iPhone / Android sizes, touch input).
//   npm run build && npm run start      (terminal 1)
//   npm run verify:mobile               (terminal 2)   [first time: npx playwright install chromium]
// Note: this emulates the screens and touch, it is not real iOS Safari (WebKit). Still test once on a real iPhone.
import { chromium } from "playwright";

const BASE = process.env.BASE_URL ?? "http://localhost:3000/";
const IOS = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1";
const ANDROID = "Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36";
const screens = [
  { name: "iPhone 14", w: 390, h: 844, dpr: 3, ua: IOS },
  { name: "iPhone SE", w: 375, h: 667, dpr: 2, ua: IOS },
  { name: "iPhone 14 landscape", w: 844, h: 390, dpr: 3, ua: IOS },
  { name: "iPhone SE landscape", w: 667, h: 375, dpr: 2, ua: IOS },
  { name: "Pixel 7", w: 412, h: 915, dpr: 2.6, ua: ANDROID },
  { name: "Android 360", w: 360, h: 740, dpr: 3, ua: ANDROID },
  { name: "Small 320", w: 320, h: 568, dpr: 2, ua: ANDROID },
];

let failed = 0;
const check = (screen, name, pass, detail = "") => { if (!pass) failed++; console.log(`${pass ? "PASS" : "FAIL"}  [${screen}] ${name}${detail ? "  (" + detail + ")" : ""}`); };
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });

for (const s of screens) {
  const ctx = await browser.newContext({ viewport: { width: s.w, height: s.h }, deviceScaleFactor: s.dpr, isMobile: true, hasTouch: true, userAgent: s.ua, reducedMotion: "no-preference" });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e).slice(0, 140)));
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.waitForTimeout(1500);

  const m = await page.evaluate(() => {
    const iw = window.innerWidth;
    const clipped = (el) => { for (let p = el.parentElement; p; p = p.parentElement) if (/(hidden|clip|auto|scroll)/.test(getComputedStyle(p).overflowX)) return true; return false; };
    const wide = [...document.querySelectorAll("body *")].filter((el) => { const r = el.getBoundingClientRect(); return r.width > 0 && getComputedStyle(el).position !== "fixed" && (r.right > iw + 1 || r.left < -1) && !clipped(el); }).length;
    const btn = document.querySelector('button[aria-controls="mobile-menu"]')?.getBoundingClientRect();
    const tiny = [...document.querySelectorAll("a, button")].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== "hidden" && !e.closest("p, li > span") && r.height < 32 && !e.closest("[aria-hidden=true]") && !e.classList.contains("skip-link"); })
      .map((e) => `${(e.getAttribute("aria-label") || e.textContent || "").trim().slice(0, 18)} ${Math.round(e.getBoundingClientRect().height)}px`);
    return { iw, docW: document.documentElement.scrollWidth, wide, btn: btn && { left: btn.left, right: btn.right, w: btn.width, h: btn.height }, tiny };
  });
  check(s.name, "no horizontal scrolling", m.docW <= m.iw && m.wide === 0, `page ${m.docW}px / screen ${m.iw}px, wide elements: ${m.wide}`);
  check(s.name, "menu button visible and at least 40px", !!m.btn && m.btn.right <= m.iw && m.btn.left >= 0 && m.btn.w >= 40 && m.btn.h >= 40);
  check(s.name, "buttons and links at least 32px tall", m.tiny.length === 0, m.tiny.slice(0, 3).join(", "));

  // tap the hamburger with a finger
  await page.tap('button[aria-controls="mobile-menu"]');
  await page.waitForTimeout(500);
  const open = await page.evaluate(() => { const n = document.querySelector("[data-mobile-menu]"); if (!n) return null; const r = n.getBoundingClientRect(); return { top: r.top, bottom: r.bottom, h: innerHeight, height: r.height, scrolls: n.scrollHeight > n.clientHeight }; });
  check(s.name, "tapping the menu button opens the menu", !!open);
  if (open) {
    check(s.name, "menu panel fills the screen below the header", open.height >= open.h - open.top - 2 && open.bottom <= open.h + 1, `panel ${Math.round(open.height)}px of ${Math.round(open.h - open.top)}px`);
    await page.tap('[data-mobile-menu] a[href="#contact"]');
    await page.waitForTimeout(2500);
    const after = await page.evaluate(() => ({ closed: !document.querySelector("[data-mobile-menu]"), top: Math.round(document.getElementById("contact").getBoundingClientRect().top), vh: innerHeight }));
    check(s.name, "last menu link is reachable and closes the menu", after.closed && after.top < after.vh * 0.6, `contact top ${after.top}px`);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(600);
  const before = await page.evaluate(() => document.documentElement.dataset.theme);
  await page.tap(".theme-toggle");
  await page.waitForTimeout(400);
  check(s.name, "theme button works by touch (page is interactive)", (await page.evaluate(() => document.documentElement.dataset.theme)) !== before);

  if (s.name === "iPhone 14") {
    await page.waitForTimeout(2000);
    check(s.name, "WebGL hero background is running", (await page.locator("[data-hero-shader][data-shader=running]").count()) === 1);
    await page.evaluate(() => document.querySelector("[data-skill-marquee]")?.scrollIntoView({ block: "center" }));
    await page.waitForTimeout(400);
    const t1 = await page.evaluate(() => getComputedStyle(document.querySelector("[data-skill-marquee] > div")).transform);
    await page.waitForTimeout(1200);
    const t2 = await page.evaluate(() => getComputedStyle(document.querySelector("[data-skill-marquee] > div")).transform);
    check(s.name, "skills strip is moving", t1 !== t2);
  }
  check(s.name, "no page errors", errors.length === 0, errors[0] ?? "");
  await ctx.close();
}
await browser.close();
console.log(failed ? `\n${failed} check(s) failed` : "\nAll mobile checks passed");
process.exit(failed ? 1 : 0);
