import assert from 'node:assert/strict';
import test from 'node:test';
import {statSync} from 'node:fs';
import {bank} from '../../public/library/games/us-citizenship/bank.mjs';
import {lab} from '../../public/library/games/us-citizenship/lab.mjs';
import {stages,listIds} from '../../public/library/games/us-citizenship/engine.mjs';
test('official numbers, bilingual content, stage membership and reference clips cover all 128',()=>{
 assert.deepEqual(bank.map(q=>q.id),listIds());
 assert.deepEqual(stages.flatMap(s=>listIds(s.start,s.end)),listIds());
 assert.equal(bank.filter(q=>q.star).length,20);
 for(const q of bank){
  for(const f of ['en','zh','az','key','ipa','gloss','use','usezh']) assert.ok(q[f].trim(),q.id+':'+f);
  assert.equal(q.chunks.join(' '),q.en,q.id);
  assert.ok(q.answers.length>=q.need);
  assert.match(q.ipa,/^\/.*\/$/);
  assert.ok(statSync(new URL('../../public/library/games/us-citizenship/audio-v2/q'+q.id+'.mp3',import.meta.url)).size>1000);
 }
});
test('dynamic questions are explicit, supplied English lab clips work, and all answer styles are covered',()=>{
 assert.deepEqual(bank.filter(q=>q.dynamic).map(q=>q.id),[23,29,30,38,39,57,61,62]);
 assert.deepEqual(bank.filter(q=>q.need>1).map(q=>[q.id,q.need]),[[10,2],[48,2],[65,3],[67,2],[69,2],[81,5],[126,3]]);
 for(const k of Object.keys(lab)) for(const i in lab[k]) assert.ok(statSync(new URL('../../public/library/games/us-citizenship/audio-v2/'+k+i+'.mp3',import.meta.url)).size>1000);
});
