import test from 'node:test';
import assert from 'node:assert/strict';
import {createShadow} from '../../public/library/games/us-citizenship/shadow.mjs';
test('a pending microphone request can be canceled and does not lock the example',async()=>{
 const oldWin=globalThis.window, oldNav=Object.getOwnPropertyDescriptor(globalThis,'navigator');
 const self={};globalThis.window={self,top:self,isSecureContext:true,MediaRecorder:class{}};
 const oldDoc=globalThis.document;globalThis.document={baseURI:'https://example.com/'};
 let grant;
 Object.defineProperty(globalThis,'navigator',{configurable:true,value:{mediaDevices:{getUserMedia:()=>new Promise(r=>{grant=r})}}});
 const media={paused:true,playbackRate:1,addEventListener(type,fn){if(type==='play')this.onPlay=fn},play(){this.paused=false;this.onPlay?.();return Promise.resolve()},pause(){this.paused=true}};
 const node={innerHTML:'',querySelector:s=>s==='[data-shadow-model]'?media:null,querySelectorAll:()=>[media]};
 const shadow=createShadow(()=>{});
 try{
  await shadow.mount(node,{id:'word-key1',clip:'key1',folder:'audio-vocab',text:'federal republic'});
  shadow.handle('record');
  assert.match(node.innerHTML,/等待麦克风权限/);
  media.play();
  assert.equal(media.paused,false,'Pending permission must not pause the example');
  assert.match(node.innerHTML,/data-shadow-control="record-cancel"/);
  shadow.handle('record-cancel');
  assert.doesNotMatch(node.innerHTML,/等待麦克风权限/);
  let stopped=0;grant({getTracks:()=>[{stop:()=>stopped++}]});
  await Promise.resolve();await Promise.resolve();assert.equal(stopped,1,'Late permission grant must not start a canceled take');
 }finally{shadow.clear();globalThis.document=oldDoc;globalThis.window=oldWin;Object.defineProperty(globalThis,'navigator',oldNav)}
});
