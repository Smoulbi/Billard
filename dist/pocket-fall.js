// The rules commit to the pot at the cloth edge. Only the detached ball
// continues here, in metres and seconds, with the velocity it had at entry.
import {getPockets,CORNER_CUT,SIDE_CUT,RADIUS,PHYSICS} from './physics.js?v=1.02';
import {pocketReferenceGeometry,pocketCollectorRadii} from './table-pocket-geometry.js?v=1.00';

export const BASKET_BOTTOM=-.302;
export const BASKET_TOP=-.18;
const rings=[[-.006,0],[-.035,.02],[-.078,.25],[-.126,.65],[BASKET_TOP,1]];

// Use the same tapered cross sections for the visible leather and contacts.
function makeBasket(p){
  const {rim,collectorCenter:center}=pocketReferenceGeometry(p,CORNER_CUT,SIDE_CUT,48);
  const {top,bottom}=pocketCollectorRadii(p,CORNER_CUT,SIDE_CUT,RADIUS);
  function ring(y,blend,radius){
    const points=rim.map(([x,z])=>{
      const dx=x-center.x,dz=z-center.z;
      const scale=1+blend*(radius/Math.hypot(dx,dz)-1);
      return [center.x+dx*scale,center.z+dz*scale];
    });
    const walls=points.map(([x,z],i)=>{
      const [x1,z1]=points[(i+1)%points.length];
      const dx=x1-x,dz=z1-z,len=Math.hypot(dx,dz);
      if(len<1e-10)return null; // duplicated ends of the two side arcs
      const scale=Math.sign((center.x-x)*dz-(center.z-z)*dx)/len;
      return {x,z,nx:dz*scale,nz:-dx*scale};
    });
    return {y,points,walls};
  }
  const throat=rings.map(([y,blend])=>ring(y,blend,top));
  const sections=[...throat,ring(BASKET_BOTTOM,1,bottom)];
  return {p,center,top,bottom,throat,sections};
}
export const baskets=getPockets().map(makeBasket);

export function createPocketFall(entry){
  let basket,closest=Infinity;
  for(const candidate of baskets){
    const d=Math.hypot(entry.x-candidate.center.x,entry.z-candidate.center.z);
    if(d<closest){closest=d;basket=candidate;}
  }
  return {...entry,basket,elapsed:0,done:false,hitBack:false,landed:false};
}

// A cloth edge supports the sphere along a radius from the lip to its
// centre. The opposite leather wall instead catches a fast ball above
// cloth height. Interpolate the wall planes as the bag narrows below it.
function contact(b){
  const {p,sections}=b.basket;
  let i=0;
  while(i<sections.length-2&&b.y<sections[i+1].y)i++;
  const a=sections[i],c=sections[i+1];
  const t=Math.max(0,Math.min(1,(a.y-b.y)/(a.y-c.y)));
  let depth=0,nx=0,ny=0,nz=0,lip=false;
  for(let j=0;j<a.walls.length;j++){
    const u=a.walls[j],v=c.walls[j];
    if(!u||!v)continue;
    const dx=u.nx+t*(v.nx-u.nx),dz=u.nz+t*(v.nz-u.nz);
    const d=(b.x-u.x-t*(v.x-u.x))*dx+(b.z-u.z-t*(v.z-u.z))*dz;
    if(d>=RADIUS-depth)continue;
    const edge=b.y>0&&dx*(p.sx||0)+dz*p.sz>=0;
    // At a grazing entry the lip can turn the ball along the rim. Keep
    // the committed centre inside even when a rear impact reverses it.
    if(edge&&d<.00025){
      b.x+=(.00025-d)*dx;b.z+=(.00025-d)*dz;
      const outward=Math.min(0,b.vx*dx+b.vz*dz);
      b.vx-=1.1*outward*dx;b.vz-=1.1*outward*dz;
    }
    // At vanishing entry speed the tiny inset resolves the unstable
    // equilibrium exactly above the edge (smaller than a cloth seam).
    const horizontal=edge?Math.max(.00025,d):d;
    const distance=edge?Math.hypot(horizontal,b.y):d;
    if(distance>=RADIUS-depth)continue;
    depth=RADIUS-distance;lip=edge;
    const scale=edge?horizontal/distance:1;
    nx=dx*scale;ny=edge?b.y/distance:0;nz=dz*scale;
  }
  if(depth<=0)return;
  b.x+=depth*nx;b.y+=depth*ny;b.z+=depth*nz;
  const normal=b.vx*nx+b.vy*ny+b.vz*nz;
  if(normal>=0)return;
  // Low restitution leather. The rounded rear deflects some momentum
  // downwards, keeping hard entries inside the basket after capture.
  const impulse=-(lip?1:1.28)*normal;
  b.vx+=impulse*nx;b.vy+=impulse*ny;b.vz+=impulse*nz;
  if(!lip){
    if(b.y>0)b.vy+=.34*normal;
    if(b.y>0)b.hitBack=true;
    // Deformation of the leather dissipates rolling energy too, so a
    // spinning ball cannot orbit the narrow collector indefinitely.
    const loss=Math.exp(-.14*impulse);
    b.vx*=loss;b.vz*=loss;
    b.wx*=loss;b.wy*=loss;b.wz*=loss;
  }
  // Coulomb-limited slip at the contact point of a solid sphere.
  const vn=b.vx*nx+b.vy*ny+b.vz*nz;
  const sx=b.vx-vn*nx-RADIUS*(b.wy*nz-b.wz*ny);
  const sy=b.vy-vn*ny-RADIUS*(b.wz*nx-b.wx*nz);
  const sz=b.vz-vn*nz-RADIUS*(b.wx*ny-b.wy*nx);
  const friction=Math.min(2/7,(lip ? .2 : .12)*impulse/(Math.hypot(sx,sy,sz)||1));
  b.vx-=friction*sx;b.vy-=friction*sy;b.vz-=friction*sz;
  const torque=2.5*friction/RADIUS;
  b.wx+=torque*(ny*sz-nz*sy);
  b.wy+=torque*(nz*sx-nx*sz);
  b.wz+=torque*(nx*sy-ny*sx);
}

export function advancePocketFall(b,dt){
  if(b.done||dt<=0)return;
  const steps=Math.ceil(dt*Math.max(960,Math.hypot(b.vx,b.vz)/.003));
  const h=dt/steps;
  for(let i=0;i<steps&&!b.done;i++){
    const prevY=b.y;
    b.x+=b.vx*h;b.z+=b.vz*h;
    b.y+=b.vy*h-.5*PHYSICS.gravity*h*h;
    b.vy-=PHYSICS.gravity*h;
    b.rotX+=b.wx*h;b.rotY+=b.wy*h;b.rotZ+=b.wz*h;
    contact(b);
    if(!b.landed){
      b.vy=Math.min(b.vy,0);
      b.y=Math.min(prevY,b.y);
    }
    b.elapsed+=h;
    if(b.y<=BASKET_BOTTOM+RADIUS){
      b.y=BASKET_BOTTOM+RADIUS;
      if(b.landed)b.done=true;
      else{
        b.landed=true;b.vy*=-.12;b.vx*=.3;b.vz*=.3;
        b.wx*=.4;b.wy*=.4;b.wz*=.4;
      }
    }
    // A pathological entry must never lock a completed turn.
    if(b.elapsed>=1.2)b.done=true;
  }
}

export function pocketLight(y){
  // Approximate the shrinking solid angle of the lit opening, plus
  // absorption in the dark liner. The 3D shader works in linear colour.
  const depth=Math.max(0,RADIUS-y);
  return (1+(depth/.051)**2)**-1.8;
}
