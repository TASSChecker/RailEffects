import { Renderer } from './renderer.js';

const defaults = {
  bloom:{enabled:true,intensity:0.35}, ao:{enabled:false,intensity:0.55},
  reflections:{enabled:false,intensity:0.45}, fog:{enabled:false,intensity:0.2},
  grading:{enabled:true,intensity:0.3}, sharpen:{enabled:true,intensity:0.25},
  vignette:{enabled:false,intensity:0.25}
};
const labels = {bloom:'Bloom',ao:'MXAO · depth required',reflections:'SSR · depth required',fog:'Atmospheric tint',grading:'Color grading',sharpen:'Sharpen',vignette:'Vignette'};
let settings = structuredClone(defaults);
let captureStream = null;
const controls = document.querySelector('#controls');
const renderer = new Renderer(document.querySelector('#preview'), document.querySelector('#gpuStatus'));

function renderControls(){
  controls.innerHTML='';
  for(const [key,value] of Object.entries(settings)){
    const depthUnavailable=renderer.hasGameSource&&(key==='ao'||key==='reflections');
    const section=document.createElement('div'); section.className='effect';
    const top=document.createElement('div'); top.className='effecttop';
    const name=document.createElement('strong'); name.textContent=labels[key];
    if(depthUnavailable){name.classList.add('unavailable');name.title='This game capture exposes color only. A depth/normal buffer adapter is required.';}
    const toggle=document.createElement('input'); toggle.type='checkbox'; toggle.className='switch'; toggle.checked=value.enabled; toggle.disabled=depthUnavailable;
    toggle.addEventListener('change',()=>{value.enabled=toggle.checked;renderer.update(settings)});
    top.append(name,toggle);
    const rangeHead=document.createElement('div');rangeHead.className='rangehead';
    const label=document.createElement('span');label.textContent=depthUnavailable?'Unavailable without depth':'Intensity';
    const number=document.createElement('b');number.textContent=value.intensity.toFixed(2);
    rangeHead.append(label,number);
    const range=document.createElement('input');range.type='range';range.min='0';range.max='1';range.step='0.01';range.value=value.intensity;range.disabled=depthUnavailable;
    range.addEventListener('input',()=>{value.intensity=Number(range.value);number.textContent=value.intensity.toFixed(2);renderer.update(settings)});
    section.append(top,rangeHead,range);controls.append(section);
  }
}
function apply(next){settings={...structuredClone(defaults),...next};renderControls();renderer.update(settings)}
document.querySelector('#reset').addEventListener('click',()=>apply(defaults));
document.querySelector('#save').addEventListener('click',()=>{
  const blob=new Blob([JSON.stringify({name:'RailEffects preset',version:2,effects:settings},null,2)],{type:'application/json'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='raileffects-preset.json';a.click();URL.revokeObjectURL(a.href);
});
document.querySelector('#load').addEventListener('change',async e=>{
  const file=e.target.files?.[0];if(!file)return;
  try{const data=JSON.parse(await file.text());apply(data.effects??data)}catch{alert('Invalid RailEffects preset JSON.')}
  e.target.value='';
});

async function refreshCaptureSources(){
  const select=document.querySelector('#captureSource');
  select.innerHTML='';
  if(!window.railEffectsDesktop?.isDesktop){select.add(new Option('Desktop capture available in Windows app',''));return;}
  try{
    const sources=await window.railEffectsDesktop.listCaptureSources();
    for(const source of sources)select.add(new Option(source.name,source.id));
    if(!sources.length)select.add(new Option('No windows or screens found',''));
  }catch(error){select.add(new Option('Capture enumeration failed',''));document.querySelector('#captureStatus').textContent=error.message;}
}
async function startCapture(){
  const sourceId=document.querySelector('#captureSource').value;
  if(!sourceId){document.querySelector('#captureStatus').textContent='Select a game window or screen first.';return;}
  try{
    stopCapture(false);
    captureStream=await navigator.mediaDevices.getUserMedia({
      audio:false,
      video:{mandatory:{chromeMediaSource:'desktop',chromeMediaSourceId:sourceId,maxFrameRate:60}}
    });
    const video=document.createElement('video');
    video.muted=true;video.autoplay=true;video.playsInline=true;video.srcObject=captureStream;
    await video.play();
    renderer.setVideo(video);
    video.addEventListener('ended',()=>stopCapture());
    document.querySelector('#captureStatus').textContent='Live capture active · color-only source';
    document.querySelector('#canvasLabel').textContent='LIVE GAME CAPTURE · WEBGPU POST-PROCESSING';
    renderControls();
  }catch(error){
    stopCapture(false);
    document.querySelector('#captureStatus').textContent='Capture failed: '+error.message;
  }
}
function stopCapture(updateStatus=true){
  renderer.setVideo(null);
  if(captureStream){for(const track of captureStream.getTracks())track.stop();captureStream=null;}
  document.querySelector('#canvasLabel').textContent='SYNTHETIC TEST SCENE · NOT A GAME CAPTURE';
  if(updateStatus)document.querySelector('#captureStatus').textContent='Capture stopped · preview mode';
  renderControls();
}
document.querySelector('#startCapture').addEventListener('click',startCapture);
document.querySelector('#stopCapture').addEventListener('click',()=>stopCapture());
document.querySelector('#refreshCapture').addEventListener('click',refreshCaptureSources);

renderControls();
refreshCaptureSources();
renderer.init().then(()=>renderer.update(settings)).catch(err=>{
  document.querySelector('#gpuStatus').textContent='WebGPU unavailable: '+err.message;
});
