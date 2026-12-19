import {cueColors} from './cue-style.js?v=1.01';

// Side profile in millimetres, from the bumper to the tip (cue-model.js).
// Cache the same illustration for the editor and the Canvas2D fallback.
export function drawCue(canvas,style){
  const colors=cueColors(style);
  const metal=colors.metal;
  canvas.width=2940;canvas.height=64;
  const ctx=canvas.getContext('2d');
  ctx.scale(2,2);ctx.translate(0,16);

  function section(x,end,r,s,color,finish){
    ctx.save();ctx.beginPath();
    if(finish==='tip'){
      ctx.moveTo(x,-r);ctx.bezierCurveTo(end+.9,-r*.6,end+.9,r*.6,x,r);
    }else if(finish==='bumper'){
      ctx.roundRect(x,-r,end-x,2*r,[4,0,0,4]);
    }else{
      ctx.moveTo(x,-r);ctx.lineTo(end,-s);ctx.lineTo(end,s);ctx.lineTo(x,r);
    }
    ctx.closePath();ctx.clip();ctx.fillStyle=color;ctx.fill();
    if(finish==='wrap'){
      ctx.lineWidth=.65;
      for(const sign of [-1,1]){
        ctx.strokeStyle=sign===1?'#ffffff30':'#00000055';
        ctx.beginPath();
        for(let i=x-20;i<end+20;i+=2.4){ctx.moveTo(i,-r);ctx.lineTo(i+sign*16,r);}
        ctx.stroke();
      }
    }
    if(finish==='wood'){
      ctx.lineWidth=.5;
      for(let i=0;i<32;i++){
        const t=Math.sin(i*37);
        ctx.strokeStyle=i%2?'#ffffff17':'#00000022';
        ctx.beginPath();ctx.moveTo(x,t*r);
        ctx.quadraticCurveTo((x+end)/2,t*r+Math.sin(i)*2,end,t*s);
        ctx.stroke();
      }
    }
    if(x===430&&colors.inlay){
      ctx.fillStyle=colors.inlay;ctx.beginPath();ctx.ellipse(565,0,120,1.6,0,0,2*Math.PI);ctx.fill();
    }
    // Shade the tapered profile in slices so the reflection follows the grain.
    const shine=finish==='metal'?'#ffffffed':finish==='wood'?'#ffffff70':'#ffffff32';
    const count=Math.ceil(Math.abs(r-s)*24)+1;
    for(let i=0;i<count;i++){
      const radius=r+(s-r)*(i+.5)/count;
      const shade=ctx.createLinearGradient(0,-radius,0,radius);
      for(const [at,tint] of [[0,'#0008'],[.16,'#fff2'],[.24,shine],[.36,'#fff1'],
        [.53,'#0000'],[.84,'#0009'],[.96,'#91bcce4d'],[1,'#0008']])shade.addColorStop(at,tint);
      ctx.fillStyle=shade;
      const step=(end-x)/count;
      const left=Math.round(x+i*step),right=Math.round(x+(i+1)*step);
      ctx.fillRect(left,-r,right-left,2*r);
    }
    ctx.restore();
  }
  section(0,25,15.6,15.6,'#171b1b','bumper');
  section(25,27,15.6,15.6,metal,'metal');
  section(27,158,15.6,15,colors.butt,'wood');
  section(158,160,15,15,metal,'metal');
  section(160,428,15,14,colors.wrap,'wrap');
  section(428,430,14,14,metal,'metal');
  section(430,718,14,10.5,colors.butt,'wood');
  section(718,720,10.5,10.5,metal,'metal');
  section(720,1456,10.5,6.3,colors.shaft,style.shaft==='carbon'?'matte':'wood');
  section(1456,1467.3,6.3,6.3,'#eee4c9','ivory');
  section(1467.3,1470,6.3,6.3,colors.tip,'tip');
}
