import assert from 'node:assert/strict';
import test from 'node:test';
import {execFileSync} from 'node:child_process';
import {existsSync, readFileSync} from 'node:fs';
import {parseRoomRoute, roomObjectName} from '../../services/bible-numbers-live/worker/routes.mjs';

test('legacy Numbers rooms retain their deployed object name and API path', () => {
  assert.deepEqual(parseRoomRoute('/rooms','POST'), {game:'numbers', action:'create'});
  assert.deepEqual(parseRoomRoute('/rooms/ABC1234/state','GET'), {game:'numbers', key:'ABC1234', action:'state'});
  assert.equal(roomObjectName('numbers','ABC1234'), 'ABC1234');
});
test('new games have isolated room namespaces and only approved public verbs', () => {
  for (const game of ['bible','ea','john']) {
    assert.deepEqual(parseRoomRoute('/games/'+game+'/rooms','POST'), {game, action:'create'});
    assert.deepEqual(parseRoomRoute('/games/'+game+'/rooms/ABC1234/answer','POST'), {game, key:'ABC1234', action:'answer'});
    assert.equal(roomObjectName(game,'ABC1234'), game+':ABC1234');
  }
  for (const [path, method] of [['/games/other/rooms','POST'],['/games/numbers/rooms','POST'],['/rooms/ABC1234/create','POST'],['/games/john/rooms/ABC1234/state','POST'],['/games/john/rooms/ABC1234/answer','GET']]) {
    assert.equal(parseRoomRoute(path,method),null);
  }
});

test('every new game has its own bilingual selector, complete question sets, and an entry from solo play', () => {
  execFileSync(process.execPath,['services/bible-numbers-live/build-shared-pages.mjs','--check']);
  const allIds = new Set();
  for (const [game,count,solo] of [['bible',20,'bible.html'],['ea',6,'ea.html'],['john',10,'john/index.html']]) {
    const data = JSON.parse(readFileSync('services/bible-numbers-live/worker/'+game+'.json','utf8'));
    const html = readFileSync('public/library/games/live/'+game+'/index.html','utf8');
    const original = readFileSync('public/library/games/'+solo,'utf8');
    assert.ok(original.includes('/library/games/live/'+game+'/'));
    assert.match(html,new RegExp('data-game="'+game+'"'));
    assert.match(html,/id="(qr|joinForm)"/);
    assert.ok(html.includes('/library/games/bible-numbers/live/app.js'));
    if(game==='ea')assert.match(html,/not tax advice/);
    assert.equal(data.length,count);
    for (const {items,title,title_en} of data) {
      assert.equal(items.length,5);
      assert.match(title,/\p{Script=Han}/u);
      assert.match(title_en,/[A-Za-z]/u);
      for (const q of items) {
        assert.ok(!allIds.has(q.id),q.id);
        allIds.add(q.id);
        assert.match(q.prompt,/\p{Script=Han}/u,q.id);
        assert.match(q.prompt_en,/[A-Za-z]/u,q.id);
        assert.ok(q.reference&&q.reference_en,q.id);
        assert.equal(q.options.length,game==='bible'?3:4,q.id);
        assert.equal(q.options.length,q.optionsZh.length,q.id);
        assert.equal(new Set(q.options).size,q.options.length,q.id);
        assert.equal(new Set(q.optionsZh).size,q.options.length,q.id);
        for (const zh of q.optionsZh)assert.match(zh,/\p{Script=Han}/u,q.id);
        assert.equal(q.optionsZh[q.options.indexOf(q.answer_en)],q.answer,q.id);
        if(q.audioPath)assert.ok(existsSync('public'+q.audioPath),q.id);
      }
    }
  }
});
