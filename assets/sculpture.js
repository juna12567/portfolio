(function(){
"use strict";
const canvas=document.getElementById("sculpture"),poster=document.getElementById("poster"),
note=document.getElementById("glNote"),timecode=document.getElementById("timecode"),
reset=document.getElementById("resetView"),stage=document.getElementById("stage");
const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
let gl=null;
try{gl=canvas.getContext("webgl",{antialias:true,alpha:true})||canvas.getContext("experimental-webgl");}catch(e){gl=null;}
if(!gl){note.textContent="WebGL is unavailable here, so the poster frame is shown. All information remains available.";return;}

/* Matte carved material: warm key light, cool fill, amber rim, soft specular. */
const VS="attribute vec3 p;attribute vec3 n;attribute vec4 c;uniform mat4 m;varying vec3 vN;varying vec4 vC;varying vec3 vP;void main(){vec4 wp=m*vec4(p,1.0);vP=wp.xyz;vN=mat3(m)*n;vC=c;gl_Position=wp;}";
const FS=[
"precision mediump float;varying vec3 vN;varying vec4 vC;varying vec3 vP;",
"void main(){",
" vec3 N=normalize(vN);",
" vec3 L=normalize(vec3(-0.55,0.85,0.9));",
" vec3 F=normalize(vec3(0.8,-0.15,0.55));",
" vec3 V=normalize(vec3(0.0,0.0,1.0));",
" float key=max(dot(N,L),0.0);",
" float fill=max(dot(N,F),0.0)*0.22;",
" float hemi=0.30+0.18*max(N.y,0.0);",
" vec3 H=normalize(L+V);",
" float spec=pow(max(dot(N,H),0.0),64.0)*0.42;",
" float rim=pow(1.0-max(dot(N,V),0.0),3.0)*0.30;",
" float grad=0.92+0.10*clamp(vP.y*0.35+0.5,0.0,1.0);",
" vec3 col=vC.rgb*(hemi+0.85*key+fill)*grad",
"   +spec*vec3(1.0,0.85,0.58)+rim*vec3(0.85,0.55,0.22);",
" gl_FragColor=vec4(col,vC.a);",
"}"].join("\n");
function shader(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);return s;}
const prog=gl.createProgram();
gl.attachShader(prog,shader(gl.VERTEX_SHADER,VS));
gl.attachShader(prog,shader(gl.FRAGMENT_SHADER,FS));
gl.linkProgram(prog);
if(!gl.getProgramParameter(prog,gl.LINK_STATUS)){note.textContent="The 3D exhibit could not start, so the poster frame is shown.";return;}
gl.useProgram(prog);
const locP=gl.getAttribLocation(prog,"p"),locN=gl.getAttribLocation(prog,"n"),
locC=gl.getAttribLocation(prog,"c"),locM=gl.getUniformLocation(prog,"m");

const verts=[];
function pushTri(a,b,c,n,col,alpha){
  [a,b,c].forEach(v=>verts.push(v[0],v[1],v[2],n[0],n[1],n[2],
    col[0],col[1],col[2],alpha===undefined?1:alpha));
}
function sub(a,b){return [a[0]-b[0],a[1]-b[1],a[2]-b[2]];}
function cross(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];}
function norm(a){const l=Math.hypot(a[0],a[1],a[2])||1;return [a[0]/l,a[1]/l,a[2]/l];}
function face(a,b,c,col){pushTri(a,b,c,norm(cross(sub(b,a),sub(c,a))),col);}
function quad(a,b,c,d,col){face(a,b,c,col);face(a,c,d,col);}
function shade(col,f){return [Math.min(1,col[0]*f),Math.min(1,col[1]*f),Math.min(1,col[2]*f)];}
function mixWhite(col,f){return col.map(v=>v+(1-v)*f);}

/* Chamfered prism along a segment: octagonal cross-section so every edge
   catches a highlight instead of reading as a flat cut-out. */
function prism(x1,y1,x2,y2,z,thick,depth,col,extend){
  const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy)||1;
  const ux=dx/len,uy=dy/len,vx=-uy,vy=ux;
  const ext=(extend===undefined?thick*0.30:extend);
  const ax=x1-ux*ext,ay=y1-uy*ext,bx=x2+ux*ext,by=y2+uy*ext;
  const a=thick/2,b=depth/2,c=Math.min(a,b)*0.62;
  const ring=[[-a+c,b],[a-c,b],[a,b-c],[a,-b+c],[a-c,-b],[-a+c,-b],[-a,-b+c],[-a,b-c]];
  const A=ring.map(r=>[ax+vx*r[0],ay+vy*r[0],z+r[1]]);
  const B=ring.map(r=>[bx+vx*r[0],by+vy*r[0],z+r[1]]);
  for(let i=0;i<8;i++){
    const j=(i+1)%8;
    quad(A[i],B[i],B[j],A[j],col);
  }
  for(let i=1;i<7;i++){
    face(B[0],B[i],B[i+1],shade(col,0.92));
    face(A[0],A[i+1],A[i],shade(col,0.72));
  }
}
/* Faceted joint knob hiding segment seams, like a cast connector. */
function joint(x,y,z,r,depth,col){
  const px=[x+r,y,z],nx=[x-r,y,z],py=[x,y+r,z],ny=[x,y-r,z],
        pz=[x,y,z+depth/2],nz=[x,y,z-depth/2];
  [[py,pz,px],[py,nx,pz],[py,nz,nx],[py,px,nz],
   [ny,px,pz],[ny,pz,nx],[ny,nx,nz],[ny,nz,px]].forEach(f=>face(f[0],f[1],f[2],col));
}
function box(cx,cy,cz,w,h,d,col){
  const x0=cx-w/2,x1=cx+w/2,y0=cy-h/2,y1=cy+h/2,z0=cz-d/2,z1=cz+d/2;
  quad([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],col);
  quad([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],shade(col,0.7));
  quad([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],shade(col,0.85));
  quad([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],shade(col,0.8));
  quad([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],shade(col,1.08));
  quad([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],shade(col,0.6));
}

const bone=[0.92,0.86,0.74],amber=[0.88,0.57,0.17],rust=[0.66,0.29,0.17],
      metal=[0.135,0.125,0.11],metalHi=[0.21,0.19,0.165];

/* Soft contact shadow on the floor plane (drawn first, alpha gradient). */
(function shadow(){
  const cx=0,cy=-1.42,cz=0.18,rx=2.45,rz=0.62,seg=28;
  const center=[cx,cy,cz];
  for(let i=0;i<seg;i++){
    const a1=i/seg*Math.PI*2,a2=(i+1)/seg*Math.PI*2;
    const p1=[cx+Math.cos(a1)*rx,cy,cz+Math.sin(a1)*rz];
    const p2=[cx+Math.cos(a2)*rx,cy,cz+Math.sin(a2)*rz];
    const n=[0,1,0],dark=[0.02,0.018,0.015];
    verts.push(center[0],center[1],center[2],n[0],n[1],n[2],dark[0],dark[1],dark[2],0.55);
    verts.push(p1[0],p1[1],p1[2],n[0],n[1],n[2],dark[0],dark[1],dark[2],0);
    verts.push(p2[0],p2[1],p2[2],n[0],n[1],n[2],dark[0],dark[1],dark[2],0);
  }
})();

function letter(offset,segs,col){
  const pts=segs.map(s=>[offset+s[0]*0.90,s[1]*0.98,offset+s[2]*0.90,s[3]*0.98]);
  /* recessed back layer, darker, offset down-right: carved depth cue */
  pts.forEach(s=>prism(s[0]+0.045,s[1]-0.05,s[2]+0.045,s[3]-0.05,-0.30,0.215,0.34,shade(col,0.42)));
  /* main carved body */
  pts.forEach(s=>prism(s[0],s[1],s[2],s[3],0,0.215,0.64,col));
  /* joints */
  const seen={};
  pts.forEach(s=>{[[s[0],s[1]],[s[2],s[3]]].forEach(p=>{
    const k=p[0].toFixed(2)+","+p[1].toFixed(2);
    if(!seen[k]){seen[k]=1;joint(p[0],p[1],0,0.118,0.66,col);}
  });});
  /* lighter inset face line on the front, like a machined groove */
  pts.forEach(s=>prism(s[0],s[1],s[2],s[3],0.335,0.072,0.045,mixWhite(col,0.38),-0.02));
}
letter(-1.30,[[-.45,-.72,0,.78],[0,.78,.45,-.72],[-.27,-.08,.27,-.08]],bone);
letter(0,[[-.36,-.72,-.36,.78],[-.36,.78,.28,.78],[.28,.78,.40,.28],[.40,.28,-.36,.16]],amber);
letter(1.30,[[-.44,.78,0,.02],[.44,.78,0,.02],[0,.02,0,-.72]],rust);

/* Film-gate frame: chamfered rails, corner joints, perforations. */
prism(-2.18,1.04,2.18,1.04,-0.08,0.10,0.34,metal,0);
prism(-2.18,-0.94,2.18,-0.94,-0.08,0.10,0.34,metal,0);
prism(-2.18,-0.94,-2.18,1.04,-0.08,0.10,0.34,metal,0);
prism(2.18,-0.94,2.18,1.04,-0.08,0.10,0.34,metal,0);
[[-2.18,1.04],[2.18,1.04],[-2.18,-0.94],[2.18,-0.94]]
  .forEach(p=>joint(p[0],p[1],-0.08,0.085,0.38,metalHi));
for(let i=0;i<12;i++){
  const x=-1.98+i*0.36;
  box(x,1.04,0.10,0.11,0.045,0.02,shade(bone,0.75));
  box(x,-0.94,0.10,0.11,0.045,0.02,shade(bone,0.75));
}
for(let i=0;i<5;i++){
  const y=-0.58+i*0.36;
  box(-2.18,y,0.10,0.045,0.11,0.02,shade(bone,0.6));
  box(2.18,y,0.10,0.045,0.11,0.02,shade(bone,0.6));
}
/* Amber playhead with marker knob, riding in front of the gate. */
prism(1.86,-0.94,1.86,1.04,0.30,0.05,0.07,amber,0);
joint(1.86,1.04,0.30,0.085,0.10,amber);
joint(1.86,-0.94,0.30,0.07,0.10,amber);

/* Plinth: stacked slabs, timeline track, ticks, progress, feet. */
box(0,-1.30,-0.04,4.70,0.14,0.88,shade(metal,0.8));
box(0,-1.19,-0.03,4.45,0.10,0.74,metalHi);
box(0,-1.13,0,4.20,0.045,0.60,shade(metal,1.15));
box(-2.05,-1.40,0.30,0.34,0.07,0.34,shade(metal,0.65));
box(2.05,-1.40,0.30,0.34,0.07,0.34,shade(metal,0.65));
box(0,-1.19,0.345,4.15,0.030,0.02,shade(bone,0.55));
box(-1.15,-1.19,0.355,1.85,0.045,0.02,amber);
for(let i=0;i<=10;i++)
  box(-2.05+i*0.41,-1.16,0.345,0.028,i%5===0?0.15:0.085,0.02,i<=4?amber:shade(bone,0.8));

const buf=gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER,buf);
gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(verts),gl.STATIC_DRAW);
gl.enableVertexAttribArray(locP);gl.vertexAttribPointer(locP,3,gl.FLOAT,false,40,0);
gl.enableVertexAttribArray(locN);gl.vertexAttribPointer(locN,3,gl.FLOAT,false,40,12);
gl.enableVertexAttribArray(locC);gl.vertexAttribPointer(locC,4,gl.FLOAT,false,40,24);
gl.enable(gl.DEPTH_TEST);
gl.enable(gl.BLEND);
gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);

function mat4mul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s;}return o;}
function perspective(fov,asp,n,f){const t=1/Math.tan(fov/2);return new Float32Array([t/asp,0,0,0,0,t,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0]);}
function translate(x,y,z){return new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1]);}
function rotX(a){const c=Math.cos(a),s=Math.sin(a);return new Float32Array([1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1]);}
function rotY(a){const c=Math.cos(a),s=Math.sin(a);return new Float32Array([c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1]);}

let targetY=-0.34,rotYv=-0.34,targetX=0.07,rotXv=0.07,dragging=false,lastX=0,lastY=0,visible=true,raf=0;
function resize(){
  const r=stage.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,innerWidth<700?1.6:2);
  canvas.width=Math.max(1,Math.round(r.width*dpr));canvas.height=Math.max(1,Math.round(r.height*dpr));
  gl.viewport(0,0,canvas.width,canvas.height);
}
function draw(now){
  raf=0;
  rotYv+=(targetY-rotYv)*0.08;rotXv+=(targetX-rotXv)*0.08;
  const asp=canvas.width/canvas.height;
  let m=perspective(0.70,asp,0.1,50);
  m=mat4mul(m,translate(0,0.10,-5.85));
  m=mat4mul(m,rotX(rotXv));m=mat4mul(m,rotY(rotYv));
  gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.uniformMatrix4fv(locM,false,m);
  gl.drawArrays(gl.TRIANGLES,0,verts.length/10);
  const frames=Math.max(0,Math.round((rotYv+0.9)*36));
  timecode.textContent="00:00:"+String(Math.floor(frames/24)).padStart(2,"0")+":"+String(frames%24).padStart(2,"0");
  if(!reduced&&visible&&!document.hidden){
    if(!dragging)targetY+=Math.sin(now*0.00045)*0.00045;
    raf=requestAnimationFrame(draw);
  }
}
function start(){if(!raf&&visible)raf=requestAnimationFrame(draw);}
resize();poster.style.opacity="0";
note.textContent=reduced?"Reduced motion is on, so the sculpture is still. Drag or arrow keys still rotate it.":
"Interactive WebGL sculpture. Drag horizontally, use arrow keys, or reset the view.";
start();
addEventListener("resize",()=>{resize();start();});
new IntersectionObserver(en=>{visible=en[0].isIntersecting;if(visible)start();},{threshold:0.05}).observe(stage);
document.addEventListener("visibilitychange",start);
canvas.addEventListener("pointerdown",e=>{dragging=true;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(e.pointerId);});
canvas.addEventListener("pointermove",e=>{
  if(!dragging)return;
  targetY=Math.max(-1.05,Math.min(1.05,targetY+(e.clientX-lastX)*0.008));
  targetX=Math.max(-0.18,Math.min(0.42,targetX+(e.clientY-lastY)*0.004));
  lastX=e.clientX;lastY=e.clientY;start();
});
["pointerup","pointercancel"].forEach(ev=>canvas.addEventListener(ev,()=>{dragging=false;}));
canvas.addEventListener("keydown",e=>{
  if(e.key==="ArrowLeft"){targetY=Math.max(-1.05,targetY-0.16);start();e.preventDefault();}
  if(e.key==="ArrowRight"){targetY=Math.min(1.05,targetY+0.16);start();e.preventDefault();}
});
addEventListener("scroll",()=>{
  if(reduced||dragging)return;
  const p=Math.min(1,Math.max(0,scrollY/900));
  targetY=-0.34+p*0.60;start();
},{passive:true});
reset.addEventListener("click",()=>{targetY=-0.34;targetX=0.07;start();canvas.focus();});
})();
