import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import {renderToReadableStream} from "react-dom/server";
import {TogetherSectionPage} from "../../src/components/content/together-page";
import {ebooks, ebookCoverUrl, ebookPdfUrl} from "../../src/lib/content/ebooks";
import {createContentRepository} from "../../src/lib/content/repository";

Object.assign(globalThis, {React});
const repository = createContentRepository([]);

for (const locale of ["zh-CN", "en-US"] as const) {
  test(`Together resources display the existing ebooks in volume order (${locale})`, async () => {
    const page = React.createElement(TogetherSectionPage, {locale, section: "resources", repository});
    const html = await new Response(await renderToReadableStream(page)).text();
    const allCards = html.match(/<article\b[\s\S]*?<\/article>/g) ?? [];
    assert.equal(allCards.length, 8);
    const english = allCards.filter(card => card.includes('id="speak-english-with-confidence"'));
    assert.equal(english.length, 1);
    assert.ok(english[0].includes('href="/ebooks/speak-english-with-confidence.html"'));
    assert.ok(english[0].includes('href="/ebooks/speak-english-with-confidence.pdf"'));
    assert.ok(english[0].includes('download=""'));
    assert.ok(english[0].includes(locale === "zh-CN" ? "108 页" : "108 pages"));
    const luke = allCards.filter(card => card.includes('id="luke-journey-download"'));
    assert.equal(luke.length, 1);
    assert.ok(luke[0].includes('href="/ebooks/luke-journey.pdf"'));
    assert.ok(luke[0].includes('download=""'));
    assert.ok(luke[0].includes('href="/stories/luke-journey"'));
    assert.ok(luke[0].includes(locale === "zh-CN" ? "189 页" : "189 pages"));
    const cards = allCards.filter(card => !card.includes('id="luke-journey-download"') && !card.includes('id="speak-english-with-confidence"'));
    assert.equal(cards.length, 6);
    assert.ok(cards[2].includes('href="/ebooks/bible-numbers-and-truth-bilingual.pdf"'));
    assert.ok(cards[2].includes('download=""'));
    assert.ok(cards[0].includes("Faith That Works"));
    assert.ok(cards[0].includes(`href="${locale === "zh-CN" ? "" : "/en"}/stories/faith-that-works"`));
    for (const file of ["zh.pdf", "zh.epub", "en.pdf", "en.epub"]) {
      assert.ok(cards[0].includes(`href="/ebooks/faith-that-works/${file}"`));
    }
    assert.ok(cards[1].includes(`href="${locale === "zh-CN" ? "" : "/en"}/stories/finding-grace-in-everyday-life"`));
    for (const file of ["zh.pdf", "zh.epub", "en.pdf", "en.epub"]) {
      assert.ok(cards[1].includes(`href="/ebooks/finding-grace-in-everyday-life/${file}"`));
    }
    assert.ok(html.includes(locale === "zh-CN"
      ? "《删不掉的光》系列 · 中英文双语 · 免费 PDF 电子书"
      : "The Light They Could Not Erase · Bilingual Chinese–English · Free PDF E-books"));
    assert.ok(!html.includes("这个栏目目前还没有已公开的内容。"));
    assert.ok(!html.includes("No published content is available in this section yet."));
    for (const [index, book] of ebooks.entries()) {
      const card = cards[index + 3];
      assert.ok(card.includes(book.zhTitle));
      assert.ok(card.includes(book.enTitle));
      assert.ok(card.includes(locale === "zh-CN" ? book.zhDescription : book.enDescription));
      assert.ok(card.includes(`src="${ebookCoverUrl(book.volume)}"`));
      assert.ok(card.includes(`href="${ebookPdfUrl(book.volume)}"`));
      assert.ok(card.includes(locale === "zh-CN" ? "免费下载 PDF" : "Download PDF"));
    }
  });
}
