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
  await quick.goto(origin);
  await quick.getByRole('button',{name:'Choose team and rules',exact:true}).click();
  await quick.getByRole('button',{name:'Back to modes',exact:true}).click();
  await quick.getByRole('button',{name:'Play Solo Auction',exact:true}).click();
  await quick.locator('#lotn').filter({hasText:'Lot 1/8'}).waitFor();
  await quick.locator('#pav img').evaluate(img=>img.decode());
  assert.equal(await quick.locator('#pn').textContent(),'Cameron Green');
  assert.match(await quick.locator('#mp').textContent(),/CSK.*₹25.00 Cr/);
  assert.equal(await quick.locator('#go').count(),0,'Quick solo skips setup and enters the playable auction');
  await quick.close();

  const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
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
  assert.equal(await page.locator('.mgroup').first().locator('.team-mark.loaded img').count(),10,'All ten team logos load locally');
  assert.equal(await page.locator('.mgroup').nth(1).isVisible(),false,'Reduced motion shows one static row');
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
  await page.getByRole('button',{name:'Stop rival bids'}).click({force:true});
  const rival=await page.locator('#hb').textContent();
  await page.clock.runFor(3000);
  assert.equal(await page.locator('#hb').textContent(),rival,'Stopping AI cancels the pending counterbid');
  await page.getByRole('button',{name:'Pause',exact:true}).click({force:true});
  await page.clock.runFor(14000);
  assert.equal(await page.locator('#bb').textContent(),'Paused','Pause freezes the lot deadline');
  await page.getByRole('button',{name:'Resume',exact:true}).click({force:true});
  const player=await page.locator('#pn').textContent();
  await page.locator('#bb').click({force:true});
  assert.equal(await page.locator('#hb').textContent(),'CSK');
  await page.clock.runFor(12500);
  await page.locator('.sold .sn').filter({hasText:player}).waitFor();
  await page.getByRole('button',{name:'Teams',exact:true}).click({force:true});
  assert.equal(await page.locator('#sheet').evaluate(e=>e.open),true);
  assert.match(await page.locator('.roster-signing').textContent(),new RegExp(player));
  assert.match(await page.locator('.roster-signing').textContent(),/₹/);
  await page.getByRole('button',{name:'Mumbai Indians',exact:true}).click({force:true});
  assert.match(await page.locator('.roster-empty').textContent(),/No signings/);
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#sheet').evaluate(e=>e.open),false);
  await page.clock.runFor(6000);
  await page.getByRole('button',{name:'Resume rival bids'}).click({force:true});
  await page.clock.runFor(10500);
  assert.ok(await page.locator('#lotn').textContent().then(s=>/^Lot [23]/.test(s)),'Room progresses after a finite bid sequence');
  assert.deepEqual(errors,[]);assert.deepEqual(badAssets,[]);
  const lines=await page.evaluate(()=>window.auctionVoiceLines);
  assert.ok(lines.some(l=>l.includes(player)), 'A spoken commentary request includes the player name');
  console.log('Passed: player intro, independent AI opener, cancel pending AI, pause/resume, human bid, SOLD, team purchase/empty states, keyboard close, finite round, commentary dispatch.');
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
