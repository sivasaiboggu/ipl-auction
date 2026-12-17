const {chromium}=require('playwright'),path=require('path'),fs=require('fs'),assert=require('node:assert');
const errors=[],peers=new Map();
(async()=>{
const browser=await chromium.launch({executablePath:process.env.TEST_CHROME||undefined,args:['--enable-unsafe-swiftshader','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream','--disable-features=WebRtcHideLocalIpsWithMdns']});
try{
let seq=0;
async function open(width=1366,height=820,motion=false){
 const p=await browser.newPage({viewport:{width,height},reducedMotion:motion?'no-preference':'reduce'});
 p.setDefaultTimeout(8500);
 p.on('pageerror',e=>{errors.push(e.stack);console.error(e.stack)});
 p.on('console',msg=>{if(msg.type()==='error')console.error(msg.text().slice(0,180))});
 await p.route('**/*',r=>{
 const u=new URL(r.request().url());
 if(u.hostname==='localhost'){
 const f=u.pathname.slice(1)||'index.html';
 return fs.existsSync(f)?r.fulfill({path:f}):r.abort();}
 if(u.pathname.endsWith('/id'))return r.fulfill({body:'tester-'+ ++seq,headers:{'access-control-allow-origin':'*'}});
 return r.abort();
 });
 await p.routeWebSocket(/.*/,ws=>{
 const id=new URL(ws.url()).searchParams.get('id');
 peers.set(id,ws);ws.send(JSON.stringify({type:'OPEN'}));
 ws.onMessage(raw=>{const m=JSON.parse(raw);if(m.type==='HEARTBEAT')return;const dst=peers.get(m.dst);if(dst)dst.send(JSON.stringify({...m,src:id}));});
 });
 // Local data channels, with public signaling and ICE services removed for this test.
 await p.addInitScript(()=>{
  const RTC=window.RTCPeerConnection;
  window.RTCPeerConnection=class extends RTC{constructor(opts){super({...opts,iceServers:[]});}};
 });
 // Exercise voice selection without relying on installed speech packs.
 if(motion)await p.addInitScript(()=>{
  const voices=[
   {name:'System',lang:'en-US',voiceURI:'system',default:true},
   {name:'Natural India',lang:'en-IN',voiceURI:'india'}
  ];
  window.calls=[];
  Object.defineProperty(window,'speechSynthesis',{value:{
   getVoices:()=>voices,cancel(){},speak(u){window.calls.push([u.text,u.voice?.name,u.rate]);u.onstart?.();u.onend?.({});}
  }});
  window.SpeechSynthesisUtterance=class {constructor(text){this.text=text;}};
 });
 await p.goto('http://localhost/');await p.click('#snd');return p;
}
async function snap(p,n){
 await p.waitForTimeout(750);
 const over=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
 console.log(n,'overflow',over);
 assert.equal(over,0);if(process.env.SCREEN_DIR)await p.screenshot({path:path.join(process.env.SCREEN_DIR,n+'.png'),fullPage:true});
}
const a=await open(1366,820,true);
await snap(a,'desktop');
assert.equal(await a.locator('.flags .crest').count(),10);
assert(await a.locator('.flags .crest').evaluateAll(nodes=>nodes.every(n=>n.complete&&n.naturalWidth>0)));
await a.click('#vc');await snap(a,'voice');
await a.selectOption('#pace','0.9');await a.selectOption('#calls','highlights');
await a.click('#previewVoice');
assert.deepEqual(await a.evaluate(()=>window.calls.at(-1).slice(1)),['Natural India',0.9]);
await a.selectOption('#speaker','system');await a.click('#previewVoice');
assert.equal(await a.evaluate(()=>window.calls.at(-1)[1]),'System');
await a.click('#audioClose');await a.click('#vc');
assert.equal(await a.inputValue('#pace'),'0.9');assert.equal(await a.inputValue('#calls'),'highlights');
await a.click('#audioClose');
await a.click('#help');await a.keyboard.press('Escape');await a.fill('#nm','Siva');await a.click('#so');await a.click('[data-t=CSK]');await snap(a,'lobby');assert.equal(await a.locator('.team .crest').count(),10);await a.click('#go');await a.waitForTimeout(2500);await snap(a,'arena');assert(await a.evaluate(()=>window.calls.some(([t])=>t.includes('crore')&&!t.startsWith('Two crore with'))));
await a.click('#pz');await a.click('#sim');await a.click('#sim');await a.waitForSelector('.results');await a.waitForTimeout(3300);assert(await a.isVisible('.results'));await a.close();
const b=await open(390,844);await snap(b,'phone');await b.fill('#nm','Host');await b.click('#cr');await b.waitForSelector('#copy');
const code=(await b.innerText('#copy')).trim();console.log('created',code);
await b.click('[data-t=CSK]');
async function join(name,watch){
 const p=await open(400,800);await p.fill('#nm',name);await p.click('#join');await p.fill('#cd',code);await p.click(watch?'#wt':'#cr');await p.waitForSelector('.room',{timeout:12500});return p;
}
const c=await join('Guest'),d=await join('Fan',true);
await c.click('[data-t=MI]');await b.click('#go');await c.waitForSelector('#bb:enabled');await c.click('#bb');await b.waitForSelector('#hb .chip');
assert.equal(await b.innerText('#hb'),'MI');await b.click('#bb');await b.click('#pz');await d.waitForFunction(()=>document.querySelector('#result')?.textContent==='Paused');await snap(d,'fan');await d.fill('#wi','Love it');await d.click('#ws');await d.waitForSelector('.wm');
// Fake microphone only. Check the one-way audio path and tear down both receivers.
await b.click('#vc');await b.click('#hostMic');
await b.waitForFunction(()=>document.querySelector('#hostMic')?.textContent.includes('Stop live'));
await b.click('#audioClose');
for(const guest of [c,d]){
 await guest.waitForFunction(()=>document.querySelector('#hostSound').srcObject?.getAudioTracks()[0]?.readyState==='live');
 assert(await guest.evaluate(()=>document.querySelector('#hostSound').muted));
 await guest.click('#audioFlag');
 await guest.waitForFunction(()=>document.querySelector('#audioFlag').textContent==='Host live');
}
await snap(b,'liveMic');
await b.click('#audioFlag');
for(const guest of [c,d]){
 await guest.waitForFunction(()=>!document.querySelector('#hostSound').srcObject);
 await guest.click('#snd');
}
console.log('One-way host audio reached bidder and gallery. Stop and mute passed.');
await b.click('#pz');await snap(c,'mobilebid');await c.click('#tms');await c.click('#cls');
await c.reload();await c.click('#join');await c.fill('#cd',code);await c.click('#cr');await c.waitForSelector('#mp .chip');assert.equal(await c.innerText('#mp .chip'),'MI');
await b.waitForFunction(()=>document.querySelector('#result')?.textContent==='Sold to CSK',null,{timeout:15000});await snap(b,'sold');console.log('reconnected, sale verified');assert.deepEqual(errors,[]);
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});