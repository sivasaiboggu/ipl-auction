// Browser test transport for machines with no routable network interface.
// Each page gets a bidirectional channel with its own PeerJS-style events.
(()=>{
 const bus=new BroadcastChannel('test-room-'+location.origin);
 class Events {
  constructor(){this.callbacks={};}
  on(event,handler){(this.callbacks[event]??=[]).push(handler);}
  emit(event,value){for(const f of this.callbacks[event]||[])f(value);}
 }
 class Link extends Events {
  constructor(local,remote){super();this.local=local;this.peer=remote;this.open=false;}
  post(event,data){bus.postMessage({from:this.local,to:this.peer,event,data});}
  send(data){this.post('data',data);}
  close(){this.post('close');this.open=false;}
 }
 window.Peer=class extends Events {
  constructor(id=crypto.randomUUID()){
   super();this.id=id;this.links=new Map();
   bus.onmessage=({data:{from,to,event,data}})=>{
    if(to!==id)return;
    let link=this.links.get(from);
    if(event==='connect'){
     link=new Link(id,from);this.links.set(from,link);this.emit('connection',link);
     link.open=true;link.emit('open');link.post('open');return;
    }
    if(!link)return;
    if(event==='open')link.open=true;
    if(event==='close'){link.open=false;this.links.delete(from);}
    link.emit(event,data);
   };
   addEventListener('pagehide',()=>this.destroy(),{once:true});
   queueMicrotask(()=>this.emit('open',id));
  }
  connect(id){
   const link=new Link(this.id,id);this.links.set(id,link);link.post('connect');return link;
  }
  destroy(){for(const link of this.links.values())link.close();this.links.clear();}
 };
})();
