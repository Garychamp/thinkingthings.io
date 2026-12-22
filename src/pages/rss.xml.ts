import rss from "@astrojs/rss";
import { posts } from "../data";
import type { APIRoute } from "astro";
export const GET: APIRoute = async ({ site }) =>
  rss({
    site: site!,
    title: "thinkingthings.io",
    description: "Notes on building for the web",
    items: (await posts()).map(({ id, data }) => ({
      title: data.title,
      description: data.description,
      pubDate: data.date,
      link: "/blog/" + id + "/",
      categories: data.tags,
    })),
  });
