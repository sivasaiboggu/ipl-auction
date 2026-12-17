// Exercise one-way audio with fake tracks. No microphone access or public signaling.
const {strict:assert}=require('node:assert');
const vm=require('node:vm'),fs=require('node:fs');
const {EventEmitter}=require('node:events');
const window={addEventListener(){}},document={getElementById:()=>null};
let captured=0,released=0,audio;
const track={stop(){released++;}};
const source={getTracks:()=>[track],getAudioTracks:()=>[track]};
const navigator={mediaDevices:{getUserMedia:async options=>{
 assert.equal(options.video,false);captured++;return source;
}}};
class Audio{constructor(){audio=this;}play(){return Promise.resolve();}pause(){}}
class Call extends EventEmitter{
 constructor(peer){super();this.peer=peer;}
 answer(value){assert.equal(value,undefined);this.answered=true;}
 close(){this.closed=true;this.emit('close');}
}
vm.runInNewContext(fs.readFileSync(require.resolve('../room-mic.js'),'utf8'),{window,document,navigator,Audio});
(async()=>{
 const host=window.createRoomMic({onChange(){}}),guest=window.createRoomMic({onChange(){}});
 const calls=[],peer={call(id,s){assert.equal(s,source);const call=new Call(id);calls.push(call);return call;}};
 const user={peer:'guest',joined:true,open:true};
 assert.equal(captured,0);
 await host.start(peer,[user,{open:true,joined:false}],()=>true);
 assert.equal(calls.length,1);
 host.send(peer,user);assert.equal(calls.length,1);
 host.drop(user);assert.equal(calls[0].closed,true);
 const unknown=new Call('unknown');guest.receive(unknown,'host');assert.equal(unknown.closed,true);
 const incoming=new Call('host');guest.receive(incoming,'host');assert.ok(incoming.answered);
 incoming.emit('stream',source);assert.equal(guest.live(),true);
 guest.mute(true);assert.ok(audio.muted);
 incoming.close();assert.equal(guest.live(),false);
 host.stop();assert.equal(released,1);
 const request=host.start(peer,[user],()=>true);host.stop();await request;
 assert.equal(released,2);assert.equal(host.live(),false);assert.equal(calls.length,1);
 console.log('PASS: opt-in mic, joined listeners, mute, caller filtering, stop, late permission and track cleanup');
})().catch(e=>{console.error(e);process.exitCode=1;});
