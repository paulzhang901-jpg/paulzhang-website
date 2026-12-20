import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
const read = p => fs.readFileSync(p, "utf8");
const route = "/library/games/us-citizenship/";
const root = "public" + route;

test("public civics game is linked in both catalogues and is independent of USCIS", () => {
  const cards=read("src/components/content/learning-games.tsx");
  assert.ok(cards.includes(route) && cards.includes("美国公民之路") && cards.includes("Road to U.S. Citizenship"));
  assert.ok(read("src/app/sitemap.ts").includes(route));
  const html=read(root+"index.html");
  assert.ok(html.includes("https://paulzhang.org"+route));
  assert.match(html,/非 USCIS 官方网站/);
  assert.doesNotMatch(html, /私人试玩|noindex/);
});
test("mic and camera exception is restricted to the game and permits local playback", () => {
  const headers=read("public/_headers");
  assert.match(headers.split("\n\n")[0], /camera=\(\).*microphone=\(\)/);
  const scoped=headers.split(route+"*\n")[1]?.split("\n\n")[0] ?? "";
  assert.match(scoped,/! Permissions-Policy/);
  assert.match(scoped,/camera=\(self\), geolocation=\(\), microphone=\(self\)/);
  assert.match(scoped,/media-src 'self' blob:/);
  assert.match(scoped,/connect-src 'self';/);
  assert.doesNotMatch(scoped,/unsafe-inline/);
});
