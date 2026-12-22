// The chosen samples are documented, together with their licences, in audio/.
export function impactGain(speed) {
  if(!Number.isFinite(speed)||speed<=0)return 0;
  const level=Math.min(speed,24)/12;
  // Lift quiet impacts smoothly without changing full-speed hits or the cap.
  return level<1 ? Math.sqrt(level) : level;
}

// A confirmed drop stays audible even when it barely rolls over the lip.
// The 0.36 ceiling puts a slow pot (~1 m/s) near the P06 audition level.
export function pocketGain(speed) {
  if(!Number.isFinite(speed)||speed<0)return 0;
  return .36*(.15+.85*Math.min(speed/6,1));
}

// Soften the tip by up to 20 dB, smoothly restoring the previous level at
// 25% power (3 m/s). Use stroke speed so elevation and spin do not add a cut.
export function softCueTrim(strokeSpeed) {
  if(!Number.isFinite(strokeSpeed)||strokeSpeed<=0)return 0;
  const t=Math.min(1,strokeSpeed/3);
  return 10**(t*t*(3-2*t)-1);
}

// Keep the audition files intact. Match their peaks to the previous
// headroom for simultaneous contacts, preserving the -6 dB band trim.
const IMPACT_TRIM={cue:.82,ball:.48,cushion:10**(-6/20)};

// One R01 loop per table, at most 0.8% gain before the master.
const ROLL_MAX_GAIN=.008;
const START_OFFSET={cue:.014,ball:.005,pocket:0};
const sampleURLs=Object.fromEntries(['cue','ball','cushion','pocket','roll'].map(kind=>
  [kind,new URL(`./audio/${kind}.wav${kind==='cushion'?'?v=0.78':kind==='pocket'?'?v=1.08':'?v=1.06'}`,import.meta.url).href]));

export function createImpactAudio({
  contextFactory=()=>{
    const AudioContext=globalThis.AudioContext||globalThis.webkitAudioContext;
    return AudioContext ? new AudioContext() : null;
  },
  fetcher=(url)=>globalThis.fetch(url),
  urls=sampleURLs,
  maxVoices=12
}={}) {
  const budget=Number.isFinite(maxVoices) ? Math.max(1,Math.min(12,Math.floor(maxVoices))) : 12;
  const downloads=new Map(),decodes=new Map(),buffers=new Map(),voices=[];
  let rolling=null;
  let context=null,master=null,compressor=null,muted=false,disposed=false,volume=1;

  function download(kind) {
    if(!downloads.has(kind))downloads.set(kind,Promise.resolve().then(()=>fetcher(urls[kind]))
      .then(response=>{
        if(!response.ok)throw new Error('Audio download failed');
        return response.arrayBuffer();
      }).catch(()=>null));
    return downloads.get(kind);
  }
  function decode(kind) {
    if(!context||disposed)return Promise.resolve(null);
    if(!decodes.has(kind))decodes.set(kind,download(kind).then(async data=>{
      if(!data||disposed)return null;
      const buffer=await context.decodeAudioData(data.slice(0));
      if(disposed)return null;
      buffers.set(kind,buffer);
      return buffer;
    }).catch(()=>null));
    return decodes.get(kind);
  }
  function prepare() {
    if(disposed)return Promise.resolve([]);
    return Promise.all(Object.keys(sampleURLs).map(kind=>context ? decode(kind) : download(kind)));
  }
  function unlock() {
    if(disposed)return Promise.resolve(false);
    try {
      if(!context) {
        context=contextFactory();
        if(!context)return Promise.resolve(false);
        master=context.createGain();master.gain.value=0.24*volume;
        compressor=context.createDynamicsCompressor();
        for(const [key,value] of Object.entries({threshold:-12,knee:0,ratio:20,attack:0,release:0.05}))
          compressor[key].value=value;
        master.connect(compressor);compressor.connect(context.destination);
      }
      // Call resume directly in the user gesture, before any download awaits.
      const resumed=context.state==='running' ? Promise.resolve() : Promise.resolve(context.resume());
      return Promise.all([resumed.catch(()=>null),prepare()])
        .then(()=>!disposed&&context.state==='running').catch(()=>false);
    }catch {return Promise.resolve(false);}
  }
  function release(voice,interrupt=false) {
    if(voice.released)return;
    voice.released=true;
    if(voice===rolling)rolling=null;
    const index=voices.indexOf(voice);if(index>=0)voices.splice(index,1);
    voice.source.onended=null;
    if(interrupt)try {voice.source.stop();}catch {}
    try {voice.source.disconnect();}catch {}
    try {voice.gain.disconnect();}catch {}
  }
  function addVoice(source,amplitude,offset=0) {
    while(voices.length>=budget)release(rolling||voices[0],true);
    let gain,voice;
    try {
      gain=context.createGain();gain.gain.value=amplitude;
      source.connect(gain);gain.connect(master);
      voice={source,gain,released:false};voices.push(voice);
      source.onended=()=>release(voice);
      source.start(0,offset);
      return voice;
    }catch {
      if(voice)release(voice,true);
      else {try {source.disconnect();gain?.disconnect();}catch {}}
      return null;
    }
  }
  function available() {return !disposed&&!muted&&context?.state==='running'&&master;}
  function sample(kind,amplitude) {
    if(!available()||!amplitude||!buffers.has(kind))return false;
    try {
      const source=context.createBufferSource();source.buffer=buffers.get(kind);
      return !!addVoice(source,amplitude,START_OFFSET[kind]);
    }catch {return false;}
  }
  function play(kind,speed,strokeSpeed=speed) {
    const gain=impactGain(speed)*IMPACT_TRIM[kind];
    return sample(kind,kind==='cue'?gain*softCueTrim(strokeSpeed):gain);
  }
  function playPocket(speed) {return sample('pocket',pocketGain(speed));}

  // Called once per rendered frame. Impacts have priority over rolling.
  function updateRolling(balls) {
    if(!available()||!buffers.has('roll'))return;
    let speed=0;
    for(const b of balls){
      if(!b.active||b.pocket||b.state!=='rolling'||b.vy)continue;
      speed=Math.max(speed,Math.hypot(b.vx,b.vz));
    }
    const level=volume>0&&speed>.06?Math.min(1,(speed-.06)/2.44):0;
    const now=context.currentTime;
    if(!level){
      if(rolling&&!rolling.fading){
        rolling.fading=true;
        rolling.gain.gain.setTargetAtTime(0,now,.01);
        rolling.source.stop(now+.05);
      }
      return;
    }
    if(rolling?.fading)release(rolling,true);
    if(!rolling){
      if(voices.length>=budget)return;
      const source=context.createBufferSource();
      source.buffer=buffers.get('roll');
      // Matched rising zero crossings inside R01, outside its end fades.
      source.loop=true;
      source.loopStart=1803/44100;
      source.loopEnd=14154/44100;
      rolling=addVoice(source,0);
      if(!rolling)return;
    }
    rolling.gain.gain.setTargetAtTime(ROLL_MAX_GAIN*level,now,.025);
    rolling.source.playbackRate.setTargetAtTime(.9+.15*level,now,.05);
  }
  function stop() {for(const voice of [...voices])release(voice,true);}
  function setMuted(value) {muted=!!value;if(muted)stop();}
  function setVolume(value) {
    volume=Number.isFinite(value) ? Math.max(0,Math.min(1,value)) : 0;
    if(master&&!disposed)master.gain.value=0.24*volume;
    return volume;
  }
  function dispose() {
    if(disposed)return Promise.resolve();
    disposed=true;stop();buffers.clear();downloads.clear();decodes.clear();
    try {master?.disconnect();compressor?.disconnect();}catch {}
    try {return Promise.resolve(context?.close()).catch(()=>{});}catch {return Promise.resolve();}
  }
  return {prepare,unlock,play,playPocket,updateRolling,setMuted,setVolume,stop,dispose};
}
