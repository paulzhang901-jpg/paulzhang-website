export const normalizeRate=rate=>[1,.8,.65].includes(Number(rate))?Number(rate):1;
const novelty=/Albert|Bad News|Good News|Bahh|Bells|Boing|Bubbles|Cellos|Wobble|Fred|Jester|Junior|Kathy|Organ|Superstar|Ralph|Trinoids|Whisper|Zarvox|Grandma|Grandpa/i;
export function selectVoice(voices,lang,preferred=''){
 const norm=s=>String(s).replaceAll('_','-').toLowerCase();const target=norm(lang);
 const candidates=voices.filter(v=>norm(v.lang)===target&&!novelty.test(v.name));
 if(!candidates.length)return null;
 const score=v=>(preferred&&v.name===preferred?1000:0)+(/Enhanced|Premium|Neural|Natural|Online/.test(v.name)?100:0)+(/Samantha|Ava|Allison|Tingting|婷婷|Xiaoxiao|晓晓|Google US English/.test(v.name)?50:0)+(v.localService?5:0);
 return candidates.sort((a,b)=>score(b)-score(a))[0];
}
export function waitForVoices(synth,timeout=1500){
 const current=synth.getVoices();if(current.length)return Promise.resolve(current);
 return new Promise(resolve=>{let done=false;let id;const finish=()=>{if(done)return;const voices=synth.getVoices();if(!voices.length)return;done=true;clearTimeout(id);synth.removeEventListener?.('voiceschanged',finish);resolve(voices);};synth.addEventListener?.('voiceschanged',finish);id=setTimeout(()=>{if(done)return;done=true;synth.removeEventListener?.('voiceschanged',finish);resolve(synth.getVoices());},timeout);finish();});
}
export function canUseRecording(e,scripture,reference){return !scripture||!!(e&&e.kind==='public-domain-scripture-narration'&&e.edition==='WEBUS'&&e.textPermission==='PUBLIC_DOMAIN'&&e.authorization==='OWNER_APPROVED_AI_VOICE_PUBLIC_DOMAIN_TEXT'&&e.sourceSha256?.length===64&&e.lessonId===reference);}
