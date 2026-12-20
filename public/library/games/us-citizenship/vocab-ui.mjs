import {vocab} from './vocab-data.mjs';
import {dailyGroups, spellingMatch, vocabularyChoices, knownCount} from './vocab-engine.mjs';
const source=vocab.filter(w=>w.q.length),paper=vocab.filter(w=>w.paper);
const days=dailyGroups(source),byId=new Map(vocab.map(w=>[w.id,w]));
export function makeVocabulary(d){
 const {esc,en,btn,group,panel,note,title,go,redraw,persist,sound,saved}=d;
 const s={mode:'day',day:Math.min(days.length,Math.max(1,Number(saved.vocabDay)||1)),q:0,query:'',quiz:null,info:''};
 const dayRange=()=>days[s.day-1]||[];
 const current=()=>{
  if(s.mode==='paper')return paper;
  if(s.mode==='question')return source.filter(w=>w.q.includes(s.q));
  if(s.mode==='unfamiliar')return vocab.filter(w=>saved.vocab[w.id]?.review===true&&!saved.vocab[w.id]?.known);
  if(s.mode==='search'){
   const q=s.query.trim().toLowerCase();if(!q)return [];
   return vocab.filter(w=>/^(?:第\s*)?\d+(?:\s*题)?$/.test(q)?w.q.includes(Number(q.match(/\d+/)?.[0])):[w.term,w.zh,w.definition??''].some(x=>x.toLowerCase().includes(q)));
  }
  return dayRange();
 };
 const chooseDay=n=>{s.day=Math.min(days.length,Math.max(1,n));saved.vocabDay=String(s.day);persist();s.mode='day';s.quiz=null;s.info='';redraw()};
 const setMode=m=>{s.mode=m;s.quiz=null;s.info='';redraw()};
 function qPrompt(w){const near=current();return vocabularyChoices(w,near,vocab)}
 function startQuiz(list,kind){if(!list.length)return;s.quiz={list:[...list],kind,i:0,right:0,wrong:0,feedback:'',scored:false,answered:false,played:false,done:false,options:qPrompt(list[0])};s.info='';redraw();window.scrollTo(0,0)}
 const hear=(w,slow=false)=>sound(w.id,slow,'audio-vocab');
 function score(ok){
  const z=s.quiz;if(!z||z.done||z.answered)return;
  z.answered=true;z.scored=ok;const w=z.list[z.i];
  if(ok){z.right++;z.feedback='正确！'}
  else {z.wrong++;z.feedback='这次没有答对。词条已加入「待复习」。';const rec=saved.vocab[w.id]??={};rec.review=true;rec.known=false;persist()}
  redraw()
 }
 function quizView(){
  const z=s.quiz;
  if(z.done)return panel('<h2>本轮练习完成</h2><p>答对 <b>'+z.right+'</b> 项，待复习 <b>'+z.wrong+'</b> 项。词汇练习和原有闯关积分分开。</p>'+
   group(btn('voc-exit','返回词表',{cl:'primary'}),btn('voc-mode','打开待复习',{val:'unfamiliar'}),btn('voc-repeat','再练一遍')));
  const w=z.list[z.i]; const choice=z.kind==='meaning';
  return panel('<span class="kicker">第 '+(z.i+1)+' / '+z.list.length+' 项</span><h2>'+(choice?'词义选择':'听写拼词')+'</h2>'+
   (choice?'<p class="quote">'+en(w.term)+'</p>':'<p>先听美式女声，再输入听到的单词或词组。不用输入音标。</p>')+
   group(btn('voc-quiz-audio','▶ 听'+(choice?'词组':'音'),{cl:'secondary'}),btn('voc-quiz-slow','慢速'))+
   (z.answered?note(esc(z.feedback)+'<br><strong>'+en(w.term)+'</strong>　'+esc(w.ipa)+'<br>'+esc(w.zh),z.scored?'success':'warn')+
    group(btn('voc-quiz-next',z.i+1===z.list.length?'看本轮结果':'下一词 ›',{cl:'primary'}),btn('voc-exit','回词表')):choice?
    '<div class="choices">'+z.options.map((v,i)=>btn('voc-answer',esc(v),{val:i})).join('')+'</div>'+group(btn('voc-exit','回词表')):
    '<form id="vocab-dictation" class="field"><label for="vocab-input">请拼写听到的单词或词组</label><input id="vocab-input" maxlength="125" autocomplete="off" autocapitalize="off" spellcheck="false" '+(z.played?'':'disabled')+'><button type="submit" class="primary" '+(z.played?'':'disabled')+'>核对拼写</button></form>'+group(btn('voc-exit','回词表'))));
 }
 function card(w,i){
  const r=saved.vocab[w.id]||{};
  return '<article class="vocab-card"><div class="row"><div><span class="kicker vocab-number">'+String(i+1).padStart(2,'0')+(w.paper?' · 参考学习纸':'')+'</span><h3 lang="en">'+esc(w.term)+'</h3><p class="vocab-ipa">'+esc(w.ipa)+' <small lang="en">'+esc(w.pos)+'</small></p></div>'+btn('voc-audio','▶ 听词',{val:w.id,cl:'secondary',title:'播放 '+w.term})+'</div><p class="vocab-gloss"><b>'+esc(w.zh)+'</b></p>'+
  (w.definition?'<p class="muted" lang="en">'+esc(w.definition)+'</p>':'')+
  '<div class="vocab-example"><p>'+en(w.example)+'</p><p class="muted">'+esc(w.exampleZh)+'</p></div>'+
  (w.q.length?'<p class="muted">关联题号：'+w.q.map(q=>btn('q','第 '+q+' 题',{val:q,cl:'question-ref'})).join(' ')+'</p>':'<p class="muted">拓展 · 不列入官方 128 题关卡</p>')+
  group(btn('shadow-word','跟读录音',{val:w.id,cl:'secondary'}),btn('voc-one-meaning','练词义',{val:w.id}),btn('voc-one-spell','练听写',{val:w.id}),btn('voc-remember',r.known?'✓ 已掌握':'标为已掌握',{val:w.id,press:r.known===true,cl:r.known?'ok':''}),btn('voc-review',r.review&&!r.known?'已放入待复习':'加入待复习',{val:w.id,press:r.review===true&&!r.known}))+
  '<details class="vocab-note"><summary>用这个词写一句自己的英语</summary><form class="vocab-sentence field" data-word="'+w.id+'"><label for="vs-'+w.id+'">我的造句（仅保存在当前浏览器）</label><input id="vs-'+w.id+'" maxlength="200" type="text" placeholder="写一句和你的生活有关的英文" value="'+esc(r.sentence||'')+'"><button type="submit">保存造句</button></form></details></article>';
 }
 function page(){
  const head=title('30-DAY VOCABULARY NOTEBOOK','单词练习','适合有高中英语基础的成人。按「词汇、音标、中文意思」排成 30 天，重在政府、法律、历史及常用词组。每天先回顾前一天，再听、读新词并亲自造一句。');
  if(s.quiz)return panel(head)+quizView();
  const list=current();
  const dayOpts=days.map((g,i)=>'<option value="'+(i+1)+'" '+(s.day===i+1?'selected':'')+'>第 '+(i+1)+' 天 · '+g.length+' 个词组</option>').join('');
  const labels={day:'第 '+s.day+' 天 · 词汇学习',paper:'学习纸拓展词',question:'第 '+s.q+' 题 · 重点词汇',unfamiliar:'待复习词汇',search:'查词结果'};
  return panel(head+'<p><strong>'+source.length+'</strong> 个题库词汇，覆盖全部 128 题；另设学习纸拓展页。已掌握 <b>'+knownCount(source,saved.vocab)+'</b> / '+source.length+'。</p>'+
   group(btn('voc-mode','每日词表',{val:'day',press:s.mode==='day'}),btn('voc-mode','待复习',{val:'unfamiliar',press:s.mode==='unfamiliar'}),btn('voc-mode','学习纸拓展',{val:'paper',press:s.mode==='paper'}))+
   '<form class="field" id="vocab-search"><label for="vocab-search-input">按英文、中文或题号查词</label><input id="vocab-search-input" maxlength="70" value="'+esc(s.query)+'" placeholder="例如 free from、否决、8"><button type="submit">查词</button></form>')+
   panel('<h2>'+labels[s.mode]+'</h2>'+(s.mode==='day'?'<label class="field" for="vocab-day">学习日 <select id="vocab-day">'+dayOpts+'</select></label>'+group(btn('voc-day-prev','‹ 前一天',{disabled:s.day===1}),btn('voc-day-next','下一天 ›',{disabled:s.day===days.length}),btn('voc-yesterday','复习昨天',{disabled:s.day===1})):s.mode==='question'?group(btn('q','回第 '+s.q+' 题',{val:s.q})):s.mode==='paper'?'<p>这些是你学习纸上的政府和法律词汇。标有考试题号的词也在题库；没有题号的是拓展阅读，不加入官方模拟口试。</p><p><a href="https://www.senate.gov/glossary/" target="_blank" rel="noopener">美国参议院术语表</a>（英文参考）</p>':'')+
   (list.length?group(btn('voc-meaning-all','词义小测',{cl:'primary'}),btn('voc-spell-all','听写小测'),btn('voc-print','打印这份词表')):'<p>这里暂时没有词条。</p>')+
   (s.info?note(esc(s.info),'success'):'')+'</section>'.slice(10))+
   (list.length?'<section class="printable-vocab"><h2 class="print-only">'+labels[s.mode]+' · 美国公民之路</h2><div class="vocab-grid">'+list.map(card).join('')+'</div></section>':'');
 }
 function findWord(id){const w=byId.get(id);if(!w)return false;s.mode='search';s.query=w.term;s.quiz=null;go('vocab');return true}
 function click(a,v){
  const w=byId.get(v);
  if(a==='voc-open'){s.mode='question';s.q=+v;s.quiz=null;s.info='';go('vocab');return}
  if(a==='voc-mode'){setMode(['day','paper','unfamiliar'].includes(v)?v:'day');return}
  if(a==='voc-day-prev'||a==='voc-day-next'){chooseDay(s.day+(a==='voc-day-prev'?-1:1));return}
  if(a==='voc-yesterday'){if(s.day>1)startQuiz(days[s.day-2],'meaning');return}
  if(a==='voc-audio'&&w){hear(w);return}
  if(a==='voc-print'){window.print();return}
  if(a==='voc-remember'&&w){const r=saved.vocab[w.id]??={};r.known=!r.known;if(r.known)r.review=false;persist();redraw();return}
  if(a==='voc-review'&&w){const r=saved.vocab[w.id]??={};r.review=!r.review;if(r.review)r.known=false;persist();redraw();return}
  if(a==='voc-one-meaning'||a==='voc-one-spell'){if(w)startQuiz([w],a.endsWith('meaning')?'meaning':'spelling');return}
  if(a==='voc-meaning-all'||a==='voc-spell-all'){startQuiz(current(),a==='voc-meaning-all'?'meaning':'spelling');return}
  if(a==='voc-exit'){s.quiz=null;redraw();return}
  const z=s.quiz;if(!z)return;
  if(a==='voc-repeat'){startQuiz(z.list,z.kind);return}
  if(a==='voc-quiz-audio'||a==='voc-quiz-slow'){hear(z.list[z.i],a==='voc-quiz-slow');if(!z.played){z.played=true;redraw()}return}
  if(a==='voc-answer'&&!z.answered){score(z.options[+v]===z.list[z.i].zh);return}
  if(a==='voc-quiz-next'&&z.answered){if(z.i+1>=z.list.length)z.done=true;else {z.i++;z.answered=false;z.scored=false;z.played=false;z.feedback='';z.options=qPrompt(z.list[z.i])}redraw()}
 }
 function submit(f){
  if(f.id==='vocab-search'){s.query=f.querySelector('input').value.trim();setMode('search');return true}
  if(f.id==='vocab-dictation'&&s.quiz?.played){const spelling=f.querySelector('input').value;if(spelling.trim())score(spellingMatch(spelling,s.quiz.list[s.quiz.i].term));return true}
  if(f.classList.contains('vocab-sentence')){const w=byId.get(f.dataset.word);if(w){const rec=saved.vocab[w.id]??={};rec.sentence=f.querySelector('input').value.trim();persist();s.info='这一句已保存到本机。';const n=document.querySelector('#vocab-sentence-status');if(n)n.textContent=s.info;else redraw()}return true}
  return false
 }
 return {page,click,submit,chooseDay,findWord,byId}
}
