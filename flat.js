// Keep documentation, measurements and the part browser usable on devices without WebGL.
function createPreviewRenderer(canvas){
 const ctx=canvas.getContext('2d'),images=new Map()
 document.body.classList.add('static-preview')
 const note=document.createElement('span');note.className='preview-note';note.textContent='静态预览 · 开启 WebGL 可旋转模型'
 document.querySelector('#modelHUD').append(note)
 for(const k of ['assembly','separated','optical','board']){
  const im=new Image();im.onload=()=>{dirty=true};im.src=k==='board'?window.boardURL:window.previewImages?.[k]||k+'.webp';images.set(k,im)
 }
 function modelImage(){
  if(boardOnly)return images.get('board')
  if(chosen){
   if(!images.has(chosen)){
    let img=new Image();img.onload=()=>dirty=true;img.src=XQThumb[chosen];images.set(chosen,img)
   }
   return images.get(chosen)
  }
  return images.get(sight?'optical':expEnd?'separated':'assembly')
 }
 const heights=new WeakMap()
 function flatB(p){
  if(!heights.has(p)){
   const a=document.createElement('canvas'),k=3;a.width=p.w*k;a.height=p.d*k
   const c=a.getContext('2d')
   for(let j=0;j<a.height;j++)for(let i=0;i<a.width;i++){
    const x=(i+.5)/k-p.w/2,z=(j+.5)/k-p.d/2,y=TJLab.height(p,x,z)
    if(y<=0)continue
    const edge=clamp((2*y-TJLab.height(p,x-.55,z)-TJLab.height(p,x,z-.55))*5,-32,16)
    c.fillStyle='hsl(200,16%,'+(32+41*y/p.h+edge)+'%)';c.fillRect(i,j,1,1)
   }
   heights.set(p,a)
  }
  const a=heights.get(p),scale=Math.min(w*.76/a.width,(h-180)/a.height)
  ctx.drawImage(a,(w-a.width*scale)/2,(h-a.height*scale)/2,a.width*scale,a.height*scale)
  ctx.fillStyle='#2d4759';ctx.font='14px sans-serif';ctx.textAlign='center'
  ctx.fillText('B · '+p.kind+'　俯视高度示意',w/2,(h+a.height*scale)/2+22)
 }
 function drawProfile(){
  if(view==='sample')return flatB(match.samples[1])
  const mx=w/2,base=h-104,scale=Math.max(.1,Math.min(w/540,(h-212)/475))
  ctx.fillStyle='#263d50';ctx.fillRect(mx-240*scale,base,480*scale,6)
  ctx.font='bold 14px sans-serif';ctx.textAlign='center'
  match.samples.forEach((p,j)=>{
   const cx=mx+p.station*scale
   ctx.beginPath();ctx.moveTo(cx-p.w*scale/2,base)
   for(let k=0;k<=160;k++){
    const x=(k/160-.5)*p.w
    ctx.lineTo(cx+x*scale,base-TJLab.height(p,x,0)*scale)
   }
   ctx.lineTo(cx+p.w*scale/2,base);ctx.closePath()
   ctx.fillStyle=match.readings[j]?'#008783':'#849aaa';ctx.fill()
   ctx.fillStyle='#1c384b';ctx.fillText(p.group,cx,base+27)
  })
  const x=mx+match.x*scale,{high,f}=TJLab.optics,lens=base-high*scale,half=TJLab.optics.tan*high*scale
  ctx.fillStyle='#284e5a';ctx.fillRect(x-34*scale,lens-26*scale,68*scale,26*scale)
  if(paths&&(!match.active||match.frame>=0)){
   ctx.fillStyle='#0acbc84d';ctx.beginPath();ctx.moveTo(x,lens);ctx.lineTo(x-half,base);ctx.lineTo(x+half,base);ctx.fill()
  }
  ctx.fillStyle='#335765';ctx.font='13px sans-serif';ctx.fillText('中心截面示意 · '+match.phase,mx,lens-38*scale)
 }
 function render(){
  ctx.clearRect(0,0,w,h)
  if(page==='race'){drawProfile();return}
  const im=modelImage()
  if(!im?.naturalWidth)return
  const scale=Math.min(w/im.naturalWidth,(h-88)/im.naturalHeight)*((chosen||boardOnly) ? .68 : 1)
  let a=im.naturalWidth*scale,b=im.naturalHeight*scale
  ctx.drawImage(im,(w-a)/2,(h-b)/2+7,a,b)
 }
 return {isStatic:true,setClearColor(){},setPixelRatio(){},setSize(x,y){canvas.width=x;canvas.height=y},shadowMap:{},render}
}

