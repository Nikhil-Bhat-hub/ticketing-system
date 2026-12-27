(()=>{
const T=THREE,scene=new T.Scene(),cam=new T.PerspectiveCamera(42,1,.1,1500),r=new T.WebGLRenderer({antialias:true})
document.body.prepend(r.domElement)
scene.background=new T.Color(0x071124)
scene.fog=new T.Fog(0x0a1429,300,840)
scene.add(new T.HemisphereLight(0xeaf5ff,0x7784ae,1.7))
const sun=new T.DirectionalLight(0xffffff,1.8)
sun.position.set(40,100,-50);scene.add(sun)
const tau=Math.PI*2,S=Math.sin,C=Math.cos
function add(g,color,y,lit=false){
 let o=new T.Mesh(g,new (lit?T.MeshLambertMaterial:T.MeshBasicMaterial)({color,side:T.DoubleSide}))
 o.position.y=y;scene.add(o);return o
}
function ring(a,b,y,color){let o=add(new T.RingGeometry(a,b,160),color,y);o.rotation.x=-Math.PI/2;return o}
function wall(a,b,y,h,color){return add(new T.CylinderGeometry(b,a,h,160,1,true),color,y,true)}
ring(0,900,-.3,0x101a2a)
ring(0,72,0,0x4eaa44)
for(let i=0;i<9;i++)ring(i*8,i*8+4,.02,0x60b84a)
ring(65,65.45,.1,0xffffff);ring(29,29.2,.1,0xe4efdb)
wall(71,71,1,2,0x29418d)
const cube=new T.BoxGeometry(),dummy=new T.Object3D(),colors=new T.Color()
let batch=new T.InstancedMesh(cube,new T.MeshLambertMaterial(),33000),n=0
function box(x,y,z,w,h,d,c,a=0){
 dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.y=a;dummy.updateMatrix()
 batch.setMatrixAt(n,dummy.matrix);batch.setColorAt(n++,colors.set(c))
}
box(0,.12,0,6,.1,24,0xd8b576)
for(let s of [-1,1]){
 box(0,.2,s*9,5,.05,.14,0xffffff)
 for(let j=-1;j<=1;j++)box(j*.14,.6,s*10,.09,.9,.08,0xffffff)
}
for(let t=0;t<2;t++){
 let base=74+t*15,y=t*12
 wall(base,base+14,y+4.6,9.4,0x243353)
 wall(base+14,base+14,y+10.5,2.6,0x102245)
 for(let j=0;j<2;j++)ring(base+14,base+15,y+10+j,0x4688ff)
 for(let k=0;k<14;k++)for(let i=0;i<640;i++){
 let a=tau*i/640,l=base+k+.6
 if(i%20<2)continue
 box(S(a)*l,y+.65*k+.8,C(a)*l,.69,.82,.64,[0x163d91,0x3678e8,0x5385d0,0x204fad][Math.floor(Math.random()*4)],a)
 }
}
wall(104,108,11.5,23,0x162339)
wall(108,108,23,1,0x368dff).material=new T.MeshBasicMaterial({color:0x539aff})
ring(96,109,24,0x53688b);ring(96,97,24.2,0xa3dfff)
for(let i=0;i<160;i++){
 let a=tau*i/160
 box(103*S(a),24.3,103*C(a),.33,.5,13,0x99acc8,a)
 box(107*S(a),11,107*C(a),.6,23,3,0x446797,a)
}
let texture=document.createElement('canvas');texture.width=texture.height=128
let ctx=texture.getContext('2d'),grad=ctx.createRadialGradient(64,64,0,64,64,64)
;['#ffffff','#bbecffbb','#509fff35','#408aff00'].forEach((c,i)=>grad.addColorStop([0,.09,.4,1][i],c))
ctx.fillStyle=grad;ctx.fillRect(0,0,128,128)
const glow=new T.SpriteMaterial({map:new T.CanvasTexture(texture),blending:T.AdditiveBlending,depthWrite:false})
for(let i=0;i<8;i++){
 let a=tau*(i+.5)/8,x=102*S(a),z=102*C(a)
 box(x,31,z,1,14,1,0x869ab1)
 let lamp=add(new T.BoxGeometry(14,4,1),0xffffff,39);lamp.position.set(x,39,z);lamp.rotation.y=a
 for(let j=-1;j<=1;j++){
 let sp=new T.Sprite(glow);sp.scale.setScalar(39);sp.position.set(x+j*5*C(a),39,z-j*5*S(a));scene.add(sp)
 }
}
for(let i=0;i<900;i++){
 let a=Math.random()*tau,d=155+Math.random()*540,h=5+Math.random()*Math.min(90,(d-140)*.35),x=S(a)*d,z=C(a)*d
 box(x,h/2,z,16,h,18,0x19253c)
 for(let j=0;j<9;j++)box(x+Math.random()*14-7,h*Math.random(),z+9,1,.65,.3,j%3?0xffb166:0x80baff)
}
batch.count=n;scene.add(batch)
let angle=.62,target=.62,dist=440,height=300,focus=0,phase=0,pan=0,tilt=0,drag=null
window.cameraMove=(step,k,seat,mumbai)=>{
 phase=step;window.currentSeat=seat?.[0]
 target=step?k*Math.PI/2+(step>=3?(Number(seat[1])-4.5)*.015:0):mumbai?1.1:.62
 scene.rotation.y=mumbai?.24:0
}
let c=r.domElement
c.onpointerdown=e=>{drag=e.clientX;c.setPointerCapture(e.pointerId)}
c.onpointermove=e=>{if(drag!==null){target+=(drag-e.clientX)*.007;drag=e.clientX}}
c.onlostpointercapture=()=>drag=null
function resize(){cam.aspect=innerWidth/innerHeight;r.setPixelRatio(Math.min(devicePixelRatio,1.6));r.setSize(innerWidth,innerHeight)}
resize();onresize=resize
let last=0
function draw(now){
 requestAnimationFrame(draw)
 if(now-last<30)return
 last=now
 let mobile=innerWidth<=700,scale=Math.max(1,1/cam.aspect),s=phase,f=matchMedia('(prefers-reduced-motion: reduce)').matches?1:.095
 let far=(mobile?275:315)*scale
 let eye=s>=3?6+('ABCDE'.indexOf(window.currentSeat||'A'))*1.2:0
 angle+=(target-angle)*f
 dist+=([far,far*.86,137,79,140][s]-dist)*f
 height+=([far*.77,far*.86,72,eye,85][s]-height)*f
 focus+=([0,0,78,0,0][s]-focus)*f
 pan+=((!s&&!mobile?.167:0)-pan)*f
 tilt+=((!s?(mobile?-.045:.094):s===1?.055:0)-tilt)*f
 cam.position.set(S(angle)*dist,height,C(angle)*dist)
 cam.lookAt(S(angle)*focus,s===2?6:0,C(angle)*focus)
 cam.setViewOffset(innerWidth,innerHeight,-pan*innerWidth,tilt*innerHeight,innerWidth,innerHeight)
 scene.fog.near=Math.hypot(dist,height)-45;scene.fog.far=scene.fog.near+420;r.render(scene,cam)
}
draw(0)
})()

