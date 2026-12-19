import {strict as assert} from 'node:assert';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {createBilingualChoice, optionZh} from '../../services/bible-numbers-live/choices.mjs';

test('the bundled Chinese choice glossary is up to date', () => {
  const build = fileURLToPath(new URL('../../services/bible-numbers-live/build-choice-zh.mjs', import.meta.url));
  execFileSync(process.execPath, [build, '--check']);
});

const groups = JSON.parse(readFileSync(new URL('../../services/bible-numbers-live/worker/bank.json', import.meta.url)));
test('all 1,000 live questions have distinct Chinese translations for every existing English choice', () => {
  assert.equal(groups.flat().length, 1000);
  for (const q of groups.flat()) {
    assert.ok(q.options.length === 4 || q.options.length === 2, q.id);
    const labels = q.options.map(optionZh);
    for (const label of labels) assert.match(label, /\p{Script=Han}/u, q.id + ' ' + JSON.stringify(q.options));
    assert.equal(new Set(labels).size, q.options.length, q.id + ' ' + JSON.stringify(labels));
  }
});
test('a shuffled set renders its existing English option and matching Chinese in the same A–D button', () => {
  const document = {createElement(tag) {
    return {tag, children:[], dataset:{}, append(...nodes) { this.children.push(...nodes); }};
  }};
  const answers = ['Fish', 'Vegetation', 'Land animals', 'Birds'];
  const expected = ['鱼', '植物', '陆地动物', '飞鸟'];
  for (const [i, en] of answers.entries()) {
    const button = createBilingualChoice(document, en, i);
    assert.equal(button.tag, 'button');
    assert.equal(button.type, 'button');
    assert.equal(button.dataset.index, String(i));
    assert.equal(button.children[0].textContent, 'ABCD'[i]);
    assert.deepEqual(button.children[1].children.map(({lang,textContent}) => [lang,textContent]), [['en',en], ['zh-Hans',expected[i]]]);
  }
});
