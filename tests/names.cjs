'use strict';
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {execFileSync}=require('node:child_process');
const {join}=require('node:path');
const root=join(__dirname,'..');
const script=readFileSync(join(root,'game.js'),'utf8');
const rows=name=>JSON.parse(script.split('const '+name+'=')[1].split(';')[0].replace(/,\s*\]$/,']'));
const players=[...rows('ROSTER').map(row=>row[3]),...rows('RETAINED').map(row=>row[0])];
assert.equal(players.length,479);
const catalog=JSON.parse(readFileSync(join(root,'voice/names/catalog.json'),'utf8'));
for(const profile of ['matchday','radio']){
 let checked=0;
 for(let group=0;group<12;group++){
  const key=profile+'-'+group;
  if(!catalog.includes(key))continue;
  const base=join(root,'voice/names/',key);
  const cues=JSON.parse(readFileSync(base+'.json'));
  const length=Number(execFileSync('ffprobe',['-v','error','-show_entries','format=duration','-of','default=nw=1:nk=1',base+'.mp3']));
  let end=0;
  for(const name of players.slice(group*40,group*40+40)){
   const [start,duration]=cues[name];
   assert.ok(start>=end&&duration>0&&start+duration<=length+.02,name);
   end=start+duration;checked++;
  }
 }
 console.log(profile,checked,'player calls verified,',players.length-checked,'device fallbacks');
}
