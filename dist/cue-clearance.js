// Minimum shaft angle in the vertical plane of the shot. All lengths in metres.
import {RADIUS,RAIL_TOP,CORNER_CUT,SIDE_CUT,PHYSICS,getPockets,getCushionSegments}
  from './physics.js?v=1.05';
import {MAX_STROKE_PULL} from './mouse-stroke.js?v=0.60';
import {cushionRings} from './cushion-shape.js?v=1.05';
import {cornerPocketInsertOutline,pocketCastingOutline,longRailCapEnds,shortRailCapEnds,RAIL_CAP_INNER_OFFSET} from './table-pocket-geometry.js?v=1.00';

const MARGIN=.001;
export const CAP_BEVEL=.007;
export const OUTER_RAIL=.172;
const BUTT=.0156;
const LENGTH=1.47;
const DEG=180/Math.PI;

// Build only the upper edges once, including the mitres and the open
// pocket mouths. A bounding rectangle would put rubber across the holes.
function upperEdges(){
  const edges=[];
  for(const {x0,z0,x1,z1,nx,nz,kind} of getCushionSegments()){
    if(kind!=='rail')continue;
    // Include the cap bevel, which starts a little in front of the wood.
    const inset=RAIL_CAP_INNER_OFFSET-CAP_BEVEL;
    const cap=x0===x1
      ?shortRailCapEnds(z0,z1).map(z=>[x0-nx*inset,RAIL_TOP,z])
      :longRailCapEnds(x0,x1).map(x=>[x,RAIL_TOP,z0-nz*inset]);
    edges.push(cap);
    const rings=cushionRings(x0,z0,x1,z1,-nx,-nz);
    for(const [i,ring] of rings.entries()){
      for(let j=3;j<=7;j++){
        if(j>3)edges.push([ring[j-1],ring[j]]);
        if(i)edges.push([rings[i-1][j],ring[j]]);
        if(i&&j>3)edges.push([rings[i-1][j-1],ring[j]]);
      }
    }
  }
  function outline(points){
    const top=points.map(([x,z])=>[x,RAIL_TOP,z]);
    for(let i=0;i<top.length;i++)edges.push([top[i],top[(i+1)%top.length]]);
  }
  for(const p of getPockets()){
    outline(bevelOutline(pocketCastingOutline(p,CORNER_CUT,OUTER_RAIL,SIDE_CUT)));
    if(p.kind==='corner')outline(cornerPocketInsertOutline(p,CORNER_CUT));
  }
  return edges;
}
// Extrusion expands each pocket cap past its nominal perimeter. Intersect
// the two outward offset edges at every vertex and bound the rounded
// bevel by its full width and height, including the mitred ends.
function bevelOutline(points){
  const normals=points.map(([x,z],i)=>{
    const [u,v]=points[(i+1)%points.length];
    const len=Math.hypot(u-x,v-z);
    return [(v-z)/len,(x-u)/len];
  });
  const area=points.reduce((sum,[x,z],i)=>{
    const [u,v]=points[(i+1)%points.length];
    return sum+x*v-z*u;
  },0);
  return points.map(([x,z],i)=>{
    const [a,b]=normals.at(i-1),[c,d]=normals[i];
    const scale=CAP_BEVEL*Math.sign(area)/Math.max(1,1+a*c+b*d);
    return [x+scale*(a+c),z+scale*(b+d)];
  });
}
const edges=upperEdges();

// Match the chalk limit used by getCueStrike, keeping the player's original
// input for the miscue calculation.
export function contactSpin(spin){
  const k=Math.min(1,PHYSICS.chalkedTipLimit/(.62*Math.hypot(spin.x,spin.y)));
  return {x:spin.x*k,y:spin.y*k};
}

// Upper envelope of the shaft, forearm and grip. Pulling back replaces
// each section with a thinner one, but the bumper reaches 30 cm farther.
function radiusAt(s){
  return Math.min(BUTT,.0063+.0075*s)+MARGIN;
}

export function cueElevation(cue,balls,aim,spin,manual=0){
  if(!cue?.active||manual>=75)return manual;
  const offset=contactSpin(spin);
  const side=.62*RADIUS*offset.x,vertical=.62*RADIUS*offset.y;
  const depth=Math.sqrt(RADIUS**2-side**2-vertical**2);
  const reach=depth+LENGTH+MAX_STROKE_PULL;
  let angle=manual/DEG;

  // s points from the white towards the player's hand, l across the shaft.
  // Distance above a point, perpendicular to the tilted cue, is
  // s*sin(angle) - h*cos(angle) + vertical. Solve for tangency directly.
  function clear(s,l,h,r){
    if(s<=0||s>reach+r||Math.abs(l)>=r)return;
    const rise=Math.sqrt(r*r-l*l)-vertical;
    if(rise<=-h)return;
    const length=Math.hypot(s,h);
    angle=Math.max(angle,Math.atan2(h,s)+Math.asin(Math.min(1,rise/length)));
  }

  for(const b of balls){
    if(!b.active||b.num===0)continue;
    const x=b.x-cue.x,z=b.z-cue.z;
    const s=-x*aim.x-z*aim.z;
    clear(s,z*aim.x-x*aim.z-side,(b.y??RADIUS)-RADIUS,RADIUS+radiusAt(s));
  }

  for(const [a,b] of edges){
    const x=a[0]-cue.x,z=a[2]-cue.z,dx=b[0]-a[0],dz=b[2]-a[2];
    const l=z*aim.x-x*aim.z-side,dl=dz*aim.x-dx*aim.z;
    const width=BUTT+MARGIN;
    if(Math.min(l,l+dl)>width||Math.max(l,l+dl)<-width)continue;
    const s=-x*aim.x-z*aim.z,ds=-dx*aim.x-dz*aim.z;
    if(Math.max(s,s+ds)<=0||Math.min(s,s+ds)>reach+width)continue;
    // Clip to the swept width before sampling. The 1 mm crosswise spacing
    // gives less than 0.03 mm chord error at the narrowest part of the tip.
    let lo=0,hi=1;
    if(Math.abs(dl)>1e-10){
      const t=-l/dl,pad=width/Math.abs(dl);
      lo=Math.max(0,t-pad);hi=Math.min(1,t+pad);
    }
    const n=Math.max(1,Math.ceil((hi-lo)*Math.max(Math.abs(dl)/.001,Math.abs(ds)/.04)));
    for(let i=0;i<=n;i++){
      const t=lo+(hi-lo)*i/n,back=s+ds*t;
      clear(back,l+dl*t,a[1]+(b[1]-a[1])*t-RADIUS,radiusAt(back));
    }
  }
  // With deep draw the thick end of a nearly level cue can graze the cloth.
  angle=Math.max(angle,Math.asin((BUTT+MARGIN-RADIUS-vertical)/1.2));
  if(angle<=manual/DEG)return manual;
  return Math.min(75,Math.ceil(angle*DEG*10)/10);
}
