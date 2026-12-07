import { Renderer } from './renderer.js';

const defaults = {
  bloom:{enabled:true,intensity:0.35}, ao:{enabled:true,intensity:0.55},
  reflections:{enabled:true,intensity:0.45}, fog:{enabled:false,intensity:0.2},
  grading:{enabled:true,intensity:0.3}, sharpen:{enabled:true,intensity:0.25},
  vignette:{enabled:false,intensity:0.25}
};
const labels = {bloom:'Bloom',ao:'MXAO · AO preview',reflections:'Screen-space reflections',fog:'Atmospheric fog',grading:'Color grading',sharpen:'Sharpen',vignette:'Vignette'};
let settings = structuredClone(defaults);
const controls = document.querySelector('#controls');
const renderer = new Renderer(document.querySelector('#preview'), document.querySelector('#gpuStatus'));

function renderControls(){
  controls.innerHTML='';
  for(const [key,value] of Object.entries(settings)){
    const section=document.createElement('div'); section.className='effect';
    const top=document.createElement('div'); top.className='effecttop';
    const name=document.createElement('strong'); name.textContent=labels[key];
    const toggle=document.createElement('input'); toggle.type='checkbox'; toggle.className='switch'; toggle.checked=value.enabled;
    toggle.addEventListener('change',()=>{value.enabled=toggle.checked;renderer.update(settings)});
    top.append(name,toggle);
    const rangeHead=document.createElement('div');rangeHead.className='rangehead';
    const label=document.createElement('span');label.textContent='Intensity';
    const number=document.createElement('b');number.textContent=value.intensity.toFixed(2);
    rangeHead.append(label,number);
    const range=document.createElement('input');range.type='range';range.min='0';range.max='1';range.step='0.01';range.value=value.intensity;
    range.addEventListener('input',()=>{value.intensity=Number(range.value);number.textContent=value.intensity.toFixed(2);renderer.update(settings)});
    section.append(top,rangeHead,range);controls.append(section);
  }
}
function apply(next){settings={...structuredClone(defaults),...next};renderControls();renderer.update(settings)}
document.querySelector('#reset').addEventListener('click',()=>apply(defaults));
document.querySelector('#save').addEventListener('click',()=>{
  const blob=new Blob([JSON.stringify({name:'RailEffects preset',version:1,effects:settings},null,2)],{type:'application/json'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='raileffects-preset.json';a.click();URL.revokeObjectURL(a.href);
});
document.querySelector('#load').addEventListener('change',async e=>{
  const file=e.target.files?.[0];if(!file)return;
  try{const data=JSON.parse(await file.text());apply(data.effects??data)}catch{alert('Invalid RailEffects preset JSON.')}
  e.target.value='';
});
renderControls();
renderer.init().then(()=>renderer.update(settings)).catch(err=>{
  document.querySelector('#gpuStatus').textContent=`WebGPU unavailable: ${err.message}`;
});
