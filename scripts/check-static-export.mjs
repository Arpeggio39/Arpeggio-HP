import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const origin = "https://arpeggio393.web.app";
const sitemap = readFileSync("out/sitemap.xml", "utf8");
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => {
  const loc = match[1];
  if (!loc) {
    throw new Error("Empty sitemap loc");
  }
  return loc;
});

if (urls.length === 0) {
  throw new Error("sitemap.xml has no URLs");
}

const failures = [];

function fileForUrl(url) {
  if (!url.startsWith(origin)) {
    return null;
  }
  const pathname = url.slice(origin.length);
  if (pathname === "" || pathname === "/") {
    return "out/index.html";
  }
  const relative = pathname.replace(/^\/|\/$/g, "");
  return join("out", relative, "index.html");
}

for (const url of urls) {
  const file = fileForUrl(url);
  if (!file || !existsSync(file)) {
    failures.push(`sitemap URL missing from export: ${url} -> ${file}`);
  }
}

const required = [
  "out/index.html",
  "out/activity/index.html",
  "out/album/index.html",
  "out/postfes/index.html",
  "out/members/index.html",
  "out/maita/index.html",
  "out/maita/term/index.html",
  "out/maita/coeiroink/index.html",
  "out/maita/openmaita/index.html",
  "out/maita/5th/index.html",
  "out/robots.txt",
  "out/sitemap.xml",
  "out/404.html",
];

for (const file of required) {
  if (!existsSync(file)) {
    failures.push(`required export file missing: ${file}`);
  }
}

const robots = readFileSync("out/robots.txt", "utf8");
if (!robots.includes(`${origin}/sitemap.xml`)) {
  failures.push("robots.txt does not point at the sitemap");
}

if (failures.length > 0) {
  console.error(failures.join("\n"));
  process.exit(1);
}

console.log(`Static export covers ${urls.length} sitemap URLs.`);
