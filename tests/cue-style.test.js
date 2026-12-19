import test from 'node:test';
import assert from 'node:assert/strict';
import {cueStyle,cueColors,readCueStyles,saveCueStyles} from '../dist/cue-style.js';
import {createCueMaterials,applyCueStyle} from '../dist/cue-materials.js';
import {createCueModel} from '../dist/cue-model.js';

test('cue preferences only accept known finishes and preserve valid fields',()=>{
  const edited=cueStyle({butt:'jade',wrap:'__proto__',inlay:'plain',tip:['red'],shaft:'constructor',power:99});
  assert.deepEqual(edited,{...cueStyle(),butt:'jade',inlay:'plain'});
  assert.equal(cueColors(edited).inlay,null);
  assert.deepEqual(cueStyle(null),cueStyle());
});

test('both local players keep independent styles and storage failures are recoverable',t=>{
  const original=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
  t.after(()=>{
    if(original)Object.defineProperty(globalThis,'localStorage',original);
    else delete globalThis.localStorage;
  });
  const data=new Map();
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
    getItem:key=>data.get(key),setItem:(key,value)=>data.set(key,value)
  }});
  const styles=readCueStyles();
  styles[0].butt='ocean';styles[1].shaft='carbon';
  assert.equal(styles[1].butt,'walnut');
  assert.equal(saveCueStyles(styles),true);
  assert.deepEqual(readCueStyles(),styles);
  data.set([...data.keys()][0],'{');
  assert.deepEqual(readCueStyles(),[cueStyle(),cueStyle()]);
  Object.defineProperty(globalThis,'localStorage',{get(){throw Error('Storage disabled');}});
  assert.equal(saveCueStyles(styles),false);
  assert.deepEqual(readCueStyles(),[cueStyle(),cueStyle()]);
});

test('switching cue finishes reuses the geometry and texture maps and restores the original look',()=>{
  const materials=createCueMaterials();
  const cue=createCueModel(materials);
  const meshes=cue.children.map(mesh=>[mesh,mesh.geometry,mesh.material,mesh.material.map]);
  const palette=()=>Object.fromEntries(Object.entries(materials).map(([k,m])=>[k,m.color.getHex()]));
  const before=palette();
  const custom=cueStyle({butt:'plum',wrap:'wine',inlay:'gold',shaft:'carbon',tip:'red'});
  applyCueStyle(materials,custom);
  const after=palette();
  for(const key of ['butt','wrap','inlay','metal','shaft','tip'])assert.notEqual(before[key],after[key]);
  assert.equal(after.inlay,0xf2bf57);
  applyCueStyle(materials,{...custom,inlay:'plain'});
  assert.equal(cue.getObjectByName('curved-inlay-1').material.visible,false);
  applyCueStyle(materials,cueStyle());
  assert.equal(materials.inlay.visible,true);
  assert.equal(materials.shaft.roughness,.4);
  assert.deepEqual(palette(),before);
  for(const [mesh,geometry,material,map] of meshes){
    assert.equal(mesh.geometry,geometry);
    assert.equal(mesh.material,material);
    assert.equal(material.map,map);
    geometry.dispose();
  }
  for(const material of Object.values(materials)){material.map?.dispose();material.dispose();}
});
