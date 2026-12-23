import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
const read = p => fs.readFileSync(p, "utf8");
test("public handbook has a matching PDF, chapter index, and both discovery surfaces", () => {
  const html = read("public/ebooks/speak-english-with-confidence.html");
  assert.match(html, /Speak English with Confidence/);
  assert.match(html, /101个重点生词/);
  assert.match(html, /12个|十二个/);
  for (let i = 1; i <= 11; i++) {
    const chapter = "chapter-" + String(i).padStart(2, "0");
    assert.ok(html.includes('href="#' + chapter + '"'));
    assert.ok(html.includes('id="' + chapter + '"'));
  }
  assert.ok(html.includes('href="speak-english-with-confidence.pdf" download'));
  const pdf = fs.readFileSync("public/ebooks/speak-english-with-confidence.pdf");
  assert.equal(pdf.subarray(0,5).toString(), "%PDF-");
  assert.ok(pdf.length > 100000);
  const card = read("src/components/content/english-speaking-handbook-card.tsx");
  for (const ext of ["pdf", "html"]) assert.ok(card.includes("/ebooks/speak-english-with-confidence." + ext));
  for (const name of ["library-page", "together-page"]) assert.match(read("src/components/content/" + name + ".tsx"), /<EnglishSpeakingHandbookCard locale=\{locale\}/);
  assert.doesNotMatch(html, /\.jpeg|\.docx|逐图对照目录|出版审阅稿/);
});
