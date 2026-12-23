import assert from "node:assert/strict";
import test from "node:test";
import { getContentRepository } from "../../src/lib/content/repository";
import { loadPublishedSermon } from "../../src/lib/sermons/published";

test("Revelation archive has 39 canonically paired public sermons in Scripture order and full coverage through 12:9", async () => {
  const repository = await getContentRepository();
  const zh = repository.getContentBySlug("library", "revelation-sermon-series", "zh-CN")!;
  const en = repository.getContentBySlug("library", "revelation-sermon-series", "en-US")!;
  assert.ok(zh && en);
  assert.equal(zh.canonicalId, en.canonicalId);
  const slugs = (body: string, prefix: string) => [...body.matchAll(new RegExp("\\]\\(" + prefix + "/library/([a-z0-9-]+)\\)", "g"))].map(m => m[1]);
  const ordered = slugs(zh.body, "");
  assert.equal(ordered.length, 39);
  assert.equal(new Set(ordered).size, 39);
  assert.deepEqual(ordered, slugs(en.body, "/en"));
  const covered = new Set<string>();
  let previousChapter = 0;
  for (const slug of ordered) {
    const chinese = repository.getContentBySlug("library", slug, "zh-CN")!;
    const english = repository.getContentBySlug("library", slug, "en-US")!;
    assert.ok(chinese && english, slug);
    assert.equal(chinese.contentType, "sermon");
    assert.equal(english.canonicalId, chinese.canonicalId);
    assert.equal(repository.resolvePublicTranslation(chinese.canonicalId, "en-US", chinese).available, true);
    assert.equal(loadPublishedSermon(chinese.id, "zh-CN")?.body.trim(), chinese.body.trim());
    assert.equal(loadPublishedSermon(english.id, "en-US")?.body.trim(), english.body.trim());
    for (const ref of chinese.scriptureRefs) {
      assert.ok(ref.chapterStart >= previousChapter, slug);
      previousChapter = ref.chapterStart;
      const end = ref.verseEnd ?? ref.verseStart;
      assert.ok(ref.verseStart && end, slug);
      if (ref.chapterEnd && ref.chapterEnd !== ref.chapterStart) continue;
      for (let v = ref.verseStart; v <= end; v++) covered.add(`${ref.chapterStart}:${v}`);
    }
  }
  const verseCounts = [20,29,22,11,14,17,17,13,21,11,19,9];
  for (let c = 1; c <= verseCounts.length; c++) for (let v = 1; v <= verseCounts[c - 1]; v++) {
    assert.ok(covered.has(`${c}:${v}`), `Missing Revelation ${c}:${v}`);
  }
  assert.equal(covered.size, 203);
});
