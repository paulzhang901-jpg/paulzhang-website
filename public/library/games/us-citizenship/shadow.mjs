import {MAX_SECONDS,localDay,score100,dailyScores,previousScores,chooseAudioType,chooseVideoType,validTake} from './pronunciation.mjs';

const dbName='civics-shadow-practice-2025', storeName='recordings', scoresKey='road-us-civics-shadow-scores-v1';
const stopTracks=stream=>stream?.getTracks().forEach(t=>t.stop());
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let dbPromise;
function database(){
 if(!dbPromise)dbPromise=new Promise((resolve,reject)=>{
  if(!globalThis.indexedDB){reject(new Error('Local storage unavailable'));return}
  const r=indexedDB.open(dbName,1);
  r.onupgradeneeded=()=>{const s=r.result.createObjectStore(storeName,{keyPath:'id'});s.createIndex('prompt','prompt')};
  r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.onblocked=()=>reject(new Error('Local recording storage is blocked'));
 }).catch(e=>{dbPromise=undefined;throw e});
 return dbPromise
}
async function readFor(prompt){
 const db=await database();
 return new Promise((resolve,reject)=>{
  const request=db.transaction(storeName).objectStore(storeName).index('prompt').getAll(prompt);
  request.onsuccess=()=>resolve(request.result.filter(r=>r.blob instanceof Blob).sort((a,b)=>b.at-a.at));request.onerror=()=>reject(request.error)
 })
}
async function writeRecord(row){const db=await database();await new Promise((resolve,reject)=>{
 const tx=db.transaction(storeName,'readwrite');const s=tx.objectStore(storeName);s.put(row);
 const req=s.getAll();
 req.onsuccess=()=>{const rest=req.result.sort((a,b)=>b.at-a.at).slice(120);for(const x of rest)s.delete(x.id)};
 tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error)
})}
async function deleteRecord(id){const db=await database();await new Promise((resolve,reject)=>{
 const tx=db.transaction(storeName,'readwrite');tx.objectStore(storeName).delete(id);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error)
})}
function readScores(){
 try{const a=JSON.parse(localStorage.getItem(scoresKey)||'[]');return Array.isArray(a)?a:[]}catch{return []}
}
function writeScore(s){
 const list=readScores().filter(x=>x&&!(x.prompt===s.prompt&&x.day===s.day));list.push(s);
 localStorage.setItem(scoresKey,JSON.stringify(list.sort((a,b)=>b.at-a.at).slice(0,1200)));
}
const labels=['清晰度','重音和节奏','读完整了吗'];
const guides=['听清每个词，尤其是容易漏掉的词尾。','对照示范的重音、停顿和连读。','检查有无漏词、加词或读错词序。'];

export function createShadow(stopOutside){
 let el=null,config=null,recordings=[],token=0,media=null,currentURL='',clock=null,deadline=null,permissionTimer=null,started=0,recordState='idle',countdown=0,selected='',info='',warn=false,staged=null,listened=false,scoreDraft=[],deleteAsk=false,recordID=0,kind='audio';
 function revoke(){if(currentURL){URL.revokeObjectURL(currentURL);currentURL=''}}
 function teardownRecording(){clearTimeout(permissionTimer);permissionTimer=null;clearTimeout(deadline);clearInterval(clock);deadline=clock=null;const m=media;media=null;if(m){m.onstop=null;if(m.state!=='inactive')try{m.stop()}catch{}stopTracks(m.stream)}recordState='idle'}
 function pausePlayers(){el?.querySelectorAll('audio,video').forEach(a=>a.pause())}
 function clear(){
  token++;pausePlayers();teardownRecording();revoke();el=null;config=null;recordings=[];selected='';staged=null;listened=false;scoreDraft=[];deleteAsk=false;kind='audio'
 }
 const cur=()=>recordings.find(r=>r.id===selected)||null;
 const maybeInFrame=()=>{try{return window.self!==window.top}catch{return true}};
 const source=(x)=>'./'+x.folder+'/'+x.clip+'.mp3';
 const safeConfig=c=>c&&typeof c.text==='string'&&/^(audio-v2|audio-vocab)$/.test(c.folder)&&/^[a-z0-9-]+$/.test(c.clip)&&/^[a-z0-9-]+$/.test(c.id)&&c.text.length<1000;
 const btn=(act,t,d=false)=>'<button type="button" data-shadow-control="'+act+'" '+(d?'disabled':'')+'>'+t+'</button>';
 function chart(){
  const ds=dailyScores(readScores()), previous=previousScores(readScores(),config.id), recent=previous.at(-1), before=previous.length>1?previous.at(-2):null;
  const diff=recent&&before?recent.score-before.score:null;
  return '<details class="shadow-history" open><summary>近 7 天自评分</summary>'+
   (recent?'<p>这一项最近一次：<b>'+recent.score+' / 100</b>（'+recent.day+'）'+(diff!==null?'，相比上一次'+(diff===0?'持平':diff>0?' +'+diff+' 分':' '+diff+' 分'):'')+'</p>':'<p>给本次跟读打分后，就能在这里看到记录。</p>')+
   '<div class="shadow-days">'+ds.map(r=>'<div><small>'+r.day.slice(5)+'</small><b>'+(r.score===null?'—':r.score)+'</b><small>'+(r.count?r.count+' 项':'未评分')+'</small></div>').join('')+'</div></details>'
 }
 function render(){
  if(!el||!config)return;const r=cur();pausePlayers();revoke();
  if(r?.blob)currentURL=URL.createObjectURL(r.blob);
  const busy=['waiting','recording','saving'].includes(recordState),ready=recordState==='recording';
  const outline='<header><span class="kicker">LISTEN · RECORD · COMPARE</span><h3>跟读录音</h3><p class="shadow-target" lang="en">'+esc(config.text)+'</p></header>';
  const open='?practice='+encodeURIComponent(config.id);
  const practiceLink=esc(new URL(open,document.baseURI).href);
  const permission='<p class="muted shadow-browser-link">'+(maybeInFrame()?'ChatGPT 预览里若听不到声音或无法录音：':'如果当前窗口无法使用声音或麦克风：')+' <a href="'+practiceLink+'" target="_blank" rel="noopener">在浏览器打开同一项练习 ↗</a></p>'; const max=kind==='video'?30:MAX_SECONDS;
  const waiting=recordState==='waiting', blockPlayback=recordState==='recording'||recordState==='saving';
  el.innerHTML=outline+permission+'<p>先听美式女声，再录自己；戴耳机或等示范放完，避免把示范音一起录进去。</p>'+
   '<div class="shadow-two"><div><h4>1. 听示范</h4><audio data-shadow-model controls preload="none" src="'+source(config)+'"></audio><div class="buttons">'+btn('model-play','▶ 播放示范',blockPlayback)+btn('model-slow','慢速示范',blockPlayback)+'</div><p data-shadow-audio-status role="status" hidden></p><a href="'+source(config)+'" target="_blank" rel="noopener">单独打开示范音频 ↗</a></div>'+
   '<div><h4>2. 录自己的声音</h4><div class="buttons">'+btn('record','开始录音',busy)+(config.video?btn('record-video','录像（可选）',busy):'')+btn('stop',kind==='video'?'停止录像':'停止录音',!ready)+(waiting?btn('record-cancel','取消等待'):'')+'</div><p data-shadow-timer aria-live="off">'+(ready?'正在录'+(kind==='video'?'像':'音')+' · '+countdown+' 秒：最多 '+max+' 秒':recordState==='waiting'?'等待麦克风权限… 如果没有弹出「允许」，可先取消，再用上面的浏览器链接。':recordState==='saving'?'正在保存…':'录音最多 '+MAX_SECONDS+' 秒'+(config.video?'，录像最多 30 秒':'')+'；每项每天保留同类最后一次。')+'</p>'+(ready&&kind==='video'?'<video muted playsinline autoplay data-shadow-camera aria-label="本机摄像头预览"></video>':'')+'</div></div>'+
   (r?'<div class="shadow-listen"><h4>3. 回放对比</h4><div class="field"><label for="shadow-take">选一段自己的录制</label><select id="shadow-take" '+(busy?'disabled':'')+' aria-label="选择录制日期">'+recordings.map(v=>'<option value="'+esc(v.id)+'" '+(v.id===selected?'selected':'')+'>'+esc(v.day)+(v.day===localDay()?' · 今天':'')+(v.kind==='video'?' · 录像':' · 录音')+'</option>').join('')+'</select></div>'+(r.kind==='video'?'<video data-shadow-take controls playsinline preload="metadata" src="'+esc(currentURL)+'"></video>':'<audio data-shadow-take controls preload="metadata" src="'+esc(currentURL)+'"></audio>')+
   '<div class="buttons">'+btn('compare','顺序播放：示范 → 我的录制',busy)+btn('save-audio','下载这段录制',busy)+btn('delete','删除这段录制',busy)+'</div>'+
   (deleteAsk?'<p class="warn" role="status">只从这个浏览器删除选中的这段录音；已保存的自评分不会删除。'+btn('delete-confirm','确认删除')+btn('cancel-delete','取消')+'</p>':'')+
   '</div>':'')+
   (r?'<form class="shadow-score"><h4>4. 回听后给自己打分</h4><p class="muted">每项 1–5，三项合成百分制。这是自评，不是机器发音分数。</p><div class="shadow-ratings">'+labels.map((l,i)=>'<label><b>'+l+'</b><small>'+guides[i]+'</small><select name="rating'+i+'" required aria-label="'+l+'" '+(!listened||busy?'disabled':'')+'><option value="">请选择</option>'+[1,2,3,4,5].map(n=>'<option '+(scoreDraft[i]===n?'selected':'')+' value="'+n+'">'+n+(n===1?' · 要再练':n===5?' · 很满意':'')+'</option>').join('')+'</select></label>').join('')+'</div><button type="submit" class="primary" '+(!listened||busy?'disabled':'')+'>保存自评分</button>'+(!listened?'<p class="muted">先回放自己的录音，再打分。</p>':'')+'</form>':'')+
   (info?'<p class="'+(warn?'warn':'success')+'" role="status">'+esc(info)+'</p>':'')+chart()+
   '<p class="muted shadow-privacy">只有点击录制后才会使用麦克风；摄像头只在选择录像时开启。录音、录像和分数只保存在当前浏览器，不上传。录制库最多保留最近 120 段；可下载备份。</p>';
  const m=el.querySelector('[data-shadow-model]'),my=el.querySelector('[data-shadow-take]'),cam=el.querySelector('[data-shadow-camera]'); if(cam&&media){try{cam.srcObject=media.stream;cam.play().catch(()=>{})}catch{/* An unavailable live preview must not interrupt capture. */}}
  const audioStatus=el.querySelector('[data-shadow-audio-status]');
  m?.addEventListener('play',()=>{if(recordState==='recording'||recordState==='saving'){m.pause();return}stopOutside();my?.pause()});
  m?.addEventListener('playing',()=>{if(audioStatus)audioStatus.hidden=true});
  m?.addEventListener('error',()=>playbackNotice(m,'示范音未能加载。请试「单独打开示范音频」。'));
  my?.addEventListener('play',()=>{if(recordState!=='idle'){my.pause();return}stopOutside();m?.pause()});
  my?.addEventListener('ended',()=>{if(listened)return;listened=true;const f=el?.querySelector('.shadow-score');if(f){f.querySelectorAll('select,button').forEach(n=>n.disabled=false);const p=f.querySelector('button+p');if(p)p.textContent='现在可以给这一段跟读打分。'}})
 }
 function playbackNotice(player,txt){if(!el||el.querySelector('[data-shadow-model]')!==player)return;const p=el.querySelector('[data-shadow-audio-status]');if(p){p.textContent=txt;p.hidden=false}}
 function cancelWaiting(txt){if(recordState!=='waiting')return;++recordID;teardownRecording();message(txt,true)}
 function message(s,w=false){info=s;warn=w;render()}
 async function mount(node,c){
  clear();if(!node||!safeConfig(c))return;el=node;config=c;info='';warn=false;const active=token;
  render();
  try{const list=await readFor(c.id);if(active!==token||!el)return;if(recordState==='idle'&&!recordings.length&&list.length){recordings=list;selected=list[0]?.id||'';render()}}catch{if(active===token&&el&&recordState==='idle'&&el.querySelector('[data-shadow-model]')?.paused){message('浏览器可能不允许保存录音。本次仍可尝试录制、回放或下载。',true)}}
 }
 async function start(requestVideo=false){
  if(!config||!el||recordState!=='idle')return;
  if(!window.isSecureContext||!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){message('当前窗口不能录音。请用新版 Safari、Chrome 或 Edge 打开游戏页面。',true);return}
  if(requestVideo&&!config.video)return;
  const policy=document.permissionsPolicy||document.featurePolicy;
  if(maybeInFrame()&&policy?.allowsFeature&&(!policy.allowsFeature('microphone')||(requestVideo&&!policy.allowsFeature('camera')))){message('这个预览不允许使用录制设备。请用上方链接在浏览器打开同一项练习。',true);return}
  kind=requestVideo?'video':'audio';const recordingKind=kind, max=requestVideo?30:MAX_SECONDS;
  pausePlayers();stopOutside();const activity=token, id=++recordID, c=config;
  recordState='waiting';info='';warn=false;deleteAsk=false;
  let req;
  try{req=navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true},video:requestVideo?{width:{ideal:480},height:{ideal:360},frameRate:{ideal:15,max:24},facingMode:'user'}:false})}catch{recordState='idle';message('无法打开麦克风。请检查浏览器权限。',true);return}
  render();
  permissionTimer=setTimeout(()=>cancelWaiting('没有收到麦克风权限。可重试；如果仍没有提示，请在浏览器打开，并允许麦克风。'),12000);
  try{
   const stream=await req;if(activity!==token||id!==recordID||!el){stopTracks(stream);return}
   clearTimeout(permissionTimer);permissionTimer=null;pausePlayers();stopOutside();
   const type=(requestVideo?chooseVideoType:chooseAudioType)(x=>MediaRecorder.isTypeSupported?.(x)===true);
   let rec;try{rec=new MediaRecorder(stream,{...(type?{mimeType:type}:{}),...(requestVideo?{videoBitsPerSecond:320000,audioBitsPerSecond:48000}:{})})}catch(e){stopTracks(stream);throw e}
   media=rec;const parts=[];
   rec.ondataavailable=e=>{if(e.data.size)parts.push(e.data)};
   rec.onerror=()=>{if(activity!==token)return;teardownRecording();message('录音中断。请检查麦克风后重试。',true)};
   rec.onstop=async()=>{
    const secs=Math.min((performance.now()-started)/1000,max+.5);
    clearTimeout(deadline);clearInterval(clock);stopTracks(stream);media=null;
    if(activity!==token||id!==recordID||!el)return;
    const blob=new Blob(parts,{type:rec.mimeType||parts[0]?.type||(requestVideo?'video/webm':'audio/webm')});
    if(!validTake(blob.size,secs)){recordState='idle';message('录音太短或没有生成文件。请先读完，再按停止。',true);return}
    const day=localDay(),row={id:c.id+'|'+day+(requestVideo?'|video':''),prompt:c.id,day,at:Date.now(),blob,seconds:secs,kind:recordingKind};
    recordState='saving';staged=row;listened=false;scoreDraft=[];
    recordings=[row,...recordings.filter(x=>x.id!==row.id)];selected=row.id;render();
    try{await writeRecord(row);if(activity!==token||id!==recordID||!el)return;recordState='idle';staged=null;message((requestVideo?'录像':'录音')+'已保存在本机。现在可以和示范对比。')}
    catch{if(activity!==token||id!==recordID||!el)return;recordState='idle';message('浏览器未保存这一段。现在仍可回放，请在离开前下载。',true)}
   };
   started=performance.now();countdown=0;rec.start();recordState='recording';render();
   clock=setInterval(()=>{const label=el?.querySelector('[data-shadow-timer]');countdown=Math.min(max,Math.floor((performance.now()-started)/1000));if(label)label.textContent='正在录'+(kind==='video'?'像':'音')+' · '+countdown+' 秒：最多 '+max+' 秒'},300);
   deadline=setTimeout(()=>{if(media===rec&&rec.state!=='inactive')rec.stop()},max*1000);
  }catch(e){if(activity!==token||id!==recordID||!el)return;teardownRecording();message(e?.name==='NotFoundError'?'没有找到所需的麦克风或摄像头。请连接设备后重试。':'没有取得录制权限。请允许麦克风；录像还需允许摄像头。也可在新标签页打开。',true)}
 }
 function handle(a){
  if(!el||!config)return false;const m=el.querySelector('[data-shadow-model]'),mine=el.querySelector('[data-shadow-take]'),r=cur();
  if(a==='record'||a==='record-video'){start(a==='record-video');return true}
  if(a==='stop'){if(media?.state==='recording'){recordState='saving';media.stop();render()}return true}
  if(a==='record-cancel'){cancelWaiting('已取消等待。听示范不需要麦克风权限。');return true}
  if((a==='model-play'||a==='model-slow')&&m){m.playbackRate=a==='model-slow'?.8:1;try{m.currentTime=0}catch{}m.play().catch(e=>{if(e?.name!=='AbortError')playbackNotice(m,'示范音未能播放。请试「单独打开示范音频」，并检查浏览器标签页是否静音。')});return true}
  if(a==='compare'&&m&&mine){
   m.onended=()=>{m.onended=null;if(!el?.contains(mine))return;mine.currentTime=0;mine.play().catch(()=>message('如果浏览器不允许连续播放，请手动点自己的录音。',true))};
   m.playbackRate=1;try{m.currentTime=0}catch{}m.play().catch(()=>message('示范音未能播放，请重试。',true));return true
  }
  if(a==='save-audio'&&r){const x=document.createElement('a');x.href=currentURL;x.download='跟读-'+config.id+'-'+r.day+(r.blob.type.includes('mp4')?(r.kind==='video'?'.mp4':'.m4a'):r.blob.type.includes('ogg')?'.ogg':'.webm');x.click();return true}
  if(a==='delete'&&r){deleteAsk=true;render();return true}
  if(a==='cancel-delete'){deleteAsk=false;render();return true}
  if(a==='delete-confirm'&&r){const active=token;deleteAsk=false;
   const remove=()=>{if(active!==token)return;recordings=recordings.filter(x=>x.id!==r.id);selected=recordings[0]?.id||'';listened=false;scoreDraft=[];message('所选录音已从此浏览器删除。')};
   if(staged?.id===r.id){staged=null;remove()}else deleteRecord(r.id).then(remove).catch(()=>{if(active===token)message('暂时无法删除这段录制。',true)});return true}
  return false
 }
 function pick(e){if(e.target.id!=='shadow-take'||!el?.contains(e.target))return false;selected=e.target.value;listened=false;scoreDraft=[];deleteAsk=false;render();return true}
 function submit(f){
  if(!f.classList.contains('shadow-score')||!el?.contains(f))return false;
  if(!listened||!cur()||recordState!=='idle')return true;
  const x=new FormData(f),rat=[0,1,2].map(i=>Number(x.get('rating'+i))),score=score100(rat);
  if(score===null){message('请完成三项评分。',true);return true}
  scoreDraft=rat;const r=cur(),day=r.day;
  try{writeScore({prompt:config.id,day,ratings:rat,score,at:Date.now()});message('已保存 '+day+' 的自评分：'+score+' / 100。')}
  catch{message('本机无法保存分数。本次自评是 '+score+' / 100。',true)}
  return true
 }
 return {mount,clear,handle,pick,submit}
}
