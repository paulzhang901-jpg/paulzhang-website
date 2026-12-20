import {shuffle} from './engine.mjs';
const punctuation=/[^\p{L}\p{N}\s-]/gu;
const normalize=s=>String(s??'').normalize('NFKC').toLowerCase().trim().replace(/[‐‑‒–—−]/g,'-').replace(punctuation,'').replace(/-/g,' ').replace(/\s+/g,' ');
export const spellingMatch=(actual,wanted)=>!!normalize(actual)&&normalize(actual)===normalize(wanted);
export function dailyGroups(entries,max=30){
 const n=Math.min(entries.length,max);
 if(!n)return [];
 return Array.from({length:n},(_,i)=>entries.slice(Math.floor(i*entries.length/n),Math.floor((i+1)*entries.length/n)));
}
export const knownCount=(entries,state)=>entries.filter(x=>state[x.id]?.known===true).length;
export function vocabularyChoices(word,near,all,r=Math.random){
 const seen=new Set([word.zh]);const ans=[word.zh];
 for(const pool of [shuffle(near,r),shuffle(all,r)])for(const v of pool){
  if(ans.length===4)break;
  if(v.zh&&!seen.has(v.zh) && !v.zh.includes(word.zh) && !word.zh.includes(v.zh)){
   ans.push(v.zh);seen.add(v.zh);
  }
 }
 return shuffle(ans,r);
}
