export const MAX_SECONDS=45;
export const localDay=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
export function score100(r){return Array.isArray(r)&&r.length===3&&r.every(x=>Number.isInteger(x)&&x>=1&&x<=5)?Math.round(r.reduce((a,b)=>a+b,0)*100/15):null}
function recent(rows){
 const m=new Map();
 for(const x of rows){if(!x||typeof x.prompt!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(x.day)||!Number.isFinite(x.score)||x.score<20||x.score>100)continue;
  const k=x.prompt+'|'+x.day;
  if(!m.has(k)||x.at>=m.get(k).at)m.set(k,x)
 }
 return [...m.values()]
}
export function dailyScores(rows,date=new Date(),length=7){
 const xs=recent(rows);
 return Array.from({length},(_,i)=>{
  const d=new Date(date.getFullYear(),date.getMonth(),date.getDate()-length+1+i),day=localDay(d);
  const a=xs.filter(x=>x.day===day);
  return {day,count:a.length,score:a.length?Math.round(a.reduce((n,x)=>n+x.score,0)/a.length):null}
 })
}
export function previousScores(rows,prompt,today=localDay()){return recent(rows).filter(x=>x.prompt===prompt&&x.day<=today).sort((a,b)=>a.day.localeCompare(b.day))}
export function chooseVideoType(isSupported){return ['video/webm;codecs=vp8,opus','video/mp4','video/webm'].find(m=>isSupported(m))||''}
export function chooseAudioType(isSupported){return ['audio/webm;codecs=opus','audio/mp4','audio/webm','audio/ogg;codecs=opus'].find(m=>isSupported(m))||''}
export const validTake=(bytes,seconds)=>Number.isFinite(seconds)&&seconds>=.25&&seconds<=MAX_SECONDS+1&&bytes>0;
