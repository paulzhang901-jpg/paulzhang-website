import {strict as assert} from "node:assert";
import {test} from "node:test";
import {getContentWorkRepository} from "@/lib/content/works/repository";
import {metadataForUnit} from "@/lib/content/works/metadata";

test("Faith That Works exposes fourteen paired lessons with reading prompts", async () => {
  const repository = await getContentWorkRepository();
  for (const locale of ["zh-CN", "en-US"] as const) {
    const match = repository.getPublicWorkBySlug("faith-that-works", locale);
    assert.ok(match);
    const lessons = repository.getOrderedUnits(match.work.canonicalId, locale).filter((unit) => /^lesson-\d{2}$/.test(unit.slug));
    assert.equal(lessons.length, 14);
    for (const [index, unit] of lessons.entries()) {
      assert.equal(unit.slug, `lesson-${String(index + 1).padStart(2, "0")}`);
      const target = repository.resolvePublicUnitTranslation(unit.canonicalId, locale === "zh-CN" ? "en-US" : "zh-CN", unit);
      assert.ok(target.available);
      assert.equal(target.unit.slug, unit.slug);
      const metadata = metadataForUnit(match.work, match.representation, unit, repository);
      assert.ok(metadata.description);
      assert.deepEqual(Object.keys(metadata.alternates?.languages ?? {}).sort(), ["en-US", "zh-CN"]);
      if (index === 11 || index === 12) {
        assert.match(unit.body, locale === "zh-CN" ? /经文朗读/ : /Read the Passage/);
        assert.doesNotMatch(unit.body, /^【雅\d+:\d+】/m);
      }
    }
  }
});
