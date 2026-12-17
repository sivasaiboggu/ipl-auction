/* Optional one-way PeerJS calls. Guests never capture audio. */
(() => {
 'use strict';
 window.createRoomMic=({onChange})=>{
  let stream=null,incoming=null,player=null,request=0,muted=false,blocked=false;
  const outgoing=new Map();
  const live=()=>!!stream||!!player;
  function paint(){
   onChange();
   const button=document.getElementById('talk');
   if(button){
    button.setAttribute('aria-pressed',String(!!stream));
    button.textContent=stream?'Stop broadcasting':'Start live commentary';
   }
   const retry=document.getElementById('hear-host');
   if(retry)retry.hidden=!blocked;
  }
  function drop(c){
   const call=outgoing.get(c);outgoing.delete(c);call?.close();
  }
  function send(peer,c){
   if(!stream||!c.joined||!c.open||outgoing.has(c))return;
   try{
    const call=peer.call(c.peer,stream);
    if(!call)return;
    outgoing.set(c,call);
    const remove=()=>{if(outgoing.get(c)===call)outgoing.delete(c);};
    call.on('close',remove);call.on('error',remove);
   }catch{drop(c);}
  }
  function stop(){
   request++;
   const old=stream;stream=null;
   old?.getTracks().forEach(track=>track.stop());
   for(const c of [...outgoing.keys()])drop(c);
   const call=incoming;incoming=null;
   if(player){player.pause();player.srcObject=null;player=null;}
   blocked=false;call?.close();paint();
  }
  async function start(peer,connections,stillHere){
   if(stream)return;
   if(!navigator.mediaDevices?.getUserMedia)throw Error('Mic unavailable');
   const ticket=++request;
   const source=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true},video:false});
   if(ticket!==request||!stillHere()){source.getTracks().forEach(track=>track.stop());return;}
   stream=source;
   stream.getAudioTracks()[0].onended=()=>{if(source===stream)stop();};
   for(const c of connections)send(peer,c);
   paint();
  }
  async function listen(){
   const audio=player;if(!audio)return;
   audio.muted=muted;
   try{await audio.play();if(player===audio)blocked=false;}
   catch{if(player===audio)blocked=true;}
   paint();
  }
  function receive(call,expectedHost){
   if(!expectedHost||call.peer!==expectedHost){call.close();return;}
   stop();incoming=call;
   const end=()=>{if(incoming===call)stop();};
   call.on('close',end);call.on('error',end);
   call.on('stream',source=>{
    if(incoming!==call||player)return;
    player=new Audio();player.srcObject=source;
    for(const track of source.getAudioTracks())track.onended=end;
    paint();void listen();
   });
   call.answer();
  }
  window.addEventListener('pagehide',stop);
  return {live,stop,start,send,drop,receive,listen,paint,
   mute(value){muted=value;if(player)player.muted=value;},
   broadcasting:()=>!!stream};
 };
})();
