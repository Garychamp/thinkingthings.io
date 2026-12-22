import { launchMode } from "../src/launch.mjs";
import { readFileSync, existsSync } from "node:fs";
import { chromium } from "playwright-core";
import { AxeBuilder } from "@axe-core/playwright";
import { preview } from "astro";
import assert from "node:assert/strict";
const server = await preview({ server: { host: "127.0.0.1", port: 4397 } });
const base = "http://127.0.0.1:4397";
const errors = [];
try {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const context = await browser.newContext({ colorScheme: "dark" });
    const page = await context.newPage();
    page.on("pageerror", (e) => errors.push(String(e)));
    const paths = [
      "/",
      "/about/",
      "/projects/",
      "/blog/",
      ...(launchMode ? [] : ["/blog/before-first-paint/", "/blog/one-source/"]),
      "/404",
    ];
    if (launchMode) {
      assert.doesNotMatch(
        readFileSync("dist/index.html", "utf8"),
        /Selected projects|Latest writing|Scroll to explore|View Projects|Read blog/i,
      );
      assert.doesNotMatch(readFileSync("dist/rss.xml", "utf8"), /<item>/);
      assert.doesNotMatch(
        readFileSync("dist/sitemap-0.xml", "utf8"),
        /\/(blog|projects|about)\//,
      );
      for (const slug of ["before-first-paint", "one-source"]) {
        assert(!existsSync("dist/blog/" + slug));
        assert(!existsSync("dist/share/" + slug + ".png"));
      }
      for (const section of ["projects", "about", "blog"]) {
        const html = readFileSync("dist/" + section + "/index.html", "utf8");
        assert.match(html, /Under construction/);
        assert.match(html, /content="noindex"/);
      }
    }
    const links = new Set(["/robots.txt", "/sitemap-index.xml", "/rss.xml"]);
    for (const path of paths) {
      await page.goto(base + path);
      await page.waitForSelector("h1", { timeout: 3000 });
      await page.evaluate(() =>
        JSON.parse(
          document.querySelector('[type="application/ld+json"]')?.textContent ??
            "{}",
        ),
      );
      for (const link of await page
        .locator('a[href],link[rel="icon"],meta[property="og:image"]')
        .evaluateAll((els) => els.map((el) => el.href || el.content)))
        if ([base, "https://thinkingthings.io"].includes(new URL(link).origin))
          links.add(new URL(link).pathname);
      for (const width of [
        320, 375, 390, 430, 768, 820, 1024, 1280, 1440, 1920, 2560,
      ]) {
        await page.setViewportSize({
          width,
          height: width < 500 ? 844 : width < 1024 ? 1024 : 900,
        });
        if (
          await page.evaluate(
            () => document.documentElement.scrollWidth > innerWidth,
          )
        )
          errors.push(path + " overflow " + width);
      }
      for (const [width, height] of [
        [1440, 900],
        [390, 844],
        [390, 844],
        [1440, 900],
      ]) {
        await page.setViewportSize({ width, height });
        await page.waitForTimeout(300);
        if (path === "/" && process.env.CAPTURE)
          await page.screenshot({ path: "/tmp/tt-" + width + ".png" });
        const { violations } = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
          .analyze();
        for (const v of violations)
          errors.push([
            path,
            width,
            v.id,
            v.nodes[0].target,
            v.nodes[0].failureSummary,
          ]);
        await page.click("#theme");
      }
    }
    for (const path of links)
      if (!(await context.request.get(base + path)).ok())
        errors.push("broken " + path);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(base);
    await page.click("#menu");
    assert(await page.isVisible("#links"));
    await page.click("#theme");
    await page.reload();
    assert.equal(await page.getAttribute("html", "data-theme"), "light");
    await page.click("#pause");
    assert.equal(
      await page.getAttribute("#pause", "aria-label"),
      "Resume animation",
    );
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.waitForSelector("#pause", { state: "hidden" });
    assert.deepEqual(errors, []);
    console.log("Passed browser checks");
  } finally {
    await browser.close();
  }
} finally {
  await server.stop();
}
