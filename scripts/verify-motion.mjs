#!/usr/bin/env node
// Checks that the animations REALLY run in a browser. Usage:
//   npm run build && npm run start      (in one terminal)
//   npm run verify:motion               (in another)   [first time: npx playwright install chromium]
import { chromium } from "playwright";

const BASE = process.env.BASE_URL ?? "http://localhost:3000/";
const results = [];
const check = (name, pass, detail = "") => { results.push({ name, pass }); console.log(`${pass ? "PASS" : "FAIL"}  ${name}${detail ? "  (" + detail + ")" : ""}`); };

const browser = await chromium.launch();

async function open(reducedMotion, query = "") {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(BASE + query, { waitUntil: "networkidle" });
  await page.waitForTimeout(1200);
  return { ctx, page, errors };
}

async function checkSmoothScroll(page) {
  await page.mouse.move(700, 450);
  await page.mouse.wheel(0, 600);
  await page.waitForTimeout(120);
  const early = await page.evaluate(() => window.scrollY);
  await page.waitForTimeout(1800);
  const late = await page.evaluate(() => window.scrollY);
  return early < late - 50; // still easing after 120ms = smooth scroll (Lenis) is active
}

// 1) Normal browser (no reduced-motion preference): everything must work
{
  const { ctx, page, errors } = await open("no-preference");
  check("Lenis smooth scroll active", await page.evaluate(() => document.documentElement.className.includes("lenis")));
  check("Wheel scroll eases (not instant)", await checkSmoothScroll(page));
  check("Custom cursor enabled", await page.evaluate(() => document.documentElement.classList.contains("has-custom-cursor")));
  await page.mouse.move(300, 300); await page.mouse.move(640, 410, { steps: 8 }); await page.waitForTimeout(500);
  const ring = await page.evaluate(() => [...document.querySelectorAll(".cursor-ring")].some((e) => { const r = e.getBoundingClientRect(); return Math.abs(r.x + r.width / 2 - 640) < 40 && Math.abs(r.y + r.height / 2 - 410) < 40; }));
  check("Cursor follows the mouse", ring);
  const hiddenBefore = await page.evaluate(() => [...document.querySelectorAll("main *")].filter((e) => getComputedStyle(e).opacity === "0").length);
  for (let i = 0; i < 20; i++) { await page.mouse.wheel(0, 700); await page.waitForTimeout(200); }
  const states = await page.evaluate(() => [...document.querySelectorAll("[style*='opacity']")].length);
  check("Scroll reveals / scroll-linked styles exist", hiddenBefore > 0 && states > 0, `hidden at load: ${hiddenBefore}`);
  check("Hover transitions enabled", await page.evaluate(() => { const e = document.querySelector(".roll > span"); return !!e && parseFloat(getComputedStyle(e).transitionDuration) > 0.1; }));
  check("No page errors", errors.length === 0, errors[0] ?? "");
  await ctx.close();
}

// 2) Device asks for reduced motion: the site is set to ALWAYS run the full experience
{
  const { ctx, page, errors } = await open("reduce");
  check("Reduced-motion device: Lenis smooth scroll active", await page.evaluate(() => document.documentElement.className.includes("lenis")));
  check("Reduced-motion device: wheel scroll eases", await checkSmoothScroll(page));
  check("Reduced-motion device: custom cursor on", await page.evaluate(() => document.documentElement.classList.contains("has-custom-cursor")));
  check("Reduced-motion device: hover transitions on", await page.evaluate(() => { const e = document.querySelector(".roll > span"); return !!e && parseFloat(getComputedStyle(e).transitionDuration) > 0.1; }));
  check("Reduced-motion device: no notice / no page errors", (await page.locator("[data-motion-notice]").count()) === 0 && errors.length === 0, errors[0] ?? "");
  await ctx.close();
}

await browser.close();
const failed = results.filter((r) => !r.pass);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
process.exit(failed.length ? 1 : 0);
