// Stable preference keys. Only appearance is stored, never cue or shot physics.
export const CUE_PARTS={
  butt:{label:'Fût',view:'butt',options:{
    walnut:['Noyer','#3e2319'],ebony:['Ébène','#191c24'],cherry:['Acajou','#9d3726'],
    ocean:['Bleu océan','#165d96'],jade:['Jade','#107767'],plum:['Amarante','#742758']
  }},
  wrap:{label:'Poignée',view:'butt',options:{
    ink:['Graphite','#212627'],saddle:['Cognac','#a26032'],wine:['Bordeaux','#742436'],
    navy:['Bleu nuit','#1c3659'],pine:['Sapin','#184c42'],sand:['Sable','#d3b88f']
  }},
  shaft:{label:'Flèche',view:'full',options:{
    maple:['Érable','#e0ca9e'],ash:['Frêne','#f3e8cd'],honey:['Miel','#d99949'],
    amber:['Ambre','#aa6336'],smoke:['Gris fumé','#75797e'],carbon:['Noir carbone','#22252d']
  }},
  inlay:{label:'Incrustations',view:'butt',options:{
    pearl:['Nacre','#c8b995'],gold:['Or','#f2bf57'],silver:['Argent','#cad7de'],
    copper:['Cuivre','#e18c64'],turquoise:['Turquoise','#56ded2'],plain:['Sans motif',null]
  }},
  tip:{label:'Craie',view:'tip',options:{
    blue:['Bleu classique','#3f7494'],green:['Vert','#419673'],red:['Rouge','#af3d3b'],
    pink:['Rose','#d886a6'],purple:['Violet','#886bb6'],gray:['Gris','#a8abad']
  }}
};

export function cueStyle(input){
  return Object.fromEntries(Object.entries(CUE_PARTS).map(([key,{options}])=>{
    const value=input?.[key];
    return [key,typeof value==='string'&&Object.hasOwn(options,value)?value:Object.keys(options)[0]];
  }));
}

export function cueColors(style){
  const colors=Object.fromEntries(Object.entries(CUE_PARTS).map(([key,{options}])=>[key,options[style[key]][1]]));
  colors.metal=style.inlay==='pearl'||!colors.inlay?'#bcc2bd':colors.inlay;
  return colors;
}

const preferenceKey='frame.cues.v1';
export function readCueStyles(){
  let saved;
  try{saved=JSON.parse(localStorage.getItem(preferenceKey));}catch{/* Optional on private browsers. */}
  return [cueStyle(saved?.[0]),cueStyle(saved?.[1])];
}

export function saveCueStyles(styles){
  try{localStorage.setItem(preferenceKey,JSON.stringify(styles));return true;}
  catch{return false;}
}
