export function ordered(actual,expected,tokens){
 if(!Array.isArray(actual)||actual.length!==expected.length||new Set(actual).size!==actual.length)return false;
 if(!tokens)return actual.every((id,i)=>id===expected[i]);
 const text=new Map(tokens.map(t=>[t.id,t.text]));
 return actual.every((id,i)=>text.has(id)&&text.has(expected[i])&&text.get(id)===text.get(expected[i]));
}
export const stars=score=>score>=90?3:score>=80?2:score>=60?1:0;
export const createProgress=()=>({version:1,levels:{},xp:0,activity:[],daily:{},attempts:{}});
export function award(progress,lessonId,challengeId,points,date){
 const p=structuredClone(progress);const level=p.levels[lessonId]??{scores:{},score:0};
 const old=level.scores[challengeId]??0;level.scores[challengeId]=Math.max(old,points);
 level.score=Object.values(level.scores).reduce((a,b)=>a+b,0);p.xp+=Math.max(0,points-old);
 p.levels[lessonId]=level;if(points>old){p.daily??={};p.daily[date]??=[];const id=lessonId+'/'+challengeId;if(!p.daily[date].includes(id))p.daily[date].push(id);}if(!p.activity.includes(date))p.activity.push(date);return p;
}
export const nextIndex=(p,l)=>{const i=l.challenges.findIndex(c=>!p.levels[l.id]?.scores[c.id]);return i<0?l.challenges.length:i;};
export function nextLessonId(chapter,verse){
 if(chapter===1&&verse>=1&&verse<51)return `JOHN-01-${String(verse+1).padStart(2,'0')}`;
 if(chapter===1&&verse===51)return 'JOHN-02-01';
 if(chapter===2&&verse>=1&&verse<25)return `JOHN-02-${String(verse+1).padStart(2,'0')}`;
 return null;
}
export function restoreProgress(raw){
 try{const p=JSON.parse(raw);if(p.version!==1||!p.levels||typeof p.levels!=='object'||Array.isArray(p.levels)||!Number.isFinite(p.xp)||p.xp<0||!Array.isArray(p.activity)||!p.attempts||typeof p.attempts!=='object')throw Error();
 for(const l of Object.values(p.levels)){if(!l.scores||!Number.isFinite(l.score)||l.score<0||l.score>100||Object.values(l.scores).some(n=>!Number.isFinite(n)||n<0||n>20)||Math.abs(Object.values(l.scores).reduce((a,b)=>a+b,0)-l.score)>.001)throw Error();}
 return p;}catch{return createProgress();}
}
export const routeState=(record,p)=>!record.implemented?'unavailable':p.levels[record.id]?.score===100?'completed':'available';
export function activitySummary(dates,today){
 const set=new Set(dates);let streak=0;let d=new Date(today+'T12:00:00');
 while(set.has(d.toISOString().slice(0,10))){streak++;d.setUTCDate(d.getUTCDate()-1);}
 return {today:set.has(today)?1:0,streak};
}
export const localDate=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;};
export function shuffled(items){const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
