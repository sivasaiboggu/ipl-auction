// Use the bundled PeerJS client and actual WebRTC data channels. Only signaling
// is directed to a local broker so tests never create a public room.
'use strict';
const {chromium}=require('playwright');
const local=process.env.LOCAL_TRANSPORT==='1';
const assert=require('node:assert/strict');
const origin=process.env.AUCTION_URL||'http://127.0.0.1:8879';
const port=Number(process.env.PEER_TEST_PORT||9014);
(async()=>{
 const broker=local?null:await new Promise(resolve=>require('peer').PeerServer({port,host:'127.0.0.1'},resolve));
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
 try{
  const errors=[];
  const context=await browser.newContext();
  async function user(name,width,invite=''){
   const page=await context.newPage();
   await page.setViewportSize({width,height:850});
   page.setDefaultTimeout(12000);
   page.on('pageerror',e=>{console.error(name,e);errors.push(e.message);});
   await page.route('**/peerjs.min.js',async route=>{
    if(local)return route.fulfill({contentType:'application/javascript',path:require.resolve('./local-peer.js')});
    const script=require('node:fs').readFileSync(require.resolve('../peerjs.min.js'),'utf8');
    await route.fulfill({contentType:'application/javascript',body:script+
      `\nwindow.Peer=class extends window.Peer {
       constructor(id){super(id,{host:'127.0.0.1',port:${port},secure:false,config:{iceServers:[]}})}
      }`});
   });
   await page.goto(origin+invite);
   if(!invite)await page.click('#friends');
   await page.fill('#nm',name);
   return page;
  }
  const host=await user('Host',1280);await host.click('#cr');await host.click('.lobby [data-mode=season]');
  await host.selectOption('#speed','8');
  const code=await host.textContent('.roomcode');
  assert.match(code,/^[A-Z2-9]{5}$/);
  const link='?room='+code;
  const guest=await user('Guest',390,link);
  assert.equal(await guest.inputValue('#cd'),code);
  await guest.click('#jn');await guest.waitForSelector('.lobby');
  assert.match(await guest.textContent('.room-rules'),/8s clock/);
  assert.ok(await guest.isDisabled('[data-t=CSK]'));
  await guest.click('[data-t=MI]');
  await host.waitForSelector('[data-t=MI]:disabled');
  await host.uncheck('#fill');
  const fan=await user('Fan',375,link);await fan.click('#wt');
  await fan.waitForSelector('.lobby');
  await host.click('#go');
  await guest.waitForSelector('#bb:enabled');
  assert.equal(await fan.locator('#bb').count(),0);
  assert.equal(await host.locator('.ts').count(),2);
  const checkReset=async leader=>Promise.all([host,guest,fan].map(page=>
   page.waitForFunction(team=>document.querySelector('#hb').textContent===team&&
    Number(document.querySelector('#clock').textContent)>=7,leader,{timeout:2500})));
  await guest.waitForFunction(()=>document.querySelector('#clock').textContent==='5');
  await guest.click('#bb');await checkReset('MI');
  await host.waitForFunction(()=>document.querySelector('#clock').textContent==='2');
  await host.click('#bb');await checkReset('CSK');
  for(const page of [guest,fan]){
   await page.waitForFunction(()=>document.querySelector('#hb').textContent==='CSK');
   assert.equal(await page.locator('#count').textContent(),'2 bids');
  }
  await fan.click('#scout');await fan.waitForSelector('.scouting');
  assert.equal(await host.locator('#pov').count(),0);
  await fan.keyboard.press('Escape');
  await host.click('#pz');await guest.waitForSelector('#pov');
  await guest.reload();await guest.click('#jn');await guest.waitForSelector('#pov');
  assert.match(await guest.textContent('#mp'),/^MI/);
  await host.click('#resume');await guest.click('#bb');
  await host.waitForFunction(()=>document.querySelector('#hb').textContent==='MI');
  await fan.fill('#wi','Close one!');await fan.click('#ws');
  await fan.getByText('Close one!').waitFor();
  assert.equal(await host.locator('#wl').count(),0);
  await guest.waitForSelector('.sold',{timeout:16000});
  for(const page of [host,guest,fan]){
   assert.match(await page.textContent('.sold .st'),/Mumbai Indians/);
   assert.equal(await page.textContent('.sold .sa'),'₹85 L');
   await page.click('[data-roster=MI]');
   assert.equal(await page.locator('.roster-signing').count(),1);
   assert.match(await page.textContent('.roster-summary'),/17\/25.*₹31.75 Cr/s);
  }
  assert.deepEqual(errors,[]);
  console.log('PASS ('+(local?'local transport':'PeerJS WebRTC')+'): host, guest, watcher, team locks, counterbids, pause, rejoin, fan chat and synchronized sale');
 }finally{await browser.close();broker?.close();}
})().then(()=>process.exit(0)).catch(e=>{console.error(e);process.exit(1);});
