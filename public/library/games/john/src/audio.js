import {normalizeRate,canUseRecording} from './audio-policy.js';
let activeObjectURL=null;
let mediaPlayer=null;
function unlockPlayer(){
 if(!mediaPlayer){mediaPlayer=new Audio();mediaPlayer.setAttribute('playsinline','');}
 const a=mediaPlayer; a.onended=null;a.onerror=null;a.ontimeupdate=null;
 // 10 ms PCM silence: gesture permission only, never a teaching voice.
 const wav=new Uint8Array(1004);const v=new DataView(wav.buffer);
 for(const [p,t] of [[0,'RIFF'],[8,'WAVE'],[12,'fmt '],[36,'data']])for(let i=0;i<t.length;i++)wav[p+i]=t.charCodeAt(i);
 v.setUint32(4,996,true);v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,48000,true);v.setUint32(28,96000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);v.setUint32(40,960,true);
 const u=URL.createObjectURL(new Blob([wav],{type:'audio/wav'}));a.src=u;active=a;
 const primed=a.play();Promise.resolve(primed).catch(()=>{}).finally(()=>URL.revokeObjectURL(u));return a;
}
let active=null,timer=null,generation=0;
let recorder=null,stream=null,chunks=[],blobURL=null,recordGeneration=0,recordTimer=null;
export function stopAudio(){generation++;clearTimeout(timer);if(active?.pause){active.onended=null;active.onerror=null;active.pause();}if('speechSynthesis' in window)window.speechSynthesis.cancel();active=null;if(activeObjectURL){URL.revokeObjectURL(activeObjectURL);activeObjectURL=null;}}
const chapterIndexes=new Map();
async function audioIndex(reference=''){
 const key=/^JOHN-(0[1-9]|1[0-9]|2[01])-\d{2}$/.exec(reference)?.[1]??'all';
 if(!chapterIndexes.has(key)){
  const file=key==='all'?'index.json':'chapter-'+key+'-index.json';
  chapterIndexes.set(key,fetch(new URL('media/audio/'+file+'?v=john-public-ch19-1',document.baseURI)).then(r=>{if(!r.ok)throw Error();return r.json();}).catch(()=>{chapterIndexes.delete(key);return {entries:{}};}));
 }
 return chapterIndexes.get(key);
}
export async function speak(text,{lang='en-US',rate=1,repeat=1,scripture=false,reference='',groupId='',onStatus=()=>{},onEnd=()=>{},onProgress=()=>{}}={}){
 stopAudio();const audio=unlockPlayer();const gen=generation;const speed=normalizeRate(rate);const repetitions=[1,2,3].includes(Number(repeat))?Number(repeat):1;
 if(!['en-US','zh-CN'].includes(lang)){onStatus('不支持的语言；不会混用中英文音色。');onEnd();return;}
 onStatus('正在准备示范朗读…');const index=await audioIndex(reference);if(gen!==generation)return;const entry=scripture?(groupId?index.scriptureEntries?.[reference]?.groups?.[groupId]:index.scriptureEntries?.[reference]?.full):index.entries?.[lang+'\n'+text];
 if(scripture&&entry&&(!canUseRecording(entry,true,reference)||entry.text!==text)){onStatus('本节经文的朗读音频暂不可用，不会改播其他译本。');onEnd();return;}
 const done=()=>{if(gen!==generation)return;clearTimeout(timer);active=null;if(activeObjectURL){URL.revokeObjectURL(activeObjectURL);activeObjectURL=null;}onEnd();};
 let fallbackStarted=false;
 const fallback=async(reason='')=>{
  if(gen!==generation||fallbackStarted)return;fallbackStarted=true;
  onStatus(reason+'未切换为其他人的声音。可再试一次，或检查设备的媒体音量。');done();
 };
 if(!entry?.url||!/^\.\/media\/audio\/[a-f0-9]{64}\.bin$/.test(entry.url)||entry.lang!==lang){await fallback('本句暂时没有示范朗读。');return;}
 let playbackURL;
 try{
  if(entry.container!=='mp3-bank-v1'||!Number.isInteger(entry.byteOffset)||!Number.isInteger(entry.byteLength)||entry.byteLength<1)throw Error('Invalid bank');
  const start=entry.byteOffset,end=start+entry.byteLength-1;const r=await fetch(entry.url,{headers:{Range:'bytes='+start+'-'+end}});if(!r.ok)throw Error('Audio request failed');let data=await r.arrayBuffer();
  if(r.status===200)data=data.slice(start,end+1);else if(r.status!==206)throw Error('Unexpected range response');if(data.byteLength!==entry.byteLength)throw Error('Wrong clip length');
  const hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',data))].map(x=>x.toString(16).padStart(2,'0')).join('');if(hash!==entry.sha256)throw Error('Wrong clip integrity');
  if(gen!==generation)return;playbackURL=URL.createObjectURL(new Blob([data],{type:'audio/mpeg'}));activeObjectURL=playbackURL;
 }catch{await fallback('示范朗读加载失败。');return;}
 audio.pause();audio.src=playbackURL;active=audio;audio.preload='auto';audio.playbackRate=speed;audio.preservesPitch=true;audio.mozPreservesPitch=true;audio.webkitPreservesPitch=true;let pass=0;
 audio.ontimeupdate=()=>{if(gen===generation)onProgress({elapsed:audio.currentTime,duration:audio.duration,source:'recording',timings:entry.timings??null});};
 audio.onended=()=>{if(gen!==generation)return;if(++pass<repetitions){timer=setTimeout(()=>{if(gen!==generation)return;audio.currentTime=0;audio.play().catch(()=>fallback('示范朗读重播失败。'));},800);}else{onStatus('示范朗读已结束 · 已播放 '+repetitions+' 遍 · 可以再听或跟读。');done();}};
 audio.onerror=()=>{if(gen===generation){audio.pause();fallback('示范朗读加载失败。');}};
 try{onStatus('正在播放示范朗读 · '+(lang==='en-US'?'英文':'中文')+' · '+speed+'× · 共 '+repetitions+' 遍');await audio.play();}catch{if(gen===generation)await fallback('示范朗读无法播放。');}
}
export async function startRecording(onState){
 if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){onState('此浏览器不支持录音；请使用手机录音机练习。');return false;}
 const generation=++recordGeneration;
 try{const acquired=await navigator.mediaDevices.getUserMedia({audio:true});if(generation!==recordGeneration){acquired.getTracks().forEach(t=>t.stop());return false;}stream=acquired;chunks=[];recorder=new MediaRecorder(stream);recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};recorder.onstop=()=>{clearTimeout(recordTimer);stream?.getTracks().forEach(t=>t.stop());stream=null;if(generation!==recordGeneration){chunks=[];return;}if(blobURL)URL.revokeObjectURL(blobURL);blobURL=URL.createObjectURL(new Blob(chunks,{type:recorder.mimeType}));chunks=[];stream?.getTracks().forEach(t=>t.stop());stream=null;onState('录音已停止。仅保存在本页内存中，可与示范比较。',blobURL);};recorder.start();onState('录音中，最长60秒。请读出自己的回答。');recordTimer=setTimeout(()=>{if(recorder?.state==='recording')stopRecording();},60000);return true;
 }catch{stream?.getTracks().forEach(t=>t.stop());stream=null;onState('未获麦克风权限或设备不可用。允许权限后可重试，也可直接口头练习。');return false;}
}
export function stopRecording(){clearTimeout(recordTimer);if(recorder?.state==='recording')recorder.stop();}
export function clearRecording(){recordGeneration++;clearTimeout(recordTimer);stopRecording();stream?.getTracks().forEach(t=>t.stop());stream=null;if(blobURL)URL.revokeObjectURL(blobURL);blobURL=null;chunks=[];}
window.addEventListener('pagehide',()=>{stopAudio();stream?.getTracks().forEach(t=>t.stop());if(blobURL)URL.revokeObjectURL(blobURL);});
