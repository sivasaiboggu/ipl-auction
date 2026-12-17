// Run with node auction.test.cjs in the project directory. No dependencies.
const source=require('node:fs').readFileSync('game.js','utf8');
const checks=`
let passed=0;
function check(value,label){
 if(!value)throw Error(label);
 passed++;
}
function seat(key,watch=false){
 const messages=[];
 const conn={open:true,send:m=>messages.push(JSON.parse(JSON.stringify(m))),close(){this.open=false;},messages};
 onHostMsg(conn,{t:'join',key:key.repeat(40),name:'Same name',watch});
 return conn;
}
function current(){return {t:'bid',amount:nextAmt(),lot:G.lot.id,event:G.ev.id};}
function start(solo=false){
 isHost=true;myId='host';G=newState();G.solo=solo;G.cfg.ai=solo;
 conns=[];seats.clear();G.humans=[{name:'Owner',id:'host',team:'CSK'}];
}
render=()=>{};notify=()=>{};showReact=()=>{};
start();
const second=seat('a'),third=seat('b'),watcher=seat('c',true);
check(G.humans.length===3&&G.watch.length===1,'distinct seats');
onHostMsg(second,{t:'pick',team:'CSK'});
check(!G.humans[1].team,'no stealing picks');
onHostMsg(second,{t:'pick',team:'constructor'});
check(!G.humans[1].team,'invalid franchise');
onHostMsg(second,{t:'pick',team:'MI'});
onHostMsg(third,{t:'pick',team:'RCB'});
onHostMsg(watcher,{t:'pick',team:'GT'});
onHostMsg(second,{t:'join',name:'Duplicate',key:'d'.repeat(40)});
check(G.humans.length===3&&!G.humans.some(h=>h.team==='GT'),'no duplicate join or spectator pick');
startAuction();
check(G.queue.length===POOL.length&&new Set(G.queue).size===POOL.length,'queue');
check(!JSON.stringify(second.messages).includes('a'.repeat(40)),'seat secrets excluded');
check(!placeBid('host',current()),'no intro bids');
G.opens=now()-1;
const request=current();
onHostMsg(watcher,request);
check(!G.hi,'watcher cannot bid');
onHostMsg(second,request);
onHostMsg(third,request);
check(G.hi==='MI'&&G.nb===1&&G.bid===request.amount,'one commit per quoted price');
check(!placeBid(second.seat,current()),'no self outbid');
check(!placeBid('host',{...current(),amount:99}),'wrong amount rejected');
check(!placeBid('host',{...current(),lot:-1}),'wrong lot rejected');
togglePause();
check(G.paused&&!placeBid('host',current()),'pause freezes price');
const stale=current();togglePause();
check(!placeBid('host',stale),'no replay after pause');
check(placeBid('host',current())&&G.deadline-now()>11900,'timer restarted');
G.deadline=now()-1;
check(!placeBid(second.seat,current()),'late bid rejected');
hostTick();hostTick();
check(G.sold.length===1&&G.teams.CSK.squad.length===1,'settled once');
check(r2(G.teams.CSK.purse+G.sold[0].amt)===G.cfg.purse,'winner debited');
const fan=seat('d',true);
onHostMsg(watcher,{t:'wchat',m:'Go!'});
check(fan.messages.at(-1).t==='wchat'&&!second.messages.some(m=>m.t==='wchat'),'chat private to gallery');
G.humans[1].left=true;
check(seat('e').messages[0].t==='nojoin','cannot reclaim by name');
const replacement=seat('a');
check(replacement.seat===second.seat&&!G.humans[1].left&&!second.open,'restore original seat');
nextLot();
check(G.log.length===0&&!G.hi,'new lot resets history');
G.deadline=now()-1;hostTick();
check(G.sold.length===1,'unsold leaves purses intact');
for(let i=0;i<60;i++){
 start(true);
 G.cfg.purse=[25,50,90,120][i%4];G.cfg.squad=[5,8,11][i%3];G.cfg.os=2+i%3;
 startAuction();togglePause();simRest();
 check(G.phase==='done'&&!G.paused,'sim ends');
 check(new Set(G.sold.map(x=>x.p)).size===G.sold.length,'unique lots');
 for(const team of Object.values(G.teams)){
  check(team.os<=G.cfg.os&&team.squad.length<=G.cfg.squad,'squad caps');
  check(team.purse>=0&&r2(team.squad.reduce((n,x)=>n+x.amt,team.purse))===G.cfg.purse,'balanced purse');
 }
}
return passed;
`;
const run=source.slice(0,source.lastIndexOf('showHome();uiLoop();'))+checks+'})();';
const stub=()=>{};
const execute=new Function('document','window','location','matchMedia','URLSearchParams','crypto','setTimeout','clearTimeout','setInterval','clearInterval','return '+run.slice(run.indexOf('(function(){')));
let seed=0;
const n=execute({body:{},querySelector:stub},{addEventListener:stub},{pathname:'/',search:''},stub,class {get(){return ''}},{getRandomValues:b=>b.fill(++seed)},stub,stub,stub,stub);
console.log(n+' checks passed');
