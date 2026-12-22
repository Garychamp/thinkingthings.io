import sharp from "sharp";
import { posts } from "../../data";
import type { APIRoute } from "astro";
export async function getStaticPaths() {
  return (await posts()).map((p) => ({
    params: { id: p.id },
    props: { title: p.data.title },
  }));
}
export const GET: APIRoute = async ({ props }) => {
  const lines: string[] = [""];
  for (const word of String(props.title).split(" ")) {
    if ((lines.at(-1) ?? "").length + word.length > 19) lines.push("");
    lines[lines.length - 1] += word + " ";
  }
  const title = lines
    .slice(0, 4)
    .map(
      (s, i) =>
        `<text x="66" y="${255 + i * 82}">${s.replaceAll("&", "&amp;").replaceAll("<", "&lt;")}</text>`,
    )
    .join("");
  const rings = Array.from(
    { length: 48 },
    (_, i) =>
      `<ellipse rx="255" ry="105" transform="translate(1010 320) rotate(${i * 3.75})" fill="none" stroke="${i < 24 ? "#31f500" : "#be00ee"}" stroke-width="2"/>`,
  ).join("");
  const svg = `<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg"><rect width="1200" height="630" fill="#000004"/>${rings}<g font-family="sans-serif" font-weight="bold"><text x="66" y="96" fill="#31f500" font-size="38">thinkingthings.io</text><g font-size="65" fill="#fbfef9">${title}</g></g></svg>`;
  return new Response(
    new Uint8Array(await sharp(Buffer.from(svg)).png().toBuffer()),
    { headers: { "Content-Type": "image/png" } },
  );
};
