import test from 'node:test';
import assert from 'node:assert/strict';
import {dailyGroups,spellingMatch,knownCount,vocabularyChoices} from '../../public/library/games/us-citizenship/vocab-engine.mjs';
const db=Array.from({length:309},(_,i)=>({id:'item'+i,term:'Term '+i,zh:'词'+i}));
test('30 nonempty study days cover vocabulary exactly once, balanced',()=>{
 const days=dailyGroups(db);
 assert.equal(days.length,30);
 assert.deepEqual(days.flat(),db);
 assert.equal(Math.max(...days.map(x=>x.length))-Math.min(...days.map(x=>x.length)),1);
});
test('dictation tolerates capitalization, common punctuation and hyphen styles, not wrong words',()=>{
 assert.ok(spellingMatch('   Free   FROM. ', 'free from'));
 assert.ok(spellingMatch('self government', 'self-government'));
 assert.ok(spellingMatch('U.S. Constitution','US Constitution'));
 assert.ok(!spellingMatch('freeform','free from'));
 assert.ok(!spellingMatch('judical review','judicial review'));
});
test('known words count only matching words and ignores draft note or unrelated progress',()=>{
 assert.equal(knownCount(db,{item1:{known:true},item2:{known:false},other:{known:true},item3:{sentence:'hello'}}),1);
});
test('choices include one correct meaning, never display duplicate answers and prefer the same lesson',()=>{
 const target=db[0],near=[target,{...db[3],zh:target.zh},db[1],db[2]];
 const a=vocabularyChoices(target,near,db,()=>.75);
 assert.equal(a.length,4);assert.equal(new Set(a).size,4);assert.equal(a.filter(x=>x===target.zh).length,1);
 assert.ok(a.includes(db[1].zh)&&a.includes(db[2].zh));
});
import {vocab} from '../../public/library/games/us-citizenship/vocab-data.mjs';
import {bank} from '../../public/library/games/us-citizenship/bank.mjs';
import {statSync} from 'node:fs';
test('every question has a standalone phrase and at least two word-study rows; photo words are separate',()=>{
 assert.equal(vocab.filter(e=>e.q.length).length,363);
 assert.equal(vocab.filter(e=>e.paper).length,16);
 assert.equal(new Set(vocab.map(e=>e.id)).size,vocab.length);
 assert.equal(dailyGroups(vocab.filter(e=>e.q.length)).length,30);
 for(const q of bank){
  const related=vocab.filter(e=>e.q.includes(q.id));
  assert.ok(related.length>=2,q.id);
  assert.ok(related.some(v=>v.term.toLowerCase()===q.key.toLowerCase()),q.id);
  assert.ok(statSync(new URL('../../public/library/games/us-citizenship/audio-vocab/key'+q.id+'.mp3',import.meta.url)).size>2500);
 }
 for(const w of vocab){
  assert.ok(w.term && w.ipa && w.zh && w.example && w.exampleZh);
  assert.ok(statSync(new URL('../../public/library/games/us-citizenship/audio-vocab/'+w.id+'.mp3',import.meta.url)).size>2500,w.id);
 }
 const phrase=vocab.find(e=>e.id==='key8');assert.equal(phrase.term,'free from');assert.ok(phrase.q.includes(8));
 assert.ok(vocab.some(w=>w.term==='filibuster'&&w.paper));
});
