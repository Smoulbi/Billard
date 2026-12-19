import {getCushionSegments,NOSE_HEIGHT,RAIL_TOP} from './physics.js?v=1.04';

// Cross-sections in metres [setback from the nose, height above the cloth].
// The sloping underside clears the lower hemisphere at nose contact. The
// short fold at the foot closes the gap at the edge of the cloth mesh.
// Start at the rear foot so the fan closing each end stays inside the profile.
const basicCushionProfile=[
  [.049,-.001],[.0002,0],[.012,.003],[0,NOSE_HEIGHT],
  [.006,NOSE_HEIGHT+.002],[.040,RAIL_TOP-.001],[.048,RAIL_TOP],[.055,.028]
];
const pocketFacingProfile=[
  [.014,-.001],[.0002,0],[.010,.002],[0,NOSE_HEIGHT],
  [.002,NOSE_HEIGHT+.001],[.006,RAIL_TOP-.005],[.010,RAIL_TOP-.004],[.014,.033]
];

export function cushionRings(x0,z0,x1,z1,outX,outZ){
  const faces=getCushionSegments().filter(f=>f.kind==='facing');
  const matchFace=(x,z)=>faces.find(f=>
    Math.hypot(f.x0-x,f.z0-z)<1e-8);
  const start=matchFace(x0,z0),end=matchFace(x1,z1);
  if(!start||!end)throw new Error('Unconnected rail facing');
  const stations=[];
  const facing=(x,z,face)=>{
    // The collision reference normal is not the extrusion direction of a
    // rendered facing. Build the visual normal from its actual segment,
    // choosing the side behind the cushion rather than inside the opening.
    const dx=face.x1-face.x0,dz=face.z1-face.z0,length=Math.hypot(dx,dz);
    let nx=-dz/length,nz=dx/length;
    if(nx*outX+nz*outZ<0){nx=-nx;nz=-nz;}
    return {x,z,nx,nz,profile:pocketFacingProfile};
  };
  const miter=(x,z,face)=>{
    const f=facing(x,z,face),tx=-outZ,tz=outX;
    const dot=outX*f.nx+outZ*f.nz,denominator=tx*f.nx+tz*f.nz;
    if(Math.abs(denominator)<1e-8)throw new Error('Parallel visual rail/facing joint');
    return {points:basicCushionProfile.map(([distance,y],i)=>{
      const along=(pocketFacingProfile[i][0]-distance*dot)/denominator;
      return [x+outX*distance+tx*along,y,z+outZ*distance+tz*along];
    })};
  };
  if(start){
    stations.push(facing(start.x1,start.z1,start));
    stations.push(miter(x0,z0,start));
  }
  stations.push(miter(x1,z1,end));
  if(end){
    stations.push(facing(end.x1,end.z1,end));
  }
  return stations.map(s=>s.points||s.profile.map(([distance,y])=>[
    s.x+s.nx*distance,y,s.z+s.nz*distance]));
}
