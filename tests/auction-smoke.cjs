/* Run against an HTTP server rooted at this repo: node tests/auction-smoke.cjs.
 * Requires Playwright and its Chromium, or set CHROMIUM_PATH. */
const { chromium } = require('playwright');
const assert=require('node:assert/strict');
const origin=process.env.AUCTION_URL || 'http://127.0.0.1:8879';
(async()=>{
 const browser=await chromium.launch({
  ...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),
  args:['--disable-webgl','--no-sandbox']
 });
 try {
  const quick=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
  await quick.addInitScript(()=>{
   window.heardClips=[];
   const start=AudioBufferSourceNode.prototype.start;
   AudioBufferSourceNode.prototype.start=function(...args){window.heardClips.push({duration:this.buffer?.duration||0,offset:args[1],len:args[2]});return start.apply(this,args);};
  });
  await quick.goto(origin);
  await quick.getByRole('button',{name:'Browse 479 players'}).click();
  await quick.getByRole('searchbox',{name:'Find a player'}).fill('Ben Stokes');
  assert.match(await quick.locator('#pool-count').textContent(),/1 of 479/);
  assert.match(await quick.locator('.pool-results').textContent(),/Ben Stokes.*England.*₹2.00 Cr/);
  await quick.getByRole('searchbox',{name:'Find a player'}).fill('Virat Kohli');
  assert.match(await quick.locator('.pool-results').textContent(),/Virat Kohli.*Retained.*RCB/);
  await quick.keyboard.press('Escape');
  await quick.waitForFunction(()=>document.activeElement?.id==='player-list');
  await quick.getByRole('button',{name:'Commentary voices'}).click();
  await quick.getByLabel('Voice style').selectOption('radio');
  const clip=quick.waitForResponse(r=>r.url().endsWith('/voice/bids/radio.mp3')&&r.ok());
  await quick.getByRole('button',{name:'Play sample bid'}).click();
  await clip;
  await quick.waitForFunction(()=>window.heardClips.filter(c=>c.duration>20&&c.len).length>=4);
  const samples=await quick.evaluate(()=>window.heardClips.filter(c=>c.duration>20&&c.len));
  const positions=await (await quick.request.get(origin+'/voice/bids/radio.json')).json();
  assert.deepEqual(samples.slice(0,4).map(c=>c.offset),['2C','and','25L','CSK'].map(k=>positions[k][0]));

  await quick.getByRole('button',{name:'Close',exact:true}).click();

  await quick.getByRole('button',{name:'Choose team and rules',exact:true}).click();
  await quick.getByRole('button',{name:'Back to modes',exact:true}).click();
  await quick.getByRole('button',{name:'Play Solo Auction',exact:true}).click();
  await quick.locator('#lotn').filter({hasText:'Lot 1/8'}).waitFor();
  await quick.locator('#pav img').evaluate(img=>img.decode());
  assert.equal(await quick.locator('#pn').textContent(),'Mayank Agarwal');
  assert.match(await quick.locator('#mp').textContent(),/CSK.*₹25.00 Cr/);
  assert.equal(await quick.locator('#go').count(),0,'Quick solo skips setup and enters the playable auction');
  await quick.waitForFunction(()=>document.querySelector('#hb')?.textContent!=='—');
  await quick.waitForFunction(()=>window.heardClips.filter(c=>c.duration>20&&c.len).length>4);
  await quick.close();

  const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
  await page.route('**/voice/*.mp3',route=>route.abort()); // Verify speech fallback separately.
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{
   Math.random=()=>0.5;
   // Record the utterances sent to the platform without depending on local voice packages.
   window.auctionVoiceLines=[];
   const ss=window.speechSynthesis;
   if(ss){ss.getVoices=()=>[];ss.speak=u=>{
     window.auctionVoiceLines.push(u.text);
     queueMicrotask(()=>{
      u.dispatchEvent(new Event('start'));
      u.dispatchEvent(new Event('end'));
     });
    };ss.resume=()=>{};ss.cancel=()=>{};}
  });
  const badAssets=[];page.on('response',r=>{if(r.url().startsWith(origin)&&r.status()>=400)badAssets.push(r.url());});
  await page.goto(origin);
  assert.equal(await page.locator('.floor-clubs .team-mark.loaded img').count(),10,'All ten team logos load locally');
  assert.equal(await page.locator('.floor-clubs li').count(),10,'Each franchise appears exactly once, without a duplicate ticker');
  assert.equal(await page.evaluate(()=>performance.getEntriesByType('resource').some(r=>r.name.includes('three.min.js'))),false,'Mode chooser does not initialize the 3D hall');
  await page.clock.install({time:new Date('2026-12-17T10:00:00Z')});
  await page.clock.pauseAt(new Date('2026-12-17T10:00:01Z'));
  await page.getByRole('button',{name:'Choose team and rules'}).click({force:true});
  await page.locator('[data-t=CSK]').click({force:true});
  await page.getByRole('button',{name:'Start auction'}).click({force:true});
  await page.locator('.intro').waitFor({state:'visible'});
  assert.equal(await page.locator('#bb').isDisabled(),true);
  await page.clock.runFor(2850);
  await page.locator('#bb').filter({hasText:/^BID /}).waitFor();
  await page.clock.runFor(2000);
  assert.notEqual((await page.locator('#hb').textContent()).trim(),'—','Computer opens without a human bid');
  assert.equal(await page.locator('#aiz').count(),0,'Computer management controls are not shown');
  const rival=await page.locator('#hb').textContent();
  await page.getByRole('button',{name:'Pause',exact:true}).click({force:true});
  await page.clock.runFor(14000);
  assert.equal(await page.locator('#bb').textContent(),'Paused','Pause freezes the lot deadline');
  assert.equal(await page.locator('#hb').textContent(),rival,'Rival paddle is idle while paused');
  await page.getByRole('button',{name:'Resume',exact:true}).click({force:true});
  const player=await page.locator('#pn').textContent();
  await page.locator('#bb').click({force:true});
  assert.equal(await page.locator('#hb').textContent(),'CSK');
  await page.clock.runFor(12500);
  await page.locator('.sold .sn').filter({hasText:player}).waitFor();
  const buyer=await page.locator('.sold .st').evaluate(el=>el.lastChild.textContent.trim());
  await page.getByRole('button',{name:'Teams',exact:true}).click({force:true});
  assert.equal(await page.locator('#sheet').evaluate(e=>e.open),true);
  await page.getByRole('button',{name:buyer,exact:true}).click({force:true});
  assert.ok((await page.locator('.roster-signing').textContent()).includes(player));
  assert.match(await page.locator('.roster-signing').textContent(),/₹/);
  await page.locator('.team-pick[aria-pressed=false]').first().click({force:true});
  assert.match(await page.locator('.roster-empty').textContent(),/No signings/);
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#sheet').evaluate(e=>e.open),false);
  await page.clock.runFor(6000);
  await page.clock.runFor(10500);
  assert.ok(await page.locator('#lotn').textContent().then(s=>/^Lot [23]/.test(s)),'Room progresses after a finite bid sequence');
  assert.deepEqual(errors,[]);assert.deepEqual(badAssets,[]);
  const lines=await page.evaluate(()=>window.auctionVoiceLines);
  assert.ok(lines.some(l=>l.includes(player)), 'A spoken commentary request includes the player name');
  console.log('Passed: player intro, independent rival opener, automatic stand-down, pause/resume, human bid, SOLD, team purchase/empty states, keyboard close, finite round, commentary dispatch.');
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
