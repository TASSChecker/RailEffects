import previewShader from '../shaders/post.wgsl?raw';
import gameShader from '../shaders/game-post.wgsl?raw';

export class Renderer {
  constructor(canvas,status){this.canvas=canvas;this.status=status;this.settings={};this.video=null;}
  get hasGameSource(){return !!this.video;}
  setVideo(video){this.video=video;this.update(this.settings);}
  async init(){
    if(!navigator.gpu)throw new Error('WebGPU is unavailable. Update Windows and your GPU driver.');
    const adapter=await navigator.gpu.requestAdapter();if(!adapter)throw new Error('No compatible GPU adapter.');
    this.device=await adapter.requestDevice();this.context=this.canvas.getContext('webgpu');
    if(!this.context)throw new Error('Unable to create a WebGPU canvas context.');
    this.format=navigator.gpu.getPreferredCanvasFormat();
    this.context.configure({device:this.device,format:this.format,alphaMode:'opaque'});
    const previewModule=this.device.createShaderModule({code:previewShader});
    this.previewPipeline=this.device.createRenderPipeline({layout:'auto',vertex:{module:previewModule,entryPoint:'vs'},
      fragment:{module:previewModule,entryPoint:'fs',targets:[{format:this.format}]},primitive:{topology:'triangle-list'}});
    const gameModule=this.device.createShaderModule({code:gameShader});
    this.gamePipeline=this.device.createRenderPipeline({layout:'auto',vertex:{module:gameModule,entryPoint:'vs'},
      fragment:{module:gameModule,entryPoint:'fs',targets:[{format:this.format}]},primitive:{topology:'triangle-list'}});
    this.uniform=this.device.createBuffer({size:80,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST});
    this.previewBind=this.device.createBindGroup({layout:this.previewPipeline.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:this.uniform}}]});
    this.resize();new ResizeObserver(()=>this.resize()).observe(this.canvas);
    this.status.textContent='WebGPU ready · '+(adapter.info?.description||'GPU adapter');
    this.status.previousElementSibling?.style.setProperty('background','#4bd49a');
    this.draw();
  }
  resize(){
    const r=this.canvas.getBoundingClientRect();
    this.canvas.width=Math.max(1,Math.floor(r.width*devicePixelRatio));
    this.canvas.height=Math.max(1,Math.floor(r.height*devicePixelRatio));
    this.update(this.settings);
    const resolution=document.querySelector('#resolution');
    if(resolution)resolution.textContent=this.canvas.width+' × '+this.canvas.height;
  }
  update(s){
    this.settings=s||{};
    const keys=['bloom','ao','reflections','fog','grading','sharpen','vignette'];
    const v=[this.canvas.width,this.canvas.height,0,0];
    for(const k of keys){const effect=this.settings[k]||{enabled:false,intensity:0};v.push(effect.enabled?1:0,effect.intensity||0);}
    this.device?.queue.writeBuffer(this.uniform,0,new Float32Array(v));
  }
  draw=()=>{
    if(!this.device)return;
    const start=performance.now();
    const encoder=this.device.createCommandEncoder();
    const pass=encoder.beginRenderPass({colorAttachments:[{view:this.context.getCurrentTexture().createView(),clearValue:{r:.025,g:.04,b:.07,a:1},loadOp:'clear',storeOp:'store'}]});
    if(this.video&&this.video.readyState>=2){
      try{
        const external=this.device.importExternalTexture({source:this.video});
        const bind=this.device.createBindGroup({layout:this.gamePipeline.getBindGroupLayout(0),entries:[
          {binding:0,resource:{buffer:this.uniform}},{binding:1,resource:external}
        ]});
        pass.setPipeline(this.gamePipeline);pass.setBindGroup(0,bind);
      }catch(error){
        this.status.textContent='Capture texture error: '+error.message;
        this.video=null;pass.setPipeline(this.previewPipeline);pass.setBindGroup(0,this.previewBind);
      }
    }else{
      pass.setPipeline(this.previewPipeline);pass.setBindGroup(0,this.previewBind);
    }
    pass.draw(3);pass.end();this.device.queue.submit([encoder.finish()]);
    const frameTime=document.querySelector('#frameTime');
    if(frameTime)frameTime.textContent=(performance.now()-start).toFixed(2)+' ms';
    requestAnimationFrame(this.draw);
  };
}
