/* TJ02-A | Portable practice engine. Millimetres and simulated seconds.
   Each object is defined independently from the optical observations used to estimate it.
   No browser APIs are required. Exposes globalThis.TJLab for the viewer and for tests. */
(()=>{
'use strict'
const {PI,abs,max,min,sqrt,sin,cos,floor,hypot,atan2}=Math
const WT=[.2,.3,.5], FOCAL=1280*1.2, PERIOD=16, HIGH=350, BASE=90, STEP=.5
const SPACING=135, OFFSET=15, SHIFTS=[-OFFSET,OFFSET]
// One observation comprises both projector positions. Timings are assumptions.
const POSITION=5, CAPTURE=19, MOVE=3, RECON=10, INTEGRATE=6
const RIGHT=CAPTURE+MOVE, PROCESS=RIGHT+CAPTURE, PAIR=PROCESS+RECON+INTEGRATE
const stationTime=n=>POSITION+PAIR*n+MOVE*(n-1)
const tweenX=(a,b,f)=>a+(b-a)*f*f*(3-2*f)
const letter=i=>'ABC'[i]
function random(seed){
 let n=seed>>>0
 return ()=>{n=(Math.imul(1664525,n)+1013904223)>>>0;return n/4294967296}
}
// Each variant is built from disjoint footprints with a common level underside.
// The same cells drive the meshes, height reconstruction and reference integrals.
const bNames=['台阶槽孔组合体','L 形通孔座','斜坡长槽座','圆台盲孔座','双肩沉槽座','T 形孔槽座','阶梯锥孔座','双坡通孔座']
function compound(p,key){
 const index=(key-1)%bNames.length
 const {w,d,h,r,rise,slotW,slotD,slotH,holeH}=p,X=w/2,Z=d/2,lo=h-rise
 const blocks=[]
 const part=(x0,x1,z0,z1,top,end=top)=>{const a={x0,x1,z0,z1,top,end,cuts:[]};blocks.push(a);return a}
 const cut=(cell,kind,x,z,depth,radius,sx,sz)=>cell.cuts.push({kind,x,z,depth,r:radius,sx,sz})
 const slot=(c,x,z,sx,sz,depth=slotH)=>cut(c,'slot',x,z,depth,0,sx,sz)
 const hole=(c,x,z,R=r,depth=holeH,kind='bore')=>cut(c,kind,x,z,depth,R)
 const through=(c,x,z,R=r)=>hole(c,x,z,R,c.top,'through')
 switch(index){
 case 0:{
  part(-X,-w/6,-Z,Z,h)
  const flat=part(-w/6,X,-Z,Z,lo)
  slot(flat,0,0,slotW,slotD)
  hole(flat,w/3,0)
  break
 }
 case 1:{
  part(-X,0,-Z,Z,h)
  const tab=part(0,X,-Z,d*.07,4)
  through(tab,X*.5,-d*.215)
  break
 }
 case 2:{
  part(-X,.06*w,-Z,Z,h,h-2*rise)
  const flat=part(.06*w,X,-Z,Z,h-2*rise)
  slot(flat,.28*w,0,slotW+5,slotD)
  break
 }
 case 3:{
  p.d=w
  const disc=part(-X,X,-X,X,h)
  disc.disk=X;disc.rim=X*.61;disc.outer=lo
  hole(disc,0,0,r+4)
  break
 }
 case 4:{
  part(-X,-w*.18,-Z,0,h)
  part(-X,-w*.18,0,Z,lo)
  const flat=part(-w*.18,X,-Z,Z,h-2*rise)
  slot(flat,w*.16,0,slotW+2,slotD)
  break
 }
 case 5:{
  const rail=part(-X,X,-Z,-.045*d,h)
  hole(rail,-w*.3,-d*.274,r);hole(rail,w*.3,-d*.274,r)
  const base=part(-.2*w,.2*w,-.045*d,Z,lo)
  slot(base,0,.225*d,slotW,20)
  break
 }
 case 6:{
  part(-X,X,-Z,-.16*d,h)
  part(-X,X,-.16*d,.04*d,lo)
  const pad=part(-X,X,.04*d,Z,h-2*rise)
  for(let side of [-1,1])hole(pad,side*.25*w,.27*d,r,holeH,'cone')
  break
 }
 case 7:{
  part(-X,w*.08,-Z,0,h,lo)
  part(-X,w*.08,0,Z,lo,h-2*rise)
  const web=part(w*.08,X,-Z,Z,5)
  for(let side of [-1,1])through(web,w*.29,side*.24*d,Math.min(11,r))
  break
 }}
 let sum=0
 for(const a of blocks){
  sum+=a.disk?PI*(a.disk**2*a.outer+a.rim**2*(a.top-a.outer)):(a.x1-a.x0)*(a.z1-a.z0)*(a.top+a.end)/2
  for(const c of a.cuts)sum-=(c.kind==='slot'?c.sx*c.sz:PI*c.r**2*(c.kind==='cone'?1/3:1))*c.depth
 }
 Object.assign(p,{kind:bNames[index],variant:index,bKey:key,blocks,volume:sum})
 return p
}
function compoundHeight(p,x,z){
 for(const a of p.blocks){
  if(x<a.x0||x>a.x1||z<a.z0||z>a.z1)continue
  let y=a.top+(a.end-a.top)*(x-a.x0)/(a.x1-a.x0)
  if(a.disk){
   const r2=x*x+z*z
   if(r2>a.disk*a.disk)return 0
   if(r2>a.rim*a.rim)return a.outer
  }
  for(const cut of a.cuts){
   const dx=x-cut.x,dz=z-cut.z
   if(cut.kind==='slot'){
    if(2*abs(dx)<cut.sx&&2*abs(dz)<cut.sz)return y-cut.depth
   }else if(dx*dx+dz*dz<cut.r**2){
    return y-cut.depth*(cut.kind==='cone'?1-hypot(dx,dz)/cut.r:1)
   }
  }
  return y
 }
 return 0
}

function targets(seed=1,bKey=seed){
 const r=random(seed),pick=(a,b)=>a+floor(r()*(b-a+1))
 const make=(i,kind,w,d,h)=>({i,group:letter(i),station:(i-1)*SPACING,kind,w,d,h,weight:WT[i]})
 let a
 // All dimensions 50…120, analytic volumes 50,000…800,000 mm³.
 const s=pick(80,98),h=pick(66,97),u=pick(75,97)
 switch((seed-1)%7){
 case 0:a=make(0,'圆柱',s,s,h);a.volume=PI*s*s*h/4;break
 case 1:a=make(0,'六棱柱',s,s*sqrt(3)/2,h);a.volume=3*sqrt(3)*s*s*h/8;break
 case 2:a=make(0,'圆锥',s,s,h);a.volume=PI*s*s*h/12;break
 case 3:a=make(0,'三棱锥',s,u,h);a.volume=s*u*h/6;break
 case 4:a=make(0,'四棱锥',s,u,h);a.volume=s*u*h/3;break
 case 5:a=make(0,'长方体',s,70,h);a.volume=s*70*h;break
 default:{
   // A cap no higher than a hemisphere has a single-valued upper surface.
   let b=pick(105,118),j=pick(50,floor(b/2))
   a=make(0,'球冠体',b,b,j);a.radius=(b*b/4+j*j)/(2*j);a.volume=PI*j*(3*b*b/4+j*j)/6
 }}
 const b=make(1,'台阶槽孔组合体',pick(92,108),pick(68,84),pick(60,76))
 Object.assign(b,{rise:pick(10,17),slotW:pick(18,22),slotD:pick(37,50),slotH:pick(3,5),r:pick(9,13),holeH:pick(3,5)})
 compound(b,seed)
 const c=make(2,'自由曲面体',pick(88,110),pick(78,96),pick(58,70))
 Object.assign(c,{wave:pick(15,21),wave2:pick(7,10),phase:2*PI*r()})
 c.volume=c.w*c.d*c.h // both periodic terms integrate to zero
 const custom=Number.isInteger(bKey)&&bKey>=1&&bKey<=9999&&bKey!==seed
 return [a,custom?targets(bKey)[1]:b,c]
}
// Local origin is the footprint centre. The result is a height above the sample bed.
function height(p,x,z){
 const {w,d,h}=p,xx=abs(x)*2/w,zz=2*z/d
 if(xx>1||abs(zz)>1)return 0
 if(p.blocks)return compoundHeight(p,x,z)
 switch(p.kind){
 case '圆柱':return xx*xx+zz*zz<=1?h:0
 case '六棱柱':return xx+.5*abs(zz)<=1?h:0
 case '圆锥':return max(0,h*(1-hypot(xx,zz)))
 case '四棱锥':return h*(1-max(xx,abs(zz)))
 case '三棱锥':return h*max(0,1-max(-zz,2*xx+zz))
 case '球冠体':return xx*xx+zz*zz>1?0:max(0,h-p.radius+sqrt(max(0,p.radius*p.radius-x*x-z*z)))
 case '自由曲面体':return h+p.wave*sin(2*PI*x/w)*cos(PI*z/d)+p.wave2*cos(2*PI*z/d+p.phase)
 default:return h
 }
}
const gray=n=>n^(n>>1)
function ungray(g){g^=g>>1;g^=g>>2;g^=g>>4;return g}
// Ideal Gray code + noisy 4-step phase demodulation. A coarse estimate based
// on an idealized coarse phase reference resolves wrap at each period boundary.
function decode(pixel,rng,coarse=pixel){
 const period=floor(pixel/PERIOD), g=gray(period)
 const phase=2*PI*(pixel/PERIOD-period)
 const c=90*cos(phase),s=90*sin(phase)
 const a=atan2(2*s+(rng()-rng())*1.6,2*c+(rng()-rng())*1.6)
 let frac=(a<0?a+2*PI:a)/(2*PI)
 const rough=coarse/PERIOD-ungray(g)
 if(frac<.01&&rough>.9)frac+=1
 if(frac>.99&&rough<.1)frac-=1
 return PERIOD*(ungray(g)+frac)
}
// Edge-offset hypothesis. A positive local t follows the displaced short side.
// The projector is leaned toward -X. Coordinates refer to a level sample bed.
const ALPHA=Math.atan(720/FOCAL)/2,C=Math.cos(ALPHA),S=Math.sin(ALPHA),TAN=Math.tan(ALPHA)
function project(t,z,d){
 const den=d*C-t*S
 return [640+FOCAL*z/den,720-FOCAL*(t*C+d*S)/den]
}
// Two identical cameras ride on the saddle at Z = ±90 mm, each leaning 18° inward.
// A negative base mirrors the field-of-view test for the camera at -Z.
const CAMERAS=[BASE,-BASE]
function cameraVisible(t,z,h,base=BASE){
 const c=Math.cos(PI/10),s=Math.sin(PI/10),rd=370-h,rz=base-z,k=base<0?-1:1,den=c*rd+k*s*rz
 return abs(t/den)<=.0022*2592/16&&abs((rz*c-k*rd*s)/den)<=.0022*1944/16
}
function triHeight(u,v,q,base=BASE){
 const w=(u-640)/(FOCAL*C+(720-v)*S)
 return HIGH-(base+20*q)/(w-q)
}
// Occlusion by ray casting against the sampled height field g (240 × 240 cells of
// STEP mm, cell index 120 at the grid origin). The ray runs from a cell towards the
// camera pinhole at (cx, 370, cz); beyond 50 mm it clears every surface this rig meets.
function hidden(g,x,z,y,cx,cz,x0,z0){
 const dx=cx-x,dz=cz-z,dist=sqrt(dx*dx+dz*dz)
 if(dist<1)return false
 const ux=dx/dist,uz=dz/dist,slope=(370-y)/dist
 for(let d=1;d<=50;d++){
  const i=floor((x+ux*d-x0)/STEP)+120,j=floor((z+uz*d-z0)/STEP)+120
  if(i<0||i>=240||j<0||j>=240)break
  if(g[j*240+i]>y+slope*d+1e-6)return true
 }
 return false
}
function measure(p,seed,observation=0){
 const r=random(seed*131071+p.i*809+observation*107+43),a=STEP
 // A uniform raster with sub-cell registration uncertainty and an imperfect
 // common scale and zero plane. Gray bits are ideal; visibility is decided per
 // projector position and per camera, so a wall hides what it would hide.
 const x0=(r()-.5)*a,z0=(r()-.5)*a
 const areaScale=(1+(r()-.5)*.002)**2,zero=(r()-.5)*.28
 const g=new Float32Array(240*240)
 for(let j=0;j<240;j++)for(let i=0;i<240;i++)g[j*240+i]=height(p,(i-120+.5)*a+x0,(j-120+.5)*a+z0)
 let sum=0,count=0,overlap=0,unseen=0
 const perPosition=[0,0],perCamera=[0,0]
 for(let j=0;j<240;j++)for(let i=0;i<240;i++){
  const y=g[j*240+i]
  if(y<=0)continue
  const x=(i-120+.5)*a+x0,z=(j-120+.5)*a+z0,range=HIGH-y
  let hits=0,heights=0
  for(let k=0;k<2;k++){
   const dx=x-SHIFTS[k],[u,v]=project(dx,z,range)
   if(u<0||u>=1280||v<0||v>=720)continue
   for(let ci=0;ci<2;ci++){
    const cb=CAMERAS[ci]
    if(!cameraVisible(dx,z,y,cb)||hidden(g,x,z,y,SHIFTS[k],cb,x0,z0))continue
    const q=(z-cb)/(range+20)+(r()-.5)*.00008
    // A clean coarse code is simulated here. Real scans must reject inconsistent wraps.
    const uu=decode(u,r,u),vv=decode(v,r,v)
    heights+=triHeight(uu,vv,q,cb);hits++;perPosition[k]++;perCamera[ci]++
   }
  }
  // A station cell contributes one area only, however many of the four views see it.
  if(!hits){unseen++;continue}
  if(hits>1)overlap+=hits-1
  sum+=max(0,heights/hits+zero);count++
 }
 return {volume:sum*a*a*areaScale,count,overlap,unseen,perPosition,perCamera}
}
const rounded=(n,k)=>Math.round((n+Number.EPSILON)*10**k)/10**k
const median=values=>values.slice().sort((a,b)=>a-b)[values.length>>1]
function score(measured,reference){
 for(const arr of [measured,reference])if(arr.length!==3||arr.some(x=>!Number.isFinite(x)||x<=0))throw Error('请提供三件有效体积')
 const values=measured.map(x=>rounded(x,1))
 const errors=values.map((v,i)=>abs(v-reference[i])/reference[i])
 const terms=errors.map((e,i)=>e*WT[i]),raw=terms.reduce((a,b)=>a+b,0),P=rounded(raw,2)
 return {values,errors,terms,raw,P,valid:P<1}
}
function compare(a,b){return a.P-b.P||a.terms[2]-b.terms[2]||a.terms[1]-b.terms[1]||a.terms[0]-b.terms[0]}
function clock(t){
 const whole=floor(t+1e-8)
 return [floor(whole/60),whole%60].map(v=>String(v).padStart(2,'0')).join(':')
}
class Match{
 constructor(seed=1,mode='regular',pilot='auto',bKey=seed){
  this.seed=seed;this.mode=mode;this.pilot=pilot;this.samples=targets(seed,bKey)
  this.n=mode==='repeat'?3:1;this.index=0;this.x=this.samples[0].station-OFFSET;this.time=0
  this.finished=false;this.result=null;this.active=false;this.pending=0
  this.readings=[null,null,null];this.passes=[0,0,0];this.events=[]
  this.log('抽取完成，三件样品已就位')
 }
 get remaining(){return max(0,600-this.time)}
 get complete(){return this.readings.filter(Boolean).length}
 get progress(){return this.active?this.age/stationTime(this.n):this.complete/3}
 get cycle(){return this.active?this.buffer.length:0}
 get pairTime(){return this.active?this.age-POSITION-this.cycle*(PAIR+MOVE):-POSITION}
 get moving(){const t=this.pairTime;return this.active&&(t<0||(t>=CAPTURE&&t<RIGHT))}
 get reconstruction(){return this.active?min(1,(this.pairTime-PROCESS)/RECON):-1}
 get shot(){return !this.active||this.moving||this.pairTime>=PROCESS?-1:this.pairTime<RIGHT?0:1}
 get phase(){
  if(this.finished)return this.result?'已提交':'已超时'
  if(!this.active)return this.pending?'即将提交':this.complete===3?'等待提交':this.time?'等待触发':'准备就绪'
  const t=this.pairTime
  if(t<0)return this.cycle?'回左与消振':'定位与消振'
  if(this.moving)return '右移与消振'
  if(t>=PROCESS)return t<PROCESS+RECON?'双相机三角化':'融合积分'
  const f=this.frame
  return (this.shot?'右位':'左位')+(f<2?'黑白参考':f<28?'格雷码':'四步相移')
 }
 get frame(){
  if(this.shot<0)return -1
  const t=this.pairTime-this.shot*RIGHT
  return t<2?floor(t):2+floor(2*(t-2))
 }
 get frameNo(){return this.frame<0?-1:this.shot*36+this.frame+1}
 log(s){this.events.unshift(clock(this.finished?Math.round(this.time):this.time)+'　'+s);this.events.splice(14)}
 setPilot(v){
  this.pilot=v
  if(v==='manual')this.pending=0
  if(!this.active&&v==='auto'&&this.time&&!this.finished)this.next()
 }
 trigger(i){
  if(this.finished||this.active||!Number.isInteger(i)||i<0||i>2||this.remaining<=0)return false
  this.from=this.x;this.index=i;this.age=0;this.active=true;this.buffer=[];this.pending=0
  this.log(letter(i)+(this.readings[i]?' 类复测':' 类开始测量'))
  return true
 }
 next(){
  if(this.active||this.finished)return
  const i=this.readings.indexOf(null)
  if(i!==-1)this.trigger(i)
  else if(this.pilot==='auto'&&!this.pending)this.pending=3
 }
 submit(){
  if(this.finished||this.active||this.complete!==3||this.time>600)return false
  this.result=score(this.readings.map(a=>a.volume),this.samples.map(p=>p.volume))
  this.finished=true;this.pending=0;this.log('一次提交，模拟 P = '+this.result.P.toFixed(2));return true
 }
 step(dt){
  if(!Number.isFinite(dt)||dt<=0||this.finished)return
  // Finish each phase before advancing the next. Never let a coarsely sampled
  // render frame carry a measurement or a submission beyond 600 s.
  let left=min(dt,this.remaining)
  while(left>1e-9&&!this.finished){
   if(this.active){
    const i=this.index,p=this.samples[i],end=stationTime(this.buffer.length+1)
    const used=min(left,end-this.age)
    this.age+=used;this.time+=used;left-=used
    const t=this.pairTime,lo=p.station-OFFSET,hi=p.station+OFFSET
    if(t<0)this.x=this.cycle?tweenX(hi,lo,1+t/MOVE):tweenX(this.from,lo,this.age/POSITION)
    else this.x=t<CAPTURE?lo:t<RIGHT?tweenX(lo,hi,(t-CAPTURE)/MOVE):hi
    if(this.age>=end-1e-9){
     this.age=end
     const pass=measure(p,p.bKey||this.seed,this.passes[i]++)
     this.buffer.push(pass.volume)
     if(this.buffer.length===this.n){
      const volume=rounded(median(this.buffer),1)
      this.readings[i]={volume,values:this.buffer,count:pass.count,overlap:pass.overlap,frames:72*this.n}
      this.log(letter(i)+' 类 '+volume.toFixed(1)+' mm³')
      this.active=false
      if(this.pilot==='auto')this.next()
     }else this.log(letter(i)+' 类第 '+this.buffer.length+' 次完成')
    }
   }else if(this.pending){
    const used=min(left,this.pending);this.time+=used;left-=used;this.pending-=used
    if(this.pending<1e-9)this.submit()
   }else{this.time+=left;left=0}
  }
  if(!this.finished&&this.remaining<1e-8){
   this.time=600;this.finished=true;this.active=false;this.pending=0;this.log('时间到，未完成有效提交')
  }
 }
}
globalThis.TJLab={Match,targets,bNames,height,measure,CAMERAS,hidden,score,compare,clock,project,cameraVisible,triHeight,decode,gray,ungray,stationTime,
 optics:Object.freeze({f:FOCAL,offset:OFFSET,spacing:SPACING,high:HIGH,baseline:BASE,alpha:ALPHA,tan:TAN,c:C,s:S})}
})()
