import {test} from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {createElement} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {BibleEnglishAdventureIntro} from "../../src/components/content/learning-games";

test("John game introduction is public discovery copy in both existing locales", () => {
  for (const locale of ["zh-CN", "en-US"] as const) {
    const html = renderToStaticMarkup(createElement(BibleEnglishAdventureIntro, {locale}));
    const release = JSON.parse(fs.readFileSync("public/library/games/john/data/release.json", "utf8"));
    const levels = release.levels.toLocaleString("en-US");
    assert.ok(html.includes(levels)); assert.ok(html.includes(release.challenges.toLocaleString("en-US")));
    assert.match(html, /id="bible-english-adventure"/);
    assert.ok(html.includes(`1–${release.chapters.at(-1)}`));
    assert.doesNotMatch(html, /localhost|127\.0\.0\.1|\.zip|\.wav|\.mp3|NIV|download=|<script/);
    assert.ok(html.includes(locale === "zh-CN" ? `${levels} 关可直接学习` : `Play all ${levels} currently available lessons`));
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
