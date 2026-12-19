import * as THREE from './vendor/three.module.js';

// A small, static studio capture supplies recognisable overhead reflections.
// It is generated once from local geometry, never fetched or recaptured per frame.
function createRoomEnvironment(renderer) {
  const room=new THREE.Scene();
  room.background=new THREE.Color().setRGB(.12,.14,.15);
  const shell=new THREE.Mesh(new THREE.BoxGeometry(12,7,10),
    new THREE.MeshBasicMaterial({color:new THREE.Color().setRGB(.053,.064,.08),side:THREE.BackSide}));
  room.add(shell);
  // Segmented light box and blue cloth return seen in polished resin.
  const bed=new THREE.Mesh(new THREE.PlaneGeometry(6,3),
    new THREE.MeshBasicMaterial({color:new THREE.Color().setRGB(.012,.19,.33)}));
  bed.rotation.x=-Math.PI/2;bed.position.y=-.48;room.add(bed);
  for(const z of [-.65,.65])for(const x of [-1.06,1.06]){
    const panel=new THREE.Mesh(new THREE.PlaneGeometry(1.95,.36),
      new THREE.MeshBasicMaterial({color:new THREE.Color().setRGB(12,11.9,11.6),side:THREE.DoubleSide}));
    panel.rotation.x=Math.PI/2;panel.position.set(x,2.4,z);room.add(panel);
  }
  const bounce=new THREE.Mesh(new THREE.PlaneGeometry(3.6,.9),
    new THREE.MeshBasicMaterial({color:new THREE.Color().setRGB(1.2,1.38,1.56),side:THREE.DoubleSide}));
  bounce.position.set(-4,1,0);bounce.rotation.y=Math.PI/2;room.add(bounce);
  const generator=new THREE.PMREMGenerator(renderer);
  try {
    return generator.fromScene(room,.012,.1,20,{size:128});
  } finally {
    generator.dispose();
    room.traverse(object=>{object.geometry?.dispose();object.material?.dispose();});
  }
}

export function configureSceneLighting(renderer,scene) {
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=.98;
  renderer.shadowMap.enabled=true;
  // PCF uses shadow.radius, unlike PCFSoft's fixed footprint. Keep one shadow map.
  renderer.shadowMap.type=THREE.PCFShadowMap;
  const environment=createRoomEnvironment(renderer);
  scene.environment=environment.texture;
  scene.environmentIntensity=.72;

  const hemisphere=new THREE.HemisphereLight(0xd3e5ff,0x183341,.78);
  scene.add(hemisphere);
  // A single downward cone gives the bed gentle falloff and projects
  // shadows away from the pool of light, including at the cushion noses.
  const main=new THREE.SpotLight(0xfffaf0,18,0,.78,.26,2);
  main.position.set(-.12,2.45,.12);main.castShadow=true;
  main.shadow.mapSize.set(2048,2048);
  main.shadow.camera.near=.5;main.shadow.camera.far=6;
  main.shadow.normalBias=.001;main.shadow.bias=-.00004;
  main.shadow.radius=4;
  scene.add(main);
  const fill=new THREE.DirectionalLight(0xe0f0ff,.48);
  fill.position.set(2,1.8,3);scene.add(fill);
  const edge=new THREE.DirectionalLight(0xe2e9eb,.33);
  edge.position.set(.7,1.8,-2.8);scene.add(edge);

  // The PMREM target intentionally lives as long as the scene; only the capture
  // geometries and generator are temporary. Call this when replacing the scene.
  return {dispose(){scene.environment=null;environment.dispose();
    for(const light of [hemisphere,main,fill,edge]){scene.remove(light);light.dispose?.();}}};
}
