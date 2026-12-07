struct Params { width:f32, height:f32, pad0:f32, pad1:f32, bloom:f32, bloomAmount:f32, ao:f32, aoAmount:f32, reflections:f32, reflectionAmount:f32, fog:f32, fogAmount:f32, grading:f32, gradingAmount:f32, sharpen:f32, sharpenAmount:f32, vignette:f32, vignetteAmount:f32 };
@group(0) @binding(0) var<uniform> p:Params;
struct VOut { @builtin(position) pos:vec4f, @location(0) uv:vec2f };
@vertex fn vs(@builtin(vertex_index) i:u32)->VOut {
 var positions=array<vec2f,3>(vec2f(-1.,-1.),vec2f(3.,-1.),vec2f(-1.,3.));
 var o:VOut;o.pos=vec4f(positions[i],0.,1.);o.uv=positions[i]*.5+vec2f(.5);return o;
}
fn hash(v:vec2f)->f32{return fract(sin(dot(v,vec2f(127.1,311.7)))*43758.5453);}
@fragment fn fs(i:VOut)->@location(0) vec4f {
 let uv=i.uv;let t=0.5+0.5*sin(uv.x*8.0+uv.y*5.0);
 let horizon=1.0-smoothstep(.30,.78,uv.y);
 let sky=mix(vec3f(.035,.08,.15),vec3f(.28,.48,.68),1.0-uv.y);
 var c=mix(vec3f(.035,.055,.075),sky,horizon);
 c+=vec3f(.12,.08,.035)*pow(max(0.0,1.0-length((uv-vec2f(.72,.3))*vec2f(1.0,1.4))),12.0);
 if(p.bloom>0.5){c+=vec3f(.10,.08,.05)*pow(max(t,0.0),8.0)*p.bloomAmount;}
 let ridge=abs(uv.y-(.57+.045*sin(uv.x*17.0)+.02*sin(uv.x*39.0)));
 let mountain=1.0-smoothstep(.006,.018,ridge);
 c=mix(c,vec3f(.055,.09,.12),mountain*.85);
 let road=1.0-smoothstep(.02,.06,abs(uv.x-(.5+(uv.y-.7)*.35)));
 c=mix(c,vec3f(.11,.12,.13),road*.7);
 let grain=(hash(uv*p.width)-.5)*.012;c+=grain;
 if(p.ao>0.5){let edge=clamp(1.0-length((uv-.5)*vec2f(1.0,1.4))*p.aoAmount*.6,.55,1.0);c*=edge;}
 if(p.reflections>0.5){let refl=exp(-abs(uv.y-.76)*24.0)*smoothstep(.5,.9,uv.y);c=mix(c,c*vec3f(.68,.78,.9),refl*p.reflectionAmount);}
 if(p.fog>0.5){c=mix(c,vec3f(.55,.66,.72),smoothstep(.35,.95,uv.y)*p.fogAmount*.45);}
 if(p.grading>0.5){c=mix(c,pow(max(c,vec3f(0.)),vec3f(.92,1.0,1.08)),p.gradingAmount);}
 if(p.sharpen>0.5){c=mix(c,c+(c-vec3f(dot(c,vec3f(.299,.587,.114))))*.15,p.sharpenAmount);}
 if(p.vignette>0.5){c*=1.0-length((uv-.5)*vec2f(1.0,1.2))*p.vignetteAmount*.65;}
 return vec4f(max(c,vec3f(0.)),1.);
}
