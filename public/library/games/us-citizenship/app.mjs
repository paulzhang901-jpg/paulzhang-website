import {bank} from './bank.mjs';
import {lab} from './lab.mjs';
import {makeVocabulary} from './vocab-ui.mjs';
import {createShadow} from './shadow.mjs';
import {stages, limits, status, step, shuffle, validOrder, progress, earnedStages, canCertificate, listIds} from './engine.mjs';
const app=document.querySelector('#app'),storeKey='road-us-civics-2025-v1', official='https://www.uscis.gov/citizenship/testupdates';
const dynLinks={senator:'https://www.senate.gov/senators/senators-contact.htm',representative:'https://www.house.gov/representatives/find-your-representative'};
let saved={levels:{},mistakes:{},current:{},vocab:{},vocabDay:"1",standardPass:false,rewardSound:true}, canSave=true;
try{const data=JSON.parse(localStorage.getItem(storeKey)||'null');if(data&&typeof data==='object'){for(const k of Object.keys(saved))if(typeof data[k]===typeof saved[k]&&data[k]!==null)saved[k]=data[k]}}catch{canSave=false}
const persist=()=>{try{localStorage.setItem(storeKey,JSON.stringify(saved));canSave=true}catch{canSave=false}};
let view='home',sid=1,qid=1,ci=0,unit={},exam=null,labKind='read',labIndex=0,labShown=false,notice='',focusHeading=false, audio=null, ctx;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const exact=(s,n)=>Number.isSafeInteger(+s)&&+s>=1&&+s<=n;
const en=(t,cl='')=>'<span lang="en" class="'+cl+'">'+esc(t)+'</span>';
const btn=(action,label,{val,cl='',disabled=false,press,title}={})=>'<button type="button" class="'+cl+'" data-action="'+action+'"'+(val!==undefined?' data-v="'+esc(val)+'"':'')+(disabled?' disabled':'')+(press!==undefined?' aria-pressed="'+press+'"':'')+(title?' title="'+esc(title)+'"':'')+'>'+label+'</button>';
const group=(...x)=>'<div class="buttons">'+x.join('')+'</div>';
const panel=(s,cl='')=>'<section class="panel '+cl+'">'+s+'</section>';
const note=(s,cl='hint')=>'<div role="status" class="'+cl+'">'+s+'</div>';
const link=(href,label)=>'<a target="_blank" rel="noopener" href="'+href+'">'+label+'</a>';
const title=(small,h,p='')=>'<span class="kicker">'+small+'</span><h1 tabindex="-1">'+h+'</h1>'+(p?'<p class="muted">'+p+'</p>':'');
const current=()=>bank[qid-1];
const mask=id=>Number.isInteger(saved.levels[id])?saved.levels[id]&255:0;
const isDone=(id,c)=>(mask(id)&(1<<c))!==0;
const doneCount=()=>progress(saved.levels);
const stats=()=>{let c=bank.reduce((n,q)=>n+mask(q.id).toString(2).replaceAll('0','').length,0);return '<div class="stats"><div class="stat"><strong>'+doneCount()+' / 128</strong><small>已通关</small></div><div class="stat"><strong>'+earnedStages(saved.levels).length+' / 6</strong><small>阶段奖章</small></div><div class="stat"><strong>'+c*10+' XP</strong><small>'+doneCount()*5+' 金币 · '+doneCount()+' 金星</small></div></div>'};
const shadow=createShadow(stopAudio);
let openShadowWord='';
const vocabUI=makeVocabulary({esc,en,btn,group,panel,note,title,go:goto,redraw:render,persist,sound:clip,saved});
const mistakes=()=>bank.filter(q=>(saved.mistakes[q.id]||0)>0);
const mistake=id=>{saved.mistakes[id]=(saved.mistakes[id]||0)+1;persist()};
function goto(target){view=target;openShadowWord='';notice='';focusHeading=true;stopAudio();render();window.scrollTo(0,0)}
const stageOf=id=>stages.find(s=>id>=s.start&&id<=s.end);
function stopAudio(){if(audio){audio.pause();audio=null}}
function clip(name,slow=false,path='audio-v2'){
 stopAudio();const sound=new Audio('./'+path+'/'+name+'.mp3');audio=sound;sound.preservesPitch=true;sound.playbackRate=slow?.80:1;
 sound.play().catch(()=>{if(audio!==sound)return;notice='音频无法播放。请检查浏览器声音或网络，再按一次播放。';if(view==='vocab'){const n=document.querySelector('#audio-warning');if(n){n.textContent=notice;n.hidden=false}}else render()});
}
function chime(){if(!saved.rewardSound)return;try{ctx??=new (window.AudioContext||window.webkitAudioContext)();ctx.resume();[523,659,784].forEach((freq,i)=>{const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+i*.085;o.frequency.value=freq;g.gain.setValueAtTime(.055,t);g.gain.exponentialRampToValueAtTime(.001,t+.17);o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+.18)})}catch{/* visual reward still works */}}
function celebrate(){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const d=document.createElement('div');d.className='confetti';d.setAttribute('aria-hidden','true');
 const colors=['#b34636','#e5b85e','#49837c','#237393','#e6a79a'];
 for(let i=0;i<30;i++){const part=document.createElement('i');part.style.left=(i*7.19%100)+'%';part.style.backgroundColor=colors[i%5];part.style.animationDelay=((i%9)*.04)+'s';d.append(part)}
 document.body.append(d);setTimeout(()=>d.remove(),1750)
}
function applause(){if(!saved.rewardSound||!ctx)return;try{const t=ctx.currentTime;[0,.105,.18,.27,.34].forEach((delay,j)=>{const span=.095,b=ctx.createBuffer(1,Math.floor(ctx.sampleRate*span),ctx.sampleRate);const a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*Math.exp(-i/a.length*(6+j*.4));const src=ctx.createBufferSource(),g=ctx.createGain(),f=ctx.createBiquadFilter();src.buffer=b;g.gain.value=.10;f.type='bandpass';f.frequency.value=1300;src.connect(f);f.connect(g);g.connect(ctx.destination);src.start(t+delay)})}catch{/* reward still works */}}
function reward(){
 if(isDone(qid,ci)){notice='这项已经完成，可重复练习，不重复发放积分。';unit.finished=true;render();return}
 saved.levels[qid]=mask(qid)|(1<<ci);persist();unit.finished=true;
 if(mask(qid)===255){delete saved.mistakes[qid];persist();notice='闯关成功！获得 1 颗金星、5 枚金币和本项 10 XP。';if(progress(saved.levels,stageOf(qid).start,stageOf(qid).end)===stageOf(qid).end-stageOf(qid).start+1)notice+=' 阶段奖章已解锁！'}
 else notice='完成！获得 10 XP。';
 chime();if(mask(qid)===255)applause();celebrate();render()
}
function tryChoice(ok,msg='再试一次。'){if(ok)reward();else{mistake(qid);notice=msg;render()}}
function model(q,english=false) {
 const dyn=saved.current[q.id];
 if(q.dynamic) return (dyn?.value?'<p><strong>'+en(dyn.value)+'</strong> <small>'+(english?'Your list, verified on ':'你自行核对，记录日期 ')+esc(dyn.date)+'</small></p>':'')+
 (english?'<p>Answer varies or may change. Verify your answer before scoring.</p>':'<p>'+esc(q.az)+'</p>')+
 '<ul class="questions" lang="en">'+q.answers.map(a=>'<li>'+esc(a)+'</li>').join('')+'</ul><p>'+link(dynLinks[q.dynamic]||official,english?'Official lookup':'前往官方核对')+'</p>';
 return '<ul class="questions" lang="en">'+q.answers.map(a=>'<li>'+esc(a)+'</li>').join('')+'</ul>'+(english?'':'<p><b>中文要点：</b>'+esc(q.az)+'</p>');
}
function startQ(n,c=-1){if(!exact(n,128))return;qid=+n;sid=stageOf(qid).n;const todo=Array.from({length:8},(_,i)=>i).find(i=>!isDone(qid,i));ci=c>=0?c:(todo??0);initUnit();goto('lesson')}
function opt(id, candidates, wrong=2){const q=current(), rows=shuffle(bank.filter(z=>z.id!==q.id&&candidates(z)!==candidates(q)));return shuffle([...new Set([q,...rows.slice(0,wrong)].map(candidates))])}
function initUnit(){
 const q=current();let tiles=shuffle(q.chunks.map((_,i)=>i));
 if(tiles.every((t,i)=>t===i)&&tiles.length>1)[tiles[0],tiles[1]]=[tiles[1],tiles[0]];
 const pool=shuffle(bank.filter(x=>x.id!==q.id&&!x.dynamic&&x.answers[0]&&!q.answers.some(a=>a.toLowerCase()===x.answers[0].toLowerCase())));
 unit={finished:false,revealed:false,heard:false,hint:false,picked:[],tiles,options:ci===0?opt(qid,z=>z.gloss):ci===2?opt(qid,z=>z.en):ci===6?opt(qid,z=>z.usezh):[],chosen:new Set(),knowledge:shuffle([...q.answers.slice(0,q.need===1?Math.min(2,q.answers.length):Math.min(q.need+2,q.answers.length)).map(s=>({s,right:true})),...pool.slice(0,q.need>=3?4:3).map(x=>({s:x.answers[0],right:false}))])}
}
const names=['单词闯关','意群训练','听力挑战','句子拼图','口语回答','公民知识','生活英语','荣誉挑战'];
function hero(){
 const next=bank.find(q=>mask(q.id)!==255)?.id??1;
 return '<section class="hero"><span class="kicker">Civics + English · 2025 Edition</span><h1>美国公民之路</h1><div class="eng" lang="en">Road to U.S. Citizenship</div><p>从一题、一句英语开始。学公民知识、练口语，沿着六段旅程收集奖章。</p>'+group(btn('q','继续学习 · 第 '+next+' 题',{val:next,cl:'primary'}),btn('mock-home','模拟口试',{cl:'secondary'}),btn('vocab','30 天单词练习',{cl:'secondary'}))+'</section>'+stats()+
 '<h2>六阶段学习地图</h2><p class="muted">可从任何一关开始。每关含 8 项练习；每一阶段完成后获得可下载奖章。</p><div class="grid">'+stages.map(s=>btn('stage','<span class="num">'+s.icon+'</span><b>'+s.title+'</b>'+en(s.en)+'<span class="meta">第 '+s.start+'–'+s.end+' 题 · '+progress(saved.levels,s.start,s.end)+' / '+(s.end-s.start+1)+' 关</span>',{val:s.n,cl:'card'})).join('')+'</div>'+
 panel('<h3>先确认你适用的考试版本</h3><p>USCIS 按 N-400 的提交日期分版本。2025 年 10 月 20 日及以后提交，一般适用 2025 版。此游戏只练习 2025 版；个人情况请以 USCIS 通知为准。</p>'+link(official,'核对可能变化的答案'))
}
function stagePage(){
 const s=stages[sid-1], ids=listIds(s.start,s.end);
 return panel(title('阶段 '+s.icon,s.title,en(s.en)+' · '+progress(saved.levels,s.start,s.end)+' / '+ids.length+' 关完成')+'<div class="numbers">'+ids.map(i=>btn('q',i+(mask(i)===255?' ✓':''),{val:i,cl:mask(i)===255?'ok':'',title:bank[i-1].en})).join('')+'</div>'+group(btn('home','回地图'),btn('q','继续本阶段',{val:ids.find(i=>mask(i)!==255)??ids[0],cl:'primary'})));
}
function lesson(){
 const q=current(), m=mask(q.id);
 const showQ=ci!==2||unit.finished||unit.revealed;
 const prompt=showQ?'<p class="quote" lang="en">'+esc(q.en)+'</p><p class="muted">'+esc(q.zh)+'</p>':'<p class="muted">这一项先不显示题目。点击播放，再选出你听到的英语问句。</p>';
 const nav=group(btn('stage','‹ 阶段地图',{val:sid}),btn('q','上一题',{val:qid-1,disabled:qid===1}),btn('q','下一题',{val:qid+1,disabled:qid===128}));
 const meter='<div class="stepper" aria-label="本关练习">'+names.map((name,i)=>'<button type="button" data-action="challenge" data-v="'+i+'" title="'+name+'" class="'+(isDone(qid,i)?'done':'')+'" '+(ci===i?'aria-current="step"':'')+' aria-label="'+(i+1)+' '+name+(isDone(qid,i)?' 已完成':'')+'">'+(i+1)+(isDone(qid,i)?' ✓':'')+'</button>').join('')+'</div>';
 let detail='';
 if(ci===0)detail='<p>这个英语词组是什么意思？</p><p class="quote">'+en(q.key)+'</p><p class="muted">'+esc(q.ipa)+'</p>'+group(btn('key-play','▶ 听这个词组',{cl:'secondary'}),btn('key-slow','词组慢速'),btn('voc-open','练本题更多单词',{val:qid}))+choices(unit.options,'pick',unit.finished)+(unit.finished?note(esc(q.gloss),'success'):'');
 if(ci===1)detail='<p>先读整句，再在斜线处自然停顿。断句是一种练习方式，不是唯一标准。</p><p class="quote" lang="en">'+esc(q.chunks.join(' / '))+'</p>'+group(btn('qslow','慢速跟读'),btn('complete','我已跟读一遍',{cl:'primary',disabled:unit.finished}))+'<section class="shadow-panel" id="chunk-shadow" aria-label="意群跟读录音或录像"></section>';
 if(ci===2)detail=group(btn('hear','▶ 播放题目',{cl:'primary'}),btn('hearslow','慢速听'))+(unit.heard||unit.finished?choices(unit.options,'pick',unit.finished,true):'')+(unit.finished?note('你找到了听到的问句。','success'):'');
 if(ci===3)detail='<p>把下方的意群点进答题区，排成完整问句。点已选意群可以撤回它。</p><div class="tiles" aria-label="答题区">'+(unit.picked.map(v=>btn('unpick',en(q.chunks[v]),{val:v,disabled:unit.finished})).join('')||'<span class="muted">在这里组成问句</span>')+'</div><div class="tiles" aria-label="待选意群">'+unit.tiles.filter(v=>!unit.picked.includes(v)).map(v=>btn('tile',en(q.chunks[v]),{val:v,disabled:unit.finished})).join('')+'</div>'+group(btn('validate-order','检查语序',{cl:'primary',disabled:unit.finished||unit.picked.length!==q.chunks.length}),btn('reset-tiles','重排',{disabled:unit.finished}));
 if(ci===4)detail='<p>请先用英语说出来，再看参考。此练习不录音、不自动给发音评分。'+(q.need>1?'这题需要 '+q.need+' 个不同答案。':'')+'</p>'+group(btn('reveal','我已开口，显示参考',{cl:'primary',disabled:unit.revealed}))+(unit.revealed?model(q)+group(btn('complete','我已对照并再说一遍',{cl:'primary',disabled:unit.finished})):'' );
 if(ci===5){
  if(q.dynamic)detail=note('这题的答案可能随时间、州或选区变化，不能把旧名字背成固定答案。')+model(q)+group(btn('updates','核对／保存我的答案'),btn('complete','我已明白如何核对',{cl:'primary',disabled:unit.finished}));
  else detail='<p>选出 '+q.need+' 个不同的可接受答案，再核对。完整官方答案可在完成后查看。</p><div class="choices">'+unit.knowledge.map((k,i)=>btn('know',en(k.s),{val:i,press:unit.chosen.has(i),disabled:unit.finished})).join('')+'</div>'+group(btn('validate-knowledge','核对答案',{cl:'primary',disabled:unit.finished||unit.chosen.size!==q.need}))+(unit.finished?model(q):'')
 }
 if(ci===6)detail='<p>同一个词组也能用在生活中。读这句英语，选择贴切的中文意思，再大声说一遍。</p><p class="quote">'+en(q.use)+'</p>'+choices(unit.options,'pick',unit.finished)+(unit.finished?note(esc(q.usezh),'success'):'');
 if(ci===7){
  const remaining=names.slice(0,7).filter((_,i)=>!isDone(qid,i));
  detail='<p>不看答案，再说一遍本题的关键答案。也试着用今天的词组造一句和你自己有关的话。</p>'+(remaining.length?note('先完成：'+remaining.join('、')+'。'):'')+
  group(btn('reveal','看参考',{disabled:unit.revealed}),btn('complete','完成荣誉挑战',{cl:'gold',disabled:remaining.length>0||unit.finished}))+(unit.revealed?model(q):'');
 }
 const controls=ci===2?'':group(btn('qplay','▶ 听问题'),btn('qslow','慢速'));
 const hintText={0:'提示：这个词组的英文来自题目或参考答案。'+q.gloss.slice(0,1)+'…',2:'先抓问句中重复出现的词，再慢速听一次。',3:'本句开头：'+q.chunks[0],5:'先留意题目要求的数量，然后试着用英语说：'+q.key+'。',6:'提示词：'+q.key+'，意思是「'+q.gloss+'」。'}[ci];
 const helper=hintText&&!unit.finished?group(btn('hint',unit.hint?'隐藏提示':'看提示',{press:unit.hint}))+(unit.hint?note(esc(hintText)):''):'';
 const after=unit.finished?group(ci<7?btn('advance','下一项练习 ›',{cl:'primary'}):btn('q','下一关 ›',{val:qid+1,disabled:qid===128,cl:'primary'}),btn('review','查看错题')):'';
 return panel('<div class="row"><span class="kicker">第 '+q.id+' / 128 题 · 阶段 '+sid+(q.star?' · 65/20 ★':'')+'</span><span aria-label="本关状态">'+(m===255?'★ 已通关':'')+'</span></div><h1 tabindex="-1">'+names[ci]+'</h1>'+meter+prompt+(q.adapted?'<small>保留官方题号，题干为简化练习表述。</small>':'')+controls+'<hr>'+detail+helper+(notice?note(esc(notice),unit.finished?'success':'warn'):'')+after)+nav
}
function choices(xs,a,disabled=false,english=false){return '<div class="choices">'+xs.map((s,i)=>btn(a,english?en(s):esc(s),{val:i,disabled})).join('')+'</div>'}
function examHome(){
 return panel(title('Oral Simulation','模拟入籍口试','先听问题、用英语口头回答，再对照参考自评。不是 USCIS 判分，也不录音。')+
 '<p><b>标准模式：</b>随机抽取不重复题目，最多 20 题。正确 12 题或错误 9 题立即结束。答题界面不显示中文或题目文字。</p>'+
 group(btn('start-exam','开始标准口试',{val:'standard',cl:'primary'}),btn('start-exam','65/20 特别练习',{val:'special'}))+
 '<p class="muted">65/20 只供符合 USCIS 条件的学员作相应练习：从标记的 20 题抽 10 题，答对 6 题通过；这里仍使用英文练习。'+link('https://www.uscis.gov/citizenship/find-study-materials-and-resources/study-for-the-test','查看 USCIS 说明')+'。</p><p>考试前建议先到「现任答案」核对随时间或地区变化的题目。</p>')
}
function startExam(mode){const max=limits(mode).max;exam={mode,items:shuffle(bank.filter(x=>mode!=='special'||x.star)).slice(0,max),score:{right:0,wrong:0},history:[],revealed:false,played:false};goto('exam')}
function examView(){
 const x=exam, q=x.items[x.history.length], l=limits(x.mode), os=status(x.score,x.mode);
 if(os!=='running')return panel(title('Practice Result',os==='pass'?'练习通过':'本次未达到通过线')+'<p>答对 <b>'+x.score.right+'</b> · 答错 <b>'+x.score.wrong+'</b> · 共作答 '+x.history.length+' 题</p>'+
 (x.history.some(z=>!z.ok)?'<h3>错题回顾</h3><ol class="questions">'+x.history.filter(z=>!z.ok).map(z=>'<li>'+btn('q','第 '+z.q.id+' 题',{val:z.q.id})+' '+esc(z.q.zh)+'<div lang="en">'+esc(saved.current[z.q.id]?.value||z.q.answers[0])+'</div></li>').join('')+'</ol>':'<p>本次没有错题。</p>')+
 group(btn('start-exam','再练一次',{val:x.mode,cl:'primary'}),btn('review','打开错题本'),btn('awards','查看荣誉')));
 return panel('<span class="kicker" lang="en">'+(x.mode==='special'?'65/20 PRACTICE':'STANDARD ORAL PRACTICE')+'</span><h1 tabindex="-1" lang="en">Question '+(x.history.length+1)+' of up to '+l.max+'</h1><div class="score" lang="en"><span>Correct: '+x.score.right+' / '+l.pass+'</span><span>Incorrect: '+x.score.wrong+' / '+l.fail+'</span></div><p lang="en">Listen, then answer aloud before revealing the reference.</p>'+
 group(btn('exam-play','▶ Play question',{cl:'primary'}),btn('exam-reveal','I answered. Show reference.',{disabled:!x.played||x.revealed}))+
 (x.revealed?'<div class="hint" lang="en"><b>Question:</b> '+esc(q.en)+'<br><b>Accepted reference'+(q.need>1?' (give '+q.need+' distinct answers)':'')+':</b>'+model(q,true)+'</div>'+group(btn('exam-grade','I was correct',{val:'yes',cl:'primary'}),btn('exam-grade','I missed it',{val:'no'})):'')+
 (notice?note('Audio could not play. Check your browser sound and try again.','warn'):'')+
 '<p class="muted" lang="en">Practice self-check only. An actual USCIS officer evaluates spoken answers.</p>')
}
const interviewZh=['请说出你的法定全名。','你现在住在哪里？','你在那里住多久了？','过去五年你离开美国旅行过吗？','你从事什么工作？','你听懂这个问题了吗？','可以讲一下你最近的一次旅行吗？','我可以看一下你的身份证明吗？'];
const interviewExample=['My legal name is [your name].','I live in [your city and state].','I have lived here for [length of time].','Yes, I have. / No, I haven’t.','I work as a [job]. / I am retired.','Could you please repeat the question?','My most recent trip was to [place] in [month and year].','Yes, of course. Here it is.'];
const norm=t=>String(t).toLowerCase().replace(/[^a-z0-9 ]/g,'').trim().replace(/ +/g,' ');
function shadowMount(){
 shadow.clear();
 app.querySelectorAll('#word-shadow').forEach(x=>x.remove());
 if(view==='lesson'&&ci===1){
  const q=current(),mount=app.querySelector('#chunk-shadow');
  if(mount)shadow.mount(mount,{id:'chunk-'+q.id,text:q.chunks.join(' / '),folder:'audio-v2',clip:'q'+q.id,video:true});
 }else if(view==='lab'){
  const mount=app.querySelector('#lab-shadow');
  if(mount)shadow.mount(mount,{id:'lab-'+labKind+'-'+labIndex,text:lab[labKind][labIndex],folder:'audio-v2',clip:labKind+labIndex});
 }else if(view==='vocab'&&openShadowWord){
  const w=vocabUI.byId.get(openShadowWord);
  if(!w)return;const b=app.querySelector('button[data-action="shadow-word"][data-v="'+w.id+'"]');
  if(!b)return;const box=document.createElement('section');box.className='shadow-panel';box.id='word-shadow';b.closest('article').append(box);
  shadow.mount(box,{id:'word-'+w.id,text:w.term,folder:'audio-vocab',clip:w.id});
 }
}
function labPage(){
 const x=lab[labKind],t=x[labIndex], intro=title('English Lab','英语专项练习','阅读、听写和 N-400 面试英语。以下是练习材料，不是官方固定考题。');
 const row=group(...[['read','朗读'],['write','听写'],['interview','面试英语']].map(([a,b])=>btn('lab-kind',b,{val:a,press:a===labKind})));
 let task;
 if(labKind==='read')task='<p>先自己朗读，再听示范对照。正式阅读部分要求正确朗读最多三个句子中的一个。</p><p class="quote">'+en(t)+'</p>'+group(btn('lab-play','▶ 听示范'),btn('lab-slow','慢速'));
 else if(labKind==='write')task='<p>先听，再写出完整句子。在这里核对单词，不评估手写。正式书写部分要求正确写出最多三个句子中的一个。</p>'+group(btn('lab-play','▶ 听写',{cl:'primary'}),btn('lab-slow','慢速'))+'<form id="dictation" class="field"><label for="dictate">用英语输入听到的句子</label><input id="dictate" autocomplete="off" maxlength="180"><button class="primary" type="submit">核对句子</button></form>'+group(btn('lab-reveal','看参考句'))+(labShown?'<p class="quote">'+en(t)+'</p>':'');
 else task='<p>先尝试口头回答。这些是常见表达练习，不保证正式面试问法。请按自己申请表和真实情况回答，不要提交个人信息到这个练习。</p><p class="quote">'+en(t)+'</p>'+group(btn('lab-play','▶ 听官员问句'),btn('lab-reveal','看中文和参考句'))+(labShown?note(esc(interviewZh[labIndex])+'<br>'+en(interviewExample[labIndex])):'');
 return panel(intro+row)+panel('<span class="kicker">练习 '+(labIndex+1)+' / '+x.length+'</span>'+task+'<div id="lab-feedback" role="status"></div>'+group(btn('lab-open-shadow','开始跟读录音',{cl:'secondary'}),btn('lab-next','下一题 ›',{cl:'primary'}),btn('lab-prev','上一题')))+'<section class="shadow-panel panel" id="lab-shadow" aria-label="英语跟读录音"></section>'
}
function review(){
 const xs=mistakes();
 return panel(title('Review Book','错题本','学习和模拟口试的错题会留在本机。复习后可手动标记为已复习。')+
 (!xs.length?'<p>现在没有错题。</p>':'<ol class="questions">'+xs.map(q=>'<li><b>第 '+q.id+' 题：</b>'+esc(q.zh)+' <small>记错 '+saved.mistakes[q.id]+' 次</small>'+group(btn('q','再练这题',{val:q.id}),btn('clear-mistake','标记已复习',{val:q.id}))+ '</li>').join('')+'</ol>')+group(btn('home','回学习地图')));
}
function updates(){
 return panel(title('Official Answer Updates','核对现任答案','不内置可能过时的官员名字。按 USCIS 规定，以入籍面试当天在任者为准；涉及参议员、众议员、州长或州首府的题按住址所在州、选区或地区核对。')+
 '<p>'+link(official,'USCIS 最新答案')+' · '+link(dynLinks.representative,'美国众议院查选区')+' · '+link(dynLinks.senator,'美国参议院名单')+'</p>'+
 bank.filter(q=>q.dynamic).map(q=>'<section class="hint"><b>'+q.id+'. '+esc(q.zh)+'</b><p>'+en(q.en)+'</p><p>'+esc(q.az)+'</p>'+link(dynLinks[q.dynamic]||official,'查官方答案')+
 '<form class="field update-form" data-q="'+q.id+'"><label for="update'+q.id+'">我核对过的英文答案（可留空）</label><input id="update'+q.id+'" maxlength="100" value="'+esc(saved.current[q.id]?.value||'')+'" autocomplete="off"><small>'+esc(saved.current[q.id]?.date||'未记录')+'</small><button type="submit">保存本机记录</button></form></section>').join('')+
 (notice?note(esc(notice),'success'):''))
}
function awards(){
 const med=earnedStages(saved.levels), entitled=canCertificate(saved.levels,saved.standardPass);
 return panel(title('Milestones','你的奖章与证书','星星和金币是学习奖励，不具有现金价值。每关只发一次，六个阶段全部可解锁。')+stats()+group(btn('toggle-sound',saved.rewardSound?'奖励音效：开':'奖励音效：关',{press:saved.rewardSound}))+
 '<div class="grid">'+stages.map(s=>'<article class="card '+(med.some(a=>a.n===s.n)?'award':'')+'"><span class="num">'+s.icon+'</span><h3>'+s.title+'</h3><p>'+progress(saved.levels,s.start,s.end)+' / '+(s.end-s.start+1)+'</p>'+btn('medal','下载奖章 PNG',{val:s.n,disabled:!med.some(a=>a.n===s.n)})+'</article>').join('')+'</div>')+
 panel('<h2>2025 美国入籍知识与英语学习荣誉证书</h2><p lang="en">2025 U.S. Citizenship Learning Achievement Certificate</p><p>解锁条件：128 关全部通关，并在标准模拟口试中通过一次。</p>'+
 '<p><b>关卡：</b>'+doneCount()+'/128　<b>标准模拟：</b>'+(saved.standardPass?'已通过':'尚未通过')+'</p>'+
 '<label class="field">证书显示的姓名（只用于生成图片）<input id="cert-name" maxlength="50" placeholder="例如 Paul Zhang" '+(entitled?'':'disabled')+'></label>'+
 group(btn('certificate','下载个性证书 PNG',{cl:'gold',disabled:!entitled}),btn('mock-home','进入模拟口试'))+
 '<p class="muted">独立学习证明，不是 USCIS 证书、公民身份证明或真实考试结果。</p>'+(notice?note(esc(notice),'warn'):''))
}
function downloadAward(name,s=null){
 const can=document.createElement('canvas');can.width=s?1100:1600;can.height=s?1100:1100;const g=can.getContext('2d');if(!g)return;
 const w=can.width,h=can.height;
 g.fillStyle='#faf5e5';g.fillRect(0,0,w,h);g.strokeStyle='#18394c';g.lineWidth=15;g.strokeRect(37,37,w-74,h-74);g.strokeStyle='#af8546';g.lineWidth=3;g.strokeRect(58,58,w-116,h-116);
 const txt=(value,y,font,color='#18394c',mw=w-150)=>{g.font=font;g.textAlign='center';g.fillStyle=color;g.fillText(value,w/2,y,mw)};
 txt('✦',207,'78px Georgia','#997139');
 txt('ROAD TO U.S. CITIZENSHIP  ·  2025',280,'bold 28px system-ui','#76521e');
 if(s){txt('阶段 '+s.icon+' 学习奖章',469,'bold 68px system-ui');txt(s.title,585,'bold 74px system-ui');txt(s.en,665,'38px Georgia');txt('完成第 '+s.start+'–'+s.end+' 题的全部练习',754,'38px system-ui')}
 else{txt('美国入籍知识与英语学习荣誉证书',390,'bold 57px system-ui');txt('2025 U.S. Citizenship Learning Achievement Certificate',459,'36px Georgia');txt(name,603,'bold 74px system-ui');txt('完成 128 道学习关卡，并通过标准模拟口试',721,'36px system-ui');txt('Completed all 128 lessons and passed the standard practice simulation.',781,'29px Georgia')}
 txt(new Date().toLocaleDateString('en-US',{dateStyle:'long'}),865,'26px system-ui','#76521e');txt('独立学习证明 · 非 USCIS 官方文件',951,'26px system-ui','#355267');txt('Independent learning award. Not a USCIS document.',997,'23px system-ui','#355267');
 can.toBlob(data=>{if(!data)return;const url=URL.createObjectURL(data),a=document.createElement('a');a.href=url;a.download=s?'Civics-2025-Stage-'+s.n+'.png':'Civics-2025-Achievement-Certificate.png';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500)},'image/png');
}
function render(){
 const nav={stage:'home',lesson:'home',exam:'mock-home'};
 const pages={home:hero,stage:stagePage,lesson,mockHome:examHome,'mock-home':examHome,exam:examView,lab:labPage,review,awards,updates,vocab:vocabUI.page};
 app.innerHTML=(!canSave?note('此浏览器不允许保存本机进度，关闭页面后可能丢失。','warn'):'') +pages[view]()+(view==='vocab'?'<p id="audio-warning" class="warn" role="alert" hidden></p>':'');
 shadowMount();
 for(const b of document.querySelectorAll('.nav button'))if(b.dataset.action===(nav[view]||view))b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');
 if(focusHeading){app.querySelector('h1')?.focus({preventScroll:true});focusHeading=false}
}
const navKeys=new Set(['home','mock-home','lab','review','awards','updates','vocab']);
document.addEventListener('click',e=>{
 const control=e.target.closest('button[data-shadow-control]');if(control){if(!control.disabled)shadow.handle(control.dataset.shadowControl);return}
 const b=e.target.closest('button[data-action]');if(!b||b.disabled)return;
 const a=b.dataset.action,v=b.dataset.v;
 if(a==='shadow-word'){openShadowWord=v;shadowMount();app.querySelector('#word-shadow')?.scrollIntoView({block:'nearest'});return}
 if(a==='lab-open-shadow'){app.querySelector('#lab-shadow')?.scrollIntoView({block:'nearest'});return}
 if(a.startsWith('voc-')){openShadowWord='';vocabUI.click(a,v);return}
 if(a==='key-play'||a==='key-slow'){clip('key'+qid,a==='key-slow','audio-vocab');return}
 if(navKeys.has(a)){goto(a);return}
 if(a==='stage'&&exact(v,6)){sid=+v;goto('stage');return}
 if(a==='q'){startQ(v);return}
 if(a==='challenge'){startQ(qid,+v);return}
 if(a==='toggle-sound'){saved.rewardSound=!saved.rewardSound;persist();render();return}
 if(a==='hint'){unit.hint=!unit.hint;render();return}
 if(a==='advance'){startQ(qid,Math.min(ci+1,7));return}
 if(a==='qplay'||a==='qslow'){clip('q'+qid,a==='qslow');return}
 if(a==='hear'||a==='hearslow'){unit.heard=true;clip('q'+qid,a==='hearslow');render();return}
 if(a==='pick'){const key={0:'gloss',2:'en',6:'usezh'}[ci];if(key)tryChoice(unit.options[+v]===current()[key]);return}
 if(a==='tile'&&!unit.picked.includes(+v)){unit.picked.push(+v);render();return}
 if(a==='unpick'){unit.picked=unit.picked.filter(i=>i!==+v);render();return}
 if(a==='reset-tiles'){unit.picked=[];notice='';render();return}
 if(a==='validate-order'){const q=current();tryChoice(validOrder(unit.picked.map(i=>q.chunks[i]),q.chunks),'有意群顺序不对。点选可撤回，再试一次。');return}
 if(a==='reveal'){unit.revealed=true;render();return}
 if(a==='complete'){reward();return}
 if(a==='know'){const i=+v;if(unit.chosen.has(i))unit.chosen.delete(i);else if(unit.chosen.size<current().need)unit.chosen.add(i);else {notice='请先取消一个已选答案。'}render();return}
 if(a==='validate-knowledge'){tryChoice(unit.chosen.size===current().need&&[...unit.chosen].every(i=>unit.knowledge[i].right),'有选项不是本题的可接受答案。可取消并重选。');return}
 if(a==='start-exam'){startExam(v==='special'?'special':'standard');return}
 if(a==='exam-play'){exam.played=true;clip('q'+exam.items[exam.history.length].id);render();return}
 if(a==='exam-reveal'){exam.revealed=true;render();return}
 if(a==='exam-grade'&&exam.revealed&&status(exam.score,exam.mode)==='running'){
  const q=exam.items[exam.history.length],ok=v==='yes';exam.history.push({q,ok});exam.score=step(exam.score,ok,exam.mode);exam.revealed=false;exam.played=false;notice='';if(!ok)mistake(q.id);
  if(status(exam.score,exam.mode)==='pass'){if(exam.mode==='standard'){saved.standardPass=true;persist()}chime();celebrate()}focusHeading=true;render();window.scrollTo(0,0);return
 }
 if(a==='lab-kind'){if(Object.hasOwn(lab,v)){labKind=v;labIndex=0;labShown=false;goto('lab')}return}
 if(a==='lab-next'||a==='lab-prev'){let n=lab[labKind].length;labIndex=(labIndex+n+(a==='lab-next'?1:-1))%n;labShown=false;goto('lab');return}
 if(a==='lab-play'||a==='lab-slow'){clip(labKind+labIndex,a==='lab-slow');return}
 if(a==='lab-reveal'){labShown=true;render();return}
 if(a==='clear-mistake'){delete saved.mistakes[+v];persist();render();return}
 if(a==='medal'){const m=earnedStages(saved.levels).find(s=>s.n===+v);if(m)downloadAward('',m);return}
 if(a==='certificate'&&canCertificate(saved.levels,saved.standardPass)){const name=document.querySelector('#cert-name')?.value.trim();if(name)downloadAward(name);else{notice='请先输入要印在证书上的姓名。';render();document.querySelector('#cert-name')?.focus()}return}
});
app.addEventListener('submit',e=>{
 const f=e.target;if(!(f instanceof HTMLFormElement))return;e.preventDefault();
 if(shadow.submit(f)||vocabUI.submit(f))return;
 if(f.id==='dictation'){const i=f.querySelector('input');const b=app.querySelector('#lab-feedback');const ok=norm(i.value)===norm(lab.write[labIndex]);b.innerHTML=note(ok?'听写正确！':'还有单词不同。请再听一次，或查看参考句。',ok?'success':'warn');return}
 if(f.classList.contains('update-form')){const q=bank[+f.dataset.q-1];if(!q?.dynamic)return;const x=f.querySelector('input').value.trim();if(x)saved.current[q.id]={value:x,date:new Date().toLocaleDateString('en-US')};else delete saved.current[q.id];persist();notice='第 '+q.id+' 题的核对记录已保存。';render();return}
});
app.addEventListener('change',e=>{if(shadow.pick(e))return;if(e.target.id==='vocab-day'){openShadowWord='';vocabUI.chooseDay(Number(e.target.value))}});
window.addEventListener('pagehide',()=>shadow.clear());
const launch=new URLSearchParams(location.search).get('practice')||'';
const chunkLaunch=launch.match(/^chunk-(\d{1,3})$/);
const labLaunch=launch.match(/^lab-(read|write|interview)-(\d{1,2})$/);
if(chunkLaunch&&exact(chunkLaunch[1],128)){startQ(+chunkLaunch[1],1);}
else if(labLaunch && +labLaunch[2]<lab[labLaunch[1]].length){labKind=labLaunch[1];labIndex=+labLaunch[2];goto('lab');}
else if(launch.startsWith('word-')&&vocabUI.findWord(launch.slice(5))){openShadowWord=launch.slice(5);shadowMount();}
else render();
