'use strict';
// Orthographic ray / unit-sphere intersections. The texture stores LROC
// luminance plus the two tangent-plane gradients derived from LOLA heights.
const PI = Math.PI;
const vertex = `#version 300 es
void main() {
  vec2 uv = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(uv * 2.0 - 1.0,0.0,1.0);
}`;
const fragment = `#version 300 es
precision highp float;
uniform sampler2D atlas;
uniform vec4 view;
out vec4 color;
const float PI=3.14159265359;
void main(){
  vec2 p=2.*gl_FragCoord.xy/view.w-1.;
  float d=dot(p,p);
  if(d>=1.){color=vec4(0.);return;}
  float z=sqrt(1.-d);
  float s=sin(view.y), c=cos(view.y);
  vec3 n=vec3(p.x,p.y*c+z*s,z*c-p.y*s);
  float lon=atan(n.x,n.z);
  vec2 uv=vec2(.5+(lon+view.x)/(2.*PI),.5-asin(clamp(n.y,-1.,1.))/PI);
  vec3 data=texture(atlas,uv).rgb*255.;
  vec3 east=vec3(cos(lon),0.,-sin(lon));
  vec3 north=cross(n,east);
  vec3 normal=normalize(n+((data.g-128.)*east+(data.b-128.)*north)*.013);
  float a=sin(view.z);
  vec3 light=vec3(.826*a,-.564*a,cos(view.z));
  light.yz=mat2(c,-s,s,c)*light.yz;
  float facing=dot(light,n);
  float diffuse=max(0.,dot(light,normal))*smoothstep(-.09,.09,facing);
  float illum=sqrt(diffuse)*(.93+.22*(1.-z));
  float albedo=clamp((data.r-76.)*1.84,24.,255.);
  float rim=pow(1.-z,4.);
  vec3 shade=(vec3(.052,.065,.096)+illum*vec3(1.,.992,.98))*albedo;
  shade+=vec3(26.,28.,33.)*rim;
  color=vec4(shade/255.,1.);
}`;
function gpu(bitmap) {
  if(!self.OffscreenCanvas) return null;
  const target = new OffscreenCanvas(1,1);
  const gl = target.getContext('webgl2',{antialias:false,depth:false,stencil:false,powerPreference:'low-power'});
  if(!gl) return null;
  const program = gl.createProgram();
  for (const [kind,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
    const shader=gl.createShader(kind);
    gl.shaderSource(shader,source);
    gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const uniform=gl.getUniformLocation(program,'view');
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,bitmap);
  if(gl.getError()!==gl.NO_ERROR)return null;
  return ({yaw,tilt,sun,size})=>{
    if(target.width!==size){target.width=size;target.height=size}
    gl.viewport(0,0,size,size);
    gl.uniform4f(uniform,yaw,tilt,sun,size);
    gl.drawArrays(gl.TRIANGLES,0,3);
    if(gl.isContextLost() || gl.getError()!==gl.NO_ERROR) throw Error('Context lost');
    return target.transferToImageBitmap();
  };
}

// For devices without WebGL, cache the inverse projection while the Moon
// spins. Longitude is the only sampling offset that changes on those frames.
function software(pixels,w,h){
  let size, cachedTilt, cachedSun, rays, values;
  function project(dim,tilt,sun){
    if(size!==dim){size=dim;rays=new Float32Array(size*size*6);values=new Uint8ClampedArray(size*size*4)}
    cachedTilt=tilt;cachedSun=sun;
    const s=Math.sin(tilt),c=Math.cos(tilt),lx=.826*Math.sin(sun),ly=-.564*Math.sin(sun),lz=Math.cos(sun);
    const northY=ly*c+lz*s,northZ=lz*c-ly*s;
    for(let j=0,k=0;j<size;j++){
      const y=1-2*(j+.5)/size;
      for(let i=0;i<size;i++,k+=6){
        const x=2*(i+.5)/size-1,zz=1-x*x-y*y;
        if(zz<=0){rays[k]=-1;continue}
        const z=Math.sqrt(zz),Y=y*c+z*s,Z=z*c-y*s;
        const r=Math.sqrt(x*x+Z*Z)||1,co=Z/r,si=x/r;
        rays[k]=Math.min(h-1,Math.max(0,Math.floor((.5-Math.asin(Y)/PI)*h)))*w;
        rays[k+1]=(.5+Math.atan2(x,Z)/(2*PI))*w-.5;
        rays[k+2]=x*lx+y*ly+z*lz;
        rays[k+3]=lx*co-northZ*si;
        rays[k+4]=northY*r-(lx*si+northZ*co)*Y;
        rays[k+5]=1-z;
      }
    }
  }
  return ({yaw,tilt,sun,size:dim})=>{
    if(tilt!==cachedTilt||sun!==cachedSun||size!==dim) project(dim,tilt,sun);
    const offset=w*(yaw/(2*PI)+2);
    for(let k=0,idx=0;k<rays.length;k+=6,idx+=4){
      if(rays[k]<0)continue;
      const pos=rays[k+1]+offset, whole=Math.floor(pos),f=pos-whole;
      const l=(rays[k]+(whole&(w-1)))*4, r=(rays[k]+((whole+1)&(w-1)))*4;
      const base=pixels[l]+(pixels[r]-pixels[l])*f;
      const dx=(pixels[l+1]+(pixels[r+1]-pixels[l+1])*f-128)*.013;
      const dy=(pixels[l+2]+(pixels[r+2]-pixels[l+2])*f-128)*.013;
      const facing=rays[k+2], dot=(facing+dx*rays[k+3]+dy*rays[k+4])/Math.sqrt(1+dx*dx+dy*dy);
      const t=Math.max(0,Math.min(1,(facing+.09)/.18)), edge=rays[k+5],rim=edge*edge*edge*edge;
      const illumination=Math.sqrt(Math.max(0,dot)*t*t*(3-2*t))*(.93+.22*edge);
      const albedo=Math.max(24,Math.min(255,(base-76)*1.84));
      values[idx]=albedo*(.052+illumination)+26*rim;
      values[idx+1]=albedo*(.065+illumination*.992)+28*rim;
      values[idx+2]=albedo*(.096+illumination*.98)+33*rim;
      values[idx+3]=255;
    }
    return values;
  };
}
let renderGL,renderCPU,texture;
self.onmessage = ({data})=>{
  try {
    if(data.texture){
      texture=data.texture;
      try {renderGL=gpu(texture)} catch {renderGL=null}
      self.postMessage({ready:true,gpu:!!renderGL});
      return;
    }
    if(renderGL){
      try{
        const bitmap=renderGL(data);
        self.postMessage({bitmap,gpu:true},[bitmap]);
        return;
      }catch{ renderGL=null; }
    }
    if(!renderCPU){
      const {width,height}=texture;
      const ctx=new OffscreenCanvas(width,height).getContext('2d',{willReadFrequently:true});
      ctx.drawImage(texture,0,0);
      renderCPU=software(ctx.getImageData(0,0,width,height).data,width,height);
      texture.close();
    }
    const size=Math.min(data.size,720);
    const buf=renderCPU({...data,size}).slice();
    self.postMessage({buf,size,gpu:false},[buf.buffer]);
  }catch{self.postMessage({failed:true})}
};
