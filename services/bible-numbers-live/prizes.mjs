export function rankPlayers(players) {
  let rank=0;
  const sorted=[...players].sort((a,b)=>b.points-a.points);
  return sorted.map((player,index)=>{
    if(index===0||player.points!==sorted[index-1].points)rank=index+1;
    return {...player,rank};
  });
}
export function certificateRecipients(session,state) {
  if(!session||state.phase!=='ended')return [];
  return rankPlayers(state.players).filter(p=>p.rank===1&&p.points>0&&(session.host||p.name===session.name));
}
export function correctCelebration(session,state) {
  if(!session||state.phase!=='reveal'||!(session.host?state.first:Number(state.earned)>0))return null;
  const key=state.key+':'+state.index;
  return key===session.lastCelebrated?null:key;
}
const palette=['#d5a338','#f4bd4f','#4ca784','#329571','#f27d70','#97c5f2','#f0daab'];
export function createCelebration(canvas,badge) {
  let animation=0, noticeTimer=0, context=null;
  const draw=canvas.getContext('2d');
  let soundEnabled=true;
  try{soundEnabled=localStorage.getItem('bible-live-celebration-sound')!=='off'}catch{}
  function arm(){
    if(!soundEnabled)return;
    try{const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;
      context ||= new Audio();if(context.state==='suspended')context.resume().catch(()=>{});
    }catch{}
  }
  function pop(){
    if(!soundEnabled||!context||context.state!=='running')return;
    const t=context.currentTime, duration=.24, gain=context.createGain();
    const noise=context.createBuffer(1,Math.round(context.sampleRate*duration),context.sampleRate);
    const buf=noise.getChannelData(0);
    for(let i=0;i<buf.length;i++)buf[i]=(Math.random()*2-1)*Math.exp(-i/buf.length*6);
    const burst=context.createBufferSource(),filter=context.createBiquadFilter();
    burst.buffer=noise;filter.type='lowpass';filter.frequency.value=2800;
    gain.gain.setValueAtTime(.32,t);gain.gain.exponentialRampToValueAtTime(.001,t+duration);
    burst.connect(filter).connect(gain).connect(context.destination);
    burst.start(t);burst.stop(t+duration);
    const tone=context.createOscillator(), envelope=context.createGain();
    tone.frequency.setValueAtTime(380,t);tone.frequency.exponentialRampToValueAtTime(105,t+.14);
    envelope.gain.setValueAtTime(.13,t);envelope.gain.exponentialRampToValueAtTime(.001,t+.18);
    tone.connect(envelope).connect(context.destination);tone.start(t);tone.stop(t+.18);
  }
  function reset(){
    cancelAnimationFrame(animation);clearTimeout(noticeTimer);canvas.hidden=true;badge.hidden=true;
  }
  function burst(text,kind='correct'){
    reset();badge.textContent=text;badge.hidden=false;
    noticeTimer=setTimeout(()=>{badge.hidden=true},2200);
    if(kind==='correct')pop();
    if(!draw||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const w=window.innerWidth,h=window.innerHeight,dpr=Math.min(window.devicePixelRatio||1,2);
    canvas.width=Math.ceil(w*dpr);canvas.height=Math.ceil(h*dpr);draw.setTransform(dpr,0,0,dpr,0,0);
    canvas.hidden=false;
    const pieces=Array.from({length:kind==='final'?115:76},(_,index)=>{
      const side=index%2?1:-1;const theta=.25+Math.random()*.76,v=130+Math.random()*360;
      return {x:w*(side===1?.16:.84),y:h*.49,vx:Math.cos(theta)*v*side,vy:-Math.sin(theta)*v-90,
        r:Math.random()*6,spin:(Math.random()-.5)*12,len:5+Math.random()*7,color:palette[index%palette.length]};
    });
    let start;
    function frame(stamp){
      start??=stamp;
      const t=(stamp-start)/1000;
      draw.clearRect(0,0,w,h);
      if(t>1.3){canvas.hidden=true;return}
      draw.globalAlpha=Math.min(1,(1.3-t)*2.5);
      for(const p of pieces){
        draw.save();draw.translate(p.x+p.vx*t,p.y+p.vy*t+280*t*t);draw.rotate(p.r+p.spin*t);
        draw.fillStyle=p.color;draw.fillRect(0,0,p.len,p.len*.48);draw.restore();
      }
      animation=requestAnimationFrame(frame);
    }
    animation=requestAnimationFrame(frame);
  }
  function toggle(){soundEnabled=!soundEnabled;try{localStorage.setItem('bible-live-celebration-sound',soundEnabled?'on':'off')}catch{} if(soundEnabled)arm();return soundEnabled;}
  return {arm,burst,reset,toggle,isSoundOn:()=>soundEnabled};
}

export function saveCertificate(player,dateText,{set,shared,game}) {
  const canvas=document.createElement('canvas');canvas.width=1680;canvas.height=1188;
  const c=canvas.getContext('2d');if(!c)throw Error('certificate_unavailable');
  const W=canvas.width,H=canvas.height;
  const ink='#153f34',gold='#9a6e24',muted='#3d5a4c', serif='"Songti SC","Noto Serif CJK SC","Microsoft YaHei",serif',sans='"PingFang SC","Noto Sans CJK SC","Microsoft YaHei",sans-serif';
  const grad=c.createLinearGradient(0,0,W,H);grad.addColorStop(0,'#fffaf0');grad.addColorStop(.58,'#fffef6');grad.addColorStop(1,'#f0f3e4');
  c.fillStyle=grad;c.fillRect(0,0,W,H);
  c.strokeStyle=ink;c.lineWidth=18;c.strokeRect(28,28,W-56,H-56);
  c.strokeStyle=gold;c.lineWidth=4;c.strokeRect(53,53,W-106,H-106);c.lineWidth=1.5;c.strokeRect(71,71,W-142,H-142);
  c.fillStyle=gold;
  for(const [x,y] of [[72,72],[W-72,72],[72,H-72],[W-72,H-72]]){c.save();c.translate(x,y);c.rotate(Math.PI/4);c.fillRect(-10,-10,20,20);c.restore();}
  c.textAlign='center';c.textBaseline='alphabetic';
  const label=(t,y,size,font,color,weight=400)=>{c.font=weight+' '+size+'px '+font;c.fillStyle=color;c.fillText(t,W/2,y);};
  c.fillStyle=ink;c.beginPath();c.arc(W/2,185,59,0,Math.PI*2);c.fill();
  c.strokeStyle='#efd492';c.lineWidth=2;c.beginPath();c.arc(W/2,185,48,0,Math.PI*2);c.stroke();
  label('1',210,69,'Georgia,serif','#fff4c9',700);
  label('荣誉证书',343,112,serif,ink,700);
  label('CERTIFICATE OF ACHIEVEMENT',407,33,sans,gold,700);
  label('兹授予  ·  Presented to',507,31,sans,muted);
  let size=90;for(;size>35;size-=3){c.font='700 '+size+'px '+serif;if(c.measureText(player.name).width<=W-280)break;}
  label(player.name,640,size,serif,ink,700);
  c.strokeStyle=gold;c.lineWidth=2;c.beginPath();c.moveTo(270,673);c.lineTo(W-270,673);c.stroke();
  label('《'+(game?.zh||'圣经数字与真理知识大全')+'》现场抢答',770,40,sans,ink,600);
  label((shared?'并列第一名':'第一名')+'  ·  '+player.points+' 分',883,69,serif,gold,700);
  label((shared?'Joint First Place':'First Place')+'  ·  '+player.points+' points',941,29,sans,muted,500);
  label('第 '+set+' 组  ·  '+dateText,1021,31,sans,ink,600);
  label('PaulZhang.org  ·  '+(game?.en||'Bible Numbers & Truth Quiz'),1089,24,sans,muted);
  const link=document.createElement('a');
  link.href=canvas.toDataURL('image/png');
  link.download=(game?.zh||'圣经抢答')+'-第一名荣誉证书.png';document.body.append(link);link.click();link.remove();
}
