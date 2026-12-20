export const stages=[
 {n:1,start:1,end:15,title:'立国原则',en:'Founding Principles',icon:'I'},
 {n:2,start:16,end:47,title:'政府如何运作',en:'How Government Works',icon:'II'},
 {n:3,start:48,end:72,title:'权利与责任',en:'Rights & Responsibilities',icon:'III'},
 {n:4,start:73,end:90,title:'殖民与独立',en:'Colonies & Independence',icon:'IV'},
 {n:5,start:91,end:118,title:'美国历史',en:'The American Story',icon:'V'},
 {n:6,start:119,end:128,title:'象征与节日',en:'Symbols & Holidays',icon:'VI'},
];
export const limits=(mode='standard')=>mode==='special'?{max:10,pass:6,fail:5}:{max:20,pass:12,fail:9};
export function status(s,mode){const q=limits(mode);return s.right>=q.pass?'pass':s.wrong>=q.fail||s.right+s.wrong>=q.max?'fail':'running'}
export function step(s,correct,mode){return status(s,mode)==='running'?{right:s.right+(correct?1:0),wrong:s.wrong+(correct?0:1)}:s}
export function shuffle(xs,r=Math.random){const a=[...xs];for(let i=a.length-1;i>0;i--){const j=Math.min(i,Math.floor(r()*(i+1)));[a[i],a[j]]=[a[j],a[i]]}return a}
export const validOrder=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
export const listIds=(a=1,b=128)=>Array.from({length:b-a+1},(_,i)=>i+a);
export function progress(p,a=1,b=128){return listIds(a,b).filter(i=>p[i]===255).length}
export const earnedStages=p=>stages.filter(({start,end})=>progress(p,start,end)===end-start+1);
export const canCertificate=(p,pass)=>pass===true&&progress(p)===128;
