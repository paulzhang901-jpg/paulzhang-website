import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {rankPlayers, certificateRecipients, correctCelebration} from "../../services/bible-numbers-live/prizes.mjs";

const final={phase:"ended",players:[{name:"第二位",points:150},{name:"并列甲",points:300},{name:"并列乙",points:300}]};
test("The leaderboard ranks by points with shared placements and no arbitrary tie-break",()=>{
  assert.deepEqual(rankPlayers(final.players).map(p=>[p.name,p.rank]),[["并列甲",1],["并列乙",1],["第二位",3]]);
  assert.equal(rankPlayers(Array.from({length:50},(_,i)=>({name:"测试"+i,points:50-i}))).length,50);
});
test("Certificates are available only at the end to first-place finishers and the host",()=>{
  assert.deepEqual(certificateRecipients({host:true},final).map(x=>x.name),["并列甲","并列乙"]);
  assert.deepEqual(certificateRecipients({name:"并列乙"},final).map(x=>x.name),["并列乙"]);
  assert.deepEqual(certificateRecipients({name:"第二位"},final),[]);
  assert.deepEqual(certificateRecipients({host:true},{...final,phase:"reveal"}),[]);
  assert.deepEqual(certificateRecipients({host:true},{phase:"ended",players:[{name:"甲",points:0}]}),[]);
});
test("Celebration waits for reveal and plays once for each successful round",()=>{
  const r={key:"TEST001",phase:"reveal",index:2,earned:100,first:"甲"};
  assert.equal(correctCelebration({host:true},r), "TEST001:2");
  assert.equal(correctCelebration({name:"乙"},r), "TEST001:2");
  assert.equal(correctCelebration({name:"乙",lastCelebrated:"TEST001:2"},r),null);
  assert.equal(correctCelebration({name:"乙"},{...r,earned:0}),null);
  assert.equal(correctCelebration({name:"乙"},{...r,phase:"question"}),null);
});
test("The stage exposes a sound toggle and certificate download",()=>{
  const html=readFileSync("public/library/games/bible-numbers/live/index.html","utf8");
  assert.match(html,/id="sound"/);
  assert.match(html,/id="certificateDownload"/);
  assert.match(html,/id="celebrationCanvas"/);
});
