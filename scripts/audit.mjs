import { preview } from "astro";
import lighthouse from "lighthouse";
import { launch } from "chrome-launcher";
const server = await preview({ server: { host: "127.0.0.1", port: 4398 } });
try {
  const chrome = await launch({ chromeFlags: ["--headless", "--disable-gpu"] });
  try {
    const { lhr } = await lighthouse("http://127.0.0.1:4398/", {
      port: chrome.port,
      onlyCategories: ["performance", "accessibility", "best-practices", "seo"],
    });
    for (const category of Object.values(lhr.categories)) {
      console.log(category.title, category.score);
      for (const ref of category.auditRefs) {
        const a = lhr.audits[ref.id];
        if (ref.weight && a.score != null && a.score < 0.9)
          console.log(a.title, a.displayValue ?? a.explanation);
      }
    }
    for (const id of [
      "largest-contentful-paint",
      "cumulative-layout-shift",
      "total-byte-weight",
    ])
      console.log(id, lhr.audits[id].displayValue);
  } finally {
    chrome.kill();
  }
} finally {
  await server.stop();
}
