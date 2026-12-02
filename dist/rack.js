// Pooltool-inspired layout imperfections: https://github.com/ekiefl/pooltool/blob/main/pooltool/layouts.py
// This is a simulation convention, not an experimentally measured gap distribution.
import {FOOT_SPOT_X} from './physics.js?v=0.97';

const SPACING_FACTOR=1e-3;

export function imperfectRack(rows,numbers,radius,random=Math.random) {
  const virtualRadius=radius*(1+SPACING_FACTOR);
  const jitter=radius*SPACING_FACTOR;
  let index=0;
  return rows.flatMap((count,row)=>Array.from({length:count},(_,col)=>{
    const num=numbers[index++];
    // Keep the apex exactly on the foot spot. Every other ball can move within
    // its virtual circle; two such circles cannot produce overlapping balls.
    const angle=2*Math.PI*random(),offset=row===0?0:jitter*random();
    return {num,x:FOOT_SPOT_X+row*Math.sqrt(3)*virtualRadius+offset*Math.cos(angle),
      z:(col-(count-1)/2)*2*virtualRadius+offset*Math.sin(angle)};
  }));
}

// A tight rack is removed as a unit. Small alignment differences rotate
// the whole formation around its apex, preserving ball-to-ball contacts.
export function tightRack(rows,numbers,radius,random=Math.random) {
  const angle=(random()-.5)*Math.PI/180;
  const cos=Math.cos(angle),sin=Math.sin(angle);
  let index=0;
  return rows.flatMap((count,row)=>Array.from({length:count},(_,col)=>{
    const dx=row*Math.sqrt(3)*radius;
    const dz=(2*col-count+1)*radius;
    return {num:numbers[index++],x:FOOT_SPOT_X+dx*cos-dz*sin,z:dx*sin+dz*cos};
  }));
}
