struct Params {
  width:f32, height:f32, pad0:f32, pad1:f32,
  bloom:f32, bloomAmount:f32, ao:f32, aoAmount:f32,
  reflections:f32, reflectionAmount:f32, fog:f32, fogAmount:f32,
  grading:f32, gradingAmount:f32, sharpen:f32, sharpenAmount:f32,
  vignette:f32, vignetteAmount:f32
};
@group(0) @binding(0) var<uniform> p:Params;
@group(0) @binding(1) var gameFrame:texture_external;

struct VOut { @builtin(position) pos:vec4f, @location(0) uv:vec2f };

@vertex fn vs(@builtin(vertex_index) i:u32)->VOut {
  var positions=array<vec2f,3>(vec2f(-1.,-1.),vec2f(3.,-1.),vec2f(-1.,3.));
  var o:VOut;
  o.pos=vec4f(positions[i],0.,1.);
  o.uv=positions[i]*.5+vec2f(.5);
  return o;
}

@fragment fn fs(i:VOut)->@location(0) vec4f {
  let uv=i.uv;
  let texel=1.0/max(vec2f(p.width,p.height),vec2f(1.0));
  var color=textureSampleBaseClampToEdge(gameFrame,uv).rgb;

  if(p.bloom>0.5) {
    let b0=textureSampleBaseClampToEdge(gameFrame,uv+vec2f(texel.x*2.0,0.0)).rgb;
    let b1=textureSampleBaseClampToEdge(gameFrame,uv-vec2f(texel.x*2.0,0.0)).rgb;
    let b2=textureSampleBaseClampToEdge(gameFrame,uv+vec2f(0.0,texel.y*2.0)).rgb;
    let b3=textureSampleBaseClampToEdge(gameFrame,uv-vec2f(0.0,texel.y*2.0)).rgb;
    let glow=max(((b0+b1+b2+b3)*0.25)-vec3f(0.68),vec3f(0.0));
    color+=glow*p.bloomAmount*1.7;
  }

  if(p.sharpen>0.5) {
    let n=textureSampleBaseClampToEdge(gameFrame,uv+vec2f(0.0,texel.y)).rgb;
    let s=textureSampleBaseClampToEdge(gameFrame,uv-vec2f(0.0,texel.y)).rgb;
    let e=textureSampleBaseClampToEdge(gameFrame,uv+vec2f(texel.x,0.0)).rgb;
    let w=textureSampleBaseClampToEdge(gameFrame,uv-vec2f(texel.x,0.0)).rgb;
    let sharp=color*1.35-(n+s+e+w)*0.0875;
    color=mix(color,sharp,p.sharpenAmount);
  }

  if(p.grading>0.5) {
    let luma=dot(color,vec3f(0.2126,0.7152,0.0722));
    let saturation=mix(1.0,1.18,p.gradingAmount);
    color=mix(vec3f(luma),color,saturation);
    color=(color-vec3f(0.5))*(1.0+0.12*p.gradingAmount)+vec3f(0.5);
    color=pow(max(color,vec3f(0.0)),vec3f(0.96,0.99,1.04));
  }

  if(p.fog>0.5) {
    let distanceMask=smoothstep(0.35,0.98,uv.y);
    color=mix(color,vec3f(0.62,0.70,0.78),distanceMask*p.fogAmount*0.22);
  }

  if(p.vignette>0.5) {
    let d=length((uv-vec2f(0.5))*vec2f(1.0,1.15));
    color*=1.0-smoothstep(0.25,0.78,d)*p.vignetteAmount*0.55;
  }

  // MXAO and SSR intentionally do not run on a color-only capture.
  // They need a game's depth/normal buffers; guessing them would be misleading.
  return vec4f(max(color,vec3f(0.0)),1.0);
}
