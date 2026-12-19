import {CHAPTER_COUNTS,levelId} from './chapters.js';

const TIERS=[
 {id:'foundations',number:1,zh:'基础级',en:'Foundations',start:1,end:5,color:'#245749'},
 {id:'intermediate',number:2,zh:'中级',en:'Intermediate',start:6,end:12,color:'#254e75'},
 {id:'advanced',number:3,zh:'进阶级',en:'Advanced',start:13,end:21,color:'#654563'},
];

export function tierStatuses(released,progress){
 const availableIds=new Set(released.filter(r=>r.implemented).map(r=>r.id));
 return TIERS.map(tier=>{
  let total=0,available=0,done=0;
  for(let ch=tier.start;ch<=tier.end;ch++){
   for(let verse=1;verse<=CHAPTER_COUNTS[ch];verse++){
    total++;
    const id=levelId(ch,verse);
    if(!availableIds.has(id))continue;
    available++;
    const level=progress.levels[id];
    if(level?.score===100&&Object.values(level.scores??{}).filter(score=>score>0).length===8)done++;
   }
  }
  return {...tier,total,available,done,earned:total===done};
 });
}

export async function certificatePng(tier,name,date){
 const canvas=document.createElement('canvas');
 canvas.width=1600;canvas.height=1130;
 const ctx=canvas.getContext('2d');
 if(!ctx)throw Error('图片生成不可用');
 ctx.fillStyle='#fbf7ea';ctx.fillRect(0,0,1600,1130);
 ctx.lineWidth=9;ctx.strokeStyle=tier.color;ctx.strokeRect(44,44,1512,1042);
 ctx.lineWidth=2;ctx.strokeStyle='#a37d3e';ctx.strokeRect(65,65,1470,1000);
 ctx.textAlign='center';ctx.textBaseline='middle';
 const text=(label,y,sz,color=tier.color,weight=500)=>{
  ctx.fillStyle=color;
  ctx.font=`${weight} ${sz}px "PingFang SC","Microsoft YaHei","Noto Sans CJK SC",system-ui,sans-serif`;
  ctx.fillText(label,800,y,1320);
 };
 ctx.beginPath();ctx.arc(800,155,47,0,2*Math.PI);ctx.fillStyle=tier.color;ctx.fill();
 text(String(tier.number),158,48,'#ffffff',700);
 text('圣经伴你学英语  ·  BIBLE ENGLISH ADVENTURE',245,32);
 text('通关证书',350,87,tier.color,700);
 text('CERTIFICATE OF COMPLETION',433,40);
 text(name,562,83,'#30251c',700);
 ctx.fillStyle='#a37d3e';ctx.fillRect(410,639,780,2);
 text(`第 ${tier.number} 级 · ${tier.zh}  |  Level ${tier.number} · ${tier.en}`,714,44,tier.color,700);
 text(`约翰福音第 ${tier.start}–${tier.end} 章 · 完成 ${tier.total} 关`,803,37);
 text(`The Gospel of John · Chapters ${tier.start}–${tier.end} · ${tier.total} Lessons Completed`,860,31);
 text(`PaulZhang.org  ·  ${date}`,998,32);
 return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(Error('图片生成失败')),'image/png'));
}
