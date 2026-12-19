import {test} from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {createElement} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {BibleEnglishAdventureIntro} from "../../src/components/content/learning-games";

test("John game introduction is public discovery copy in both existing locales", () => {
  for (const locale of ["zh-CN", "en-US"] as const) {
    const html = renderToStaticMarkup(createElement(BibleEnglishAdventureIntro, {locale}));
    assert.match(html, /166/); assert.match(html, /1,328/);
    assert.match(html, /id="bible-english-adventure"/);
    assert.match(html, /1–4/);
    assert.doesNotMatch(html, /localhost|127\.0\.0\.1|\.zip|\.wav|\.mp3|NIV|download=|<script/);
    assert.ok(html.includes(locale === "zh-CN" ? "166 关可直接学习" : "Play all 166 currently available lessons"));
  }
});

test("Library intro links to the existing localized games page links directly to the playable public-domain edition", () => {
  for (const locale of ["zh-CN", "en-US"] as const) {
    const html = renderToStaticMarkup(createElement(BibleEnglishAdventureIntro, {locale, compact:true}));
    assert.ok(html.includes("/library/games/john/"));
  }
  const library = fs.readFileSync("src/components/content/library-page.tsx", "utf8");
  assert.match(library, /<BibleEnglishAdventureIntro locale=\{locale\} compact \/>/);
});
