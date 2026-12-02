import {FOOT_SPOT_X} from './physics.js?v=0.97';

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
