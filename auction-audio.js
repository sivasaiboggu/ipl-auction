/* Browser auctioneer and original short stadium cues. No music or voice downloads. */
(() => {
 'use strict';
 window.createAuctionAudio = ({onStatus=()=>{}}={}) => {
  const synth=window.speechSynthesis, Utterance=window.SpeechSynthesisUtterance;
  const Audio=window.AudioContext||window.webkitAudioContext;
  let ctx,bus,crowd,unlocked=false,effectsMuted=false,voiceFailed=false,active,pending,timeout;
  const nodes=new Set();
  const publish=()=>onStatus({voiceAvailable:!!(synth&&Utterance)&&!voiceFailed,voiceFailed});
  function stopSpeech(){
   clearTimeout(timeout);
   const was=active;active=pending=null;
   if(was)try{synth.cancel();}catch{}
  }
  function speak(line,fallback=false){
   const utterance=new Utterance(line.text);
   const rank=v=>(/^en[-_]IN$/i.test(v.lang)?8:0)+(/natural|enhanced|premium|neural/i.test(v.name)?4:0)+(+!!v.localService*2)+(+!!v.default);
   const preferred=!fallback&&synth.getVoices().filter(v=>/^en(?:[-_]|$)/i.test(v.lang)).sort((a,b)=>rank(b)-rank(a))[0];
   if(preferred)utterance.voice=preferred;
   utterance.lang=preferred?.lang||(fallback?'en-US':'en-IN');
   utterance.rate=line.priority?.96:1.03;
   active=utterance;
   function finish(failed){
    if(active!==utterance)return;
    clearTimeout(timeout);active=null;
    if(failed&&!fallback){try{synth.cancel();}catch{}speak(line,true);return;}
    if(failed){pending=null;voiceFailed=true;publish();return;}
    const next=pending;pending=null;if(next)speak(next);
   }
   utterance.onstart=()=>{
    if(active!==utterance)return;
    clearTimeout(timeout);
    timeout=setTimeout(()=>{if(active===utterance){try{synth.cancel();}finally{finish(false);}}},16000);
   };
   utterance.onend=()=>finish(false);
   utterance.onerror=e=>finish(!['canceled','interrupted'].includes(e.error));
   timeout=setTimeout(()=>finish(true),1800);
   try{if(synth.paused)synth.resume();synth.speak(utterance);}catch{finish(true);}
  }
  function say(value,{priority=false}={}){
   const text=typeof value==='string'?value.trim().slice(0,230):'';
   if(!text||!unlocked||!synth||!Utterance||voiceFailed)return false;
   const line={text,priority};
   if(active){
    if(!priority){pending=line;return true;}
    stopSpeech();
   }
   speak(line);return true;
  }
  function unlock(welcome){
   unlocked=true;voiceFailed=false;
   if(Audio)try{
    if(!ctx){ctx=new Audio();bus=ctx.createGain();bus.gain.value=.68;bus.connect(ctx.destination);}
    if(ctx.state!=='running')ctx.resume().catch(()=>{});
   }catch{}
   if(welcome)say(welcome,{priority:true});
   publish();
  }
  function play(source,t,duration,volume,attack,filter){
   const gain=ctx.createGain();
   gain.gain.setValueAtTime(.0001,t);
   gain.gain.exponentialRampToValueAtTime(volume,t+attack);
   gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
   if(filter){source.connect(filter);filter.connect(gain);}else source.connect(gain);
   gain.connect(bus);nodes.add(source);
   source.onended=()=>{nodes.delete(source);source.disconnect();filter?.disconnect();gain.disconnect();};
   source.start(t);source.stop(t+duration+.02);
  }
  function tone(t,len,f,volume,type='triangle',drop){
   const source=ctx.createOscillator();source.type=type;source.frequency.setValueAtTime(f,t);
   if(drop)source.frequency.exponentialRampToValueAtTime(drop,t+.1);
   play(source,t,len,volume,.015);
  }
  function crowdSwell(t){
   if(!crowd){
    crowd=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*1.3),ctx.sampleRate);
    const data=crowd.getChannelData(0);
    for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
   }
   const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter();
   source.buffer=crowd;filter.type='bandpass';filter.frequency.value=1150;filter.Q.value=.7;
   play(source,t,1.12,.05,.12,filter);
  }
  function cue(kind){
   if(effectsMuted||ctx?.state!=='running')return false;
   const t=ctx.currentTime+.025;
   if(kind==='sold'){
    // A short percussion hit and an original four-note rise, underneath the announcement.
    [[0,329.63],[.14,392],[.28,523.25],[.54,659.25]].forEach(([d,f],i)=>{
     tone(t+d,i===3?.61:.23,f,.13);tone(t+d,.22,f/2,.035,'sine');
    });
    [261.63,392,523.25].forEach(f=>tone(t+.54,.69,f,.033));
    [0,.28,.54].forEach(d=>tone(t+d,.2,104,.13,'sine',43));
    crowdSwell(t+.15);
   }else if(kind==='intro'){
    tone(t,.27,146.83,.08);tone(t+.11,.49,220,.064);
   }else if(kind==='unsold'){
    tone(t,.27,220,.08);tone(t+.14,.34,146.83,.057);
   }else return false;
   return true;
  }
  function setEffectsMuted(value){
   effectsMuted=!!value;
   if(effectsMuted)nodes.forEach(source=>{try{source.stop();}catch{}});
  }
  publish();
  return {unlock,say,cue,stopSpeech,setEffectsMuted};
 };
})();
