// Adapt the public Bible Voyage JSON literals; do not execute the original HTML.
import assert from 'node:assert/strict';
import {existsSync, readFileSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';

const [htmlPath, outputPath, publicPath] = process.argv.slice(2);
if (!htmlPath || !outputPath) throw new Error('Usage: node build-voyage-bank.mjs <public/library/games/bible.html> <bank.json> [public]');
const html = readFileSync(htmlPath, 'utf8');
function between(left, right) {
  const start = html.indexOf(left);
  assert.notEqual(start, -1, left);
  const end = html.indexOf(right, start + left.length);
  assert.notEqual(end, -1, right);
  return html.slice(start + left.length, end);
}
const rows = JSON.parse(between('const data=', ',clips='));
const clips = JSON.parse(between(',clips=', ', $=id=>'));
assert.equal(rows.length, 100);

const span = (first, last) => Array.from({length:last-first+1}, (_,i) => first+i);
const routes = [
  ['摩西五经', 'The Five Books of Moses', span(1, 5)],
  ['从喇合到大卫', 'From Rahab to David', span(6, 10)],
  ['列王、圣殿与归回', 'Kings, the Temple, and the Return', span(11, 15)],
  ['重建、祷告与智慧', 'Rebuilding, Prayer, and Wisdom', span(16, 20)],
  ['同行、爱与盼望', 'Companionship, Love, and Hope', span(21, 25)],
  ['异象、怜悯与公义', 'Visions, Mercy, and Justice', span(26, 30)],
  ['从俄巴底亚到哈巴谷', 'From Obadiah to Habakkuk', span(31, 35)],
  ['先知的呼召与美地的感恩', 'The Prophets’ Call and Thanks for the Good Land', [...span(36, 39), 86]],
  ['福音书与初代教会', 'The Gospels and the Early Church', span(40, 44)],
  ['保罗书信：恩典与爱', 'Paul’s Letters: Grace and Love', span(45, 49)],
  ['祷告、感恩与榜样', 'Prayer, Thanksgiving, and Example', span(50, 54)],
  ['圣经、怜悯与行动', 'Scripture, Mercy, and Action', span(55, 59)],
  ['恩典、真理与爱', 'Grace, Truth, and Love', span(60, 64)],
  ['信仰与盼望', 'Faith and Hope', [65, 66, 87, 89, 94]],
  ['圣诞一：救主降生', 'Christmas I: The Savior Is Born', span(67, 71)],
  ['圣诞二：马利亚与约瑟', 'Christmas II: Mary and Joseph', span(72, 76)],
  ['耶稣的身份与使命', 'Who Jesus Is and His Mission', [77, 78, 90, 92, 99]],
  ['常存感恩的心', 'A Grateful Heart', span(79, 83)],
  ['把信仰活出来', 'Living Out Our Faith', [84, 85, 88, 91, 93]],
  ['信心的记号与见证', 'Signs and Witnesses of Faith', [95, 96, 97, 98, 100]],
];
assert.deepEqual(routes.flatMap(([, , ids]) => ids).sort((a,b) => a-b), span(1,100));
const han = /\p{Script=Han}/u;
const bank = routes.map(([title, title_en, ids]) => ({
  title,
  title_en,
  items: ids.map(number => {
    const [book, passage, prompt, prompt_en, correct, other1, other2, explanation] = rows[number-1];
    const sep = book.indexOf(' ');
    assert.ok(sep > 0, book);
    const [zhBook, enBook] = [book.slice(0, sep), book.slice(sep+1)];
    const pairs = [correct, other1, other2].map(pair => pair.split('/'));
    assert.ok(pairs.every(([zh,en,...rest]) => han.test(zh) && /^[^\n]+$/.test(en) && en.length && !han.test(en) && !rest.length), book);
    const options = pairs.map(([,en]) => en);
    const optionsZh = pairs.map(([zh]) => zh);
    assert.equal(new Set(options).size, 3, book);
    assert.equal(new Set(optionsZh).size, 3, book);
    assert.match(prompt, han);
    assert.match(prompt_en, /[A-Za-z]/);
    const audioPath = clips[prompt_en];
    assert.match(audioPath, /^\/library\/games\/bible-audio\/[a-f0-9]{20}\.mp3$/);
    if (publicPath) assert.ok(existsSync(join(publicPath, audioPath.slice(1))), audioPath);
    return {
      id: 'BV-' + String(number).padStart(3, '0'),
      prompt, prompt_en,
      reference: zhBook + ' ' + passage,
      reference_en: enBook + ' ' + passage,
      options, optionsZh, answer_en: options[0], answer: optionsZh[0],
      explanation,
      audioPath,
    };
  }),
}));
writeFileSync(outputPath, JSON.stringify(bank, null, 2) + '\n');
console.log('Verified', bank.length, 'groups and', bank.flatMap(group=>group.items).length, 'questions and audio paths.');
