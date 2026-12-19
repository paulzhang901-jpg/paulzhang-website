const validGroupRole = role => typeof role==='string'&&(/^[\u3400-\u9fff]{1,30}$/u.test(role)||['time','subject','verb','place','location','complement','object','address','cause','command','condition','context','contrast','order','purpose','question','quote','result'].includes(role));
import {CHAPTER_COUNTS,isLessonId} from './chapters.js';
const spaces=s=>String(s).trim().replace(/\s+/g,' ');
const str=x=>typeof x==='string'&&x.trim().length>0;
const ident=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,90}$/.test(x);
const safeAudio=x=>x===undefined||x===null||x===''||(typeof x==='string'&&/^\/audio\/[a-zA-Z0-9_./-]+\.(wav|mp3|ogg)$/.test(x)&&!x.includes('..'));
export function validateLesson(l){
 const e=[];const fail=s=>e.push(s);
 if(!l||typeof l!=='object')return ['课程必须是对象'];
 if(l.schemaVersion!==1||!isLessonId(l.id))fail('无效课程 ID / schemaVersion');
 if(!Number.isInteger(l.chapter)||!Number.isInteger(l.verse)||l.chapter<1||l.chapter>21||l.verse<1||l.verse>CHAPTER_COUNTS[l.chapter]||l.id!==`JOHN-${String(l.chapter).padStart(2,'0')}-${String(l.verse).padStart(2,'0')}`)fail('经节编号不一致');
 for(const k of ['title','titleEn','reference','teachingNotes'])if(!str(l[k]))fail('缺少 '+k);
 for(const k of ['en','zh','translationEn','translationZh','permissions','note'])if(!str(l.scripture?.[k]))fail('缺少经文字段 '+k);
 if(l.scripture?.audioPermission!==true||l.edition!=='WEBUS'||l.scripture?.textAudioLicense!=='PUBLIC_DOMAIN')fail('公开版必须使用已记录的公有领域WEB文本');
 for(const k of ['vocabulary','thoughtGroups','grammar','collocations','everyday'])if(!Array.isArray(l[k])||!l[k].length)fail('缺少 '+k);
 for(const v of l.vocabulary??[])if(['id','word','ipa','pos','zh','example','exampleZh'].some(k=>!str(v[k]))||!safeAudio(v.audio))fail('词汇或音频格式无效');
 const gs=l.thoughtGroups??[];if(gs.some(g=>!ident(g.id)||!validGroupRole(g.role)))fail('意群标识或角色无效');
 if(new Set(gs.map(g=>g.id)).size!==gs.length)fail('意群 ID 重复');
 for(const g of gs)if(['id','text','zh','role','note','practice'].some(k=>!str(g[k]))||(!Number.isInteger(g.sentence)||g.sentence<1||g.sentence>30))fail('意群内容不完整');
 for(const g of l.grammar??[])if(['title','explanation','example'].some(k=>!str(g[k])))fail('语法内容不完整');
 for(const g of l.collocations??[])if(['phrase','zh','example','exampleZh'].some(k=>!str(g[k])))fail('搭配内容不完整');
 for(const g of l.everyday??[])if(['prompt','answer','zh'].some(k=>!str(g[k])))fail('日常表达不完整');
 for(const k of ['observation','context','boundary','reflection','studySentence','action'])if(!str(l.understanding?.[k]))fail('缺少理解内容 '+k);
 const cs=l.challenges??[];if(cs.length!==8)fail('需要八个挑战');
 const weights=[15,10,20,15,10,10,15,5];const types=['quiz','quiz','groups','ordering','quiz','quiz','quiz','quiz'];
 if(new Set(cs.map(c=>c.id)).size!==cs.length)fail('挑战 ID 重复');
 for(const [i,c] of cs.entries()){
  if(c.points!==weights[i]||c.type!==types[i]||!str(c.id)||!c.id.startsWith(l.id+'-')||!str(c.label)||!str(c.en))fail('挑战类型、权重或标识无效');
  if(c.type==='quiz'){
   if(!Array.isArray(c.questions)||!c.questions.length)fail('缺少题目');
   for(const q of c.questions??[])if(!str(q.prompt)||!Array.isArray(q.options)||q.options.length<2||q.options.some(x=>!str(x))||new Set(q.options).size!==q.options.length||!q.options.includes(q.answer)||!str(q.explanation)||!ident(q.id))fail('题目或答案不完整');
  }else{
   if(!Array.isArray(c.sets)||c.sets.length<1||c.sets.length>30)fail('须保留实际经文分段（1–30段）');
   for(const set of c.sets??[])if(!ident(set.id)||!Array.isArray(set.tokens)||!Array.isArray(set.expected)||!set.tokens.length||set.tokens.some(t=>!ident(t.id)||!str(t.text))||new Set(set.tokens.map(t=>t.id)).size!==set.tokens.length||set.expected.length!==set.tokens.length||new Set(set.expected).size!==set.expected.length||set.expected.some(id=>!set.tokens.some(t=>t.id===id)))fail('排序数据无效');
   if(c.type==='groups')for(const [i,set] of (c.sets??[]).entries()){
    const g=gs.filter(g=>g.sentence===i+1);
    if(JSON.stringify(set.expected)!==JSON.stringify(g.map(x=>x.id))||set.tokens.some(t=>t.text!==g.find(x=>x.id===t.id)?.text))fail('意群边界与排序数据不一致');
   }
  }
 }
 if(gs.length&&l.scripture?.en&&spaces(gs.map(g=>g.text).join(' '))!==spaces(l.scripture.en))fail('意群必须完整、逐字对应经文，保留标点');
 if(cs[3]?.sets&&l.scripture?.en&&spaces(cs[3].sets.flatMap(s=>s.expected.map(id=>s.tokens.find(t=>t.id===id)?.text)).join(' '))!==spaces(l.scripture.en))fail('句子重建与经文不一致');
 return [...new Set(e)];
}
export function parseImport(text,format){
 if(typeof text!=='string'||text.length>300000)throw Error('文件过大或无效');
 let json=text.trim();if(format==='md'){const m=json.match(/```json\s*([\s\S]*?)```/);if(!m)throw Error('Markdown 需含 ```json 结构化课程');json=m[1];}
 if(format==='csv'){
  const match=json.match(/^lesson_json\r?\n"([\s\S]*)"\s*$/);if(!match)throw Error('CSV 需使用单列 lesson_json 模板');json=match[1].replaceAll('""','"');
 }
 if(!['json','txt','md','csv'].includes(format))throw Error('支持 JSON / MD / CSV / TXT');
 const l=JSON.parse(json);const errors=validateLesson(l);if(errors.length)throw Error(errors.join('；'));return l;
}
