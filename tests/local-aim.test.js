import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {createMouseStroke,moveMouseStroke} from '../dist/mouse-stroke.js';
import {createAimSmoothing,resetAimSmoothing} from '../dist/aim-smoothing.js';

const source=readFileSync(new URL('../dist/game.js',import.meta.url),'utf8');

function fixture(){
  const classes=new Set();
  const stage={classList:{add:name=>classes.add(name),remove:(...names)=>names.forEach(name=>classes.delete(name))}};
  const aim={x:1,z:0},hidden={hidden:true},noop=()=>{};
  const ctx={el:{gameCanvas:{closest:()=>stage,focus:noop},matchOverlay:hidden,decisionOverlay:hidden,victoryOverlay:hidden},
    cameraMode:'first-person',powerInputMode:'mouse',gamePaused:false,replayPlayback:null,training:null,
    match:null,fallbackCtx:null,placementMode:false,needsCuePlacement:false,shotActive:false,shotCameraTransition:null,
    aimActive:false,skipAimDelta:false,aim,aimSmoothing:createAimSmoothing(aim),firstPerson:{locked:true},
    setPower:noop,refreshPlacementUI:noop,updateVisuals:noop,resetAimSmoothing,createMouseStroke,performance:{now:()=>1}};
  const code=source.slice(source.indexOf('function releaseAimMouse()'),source.indexOf('function refreshPowerInput()'));
  runInNewContext(code,ctx);
  return {ctx,classes};
}

test('first-person aim, spin and stroke work with no browser lock API',()=>{
  const {ctx,classes}=fixture();
  ctx.captureAimMouse();
  assert.ok(ctx.aimActive&&classes.has('is-aiming')&&!ctx.firstPerson.locked);
  ctx.toggleSpinSelection();
  assert.equal(ctx.strokePhase,'spin');
  ctx.toggleSpinSelection();
  assert.equal(ctx.strokePhase,'aim');
  ctx.beginMouseStroke();
  assert.equal(ctx.strokePhase,'stroke');
  ctx.releaseAimMouse();
  assert.ok(!ctx.aimActive&&ctx.firstPerson.locked&&!classes.size);
  assert.equal(ctx.mouseStroke,null);
});

test('repositioning and leaving the table discard an armed stroke without changing aim',()=>{
  const {ctx}=fixture();
  ctx.captureAimMouse();ctx.beginMouseStroke();
  moveMouseStroke(ctx.mouseStroke,75,30);
  assert.ok(ctx.mouseStroke.armed);
  ctx.interruptAimMovement();
  assert.equal(ctx.mouseStroke.pull,0);
  assert.ok(!ctx.mouseStroke.armed&&ctx.aimActive);
  for(const time of [40,60,80])assert.equal(moveMouseStroke(ctx.mouseStroke,-30,time),null);
  assert.equal(ctx.aim.x,1);assert.equal(ctx.aim.z,0);
});

test('active shots, overlays and placement cannot start local aim',()=>{
  for(const field of ['gamePaused','shotActive','placementMode','needsCuePlacement','replayPlayback']){
    const {ctx,classes}=fixture();
    ctx[field]=true;ctx.captureAimMouse();
    assert.ok(!ctx.aimActive&&!classes.size);
  }
  const {ctx}=fixture();ctx.el.matchOverlay.hidden=false;
  ctx.captureAimMouse();assert.ok(!ctx.aimActive);
});
