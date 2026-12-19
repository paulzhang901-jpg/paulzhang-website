/* eslint-disable import/no-anonymous-default-export -- Preserve the Cloudflare Worker entry-point shape. */
import bank from './bank.json';
import bible from './bible.json';
import ea from './ea.json';
import john from './john.json';
import {parseRoomRoute, roomObjectName} from './routes.mjs';
const banks={numbers:bank,bible:bible.map(s=>s.items),ea:ea.map(s=>s.items),john:john.map(s=>s.items)};
const TTL=4*60*60*1000, LIMIT=50;
const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
const fault=(status,message)=>({status,message});
const token=()=>crypto.randomUUID();
const code=()=>crypto.getRandomValues(new Uint32Array(1))[0].toString(36).padStart(7,'0').toUpperCase();
function shuffle(list){
  list=[...list];
  for(let i=list.length-1;i;i--){const j=crypto.getRandomValues(new Uint32Array(1))[0]%(i+1);[list[i],list[j]]=[list[j],list[i]]}
  return list;
}
const cors=(response,origin)=>{
  const headers=new Headers(response.headers);headers.set('Vary','Origin');
  if(origin){headers.set('Access-Control-Allow-Origin',origin);headers.set('Access-Control-Allow-Methods','GET, POST, OPTIONS');headers.set('Access-Control-Allow-Headers','Content-Type, Authorization');headers.set('Access-Control-Max-Age','600')}
  return new Response(response.body,{status:response.status,headers});
};
function auth(req){return req.headers.get('Authorization')?.match(/^Bearer ([\w-]+)$/)?.[1]||'';}
async function body(req){
  // Stream a small public JSON body rather than buffering arbitrarily large requests.
  const reader=req.body?.getReader();if(!reader)return {};
  let text='',size=0;
  const decoder=new TextDecoder();
  try{
    while(true){const {value,done}=await reader.read();if(done)break;size+=value.length;if(size>2048){await reader.cancel();throw fault(413,'too_large')}text+=decoder.decode(value,{stream:true});}
    const data=JSON.parse(text+decoder.decode());if(!data||Array.isArray(data)||typeof data!=='object')throw Error();
    return data;
  }catch(e){if(e.status)throw e;throw fault(400,'bad_request')}
}
export default {async fetch(req,env){
  const origin=req.headers.get('Origin')||'';
  const allowed=(env.ALLOWED_ORIGINS||'').split(',').map(s=>s.trim());
  if(origin&&!allowed.includes(origin))return cors(json({error:'origin_denied'},403),'');
  try{
    if(req.method==='OPTIONS')return cors(new Response(null,{status:204}),origin);
    const path=new URL(req.url).pathname;
    if(path==='/health'&&req.method==='GET')return cors(json({ok:true,service:'bible-numbers-live'}),origin);
    const route=parseRoomRoute(path,req.method);
    if(!route)throw fault(404,'not_found');
    const {game,key,action}=route;
    const room=k=>env.ROOM.get(env.ROOM.idFromName(roomObjectName(game,k)));
    if(action==='create'){
      const params=await body(req);const group=Number(params.group);
      if(!Number.isInteger(group)||group<1||group>banks[game].length)throw fault(400,'group_invalid');
      for(let i=0;i<3;i++){
        const createdKey=code(),stub=room(createdKey);
        const r=await stub.fetch('https://internal/create',{method:'POST',body:JSON.stringify({group,key:createdKey,game})});
        if(r.status!==409)return cors(r,origin);
      }
      throw fault(503,'try_again');
    }
    // Only matched public verbs are forwarded; initialization stays private.
    const r=await room(key).fetch('https://internal/'+action,{method:req.method,headers:{'Authorization':req.headers.get('Authorization')||''},body:req.method==='POST'?JSON.stringify(await body(req)):undefined});
    return cors(r,origin);
  }catch(e){return cors(json({error:e.status?e.message:'try_again'},e.status||500),origin)}
}};
export class QuizRoom{
  constructor(state){this.storage=state.storage}
  async alarm(){await this.storage.deleteAll()}
  questions(s){return banks[s.game||'numbers'][s.group-1]}
  snapshot(s,who,now){
    const q=this.questions(s)[s.index];
    const open=s.phase==='question'&&now<s.deadline;
    const closed=s.phase==='reveal'||(s.phase==='question'&&!open);
    const members=Object.entries(s.players);
    const result={key:s.key,group:s.group,phase:closed?'reveal':s.phase,index:s.index,count:5,deadline:s.deadline,serverTime:now,maxPlayers:LIMIT,players:members.map(([t,p])=>({name:p.name,points:p.points-(open?(s.answers[t]?.points||0):0)})).sort((a,b)=>b.points-a.points||a.name.localeCompare(b.name)),host:who===s.host};
    if(q){
      result.question={id:q.id,en:q.prompt_en,zh:q.prompt,options:s.options};
      if(q.optionsZh)result.question.optionsZh=s.options.map(en=>q.optionsZh[q.options.indexOf(en)]);
      if(q.audioPath)result.question.audioPath=q.audioPath;
      result.submitted=s.answers[who]!==undefined;
      if(closed){
        result.correct=q.answer_en;result.correctZh=q.answer;
        result.ref=q.reference+' / '+q.reference_en;
        if(q.explanation)result.explanation=q.explanation;
        result.first=s.first?s.players[s.first]?.name:null;
        if(result.submitted)result.earned=s.answers[who].points;
      }
    }
    return result;
  }
  async fetch(req){
    const action=new URL(req.url).pathname.slice(1);
    try{
      const params=req.method==='POST'?await body(req):{};
      const who=auth(req);
      const write=action!=='state';
      const run=async txn=>{
        let s=await txn.get('room');const now=Date.now();
        if(action==='create'){
          if(s&&s.expires>now)throw fault(409,'occupied');
          s={...params,host:token(),expires:now+TTL,players:{},index:-1,phase:'lobby',deadline:0,answers:{},first:null};
          await txn.put('room',s);await txn.setAlarm(s.expires);return {key:s.key,hostToken:s.host};
        }
        if(!s||s.expires<=now)throw fault(404,'room_missing');
        if(action==='join'){
          if(s.phase!=='lobby')throw fault(409,'already_started');
          if(Object.keys(s.players).length>=LIMIT)throw fault(409,'room_full');
          const name=typeof params.name==='string'?params.name.trim().normalize('NFKC'):'';
          if(!name||[...name].length>18||/[\p{C}\p{Zl}\p{Zp}]/u.test(name))throw fault(400,'name_invalid');
          if(Object.values(s.players).some(p=>p.name.toLowerCase()===name.toLowerCase()))throw fault(409,'name_taken');
          const t=token();s.players[t]={name,points:0};await txn.put('room',s);
          return {playerToken:t};
        }
        if(who!==s.host&&!Object.hasOwn(s.players,who))throw fault(403,'not_member');
        if(action==='state')return this.snapshot(s,who,now);
        if(action==='advance'){
          if(who!==s.host)throw fault(403,'not_host');
          if(params.index!==s.index||params.phase!==this.snapshot(s,who,now).phase)throw fault(409,'state_changed');
          if(s.phase==='ended')throw fault(409,'ended');
          if(s.phase==='lobby'&&!Object.keys(s.players).length)throw fault(409,'no_players');
          if(s.phase==='question'&&s.deadline>now)s.phase='reveal';
          else if(s.index>=4){s.phase='ended';s.index=5}
          else{s.index++;s.phase='question';s.deadline=now+20000;s.options=shuffle(this.questions(s)[s.index].options);s.answers={};s.first=null}
          await txn.put('room',s);return this.snapshot(s,who,now);
        }
        if(action==='answer'){
          if(who===s.host)throw fault(403,'players_only');
          if(s.phase!=='question'||s.deadline<=now||s.index!==params.index)throw fault(409,'closed');
          if(Object.hasOwn(s.answers,who))throw fault(409,'duplicate');
          if(!Number.isInteger(params.choice)||params.choice<0||params.choice>=s.options.length)throw fault(400,'choice_invalid');
          const correct=s.options[params.choice]===this.questions(s)[s.index].answer_en;
          let points=0;
          if(correct){points=100;if(!s.first){s.first=who;points+=50}}
          s.answers[who]={points};s.players[who].points+=points;await txn.put('room',s);
          // No correct response or points are disclosed until this round closes.
          return {submitted:true};
        }
        throw fault(404,'not_found');
      };
      return json(write?await this.storage.transaction(run):await run(this.storage));
    }catch(e){return json({error:e.status?e.message:'try_again'},e.status||500)}
  }
}
