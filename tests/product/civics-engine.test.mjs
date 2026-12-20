import test from 'node:test';
import assert from 'node:assert/strict';
import {status,limits,step,progress,shuffle,validOrder,canCertificate,earnedStages} from '../../public/library/games/us-citizenship/engine.mjs';
test('standard passes immediately at twelve correct',()=>{let s={right:0,wrong:0};for(let i=0;i<12;i++)s=step(s,true);assert.equal(status(s),'pass');assert.deepEqual(step(s,false),s)});
test('standard stops at nine wrong',()=>{let s={right:11,wrong:8};assert.equal(status(step(s,false)),'fail');assert.equal(status(step(s,true)),'pass');assert.equal(limits().max,20)});
test('65/20 mode uses 10, 6, 5',()=>{assert.equal(limits('special').max,10);assert.equal(status({right:6,wrong:0},'special'),'pass');assert.equal(status({right:5,wrong:5},'special'),'fail')});
test('normal reward replay, malformed records, and scope do not increase progress',()=>{const p={1:255,2:127,129:255,3:-1,4:511};assert.equal(progress(p),1);assert.deepEqual(earnedStages(p),[])});
test('certificate strictly requires 128 distinct full levels and standard pass',()=>{const p=Object.fromEntries(Array.from({length:128},(_,i)=>[i+1,255]));assert.equal(earnedStages(p).length,6);assert.equal(canCertificate(p,false),false);assert.equal(canCertificate(p,true),true);delete p[128];assert.equal(canCertificate(p,true),false)});
test('shuffling preserves population and ordering accepts identical display tiles',()=>{const a=[1,2,3,4];assert.deepEqual(shuffle(a,()=>0).sort(),a);assert.ok(validOrder(['A','B','A'],['A','B','A']));assert.ok(!validOrder(['A','B','A'],['B','A','A']))});
