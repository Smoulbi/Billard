// Compare displacement at equal apex travel, independent of video playback rate.
// Axes follow the rack (x toward the foot rail, z across it). Units: ball diameters.
import {trainingLayout} from '../dist/training.js';
import {RADIUS,FOOT_SPOT_X,makePhysicsBody,simulatePhysics,strikeBall} from '../dist/physics.js';

const diameter=2*RADIUS;
const tracked=[1,8,2,9,6,15];
function opening(seed,speed,offset,landmark) {
  let state=seed;
  const random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/2**32);
  const layout=trainingLayout('eight',random);
  const balls=layout.map(b=>makePhysicsBody(b.num,b.x,b.z));
  const dx=FOOT_SPOT_X-balls[0].x,dz=offset*diameter;
  const length=Math.hypot(dx,dz);
  strikeBall(balls[0],{x:dx/length,z:dz/length},speed);
  const idx=tracked.map(n=>balls.findIndex(b=>b.num===n));
  const positions=()=>idx.map(i=>[(balls[i].x-layout[i].x)/diameter,(balls[i].z-layout[i].z)/diameter]);
  let previous=positions();
  let apexRail=false;
  for(let step=0;step<1000;step++){
    simulatePhysics(balls,1/960,{cushionModel:'reference-v069',onRailContact:b=>{if(b.num===1)apexRail=true;}});
    if(apexRail||!balls[idx[0]].active)return null;
    const current=positions(),distance=Math.hypot(...current[0]);
    if(distance>=landmark){
      const before=Math.hypot(...previous[0]);
      const f=(landmark-before)/(distance-before);
      return current.map((p,i)=>p.map((v,j)=>previous[i][j]+f*(v-previous[i][j])));
    }
    previous=current;
  }
  return null;
}

// Fit only the direction of the apex at the late landmark. Other balls are held out.
const target=Math.atan2(117,-52);
function median(values) {
  const sorted=values.slice().sort((a,b)=>a-b);
  const middle=Math.floor(sorted.length/2);
  return sorted.length%2?sorted[middle]:(sorted[middle-1]+sorted[middle])/2;
}
for(const speed of [6,9,12]){
  let best;
  for(let k=-9;k<=9;k++){
    const offset=k/10;
    const shot=opening(421,speed,offset,5);
    if(!shot)continue;
    const [x,z]=shot[0],error=Math.abs(Math.atan2(z,x)-target);
    if(!best||error<best.error)best={offset,error};
  }
  if(!best)throw Error('No usable shot');
  for(const landmark of [1,5]){
    const samples=[];
    for(let seed=1;seed<=12;seed++){
      const shot=opening((seed*2654435761)>>>0,speed,best.offset,landmark);
      if(shot)samples.push(shot);
    }
    console.log({speed,offset:best.offset,landmark,n:samples.length,
      apexAngle:Math.round(median(samples.map(s=>Math.atan2(s[0][1],s[0][0])*180/Math.PI))),
      medianDisplacements:tracked.map((_,i)=>+median(samples.map(s=>Math.hypot(...s[i]))).toFixed(2))});
  }
}
