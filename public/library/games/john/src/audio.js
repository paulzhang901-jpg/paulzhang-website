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
let active=null,timer=null,generation=0,indexPromise=null;
let recorder=null,stream=null,chunks=[],blobURL=null,recordGeneration=0,recordTimer=null;
export function stopAudio(){generation++;clearTimeout(timer);if(active?.pause){active.onended=null;active.onerror=null;active.pause();}if('speechSynthesis' in window)window.speechSynthesis.cancel();active=null;if(activeObjectURL){URL.revokeObjectURL(activeObjectURL);activeObjectURL=null;}}
async function audioIndex(){if(!indexPromise)indexPromise=fetch(new URL('media/audio/index.json?v=20261217-audio2',document.baseURI)).then(r=>{if(!r.ok)throw Error();return r.json();}).catch(()=>{indexPromise=null;return {entries:{}};});return indexPromise;}
export async function speak(text,{lang='en-US',rate=1,repeat=1,scripture=false,reference='',groupId='',onStatus=()=>{},onEnd=()=>{},onProgress=()=>{}}={}){
 stopAudio();const audio=unlockPlayer();const gen=generation;const speed=normalizeRate(rate);const repetitions=[1,2,3].includes(Number(repeat))?Number(repeat):1;
 if(!['en-US','zh-CN'].includes(lang)){onStatus('不支持的语言；不会混用中英文音色。');onEnd();return;}
 onStatus('正在加载 Paul Zhang 本人AI配音…');const index=await audioIndex();if(gen!==generation)return;const entry=scripture?(groupId?index.scriptureEntries?.[reference]?.groups?.[groupId]:index.scriptureEntries?.[reference]?.full):index.entries?.[lang+'\n'+text];
 if(scripture&&entry&&(!canUseRecording(entry,true,reference)||entry.text!==text)){onStatus('此处尚未接入已核对的授权原始录音；不会改用合成其他译本朗读。');onEnd();return;}
 const done=()=>{if(gen!==generation)return;clearTimeout(timer);active=null;if(activeObjectURL){URL.revokeObjectURL(activeObjectURL);activeObjectURL=null;}onEnd();};
 let fallbackStarted=false;
 const fallback=async(reason='')=>{
  if(gen!==generation||fallbackStarted)return;fallbackStarted=true;
  onStatus(reason+'未切换为其他人的声音。请再次点击播放；手机请检查媒体音量，或用系统浏览器打开。');done();
 };
 if(!entry?.url||!/^\.\/media\/audio\/[a-f0-9]{64}\.bin$/.test(entry.url)||entry.lang!==lang){await fallback('本句尚无预生成录音。');return;}
 let playbackURL;
 try{
  if(entry.container!=='mp3-bank-v1'||!Number.isInteger(entry.byteOffset)||!Number.isInteger(entry.byteLength)||entry.byteLength<1)throw Error('Invalid bank');
  const start=entry.byteOffset,end=start+entry.byteLength-1;const r=await fetch(entry.url,{headers:{Range:'bytes='+start+'-'+end}});if(!r.ok)throw Error('Audio request failed');let data=await r.arrayBuffer();
  if(r.status===200)data=data.slice(start,end+1);else if(r.status!==206)throw Error('Unexpected range response');if(data.byteLength!==entry.byteLength)throw Error('Wrong clip length');
  const hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',data))].map(x=>x.toString(16).padStart(2,'0')).join('');if(hash!==entry.sha256)throw Error('Wrong clip integrity');
  if(gen!==generation)return;playbackURL=URL.createObjectURL(new Blob([data],{type:'audio/mpeg'}));activeObjectURL=playbackURL;
 }catch{await fallback('本人配音加载失败。');return;}
 audio.pause();audio.src=playbackURL;active=audio;audio.preload='auto';audio.playbackRate=speed;audio.preservesPitch=true;audio.mozPreservesPitch=true;audio.webkitPreservesPitch=true;let pass=0;
 audio.ontimeupdate=()=>{if(gen===generation)onProgress({elapsed:audio.currentTime,duration:audio.duration,source:'recording',timings:entry.timings??null});};
 audio.onended=()=>{if(gen!==generation)return;if(++pass<repetitions){timer=setTimeout(()=>{if(gen!==generation)return;audio.currentTime=0;audio.play().catch(()=>fallback('录音重播失败。'));},800);}else{onStatus((scripture?'WEB AI示范配音':'本地神经录音')+'播放完成 · '+repetitions+'遍 · 可再次跟读。');done();}};
 audio.onerror=()=>{if(gen===generation){audio.pause();fallback('本地录音加载失败。');}};
 try{onStatus((scripture?'WEB公有领域文本 · Paul Zhang AI配音':'本地预生成神经录音 · Paul Zhang AI声音')+' · '+lang+' · '+speed+'× · 共'+repetitions+'遍（保持音高）');await audio.play();}catch{if(gen===generation)await fallback('本地录音无法播放。');}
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
