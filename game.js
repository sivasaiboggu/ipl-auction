/* IPL Mini Auction 3D — live rooms (PeerJS, host-authoritative) + three.js hall */
(function(){
'use strict';
const $=(s,r=document)=>r.querySelector(s);
const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e;};
const rnd=(a,b)=>a+Math.random()*(b-a);
const fmt=v=>{v=Math.round(v*100)/100;return v<1?'₹'+Math.round(v*100)+' L':'₹'+v.toFixed(2)+' Cr';};
const inc=v=>v<1?0.05:v<2?0.1:v<5?0.2:0.25;
const r2=v=>Math.round(v*100)/100;

/* ---------- DATA ---------- */
const TEAMS=[
 {c:'CSK',n:'Chennai Super Kings',col:'#F9CD05',fg:'#0b2a5b'},
 {c:'MI',n:'Mumbai Indians',col:'#045093',fg:'#fff'},
 {c:'RCB',n:'Royal Challengers Bengaluru',col:'#D11D26',fg:'#fff'},
 {c:'KKR',n:'Kolkata Knight Riders',col:'#3A225D',fg:'#F2C94C'},
 {c:'SRH',n:'Sunrisers Hyderabad',col:'#F26522',fg:'#111'},
 {c:'DC',n:'Delhi Capitals',col:'#17479E',fg:'#fff'},
 {c:'PBKS',n:'Punjab Kings',col:'#DD1F2D',fg:'#fff'},
 {c:'RR',n:'Rajasthan Royals',col:'#EA1A85',fg:'#fff'},
 {c:'GT',n:'Gujarat Titans',col:'#1B2133',fg:'#C9A64B'},
 {c:'LSG',n:'Lucknow Super Giants',col:'#00A3E0',fg:'#0a1a3a'}];
const TM=Object.fromEntries(TEAMS.map(t=>[t.c,t]));
const SETS=['Marquee','Batters','All-rounders','Wicketkeepers','Fast bowlers','Spinners'];
const RAW=`0|Cameron Green|AR|AUS|1|2|9
0|Liam Livingstone|AR|ENG|1|2|8
0|Venkatesh Iyer|AR|IND|0|2|8
0|Ravi Bishnoi|Spin|IND|0|2|8
0|Matheesha Pathirana|Pace|SL|1|2|8
0|Josh Inglis|WK|AUS|1|2|8
1|David Miller|Bat|SA|1|1.5|8
1|Prithvi Shaw|Bat|IND|0|0.75|6
1|Sarfaraz Khan|Bat|IND|0|0.75|7
1|Devon Conway|Bat|NZ|1|2|8
1|Rachin Ravindra|Bat|NZ|1|2|8
1|Jake Fraser-McGurk|Bat|AUS|1|2|7
1|Faf du Plessis|Bat|SA|1|2|7
1|Aman Rao|Bat|IND|0|0.3|5
2|Wanindu Hasaranga|AR|SL|1|2|8
2|Glenn Maxwell|AR|AUS|1|2|7
2|Deepak Hooda|AR|IND|0|0.75|6
2|Shahbaz Ahmed|AR|IND|0|0.75|6
2|Azmatullah Omarzai|AR|AFG|1|1.5|7
2|Michael Bracewell|AR|NZ|1|1.5|7
2|Prashant Veer|AR|IND|0|0.3|5
3|Quinton de Kock|WK|SA|1|1|8
3|Jonny Bairstow|WK|ENG|1|1|7
3|KS Bharat|WK|IND|0|0.75|5
3|Jamie Smith|WK|ENG|1|2|7
3|Kartik Sharma|WK|IND|0|0.3|5
4|Anrich Nortje|Pace|SA|1|2|8
4|Mustafizur Rahman|Pace|BAN|1|2|7
4|Akash Deep|Pace|IND|0|1|7
4|Umesh Yadav|Pace|IND|0|1|6
4|Gerald Coetzee|Pace|SA|1|1.5|7
4|Spencer Johnson|Pace|AUS|1|1.5|7
4|Jacob Duffy|Pace|NZ|1|2|7
4|Kartik Tyagi|Pace|IND|0|0.3|5
5|Rahul Chahar|Spin|IND|0|1|7
5|Adil Rashid|Spin|ENG|1|2|8
5|Maheesh Theekshana|Spin|SL|1|2|7
5|Mujeeb Ur Rahman|Spin|AFG|1|2|7
5|Akeal Hosein|Spin|WI|1|2|7
5|Karn Sharma|Spin|IND|0|0.5|5`;
const POOL=RAW.split('\n').map((l,i)=>{const p=l.split('|');return{id:i,set:+p[0],name:p[1],role:p[2],cty:p[3],os:p[4]==='1',base:+p[5],rt:+p[6]};});
const ROLEN={Bat:'Batter',AR:'All-rounder',WK:'Wicketkeeper',Pace:'Fast bowler',Spin:'Spinner'};
const PHOTOS=new Set(['adilrashid', 'akashdeep', 'camerongreen', 'davidmiller', 'fafduplessis', 'geraldcoetzee', 'glennmaxwell', 'jacobduffy', 'jakefrasermcgurk', 'jamiesmith', 'jonnybairstow', 'joshinglis', 'karnsharma', 'maheeshtheekshana', 'mujeeburrahman', 'mustafizurrahman', 'prithvishaw', 'quintondekock', 'rachinravindra', 'umeshyadav', 'venkateshiyer', 'waninduhasaranga']);
const pkey=n=>n.toLowerCase().replace(/[^a-z]/g,'');
const photo=p=>PHOTOS.has(pkey(p.name))?'img/'+pkey(p.name)+'.jpg':null;
const inits=n=>n.split(' ').map(w=>w[0]).slice(0,2).join('');
const IMGC={};function loadImg(p,cb){const u=photo(p);if(!u)return cb(null);if(IMGC[u])return IMGC[u].complete?cb(IMGC[u].naturalWidth?IMGC[u]:null):IMGC[u].addEventListener('load',()=>cb(IMGC[u]));const i=new Image();IMGC[u]=i;i.onload=()=>cb(i);i.onerror=()=>cb(null);i.src=u;}
function avatar(p,cls){const u=photo(p);return u?`<div class="av ${cls||''}"><span>${inits(p.name)}</span><img src="${u}" alt="" onerror="this.remove()"></div>`:`<div class="av mono ${cls||''}"><span>${inits(p.name)}</span></div>`;}
const CFG0={purse:50,squad:8,os:3,timer:12,ai:false};
const CF=()=>(G&&G.cfg)||CFG0;

const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
document.body.innerHTML='<canvas id="gl"></canvas><div id="ui"></div><div class="flash" id="flash"></div><div class="toast" id="toast"></div><div id="status" role="status" hidden></div><div id="notice" role="status" hidden></div><dialog class="sheet" id="sheet"></dialog>';
const UI=$('#ui');

/* ---------- AUDIO ---------- */
let AC=null,soundOn=true;
function ac(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)();}catch(e){}}if(AC&&AC.state==='suspended')AC.resume();return AC;}
function tone(f,d,type='sine',v=.15,slide){const a=ac();if(!a||!soundOn)return;const o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,a.currentTime);if(slide)o.frequency.exponentialRampToValueAtTime(slide,a.currentTime+d);g.gain.setValueAtTime(v,a.currentTime);g.gain.exponentialRampToValueAtTime(.0001,a.currentTime+d);o.connect(g).connect(a.destination);o.start();o.stop(a.currentTime+d);}
function noise(d,v=.3,lp=800){const a=ac();if(!a||!soundOn)return;const b=a.createBuffer(1,a.sampleRate*d,a.sampleRate),c=b.getChannelData(0);for(let i=0;i<c.length;i++)c[i]=(Math.random()*2-1)*(1-i/c.length);const s=a.createBufferSource();s.buffer=b;const f=a.createBiquadFilter();f.type='lowpass';f.frequency.value=lp;const g=a.createGain();g.gain.value=v;s.connect(f).connect(g).connect(a.destination);s.start();}
const SND={bid(){tone(880,.09,'triangle',.12);tone(1320,.12,'sine',.06);},tick(){tone(1000,.05,'square',.04);},gavel(){tone(120,.35,'sine',.5,40);noise(.25,.5,600);setTimeout(()=>noise(1.6,.18,2500),120);},unsold(){tone(300,.4,'sawtooth',.06,120);},lot(){tone(523,.12,'sine',.08);setTimeout(()=>tone(784,.18,'sine',.08),110);}};

/* ---------- 3D ---------- */
let R,S,CAM,cardMesh,cardTex,cardCv,paddles={},gavel,parts,shake=0,clock;
function init3D(){
 if(!window.THREE||reduceMotion.matches)return;
 const cv=$('#gl');
 R=new THREE.WebGLRenderer({canvas:cv,antialias:true});
 const stage=$('#stage');stage.append(cv);
 R.setPixelRatio(Math.min(devicePixelRatio,1.6));R.setSize(stage.clientWidth,stage.clientHeight,false);
 R.outputEncoding=THREE.sRGBEncoding;
 S=new THREE.Scene();S.fog=new THREE.Fog(0x05070d,14,40);S.background=new THREE.Color(0x05070d);
 CAM=new THREE.PerspectiveCamera(43,stage.clientWidth/stage.clientHeight,.1,100);
 S.add(new THREE.AmbientLight(0x6070a0,.55));
 const spot=new THREE.SpotLight(0xffe2a8,2.2,40,.5,.5);spot.position.set(0,12,6);spot.target.position.set(0,1.5,0);S.add(spot,spot.target);
 const rim=new THREE.PointLight(0x3a6cff,1.2,30);rim.position.set(-8,6,-6);S.add(rim);
 const rim2=new THREE.PointLight(0xff3a6c,.8,30);rim2.position.set(8,5,-6);S.add(rim2);
 // floor with grid glow
 const fl=new THREE.Mesh(new THREE.CircleGeometry(30,64),new THREE.MeshStandardMaterial({color:0x0a0d16,roughness:.35,metalness:.6}));fl.rotation.x=-Math.PI/2;S.add(fl);
 const gr=new THREE.GridHelper(60,60,0x1d2540,0x111628);gr.position.y=.01;S.add(gr);
 // stage
 const st=new THREE.Mesh(new THREE.CylinderGeometry(4.2,4.6,.5,48),new THREE.MeshStandardMaterial({color:0x121726,metalness:.7,roughness:.3}));st.position.set(0,.25,-1);S.add(st);
 const ringM=new THREE.Mesh(new THREE.TorusGeometry(4.45,.04,8,96),new THREE.MeshBasicMaterial({color:0xd4fb37}));ringM.rotation.x=Math.PI/2;ringM.position.set(0,.5,-1);S.add(ringM);
 // backdrop LED wall
 const wc=document.createElement('canvas');wc.width=1024;wc.height=256;const wx=wc.getContext('2d');
 const g=wx.createLinearGradient(0,0,1024,0);g.addColorStop(0,'#0c0c0f');g.addColorStop(.5,'#17171c');g.addColorStop(1,'#0c0c0f');wx.fillStyle=g;wx.fillRect(0,0,1024,256);
 wx.font='800 84px Inter,Arial';wx.textAlign='center';wx.fillStyle='#F4F4F5';wx.fillText('MINI AUCTION',512,148);wx.font='600 24px Inter,Arial';wx.fillStyle='#d4fb37';wx.fillText('IPL EDITION',512,200);
 for(let i=0;i<1024;i+=6){wx.fillStyle='rgba(0,0,0,.12)';wx.fillRect(i,0,2,256);}
 const wall=new THREE.Mesh(new THREE.PlaneGeometry(16,4),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(wc)}));wall.position.set(0,7,-8);S.add(wall);
 // podium
 const pod=new THREE.Mesh(new THREE.BoxGeometry(1.4,1.3,.8),new THREE.MeshStandardMaterial({color:0x1b2133,metalness:.5,roughness:.35}));pod.position.set(2.6,1.15,-1.2);S.add(pod);
 const podT=new THREE.Mesh(new THREE.BoxGeometry(1.5,.08,.9),new THREE.MeshStandardMaterial({color:0xd4fb37,metalness:.9,roughness:.25}));podT.position.set(2.6,1.84,-1.2);S.add(podT);
 // gavel
 gavel=new THREE.Group();
 const hd=new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,.5,20),new THREE.MeshStandardMaterial({color:0x6b3b1d,roughness:.5}));hd.rotation.z=Math.PI/2;hd.position.set(0,.0,0);
 const hn=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,.7,10),new THREE.MeshStandardMaterial({color:0x8a5530}));hn.position.set(0,0,.35);hn.rotation.x=Math.PI/2;
 gavel.add(hd,hn);gavel.position.set(2.6,2.25,-1.25);gavel.rotation.x=-.9;S.add(gavel);
 // card
 cardCv=document.createElement('canvas');cardCv.width=512;cardCv.height=720;cardTex=new THREE.CanvasTexture(cardCv);cardTex.encoding=THREE.sRGBEncoding;
 const cm=new THREE.MeshStandardMaterial({map:cardTex,metalness:.25,roughness:.4,emissive:0x222222,emissiveMap:cardTex});
 const back=new THREE.MeshStandardMaterial({color:0x1b2133,metalness:.8,roughness:.3});
 cardMesh=new THREE.Mesh(new THREE.BoxGeometry(2.8,3.94,.06),[back,back,back,back,cm,back]);cardMesh.position.set(0,2.7,-1);S.add(cardMesh);
 drawCard(null);
 // paddles arc
 TEAMS.forEach((t,i)=>{const a=Math.PI*(.12+.76*i/9);const x=-Math.cos(a)*6.4,z=Math.sin(a)*2.2+2.2;
  const grp=new THREE.Group();
  const stick=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,.9,8),new THREE.MeshStandardMaterial({color:0x777777}));stick.position.y=.45;
  const pc=document.createElement('canvas');pc.width=128;pc.height=128;const px=pc.getContext('2d');px.fillStyle=t.col;px.beginPath();px.arc(64,64,62,0,7);px.fill();px.fillStyle=t.fg;px.font='900 '+(t.c.length>3?34:42)+'px Inter,Arial';px.textAlign='center';px.textBaseline='middle';px.fillText(t.c,64,66);
  const pm=new THREE.MeshStandardMaterial({map:new THREE.CanvasTexture(pc),emissive:new THREE.Color(t.col),emissiveIntensity:.08,side:THREE.DoubleSide});
  const head=new THREE.Mesh(new THREE.CircleGeometry(.38,32),pm);head.position.y=1.15;
  grp.add(stick,head);grp.position.set(x,0,z);grp.lookAt(0,0,11);grp.userData={up:0,m:pm,base:0};S.add(grp);paddles[t.c]=grp;});
 // particles
 const N=420,geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(N*3),3));
 parts={pts:new THREE.Points(geo,new THREE.PointsMaterial({color:0xffd36b,size:.09,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false})),v:new Float32Array(N*3),life:0,N};S.add(parts.pts);
 clock=new THREE.Clock();
 new ResizeObserver(()=>{
  if(!stage.clientHeight)return;
  R.setSize(stage.clientWidth,stage.clientHeight,false);
  CAM.aspect=stage.clientWidth/stage.clientHeight;CAM.updateProjectionMatrix();
 }).observe(stage);
 stage.classList.add('scene');
 loop();
}
let cardSpin=0,cardTarget=0,gavelT=0;
function drawCard(p,sold){
 if(!cardTex)return;const turn=++drawCard.version;const x=cardCv.getContext('2d'),W=512,H=720;
 const paint=img=>{
 x.fillStyle='#111114';x.fillRect(0,0,W,H);
 if(!p){x.fillStyle='#d4fb37';x.textAlign='center';x.font='800 72px Inter,Arial';x.fillText('IPL',W/2,330);x.fillStyle='#fff';x.font='700 32px Inter,Arial';x.fillText('MINI AUCTION',W/2,380);cardTex.needsUpdate=true;return;}
 if(img){const ih=520,iw=ih*img.width/img.height;x.drawImage(img,(W-iw)/2,0,iw,ih);}
 else{const g=x.createLinearGradient(0,0,0,520);g.addColorStop(0,'#2a2a31');g.addColorStop(1,'#16161a');x.fillStyle=g;x.fillRect(0,0,W,520);x.fillStyle='rgba(255,255,255,.9)';x.textAlign='center';x.font='800 170px Inter,Arial';x.fillText(inits(p.name),W/2,330);}
 const f=x.createLinearGradient(0,300,0,560);f.addColorStop(0,'rgba(17,17,20,0)');f.addColorStop(1,'#111114');x.fillStyle=f;x.fillRect(0,300,W,260);
 x.textAlign='left';x.fillStyle='#d4fb37';x.font='700 22px Inter,Arial';x.fillText(SETS[p.set].toUpperCase(),36,48);
 x.fillStyle='#fff';let fs=54;x.font=`800 ${fs}px Inter,Arial`;while(x.measureText(p.name).width>W-72&&fs>30){fs-=2;x.font=`800 ${fs}px Inter,Arial`;}x.fillText(p.name,36,560);
 x.fillStyle='#a1a1aa';x.font='600 26px Inter,Arial';x.fillText(ROLEN[p.role]+' · '+(CTY[p.cty]||p.cty),36,602);
 x.fillStyle='rgba(255,255,255,.12)';x.fillRect(36,632,W-72,2);
 x.fillStyle='#a1a1aa';x.font='600 22px Inter,Arial';x.fillText(sold?'SOLD FOR':'BASE PRICE',36,680);
 x.textAlign='right';x.fillStyle=sold?'#d4fb37':'#fff';x.font='800 36px Inter,Arial';x.fillText(fmt(sold||p.base),W-36,684);
 x.strokeStyle='rgba(255,255,255,.14)';x.lineWidth=4;x.strokeRect(2,2,W-4,H-4);
 cardTex.needsUpdate=true;};
 paint(null);if(p)loadImg(p,img=>{if(img&&turn===drawCard.version)paint(img);});
}
drawCard.version=0;
function burst(col){if(!parts)return;const p=parts.pts.geometry.attributes.position.array;for(let i=0;i<parts.N;i++){p[i*3]=0;p[i*3+1]=2.7;p[i*3+2]=-.9;const a=Math.random()*6.28,b=Math.random()*3.14,s=rnd(.04,.16);parts.v[i*3]=Math.cos(a)*Math.sin(b)*s;parts.v[i*3+1]=Math.cos(b)*s+.05;parts.v[i*3+2]=Math.sin(a)*Math.sin(b)*s;}parts.pts.material.color.set(col||0xffd36b);parts.life=1;}
function loop(){
 if(G?.phase!=='auction')return;
 requestAnimationFrame(loop);
 if(document.hidden||reduceMotion.matches||!$('#stage')?.clientHeight)return;const t=clock.getElapsedTime();
 const cx=Math.sin(t*.15)*.8,cy=4.2+Math.sin(t*.21)*.25;
 const por=CAM.aspect<.84;CAM.position.set(cx*(por?.6:1)+(Math.random()-.5)*shake,(por?3.2:cy)+(Math.random()-.5)*shake,por?11.5:9.5);CAM.lookAt(0,2.6,-1);shake*=.9;
 cardSpin+=(cardTarget-cardSpin)*.08;cardMesh.rotation.y=cardSpin+Math.sin(t*.8)*.12;cardMesh.position.y=2.7+Math.sin(t*1.3)*.06;
 if(gavelT>0){gavelT-=.04;gavel.rotation.x=-.9+Math.sin(Math.min(1,(1-gavelT)*2.2)*Math.PI)*1.0;}
 for(const c in paddles){const p=paddles[c];p.userData.up+=(p.userData.base-p.userData.up)*.15;p.position.y=p.userData.up;p.userData.m.emissiveIntensity=.08+p.userData.up*1.2;p.userData.base*=.96;}
 if(parts.life>0){parts.life-=.012;const p=parts.pts.geometry.attributes.position.array;for(let i=0;i<parts.N*3;i++){p[i]+=parts.v[i];if(i%3===1)parts.v[i]-=.002;}parts.pts.geometry.attributes.position.needsUpdate=true;parts.pts.material.opacity=Math.max(0,parts.life);}
 R.render(S,CAM);
}


/* Room transport. Only the host commits state. Seat keys never enter a snapshot. */
let amWatcher=false,wchat=[],peer=null,conns=[],isHost=false,myId='host',myName='',roomCode='',hostConn=null,timeOff=0;
let G=null,lastEv=-1,attempt=0,timeout,retries=0,heartbeat,connected=false,lastSeen=0,latency=0;
const PFX='mini-ipl-v2-', alphabet='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const seats=new Map();
const randomKey=()=>Array.from(crypto.getRandomValues(new Uint8Array(20)),x=>x.toString(16).padStart(2,'0')).join('');
let resumeKey;
function newState(){return{phase:'lobby',humans:[],teams:Object.fromEntries(TEAMS.map(t=>[t.c,{purse:0,squad:[],os:0,owner:null}])),queue:[],lotIdx:-1,lot:null,bid:0,hi:null,deadline:0,ev:{id:0},log:[],sold:[],code:'',solo:false,watch:[],cfg:Object.assign({},CFG0),nb:0,paused:0};}
function genCode(){return Array.from(crypto.getRandomValues(new Uint8Array(5)),b=>alphabet[b%alphabet.length]).join('');}
function now(){return Date.now()+timeOff;}
function status(message='',retry=false){
 const banner=$('#status');
 banner.hidden=!message;
 banner.textContent=message;
 if(retry){
  const btn=el('button','outline','Retry');
  btn.onclick=()=>{retries=0;clientJoin(roomCode,amWatcher);};
  banner.append(btn);
  const home=el('button','outline','Home');
  home.onclick=()=>location.assign(location.pathname);
  banner.append(home);
 }
}
function notify(message){
 const node=$('#notice');
 node.textContent=message;
 node.hidden=false;
 clearTimeout(node.timer);
 node.timer=setTimeout(()=>node.hidden=true,2600);
}
function deliver(c,m){
 if(!c?.open)return false;
 try{c.send(m);return true;}catch{return false;}
}
function broadcast(){
 if(!isHost)return;
 const {val,...snapshot}=G;
 const msg={t:'state',s:snapshot,now:now()};
 for(const c of conns)deliver(c,msg);
 render();
}
function stopConnection(){
 attempt++;
 clearTimeout(timeout);
 clearInterval(heartbeat);
 connected=false;
 const old=peer;
 peer=hostConn=null;
 old?.destroy();
}
function failed(msg){
 stopConnection();
 if(!$('#nm'))return status(msg,true);
 isHost=false;
 G=null;
 busy(false);
 err(msg);
}
function hostCreate(solo,tries=0){
 stopConnection();
 isHost=true;G=newState();G.solo=solo;myId='host';amWatcher=false;
 G.humans=[{id:myId,name:myName,team:null}];
 if(solo){G.cfg.ai=true;G.code='SOLO';showLobby();return;}
 if(!window.Peer)return failed('Live rooms need internet. Try solo practice.');
 roomCode=genCode();
 const seq=attempt;
 const server=peer=new Peer(PFX+roomCode);
 timeout=setTimeout(()=>failed('Room creation timed out. Check your network or practice solo.'),12000);
 server.on('open',()=>{
  if(seq!==attempt)return;
  clearTimeout(timeout);status();
  if(!G.code){G.code=roomCode;showLobby();}
 });
 server.on('disconnected',()=>{
  if(seq!==attempt||!G.code||G.phase==='done')return;
  status('Restoring the invite connection…');
  timeout=setTimeout(()=>{if(seq===attempt&&!server.destroyed&&server.disconnected)server.reconnect();},1800);
 });
 server.on('error',e=>{
  if(seq!==attempt||e.type==='peer-unavailable')return;
  if(!G.code){
   if(e.type==='unavailable-id'&&tries<3)return hostCreate(false,tries+1);
   failed('Cannot start a room. Check your connection or try solo practice.');
  }else if(server.disconnected)status('Room discovery offline. Existing players can keep bidding.');
 });
 server.on('connection',c=>{
  if(seq!==attempt)return;
  const timer=setTimeout(()=>{if(!c.seat)c.close();},12000);
  c.on('data',d=>{if(seq===attempt&&c.open)onHostMsg(c,d);});
  const cleanup=()=>{
   clearTimeout(timer);
   if(seq!==attempt||!conns.includes(c))return;
   conns=conns.filter(other=>other!==c);
   if(c.viewer)G.watch=G.watch.filter(w=>w.id!==c.seat);
   else if(G.phase==='lobby'){
    G.humans=G.humans.filter(h=>h.id!==c.seat);
    seats.delete(c.seat);
   }else{
    const h=G.humans.find(h=>h.id===c.seat);
    if(h){h.left=true;notify(h.name+' disconnected');}
   }
   broadcast();
  };
  c.on('close',cleanup);c.on('error',cleanup);
 });
 heartbeat=setInterval(()=>{
  for(const c of conns)if(now()-c.seen>35000)c.close();
 },5000);
}
function admit(c,d){
 const reject=why=>deliver(c,{t:'nojoin',why});
 if(c.seat||typeof d.name!=='string')return;
 const name=d.name.trim().slice(0,16)||'Player';
 const key=String(d.key||'');
 if(!/^[a-f0-9]{40}$/.test(key))return reject('Refresh the page to join.');
 const old=G.humans.find(h=>seats.get(h.id)===key);
 c.viewer=!!d.watch;
 if(c.viewer){
  if(G.watch.length>=60)return reject('Gallery full. Try again later.');
  c.seat=randomKey();
  G.watch.push({id:c.seat,name});
 }else if(old){
  c.seat=old.id;
  const previous=conns.find(x=>x.seat===old.id);
  conns=conns.filter(x=>x!==previous);
  previous?.close();
  old.left=false;
  notify(old.name+' reconnected');
 }else{
  if(G.phase!=='lobby')return reject('Bidding has started. Rejoin in the original tab or choose Watch.');
  if(G.humans.length>=10)return reject('All 10 seats are taken. Choose Watch to follow along.');
  c.seat=randomKey();
  seats.set(c.seat,key);
  G.humans.push({id:c.seat,name,team:null});
 }
 c.seen=now();
 conns.push(c);
 deliver(c,{t:'welcome',id:c.seat});
 broadcast();
}
function onHostMsg(c,d){
 if(!d||typeof d!=='object')return;
 if(!c.seat){if(d.t==='join')admit(c,d);return;}
 if(!conns.includes(c))return;
 c.seen=now();
 if(d.t==='ping')return deliver(c,{t:'pong',sent:d.sent,now:now()});
 if(c.viewer){
  if(!['wchat','wreact'].includes(d.t)||now()-c.lastPost<600)return;
  const who=G.watch.find(w=>w.id===c.seat);
  if(!who)return;
  let m;
  if(d.t==='wchat'&&typeof d.m==='string'&&d.m.trim())m={t:d.t,n:who.name,m:d.m.trim().slice(0,120)};
  else if(d.t==='wreact'&&REACTS.includes(d.e))m={t:d.t,e:d.e};
  if(m){c.lastPost=now();conns.filter(x=>x.viewer).forEach(x=>deliver(x,m));}
  return;
 }
 if(d.t==='pick'&&!pickTeam(c.seat,d.team))deliver(c,{t:'error',msg:'Team unavailable. Pick another.'});
 if(d.t==='bid'&&!placeBid(c.seat,d))deliver(c,{t:'error',msg:'Bid closed or price changed. Check the current bid.'});
 if(d.t==='react')relayReact(d.e,c.seat);
}
function clientJoin(code,watch){
 stopConnection();
 isHost=false;amWatcher=!!watch;roomCode=code;
 if(!window.Peer)return failed('Live rooms need internet.');
 const storageKey='mini-seat:'+code;
 try{resumeKey=sessionStorage.getItem(storageKey)||randomKey();sessionStorage.setItem(storageKey,resumeKey);}
 catch{resumeKey=resumeKey||randomKey();}
 const seq=attempt;
 const client=peer=new Peer();
 function lost(){
  if(seq!==attempt||G?.phase==='done')return;
  if(!G)return failed('Could not reach room '+code+'. Check the code and your connection.');
  stopConnection();
  render();
  if(++retries>4)return status('Lost the host. The room may have closed.',true);
  status('Reconnecting to '+code+' · '+retries+'/4');
  timeout=setTimeout(()=>clientJoin(code,watch),retries*900);
 }
 timeout=setTimeout(lost,10000);
 client.on('error',()=>{if(!connected)lost();});
 client.on('open',()=>{
  if(seq!==attempt||hostConn)return;
  const c=hostConn=client.connect(PFX+code,{reliable:true});
  c.on('open',()=>deliver(c,{t:'join',name:myName,watch:amWatcher,key:resumeKey}));
  c.on('close',lost);c.on('error',lost);
  c.on('data',d=>{
   if(seq!==attempt||!d)return;
   lastSeen=Date.now();
   if(d.t==='nojoin')return failed(d.why);
   if(d.t==='welcome'){
    myId=d.id;
    const ping=()=>{if(document.hidden){deliver(c,{t:'ping',sent:Date.now()});return;}if(Date.now()-lastSeen>14500||!deliver(c,{t:'ping',sent:Date.now()}))lost();};
    ping();heartbeat=setInterval(ping,4500);return;
   }
   if(d.t==='pong'){
    const half=(Date.now()-d.sent)/2;
    if(half>=0&&half<1500){latency=half;timeOff=d.now+half-Date.now();}
    return;
   }
   if(d.t==='error'){notify(d.msg);return;}
   if(d.t==='state'){
    clearTimeout(timeout);retries=0;connected=true;status();
    timeOff=d.now+latency-Date.now();
    G=d.s;render();return;
   }
   if((d.t==='react'||d.t==='wreact')&&REACTS.includes(d.e))showReact(d.e,d.team);
   if(d.t==='wchat'&&amWatcher){wchat.push(d);wchat=wchat.slice(-30);drawChat();}
  });
 });
}
function send(m){
 if(isHost){
  if(m.t==='pick')pickTeam(myId,m.team);
  if(m.t==='bid')placeBid(myId,m);
  if(m.t==='react')relayReact(m.e,myId);
 }else if(!connected||!deliver(hostConn,m))notify('Waiting for the host…');
}
const REACTS=['🔥','😱','😂','👏','💸','🤯'];
const lastReact=Object.create(null);
function relayReact(e,id){if(!REACTS.includes(e))return;const t=Date.now();if(lastReact[id]&&t-lastReact[id]<500)return;lastReact[id]=t;const team=Object.keys(G.teams).find(k=>G.teams[k].owner===id)||'';const m={t:'react',e,team};conns.forEach(c=>{try{c.open&&c.send(m);}catch(x){}});showReact(e,team);}
function togglePause(){
 if(!isHost||G.phase!=='auction'||!G.lot)return;
 if(G.paused){
  G.deadline=now()+G.paused;G.paused=0;
  scheduleAI();
 }else{
  if(now()<G.opens||now()>=G.deadline)return;
  G.paused=G.deadline-now();clearTimeout(aiT);
 }
 ev('pause',{on:!!G.paused});broadcast();
}
function pickTeam(id,team){
 if(G.phase!=='lobby'||typeof team!=='string'||!Object.hasOwn(TM,team))return false;
 if(G.humans.some(h=>h.team===team&&h.id!==id))return false;
 const player=G.humans.find(h=>h.id===id);
 if(!player)return false;
 player.team=team;broadcast();return true;
}


/* ---------- AUCTION ENGINE (host) ---------- */
let tickT,aiT,advanceT;
function startAuction(){
 if(!isHost||G.phase!=='lobby'||!G.humans.every(h=>h.team)||(!G.cfg.ai&&G.humans.length<2))return;
 G.phase='auction';
 TEAMS.forEach(t=>{const tm=G.teams[t.c];tm.purse=G.cfg.purse;tm.squad=[];tm.os=0;tm.owner=null;tm.need=pickNeeds();tm.off=!G.cfg.ai;});
 G.humans.forEach(h=>{if(h.team){G.teams[h.team].owner=h.id;G.teams[h.team].off=false;}});
 const q=[];for(let s=0;s<6;s++){const ps=POOL.filter(p=>p.set===s).map(p=>p.id);for(let i=ps.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[ps[i],ps[j]]=[ps[j],ps[i]];}q.push(...ps);}
 G.queue=q;G.lotIdx=-1;G.sold=[];G.log=[];nextLot();
 clearInterval(tickT);tickT=setInterval(hostTick,250);
}
function pickNeeds(){const r=['Bat','AR','WK','Pace','Spin'];return r.filter(()=>Math.random()<.55);}
function ev(kind,extra){G.ev=Object.assign({id:G.ev.id+1,kind,at:now()},extra||{});}
function nextLot(){
 if(G.phase!=='auction')return;
 G.lotIdx++;
 if(G.lotIdx>=G.queue.length||TEAMS.every(t=>G.teams[t.c].off||G.teams[t.c].squad.length>=CF().squad)){endAuction();return;}
 const p=POOL[G.queue[G.lotIdx]];G.lot=p;G.bid=0;G.hi=null;G.nb=0;G.war=[];G.log=[];G.opens=now()+2200;G.deadline=G.opens+CF().timer*1000;
 const prev=G.lotIdx>0?POOL[G.queue[G.lotIdx-1]].set:-1;G.say=(p.set!==prev?'Set '+(p.set+1)+': '+SETS[p.set]+' · ':'')+'Lot '+(G.lotIdx+1)+' — '+p.name;
 // AI valuations
 G.val={};TEAMS.forEach(t=>{G.val[t.c]=aiValue(t.c,p);});
 ev('lot');broadcast();scheduleAI();
}
function canBuy(team,p,amt){const tm=G.teams[team];if(tm.off||G.paused)return false;if(tm.squad.length>=CF().squad)return false;if(p.os&&tm.os>=CF().os)return false;return amt<=tm.purse+1e-9;}
function aiValue(team,p){const tm=G.teams[team];if(tm.squad.length>=CF().squad||(p.os&&tm.os>=CF().os))return 0;
 let v=p.base*(1+(p.rt-5)*0.55);if(p.set===0)v*=1.6;
 const need=(tm.need||[]).includes(p.role)&&!tm.squad.some(s=>POOL[s.p].role===p.role);v*=need?1.45:.85;
 v*=rnd(.6,1.5);if(Math.random()<.18)v*=rnd(1.4,2.4);// bidding-war fever
 if(Math.random()<.22)v=0;// not interested
 v*=Math.max(1,(CF().purse/CF().squad)/4.2);const reserve=Math.max(0,(Math.min(CF().squad,5)-tm.squad.length-1))*0.3;return r2(Math.min(v,tm.purse-reserve));}
function nextAmt(){return G.hi?r2(G.bid+inc(G.bid)):G.lot.base;}
function placeBid(id,request){
 if(G.phase!=='auction'||!G.lot)return;
 // Simultaneous clicks must never buy at a different price or on the next lot.
 if(request.lot!==G.lot.id||request.amount!==nextAmt()||request.event!==G.ev.id)return false;
 const team=Object.keys(G.teams).find(k=>G.teams[k].owner===id);if(!team)return;
 return doBid(team);
}
function doBid(team){
 if(G.hi===team)return;const amt=nextAmt();if(!canBuy(team,G.lot,amt))return;
 if(now()<G.opens||now()>=G.deadline)return false;
 const prev=G.hi;G.nb++;if(!G.war.includes(team)){G.war.push(team);}G.war=G.war.slice(-2);if(prev&&!G.war.includes(prev))G.war.unshift(prev);G.bid=amt;G.hi=team;G.deadline=now()+CF().timer*1000;
 G.log.unshift({team,amt});G.log=G.log.slice(0,6);
 ev('bid',{team,amt,prev,nb:G.nb});broadcast();scheduleAI();return true;
}
function scheduleAI(){
 clearTimeout(aiT);if(G.phase!=='auction'||!G.lot)return;
 const amt=nextAmt();
 if(G.paused)return;const cands=TEAMS.map(t=>t.c).filter(c=>!G.teams[c].owner&&!G.teams[c].off&&c!==G.hi&&G.val[c]>=amt-1e-9&&canBuy(c,G.lot,amt));
 if(!cands.length)return;
 // Give every eligible franchise a chance to bid.
 const c=cands[Math.floor(Math.random()*cands.length)];
 const left=G.deadline-now();
 let d=rnd(600,1900);if(Math.random()<.25)d=Math.max(400,left-rnd(900,2200));// late jump at "going twice"
 d=Math.min(d+Math.max(0,G.opens-now()),Math.max(300,left-350));
 aiT=setTimeout(()=>{if(G.phase==='auction'&&G.lot)doBid(c);},d);
}
function hostTick(){
 if(G.phase!=='auction'||!G.lot||G.paused)return;
 if(now()>=G.deadline){
  clearTimeout(aiT);const p=G.lot;
  if(G.hi){const tm=G.teams[G.hi];tm.purse=r2(tm.purse-G.bid);tm.squad.push({p:p.id,amt:G.bid});if(p.os)tm.os++;const rec=!G.sold.some(x=>x.amt>=G.bid);G.sold.push({p:p.id,team:G.hi,amt:G.bid});ev('sold',{team:G.hi,amt:G.bid,p:p.id,nb:G.nb,rec,base:p.base});}
  else ev('unsold',{p:p.id});
  G.lot=null;broadcast();advanceT=setTimeout(nextLot,3200);
 }
}
function endAuction(){clearTimeout(advanceT);G.paused=0;G.phase='done';G.lot=null;clearInterval(tickT);clearTimeout(aiT);ev('done');broadcast();}
function simRest(){ // solo only: fast-forward
 if(!isHost||!G.solo||G.phase!=='auction')return;
 clearTimeout(advanceT);G.paused=0;clearTimeout(aiT);clearInterval(tickT);
 const run=()=>{while(G.phase==='auction'){const p=G.lot;if(!p){if(TEAMS.every(t=>G.teams[t.c].off||G.teams[t.c].squad.length>=CF().squad))break;G.lotIdx++;if(G.lotIdx>=G.queue.length)break;G.lot=POOL[G.queue[G.lotIdx]];G.bid=0;G.hi=null;G.val={};TEAMS.forEach(t=>G.val[t.c]=G.teams[t.c].owner?0:aiValue(t.c,G.lot));}
   let guard=0;while(guard++<200){const amt=nextAmt();const c=TEAMS.map(t=>t.c).filter(c=>c!==G.hi&&G.val[c]>=amt&&canBuy(c,G.lot,amt)&&!G.teams[c].owner);if(!c.length)break;const k=c[Math.floor(Math.random()*c.length)];G.bid=amt;G.hi=k;}
   const L=G.lot;if(G.hi){const tm=G.teams[G.hi];tm.purse=r2(tm.purse-G.bid);tm.squad.push({p:L.id,amt:G.bid});if(L.os)tm.os++;G.sold.push({p:L.id,team:G.hi,amt:G.bid});}
   G.lot=null;if(G.lotIdx+1>=G.queue.length)break;}
  endAuction();};run();
}



/* Views */
const icons={
 arrow:'M4 12h16m-7-7 7 7-7 7',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M9 9a3 3 0 1 1 4.5 2.6Q12 12.5 12 14m0 3h.01',
 person:'M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 users:'M2 20v-2q0-5 6-5t6 5v2M11.5 7a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M16 4q6 3 0 6m1 4q5 0 5 6',
 mic:'M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0ZM5 10a7 7 0 0 0 14 0m-7 7v5',
 sound:'M3 9h4l6-5v16l-6-5H3ZM16 9q3 3 0 6M19 5q6 7 0 14',
 muted:'M3 9h4l6-5v16l-6-5H3ZM17 10l5 5m0-5-5 5',
 eye:'M2 12Q12-3 22 12 12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 play:'M7 4v16l13-8Z',
 share:'M12 16V3M7 8l5-5 5 5M5 12H3v9h18v-9h-2',
 close:'M5 5l14 14M5 19 19 5',
 copy:'M8 8h12v13H8ZM15 5V3H3v12h2',
 hash:'M10 3 6 21M18 3l-4 18M4 9h17M3 15h17'
};
const icon=k=>`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[k]}"/></svg>`;
const brand=`<a class="brand" href="${esc(location.pathname)}" aria-label="IPL Mini Auction home"><svg viewBox="0 0 56 40" aria-hidden="true"><path fill="currentColor" d="M1 11h18l-4 5H7zm0 9h13v4H5zm6 9h9l4 5h-8z"/><circle cx="35" cy="20" r="18" fill="currentColor"/><path d="M20 28Q39 31 42 4M24 34Q44 32 47 7" stroke="#08101b" stroke-width="2" fill="none" stroke-dasharray="4 2"/></svg>IPL <span>MINI AUCTION</span></a>`;
const soundBtn=`<button class="outline" id="snd" aria-label="Sound" title="Sound"></button>`;
const nav=(content='')=>`<header>${brand}<div class="actions">${content}${soundBtn}</div></header>`;
function soundControls(){
 const button=$('#snd');
 function update(){
  button.innerHTML=icon(soundOn?'sound':'muted');
  button.setAttribute('aria-pressed',soundOn);
 }
 update();
 button.onclick=()=>{
  soundOn=!soundOn;update();
  if(!soundOn)window.speechSynthesis?.cancel();else tone(580,.1);
 };
}
function help(){
 const dialog=$('#sheet');
 dialog.innerHTML=`<div class="between"><h2>How to play</h2><button class="outline" aria-label="Close">${icon('close')}</button></div>
 <ol><li><strong>Start a room</strong>Set the purse, squad limits and bid timer. Keep the host tab open throughout the game.</li>
 <li><strong>Invite your friends</strong>Share the five-character code. Pick one team each. The host can fill open teams with computer bidders.</li>
 <li><strong>Raise your paddle</strong>Tap the displayed price to bid. Each accepted bid restarts the clock. The highest bidder wins when time runs out.</li>
 <li><strong>Build your squad</strong>Check Teams for remaining budgets and overseas slots. The auction ends when all teams fill up or the pool runs out.</li></ol>
 <p>Just watching? Choose Join room, then Watch. Fan chat is visible only to spectators.</p>`;
 $('button',dialog).onclick=()=>dialog.close();dialog.showModal();
}
function busy(on,message=''){
 document.querySelectorAll('.entry button,.entry input').forEach(b=>b.disabled=on);
 $('#cancel').disabled=false;$('#cancel').hidden=!on;
 $('#err').textContent=message;
}
function err(message){$('#err').textContent=message;}
function myTeam(){return G?Object.keys(G.teams).find(k=>G.teams[k].owner===myId):null;}
const qRoom=(new URLSearchParams(location.search).get('room')||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,5);
function showHome(){
 const home=el('div','scr home');
 home.innerHTML=`${nav('<button id="help">'+icon('help')+'How to play</button>')}
 <main class="landing">
 <section class="poster">
 <svg class="fallback" viewBox="0 0 320 340" aria-hidden="true"><g transform="rotate(-32 160 170)"><path fill="#1247ad" d="M0 66H290L160 140H-25ZM-30 180H310L140 267H-70Z"/><circle cx="167" cy="164" r="121" fill="var(--lime)"/><path fill="none" stroke="#07121d" stroke-width="6" d="M50 144Q164 200 283 144M50 152Q164 208 283 152"/><path stroke-dasharray="7 5" stroke="#07121d" stroke-width="4" fill="none" d="M54 132Q164 188 280 132M50 165Q164 221 282 165"/></g></svg>
 <img class="art" src="batter.webp" onerror="this.remove()" fetchpriority="high" alt="">
 <div class="pitch">
 <div class="eyebrow"><i></i>IPL franchise game</div>
 <h1 aria-label="Mini Auction"><svg aria-hidden="true" viewBox="0 0 472 218" fill="currentColor" fill-rule="evenodd">
 <g transform="translate(31 1) skewX(-8)">
 <path d="M0 0H36L47 51 58 0H94V98H68V42L55 98H39L26 42V98H0ZM103 0H131V98H103ZM140 0H167L190 49V0H216V98H190L166 48V98H140ZM225 0H253V98H225Z"/>
 <path fill="var(--lime)" transform="translate(0 108)" d="M0 100 19 0H56L74 100H47L45 83H28L26 100ZM31 63H42L37 23ZM78 0H105V74Q105 80 111 80T117 74V0H144V79Q144 101 111 101T78 79ZM218 39H191V25Q191 20 185 20T179 25V75Q179 81 185 81T191 75V59H218V78Q218 101 185 101T152 78V22Q152-1 185-1T218 22ZM222 0H282V22H265V100H239V22H222ZM288 0H315V100H288ZM323 22Q323-1 356-1T389 22V78Q389 101 356 101T323 78ZM350 25V75Q350 81 356 81T362 75V25Q362 20 356 20T350 25ZM397 0H420L441 49V0H465V100H442L421 50V100H397Z"/>
 </g></svg></h1>
 <p>Pick your franchise.<span class="mobileBreak"></span> Outbid your friends.<br>Build your dream squad.</p>
 </div></section>
 <form class="panel entry" novalidate>
 <h2>Enter the auction</h2>
 <div class="switch"><button type="button" id="create">Create room</button><button type="button" id="join">Join room</button></div>
 <label for="nm">Your name</label><div class="input">${icon('person')}<input id="nm" maxlength="16" autocomplete="nickname" placeholder="Enter your name" value="${localName()}"></div>
 <div id="codeField"><label for="cd">Room code</label><div class="input">${icon('hash')}<input id="cd" autocomplete="off" maxlength="5" placeholder="5-character code" value="${qRoom}"></div></div>
 <button class="btn" id="cr"></button>
 <button class="outline" type="button" id="wt">${icon('eye')} Watch auction</button>
 <div id="err" role="status"></div><button type="button" id="cancel" hidden>Cancel</button>
 <div class="divider">or</div>
 <button class="outline" type="button" id="so">${icon('play')} Practice solo</button>
 </form></main>
 <section class="clubs"><div class="caption">10 franchises <span></span>${POOL.length} players</div>
 <div class="flags">${TEAMS.map(t=>`<div title="${t.n}" style="--club:${t.col}"><i></i>${t.c}</div>`).join('')}</div></section>
 <footer>Fan-made game · Unofficial IPL auction simulator<span>Player photos via Wikimedia Commons</span></footer>`;
 document.body.append(home);
 let join=false;
 function mode(next){
  join=next;
  $('#join').setAttribute('aria-pressed',next);$('#create').setAttribute('aria-pressed',!next);
  $('#wt').hidden=$('#codeField').hidden=!next;
  $('#cr').innerHTML=(next?'Join & bid':'Create live room')+icon('arrow');
  err('');
 }
 mode(!!qRoom);
 $('#create').onclick=()=>mode(false);
 $('#join').onclick=()=>mode(true);
 $('#cd').oninput=e=>e.target.value=e.target.value.toUpperCase().replace(/[^A-Z0-9]/g,'');
 $('#help').onclick=help;
 soundControls();
 function enter(action){
  const code=$('#cd').value;
  const joining=action==='watch'||action==='join';
  if(joining&&(code.length!==5||[...code].some(c=>!alphabet.includes(c)))){
   err('Check the five characters in your invite code.');$('#cd').focus();return;
  }
  myName=$('#nm').value.trim()||(action==='watch'?'Fan':'Player');
  saveName(myName);ac();unlockVoice();
  busy(true,joining?'Connecting to '+code+'…':'Setting up your room…');
  if(joining)clientJoin(code,action==='watch');else hostCreate(action==='solo');
 }
 $('.entry').onsubmit=e=>{e.preventDefault();enter(join?'join':'create');};
 $('#so').onclick=()=>enter('solo');$('#wt').onclick=()=>enter('watch');
 $('#cancel').onclick=()=>failed('');
}
function localName(){try{return esc(localStorage.getItem('ipl_name')||'');}catch(e){return '';}}
function saveName(n){try{localStorage.setItem('ipl_name',n);}catch(e){}}
function esc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));}
let hudBuilt=false;


let lobbyEl;
const badge=t=>`<b class="chip" style="background:${t.col};color:${t.fg}">${t.c}</b>`;
function showLobby(){
 if(!lobbyEl){
  $('.home')?.remove();
  lobbyEl=el('div','scr lobby');
  document.body.append(lobbyEl);
 }
 const focus=document.activeElement;
 const preserve=focus.dataset.t?'[data-t="'+focus.dataset.t+'"]':focus.dataset.k?'[data-k="'+focus.dataset.k+'"][data-v="'+focus.dataset.v+'"]':null;
 const taken=Object.fromEntries(G.humans.filter(h=>h.team).map(h=>[h.team,h]));
 const ready=G.humans.filter(h=>h.team).length;
 const all=ready===G.humans.length;
 const cfg=G.cfg,canStart=all&&(cfg.ai||ready>=2);
 const seg=(name,k,vals,lab=String)=>`<fieldset><legend>${name}</legend><div class="switch">${vals.map(v=>`<button data-k="${k}" data-v="${v}" aria-pressed="${cfg[k]===v}" ${isHost?'':'disabled'}>${lab(v)}</button>`).join('')}</div></fieldset>`;
 lobbyEl.innerHTML=`${nav()}<main class="room">
 <div class="between roomhead"><div><div class="eyebrow"><i></i>${G.solo?'Solo practice':amWatcher?'Spectator gallery':'Live room'}</div>
 <h1>${amWatcher?'Team selection':'Pick your franchise'}</h1></div>
 ${G.solo?'':`<div class="actions"><button class="outline" id="copy" title="Copy room code">${G.code} ${icon('copy')}</button><button class="btn" id="shr">${icon('share')} Invite</button></div>`}</div>
 <section><div class="choices">${TEAMS.map(t=>{
  const owner=taken[t.c],mine=owner?.id===myId;
  return `<button class="team" data-t="${t.c}" aria-pressed="${mine}" ${amWatcher||owner&&!mine?'disabled':''} style="--club:${t.col}">
  ${badge(t)}<span>${t.n}<small>${owner?(mine?'✓ Your team':esc(owner.name)):(cfg.ai?'Available · auto-fill':'Available')}</small></span></button>`;
 }).join('')}</div>
 <div class="between roster"><h3>${ready}/${G.humans.length} ready</h3><span>${G.watch.length} watching</span></div>
 <div class="actions people">${G.humans.map(h=>`<div>${h.team?badge(TM[h.team]):icon('person')}${esc(h.name)}${h.id===myId?' (you)':''}${h.id==='host'?' · Host':''}</div>`).join('')}</div></section>
 <aside class="panel rules"><h2>Room rules</h2>
 ${seg('Purse per team','purse',[25,50,90,120],v=>'₹'+v+' Cr')}
 <div class="split">${seg('Squad limit','squad',[5,8,11])}${seg('Overseas limit','os',[2,3,4])}</div>
 ${seg('Bid timer','timer',[8,12,15],v=>v+'s')}
 ${G.solo?'':seg('Fill empty teams with computer bidders','ai',[false,true],v=>v?'On':'Off')}
 <p>${POOL.length} players available. Squads may finish below the limit.</p>
 ${isHost?`<button class="btn" id="go" ${canStart?'':'disabled'}>${canStart?'Start auction '+icon('arrow'):!all?'Waiting for team picks':'Invite a friend or enable auto-fill'}</button>`:'<p>Waiting for the host to start…</p>'}
 ${isHost&&!G.solo?'<small>Keep this tab open to host the room.</small>':''}</aside></main>`;
 soundControls();
 if(preserve)$(preserve)?.focus({preventScroll:true});
 lobbyEl.querySelectorAll('.team').forEach(b=>b.onclick=()=>{send({t:'pick',team:b.dataset.t});tone(660,.08,'triangle',.08);});
 if(isHost){
  lobbyEl.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{
   cfg[b.dataset.k]=JSON.parse(b.dataset.v);tone(510,.06);broadcast();
  });
  $('#go').onclick=()=>{ac();unlockVoice();startAuction();};
 }
 if(!G.solo){
  const url=location.origin+location.pathname+'?room='+G.code;
  async function copy(value){
   try{await navigator.clipboard.writeText(value);notify('Copied to clipboard');}
   catch{prompt('Copy your invite',value);}
  }
  $('#copy').onclick=()=>copy(G.code);
  $('#shr').onclick=async()=>{
   try{await navigator.share({title:'IPL Mini Auction',text:'Join my auction · '+G.code,url});}
   catch(e){if(e.name!=='AbortError')copy(url);}
  };
 }
}



function buildHUD(){
 hudBuilt=true;document.querySelectorAll('.scr').forEach(x=>x.remove());lobbyEl=null;
 UI.innerHTML=`<div class="scr live">
 ${nav(`<span id="wc"></span><button class="outline" id="vc" title="Auctioneer voice" aria-label="Auctioneer voice" aria-pressed="${voiceOn}">${icon('mic')}</button><button class="outline" id="tms">${icon('users')} Teams</button>`)}
 <main class="floor"><section class="hall">
 <div class="between"><div class="eyebrow"><i></i>${G.solo?'Practice':'Live · '+G.code}</div><b id="lotn"></b></div>
 <div class="progress"><div></div></div>
 <div id="stage"><div id="portrait"></div><div id="result"></div></div>
 <div class="comm"><span class="mic">${icon('mic')}</span><span id="cm" aria-live="polite"></span></div>
 </section>
 <aside class="panel console"><div class="pinfo"><div id="pav"></div><div class="identity"><h2 id="pn"></h2><span id="pm"></span></div>
 <div class="ring"><svg width="58" height="58" aria-hidden="true"><circle cx="29" cy="29" r="25" stroke="#2a3846" stroke-width="4" fill="none"/><circle id="rg" cx="29" cy="29" r="25" stroke="var(--lime)" stroke-width="4" fill="none" stroke-linecap="round" stroke-dasharray="157"/></svg><b id="cd"></b></div></div>
 <div class="between cur"><div><div class="caption" id="hl"></div><div id="am"></div></div><div id="hb"></div></div>
 <div id="say"></div>
 ${amWatcher?`<div class="wlog" id="wl"></div><div class="actions"><input id="wi" maxlength="120" aria-label="Fan message" placeholder="Cheer or comment…"><button class="btn" id="ws">Send</button></div>`:'<button class="btn bigbid" id="bb"></button>'}
 <div id="mp"></div>
 <div class="between logtitle"><b>Bid history</b><span id="count"></span></div>
 <div id="history"></div>
 <div class="actions control">${isHost?'<button class="outline" id="pz">Pause</button>':''}${G.solo?'<button class="outline" id="sim">Simulate rest</button>':''}
 ${G.solo?'':`<div class="reacts">${REACTS.map(e=>`<button data-e="${e}">${e}</button>`).join('')}</div>`}</div></aside>
 <div id="strip" tabindex="0" aria-label="Team purses"></div>
 </main></div>`;
 soundControls();
 if(amWatcher){
  const sendChat=()=>{
   const input=$('#wi'),m=input.value.trim();if(!m||!connected||$('#ws').disabled)return;
   send({t:'wchat',m});input.value='';$('#ws').disabled=true;
   setTimeout(()=>{if($('#ws'))$('#ws').disabled=false;},700);
  };
  $('#ws').onclick=sendChat;
  $('#wi').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)sendChat();};
  drawChat();
 }else{
  const bid=$('#bb');
  let pressed;
  bid.onpointerdown=()=>pressed=bid.quote;
  bid.onclick=e=>{
   if(!bid.quote)return;
   if(e.detail&&pressed&&pressed?.event!==bid.quote?.event)return notify('The price changed. Tap again to confirm.');
   ac();send(bid.quote);navigator.vibrate?.(15);
  };
 }
 $('#tms').onclick=()=>openTeams();
 $('#vc').onclick=e=>{
  voiceOn=!voiceOn;e.currentTarget.setAttribute('aria-pressed',voiceOn);
  if(!voiceOn)window.speechSynthesis?.cancel();
 };
 if($('#pz'))$('#pz').onclick=togglePause;
 UI.querySelectorAll('.reacts button').forEach(b=>b.onclick=()=>send({t:amWatcher?'wreact':'react',e:b.dataset.e}));
 const sim=$('#sim');
 if(sim)sim.onclick=()=>{
  if(sim.dataset.confirm)return simRest();
  sim.dataset.confirm=1;sim.textContent='Confirm finish';
  setTimeout(()=>{sim.dataset.confirm='';sim.textContent='Simulate rest';},3000);
 };
 try{init3D();}catch{ $('#stage').classList.remove('scene'); }
}
function render(){
 if(!G)return;
 if(G.phase==='lobby')return showLobby();
 if(G.phase==='done')return showResults();
 if(!hudBuilt)buildHUD();
 const p=G.lot,me=myTeam(),player=p||POOL[G.queue[G.lotIdx]];
 if($('#pav').dataset.p!=player.id){
  $('#pav').dataset.p=player.id;$('#pav').innerHTML=avatar(player,'sm');
  $('#portrait').innerHTML=avatar(player,'xl');
  $('#pn').textContent=player.name;
  $('#pm').textContent=ROLEN[player.role]+' · '+player.cty+' · '+fmt(player.base);
  $('#lotn').textContent=SETS[player.set]+' · '+(G.lotIdx+1)+' / '+G.queue.length;
  $('.progress div').style.width=(G.lotIdx+1)/G.queue.length*100+'%';
  if(G.ev.kind!=='lot')drawCard(player);
  $('#cm').textContent=G.say;
  lastTickSec=-1;
 }
 handleEv();
 $('#wc').innerHTML=G.watch.length?icon('eye')+G.watch.length:'';
 $('#result').textContent=G.paused?'Paused':!p?(G.hi?'Sold to '+G.hi:'Unsold'):'';
 const t=TM[G.hi];
 $('#hb').innerHTML=t?badge(t):'';
 $('#hl').textContent=t?(G.hi===me?'You lead':t.n):'Base price';
 const am=$('#am');
 if(t)rollTo(am,G.bid);
 else{cancelAnimationFrame(am._r);am._v=player.base;am.textContent=fmt(player.base);}
 if(me){
  const tm=G.teams[me];
  $('#mp').innerHTML=`${badge(TM[me])} <b>${fmt(tm.purse)}</b> · Squad ${tm.squad.length}/${CF().squad} · Overseas ${tm.os}/${CF().os}`;
 }
 $('#count').textContent=G.nb+(G.nb===1?' bid':' bids');
 $('#history').innerHTML=G.log.map((item,i)=>`<div class="between bidrow"><span>${badge(TM[item.team])} ${item.team===me?'You':TM[item.team].n}</span><b>${fmt(item.amt)}</b></div>`).join('')||'<p>No bids yet</p>';
 if($('#pz'))$('#pz').textContent=G.paused?'Resume':'Pause';
 $('#strip').innerHTML=TEAMS.filter(t=>!G.teams[t.c].off).map(t=>{
  const tm=G.teams[t.c],owner=G.humans.find(h=>h.id===tm.owner);
  return `<div class="ts ${G.hi===t.c&&p?'hi':''}" style="--club:${t.col}"><b>${t.c}${t.c===me?' · You':''}</b>${fmt(tm.purse)}<small>${owner?esc(owner.name)+(owner.left?' · Offline':''):'CPU'} · ${tm.squad.length}</small></div>`;
 }).join('');
 if($('#sheet').open)openTeams(true);
 updateBid();
}
function updateBid(){
 const p=G.lot,me=myTeam(),btn=$('#bb'),tm=G.teams[me];
 const open=p&&now()>=G.opens&&now()<G.deadline&&!G.paused;
 if($('#pz'))$('#pz').disabled=!open&&!G.paused;
 if(!btn)return;
 let reason='';
 if(!isHost&&!connected)reason='Reconnecting…';
 else if(!me)reason='Watching live';
 else if(G.paused)reason='Paused';
 else if(!p)reason='Lot closed';
 else if(!open)reason=now()<G.opens?'Bidding opens shortly':'Time up';
 else if(G.hi===me)reason='You’re leading';
 else if(!canBuy(me,p,nextAmt()))reason=tm.squad.length>=CF().squad?'Squad full':p.os&&tm.os>=CF().os?'Overseas limit reached':'Not enough purse';
 btn.disabled=!!reason;
 btn.textContent=reason||'Bid '+fmt(nextAmt());
 btn.quote=reason?null:{t:'bid',lot:p.id,amount:nextAmt(),event:G.ev.id};
}
let lastTickSec=-1,clockPhase;
function uiLoop(){
 requestAnimationFrame(uiLoop);
 if(!G||G.phase!=='auction'||!hudBuilt)return;
 const left=G.lot?(G.paused||Math.max(0,G.deadline-now()))/1000:0;
 const shown=Math.min(CF().timer,left),sec=Math.ceil(shown);
 const phase=!G.lot?'':G.paused?'Paused':now()<G.opens?'Player introduction':left<=0?'Bidding closed':G.hi&&sec<=2?'Going twice…':G.hi&&sec===3?'Going once…':'Bidding open';
 if(phase!==clockPhase){
  clockPhase=phase;$('#say').textContent=phase;updateBid();
  if(G.hi&&sec<=3&&sec>=2&&!G.paused)speak(phase);
 }
 $('#rg').style.strokeDashoffset=157*(1-shown/CF().timer);
 if(sec!==lastTickSec||$('#cd').textContent!==(G.paused?'Ⅱ':String(sec))){
  lastTickSec=sec;$('#cd').textContent=G.paused?'Ⅱ':String(sec);
  $('#rg').style.stroke=sec<=3?'#ff7474':sec<=5?'#ffbd59':'var(--lime)';
  if(sec<=3&&sec>0&&!G.paused)SND.tick();
 }
}


function handleEv(){
 const e=G.ev;if(!e||e.id===lastEv)return;const first=lastEv===-1;lastEv=e.id;if(first&&e.kind!=='lot'&&e.kind!=='bid')return;
 if(e.kind==='lot'){SND.lot();drawCard(G.lot);if(G.lot&&now()<G.opens-300)intro(G.lot);cardTarget+=Math.PI*2;comm(lineLot(G.lot),true);}
 else if(e.kind==='pause'){comm(e.on?'The auctioneer calls a short break.':'And we are back. Paddles up!',true);}
 else if(e.kind==='bid'){SND.bid();const pd=paddles[e.team];if(pd)pd.userData.base=.9;const am=$('#am');if(am){am.classList.remove('pop');void am.offsetWidth;am.classList.add('pop');}const L=lineBid(e);comm(L.t,false,L.say);}
 else if(e.kind==='sold'){SND.gavel();gavelT=1;shake=.35;burst(TM[e.team].col);const p=POOL[e.p];drawCard(p,e.amt);const me=myTeam();
  comm(lineSold(e),true);soldCard(p,e.team,e.amt);flash(TM[e.team].col);if(e.team===me&&navigator.vibrate)navigator.vibrate([40,40,120]);}
 else if(e.kind==='unsold'){SND.unsold();toast('UNSOLD','#ff6b6b',POOL[e.p].name);comm(pick([`No paddles go up. ${POOL[e.p].name} goes unsold.`,`Silence in the hall. ${POOL[e.p].name} is unsold at ${words(POOL[e.p].base)}.`]),true);flash('#ff2d2d');}
}
/* ---------- COMMENTARY ---------- */
let voiceOn=true,VOICE=null;
const pick=a=>a[Math.floor(Math.random()*a.length)];
function words(v){v=Math.round(v*100);const cr=Math.floor(v/100),l=v%100;if(!cr)return l+' lakh';return cr+(cr===1?' crore':' crore')+(l?' '+l+' lakh':'');}
function unlockVoice(){try{const ss=window.speechSynthesis;if(!ss)return;const pickV=()=>{const vs=ss.getVoices();VOICE=vs.find(v=>/en[-_]IN/i.test(v.lang)&&/male|ravi|prabhat|rishi/i.test(v.name))||vs.find(v=>/en[-_]IN/i.test(v.lang))||vs.find(v=>/en[-_]GB/i.test(v.lang))||vs.find(v=>/^en/i.test(v.lang))||null;};pickV();ss.onvoiceschanged=pickV;const u=new SpeechSynthesisUtterance(' ');u.volume=0;ss.speak(u);}catch(e){}}
function speak(t,interrupt){if(!voiceOn||!soundOn)return;try{const ss=window.speechSynthesis;if(!ss)return;if(interrupt||ss.pending)ss.cancel();const u=new SpeechSynthesisUtterance(t);if(VOICE)u.voice=VOICE;u.lang=VOICE?VOICE.lang:'en-IN';u.rate=1.08;u.pitch=.95;ss.speak(u);}catch(e){}}
function comm(t,spk,say2){const c=$('#cm');if(c){const n=el('span','t',esc(t));n.id='cm';c.replaceWith(n);}if(spk)speak(t,true);else if(say2)speak(say2,true);}
function lineLot(p){const r=ROLEN[p.role].toLowerCase(),o=p.os?`overseas ${r} from ${CTY[p.cty]||p.cty}`:`Indian ${r}`;
 const open=p.set===0?pick(['A marquee name under the hammer!','Big one now, from the marquee set.']):pick(['Next up,','Moving on,','Lot number '+(G.lotIdx+1)+',']);
 return `${open} ${p.name}, ${o}. Base price ${words(p.base)}.`;}
function lineBid(e){const p=G.lot;if(!p)return{t:''};const T=TM[e.team].n,a=words(e.amt),x=e.amt/p.base;
 let t;if(e.nb===1)t=pick([`${T} open the bidding at ${a}.`,`First paddle up, ${T}, at ${a}.`]);
 else if(x>=3&&Math.random()<.5)t=`${a}! That's ${x>=4?'four':'three'} times the base price for ${p.name}.`;
 else if(e.amt>=10&&Math.random()<.5)t=`Into double figures. ${a} with ${T}.`;
 else if(e.nb>=5&&G.war.length===2&&Math.random()<.6)t=pick([`It's a straight fight between ${TM[G.war[0]].c} and ${TM[G.war[1]].c}!`,`${TM[G.war[0]].c} and ${TM[G.war[1]].c} won't let go of this one.`]);
 else if(e.prev&&Math.random()<.4)t=`${T} take it from ${TM[e.prev].c}. ${a}.`;
 else t=pick([`${a}, ${T}.`,`${T} come in, ${a}.`,`Paddle up from ${T}, ${a}.`,`${a} now, with ${T}.`]);
 return{t,say:e.nb===1?t:(Math.random()<.35?t:a)};}
function lineSold(e){const p=POOL[e.p],T=TM[e.team].n;let t=`Sold! ${p.name} goes to ${T} for ${words(e.amt)}.`;
 if(e.rec&&G.sold.length>1)t+=' Biggest buy of the day!';else if(e.amt<=e.base*1.05)t+=pick([' What a steal!',' Bargain at the base price.']);else if(e.nb>=8)t+=' After a proper bidding war.';
 if(e.team===myTeam())t+=' Great buy for you!';return t;}
const CTY={IND:'India',AUS:'Australia',ENG:'England',SA:'South Africa',NZ:'New Zealand',SL:'Sri Lanka',AFG:'Afghanistan',BAN:'Bangladesh',WI:'West Indies'};
function drawChat(){const l=$('#wl');if(!l)return;l.innerHTML='<div class="mut">Fan chat</div>'+wchat.slice(-12).map(c=>`<div class="wm"><b>${esc(c.n)}</b> ${esc(c.m)}</div>`).join('');l.scrollTop=l.scrollHeight;}
function rollTo(node,v){if(node._v===v)return;if(reduceMotion.matches){node._v=v;node.textContent=fmt(v);return;}const from=node._v||v*0.9,t0=performance.now();node._v=v;cancelAnimationFrame(node._r);const st=k=>{const q=Math.min(1,(k-t0)/380),e=1-Math.pow(1-q,3);node.textContent=fmt(Math.round((from+(v-from)*e)*100)/100);if(q<1)node._r=requestAnimationFrame(st);};node._r=requestAnimationFrame(st);}
function soldCard(p,team,amt){const t=TM[team];const o=el('div','sold');o.style.setProperty('--tc',t.col);
 o.innerHTML=`<div class="sw"></div><div class="sc">${avatar(p,'lg')}<div class="stamp">SOLD</div><div class="sn">${esc(p.name)}</div><div class="st"><span class="chip" style="background:${t.col};color:${t.fg}">${t.c}</span>${t.n}</div><div class="sa">${fmt(amt)}</div></div>`;
 document.body.appendChild(o);setTimeout(()=>o.classList.add('out'),2600);setTimeout(()=>o.remove(),3200);}
function intro(p){const o=el('div','intro');
 o.innerHTML=`<div class="ib"></div><div class="iw"><div class="iph">${avatar(p,'xl')}</div><div class="itx"><div class="iset">${SETS[p.set]} · Lot ${G.lotIdx+1}</div><div class="iname">${esc(p.name)}</div>
 <div class="ichips"><span>${ROLEN[p.role]}</span><span>${CTY[p.cty]||p.cty}</span>${p.os?'<span>Overseas</span>':''}</div>
 <div class="ibase"><span>Base price</span><b>${fmt(p.base)}</b></div></div></div>`;
 document.body.appendChild(o);if(navigator.vibrate)navigator.vibrate([10,40,10]);setTimeout(()=>o.classList.add('out'),Math.max(0,G.opens-now()-350));setTimeout(()=>o.remove(),Math.max(0,G.opens-now()));}
function showReact(e,team){const f=el('div','fly',e);f.style.left=(10+Math.random()*75)+'vw';f.style.bottom='28vh';f.style.setProperty('--r',(Math.random()*40-20)+'deg');if(team&&TM[team])f.style.filter=`drop-shadow(0 0 6px ${TM[team].col})`;document.body.appendChild(f);setTimeout(()=>f.remove(),2300);}
function toast(t,c,s){const e=$('#toast');e.innerHTML=t+(s?`<small style="color:#fff">${esc(s)}</small>`:'');e.style.color=c;e.style.textShadow=`0 0 40px ${c}, 0 6px 0 rgba(0,0,0,.4)`;e.classList.remove('go');void e.offsetWidth;e.classList.add('go');}
function flash(c){const f=$('#flash');f.style.background=`radial-gradient(circle at 50% 40%,${c},transparent 70%)`;f.classList.remove('go');void f.offsetWidth;f.classList.add('go');}
function openTeams(refresh){const sh=$('#sheet');
 const scroll=sh.scrollTop;
 sh.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center"><h3>All teams</h3><button class="pill" id="cls" style="cursor:pointer">Close</button></div>`+TEAMS.filter(t=>!G.teams[t.c].off).map(t=>{const tm=G.teams[t.c];const own=G.humans.find(h=>h.id===tm.owner);return `<div class="trow"><div class="h"><span><span class="chip" style="background:${t.col};color:${t.fg}">${t.c}</span> ${own?esc(own.name)+(own.left?' · Offline':''):'CPU'}</span><span style="color:var(--gold)">${fmt(tm.purse)}</span></div><div class="sq">${tm.squad.length?tm.squad.map(s=>POOL[s.p].name+' ('+fmt(s.amt)+')').join(' · '):'No buys yet'} · ✈${tm.os}/${CF().os}</div></div>`;}).join('');
 if(!refresh)sh.showModal();
 sh.scrollTop=scroll;$('#cls').onclick=()=>sh.close();}
let resShown=false;
function showResults(){
 if(resShown)return;resShown=true;UI.innerHTML='';$('#sheet').close();status();clearInterval(heartbeat);
 document.querySelectorAll('.scr,.intro,.sold').forEach(n=>n.remove());
 window.speechSynthesis?.cancel();
 const me=myTeam();const top=[...G.sold].sort((a,b)=>b.amt-a.amt)[0];
 let best=null;G.sold.forEach(s=>{const p=POOL[s.p];const sc=p.rt/s.amt;if(!best||sc>best.sc)best={...s,sc};});
 const mine=me?G.teams[me]:null;const spent=mine?mine.squad.reduce((a,s)=>a+s.amt,0):0;
 const s=el('div','scr results');s.innerHTML=`<div class="logo" style="font-size:clamp(30px,9vw,50px)">AUCTION<br>CLOSED</div><div class="sub">${G.sold.length} sold · ${Math.min(G.lotIdx+1,G.queue.length)-G.sold.length} unsold</div>
 <div class="card res">${mine?`<div class="lbl">Your squad · ${me}</div>${mine.squad.length?mine.squad.map(x=>`<div class="stat"><span>${POOL[x.p].name} <span class="mut">${ROLEN[POOL[x.p].role]}</span></span><b style="color:var(--gold)">${fmt(x.amt)}</b></div>`).join(''):'<div class="mut" style="padding:10px 0">You didn\'t buy anyone.</div>'}<div class="stat"><span>Total spent</span><b>${fmt(r2(spent))}</b></div><div class="stat"><span>Purse left</span><b>${fmt(mine.purse)}</b></div>`:''}
 ${top?`<div class="stat"><span>💰 Most expensive</span><b>${POOL[top.p].name} · ${top.team} · ${fmt(top.amt)}</b></div>`:''}
 ${best?`<div class="stat"><span>💎 Best value</span><b>${POOL[best.p].name} · ${best.team} · ${fmt(best.amt)}</b></div>`:''}
 <div class="lbl" style="margin-top:14px">Every team's haul</div>${TEAMS.filter(t=>!G.teams[t.c].off).map(t=>{const tm=G.teams[t.c];return `<div class="trow"><div class="h"><span><span class="chip" style="background:${t.col};color:${t.fg}">${t.c}</span></span><span class="mut">${tm.squad.length} players · ${fmt(r2(tm.squad.reduce((a,s)=>a+s.amt,0)))}</span></div><div class="sq">${tm.squad.map(x=>POOL[x.p].name).join(' · ')||'—'}</div></div>`;}).join('')}
 <button class="btn" style="margin-top:16px" onclick="location.assign(location.pathname)">Play again</button></div>`;
 document.body.appendChild(s);
 if(top){burst(0xffd36b);SND.gavel();}
}

window.addEventListener('pageshow',()=>{if(!isHost&&connected)deliver(hostConn,{t:'ping',sent:Date.now()});});
window.addEventListener('beforeunload',event=>{
 if(isHost&&G?.code&&!G.solo&&G.phase!=='done'&&conns.length){
  event.preventDefault();
  event.returnValue='';
 }
});
showHome();uiLoop();
})();