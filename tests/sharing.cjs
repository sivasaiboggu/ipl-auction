'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
 try{
  const page=await browser.newPage({viewport:{width:360,height:780}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(9000);
  await page.addInitScript(()=>{
   Object.defineProperty(navigator,'canShare',{value:({files})=>files?.[0].type==='image/png'});
   Object.defineProperty(navigator,'share',{value:async data=>{
    window.shared={filename:data.files[0].name,size:data.files[0].size};
   }});
   Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>window.copied=text}});
  });
  await page.goto(process.env.AUCTION_URL||'http://127.0.0.1:8879');
  await page.click('[data-mode=season]');await page.click('#so');
  await page.click('#pz');await page.click('#sim');await page.click('#sim');
  await page.click('#share-team');
  await page.click('#copy-card');
  const text=await page.evaluate(()=>window.copied);
  assert.match(text,/Chennai Super Kings.*2027 squads/);
  assert.equal(text.split('Retained').length-1,19);
  await page.click('#send-card');
  const shared=await page.evaluate(()=>window.shared);
  assert.equal(shared.filename,'IPL-2027-CSK-squad.png');
  const [download]=await Promise.all([page.waitForEvent('download'),page.click('#save-card')]);
  const bytes=await fs.readFile(await download.path());
  assert.equal(bytes.length,shared.size);
  assert.equal(bytes.toString('hex',0,8),'89504e470d0a1a0a');
  assert.equal(bytes.readUInt32BE(16),1080);
  await page.keyboard.press('Escape');
  await page.click('.results [data-team=MI]');
  await page.click('#share-roster');await page.click('#copy-card');
  assert.match(await page.evaluate(()=>window.copied),/Mumbai Indians/);
  assert.deepEqual(errors,[]);
  console.log('PASS: retained squad, copied text, PNG bytes, native sharing payload and other teams');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
