import {test} from 'node:test';
import assert from 'node:assert/strict';
import {CHAPTER_COUNTS,levelId} from '../../public/library/games/john/src/chapters.js';
import {tierStatuses} from '../../public/library/games/john/src/certificates.js';

const catalog=Object.entries(CHAPTER_COUNTS).flatMap(([n,count])=>Array.from({length:count},(_,i)=>({chapter:Number(n),id:levelId(n,i+1),implemented:true})));
const profile=rows=>({levels:Object.fromEntries(rows.map(({id})=>[id,{score:100,scores:Object.fromEntries([15,10,10,15,15,10,10,15].map((points,i)=>['c'+i,points]))}]))});
test('three tiers cover all 879 verses exactly, and old completed levels count',()=>{
 const states=tierStatuses(catalog,profile(catalog));
 assert.deepEqual(states.map(t=>[t.start,t.end,t.total,t.done,t.earned]),[[1,5,213,213,true],[6,12,373,373,true],[13,21,293,293,true]]);
});
test('unreleased chapters never qualify, and scores or extra IDs cannot replace a missing challenge',()=>{
 const through5=catalog.filter(r=>r.chapter<=5);
 const progress=profile(catalog);
 progress.levels['JOHN-03-01']={score:100,scores:{a:100}};
 progress.levels['JOHN-03-00']=profile(catalog).levels['JOHN-03-01'];
 assert.deepEqual(tierStatuses(through5,progress).map(t=>[t.available,t.done,t.earned]),[[213,212,false],[0,0,false],[0,0,false]]);
});
test('a tier is earned on its final mastered challenge even if completed out of chapter order',()=>{
 const rows=catalog.filter(r=>r.chapter>=6&&r.chapter<=12);
 const progress=profile(rows);
 delete progress.levels['JOHN-06-01'].scores.c7;
 progress.levels['JOHN-06-01'].score=85;
 assert.equal(tierStatuses(catalog,progress)[1].earned,false);
 progress.levels['JOHN-06-01'].scores.c7=15;
 progress.levels['JOHN-06-01'].score=100;
 assert.deepEqual(tierStatuses(catalog,progress).map(t=>t.earned),[false,true,false]);
 const final=catalog.filter(r=>r.chapter>=13);
 assert.deepEqual(tierStatuses(catalog,profile(final)).map(t=>t.earned),[false,false,true]);
});
