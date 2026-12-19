// Shared dynamics above the lip and in the collection bag (metres, seconds).
import {getPockets,CORNER_CUT,SIDE_CUT,RADIUS,GRAVITY} from './table-dimensions.js?v=1.05';
import {pocketReferenceGeometry,pocketCollectorRadii} from './table-pocket-geometry.js?v=1.00';

export const BASKET_BOTTOM=-.302;
export const BASKET_TOP=-.18;
// Soft leather at the back of the opening. The lower bag keeps its bounce.
const THROAT_RESTITUTION=.08;
const rings=[[-.006,0],[-.035,.02],[-.078,.25],[-.126,.65],[BASKET_TOP,1]];

// Side openings join two circular arcs. Recover the axis of each arc
// from its chord and sagitta, so a square impact stays square regardless
// of the number of segments used to draw the basket.
function sideArc(points){
  const [x,z]=points[(points.length-1)/2];
  const half=points[0][0]-x,sag=z-points[0][1];
  const offset=(half*half+sag*sag)/(2*sag);
  return {x,z:z-offset,radius:Math.abs(offset)};
}

// Use the same tapered cross sections for the visible leather and contacts.
function makeBasket(p){
  const {rim,collectorCenter:center,openingCircle,nearLip,farLip}=pocketReferenceGeometry(p,CORNER_CUT,SIDE_CUT,48);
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
  const arcs=openingCircle?[openingCircle]:[sideArc(nearLip),sideArc(farLip)];
  return {p,center,top,bottom,throat,sections,arcs};
}
export const baskets=getPockets().map(makeBasket);

function nearestBasket(entry){
  let basket,closest=Infinity;
  for(const candidate of baskets){
    const d=Math.hypot(entry.x-candidate.center.x,entry.z-candidate.center.z);
    if(d<closest){closest=d;basket=candidate;}
  }
  return basket;
}

export function createPocketFall(entry){
  return {...entry,basket:nearestBasket(entry),elapsed:0,done:false,
    hitBack:entry.hitBack??false,landed:false};
}

// Signed horizontal clearance from the closest edge of the opening.
function rimContact(b,basket){
  const {p,arcs}=basket;
  let d=Infinity,nx=0,nz=0;
  for(const arc of arcs){
    const dx=arc.x-b.x,dz=arc.z-b.z,r=Math.hypot(dx,dz);
    if(arc.radius-r>=d||r<1e-10)continue;
    d=arc.radius-r;nx=dx/r;nz=dz/r;
  }
  const lip=nx*(p.sx||0)+nz*p.sz>=0;
  return {d,nx,nz,lip};
}

// A cloth seam can support the last fraction of a millimetre of a very
// slow roll. Leave the centre on the supported side, free for the next hit.
function restOnLip(b,basket){
  if(Math.abs(b.y-RADIUS)>.0001||Math.hypot(b.vx,b.vy,b.vz,RADIUS*b.wx,RADIUS*b.wz)>=.032)return false;
  const {d,nx,nz,lip}=rimContact(b,basket);
  if(!lip||d>=.0007)return false;
  b.x-=(d+.00008)*nx;
  b.z-=(d+.00008)*nz;
  return true;
}

export function enterPocket(b){
  const basket=nearestBasket(b);
  if(restOnLip(b,basket))return false;
  b.pocket={basket,hitBack:false};
  b.state='pocket';
  return true;
}

function integrate(b,h){
  b.x+=b.vx*h;b.z+=b.vz*h;
  b.y+=b.vy*h-.5*GRAVITY*h*h;
  b.vy-=GRAVITY*h;
  b.rotX+=b.wx*h;b.rotY+=b.wy*h;b.rotZ+=b.wz*h;
}

// The same sphere remains in the multi-ball solver until its centre is
// below the cloth. A returning ball can still be airborne over the lip.
export function stepPocket(b,h){
  const state=b.pocket;
  if(state.hitBack)b.vy=Math.min(0,b.vy);
  integrate(b,h);
  const leaving=contact(b,state);
  // A real impact on the leather commits the fall, even with running
  // spin or a second ball arriving. Score only once below cloth level.
  if(state.hitBack){
    b.vy=Math.min(0,b.vy);
    if(b.y<=0)return 'pot';
    return;
  }
  if(restOnLip(b,state.basket))return 'rest';
  if(leaving){
    b.y=Math.max(RADIUS,b.y);
    if(b.y===RADIUS&&b.vy<0)b.vy=0;
    return 'return';
  }
  if(b.y<=0&&b.vy<=0)return 'pot';
}

// A cloth edge supports the sphere along a radius from the lip to its
// centre. The opposite leather wall instead catches a fast ball above
// cloth height. Interpolate the wall planes as the bag narrows below it.
function contact(b,state){
  const {p,sections}=state.basket;
  const rim=b.y>0?rimContact(b,state.basket):null;
  const leaving=rim?.lip&&rim.d<=0&&b.y>=RADIUS-.0001&&b.vx*rim.nx+b.vz*rim.nz<=0;
  let i=0;
  while(i<sections.length-2&&b.y<sections[i+1].y)i++;
  const a=sections[i],c=sections[i+1];
  const t=Math.max(0,Math.min(1,(a.y-b.y)/(a.y-c.y)));
  // Once caught, the front edge guides the sphere inward as it drops.
  // Use its cross-section at cloth height, so it cannot climb the lip
  // or jump sideways by a whole radius on the first frame.
  const caught=state.hitBack&&b.y>0;
  const clearance=caught?Math.sqrt(Math.max(0,RADIUS**2-b.y**2)):0;
  let depth=0,nx=0,ny=0,nz=0,lip=false;
  for(let j=0;j<a.walls.length;j++){
    const u=a.walls[j],v=c.walls[j];
    if(!u||!v)continue;
    const dx=u.nx+t*(v.nx-u.nx),dz=u.nz+t*(v.nz-u.nz);
    const d=(b.x-u.x-t*(v.x-u.x))*dx+(b.z-u.z-t*(v.z-u.z))*dz;
    const edge=b.y>0&&dx*(p.sx||0)+dz*p.sz>=0;
    if(d>=RADIUS-depth)continue;
    if(edge&&caught){
      if(clearance-d>depth){
        depth=clearance-d;lip=true;
        nx=dx;ny=0;nz=dz;
      }
      continue;
    }
    const horizontal=edge?Math.max(.00005,d):d;
    const distance=edge?Math.hypot(horizontal,b.y):d;
    if(distance>=RADIUS-depth)continue;
    depth=RADIUS-distance;lip=edge;
    const scale=edge?horizontal/distance:1;
    nx=dx*scale;ny=edge?b.y/distance:0;nz=dz*scale;
  }
  if(depth<=0)return leaving;
  // The wall planes also catch glancing contacts at the ends of the
  // leather. On the curved face use the smooth radial normal for the impulse.
  if(rim&&lip===rim.lip){
    const scale=Math.hypot(nx,nz);
    if(nx*rim.nx+nz*rim.nz>.999*scale){
      nx=rim.nx*scale;nz=rim.nz*scale;
    }
  }
  b.x+=depth*nx;b.y+=depth*ny;b.z+=depth*nz;
  // The upper return is slightly inclined towards the well.
  const rear=!lip&&b.y>0;
  if(rear){
    const slope=.023,scale=1/Math.hypot(1,slope);
    nx*=scale;nz*=scale;ny=-slope*scale;
  }
  const normal=b.vx*nx+b.vy*ny+b.vz*nz;
  if(normal>=0)return leaving&&lip;
  const restitution=lip ? 0 : rear ? THROAT_RESTITUTION : .28;
  const impulse=-(1+restitution)*normal;
  b.vx+=impulse*nx;b.vy+=impulse*ny;b.vz+=impulse*nz;
  if(rear)state.hitBack=true;
  if(!lip){
    const loss=Math.exp(-.14*impulse);
    b.vx*=loss;b.vz*=loss;
    b.wx*=loss;b.wy*=loss;b.wz*=loss;
  }
  // Coulomb-limited slip at the contact point of a solid sphere.
  const vn=b.vx*nx+b.vy*ny+b.vz*nz;
  const sx=b.vx-vn*nx-RADIUS*(b.wy*nz-b.wz*ny);
  const sy=b.vy-vn*ny-RADIUS*(b.wz*nx-b.wx*nz);
  const sz=b.vz-vn*nz-RADIUS*(b.wx*ny-b.wy*nx);
  const friction=Math.min(2/7,(lip ? .2 : rear ? .035 : .12)*impulse/(Math.hypot(sx,sy,sz)||1));
  b.vx-=friction*sx;b.vy-=friction*sy;b.vz-=friction*sz;
  const torque=2.5*friction/RADIUS;
  b.wx+=torque*(ny*sz-nz*sy);
  b.wy+=torque*(nz*sx-nx*sz);
  b.wz+=torque*(nx*sy-ny*sx);
  return leaving&&lip;
}

export function advancePocketFall(b,dt){
  if(b.done||dt<=0)return;
  const steps=Math.ceil(dt*Math.max(960,Math.hypot(b.vx,b.vz)/.003));
  const h=dt/steps;
  for(let i=0;i<steps&&!b.done;i++){
    const prevY=b.y;
    integrate(b,h);
    contact(b,b);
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
