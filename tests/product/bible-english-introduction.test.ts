import {test} from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {createElement} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {BibleEnglishAdventureIntro} from "../../src/components/content/learning-games";

test("John game introduction is public discovery copy in both existing locales", () => {
  for (const locale of ["zh-CN", "en-US"] as const) {
    const html = renderToStaticMarkup(createElement(BibleEnglishAdventureIntro, {locale}));
    assert.match(html, /76/); assert.match(html, /608/);
    assert.match(html, /id="bible-english-adventure"/);
    assert.match(html, /51/); assert.match(html, /25/);
    assert.doesNotMatch(html, /localhost|127\.0\.0\.1|\.zip|\.wav|\.mp3|NIV|download=|<script/);
    assert.ok(html.includes(locale === "zh-CN" ? "在线体验和下载将另行提供" : "Online play and downloads will be offered separately"));
  }
});

test("Library intro links to the existing localized games page without publishing a player", () => {
  for (const locale of ["zh-CN", "en-US"] as const) {
    const html = renderToStaticMarkup(createElement(BibleEnglishAdventureIntro, {locale, compact:true}));
    assert.ok(html.includes(`${locale === "en-US" ? "/en" : ""}/library/games#bible-english-adventure`));
  }
  const library = fs.readFileSync("src/components/content/library-page.tsx", "utf8");
  assert.match(library, /<BibleEnglishAdventureIntro locale=\{locale\} compact \/>/);
});
