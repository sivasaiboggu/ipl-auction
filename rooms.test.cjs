const source=require('node:fs').readFileSync('game.js','utf8');
const rooms=new Map(),events=[],timers=[];
let serial=0,clock=10000,checks=0;
const check=(value,label)=>{if(!value)throw Error(label);checks++};
class Emitter{
 constructor(){this.handlers={};}
 on(k,fn){this.handlers[k]=fn;}
 emit(k,d){this.handlers[k]?.(d);}
}
class Channel extends Emitter{
 send(m){
  const copy=JSON.parse(JSON.stringify(m));
  events.push(()=>this.other.emit('data',copy));
 }
 close(){if(this.open){this.open=this.other.open=false;this.emit('close');this.other.emit('close');}}
}
class Peer extends Emitter{
 constructor(id){super();this.id=id||'peer'+ ++serial;rooms.set(this.id,this);events.push(()=>this.emit('open',this.id));}
 connect(id){
  const a=this.c=new Channel(),b=new Channel();
  a.other=b;b.other=a;b.peer=this.id;a.peer=id;
  events.push(()=>{rooms.get(id).emit('connection',b);a.open=b.open=true;a.emit('open');b.emit('open')});
  return a;
 }
 destroy(){rooms.delete(this.id);this.c?.close();}
}
const drain=()=>{let budget=500;while(events.length&&budget-->0)events.shift()();if(budget<=0)throw Error('message loop')};
const delay=(fn,ms)=>{const t={at:clock+ms,fn};timers.push(t);return t};
const clear=t=>{if(t)t.off=true};
function advance(ms){
 clock+=ms;
 for(const t of timers.filter(t=>!t.off&&t.at<=clock)){t.off=true;t.fn();drain();}
}
function instance(name){
 const keys={},noop=()=>{};
 const api=`
 render=showLobby=notify=showReact=drawChat=status=()=>{};
 myName=nickname;
 return {host:()=>hostCreate(false),join:clientJoin,send,start:startAuction,tick:hostTick,pause:togglePause,drop:()=>hostConn.close(),
  state:()=>G,chat:()=>wchat,quote:()=>({t:'bid',event:G.ev.id,amount:nextAmt(),lot:G.lot.id})};
 })();`;
 const run=source.slice(source.indexOf('(function(){'),source.lastIndexOf('showHome();uiLoop();'))+api;
 return new Function('nickname','Peer','window','document','location','matchMedia','URLSearchParams','crypto','sessionStorage','Date','setTimeout','clearTimeout','setInterval','clearInterval','return '+run)(
  name,Peer,{Peer,addEventListener:noop},{body:{},querySelector:noop},{pathname:'/',search:''},noop,class{get(){return ''}},
  {getRandomValues:b=>b.fill(++serial)},{getItem:k=>keys[k],setItem:(k,v)=>keys[k]=v},{now:()=>clock},delay,clear,noop,noop);
}
const host=instance('Host'),a=instance('A'),b=instance('B'),fan=instance('Fan'),fan2=instance('Fan 2');
host.host();drain();
const code=host.state().code;
a.join(code);b.join(code);fan.join(code,true);fan2.join(code,true);drain();
check(a.state().humans.length===3&&fan.state().watch.length===2,'roster sync');
host.send({t:'pick',team:'CSK'});a.send({t:'pick',team:'MI'});b.send({t:'pick',team:'RCB'});drain();
host.start();drain();
advance(2300);
a.send(a.quote());b.send(b.quote());drain();
check(fan.state().hi==='MI'&&host.state().nb===1&&b.state().hi===a.state().hi,'simultaneous bids');
b.send(b.quote());drain();
check(host.state().nb===2&&a.state().hi==='RCB','next quote');
host.pause();drain();
check(a.state().paused===host.state().paused&&fan.state().paused>0,'pause propagated');
fan.send({t:'wchat',m:'Nice!'});drain();
check(!a.chat().length&&fan2.chat()[0].m==='Nice!','spectator channel');
a.drop();drain();
check(b.state().humans.find(h=>h.name==='A').left,'away');
advance(1100);
check(!b.state().humans.find(h=>h.name==='A').left&&a.state().teams.MI.owner===host.state().teams.MI.owner,'rejoin');
host.pause();drain();advance(12500);host.tick();drain();
check(a.state().sold.length===1&&b.state().teams.RCB.squad.length===1&&fan.state().lot===null,'sale propagation');
advance(3300);
check(b.state().lotIdx===1&&host.state().log.length===0,'next lot');
console.log(checks+' transport checks passed');
