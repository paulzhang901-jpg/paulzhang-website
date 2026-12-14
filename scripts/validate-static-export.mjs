import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { validateGeneratedRouteArtifacts } from "./static-route-inventory.mjs";

const root = process.cwd();
const output = path.join(root, "out");
const manifestPath = path.join(root, ".next", "prerender-manifest.json");
const placeholder = "__static-export-placeholder__";

function fail(message) { throw new Error(`STATIC_EXPORT_VALIDATION_FAILED: ${message}`); }
if (!fs.existsSync(output) || !fs.existsSync(manifestPath)) fail("missing static-export output");

const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
const generatedRoutes = Object.keys(manifest.routes);
const placeholderRoutes = generatedRoutes.filter((route) => route.includes(placeholder));
const productionRoutes = generatedRoutes.filter((route) => !route.includes(placeholder));
validateGeneratedRouteArtifacts(productionRoutes, output);
// The existing routing fallback exists only while no English units are public.
const littleWheatWork = JSON.parse(fs.readFileSync(path.join(root, "content/works/little-wheat/work.json"), "utf8"));
const littleWheatEnglish = littleWheatWork.representations.find((representation) => representation.language === "en-US");
const englishPublic = littleWheatEnglish?.status === "published" && littleWheatEnglish.visibility === "public" && littleWheatEnglish.access_level === "public" && Number.isFinite(Date.parse(littleWheatEnglish.published_at));
const videoPlaceholderPaths = ["/videos/__static-export-placeholder__", "/en/videos/__static-export-placeholder__"];
const videoPlaceholderCount = placeholderRoutes.filter(route => videoPlaceholderPaths.includes(route)).length;
const expectedPlaceholders = (englishPublic ? 0 : 1) + videoPlaceholderCount;
if (placeholderRoutes.length !== expectedPlaceholders) fail(`expected ${expectedPlaceholders} build-only empty-unit placeholders, found ${placeholderRoutes.length}`);

for (const localePrefix of ["", "en/"]) {
  for (const section of ["stories", "videos"]) {
    const directory = path.join(output, localePrefix, section);
    if (!fs.existsSync(directory)) continue;
    for (const entry of fs.readdirSync(directory)) {
      if (entry.startsWith(`${placeholder}.`) || entry === placeholder) fs.rmSync(path.join(directory, entry), {recursive: true, force: true});
    }
  }
}

const files = [];
function walk(directory) {
  for (const entry of fs.readdirSync(directory, {withFileTypes: true})) {
    const target = path.join(directory, entry.name);
    if (entry.isDirectory()) walk(target); else files.push(target);
  }
}
walk(output);

for (const file of files) {
  const bytes = fs.readFileSync(file);
  if (bytes.includes(Buffer.from(placeholder))) fail(`placeholder leaked into ${path.relative(output, file)}`);
}

const htmlFiles = files.filter((file) => file.endsWith(".html"));
for (const file of htmlFiles) {
  const html = fs.readFileSync(file, "utf8");
  if (/\/_next\/image\?/.test(html)) fail(`runtime image optimizer URL in ${path.relative(output, file)}`);
}

function routeFromHtml(file) {
  const relative = path.relative(output, file).replaceAll(path.sep, "/");
  if (relative === "index.html") return "/";
  return `/${relative.replace(/\.html$/, "")}`;
}

function absoluteRoute(route) {
  return `https://paulzhang.org${route === "/" ? "" : route}`;
}

for (const zhFile of htmlFiles.filter((file) => !path.relative(output, file).startsWith(`en${path.sep}`))) {
  const relative = path.relative(output, zhFile);
  if (["404.html", "_not-found.html"].includes(relative)) continue;
  const enFile = relative === "index.html" ? path.join(output, "en.html") : path.join(output, "en", relative);
  if (!fs.existsSync(enFile)) continue;

  const zhRoute = routeFromHtml(zhFile);
  const enRoute = routeFromHtml(enFile);
  for (const [file, route] of [[zhFile, zhRoute], [enFile, enRoute]]) {
    const html = fs.readFileSync(file, "utf8");
    if (!html.includes(`<link rel="canonical" href="${absoluteRoute(route)}"`)) fail(`missing self canonical in ${path.relative(output, file)}`);
    if (!html.includes(`<link rel="alternate" hrefLang="zh-CN" href="${absoluteRoute(zhRoute)}"`)) fail(`missing zh-CN hreflang in ${path.relative(output, file)}`);
    if (!html.includes(`<link rel="alternate" hrefLang="en-US" href="${absoluteRoute(enRoute)}"`)) fail(`missing en-US hreflang in ${path.relative(output, file)}`);
  }
}

for (const relative of ["404.html", "fiction.html", "en/fiction.html", "robots.txt", "sitemap.xml", "_headers"]) {
  if (!fs.existsSync(path.join(output, relative))) fail(`missing ${relative}`);
}

const sermonFeed = JSON.parse(fs.readFileSync(path.join(output, "community/sunday/sermons.json"), "utf8"));
if (sermonFeed.version !== 1 || !Array.isArray(sermonFeed.sermons) || !sermonFeed.sermons.length || sermonFeed.sermons.length > 100) fail("invalid church sermon feed envelope");
const sermonIds = new Set();
let lastSermonDate = "9999-12-31";
for (const record of sermonFeed.sermons) {
  if (!record.id || sermonIds.has(record.id) || !/^\d{4}-\d{2}-\d{2}$/.test(record.date) || record.date > lastSermonDate) fail("duplicate or unsorted church sermon");
  sermonIds.add(record.id);
  lastSermonDate = record.date;
  for (const [field, locale] of [["urlZh", ""], ["urlEn", "/en"]]) {
    if (field === "urlEn" && record[field] === null) continue;
    const url = new URL(record[field]);
    if (url.origin !== "https://paulzhang.org" || url.search || url.hash || !url.pathname.startsWith(locale + "/library/") || !resolvesPublicPath(url.pathname)) fail(`invalid public sermon URL in ${field} for ${record.id}`);
  }
}

const registry = JSON.parse(fs.readFileSync(path.join(root, "config/fiction/intake/canonical-registry/registry.json"), "utf8"));
if (registry.works.length !== 12) fail(`expected 12 fiction works, found ${registry.works.length}`);
for (const work of registry.works) {
  for (const localePrefix of ["", "en/"]) {
    const relative = `${localePrefix}fiction/${work.slug}.html`;
    const htmlPath = path.join(output, relative);
    if (!fs.existsSync(htmlPath)) fail(`missing fiction route ${relative}`);
    const html = fs.readFileSync(htmlPath, "utf8");
    if (!html.includes(`https://paulzhang.org/${localePrefix}fiction/${work.slug}`)) fail(`missing canonical URL in ${relative}`);
    if (!html.includes('hrefLang="zh-CN"') || !html.includes('hrefLang="en-US"')) fail(`missing hreflang in ${relative}`);
    const cover = `/images/fiction/covers/${path.basename(work.cover)}`;
    if (!html.includes(cover) || !fs.existsSync(path.join(output, cover))) fail(`missing canonical cover binding in ${relative}`);
  }
}

const sitemap = fs.readFileSync(path.join(output, "sitemap.xml"), "utf8");
for (const match of sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)) {
  const url = new URL(match[1]);
  if (url.origin !== "https://paulzhang.org" || !resolvesPublicPath(url.pathname)) fail(`sitemap points outside the public export: ${match[1]}`);
}
// Eligibility is the existing Content Repository public predicate. Coverage is
// derived from source records, not a total that changes with every publication.
function verifyContentRoutes(directory, locale) {
  if (!fs.existsSync(directory)) return;
  for (const entry of fs.readdirSync(directory, {withFileTypes: true})) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) { verifyContentRoutes(file, locale); continue; }
    if (!/\.mdx?$/.test(entry.name)) continue;
    const {data} = matter(fs.readFileSync(file, "utf8"));
    const domain = path.relative(path.join(root, "content", locale), file).split(path.sep)[0];
    const segment = domain === "growth" ? "grow" : domain === "about" ? "about/writing-preaching" : domain === "pages" ? "" : domain;
    const route = `${locale === "en-US" ? "/en" : ""}/${segment ? `${segment}/` : ""}${data.slug}`;
    const eligible = data.status === "published" && data.visibility === "public" && data.access_level === "public" && Boolean(data.published_at);
    const listed = sitemap.includes(`<loc>${absoluteRoute(route)}</loc>`);
    if (!eligible) {
      if (productionRoutes.includes(route) || resolvesPublicPath(route) || listed) fail(`non-public content exposed: ${route}`);
      continue;
    }
    if (!productionRoutes.includes(route) || !resolvesPublicPath(route) || !listed) fail(`published content missing from route/export/sitemap: ${route}`);
    const html = fs.readFileSync(path.join(output, `${route}.html`), "utf8");
    if (!html.includes(`<link rel="canonical" href="${absoluteRoute(route)}"`)) fail(`published content canonical missing: ${route}`);
  }
}
for (const locale of ["zh-CN", "en-US"]) verifyContentRoutes(path.join(root, "content", locale), locale);
for (const work of registry.works) {
  for (const prefix of ["", "en/"]) if (!sitemap.includes(`https://paulzhang.org/${prefix}fiction/${work.slug}`)) fail(`sitemap missing ${prefix}fiction/${work.slug}`);
}
if (!fs.readFileSync(path.join(output, "robots.txt"), "utf8").includes("https://paulzhang.org/sitemap.xml")) fail("robots sitemap URL mismatch");

const littleWheatWorkRoute = "stories/little-wheat.html";
const littleWheatWorkHtmlPath = path.join(output, littleWheatWorkRoute);
if (!fs.existsSync(littleWheatWorkHtmlPath)) fail(`missing Little Wheat landing route ${littleWheatWorkRoute}`);
const littleWheatWorkHtml = fs.readFileSync(littleWheatWorkHtmlPath, "utf8");
if (!littleWheatWorkHtml.includes("麦子落地：小麦子的生命见证与天国之旅")) fail("Little Wheat canonical title missing from landing");
if (!littleWheatWorkHtml.includes('<link rel="canonical" href="https://paulzhang.org/stories/little-wheat"')) fail("Little Wheat landing canonical URL missing");
if (!sitemap.includes("https://paulzhang.org/stories/little-wheat")) fail("sitemap missing Little Wheat landing");
const littleWheatUnitSlugs = fs.readdirSync(path.join(root, "content/works/little-wheat/zh-CN"))
  .filter((name) => name.endsWith(".md"))
  .map((name) => name.replace(/\.md$/, ""));
if (littleWheatUnitSlugs.length !== 15) fail(`expected 15 Little Wheat zh-CN units, found ${littleWheatUnitSlugs.length}`);
for (const slug of littleWheatUnitSlugs) {
  const relative = `stories/little-wheat/${slug}.html`;
  if (!fs.existsSync(path.join(output, relative))) fail(`missing Little Wheat reader route ${relative}`);
  if (!sitemap.includes(`https://paulzhang.org/stories/little-wheat/${slug}`)) fail(`sitemap missing Little Wheat unit ${slug}`);
}
let littleWheatEnglishRoutes = 0;
if (englishPublic) {
  const englishRoot = path.join(root, "content/works/little-wheat/en-US");
  const approved = JSON.parse(fs.readFileSync(path.join(root, "content/works/little-wheat/governance/EN-FINAL-LOCK.json"), "utf8"));
  const units = fs.readdirSync(englishRoot).filter((name) => name.endsWith(".md")).map((name) => matter(fs.readFileSync(path.join(englishRoot, name), "utf8")).data);
  const routes = ["/en/stories/little-wheat"];
  for (const unit of units) {
    const route = `/en/stories/little-wheat/${unit.slug}`;
    const eligible = unit.status === "published" && unit.visibility === "public" && unit.access_level === "public" && Number.isFinite(Date.parse(unit.published_at)) && approved.files.some((file) => file.canonicalId === unit.canonical_id);
    if (!eligible) {
      if (fs.existsSync(path.join(output, `${route.slice(1)}.html`)) || sitemap.includes(absoluteRoute(route))) fail(`unapproved English unit exposed: ${route}`);
      continue;
    }
    routes.push(route);
    if (littleWheatUnitSlugs.includes(unit.slug)) {
      const zhRoute = `/stories/little-wheat/${unit.slug}`;
      for (const [source, target, locale] of [[zhRoute, route, "en-US"], [route, zhRoute, "zh-CN"]]) {
        const file = path.join(output, `${source.slice(1)}.html`);
        if (!fs.existsSync(file) || !fs.readFileSync(file, "utf8").includes(`hrefLang="${locale}" href="${absoluteRoute(target)}"`)) fail(`missing Little Wheat alternate: ${source}`);
      }
    }
  }
  for (const route of routes) {
    const file = path.join(output, `${route.slice(1)}.html`);
    if (!fs.existsSync(file) || !sitemap.includes(absoluteRoute(route))) fail(`missing approved English route: ${route}`);
    if (!fs.readFileSync(file, "utf8").includes(`<link rel="canonical" href="${absoluteRoute(route)}"`)) fail(`missing English canonical: ${route}`);
  }
  littleWheatEnglishRoutes = routes.length;
} else if (fs.existsSync(path.join(output, "en/stories/little-wheat.html")) || sitemap.includes("https://paulzhang.org/en/stories/little-wheat")) fail("unreviewed Little Wheat en-US representation leaked");
if (fs.existsSync(path.join(output, "stories/xiaomaizi-shili.html")) || sitemap.includes("https://paulzhang.org/stories/xiaomaizi-shili")) fail("Little Wheat technical fixture leaked into public discovery");

function resolvesPublicPath(urlPath) {
  if (urlPath === "/") return fs.existsSync(path.join(output, "index.html"));
  const decoded = decodeURI(urlPath.split("?")[0].split("#")[0]);
  const relative = decoded.replace(/^\//, "");
  return fs.existsSync(path.join(output, relative)) || fs.existsSync(path.join(output, `${relative}.html`)) || fs.existsSync(path.join(output, relative, "index.html"));
}

const brokenLinks = [];
for (const file of htmlFiles) {
  const html = fs.readFileSync(file, "utf8");
  for (const match of html.matchAll(/href="([^"]+)"/g)) {
    const href = match[1];
    if (!href.startsWith("/") || href.startsWith("//") || href.startsWith("/_next/") || href === "/favicon.ico") continue;
    if (!resolvesPublicPath(href)) brokenLinks.push({file: path.relative(output, file), href});
  }
}
if (brokenLinks.length) fail(`broken internal links: ${JSON.stringify(brokenLinks.slice(0, 10))}`);

const allText = htmlFiles.map((file) => fs.readFileSync(file, "utf8")).join("\n");
for (const prohibited of ["config/fiction/intake", "PACKAGE-LOCK-MANIFEST", "publication-rights.yaml", "internal-rights", ".docx", "contract.pdf"]) {
  if (allText.toLowerCase().includes(prohibited.toLowerCase())) fail(`private/internal token exposed: ${prohibited}`);
}
for (const protectedPreviewToken of ["/__preview/stories/", "1b63b32cf1eb64b9cbd8daea733084d15fb5dfc8352849c74f4e44c2ed8d7a99", "content/works/little-wheat/governance"]) {
  if (allText.includes(protectedPreviewToken)) fail(`protected Little Wheat evidence exposed: ${protectedPreviewToken}`);
}
for (const token of ["/__preview/sermons/", "artifacts/intake/sermons", "sourceProvenance", "Website Canonical Edition"]) {
  if (allText.includes(token)) fail(`protected sermon data exposed: ${token}`);
}

const headers = fs.readFileSync(path.join(output, "_headers"), "utf8");
if (!headers.includes("X-Robots-Tag: noindex") || !headers.includes("/_next/static/*")) fail("preview noindex or immutable asset cache contract missing");

console.log(JSON.stringify({status: "PASS", productionRoutes: `${productionRoutes.length}/${productionRoutes.length}`, littleWheatRoutes: "16/16 zh-CN", littleWheatEnglishRoutes, buildOnlyPlaceholdersRemoved: placeholderRoutes.length, fictionRoutes: "12/12 zh-CN + 12/12 en-US", runtimeImageOptimizerUrls: 0, brokenInternalLinks: 0, canonicalAndHreflang: "PASS", sitemapAndRobots: "PASS", notFoundArtifact: "PASS", previewNoindexContract: "PASS", publicPrivateBoundary: "PASS"}, null, 2));
