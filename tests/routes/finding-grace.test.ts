import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {findingGracePath, findingGraceAsset, findingGraceParts} from "../../src/lib/content/finding-grace";

test("Finding Grace uses paired native reader paths and the same download directory", () => {
  assert.equal(findingGracePath("zh-CN"), "/stories/finding-grace-in-everyday-life");
  assert.equal(findingGracePath("en-US"), "/en/stories/finding-grace-in-everyday-life");
  assert.equal(findingGraceAsset("en.epub"), "/ebooks/finding-grace-in-everyday-life/en.epub");
  assert.deepEqual(findingGraceParts.map(({from,to}) => [from,to]), [[1,13],[14,20],[21,31],[32,40],[41,53]]);
});

test("Finding Grace card is wired into both localized discovery surfaces, and cover and downloads into the book", () => {
  for (const path of ["library-page", "together-page"]) {
    assert.match(readFileSync(`src/components/content/${path}.tsx`, "utf8"), /<FindingGraceCard locale=\{locale\}/);
  }
  const reader = readFileSync("src/components/content/content-work-page.tsx","utf8");
  assert.match(reader, /<FindingGraceDownloads locale=\{representation.language\}/);
  assert.match(reader, /<FindingGraceCover locale=\{representation.language\} back/);
});
