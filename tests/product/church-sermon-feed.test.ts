import assert from "node:assert/strict";
import test from "node:test";
import { sundayWeeklyHistory, type SundayWeeklyData } from "../../src/data/sunday";
import { getContentRepository } from "../../src/lib/content/repository";
import { buildChurchSermonFeed } from "../../src/lib/sermons/church-feed";

const asOf = new Date("2026-12-14T00:00:00Z");
const latest = sundayWeeklyHistory.find((w) => w.date === "2026-12-13")!;
const canonical = "sermon-revelation-12-7-9";
const url = "https://paulzhang.org/library/war-in-heaven-satan-cast-down";

test("the website projection exports the four missing weeks and their real bilingual links", async () => {
  const feed = buildChurchSermonFeed(sundayWeeklyHistory, await getContentRepository(), asOf);
  assert.equal(feed.version, 1);
  assert.deepEqual(feed.sermons.slice(0, 5).map((x) => x.date), [
    "2026-12-13", "2026-12-06", "2026-11-29", "2026-11-22", "2026-11-15",
  ]);
  assert.equal(feed.sermons[0].id, canonical);
  assert.equal(feed.sermons[0].titleZh, "天上的争战——撒但被摔下");
  assert.equal(feed.sermons[0].urlZh, url);
  assert.equal(feed.sermons[0].urlEn, url.replace(".org/", ".org/en/"));
  assert.equal(feed.sermons[0].youtubeUrl, null);
  assert.deepEqual(feed.sermons[0].outlineEn, latest.sermonPoints.map((p) => p.en));
  assert.doesNotMatch(JSON.stringify(feed), /sourcePath|publishedAt|private|Meeting ID|"body":/i);
});

test("external, invalid, and future-dated Sunday rows are excluded and duplicates resolve to newest", async () => {
  const repo = await getContentRepository();
  const week = (changes: Partial<SundayWeeklyData>) => ({...latest, ...changes});
  const feed = buildChurchSermonFeed([
    week({date:"2026-12-06"}),
    week({date:"2026-12-20"}),
    week({date:"2026-11-31"}),
    week({sermonUrl:"https://example.com/library/war-in-heaven-satan-cast-down"}),
    latest,
    latest,
    week({date:"2026-12-10", sermonUrl:"/library/not-a-published-sermon"}),
  ], repo, asOf);
  assert.deepEqual(feed.sermons.map((x) => [x.id,x.date]), [[canonical,"2026-12-13"]]);
});

test("an absent English edition does not fabricate a URL, and a future publication is not exported", async () => {
  const repo = await getContentRepository();
  const repository = { ...repo, resolvePublicTranslation: () => ({status:"missing" as const,available:false as const,item:null}) };
  assert.equal(buildChurchSermonFeed([latest], repository, asOf).sermons[0].urlEn, null);
  const prior = new Date("2026-12-13T15:00:00Z");
  assert.deepEqual(buildChurchSermonFeed([latest], repo, prior).sermons, []);
});

test("Christmas Sunday is first for the installed App feed, with exact bilingual sermon links", async () => {
  const feed = buildChurchSermonFeed(sundayWeeklyHistory, await getContentRepository(), new Date("2026-12-20T23:00:00Z"));
  assert.equal(feed.version, 1);
  const row = feed.sermons[0];
  assert.equal(row.date, "2026-12-20");
  assert.equal(row.id, "sermon-matthew-1-20-21");
  assert.equal(row.titleZh, "耶稣降生");
  assert.equal(row.titleEn, "The Birth of Jesus");
  assert.equal(row.urlZh, "https://paulzhang.org/library/the-birth-of-jesus");
  assert.equal(row.urlEn, "https://paulzhang.org/en/library/the-birth-of-jesus");
  assert.equal(row.outlineZh.length, 3);
  assert.equal(row.outlineEn.length, 3);
  assert.equal(row.youtubeUrl, null);
  assert.equal(feed.sermons[1].date, "2026-12-13");
});


test("Year-end Sunday is first in the App feed and preserves Christmas", async () => {
  const feed = buildChurchSermonFeed(sundayWeeklyHistory, await getContentRepository(), new Date("2026-12-27T23:00:00Z"));
  const row = feed.sermons[0];
  assert.equal(row.date, "2026-12-27");
  assert.equal(row.id, "sermon-zechariah-4-1-14");
  assert.equal(row.titleZh, "不是倚靠势力，乃是倚靠圣灵");
  assert.equal(row.titleEn, "Not by Might, but by My Spirit");
  assert.equal(row.urlZh, "https://paulzhang.org/library/not-by-might-but-by-my-spirit");
  assert.equal(row.urlEn, "https://paulzhang.org/en/library/not-by-might-but-by-my-spirit");
  assert.equal(row.outlineZh.length, 3);
  assert.equal(row.outlineEn.length, 3);
  assert.equal(row.youtubeUrl, null);
  assert.equal(feed.sermons[1].date, "2026-12-20");
});
