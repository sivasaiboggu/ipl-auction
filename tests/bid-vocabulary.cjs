'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const source=fs.readFileSync(path.join(root,'auction-audio.js'),'utf8').replace('setProfile,bid};','setProfile,bid,priceTokens};');
const context=vm.createContext({window:{},setTimeout,clearTimeout});
vm.runInContext(source,context);
const audio=context.window.createAuctionAudio();
const examples=new Map([[.3,['30L']],[.75,['75L']],[2.25,['2C','and','25L']],[3.99,['3C','and','90','9','lakh']],[28.5,['20','8','crore','and','50L']],[100,['hundred','crore']],[120,['hundred','and','20','crore']]]);
for(const [n,tokens] of examples)assert.deepEqual(Array.from(audio.priceTokens(n)),tokens);
for(const voice of ['matchday','radio']){
 const json=JSON.parse(fs.readFileSync(path.join(root,'voice','bids',voice+'.json'),'utf8'));
 for(let cents=1;cents<=12000;cents++){
  const tokens=audio.priceTokens(cents/100);
  assert.ok(tokens.length);
  for(const t of tokens)assert.ok(json[t]?.[1]>0,`${voice} missing ${t} for ${cents} lakhs`);
 }
 for(const team of ['CSK','MI','RCB','KKR','SRH','DC','PBKS','RR','GT','LSG'])assert.ok(json[team]?.[1]>0);
}
console.log('Verified both voices for every purse amount through ₹120 crore and all franchises.');
