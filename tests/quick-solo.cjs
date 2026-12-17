'use strict';
(function() {
 const fs=require('node:fs');const path=require('node:path');const vm=require('node:vm');const assert=require('node:assert/strict');
 const root=path.join(__dirname,'..'); const source=fs.readFileSync(path.join(root,'game.js'),'utf8');
 const main=source.replace(/\/\* ---------- BOOT ---------- \*\/[\s\S]*$/, `
 render=()=>{}; showLobby=()=>{};
 globalThis.auction={hostCreate,placeBid,toggleAutoBid,getState:()=>G,nextAmt,photo,POOL};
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
 app.hostCreate(true,true);
 const g=app.getState();
 assert.equal(g.phase,'auction','Quick solo starts immediately without network');
 assert.equal(g.cfg.timer,8);
 assert.equal(g.teams.CSK.owner,'host');
 assert.equal(g.teams.CSK.purse,25);
 assert.equal(Object.values(g.teams).filter(t=>!t.owner&&!t.off).length,9);
 assert.equal(g.queue.length,8);
 assert.equal(g.lot.name,'Cameron Green');
 assert.equal(new Set(g.queue.map(idx=>app.POOL[idx].role)).size,5);
 for(const p of g.queue.map(idx=>app.POOL[idx]))assert.ok(app.photo(p)&&fs.existsSync(path.join(root,app.photo(p))),p.name+' has a local photo');
 assert.equal(g.hi,null);
 clock.advance(4500);assert.ok(g.hi&&g.hi!=='CSK','AI places an independently timed bid');
 app.toggleAutoBid();
 app.placeBid('host',{lotIdx:g.lotIdx,amount:app.nextAmt()});
 assert.equal(g.hi,'CSK','A real human counterbid replaces the AI leader');
 clock.advance(8500);
 assert.equal(g.sold[0].team,'CSK','First lot settles to the human team');
 app.toggleAutoBid();
 for(let i=0;i<1000&&g.phase!=='done';i++)clock.advance(250);
 assert.equal(g.phase,'done','Quick auction reaches final results');
 assert.equal(g.lotIdx,8);
 assert.equal(g.lot,null);
 assert.equal(scheduled.size,0,'No auction timers or pending computer bids survive the results');
 clock.advance(60000); assert.equal(g.lotIdx,8);
 app.hostCreate(true,false);
 assert.equal(app.getState().phase,'lobby','Custom solo retains its settings and team choice');
 assert.equal(app.getState().humans[0].team,null);
 app.hostCreate(true,true);
 assert.equal(app.getState().lotIdx,0,'A new quick match begins at lot one');
 console.log('PASS: direct start, 8 local portraits, independent rival bid, finite completion, no leftover timers, retained setup and restart');
})();
