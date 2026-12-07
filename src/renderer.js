import shader from '../shaders/post.wgsl?raw';

export class Renderer {
  constructor(canvas,status){this.canvas=canvas;this.status=status;this.settings={};}
  async init(){
    if(!navigator.gpu)throw new Error('This browser or GPU does not support WebGPU.');
    const adapter=await navigator.gpu.requestAdapter();if(!adapter)throw new Error('No compatible GPU adapter.');
    this.device=await adapter.requestDevice();this.context=this.canvas.getContext('webgpu');
    if(!this.context)throw new Error('Unable to create a WebGPU canvas context.');
    this.format=navigator.gpu.getPreferredCanvasFormat();
    this.context.configure({device:this.device,format:this.format,alphaMode:'opaque'});
    const module=this.device.createShaderModule({code:shader});
    this.pipeline=this.device.createRenderPipeline({layout:'auto',vertex:{module,entryPoint:'vs'},
      fragment:{module,entryPoint:'fs',targets:[{format:this.format}]},
      primitive:{topology:'triangle-list'}});
    this.uniform=this.device.createBuffer({size:80,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST});
    this.bind=this.device.createBindGroup({layout:this.pipeline.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:this.uniform}}]});
    this.resize();new ResizeObserver(()=>this.resize()).observe(this.canvas);
    this.status.textContent=`WebGPU ready · ${adapter.info?.description||'GPU adapter'}`;
    this.status.previousElementSibling?.style.setProperty('background','#4bd49a');
    this.draw();
  }
  resize(){
    const r=this.canvas.getBoundingClientRect();
    this.canvas.width=Math.max(1,Math.floor(r.width*devicePixelRatio));
    this.canvas.height=Math.max(1,Math.floor(r.height*devicePixelRatio));
    this.update(this.settings);
    document.querySelector('#resolution').textContent=`${this.canvas.width} × ${this.canvas.height}`;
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
    const t=performance.now();const encoder=this.device.createCommandEncoder();
    const pass=encoder.beginRenderPass({colorAttachments:[{view:this.context.getCurrentTexture().createView(),clearValue:{r:.025,g:.04,b:.07,a:1},loadOp:'clear',storeOp:'store'}]});
    pass.setPipeline(this.pipeline);pass.setBindGroup(0,this.bind);pass.draw(3);pass.end();
    this.device.queue.submit([encoder.finish()]);
    document.querySelector('#frameTime').textContent=`${(performance.now()-t).toFixed(2)} ms`;
    requestAnimationFrame(this.draw);
  };
}
