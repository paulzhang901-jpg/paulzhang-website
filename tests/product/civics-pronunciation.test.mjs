import test from 'node:test';
import assert from 'node:assert/strict';
import {localDay,score100,dailyScores,previousScores,chooseAudioType,chooseVideoType,MAX_SECONDS,validTake} from '../../public/library/games/us-citizenship/pronunciation.mjs';
test('one to five self-ratings give a 20 to 100 point score and incomplete scores are rejected',()=>{
 assert.equal(score100([5,5,5]),100);
 assert.equal(score100([1,1,1]),20);
 assert.equal(score100([4,3,5]),80);
 for(const r of [[3,0,4],[3,4],[3,4,6],[4.1,4,4],['4',4,4]])assert.equal(score100(r),null)
});
test('daily chart is local-calendar based, deduplicated per item, and chronological',()=>{
 assert.equal(localDay(new Date(2026,11,19,23,59)),'2026-12-19');
 const all=[{day:'2026-12-19',prompt:'A',score:80,at:2},{day:'2026-12-19',prompt:'A',score:60,at:1},{day:'2026-12-19',prompt:'B',score:90,at:3},{day:'2026-12-18',prompt:'A',score:70,at:1},{day:'2026-12-20',prompt:'B',score:90,at:1}];
 assert.deepEqual(dailyScores(all,new Date(2026,11,19),2),[{day:'2026-12-18',count:1,score:70},{day:'2026-12-19',count:2,score:85}])
 assert.deepEqual(previousScores(all,'A','2026-12-19').map(x=>x.score),[70,80]);
});
test('recording accepts WebM, Safari MP4, and browser defaults',()=>{
 assert.equal(chooseAudioType(t=>t==='audio/webm;codecs=opus'),'audio/webm;codecs=opus');
 assert.equal(chooseAudioType(t=>t==='audio/mp4'),'audio/mp4');
 assert.equal(chooseAudioType(()=>false),'');
 assert.equal(chooseVideoType(t=>t==='video/mp4'),'video/mp4');
 assert.equal(chooseVideoType(t=>t==='video/webm;codecs=vp8,opus'),'video/webm;codecs=vp8,opus');
 assert.equal(validTake(0,1),false);
 assert.equal(validTake(500,0.1),false);
 assert.equal(validTake(500,MAX_SECONDS),true);
});
