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
   if(ctx?.state==='running'&&typeof fetch==='function')loadBank(profile).catch(()=>{});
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
  // Player text stays live. The selected voice calls the settled bid price itself.
  const bankCache=new Map();
  const teams=new Set(['CSK','MI','RCB','KKR','SRH','DC','PBKS','RR','GT','LSG']);
  function integerTokens(n){
   const ones=n%10,tens=n-ones;
   if(n<=0)return [];
   if(n>=100)return ['hundred',...(n===100?[]:['and',...integerTokens(n-100)])];
   if(n<20||ones===0)return [String(n)];
   return [String(tens),String(ones)];
  }
  function priceTokens(value){
   const lakhs=Math.round(value*100);
   if(!Number.isFinite(lakhs)||lakhs<1||lakhs>12000)return [];
   const cr=Math.floor(lakhs/100),lakh=lakhs%100;
   const crore=cr?(cr<=20?[cr+'C']:[...integerTokens(cr),'crore']):[];
   const rem=lakh?(lakh%5===0?[lakh+'L']:[...integerTokens(lakh),'lakh']):[];
   return [...crore,...(cr&&lakh?['and']:[]),...rem];
  }
  // Keep at most two decoded groups of 40 names. The browser may cache the MP3s.
  const nameCache=new Map();
  let catalog;
  async function available(key){
   if(!catalog){
    const url='voice/names/catalog.json';
    catalog=fetch(url).then(r=>r.json()).catch(e=>{catalog=null;throw e;});
   }
   return (await catalog).includes(key);
  }
  function loadNames(player){
   const key=profile+'-'+Math.floor(player.id/40);
   if(nameCache.has(key))return nameCache.get(key);
   if(nameCache.size>=2)nameCache.delete(nameCache.keys().next().value);
   const group=available(key).then(found=>{
    if(!found)throw Error('Use device voice for this group');
    return loadAudioPair('voice/names/'+key);
   }).catch(error=>{
    if(nameCache.get(key)===group)nameCache.delete(key);
    throw error;
   });
   nameCache.set(key,group);return group;
  }
  function loadAudioPair(base){
   const get=async(url,kind)=>{
    const response=await fetch(url);
    if(!response.ok)throw Error('Commentary unavailable');
    return response[kind]();
   };
   return Promise.all([get(base+'.mp3','arrayBuffer').then(b=>ctx.decodeAudioData(b)),get(base+'.json','json')]);
  }
  function loadBank(style){
   if(bankCache.has(style))return bankCache.get(style);
   const loading=loadAudioPair('voice/bids/'+style).catch(e=>{bankCache.delete(style);throw e;});
   bankCache.set(style,loading);return loading;
  }
  function dispatchBid(line){
   if(ctx?.state!=='running'||typeof fetch!=='function'){advance();return;}
   const tokens=[...(line.kind==='outcome'?['sold']:[]),...priceTokens(line.amount),line.team];
   const playing={nodes:[],stop(){for(const n of this.nodes)try{n.stop();}catch{}}};
   active=playing;activeLine=line;
   const finish=()=>{if(active!==playing)return;clearTimeout(timeout);active=activeLine=null;duck(false);advance();};
   timeout=setTimeout(finish,line.kind==='outcome'?1800:1500);
   loadBank(profile).then(([buffer,manifest])=>{
    if(active!==playing)return;
    if(line.kind==='bid'&&Date.now()-line.at>1900){finish();return;}
    const slices=tokens.map(tok=>manifest[tok]);
    if(slices.some(seg=>!Array.isArray(seg)||seg[1]<=0||seg[0]+seg[1]>buffer.duration+.012)){finish();return;}
    let t=ctx.currentTime+.012;
    clearTimeout(timeout);
    try {
     for(let i=0;i<slices.length;i++){
      const [offset,duration]=slices[i], node=ctx.createBufferSource();
      node.buffer=buffer;node.connect(ctx.destination);playing.nodes.push(node);
      node.onended=()=>{node.disconnect();if(i===slices.length-1)finish();};
      node.start(t,offset,duration);t+=duration+(tokens[i]==='sold'?.16:i===slices.length-2?.075:.024);
     }
     duck(true);
    } catch {playing.stop();finish();}
   }).catch(finish);
  }
  function bid(team,amount,sold=false){
   if(!teams.has(team)||!priceTokens(amount).length||!unlocked)return false;
   const line={kind:sold?'outcome':'bid',team,amount,at:Date.now()};
   return enqueue(line);
  }
  function advance(){
   const next=pending;pending=null;
   if(next&&(ranks[next.kind]>=2||Date.now()-next.at<(next.kind==='count'?950:2000)))dispatch(next);
  }
  function recorded(clip){
   return clips.has(clip)||(Number.isInteger(clip?.id)&&typeof clip.name==='string');
  }
  function dispatch(line){
   if(line.team){dispatchBid(line);return;}
   const native=()=>synth&&Utterance&&!voiceFailed;
   if(!recorded(line.clip)||!ctx||ctx.state==='closed'||typeof fetch!=='function'){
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
   const name=typeof line.clip==='object'?line.clip:null;
   const audio=name?loadNames(name):loadClip(line.clip).then(b=>[b]);
   audio.then(([buffer,manifest])=>{
    if(active!==playing)return;
    if(ctx.state!=='running')throw Error('Audio suspended');
    const range=name?manifest[name.name]:null;
    if(name&&(!range||range[0]<0||range[1]<=0||range[0]+range[1]>buffer.duration+.02))throw Error('Missing name');
    const source=ctx.createBufferSource();playing.node=source;source.buffer=buffer;
    source.connect(ctx.destination);
    source.onended=()=>{source.disconnect();finish(false);};
    if(range)source.start(0,range[0],range[1]);else source.start();
    clearTimeout(timeout);duck(true);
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
   if(!text||!unlocked||(!recorded(clip)&&(!synth||!Utterance||voiceFailed)))return false;
   if(!Object.prototype.hasOwnProperty.call(ranks,kind))kind='bid';
   return enqueue({text,kind,clip,after,at:Date.now()});
  }
  function enqueue(line){
   const {kind}=line;
   if(kind==='bid'&&pending?.kind==='count')pending=null;
   if(active){
    if(kind==='outcome'||(kind==='intro'&&ranks[activeLine.kind]<2)||(kind==='bid'&&activeLine.kind==='count'))stopSpeech();
    else{if(!pending||ranks[kind]>=ranks[pending.kind])pending=line;return true;}
   }
   dispatch(line);return true;
  }
  function unlock(welcome){
   unlocked=true;voiceFailed=false;let ready=Promise.resolve();
   if(Audio)try{
    if(!ctx){ctx=new Audio();bus=ctx.createGain();bus.gain.value=.68;bus.connect(ctx.destination);}
    const warm=()=>{if(typeof fetch==='function'){loadBank(profile).catch(()=>{});for(const id of ['welcome','going-once','going-twice','sold','pause','resume'])loadClip(id).catch(()=>{});}};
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
    tone(t,.09,730,.3,'triangle',150);tone(t+.018,.17,180,.25,'sine',58);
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
  function prepare(player){
   if(player&&ctx&&typeof fetch==='function')loadNames(player).catch(()=>{});
  }
  return {unlock,say,cue,stopSpeech,setEffectsMuted,prepare,getProfile,setProfile,bid};
 };
})();
