/* Only public squad fields enter the export. No room codes, tokens or bidder names. */
(() => {
 'use strict';
 function poster({club,season,players,spent,left,overseas}){
  const canvas=document.createElement('canvas');
  const columns=players.length>12?2:1;
  const rows=Math.ceil(players.length/columns);
  canvas.width=1080;
  canvas.height=Math.max(880,560+rows*78);
  const ctx=canvas.getContext('2d');
  const ink='#f7faff',muted='#b9c9e1',accent='#ffcf54';
  function text(value,x,y,px,weight=650,color=ink,width=960,align='left'){
   ctx.textAlign=align;ctx.fillStyle=color;
   ctx.font=weight+' '+px+'px Inter, sans-serif';
   ctx.fillText(value,x,y,width);
  }
  function rect(color,x,y,w,h){ctx.fillStyle=color;ctx.fillRect(x,y,w,h);}
  rect('#081326',0,0,1080,canvas.height);
  const glow=ctx.createLinearGradient(0,0,950,260);
  glow.addColorStop(0,'#101f3a');glow.addColorStop(1,club.col);
  rect(glow,0,0,1080,280);
  rect('#020b2077',0,0,1080,280);
  for(let i=0;i<6;i++){
   ctx.fillStyle='#ffffff0d';ctx.beginPath();
   const x=770+64*i;
   ctx.moveTo(x,0);ctx.lineTo(x+26,0);ctx.lineTo(x-138,280);ctx.lineTo(x-164,280);ctx.fill();
  }
  rect(accent,50,50,54,6);
  text('IPL AUCTION   /   2027',124,62,27,800,accent);
  text(club.c,1026,67,40,900,ink,185,'right');
  text(club.n,50,166,72,850,ink,976);
  text(season+'   /   '+overseas+' overseas',52,226,30,550);
  [['PLAYERS',players.length+' / 25'],['SPENT',spent],['PURSE LEFT',left]].forEach(([label,value],i)=>{
   const x=52+i*333;
   text(label,x,339,22,700,muted);
   text(value,x,394,42,800,i===2?accent:ink,305);
  });
  rect('#334259',52,430,976,2);
  if(!players.length)text('No players signed',52,528,37,650,muted);
  players.forEach((p,i)=>{
   const x=52+Math.floor(i/rows)*502,y=452+(i%rows)*78;
   const width=columns===1?976:474;
   if(i%rows%2===0)rect('#12213b',x,y,width,76);
   text(p.name,x+13,y+32,columns===1?30:25,730,ink,width-162);
   text(p.role+(p.os?'  ·  Overseas':''),x+13,y+61,20,550,muted,width-152);
   text(p.price,x+width-12,y+46,24,700,p.kept?muted:accent,133,'right');
  });
  text('AUCTION ROOM',52,canvas.height-42,22,820,accent);
  text('Unofficial fan simulation',1028,canvas.height-42,22,510,muted,650,'right');
  return canvas;
 }
 window.showSquadCard=async data=>{
  const {club,season,players,spent,left,overseas}=data;
  const title=club.n+' · '+season;
  const text=[title,players.length+' players · '+overseas+' overseas',spent+' spent · '+left+' left','',
   ...players.map(p=>p.name+' · '+p.role+' · '+p.price),'','IPL Auction 2027 · Fan simulation'].join('\n');
  const dlg=document.createElement('dialog');
  dlg.className='share-sheet';dlg.setAttribute('aria-labelledby','share-heading');
  dlg.innerHTML=`<div class="pool-head"><h2 id="share-heading">Share squad</h2><form method="dialog"><button class="pill">Close</button></form></div>
    <div class="poster-preview"></div><div class="share-buttons">
    <button class="btn" id="send-card" hidden>Share</button>
    <button class="btn ghost" id="save-card" disabled>Save PNG</button>
    <button class="btn ghost" id="copy-card">Copy text</button></div>
    <div role="status" class="share-status">Preparing your squad card…</div>`;
  document.body.append(dlg);
  const get=s=>dlg.querySelector(s),status=get('.share-status');
  const send=get('#send-card'),save=get('#save-card');
  let url;
  dlg.onclose=()=>{if(url)URL.revokeObjectURL(url);dlg.remove();};
  dlg.showModal();
  get('#copy-card').onclick=async()=>{
   try{await navigator.clipboard.writeText(text);status.textContent='Squad copied.';}
   catch{
    const box=document.createElement('textarea');box.readOnly=true;box.value=text;
    box.setAttribute('aria-label','Squad text');box.className='inp';
    status.replaceChildren(box);box.focus();box.select();
   }
  };
  try{
   await document.fonts.ready;
   if(!dlg.open)return;
   const canvas=poster(data);
   canvas.setAttribute('role','img');canvas.setAttribute('aria-label',text);
   get('.poster-preview').append(canvas);
   const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
   if(!dlg.open)return;
   if(!blob)throw Error('No image');
   const filename='IPL-2027-'+club.c+'-squad.png';
   url=URL.createObjectURL(blob);
   save.disabled=false;save.onclick=()=>{
    const a=document.createElement('a');a.href=url;a.download=filename;a.click();
   };
   status.textContent='Only squad details appear on the card.';
   if(!navigator.share)return;
   const files=[new File([blob],filename,{type:'image/png'})];
   const payload=navigator.canShare?.({files})?{files,title}:{title,text};
   send.hidden=false;
   send.onclick=async()=>{
    try{await navigator.share(payload);}
    catch(e){if(e.name!=='AbortError')status.textContent='Use Save PNG or Copy text to share instead.';}
   };
  }catch{status.textContent='Image unavailable. You can still copy the squad text.';}
 };
})();
