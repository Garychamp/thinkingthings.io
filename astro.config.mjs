import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
export default defineConfig({
  site: "https://thinkingthings.io",
  output: "static",
  compressHTML: true,
  integrations: [sitemap({ filter: (url) => !url.endsWith("/404/") })],
  prefetch: { defaultStrategy: "hover" },
  markdown: {
    shikiConfig: {
      themes: { light: "github-light-high-contrast", dark: "github-dark" },
    },
  },
});
