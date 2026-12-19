import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {cueElevation,contactSpin} from '../dist/cue-clearance.js';
import {LENGTH,WIDTH,RADIUS,NOSE_HEIGHT,RAIL_TOP,makePhysicsBody} from '../dist/physics.js';
import {CUE_FRONT_X,CUE_REAR_X,createCueModel} from '../dist/cue-model.js';
import {MAX_STROKE_PULL} from '../dist/mouse-stroke.js';
import {spinContactPoint} from '../dist/spin-target.js';
import {firstPersonPose,freezeFirstPersonShot,currentFirstPersonPose} from '../dist/first-person-camera.js';
import * as THREE from '../dist/vendor/three.module.js';

const distance=Math.sqrt(RADIUS**2-(NOSE_HEIGHT-RADIUS)**2);
const straight={x:1,z:0},centre={x:0,y:0};
const white=(x,z)=>makePhysicsBody(0,x,z);

test('the first-person view never clips or hides rail geometry',()=>{
  const game=readFileSync(new URL('../dist/game.js',import.meta.url),'utf8');
  assert.doesNotMatch(game,/railCutaway|clippingPlanes|clipIntersection/);
});

test('the shaft clears the nose and top of each cushion, with draw and follow',()=>{
  for(const [x,z,ax,az] of [[-LENGTH+distance,0,1,0],[LENGTH-distance,0,-1,0],
    [.3,-WIDTH+distance,0,1],[-.3,WIDTH-distance,0,-1]]){
    const cue=white(x,z),aim={x:ax,z:az};
    const angles=[-.78,0,.78].map(y=>{
      const spin={x:0,y},elevation=cueElevation(cue,[cue],aim,spin);
      const tilt=elevation*Math.PI/180;
      for(const [setback,height] of [[0,NOSE_HEIGHT],[.006,NOSE_HEIGHT+.002],[.042,RAIL_TOP]]){
        const clearance=(distance+setback)*Math.sin(tilt)+(RADIUS-height)*Math.cos(tilt)+y*.62*RADIUS;
        assert.ok(clearance>.0063,'clear the full tip, not just its axis');
      }
      return elevation;
    });
    assert.ok(angles[0]>angles[1]&&angles[1]>angles[2]);
    assert.ok(angles[1]>27&&angles[1]<33);
  }
});

test('oblique shots and actual pocket openings require less lift than a square shot over rubber',()=>{
  const cue=white(.4,-WIDTH+distance);
  const normal=cueElevation(cue,[cue],{x:0,z:1},centre);
  const oblique=cueElevation(cue,[cue],{x:Math.SQRT1_2,z:Math.SQRT1_2},centre);
  const throughPocket=cueElevation(white(0,cue.z),[],{x:0,z:1},centre);
  assert.ok(oblique<normal&&throughPocket<normal);
  assert.ok(throughPocket>0,'the rear cap still sits behind the opening');
  // A measured vertex on the bevel at the right side of the centre pocket.
  const lip=white(.03,-.633),az=1.9896753472735356;
  const aim={x:Math.cos(az),z:Math.sin(az)},spin={x:0,y:-.78};
  const tilt=cueElevation(lip,[],aim,spin)*Math.PI/180;
  const dx=.054893381-lip.x,dz=-.682863634-lip.z;
  const gap=-(aim.x*dx+aim.z*dz)*Math.sin(tilt)+(RADIUS-.043487575)*Math.cos(tilt)+spin.y*.62*RADIUS;
  assert.ok(Math.hypot(gap,aim.x*dz-aim.z*dx)>.0065);
});

test('a clear stroke respects the manual minimum and ignores balls in front, off-axis or pocketed',()=>{
  const cue=white(.8,0),front=makePhysicsBody(1,.9,0),side=makePhysicsBody(2,.65,.055);
  const gone=makePhysicsBody(3,.7,0);gone.active=false;
  for(const manual of [0,5,45,75])
    assert.equal(cueElevation(cue,[cue,front,side,gone],straight,centre,manual),manual);
  gone.active=true;
  const angle=cueElevation(cue,[cue,gone],straight,centre);
  assert.ok(angle>20&&angle<23);
  assert.equal(cueElevation(cue,[cue,gone],straight,centre,45),45);
  assert.ok(cueElevation(cue,[cue,gone],{x:0,z:1},centre)<5);
});

test('the 3D cue clears a touching ball, the tapered shaft and the entire pull stroke',()=>{
  const cue=white(.8,0),mesh=createCueModel({});
  const point=new THREE.Vector3();
  for(const d of [RADIUS*2,.15,.68,.85,1.12,1.4,1.72]){
    const block=makePhysicsBody(4,cue.x-d,0);
    for(const spin of [centre,{x:.55,y:-.5},{x:0,y:-.98}]){
      const elevation=cueElevation(cue,[cue,block],straight,spin);
      const tilt=elevation*Math.PI/180;
      const tip=spinContactPoint(cue,straight,contactSpin(spin),RADIUS,elevation);
      const center=new THREE.Vector3(block.x,block.y,block.z);
      for(const pull of [0,MAX_STROKE_PULL/2,MAX_STROKE_PULL]){
        mesh.position.set(tip.x,tip.y,tip.z);mesh.rotation.z=-tilt;
        mesh.translateX(-CUE_FRONT_X-pull);mesh.updateMatrixWorld(true);
        for(const part of mesh.children){
          const pos=part.geometry.attributes.position;
          for(let i=0;i<pos.count;i++){
            point.fromBufferAttribute(pos,i).applyMatrix4(part.matrixWorld);
            assert.ok(point.distanceTo(center)>RADIUS,'cue mesh crosses the object ball');
            assert.ok(point.y>0,'cue mesh goes below the cloth');
          }
        }
      }
    }
  }
  assert.equal(CUE_FRONT_X-CUE_REAR_X,1.47);
});

test('steep first-person shots keep the white framed above a solid rail until the camera moves',()=>{
  const cue=white(-LENGTH+distance,0);
  for(const elevation of [31,60,75])for(const fov of [35,60,85]){
    const settings={height:.12,fov,elevation};
    const pose=firstPersonPose(cue,straight,settings);
    const eye=Math.atan2(pose.position.y-RADIUS,cue.x-pose.position.x);
    const pitch=Math.atan2(pose.position.y-pose.target.y,pose.target.x-pose.position.x);
    assert.ok(eye>elevation*Math.PI/180);
    assert.ok(Math.abs(eye-pitch)<fov*Math.PI/360);
    const view={};
    freezeFirstPersonShot(view,cue,straight,elevation);
    assert.deepEqual(currentFirstPersonPose(view,white(0,0),{x:0,z:1},true,{...settings,elevation:0}),pose);
  }
});
