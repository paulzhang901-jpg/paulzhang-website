import QRCode from 'qrcode';
import titles from './titles.js';
import {catalog, questionsAudio} from './game-config.mjs';
import groups from './live-groups.generated.mjs';
import {createBilingualChoice} from './choices.mjs';
import {rankPlayers,certificateRecipients,correctCelebration,createCelebration,saveCertificate} from './prizes.mjs';
const API_BASE=globalThis.BIBLE_LIVE_API||'';
const $=id=>document.getElementById(id);
const slug=document.body.dataset.game||'numbers';
const game=Object.hasOwn(catalog,slug)?catalog[slug]:catalog.numbers;
const namespace=slug==='numbers'?'':slug+':';
const roomApi=slug==='numbers'?'/rooms':'/games/'+slug+'/rooms';
const celebrate=createCelebration($('celebrationCanvas'),$('celebrationBadge'));
function soundLabel(){const on=celebrate.isSoundOn();$('sound').setAttribute('aria-pressed',String(on));$('sound').textContent=on?'🔊 礼花声音：开 · Sound on':'🔇 礼花声音：关 · Sound off';}
$('sound').onclick=()=>{celebrate.toggle();soundLabel();};soundLabel();
const api=(API_BASE||((location.hostname==='localhost'||location.hostname==='127.0.0.1')?'http://localhost:8787':'')).replace(/\/$/,'');
const errorText={room_missing:'房间已结束或房间码不正确。', already_started:'已经开赛，暂时不能加入这一场。',room_full:'房间已满（最多 50 人）。',name_invalid:'请填写不超过 18 个字的昵称。',name_taken:'这个昵称已有人使用。',no_players:'至少一人加入才可开始。',closed:'这一题已截止。',duplicate:'本题已经提交过了。',state_changed:'题目或时间已改变，请查看当前状态。',not_member:'连接已过期，请重新加入。',try_again:'连接失败，请重试。'};
let session=null,last=null,nextPoll,tick=null,busy=false,audio=null,delta=0,drawKey='';
const msg=t=>$('notice').textContent=t||'';
const requested=new URL(location.href).searchParams.get('room')?.toUpperCase();
$('code').value=/^[A-Z0-9]{7}$/.test(requested||'')?requested:'';
const groupTitles=slug==='numbers'?titles:groups[slug];
for(const [i,title] of groupTitles.entries())$('group').add(new Option(`${i+1} · ${title}`,i+1));
if(!api){msg('扫码抢答服务器尚未连接。现场功能暂不可用。');$('joinForm').querySelector('button').disabled=true;$('createForm').querySelector('button').disabled=true;}
if(requested&&$('code').value)$('name').focus();
function cache(){try{sessionStorage.setItem('bible-live:'+namespace+session.key,JSON.stringify(session))}catch{}}
function cached(key){try{return JSON.parse(sessionStorage.getItem('bible-live:'+namespace+key))}catch{return null}}
async function req(path,params,token){
 const headers={};if(params)headers['Content-Type']='application/json';if(token)headers.Authorization='Bearer '+token;
 const r=await fetch(api+path,{method:params?'POST':'GET',headers,body:params?JSON.stringify(params):undefined,cache:'no-store',signal:AbortSignal.timeout(6000)});
 const value=await r.json();
 if(!r.ok)throw Error(value.error||'try_again');return value;
}
function error(e){msg(errorText[e.message]||errorText.try_again)}
function joinURL(key){const url=new URL(location.pathname,location.origin);url.searchParams.set('room',key);return url.href}
function start(s){
 session=s;cache();history.replaceState(null,'',joinURL(s.key));$('entry').hidden=true;$('stage').hidden=false;
 $('invite').hidden=!s.host;
 if(s.host){const url=joinURL(s.key);$('joinLink').href=url;QRCode.toCanvas($('qr'),url,{width:230,margin:3,errorCorrectionLevel:'M'}).catch(error);}
 poll();
}
function leave(){
 const id=session?.key;
 clearTimeout(nextPoll);clearInterval(tick);tick=null;if(audio){audio.pause();audio=null;}
 celebrate.reset();$('certificate').hidden=true;session=null;last=null;drawKey='';$('stage').hidden=true;$('entry').hidden=false;
 if(id)try{sessionStorage.removeItem('bible-live:'+namespace+id)}catch{}
 $('code').value=id||'';history.replaceState(null,'',location.pathname);
}
function show(s){
 const old=last;if(old && s.serverTime<old.serverTime)return;last=s;delta=s.serverTime-Date.now();
 const key=JSON.stringify([s.phase,s.index,s.submitted,s.earned,s.players,s.first]);
 if(drawKey===key)return;
 const changed=!old||s.phase!==old.phase||s.index!==old.index;
 drawKey=key;
 $('roomID').textContent='房间码 · '+s.key;
 let title={lobby:'等待加入 · Waiting to start',question:'抢答开始 · Answer now',reveal:'公布答案 · Answer revealed',ended:'本场结束 · Final results'}[s.phase];
 $('phaseTitle').textContent=title;
 $('invite').hidden=!(s.host&&s.phase==='lobby');
 $('questionArea').hidden=!s.question;
 $('scoreTitle').textContent=s.phase==='lobby'?'房间名单 · Players':'排行榜 · Leaderboard';
 const isLobby=s.phase==='lobby', ranked=isLobby?s.players:rankPlayers(s.players);
 $('roomCount').textContent=s.players.length+' / '+s.maxPlayers+' 人 · players';
 $('players').classList.toggle('finalRanking',s.phase==='ended');
 $('players').replaceChildren(...ranked.map(p=>{
   const li=document.createElement('li');
   if(isLobby){li.textContent=p.name;return li;}
   const position=document.createElement('span');position.className='rank-chip';position.textContent=p.rank;
   const name=document.createElement('span');name.className='rank-name';name.textContent=p.name;
   const score=document.createElement('strong');score.className='rank-score';score.textContent=p.points+' 分';
   if(p.rank===1&&p.points>0)li.className='rank-first';
   li.append(position,name,score);return li;
 }));
 renderCertificate(s,ranked);
 $('advance').hidden=!s.host||s.phase==='ended';
 $('advance').disabled=s.phase==='lobby'&&!s.players.length;
 $('advance').textContent=s.phase==='lobby'?'开始抢答 · Start':s.phase==='question'?'提前公布 · Close question':s.index===4?'看总成绩 · Finish':'下一题 · Next';
 if(s.question){
  $('questionEn').textContent=s.question.en;$('questionZh').textContent=s.question.zh;
  $('listen').hidden=!questionsAudio(slug,s.question);
  const focus=document.activeElement?.dataset?.index;
  $('choices').replaceChildren(...s.question.options.map((t,i)=>{const b=createBilingualChoice(document,t,i,s.question.optionsZh?.[i]);b.disabled=s.host||s.phase!=='question'||s.submitted||busy;b.classList.toggle('correct',s.phase==='reveal'&&t===s.correct);b.onclick=()=>submit(i);return b}));
  if(!changed&&focus!==undefined){const btn=$('choices').querySelector(`[data-index="${focus}"]`);if(btn&&!btn.disabled)btn.focus({preventScroll:true})}
  $('result').textContent=s.phase==='reveal'?[
    '正确答案 · '+s.correct+' ／ '+s.correctZh,s.ref,s.explanation,s.first?'最快答对 · '+s.first:'',s.earned!==undefined?'本题得分 · '+s.earned:''].filter(Boolean).join('　｜　'):s.submitted?'已提交，等候公布 · Answer sent':'';
 }
 if(changed){
   if(audio){audio.pause();audio=null;}
   $('phaseTitle').focus({preventScroll:true});
 }
 const award=correctCelebration(session,s);
 if(award){session.lastCelebrated=award;cache();celebrate.burst(s.host?'答对了！ '+s.first+' 最快答对':'答对了！ +'+s.earned+' 分');}
 if(changed&&s.phase==='ended'&&certificateRecipients(session,s).length)celebrate.burst('冠军出炉！ · First Place','final');
 countdown();
}
function renderCertificate(s,ranked){
 const recipients=certificateRecipients(session,s);
 $('certificate').hidden=!recipients.length;
 $('rankStatus').textContent=s.phase==='ended'&&ranked[0]?.points===0?'本场没有答对的题目，不颁发冠军证书。':'';
 if(!recipients.length)return;
 if(!session.endedAt){session.endedAt=s.serverTime;cache();}
 const dateText=new Intl.DateTimeFormat('zh-CN',{year:'numeric',month:'long',day:'numeric'}).format(new Date(session.endedAt));
 const list=$('certificateSelect'), old=list.value;
 list.replaceChildren(...recipients.map(p=>new Option(p.name,p.name)));
 if(recipients.some(p=>p.name===old))list.value=old;
 $('certificateChoice').hidden=recipients.length<2;
 const shared=ranked.filter(p=>p.rank===1&&p.points>0).length>1;
 function chosen(){return recipients.find(p=>p.name===list.value)||recipients[0];}
 function describe(){const p=chosen();$('certificateName').textContent=p.name;$('certificateDetails').textContent=(shared?'并列第一名':'第一名')+' · '+p.points+' 分 · '+dateText;}
 list.onchange=describe;describe();
 $('certificateDownload').onclick=()=>{try{saveCertificate(chosen(),dateText,{set:s.group,shared,game});}catch{msg('这台设备暂时不能生成证书，请让主持人帮你下载。');}};
}
function countdown(){const s=last;if(!s?.question)return;const ms=Math.max(0,s.deadline-Date.now()-delta);
 $('subline').textContent=(s.index+1)+' / '+s.count+(s.phase==='question'?' · '+Math.ceil(ms/1000)+' 秒 / s':'');
 if(s.phase==='question'&&!ms)for(const b of $('choices').children)b.disabled=true;
}
async function poll(){
 const s=session;if(!s)return;
 try{const data=await req(roomApi+'/'+s.key+'/state',null,s.token);if(session===s){show(data);if(!tick)tick=setInterval(countdown,160);}}
 catch(e){if(session===s){if(e.message==='room_missing'||e.message==='not_member')leave();error(e)}}
 finally{if(session===s&&last?.phase!=='ended')nextPoll=setTimeout(poll,document.hidden?3000:last?.phase==='lobby'?1400:900);}
}
async function act(which,data){
 if(busy||!session)return;
 const s=session;
 busy=true;msg('');
 try{
  if(which==='answer')for(const b of $('choices').children)b.disabled=true;
  const value=await req(roomApi+'/'+s.key+'/'+which,data,s.token);
  if(session!==s)return;
  if(which==='answer'){show({...last,submitted:true});}
  else show(value);
 }catch(e){error(e);if(session===s&&last){drawKey='';busy=false;show({...last,serverTime:Date.now()+delta})}}
 finally{busy=false;}
}
function submit(i){celebrate.arm();if(last?.phase==='question'&&!last?.submitted)act('answer',{index:last.index,choice:i});}
$('joinForm').onsubmit=async e=>{
 e.preventDefault();if(busy)return;busy=true;msg('');
 celebrate.arm();
 const key=$('code').value.trim().toUpperCase();
 try{const previous=cached(key);if(previous){start(previous);return}
 const name=$('name').value.trim().normalize('NFKC');const r=await req(roomApi+'/'+key+'/join',{name});start({key,token:r.playerToken,host:false,name});}catch(e){error(e)}finally{busy=false;}
};
$('createForm').onsubmit=async e=>{
 e.preventDefault();if(busy)return;busy=true;msg('');
 celebrate.arm();
 try{const r=await req(roomApi,{group:Number($('group').value)});start({key:r.key,token:r.hostToken,host:true})}catch(e){error(e)}finally{busy=false;}
};
$('advance').onclick=()=>{celebrate.arm();if(last)act('advance',{index:last.index,phase:last.phase});};
$('leave').onclick=()=>{msg('');leave()};
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText($('joinLink').href);msg('加入链接已复制。')}catch{msg('可以长按或右键「打开加入链接」来复制。')}};
$('listen').onclick=()=>{const clip=questionsAudio(slug,last?.question);if(!clip)return;if(audio)audio.pause();audio=new Audio(clip);audio.play().catch(()=>msg('这段音频暂时无法播放。'));};
if(api&&requested&&$('code').value){const prior=cached(requested);if(prior)start(prior);}
