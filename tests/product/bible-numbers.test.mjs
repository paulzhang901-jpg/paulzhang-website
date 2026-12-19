import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync,readdirSync,statSync} from "node:fs";
const base = "public/library/games/bible-numbers/";
test("Bible Numbers ships the complete public bank with local audio", () => {
  const html = readFileSync(base + "index.html", "utf8");
  const data = JSON.parse(html.match(/<script id="dataset" type="application\/json">([\s\S]+?)<\/script>/)[1]);
  assert.equal(data.groups.length, 200);
  const all = data.groups.flatMap(g => g.items);
  assert.equal(all.length, 1000);
  assert.equal(new Set(all.map(q => q.id)).size, 1000);
  assert.equal(readdirSync(base + "audio").length, 2000);
  for (const q of all) {
    assert.match(q.id, /^BN-\d{3}-[1-5]$/);
    assert.ok(q.options.includes(q.answer_en) && q.prompt && q.prompt_en && q.reference_en);
    for (const side of ["en","zh"]) for (const p of q.passages) assert.ok(data[side][p[0]]);
    for (const kind of ["q","a"]) assert.ok(statSync(base + "audio/" + q.id + "-" + kind + ".mp3").size > 2500);
  }
  assert.match(html, /player\.src='\/library\/games\/bible-numbers\/audio\//);
  assert.doesNotMatch(html, /speechSynthesis|sendBeacon|navigator\.mediaDevices/);
  assert.match(readFileSync("src/components/content/learning-games.tsx", "utf8"), /\/library\/games\/bible-numbers\/\?en/);
});
