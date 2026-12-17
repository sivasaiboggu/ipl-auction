/* Bundled commentary recordings with device speech for live names and prices. */
(() => {
 'use strict';
 window.createAuctionAudio = ({onStatus=()=>{}}={}) => {
  const synth=window.speechSynthesis, Utterance=window.SpeechSynthesisUtterance;
  const Audio=window.AudioContext||window.webkitAudioContext;
  let ctx,bus,crowd,unlocked=false,effectsMuted=false,voiceFailed=false,active,pending,timeout;
  const nodes=new Set();
  const ranks={outcome:3,intro:2,count:1,bid:0};
  const delivery={outcome:[.94,1.025],intro:[.96,1.015],count:[.91,.985],bid:[1.01,1]};
  let activeLine=null,voiceName='';
  const clips=new Set(['welcome','going-once','going-twice','sold','pause','resume','preview','mayank-agarwal','ben-stokes','shai-hope','rachin-ravindra','akash-deep','maheesh-theekshana','mujeeb-ur-rahman','umesh-yadav']);
  let profile='matchday';try{if(window.localStorage.getItem('ipl_voice_profile')==='radio')profile='radio';}catch{}
  function getProfile(){return profile;}
  function setProfile(next){
   if(!['matchday','radio'].includes(next)||next===profile)return;
   stopSpeech();profile=next;
   try{window.localStorage.setItem('ipl_voice_profile',profile);}catch{}
  }
  const buffers=new Map();
  function loadClip(id){
   const key=(profile==='radio'?'radio/':'')+id;
   if(!buffers.has(key))buffers.set(key,fetch('voice/'+key+'.mp3').then(r=>{
    if(!r.ok)throw new Error('Commentary unavailable');
    return r.arrayBuffer();
   }).then(b=>ctx.decodeAudioData(b)).catch(err=>{buffers.delete(key);throw err;}));
   return buffers.get(key);
  }
  function advance(){
   const next=pending;pending=null;
   if(next&&(ranks[next.kind]>=2||Date.now()-next.at<(next.kind==='count'?950:2000)))dispatch(next);
  }
  function dispatch(line){
   const native=()=>synth&&Utterance&&!voiceFailed;
   if(!clips.has(line.clip)||ctx?.state!=='running'||typeof fetch!=='function'){
    if(native())speak(line);else advance();return;
   }
   const playing={stop(){try{playing.node?.stop();}catch{}}};
   active=playing;activeLine=line;
   function finish(fallback){
    if(active!==playing)return;
    clearTimeout(timeout);active=activeLine=null;duck(false);
    if(fallback&&native())speak({...line,clip:null});
    else if(!fallback&&line.after&&native())speak({...line,text:line.after,clip:null});
    else advance();
   }
   timeout=setTimeout(()=>finish(true),line.kind==='count'?425:1000);
   loadClip(line.clip).then(buffer=>{
    if(active!==playing)return;
    const source=ctx.createBufferSource();playing.node=source;source.buffer=buffer;
    source.connect(ctx.destination);
    source.onended=()=>{source.disconnect();finish(false);};
    source.start();clearTimeout(timeout);duck(true);
   }).catch(()=>finish(true));
  }
  function chooseVoice(){
   const rank=v=>(/natural|enhanced|premium|neural|wavenet/i.test(v.name)?32:0)+
    (/^en[-_]IN$/i.test(v.lang)?24:0)+(+!!v.default*4)+(+!!v.localService*2);
   try{return synth?.getVoices().filter(v=>/^en(?:[-_]|$)/i.test(v.lang)).sort((a,b)=>rank(b)-rank(a))[0];}
   catch{return undefined;}
  }
  const publish=()=>onStatus({voiceAvailable:!!Audio||(!!(synth&&Utterance)&&!voiceFailed),voiceFailed,voiceName});
  function duck(enabled){if(bus&&ctx?.state==='running')bus.gain.setTargetAtTime(enabled?.40:.68,ctx.currentTime,.06);}
  function stopSpeech(){
   clearTimeout(timeout);const was=active;active=activeLine=pending=null;
   duck(false);if(was?.stop)was.stop();else if(was)try{synth.cancel();}catch{}
  }
  function speak(line,fallback=false){
   const u=new Utterance(line.text),v=fallback?undefined:chooseVoice();
   if(v)u.voice=v;
   u.lang=v?.lang||(fallback?'en-US':(navigator.language?.startsWith('en')?navigator.language:'en-IN'));
   [u.rate,u.pitch]=delivery[line.kind];
   active=u;activeLine=line;let started=false;
   function finish(failed=false){
    if(active!==u)return;
    clearTimeout(timeout);active=activeLine=null;duck(false);
    if(failed&&!started&&!fallback){try{synth.cancel();}catch{}speak(line,true);return;}
    if(failed&&!started){pending=null;voiceFailed=true;publish();return;}
    advance();
   }
   u.onstart=()=>{
    if(active!==u)return;
    started=true;duck(true);clearTimeout(timeout);
    if(voiceName!== (v?.name||'')){voiceName=v?.name||'';publish();}
    timeout=setTimeout(()=>{if(active===u){try{synth.cancel();}finally{finish();}}},14000);
   };
   u.onend=()=>finish();u.onerror=e=>finish(!['canceled','interrupted'].includes(e.error));
   timeout=setTimeout(()=>finish(true),2400);
   try{if(synth.paused)synth.resume();synth.speak(u);}catch{finish(true);}
  }
  function say(value,{priority=false,kind=priority?'intro':'bid',clip=null,after=''}={}){
   const text=typeof value==='string'?value.trim().slice(0,230):'';
   if(!text||!unlocked||(!clips.has(clip)&&(!synth||!Utterance||voiceFailed)))return false;
   if(!Object.prototype.hasOwnProperty.call(ranks,kind))kind='bid';
   const line={text,kind,clip,after,at:Date.now()};
   if(active){
    if(kind==='outcome'||(kind==='intro'&&ranks[activeLine.kind]<2))stopSpeech();
    else{if(!pending||ranks[kind]>=ranks[pending.kind])pending=line;return true;}
   }
   dispatch(line);return true;
  }
  function unlock(welcome){
   unlocked=true;voiceFailed=false;let ready=Promise.resolve();
   if(Audio)try{
    if(!ctx){ctx=new Audio();bus=ctx.createGain();bus.gain.value=.68;bus.connect(ctx.destination);}
    const warm=()=>{if(typeof fetch==='function')for(const id of ['welcome','going-once','going-twice','sold','pause','resume'])loadClip(id).catch(()=>{});};
    if(ctx.state!=='running')ready=ctx.resume().then(warm).catch(()=>{});
    else warm();
   }catch{}
   if(welcome)void ready.then(()=>say(welcome,{priority:true,clip:'preview'}));
   publish();return ready;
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
  return {unlock,say,cue,stopSpeech,setEffectsMuted,getProfile,setProfile};
 };
})();
