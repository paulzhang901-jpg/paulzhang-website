import assert from "node:assert/strict";
import test from "node:test";
import { episodeMetadata, seriesEpisodes, seriesRoute } from "../../src/lib/content/one-phrase-one-story";

test("Part I contains all 20 episodes and exposes effective locale alternates", () => {
  assert.deepEqual(seriesEpisodes.map(({episode}) => episode),
    Array.from({length: 20}, (_, i) => String(i + 1).padStart(3, "0")));
  assert.equal(seriesRoute("zh-CN", "001"), "/videos/one-phrase-one-story/001");
  assert.equal(seriesRoute("en-US", "001"), "/en/videos/one-phrase-one-story/001");
  assert.deepEqual(episodeMetadata("en-US", "001").alternates?.languages, {
    "zh-CN": "/videos/one-phrase-one-story/001",
    "en-US": "/en/videos/one-phrase-one-story/001",
  });
});

test("every staged YouTube binding is unique and private-upload IDs are absent", () => {
  const series = seriesEpisodes.flatMap(episode => Object.values(episode.youtube));
  assert.equal(new Set(series).size, series.length);
  assert.ok(series.every(id => /^[A-Za-z0-9_-]{11}$/.test(id)));
  const first = seriesEpisodes[0]?.youtube;
  assert.deepEqual(first, {"zh-CN": "t5AzETGMAx0", "en-US": "EPoVIT6G6r8"});
  assert.equal(seriesEpisodes.find(({episode}) => episode === "006")?.youtube["zh-CN"], undefined);
});
