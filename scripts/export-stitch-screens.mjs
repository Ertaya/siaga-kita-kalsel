#!/usr/bin/env node
/**
 * Download semua HTML murni & Screenshot PNG dari project Google Stitch.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { StitchToolClient } from "@google/stitch-sdk";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

const apiKey = process.env.STITCH_API_KEY;
if (!apiKey) {
  console.error("[ERROR] STITCH_API_KEY belum diset.");
  process.exit(1);
}

const client = new StitchToolClient({ apiKey });
const manifestPath = path.join(rootDir, "stitch-output", "screens-manifest.json");
const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf-8"));
const projectId = manifest.projectId;

const expDir = path.join(rootDir, "stitch-output", "exports");
fs.mkdirSync(expDir, { recursive: true });

// Save full project info to inspect canvas state
const proj = await client.callTool("get_project", { name: `projects/${projectId}` });
fs.writeFileSync(path.join(expDir, "project-info.json"), JSON.stringify(proj, null, 2));
console.log("Project:", proj.title, "| Screens in thumbnail/metadata:", Object.keys(proj.metadata || {}));

const summary = [];
await Promise.all(
  manifest.results.map(async (r) => {
    const sc = r.res?.outputComponents?.[0]?.design?.screens?.[0];
    if (!sc) return;

    const item = {
      slug: r.slug,
      id: sc.id,
      name: sc.name,
      title: sc.title,
      width: sc.width,
      height: sc.height,
    };

    if (sc.htmlCode?.name) {
      const hf = await client.callTool("download_file", { name: sc.htmlCode.name });
      const html = hf.html || hf.content || "";
      fs.writeFileSync(path.join(expDir, `${r.slug}.html`), html, "utf-8");
      item.htmlBytes = Buffer.byteLength(html, "utf-8");
    }

    if (sc.screenshot?.name) {
      const sf = await client.callTool("download_file", { name: sc.screenshot.name });
      const img = sf.image;
      let b64 = "";
      if (typeof img === "string") b64 = img;
      else if (img && typeof img === "object") b64 = img.data || img.base64 || img.bytes || "";
      if (b64) {
        const buf = Buffer.from(b64.replace(/^data:image\/\w+;base64,/, ""), "base64");
        fs.writeFileSync(path.join(expDir, `${r.slug}.png`), buf);
        item.pngBytes = buf.length;
      } else {
        console.log("Unexpected image shape for", r.slug, typeof img, img ? Object.keys(img) : null);
      }
    }
    summary.push(item);
    console.log(`[EXPORTED] ${r.slug} -> HTML ${item.htmlBytes || 0}B, PNG ${item.pngBytes || 0}B`);
  })
);

summary.sort((a, b) => a.slug.localeCompare(b.slug));
fs.writeFileSync(path.join(expDir, "summary.json"), JSON.stringify({ projectId, url: `https://stitch.withgoogle.com/projects/${projectId}`, summary }, null, 2));
await client.close?.();
