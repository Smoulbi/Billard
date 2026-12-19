import test from 'node:test';
import assert from 'node:assert/strict';
import {getPockets,makePhysicsBody,pocketSupportClearance,RADIUS,simulatePhysics} from '../dist/physics.js';

// Parallel rolling shots displaced in metres from the axis of each pocket.
// The same offsets are used on both jaws and do not scale with the cut.
function shoot(p,offset,speed){
  const side=p.kind==='side';
  const dx=side?0:p.sx/Math.SQRT2,dz=side?p.sz:p.sz/Math.SQRT2;
  const distance=side?.19:.25;
  const b=makePhysicsBody(1,p.x-distance*dx-offset*dz,p.z-distance*dz+offset*dx);
  b.vx=speed*dx;b.vz=speed*dz;b.wx=b.vz/RADIUS;b.wz=-b.vx/RADIUS;
  const contacts=[],balls=[b];
  let pots=0;
  const callbacks={
    cushionModel:'reference-v069',
    onRailContact:(_ball,_speed,_time,kind)=>contacts.push(kind),
    onPocket:ball=>{
      assert.ok(pocketSupportClearance(ball.x,ball.z)>0);
      pots++;
    },
    onEventLimit:()=>assert.fail('stuck at the jaw')
  };
  for(let i=0;i<Math.ceil((.46/speed+.35)*240)&&b.active;i++)simulatePhysics(balls,1/240,callbacks);
  assert.equal(pots,b.active?0:1);
  return {pots,contacts};
}

test('moderate off-centre rolls can enter all six pockets off either rounded jaw',()=>{
  for(const p of getPockets())for(const sign of [-1,1])for(const speed of [.75,1.6]){
    const {pots,contacts}=shoot(p,sign*(p.kind==='side'?.043:.036),speed);
    assert.equal(contacts[0],'facing');
    assert.equal(pots,1);
  }
});

test('the same line at high speed can rattle out, and wider misses still rebound',()=>{
  for(const p of getPockets())for(const sign of [-1,1]){
    const side=p.kind==='side';
    for(const [offset,speed] of [[side?.043:.036,3.8],[side?.051:.048,1.6]]){
      const {pots,contacts}=shoot(p,offset*sign,speed);
      assert.ok(contacts.length>0);
      assert.equal(pots,0);
    }
  }
});
