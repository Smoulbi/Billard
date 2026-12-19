import * as THREE from './vendor/three.module.js';
import {RADIUS,LENGTH,WIDTH} from './physics.js?v=0.99';

const ivory='#f5f2e6';
const pigments=['#ffba08','#1242a7','#cf1d19','#60218f','#f35c09','#087145','#80122b'];
export const BALL_COLORS=[ivory,...pigments,'#0c0d11',...pigments];
const sphere=new THREE.SphereGeometry(RADIUS,56,40);
const finishes=new Map();

// SphereGeometry maps +Z and -Z to the quarter and three-quarter meridians.
// Print both medallions on the equator, inside the stripe, under one finish.
function ballPrint(num){
  const c=document.createElement('canvas');
  c.width=512;c.height=256;
  const ctx=c.getContext('2d');
  ctx.fillStyle=ivory;ctx.fillRect(0,0,512,256);
  ctx.fillStyle=BALL_COLORS[num];
  if(num>=9)ctx.fillRect(0,78,512,100);
  else ctx.fillRect(0,0,512,256);
  for(const x of [128,384]){
    ctx.beginPath();ctx.arc(x,128,40,0,2*Math.PI);ctx.fillStyle=ivory;ctx.fill();
    ctx.fillStyle='#111016';ctx.font='bold 62px Arial, sans-serif';
    ctx.textAlign='center';ctx.textBaseline='alphabetic';
    const mark=num===6||num===9;
    ctx.fillText(String(num),x,mark?146:150,60);
    if(mark)ctx.fillRect(x-14,152,28,4);
  }
  const map=new THREE.CanvasTexture(c);
  map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
  return map;
}

export function createBallMesh(num){
  // The set is bounded to 16 materials and one geometry, including replays,
  // training undo and successive racks. No overlapping shells or decals.
  if(!finishes.has(num)){
    finishes.set(num,new THREE.MeshPhysicalMaterial({
      ...(num?{map:ballPrint(num)}:{color:ivory}),
      roughness:.23,clearcoat:1,clearcoatRoughness:.095,envMapIntensity:1.15
    }));
  }
  const mesh=new THREE.Mesh(sphere,finishes.get(num));
  mesh.castShadow=true;mesh.receiveShadow=true;
  // Vary the initial tilt without consuming the random stream of the rack.
  mesh.rotation.set(-.98+.24*Math.cos(4*num),.2+.49*Math.sin(2*num),
    .55*Math.cos(3.6*num),'YXZ');
  return mesh;
}

// One instanced draw adds the soft occlusion directly below grounded balls.
// It stays on the cloth as the sphere rotates and fades as it lifts off.
export function createContactShadows(){
  const c=document.createElement('canvas');c.width=c.height=128;
  const ctx=c.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64);
  for(const [t,a] of [[0,.99],[.23,.94],[.45,.64],[.64,.20],[.83,.04],[1,0]])
    g.addColorStop(t,`rgba(0,7,12,${a})`);
  ctx.fillStyle=g;ctx.fillRect(0,0,128,128);
  const size=3.15*RADIUS;
  const mesh=new THREE.InstancedMesh(new THREE.PlaneGeometry(size,size).rotateX(-Math.PI/2),
    new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,
      depthWrite:false,toneMapped:false}),BALL_COLORS.length);
  mesh.frustumCulled=false;
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const matrix=new THREE.Matrix4();
  return {mesh,update(balls,replay){
    let count=0;
    for(const entry of replay?.meshes??balls){
      const ball=replay?entry:entry.mesh;
      const {x,y,z}=ball.position;
      if(!ball.visible||y<RADIUS-1e-6||Math.abs(x)>LENGTH||Math.abs(z)>WIDTH)continue;
      const scale=1-Math.max(0,y-RADIUS)/(1.5*RADIUS);
      if(scale<=0)continue;
      matrix.makeScale(scale,1,scale).setPosition(x,.00115,z);
      mesh.setMatrixAt(count++,matrix);
    }
    mesh.count=count;
    mesh.instanceMatrix.needsUpdate=true;
  }};
}

// Cache the top-down fallback at a fixed resolution so zoom and motion only
// need an image blit. All pigment and lighting stay inside the silhouette.
const sprites=new Map();
export function ballSprite(num){
  if(sprites.has(num))return sprites.get(num);
  const c=document.createElement('canvas');c.width=c.height=128;
  const ctx=c.getContext('2d');
  ctx.translate(64,64);
  ctx.beginPath();ctx.arc(0,0,64,0,2*Math.PI);ctx.clip();
  ctx.fillStyle=BALL_COLORS[num];ctx.fillRect(-64,-64,128,128);
  if(num>=9){
    ctx.fillStyle=ivory;
    for(const sign of [-1,1]){
      ctx.beginPath();ctx.moveTo(-64,sign*26);
      ctx.quadraticCurveTo(0,sign*50,64,sign*26);
      ctx.lineTo(64,sign*64);ctx.lineTo(-64,sign*64);ctx.fill();
    }
  }
  if(num){
    ctx.beginPath();ctx.arc(0,0,31,0,2*Math.PI);ctx.fillStyle=ivory;ctx.fill();
    ctx.fillStyle='#111016';ctx.font='bold 49px Arial, sans-serif';ctx.textAlign='center';
    ctx.fillText(String(num),0,17,48);
  }
  const shade=ctx.createRadialGradient(-15,-21,4,0,0,65);
  shade.addColorStop(0,'#ffffff28');shade.addColorStop(.45,'#ffffff00');
  shade.addColorStop(.83,'#09101e45');shade.addColorStop(1,'#021629b5');
  ctx.fillStyle=shade;ctx.fillRect(-64,-64,128,128);
  ctx.fillStyle='#ffffffce';
  for(const x of [-26,-7]){
    ctx.beginPath();ctx.ellipse(x,-41-.36*x,8,3,-.36,0,2*Math.PI);ctx.fill();
  }
  sprites.set(num,c);
  return c;
}
