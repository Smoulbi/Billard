import {CUE_PARTS,cueStyle} from './cue-style.js?v=1.01';
import {drawCue} from './cue-preview.js?v=1.01';

export function createCueEditor(dialog,{save,cancel}){
  const preview=dialog.querySelector('.cue-preview');
  const controls=dialog.querySelector('.cue-parts');
  const players=dialog.querySelectorAll('[data-player]');
  const views=dialog.querySelectorAll('[data-view]');
  let drafts,player;

  function zoom(view){
    preview.dataset.zoom=view;
    for(const button of views)button.setAttribute('aria-pressed',button.dataset.view===view);
  }

  const rows=Object.entries(CUE_PARTS).map(([key,part])=>{
    const row=document.createElement('div');
    row.className='cue-part';
    row.setAttribute('role','radiogroup');
    row.setAttribute('aria-label',part.label);
    const title=document.createElement('strong');
    title.textContent=part.label;
    const value=document.createElement('span');
    title.append(value);row.append(title);
    const inputs=Object.entries(part.options).map(([id,[label,color]])=>{
      const choice=document.createElement('label');
      choice.title=label;
      const input=document.createElement('input');
      input.type='radio';input.name='cue-'+key;input.value=id;
      input.setAttribute('aria-label',label);
      const swatch=document.createElement('span');
      if(color)swatch.style.setProperty('--swatch',color);
      choice.append(input,swatch);row.append(choice);
      input.addEventListener('change',()=>{
        drafts[player][key]=id;
        zoom(part.view);render();
      });
      return input;
    });
    controls.append(row);
    return {key,part,value,inputs};
  });

  function render(){
    const style=drafts[player];
    for(const button of players)button.setAttribute('aria-pressed',Number(button.dataset.player)===player);
    for(const {key,part,value,inputs} of rows){
      value.textContent=part.options[style[key]][0];
      for(const input of inputs)input.checked=input.value===style[key];
    }
    drawCue(preview.querySelector('canvas'),style);
  }

  for(const button of views)button.addEventListener('click',()=>zoom(button.dataset.view));
  for(const button of players)button.addEventListener('click',()=>{
    player=Number(button.dataset.player);render();
  });
  for(const button of dialog.querySelectorAll('[data-cancel]'))button.addEventListener('click',cancel);
  dialog.querySelector('[data-reset]').addEventListener('click',()=>{
    drafts[player]=cueStyle();zoom('full');render();
  });
  dialog.querySelector('[data-save]').addEventListener('click',()=>save(drafts));
  return function edit(styles,current){
    drafts=styles.map(cueStyle);player=current;
    controls.scrollTop=0;zoom('full');render();
  };
}
