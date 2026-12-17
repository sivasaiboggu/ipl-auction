'use strict';
(function() {
 const fs=require('node:fs');const path=require('node:path');const vm=require('node:vm');const assert=require('node:assert/strict');
 const root=path.join(__dirname,'..'); const source=fs.readFileSync(path.join(root,'game.js'),'utf8');
 const main=source.replace(/\/\* ---------- BOOT ---------- \*\/[\s\S]*$/, `
 render=()=>{}; showLobby=()=>{};
 globalThis.auction={selectClock,hostCreate,placeBid,togglePause,getState:()=>G,startAuction,pickTeam,nextAmt,photo,POOL,aiValue,rivalCandidates,passLot,simRest,canBuy,sizeOf};
 })();`);
 assert.ok(main!==source,'The test seam found the actual script bootstrap');
 let daytime=1e9,num=0;
 const scheduled=new Map(),clock={
  now:()=>daytime,
  advance(ms){const limit=daytime+ms;while(true){
   let pick;for(const task of scheduled.values())if(task.at<=limit&&(!pick||task.at<pick.at))pick=task;
   if(!pick)break;
   daytime=pick.at;if(pick.repeat)pick.at+=pick.repeat;else scheduled.delete(pick.id);
   pick.run();
  }daytime=limit;}
 };
 const add=(fn,ms,repeat)=>{const id=++num;scheduled.set(id,{id,at:daytime+ms,run:fn,repeat:repeat?ms:0});return id;};
 const clear=id=>scheduled.delete(id);
 const mockDoc={createElement:()=>({}),head:{appendChild(){}},body:{},addEventListener(){},querySelector(){return null;}};
 class VirtualDate extends Date {static now(){return clock.now();}}
 const context=vm.createContext({window:{},document:mockDoc,location:{search:''},URLSearchParams,console,Date:VirtualDate,setTimeout:(fn,ms)=>add(fn,ms,false),setInterval:(fn,ms)=>add(fn,ms,true),clearTimeout:clear,clearInterval:clear});
 vm.runInContext("Math.random=()=>0.5;\n"+main,context,{filename:'game.js'});
 const app=context.auction;
 assert.equal(app.POOL.length,479);
 assert.equal(app.POOL.filter(p=>p.retained).length,184);
 assert.equal(new Set(app.POOL.filter(p=>!p.retained).map(p=>p.serial)).size,295);
 assert.equal(new Set(app.POOL.filter(p=>!p.retained).map(p=>p.set)).size,40);
 assert.equal(app.POOL.filter(p=>p.os&&!p.retained).length,81);
 assert.equal(app.POOL.find(p=>p.name==='Ben Stokes').base,2);
 assert.equal(app.POOL.find(p=>p.name==='Mayank Agarwal').base,.75);
 app.hostCreate(true,'CSK',false);
 const g=app.getState();
 assert.equal(g.phase,'auction');
 assert.equal(g.cfg.squad,25);
 assert.equal(g.cfg.os,8);
 assert.equal(g.teams.CSK.owner,'host');
 assert.equal(g.teams.CSK.purse,28.05);
 assert.equal(g.teams.CSK.kept.length,19);
 assert.equal(g.teams.CSK.os,6);
 const active=Object.values(g.teams);
 assert.equal(active.filter(t=>!t.owner&&!t.off).length,9);
 assert.equal(active.reduce((n,t)=>n+t.kept.length,0),184);
 assert.equal(active.reduce((n,t)=>n+t.os,0),55);
 assert.equal(active.reduce((n,t)=>n+Math.round(100*t.purse),0),29795);
 assert.equal(g.queue.length,295);
 assert.equal(g.lot.name,'Mayank Agarwal');
 assert.equal(g.lot.iplApps,131);
 assert.ok(fs.existsSync(path.join(root,app.photo(g.lot))));
 const bid=()=>app.placeBid('host',{lotIdx:g.lotIdx,amount:app.nextAmt()});
 assert.equal(bid(),false,'Cannot bid through introduction');
 const end=g.deadline;
 clock.advance(4500);
 assert.ok(g.hi&&g.hi!=='CSK');
 assert.ok(g.deadline>end);
 const afterRival=g.deadline;
 assert.equal(afterRival,g.ev.at+12000,'AI starts a full reply window');
 assert.equal(app.placeBid('host',{lotIdx:0,amount:.75}),false,'Reject stale quote');
 assert.equal(g.deadline,afterRival,'Stale bid does not reset the clock');
 const old=g.bid;app.togglePause();clock.advance(3000);
 assert.equal(g.bid,old);
 assert.equal(bid(),false);
 app.togglePause();
 assert.equal(g.deadline,afterRival+3000,'Resume preserves remaining time');
 assert.equal(bid(),true);assert.equal(g.hi,'CSK');
 app.passLot();assert.equal(g.hi,'CSK','Leader cannot pass to lock in a sale');
 assert.equal(g.deadline,clock.now()+12000);
 for(let i=0;g.deadline-clock.now()>1800;i++){
  assert.ok(i<=12,'A finite sequence of computer bids must reach last call');
  clock.advance(g.deadline-clock.now()-1800);
 }
 const finalCall=g.bid;
 clock.advance(1770);
 assert.equal(g.bid,finalCall);
 if(g.hi!=='CSK'){
  assert.equal(bid(),true);
  assert.equal(g.deadline,clock.now()+12000);
 }
 // A counterbid can also extend this last window.
 for(let i=0;g.deadline-clock.now()>100;i++){
  assert.ok(i<=12);
  clock.advance(g.deadline-clock.now()-100);
 }
 clock.advance(g.deadline-clock.now()+150);
 assert.equal(g.sold.length,1);
 const buyer=g.teams[g.sold[0].team];
 assert.equal(buyer.squad.length,1);
 assert.equal(Math.round(100*(buyer.startPurse-buyer.purse)),Math.round(g.sold[0].amt*100));
 clock.advance(3200);
 assert.equal(g.log.length,0);
 assert.equal(g.lotIdx,1);
 clock.advance(2500);
 app.passLot();
 assert.equal(g.offered,2);assert.equal(g.lot,null);
 clock.advance(3200);
 const checkEnd=g=>{
  assert.equal(g.phase,'done');
  assert.equal(g.lot,null);
  assert.equal(scheduled.size,0);
  const used=new Set();
  for(const t of Object.values(g.teams)){
   assert.ok(app.sizeOf(t)<=25&&t.os<=8&&t.purse>=0);
   const ids=[...t.kept,...t.squad.map(x=>x.p)];
   assert.equal(t.os,ids.filter(i=>app.POOL[i].os).length);
   for(const id of ids){assert.ok(!used.has(id),'No duplicate signing');used.add(id);}
   assert.equal(Math.round(t.purse*100)+t.squad.reduce((n,s)=>n+Math.round(s.amt*100),0),Math.round(t.startPurse*100));
  }
 };
 app.togglePause();app.simRest();checkEnd(g);
 app.hostCreate(true,'RCB',true);
 const draft=app.getState();
 assert.equal(new Set(draft.queue).size,479);
 for(const id of draft.queue.slice(0,10)){
  const p=app.POOL[id];assert.ok(app.photo(p)&&fs.existsSync(path.join(root,app.photo(p))),p.name);
 }
 assert.equal(draft.queue.length,479);assert.equal(draft.lot.name,'Virat Kohli');
 assert.equal(draft.teams.RCB.purse,120);assert.equal(app.sizeOf(draft.teams.RCB),0);
 assert.equal(app.aiValue('RCB',draft.lot),0);
 const tm=draft.teams.MI;
 tm.purse=.5;assert.equal(app.aiValue('MI',draft.lot),0);tm.purse=120;
 tm.os=8;assert.equal(app.canBuy('MI',app.POOL.find(p=>p.os),2),false);tm.os=0;
 tm.squad=Array.from({length:24},()=>({p:0}));
 assert.equal(app.canBuy('MI',draft.lot,2),true);
 tm.squad.push({p:0});assert.equal(app.canBuy('MI',draft.lot,2),false,'No 26th player');
 tm.squad=[];
 clock.advance(30_000_000);checkEnd(draft);
 assert.ok(Object.values(draft.teams).some(t=>app.sizeOf(t)===25));
 for(const seconds of [8,12,20]){
  app.selectClock({target:{value:String(seconds)}});
  app.hostCreate(true,'CSK',true,true);
  const state=app.getState(),windowMs=seconds*1000;
  state.cfg.ai=false;
  state.teams.MI.owner='guest';
  const offer=id=>app.placeBid(id,{lotIdx:0,amount:app.nextAmt()});
  for(let i=0;i<6;i++){
   const id=i%2?'guest':'host';
   clock.advance(state.deadline-clock.now()-1);
   assert.equal(offer(id),true,'Bid accepted 1 ms before expiry');
   const until=clock.now()+windowMs;
   assert.equal(state.deadline,until);
   clock.advance(100);
   assert.ok(!offer(id),'Leader cannot raise their own bid');
   assert.equal(state.deadline,until);
   assert.equal(state.sold.length,0,'Previous deadline cannot trigger a sale');
  }
  clock.advance(state.deadline-clock.now());
  assert.equal(offer('host'),false,'Bidding closes at expiry');
  clock.advance(200);
  assert.equal(state.sold.length,1);
  assert.equal(state.sold[0].team,'MI');
  clock.advance(3300);app.togglePause();app.simRest();checkEnd(state);
 }
 console.log('PASS: 8/12/20s countdowns, late counterbids, AI resets and rejected bids');
 console.log('PASS: 2027 opening balances, real-time bids, caps, settlement, pass, pause and complete 479-player draft');
})();
