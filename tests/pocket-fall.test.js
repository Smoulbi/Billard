import test from 'node:test';
import assert from 'node:assert/strict';
import {RADIUS,makePhysicsBody,pocketSupportClearance,simulatePhysics} from '../dist/physics.js';
import {baskets,createPocketFall,advancePocketFall,pocketLight,BASKET_BOTTOM} from '../dist/pocket-fall.js';
import {ShotReplay} from '../dist/shot-replay.js';

const dt=1/240;
function approach(basket,speed){
  const {center,p}=basket;
  const dx=p.kind==='side'?0:p.sx*Math.SQRT1_2,dz=p.kind==='side'?p.sz:p.sz*Math.SQRT1_2;
  const ball=makePhysicsBody(7,center.x-.06*dx,center.z-.06*dz);
  ball.vx=speed*dx;ball.vz=speed*dz;
  ball.wx=ball.vz/RADIUS;ball.wz=-ball.vx/RADIUS;
  let fall,pots=0;
  const onPocket=(body,entry)=>{
    assert.equal(body.active,false);assert.equal(body.vx,0);
    assert.ok(Math.hypot(entry.wx,entry.wz)>0);
    assert.ok(Math.hypot(entry.rotX,entry.rotZ)>0);
    fall=createPocketFall(entry);pots++;
  };
  for(let i=0;i<80;i++)simulatePhysics([ball],dt,{onPocket});
  assert.equal(pots,1);
  assert.equal(fall.basket,basket);
  return {ball,fall};
}

test('slow rolls tip around the lip, hard pots hit the rear and all six baskets collect the ball',()=>{
  for(const basket of baskets)for(const speed of [.15,1,4,9]){
    const {fall}=approach(basket,speed);
    const {x,z,rotX,rotZ}=fall;
    advancePocketFall(fall,dt);
    assert.ok(Math.hypot(fall.x-x,fall.z-z)>0);
    assert.ok(Math.hypot(fall.rotX-rotX,fall.rotZ-rotZ)>0);
    if(speed===.15)assert.ok(fall.y>RADIUS-4.905*dt*dt,'the lip still supports a slow entry');
    let bounce=false;
    for(let i=0;i<240&&!fall.done;i++){
      advancePocketFall(fall,dt);
      assert.ok(pocketSupportClearance(fall.x,fall.z)>0);
      assert.ok(fall.y>=BASKET_BOTTOM+RADIUS&&fall.y<=RADIUS);
      if(fall.landed&&fall.vy>0)bounce=true;
    }
    assert.ok(fall.done&&bounce);
    if(speed>=4)assert.ok(fall.hitBack);
    if(speed===.15)assert.equal(fall.hitBack,false);
    assert.ok(pocketLight(fall.y)<.01);
  }
  assert.equal(pocketLight(RADIUS),1);
});

test('grazing entries with spin stay inside the well and settle without a timeout',()=>{
  for(const basket of baskets)for(const spin of [-1,1]){
    const {fall}=approach(basket,.3);
    const {vx,vz}=fall;
    fall.vx=vx-25*vz*spin;fall.vz=vz+25*vx*spin;
    fall.wy=spin*150;
    for(let i=0;i<240&&!fall.done;i++){
      advancePocketFall(fall,dt);
      assert.ok(pocketSupportClearance(fall.x,fall.z)>0);
    }
    assert.ok(fall.done&&fall.landed&&fall.elapsed<1);
  }
});

test('a descending jump keeps its incoming vertical speed without a cloth bounce',()=>{
  const {center}=baskets[3];
  const ball=makePhysicsBody(0,center.x,center.z);
  ball.y+=.001;ball.vy=-1;ball.wy=12;
  let fall;
  simulatePhysics([ball],dt,{onPocket:(_,entry)=>fall=createPocketFall(entry),
    onLanding:()=>assert.fail('no cloth over a pocket')});
  assert.ok(fall.vy<-1);
  assert.equal(fall.wy,12);
  advancePocketFall(fall,dt);
  assert.ok(fall.y<RADIUS-dt);
});

test('replay stores detached positions and spin, then hides the ball before respotting',()=>{
  const {ball,fall}=approach(baskets[5],1.2);
  const replay=new ShotReplay([{...ball,active:true}]);
  const q=[0,.6,0,.8];
  fall.mesh={quaternion:{toArray:()=>q.slice()}};
  advancePocketFall(fall,.05);
  replay.record(.05,[ball],true,[fall]);
  const {x,y,z}=fall;
  advancePocketFall(fall,.35);
  assert.ok(fall.done);
  replay.finish(.4,[ball],[]);
  ball.active=true;ball.x=-.76;
  assert.deepEqual(replay.sample(.05).after.states[0],{x,y,z,num:7,q,visible:true});
  assert.equal(replay.sample(.4).after.states[0].visible,false);
  assert.equal(replay.duration,.4);
});

test('capture offsets include elapsed substeps when another ball is airborne',()=>{
  const {center}=baskets[5];
  const b=makePhysicsBody(1,0,center.z-.052);
  b.vz=1;b.wx=1/RADIUS;
  const flying=makePhysicsBody(0,0,0);
  flying.vy=1.5;
  let time;
  simulatePhysics([b,flying],dt,{onPocket:(_b,_entry,t)=>time=t});
  assert.ok(time>.002&&time<dt);
});
