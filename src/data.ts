import { launchMode } from "./launch.mjs";
import { getCollection, type CollectionEntry } from "astro:content";
export const author = "Gary Hoare";
export const posts = async () =>
  (await getCollection("blog", ({ data }) => !launchMode && !data.draft)).sort(
    (a, b) => +b.data.date - +a.data.date,
  );
export const projects = async () =>
  (await getCollection("projects", ({ data }) => !launchMode && !data.draft)).sort(
    (a, b) => a.data.order - b.data.order,
  );
export const date = (d: Date) =>
  d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
export const minutes = (p: CollectionEntry<"blog">) =>
  Math.max(1, Math.ceil((p.body ?? "").split(/\s+/).length / 220));
