import test from 'node:test';
import assert from 'node:assert/strict';
import {RADIUS,makePhysicsBody,pocketSupportClearance,simulatePhysics,strikeBall} from '../dist/physics.js';
import {baskets,createPocketFall,advancePocketFall,pocketLight,BASKET_BOTTOM} from '../dist/pocket-fall.js';
import {cueElevation} from '../dist/cue-clearance.js';
import {powerToCueSpeed} from '../dist/power.js';
import {ShotReplay} from '../dist/shot-replay.js';

const dt=1/240;
function approach(basket,speed){
  const {center,p}=basket;
  const dx=p.kind==='side'?0:p.sx*Math.SQRT1_2,dz=p.kind==='side'?p.sz:p.sz*Math.SQRT1_2;
  const ball=makePhysicsBody(7,center.x-.06*dx,center.z-.06*dz);
  ball.vx=speed*dx;ball.vz=speed*dz;
  ball.wx=ball.vz/RADIUS;ball.wz=-ball.vx/RADIUS;
  let fall,pots=0,entries=0,firstStep=false;
  const onPocketEntry=body=>{
    assert.ok(body.active&&body.pocket);
    assert.equal(pots,0);
    entries++;firstStep=true;
  };
  const onPocket=(body,entry)=>{
    assert.equal(body.active,false);assert.equal(body.vx,0);
    assert.ok(Math.hypot(entry.wx,entry.wz)>0);
    assert.ok(Math.hypot(entry.rotX,entry.rotZ)>0);
    assert.ok(entry.y<=0&&entry.vy<=0);
    fall=createPocketFall(entry);pots++;
  };
  for(let i=0;i<120;i++){
    const checkLip=speed===.15&&firstStep;
    simulatePhysics([ball],dt,{onPocketEntry,onPocket});
    if(checkLip){
      assert.ok(ball.y<RADIUS&&ball.y>RADIUS-4.905*dt*dt,'the lip still supports a slow entry');
      firstStep=false;
    }
  }
  assert.equal(entries,1);
  assert.equal(pots,1);
  assert.equal(baskets.indexOf(fall.basket),baskets.indexOf(basket));
  return {ball,fall};
}

test('slow rolls tip around the lip, hard pots hit the rear and all six baskets collect the ball',()=>{
  for(const basket of baskets)for(const speed of [.15,1,4]){
    const {fall}=approach(basket,speed);
    const {x,z,rotX,rotZ}=fall;
    advancePocketFall(fall,dt);
    assert.ok(Math.hypot(fall.x-x,fall.z-z)>0);
    assert.ok(Math.hypot(fall.rotX-rotX,fall.rotZ-rotZ)>0);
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
  const callbacks={onPocket:(_,entry)=>fall=createPocketFall(entry),
    onLanding:()=>assert.fail('no cloth over a pocket')};
  simulatePhysics([ball],dt,callbacks);
  assert.ok(ball.pocket&&ball.vy<-1&&!fall);
  for(let i=0;i<15&&ball.active;i++)simulatePhysics([ball],dt,callbacks);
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
  simulatePhysics([b,flying],dt,{onPocketEntry:(_b,t)=>time=t});
  assert.ok(time>.002&&time<dt);
});

test('all six pockets can reject a hard shot without awarding a pot or hiding the ball',()=>{
  for(const {center,p} of baskets)for(const step of [1/120,dt,1/480]){
    const nx=p.sx?Math.SQRT1_2*p.sx:0,nz=p.sx?Math.SQRT1_2*p.sz:p.sz;
    const b=makePhysicsBody(0,center.x-.07*nx,center.z-.07*nz);
    b.vx=10*nx;b.vz=10*nz;b.wx=b.vz/RADIUS;b.wz=-b.vx/RADIUS;
    const balls=[b],events=[],replay=new ShotReplay(balls);
    const callbacks={
      onPocketEntry:()=>events.push('entry'),
      onPocketBack:()=>events.push('back'),
      onPocketReturn:()=>{
        assert.ok(b.active&&!b.pocket&&b.y>=RADIUS);
        assert.ok(b.vx*nx+b.vz*nz<0);
        assert.ok(Math.abs(b.vx*nz-b.vz*nx)<1e-6,'square shot returns on axis');
        events.push('return');
      },
      onPocket:()=>assert.fail('premature pot'),
      onOffTable:()=>assert.fail('false off-table foul')
    };
    for(let i=1;i<=.2/step;i++){
      simulatePhysics(balls,step,callbacks);
      replay.record(i*step,balls,false,[]);
    }
    assert.deepEqual(events,['entry','back','return']);
    assert.ok(replay.frames.every(f=>f.states[0].visible));
    assert.ok(replay.frames.some(({states:[s]})=>pocketSupportClearance(s.x,s.z)>0));
    assert.ok((center.x-b.x)*nx+(center.z-b.z)*nz>.15);
  }
});

test('a returned ball can still transfer momentum to a ball on the table',()=>{
  const b=makePhysicsBody(0,0,.62),target=makePhysicsBody(2,0,.46);
  b.vz=12;
  const events=[];
  for(let i=0;i<60;i++)simulatePhysics([b,target],dt,{
    onPocketReturn:()=>events.push('return'),
    onBallContact:()=>events.push('contact'),
    onPocket:()=>assert.fail('the cue ball returned to play')
  });
  assert.deepEqual(events,['return','contact']);
  assert.ok(target.vz<-.5);
});

test('a roll that dies on the lip stays supported until a second ball nudges it in',()=>{
  for(const {p,arcs} of baskets){
    const nx=p.sx?Math.SQRT1_2*p.sx:0,nz=p.sx?Math.SQRT1_2*p.sz:p.sz;
    const [arc]=arcs,x=arc.x-arc.radius*nx,z=arc.z-arc.radius*nz;
    const b=makePhysicsBody(3,x-.0003*nx,z-.0003*nz);
    b.vx=.02*nx;b.vz=.02*nz;b.wx=b.vz/RADIUS;b.wz=-b.vx/RADIUS;
    const pots=[],callbacks={onPocket:body=>pots.push(body.num)};
    for(let i=0;i<100;i++)simulatePhysics([b],dt,callbacks);
    assert.ok(b.active&&!b.pocket&&b.state==='stationary');
    assert.equal(pocketSupportClearance(b.x,b.z),0);
    assert.ok(Math.hypot(b.x-x,b.z-z)<.00015);
    assert.equal(pots.length,0);
    const cue=makePhysicsBody(0,x-.08*nx,z-.08*nz);
    cue.vx=.6*nx;cue.vz=.6*nz;
    const balls=[cue,b];
    for(let i=0;i<100;i++)simulatePhysics(balls,dt,callbacks);
    assert.deepEqual(pots,[3]);
  }
});

test('follow can take a returned ball back into the pocket, scoring only once',()=>{
  const b=makePhysicsBody(1,0,.627),events=[];
  b.vz=7;b.wx=b.vz/RADIUS;
  const callbacks={
    onPocketEntry:()=>events.push('entry'),
    onPocketReturn:()=>events.push('return'),
    onPocket:()=>events.push('pot')
  };
  for(let i=0;i<480;i++)simulatePhysics([b],dt,callbacks);
  assert.deepEqual(events,['entry','return','entry','pot']);
  assert.equal(b.active,false);
});

test('another ball can hit a ball tipping over the edge before its pot is confirmed',()=>{
  const front=makePhysicsBody(4,0,.644),cue=makePhysicsBody(0,0,.57);
  front.vz=.06;front.wx=front.vz/RADIUS;
  cue.vz=1;
  const events=[],balls=[cue,front];
  for(let i=0;i<80;i++)simulatePhysics(balls,dt,{
    onPocketEntry:b=>events.push('entry '+b.num),
    onBallContact:()=>{
      assert.ok(front.active&&front.pocket&&front.y<RADIUS);
      events.push('hit');
    },
    onPocket:b=>events.push('pot '+b.num)
  });
  assert.deepEqual(events,['entry 4','hit','pot 4']);
  assert.ok(cue.active&&!front.active);
});

test('a normal centre-table shot drops and a fast low hop meets the leather before the off-table boundary',()=>{
  const aim={x:0,z:1},spin={x:0,y:0};
  for(const power of [46,70]){
    const b=makePhysicsBody(0,0,0),balls=[b],events=[];
    const elevation=cueElevation(b,balls,aim,spin);
    strikeBall(b,aim,powerToCueSpeed(power),spin,{elevation});
    const callbacks={
      cushionModel:'reference-v069',
      onPocketEntry:ball=>{
        if(power===70)assert.ok(ball.y>RADIUS);
        events.push('entry');
      },
      onPocketBack:()=>events.push('back'),
      onPocketReturn:()=>events.push('return'),
      onPocket:()=>events.push('pot'),
      onOffTable:()=>assert.fail('the small hop does not clear the rail')
    };
    let moving=true;
    for(let i=0;i<2400&&moving;i++)moving=simulatePhysics(balls,dt,callbacks);
    assert.ok(!moving);
    assert.deepEqual(events,['entry','back',power===46?'pot':'return']);
    assert.equal(b.active,power===70);
  }
});
