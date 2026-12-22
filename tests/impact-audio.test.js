import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {impactGain,pocketGain,softCueTrim,createImpactAudio} from '../dist/impact-audio.js';

function rig(options={}) {
  const sources=[],gains=[],requests=[],decoded=[],compressors=[];
  const param=()=>({value:0,setValueAtTime(value){this.value=value;},setTargetAtTime(value,time,constant){this.target=value;this.constant=constant;}});
  const node=()=>({disconnected:false,connect(to){this.to=to;},disconnect(){this.disconnected=true;}});
  const context={state:'suspended',currentTime:1,destination:{},
    resume(){if(options.rejectResume)return Promise.reject(new Error('denied'));this.state='running';return Promise.resolve();},
    close(){this.state='closed';return Promise.resolve();},
    createGain(){const n={...node(),gain:param()};gains.push(n);return n;},
    createDynamicsCompressor(){const n=node();for(const key of ['threshold','knee','ratio','attack','release'])n[key]=param();compressors.push(n);return n;},
    createBufferSource(){const n={...node(),playbackRate:{...param(),value:1},start(when,offset){this.started=true;this.offset=offset;},stop(time){if(time===undefined)this.stopped=true;else this.stopTime=time;}};sources.push(n);return n;},
    async decodeAudioData(data){decoded.push(data);if(options.invalid&&decoded.length===1)throw new Error('invalid');return {data};}
  };
  let factories=0;
  const audio=createImpactAudio({contextFactory:()=>{factories++;return context;},
    fetcher:async url=>{requests.push(url);if(options.fail&&url.includes(options.fail))throw new Error('missing');return {ok:true,arrayBuffer:async()=>new ArrayBuffer(8)};},
    maxVoices:options.maxVoices});
  return {audio,context,sources,gains,requests,decoded,compressors,get factories(){return factories;}};
}

test('quiet impacts are lifted smoothly while strong impacts retain their gain and cap',()=>{
  for(const invalid of [0,-1,NaN,Infinity,-Infinity,undefined,null,'12'])assert.equal(impactGain(invalid),0);
  let previous=0;
  for(const speed of [0.0001,0.045,0.1,0.5,1,6,12,18,24]){
    const gain=impactGain(speed);
    assert.ok(gain>previous);previous=gain;
    if(speed<12)assert.ok(gain>speed/12);
    else assert.equal(gain,speed/12);
  }
  assert.ok(impactGain(0.045)>0.06,'threshold-level collisions receive the intended quiet-impact boost');
  assert.ok(impactGain(1e-12)<1e-6,'no artificial minimum or sound at rest');
  assert.ok(Math.abs(impactGain(12-1e-8)-impactGain(12+1e-8))<1e-8);
  assert.equal(impactGain(12),1);assert.equal(impactGain(24),2);assert.equal(impactGain(100),2);
});

test('soft strokes lower F02 progressively without attenuating full or elevated strokes',async()=>{
  const r=rig();await r.audio.unlock();
  for(const [power,db] of [[1,-19.90656],[5,-17.92],[10,-12.96],[15,-7.04],[20,-2.08],[25,0],[50,0],[100,0]]){
    const speed=power*.12;
    assert.ok(r.audio.play('cue',speed));
    const previous=impactGain(speed)*.82;
    const change=20*Math.log10(r.gains.at(-1).gain.value/previous);
    assert.ok(Math.abs(change-db)<1e-6);
  }
  for(let i=1;i<=300;i++)assert.ok(softCueTrim(i/100)>softCueTrim((i-1)/100));
  assert.equal(softCueTrim(3),1);
  // A steep stroke can give the ball a small horizontal speed even at full power.
  r.audio.play('cue',.6,12);
  assert.equal(r.gains.at(-1).gain.value,impactGain(.6)*.82);
  for(const kind of ['ball','cushion']){
    r.audio.play(kind,.6,.6);
    assert.equal(r.gains.at(-1).gain.value,impactGain(.6)*(kind==='ball'?.48:10**(-6/20)));
  }
});

test('preparation is context-free and shares the five selected downloads and decodes',async()=>{
  const r=rig();await Promise.all([r.audio.prepare(),r.audio.prepare()]);
  assert.equal(r.factories,0);assert.equal(r.requests.length,5);assert.equal(r.decoded.length,0);
  await Promise.all([r.audio.unlock(),r.audio.unlock(),r.audio.prepare()]);
  assert.equal(r.factories,1);assert.equal(r.requests.length,5);assert.equal(r.decoded.length,5);
  assert.ok(r.requests.some(url=>url.endsWith('/audio/pocket.wav?v=1.08')));
  for(const kind of ['cue','ball','roll'])
    assert.ok(r.requests.some(url=>url.endsWith('/audio/'+kind+'.wav?v=1.06')));
  assert.ok(r.requests.some(url=>new URL(url).pathname.endsWith('/audio/cushion.wav')&&new URL(url).searchParams.get('v')==='0.78'));
  for(const [index,kind] of ['cue','ball','cushion'].entries()) {
    assert.equal(r.audio.play(kind,0.12),true);
    assert.equal(r.sources[index].buffer.data,r.decoded[index]);
    assert.equal(r.sources[index].playbackRate.value,1);
    const trim=kind==='cue'?softCueTrim(.12):1;
    assert.equal(r.gains[index+1].gain.value,0.1*({ball:.48,cue:.82,cushion:10**(-6/20)})[kind]*trim);
  }
  assert.equal(r.gains[0].gain.value,0.24);
  assert.equal(r.compressors[0].threshold.value,-12);
  assert.equal(r.compressors[0].ratio.value,20);
  assert.equal(r.compressors[0].knee.value,0);
  assert.equal(r.compressors[0].attack.value,0);
  assert.equal(r.compressors[0].release.value,0.05);
});

test('unavailable and suspended impacts are discarded without delayed playback',async()=>{
  const r=rig();assert.equal(r.audio.play('cue',12),false);
  await r.audio.unlock();assert.equal(r.sources.length,0);
  r.context.state='suspended';assert.equal(r.audio.play('cue',12),false);
  await r.audio.unlock();assert.equal(r.sources.length,0);
  assert.equal(r.audio.play('unknown',12),false);assert.equal(r.audio.play('cue',NaN),false);
});

test('voice budget never exceeds twelve and interrupts oldest voices with disconnection',async()=>{
  const r=rig({maxVoices:100});await r.audio.unlock();
  for(let i=0;i<100;i++)assert.equal(r.audio.play('ball',24),true);
  assert.equal(r.sources.filter(s=>!s.stopped).length,12);
  for(let i=0;i<88;i++){assert.ok(r.sources[i].stopped);assert.ok(r.sources[i].disconnected);assert.ok(r.gains[i+1].disconnected);}
  r.sources[99].onended();assert.ok(r.sources[99].disconnected);assert.ok(r.gains[100].disconnected);
  r.audio.stop();assert.equal(r.sources.filter(s=>!s.stopped&&!s.disconnected).length,0);
});

test('smaller voice budgets apply and muting immediately stops all families',async()=>{
  const r=rig({maxVoices:2});await r.audio.unlock();
  r.audio.play('cue',12);r.audio.play('ball',12);r.audio.playPocket(6);
  assert.ok(r.sources[0].stopped);assert.equal(r.sources.filter(s=>!s.stopped).length,2);
  r.audio.setMuted(true);assert.ok(r.sources.every(s=>s.stopped&&s.disconnected));
  assert.equal(r.audio.play('cushion',12),false);assert.equal(r.audio.playPocket(6),false);
  r.audio.setMuted(false);assert.equal(r.audio.play('cushion',12),true);
});

test('missing or invalid samples do not prevent other sound families',async()=>{
  for(const options of [{fail:'cue.wav'},{invalid:true}]) {
    const r=rig(options);assert.equal(await r.audio.unlock(),true);
    assert.equal(r.audio.play('cue',12),false);
    assert.equal(r.audio.play('ball',12),true);assert.equal(r.audio.play('cushion',12),true);
  }
});

test('resume rejection is contained and a later user gesture can retry',async()=>{
  const options={rejectResume:true},r=rig(options);
  assert.equal(await r.audio.unlock(),false);assert.equal(r.audio.play('cue',12),false);
  options.rejectResume=false;assert.equal(await r.audio.unlock(),true);
  assert.equal(r.audio.play('cue',12),true);assert.equal(r.decoded.length,5);
});

test('dispose during pending downloads prevents decoding and playback',async()=>{
  let resolve;
  const response=new Promise(done=>{resolve=done;});
  const r=rig();
  const audio=createImpactAudio({contextFactory:()=>r.context,fetcher:()=>response});
  const pending=audio.unlock();await Promise.resolve();await audio.dispose();
  resolve({ok:true,arrayBuffer:async()=>new ArrayBuffer(4)});
  assert.equal(await pending,false);assert.equal(r.decoded.length,0);
  assert.equal(audio.play('cue',12),false);assert.equal(await audio.unlock(),false);
  await audio.prepare();await audio.dispose();assert.equal(r.context.state,'closed');
});

test('P06 changes only gain, continuously from a quiet drop to a hard pot',async()=>{
  const r=rig();await r.audio.unlock();
  for(const speed of [NaN,Infinity,-1,undefined])assert.equal(r.audio.playPocket(speed),false);
  for(const speed of [0,.15,1,3,4.5,6,12]){
    assert.ok(r.audio.playPocket(speed));
    const source=r.sources.at(-1);
    assert.equal(source.buffer.data,r.decoded[3]);
    assert.equal(source.playbackRate.value,1);
    assert.equal(source.offset,0);
    const expected=Math.min(1,.15+.85*speed/6);
    assert.ok(Math.abs(r.gains.at(-1).gain.value/.36-expected)<1e-10);
  }
  for(let i=1;i<=600;i++)assert.ok(pocketGain(i/100)>pocketGain((i-1)/100));
  assert.equal(r.sources.length,7);
});

test('P06 uses the recorded pocket sample once with shared voice cleanup',async()=>{
  const r=rig();await r.audio.unlock();assert.equal(r.audio.playPocket(6),true);
  const source=r.sources[0],gain=r.gains[1];
  assert.equal(source.buffer.data,r.decoded[3]);
  assert.equal(source.offset,0);
  assert.equal(r.sources.length,1);
  assert.equal(gain.gain.value,.36);
  source.onended();assert.ok(source.disconnected);assert.ok(gain.disconnected);
  await r.audio.dispose();assert.ok(r.gains[0].disconnected);assert.ok(r.compressors[0].disconnected);
});

test('dispose during decoding discards late buffers and contains decoding failures',async()=>{
  for(const rejectDecode of [false,true]) {
    const r=rig();let resolveDecode,rejectPending,decodeCalls=0;
    const decoding=new Promise((resolve,reject)=>{resolveDecode=resolve;rejectPending=reject;});
    r.context.decodeAudioData=()=>{decodeCalls++;return decoding;};
    const audio=createImpactAudio({contextFactory:()=>r.context,
      fetcher:async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(4)})});
    const pending=audio.unlock();
    while(decodeCalls<5)await new Promise(resolve=>setImmediate(resolve));
    await audio.dispose();
    if(rejectDecode)rejectPending(new Error('decoder failed after disposal'));
    else resolveDecode({});
    assert.equal(await pending,false);
    assert.equal(audio.play('cue',12),false);
    assert.equal(audio.play('ball',12),false);
    assert.equal(audio.play('cushion',12),false);
    assert.equal(r.sources.length,0);
  }
});


test('impact trims keep headroom and the original six-decibel cushion cut at all speeds',async()=>{
  const r=rig();await r.audio.unlock();
  for(const speed of [0.045,0.12,6,12,24]){
    for(const kind of ['cue','ball','cushion']){
      r.audio.play(kind,speed);
      const applied=r.gains.at(-1).gain.value;
      const trim=kind==='cue'?softCueTrim(speed):1;
      assert.equal(applied,impactGain(speed)*({ball:.48,cue:.82,cushion:10**(-6/20)})[kind]*trim);
    }
  }
  r.audio.playPocket(6);assert.equal(r.gains.at(-1).gain.value,.36);
});


test('volume is retained before unlock without creating a context and adjusts the shared master',async()=>{
  const r=rig();
  assert.equal(r.audio.setVolume(0.5),0.5);assert.equal(r.factories,0);
  await r.audio.unlock();assert.equal(r.gains[0].gain.value,0.12);
  r.audio.play('cue',12);r.audio.play('ball',12);r.audio.play('cushion',12);r.audio.playPocket(6);
  assert.ok(r.gains.slice(1).every(gain=>gain.to===r.gains[0]));
  assert.equal(r.audio.setVolume(0.25),0.25);assert.equal(r.gains[0].gain.value,0.06);
  assert.ok(r.sources.every(source=>!source.stopped),'changing volume retains current voices');
  assert.equal(r.audio.setVolume(0),0);assert.equal(r.gains[0].gain.value,0);
  assert.equal(r.audio.setVolume(1),1);assert.equal(r.gains[0].gain.value,0.24);
});

test('volume clamps finite values and maps invalid values to silence',async()=>{
  const r=rig();await r.audio.unlock();
  for(const [value,expected] of [[-1,0],[2,1],[0.35,0.35],[NaN,0],[Infinity,0],[-Infinity,0],[undefined,0],[null,0],['0.5',0]]){
    assert.equal(r.audio.setVolume(value),expected);
    assert.equal(r.gains[0].gain.value,0.24*expected);
  }
  await r.audio.dispose();assert.doesNotThrow(()=>r.audio.setVolume(0.8));
});

test('changing volume never unmutes audio or restarts stopped voices',async()=>{
  const r=rig();await r.audio.unlock();r.audio.play('cue',12);r.audio.playPocket(6);
  r.audio.setMuted(true);assert.ok(r.sources.every(source=>source.stopped&&source.disconnected));
  r.audio.setVolume(0);r.audio.setVolume(0.75);
  assert.equal(r.audio.play('cue',12),false);assert.equal(r.audio.playPocket(6),false);
  assert.equal(r.sources.length,2);
  r.audio.setMuted(false);assert.equal(r.audio.play('ball',12),true);
  assert.equal(r.gains[0].gain.value,0.18);
});

const moving=(vx=1,extra={})=>({active:true,state:'rolling',vx,vz:0,vy:0,...extra});

test('one quiet roll follows the fastest rolling ball without summing a rack',async()=>{
  const r=rig();await r.audio.unlock();
  r.audio.updateRolling([moving()]);
  const source=r.sources[0],gain=r.gains[1].gain;
  assert.equal(source.buffer.data,r.decoded[4]);
  assert.ok(source.loop&&source.loopStart>0&&source.loopEnd<.376&&source.loopEnd>source.loopStart);
  const normal=gain.target;
  assert.ok(normal>0&&normal<.004);
  r.audio.updateRolling(Array.from({length:16},()=>moving()));
  assert.equal(gain.target,normal);
  r.audio.updateRolling([moving(),moving(3)]);
  assert.ok(gain.target>normal&&gain.target<=.008);
  r.audio.updateRolling([moving(24)]);
  assert.equal(gain.target,.008);
  assert.equal(r.sources.length,1);
  r.audio.updateRolling([]);
  assert.equal(gain.target,0);
  assert.ok(source.stopTime>r.context.currentTime);
  source.onended();
  assert.ok(source.disconnected);
});

test('R01 stays silent at rest, in flight, off the cloth and during sliding or pure spin',async()=>{
  const r=rig();await r.audio.unlock();
  r.audio.updateRolling([moving(0),moving(.05),moving(1,{active:false}),moving(2,{pocket:{}}),
    moving(3,{state:'airborne'}),moving(4,{vy:.1}),moving(5,{state:'sliding'}),moving(0,{wy:45})]);
  assert.equal(r.sources.length,0);
  assert.equal(r.audio.play('roll',12),false);
  r.audio.setVolume(0);r.audio.updateRolling([moving()]);
  assert.equal(r.sources.length,0);
  r.audio.setVolume(.5);r.audio.updateRolling([moving()]);
  assert.equal(r.gains[1].to,r.gains[0]);
  r.audio.setMuted(true);r.audio.updateRolling([moving()]);
  assert.equal(r.sources.length,1);assert.ok(r.sources[0].stopped);
  r.audio.setMuted(false);r.audio.updateRolling([moving()]);
  r.audio.stop();
  assert.ok(r.sources[1].stopped);
  await r.audio.dispose();
  r.audio.updateRolling([moving()]);
  assert.equal(r.sources.length,2);
});

test('collision voices have priority over rolling during a break',async()=>{
  const r=rig({maxVoices:2});await r.audio.unlock();
  r.audio.play('cue',10);
  r.audio.updateRolling([moving()]);
  r.audio.play('ball',10);
  assert.ok(!r.sources[0].stopped&&r.sources[1].stopped);
  r.audio.updateRolling([moving()]);
  assert.equal(r.sources.length,3);
  r.sources[0].onended();r.audio.updateRolling([moving()]);
  assert.ok(r.sources.at(-1).loop);
  r.audio.updateRolling([]);r.audio.updateRolling([moving()]);
  assert.ok(r.sources[3].disconnected);
  assert.equal(r.sources.filter(s=>s.loop&&!s.disconnected).length,1);
});

test('the five WAV assets match the documented selections and approved band sound',()=>{
  const dir=new URL('../dist/audio/',import.meta.url);
  const {files}=JSON.parse(readFileSync(new URL('provenance.json',dir)));
  assert.deepEqual(Object.fromEntries(files.map(f=>[f.kind,f.selection])),
    {cue:'F02',ball:'C02',cushion:'B00',pocket:'P06',roll:'R01'});
  for(const f of files){
    const wav=readFileSync(new URL(f.output,dir));
    assert.equal(wav.toString('ascii',8,12),'WAVE');
    assert.equal(createHash('sha256').update(wav).digest('hex'),f.output_sha256);
    if(f.kind==='cushion')assert.deepEqual(wav,readFileSync(new URL('source/cushion-fx.wav',dir)));
    else assert.equal(f.license,'CC BY 4.0');
  }
});
