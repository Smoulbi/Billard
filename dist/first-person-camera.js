// First-person aiming uses relative mouse travel, independently of table picking.
export function createFirstPersonView() {
  return {fine:false,locked:false,previousX:null,previousY:null,shot:null};
}
export function resetFirstPersonAim(view) {
  view.fine=false;view.locked=false;view.previousX=null;view.previousY=null;view.shot=null;
}
export function firstPersonYawDelta(view,deltaX) {
  return view.locked||!Number.isFinite(deltaX)?0:deltaX*(view.fine?0.00035:0.0035);
}
export function rotateFirstPersonAim(view, aim, deltaX) {
  if(view.locked||!Number.isFinite(deltaX))return {...aim};
  const angle=Math.atan2(aim.z,aim.x)+firstPersonYawDelta(view,deltaX);
  return {x:Math.cos(angle),z:Math.sin(angle)};
}
export function firstPersonPose(cue,aim,{height=.23,setback=.52,elevation=0,fov=60}={}) {
  // Raise the eyes over the shaft, pivoting around the white. Keep the
  // requested eye position whenever it already has a clear line of sight.
  const centre=.028575;
  const angle=Math.atan2(height-centre,setback);
  const minimum=(elevation+10)*Math.PI/180;
  if(elevation>0&&angle<minimum){
    const distance=Math.hypot(setback,height-centre);
    setback=distance*Math.cos(minimum);
    height=centre+distance*Math.sin(minimum);
  }
  const position={x:cue.x-aim.x*setback,y:height,z:cue.z-aim.z*setback};
  const pitch=Math.atan2(height-.035,setback+1.4);
  const toBall=Math.atan2(height-centre,setback);
  // At steep angles or high zoom, tilt the view down just enough to
  // keep the ball within the lower half of the frame.
  const required=toBall-fov*.24*Math.PI/180;
  const ahead=elevation>0&&required>pitch?(height-.035)/Math.tan(required)-setback:1.4;
  return {position,target:{x:cue.x+aim.x*ahead,y:.035,z:cue.z+aim.z*ahead}};
}
export function freezeFirstPersonShot(view,cue,aim,elevation=0) {
  view.shot={cue:{x:cue.x,z:cue.z},aim:{...aim},elevation};
}
export function currentFirstPersonPose(view,cue,aim,shooting,settings) {
  if(shooting&&view.shot){
    const shot=view.shot;
    return firstPersonPose(shot.cue,shot.aim,{...settings,elevation:shot.elevation});
  }
  return firstPersonPose(cue,aim,settings);
}

// Height is expressed in centimetres, like the live UI control.
export function adjustFirstPersonHeight(view, height, deltaY) {
  if(view.locked||!Number.isFinite(deltaY))return height;
  return Math.max(12,Math.min(50,height-deltaY*(view.fine?0.01:0.1)));
}
