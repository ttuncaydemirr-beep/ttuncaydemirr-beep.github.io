import * as T from '../ortak3d/vendor/three.module.min.js';

export function ortamDokusu() {
  // Procedural linear HDR: broad windows, soft fill, bright warm fixtures.
  const w=128,h=64, pixels=new Uint16Array(w*h*4);
  const lights=[[.19,.37,.06,.14,7,[1,.85,.70]],[.73,.38,.11,.17,5,[.69,.84,1]],[.53,.25,.20,.045,3.8,[1,.82,.62]]];
  for(let y=0;y<h;y++) for(let x=0;x<w;x++){
    const u=(x+.5)/w,v=(y+.5)/h, rgb=[.11+.26*(1-v),.09+.23*(1-v),.08+.22*(1-v)];
    for(const [lx,ly,sx,sy,power,c] of lights){
      const raw=Math.abs(u-lx),dx=Math.min(raw,1-raw)/sx,dy=(v-ly)/sy;
      const q=power*Math.exp(-(dx**4+dy**4));
      for(let k=0;k<3;k++)rgb[k]+=q*c[k];
    }
    const at=(y*w+x)*4;
    for(let k=0;k<3;k++)pixels[at+k]=T.DataUtils.toHalfFloat(rgb[k]);
    pixels[at+3]=T.DataUtils.toHalfFloat(1);
  }
  const result=new T.DataTexture(pixels,w,h,T.RGBAFormat,T.HalfFloatType);
  result.mapping=T.EquirectangularReflectionMapping;result.colorSpace=T.LinearSRGBColorSpace;
  result.minFilter=result.magFilter=T.LinearFilter;
  result.needsUpdate=true;
  return result;
}

export function yuzeyHaritalari(kind, repeat=[1,1]){
  const n=128, height=new Float32Array(n*n);
  const t=2*Math.PI;
  const wave=(u,v)=>Math.sin(t*(u+Math.sin(v*t*3)*.09));
  const fract=x=>x-Math.floor(x);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const u=x/n,v=y/n,grain=fract(Math.sin(x*127.1+y*311.7)*43758.5453)-.5;
    let z;
    if(kind==='wood')z=.25*wave(u*24,v)+.13*wave(u*63,v)+grain*.10;
    else if(kind==='stone')z=.13*wave(u*4+v*3,v)+.11*Math.sin(t*(u*13-v*7))+grain*.20;
    else if(kind==='metal')z=.24*Math.sin(t*x*.30)+grain*.11;
    else if(kind==='cloth')z=.25*Math.sin(t*x*.20)*Math.sin(t*y*.20)+grain*.14;
    else z=.16*Math.sin(t*x*.18)*Math.sin(t*y*.23)+grain*.25;
    height[y*n+x]=z;
  }
  const normal=new Uint8Array(n*n*4), rough=new Uint8Array(n*n*4);
  const at=(x,y)=>height[((y+n)%n)*n+(x+n)%n], byte=x=>Math.round(Math.max(0,Math.min(1,x))*255);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const a=(y*n+x)*4, dx=(at(x-1,y)-at(x+1,y))*.74,dy=(at(x,y-1)-at(x,y+1))*.74, len=Math.hypot(dx,dy,1);
    normal.set([byte(.5+.5*dx/len),byte(.5+.5*dy/len),byte(.5+.5/len),255],a);
    const r=byte(.82+height[y*n+x]*.37);rough.set([r,r,r,255],a);
  }
  function map(p){
    const d=new T.DataTexture(p,n,n);d.wrapS=d.wrapT=T.RepeatWrapping;
    d.repeat.set(...repeat);d.magFilter=T.LinearFilter;d.minFilter=T.LinearMipmapLinearFilter;
    d.generateMipmaps=true;d.needsUpdate=true;
    return d;
  }
  return {normalMap:map(normal),roughnessMap:map(rough)};
}

const vertices=`
varying vec2 uv0;
void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}
`;
const pixels=`
uniform sampler2D frameColor, frameDepth;uniform vec2 px;
uniform float aoEnabled, cameraNear, cameraFar;varying vec2 uv0;
#include <packing>
float viewDepth(vec2 uv){return -perspectiveDepthToViewZ(texture2D(frameDepth,uv).r,cameraNear,cameraFar);}
vec3 br(vec2 uv){vec3 c=texture2D(frameColor,uv).rgb;return c*smoothstep(.72,2.0,max(c.r,max(c.g,c.b)));}
float luma(vec3 c){return dot(c,vec3(.299,.587,.114));}
void main(){
  vec2 q=uv0; vec3 c=texture2D(frameColor,q).rgb;
  vec3 a=texture2D(frameColor,q+vec2(px.x,0.)).rgb,b=texture2D(frameColor,q-vec2(px.x,0.)).rgb;
  vec3 d=texture2D(frameColor,q+vec2(0.,px.y)).rgb,e=texture2D(frameColor,q-vec2(0.,px.y)).rgb;
  float contrast=max(max(abs(luma(a)-luma(b)),abs(luma(d)-luma(e))),abs(luma(c)-.25*luma(a+b+d+e)));
  c=mix(c,.25*(a+b+d+e),.32*smoothstep(.07,.33,contrast));
  vec3 bloom=br(q)*.25; float ao=0.;
  float z=viewDepth(q);
  for(int i=0;i<8;i++){
    float angle=float(i)*.785398;vec2 ray=vec2(cos(angle),sin(angle));
    bloom+=.09375*br(q+ray*px*(3.5+float(i/4)*5.));
    if(aoEnabled>.5 && z<cameraFar*.75){
      float nearZ=viewDepth(q+ray*px*(4.+mod(float(i),2.)*3.));
      float delta=z-nearZ;
      ao+=smoothstep(.025,.20,delta)*(1.-smoothstep(.4,1.40,delta));
    }
  }
  float vignette=1.-.12*smoothstep(.20,.72,length(q-.5));
  c=(c*(1.-ao*.044)+bloom*.19)*vignette;
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

export function goruntuIsleme(renderer){
  if(!renderer.isWebGLRenderer || !renderer.capabilities.isWebGL2 || !renderer.extensions.has('EXT_color_buffer_float'))return null;
  const target=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthTexture:new T.DepthTexture(1,1)});
  const scene=new T.Scene(), camera=new T.Camera(), geo=new T.PlaneGeometry(2,2);
  const uniforms={frameColor:{value:target.texture},frameDepth:{value:target.depthTexture},px:{value:new T.Vector2(1,1)},aoEnabled:{value:1},cameraNear:{value:.08},cameraFar:{value:190}};
  const mat=new T.ShaderMaterial({uniforms,vertexShader:vertices,fragmentShader:pixels,depthTest:false,depthWrite:false});
  const plane=new T.Mesh(geo,mat);plane.frustumCulled=false;scene.add(plane);
  return {
    resize(w,h,dpr,high){const ratio=Math.min(dpr,high?1.85:1.35);const tw=Math.max(1,Math.round(w*ratio)),th=Math.max(1,Math.round(h*ratio));target.setSize(tw,th);uniforms.px.value.set(1/tw,1/th);uniforms.aoEnabled.value=high?1:0;},
    draw(src,cam){uniforms.cameraNear.value=cam.near;uniforms.cameraFar.value=cam.far;
      try{renderer.setRenderTarget(target);renderer.render(src,cam);}
      finally{renderer.setRenderTarget(null);}
      renderer.render(scene,camera);
    },
    dispose(){target.dispose();geo.dispose();mat.dispose();}
  };
}
