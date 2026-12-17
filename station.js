// TJ02-A, millimetres. +X right, +Y up, +Z toward the operator.
(()=>{
const T=THREE, PI=Math.PI, H=PI/2, V=(...p)=>new T.Vector3(...p)
const mats=new Map(),cache=new Map()
function metal(color,m=.35,r=.42){
 let k=color+'/'+m+'/'+r
 if(!mats.has(k))mats.set(k,new T.MeshStandardMaterial({color,metalness:m,roughness:r}))
 return mats.get(k)
}
function geo(k,f){if(!cache.has(k))cache.set(k,f());return cache.get(k)}
function mesh(g,b,m,x=0,y=0,z=0){let o=new T.Mesh(b,typeof m==='string'?metal(m):m);o.position.set(x,y,z);g.add(o);return o}
function box(g,x,y,z,l,h,w,m,r=0){
 let geom=geo([l,h,w,r].join(),()=>r?new T.RoundedBoxGeometry(l,h,w,1,r):new T.BoxGeometry(l,h,w))
 return mesh(g,geom,m,x,y,z)
}
function cyl(g,x,y,z,r,h,m,axis='y',n=32,b=r){
 const o=mesh(g,geo('c'+[r,h,n,b].join(),()=>new T.CylinderGeometry(r,b,h,n)),m,x,y,z)
 if(axis==='x')o.rotation.z=-H
 if(axis==='z')o.rotation.x=H
 return o
}
function tor(g,x,y,z,r,d,m,axis='z',n=48){
 const o=mesh(g,geo('t'+[r,d,n].join(),()=>new T.TorusGeometry(r,d,8,n)),m,x,y,z)
 if(axis==='x')o.rotation.y=H
 if(axis==='y')o.rotation.x=H
 return o
}
function tube(g,pts,r,m,step=24){
 const curve=new T.CatmullRomCurve3(pts.map(p=>V(...p)))
 return mesh(g,new T.TubeGeometry(curve,step,r,7,false),m)
}
function paint(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h
 draw(c.getContext('2d'),w,h)
 let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
function label(g,str,x,y,z,w,h,face='x',color='#eefbff',bg=''){
 let texture=paint(512,128,(c,W,B)=>{if(bg){c.fillStyle=bg;c.fillRect(0,0,W,B)}c.textAlign='center';c.textBaseline='middle';c.font='bold 96px Arial, Microsoft YaHei';c.fillStyle=color;c.fillText(str,256,70,495)})
 let o=mesh(g,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,toneMapped:false}),x,y,z)
 if(face==='x')o.rotation.y=H
 if(face==='y')o.rotation.x=-H
 return o
}
function chunk(g,x,y,z){const c=new T.Group();g.add(c);c.position.set(x,y,z);return c}
// Coalesce geometry sharing the same part and material without losing per-part selection.
function pack(node){
 let map=new Map(),trash=[]
 node.updateWorldMatrix(true,true)
 let inv=node.matrixWorld.clone().invert()
 node.traverse(o=>{if(!o.isMesh||Array.isArray(o.material)||o.material.transparent||o.isInstancedMesh||!o.geometry.attributes.normal)return;let a=map.get(o.material)||[];map.set(o.material,a);a.push(o)})
 map.forEach((all,m)=>{
   if(all.length<2)return
   let count=0,inds=0;for(let o of all){let n=o.geometry.attributes.position.count;count+=n;inds+=o.geometry.index?.count||n}
   let p=new Float32Array(count*3),n=new Float32Array(count*3),u=new Float32Array(count*2),ix=count>65534?new Uint32Array(inds):new Uint16Array(inds)
   let off=0,k=0
   for(let o of all){
    let g=o.geometry,mat=inv.clone().multiply(o.matrixWorld),norm=new T.Matrix3().getNormalMatrix(mat),v=V()
    let {position,normal,uv}=g.attributes
    for(let j=0;j<position.count;j++){
     v.fromBufferAttribute(position,j).applyMatrix4(mat).toArray(p,(off+j)*3)
     v.fromBufferAttribute(normal,j).applyNormalMatrix(norm).toArray(n,(off+j)*3)
     if(uv){u[2*(off+j)]=uv.getX(j);u[2*(off+j)+1]=uv.getY(j)}
    }
    if(g.index)for(let j=0;j<g.index.count;j++)ix[k++]=off+g.index.getX(j)
    else for(let j=0;j<position.count;j++)ix[k++]=off+j
    off+=position.count;trash.push(o)
   }
   const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(n,3));g.setAttribute('uv',new T.BufferAttribute(u,2));g.setIndex(new T.BufferAttribute(ix,1));mesh(node,g,m)
 })
 for(let o of trash)o.removeFromParent()
}
function robot(detail=true,side=-1){
 let root=new T.Group(),parts=[],moving=[]
 function part(id,delta=[0,0,0],ref=''){
   let p=new T.Group();p.name=id;p.userData={id,delta,ref};parts.push(p);root.add(p);return p
 }
 const steel=metal('#a6bac8',.8,.26),bright=metal('#e0eaf2',.8,.27),iron=metal('#394855',.64,.36),dark=metal('#1a2633',.5,.38),
 rubber=metal('#141a23',.04,.7),black=metal('#0a1019',.14,.45),gold=metal('#d49a41',.72,.24),red=metal('#de3026',.25,.25),
 aqua=metal('#008a8a',.52,.29),sea=metal('#075961',.56,.34),mint=metal('#16cbc1',.39,.29),flake=metal('#d4dee1',.51,.58)
 function screw(g,x,y,z,axis='y',r=2.2,sg=1){
   if(!detail)return
   cyl(g,x,y,z,r,1.4,bright,axis,14)
   cyl(g,x+(axis==='x'?sg*.72:0),y+(axis==='y'?sg*.72:0),z+(axis==='z'?sg*.72:0),r*.54,.13,black,axis,6)
 }
 function carriage(id,delta){
  const p=part(id,delta);moving.push(p);return p
 }
 const blue=metal('#0d5aa0'),copper=metal('#da812d',.64,.35),white=metal('#eaf2f4',.1,.65),tint=metal('#065e8a',.46,.19)
 const base=part('M01',[0,-85,0]),strut=part('M02'),fix=part('M05',[0,-25,0]), trim=part('M06',[0,65,0]),shell=part('M04',[0,30,50])
 box(base,0,13,0,480,6,400,iron,2)
 box(base,0,15.89,0,478,.28,398,metal('#455562',.32,.58))
 box(base,0,11.5,199.76,466,1.15,.48,mint)
 for(let i=-1;i<=1;i++){
  let x=i*135
  for(let k of [-1,1])for(let j of [-1,1]){
   box(base,x+k*48,16.09,j*62,28,.17,1.1,white)
   box(base,x+k*62,16.09,j*48,1.1,.17,28,white)
   screw(base,x+k*60,16.3,j*82,'y',2.2)
  }
  label(base,'ABC'[i+1],x,16.31,86,14,15,'y','#a4f3ed')
  if(detail)for(let j=-6;j<=6;j++)box(base,x+j*10,16.1,-76,1,.2,j%3?3:6,steel)
 }
 for(let s of [-1,1]){
  for(let r of [-1,1]){
   let x=s*222,z=r*148
   cyl(fix,x,3,z,15,6,rubber);cyl(fix,x,8,z,9,4,steel,'y',6)
   box(strut,x,216,z,20,400,20,steel,1.1)
   for(let h of [-1,1]){
    box(strut,x+h*10,216,z,.2,398,5,iron)
    box(strut,x,216,z+h*10,5,398,.2,iron)
    if(detail)for(let f of [-3,3]){
     box(strut,x+h*10,216,z+f,.5,398,.7,bright)
     box(strut,x+f,216,z+h*10,.7,398,.5,bright)
    }
   }
   for(let y of [35,414]){
    box(fix,x,y,z,26,38,26,aqua,2.1)
    for(let j of [-9,9]){
     screw(fix,x+s*13.4,y+j,z,'x',3,s)
     screw(fix,x,y+j,z+r*13.4,'z',3,r)
    }
   }
   box(trim,x,437,z,20,2,20,sea,1)
   box(fix,x-s*7,18,z,41,4,30,sea,1.3)
   screw(fix,x-s*23,20,z,'y',3)
  }
  let z=s*148
  box(strut,0,426,z,464,20,20,steel,1.2)
  box(strut,0,426,z+10*s,462,5,.2,dark)
  let rail=part('D04',[0,78,s*37])
  // MGN12H: 13 mm assembled above the shim, 25 mm rail pitch.
  box(rail,0,437.75,z,400,3.5,16,iron,.55)
  box(rail,0,443.5,z,400,8,12,bright,.55)
  for(let j of [-1,1]){
   box(rail,0,444.2,z+6*j,400,1.6,.16,iron)
   box(rail,0,443.77,z+6.12*j,400,.32,.1,steel)
  }
  if(detail)for(let x=-187.5;x<200;x+=25){
   cyl(rail,x,447.52,z,3,.1,iron,'y',16)
   cyl(rail,x,447.59,z,2.45,.1,steel,'y',14)
   cyl(rail,x,447.66,z,1.28,.08,black,'y',6)
  }
  let shoe=carriage('D04',[0,96,s*37])
  box(shoe,0,450.05,z,32.4,4.9,27,bright,.55)
  for(let j of [-1,1]){
   box(shoe,0,444.5,z+9.85*j,32.4,6.5,7.3,steel,.45)
   box(shoe,0,447.8,z+13.5*j,31,.7,.18,iron)
   box(shoe,j*18.6,446.7,z,4.8,10.6,26.4,sea,.65)
   box(shoe,j*21.4,446.7,z,.8,10.4,26.2,red,.3)
   box(shoe,j*22.25,446.7,z,.9,10.1,25.9,black,.3)
   for(let k of [-10,10])screw(shoe,22.8*j,446.7,z+k,'x',1.35,j)
  }
  let gate=part('D05',[s*65,90,-60])
  box(gate,s*192,443,-132,16,14,10,black,1);box(gate,s*192,445,-132,5,11,10,tint)
  box(gate,s*192,435,-133,25,5,15,sea)
  box(gate,s*192,445,-126,5,3,1,mint)
 }
 // Tilting cradle. The projection centre, not the centre of the enclosure,
 // is at (0,366,0). External details use the supplier photo as a reference.
 const saddle=carriage('M03',[0,130,0])
 // Both plates open a 36 mm slot above their camera so the cable and power lead leave freely.
 for(let s of [-1,1])box(saddle,s*40,456,-116.5,44,7,89,aqua,1.4)
 for(let [z,d] of [[-81,18],[-144,34]])box(saddle,0,456,z,36,7,d,aqua,.7)
 for(let s of [-1,1])box(saddle,s*40,456,116.5,44,7,89,aqua,1.4)
 for(let [z,d] of [[81,18],[144,34]])box(saddle,0,456,z,36,7,d,aqua,.7)
 for(let s of [-1,1]){
  box(saddle,s*58,456,21.5,8,7,103,aqua,1.7)
  box(saddle,s*58,463,0,8,8,291,sea,1)
  for(let z of [-148,148])for(let x of [-10,10])screw(saddle,x,460,z+s*10,'y',3)
  box(saddle,s*56,430,23,6,49,20,sea,2)
  cyl(saddle,s*54,411,23,11,7,iron,'x')
  screw(saddle,s*60,411,23,'x',4,s)
 }
 const proj=carriage('V03',[0,98,22])
 const tilt=-Math.atan(.46875)/2
 const pivot=chunk(proj,0,366,0)
 pivot.rotation.z=tilt
 const mountM=chunk(pivot,0,0,0)
 mountM.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(V(0,0,-1),V(1,0,0),V(0,-1,0)))
 const unit=chunk(mountM,-23,-9,-43)
 const shellWhite=metal('#f5f4ef',.04,.31),band=metal('#b6b8b8',.1,.76)
 // A single continuous rounded shell, with a woven band below the seam.
 const caseG=new T.RoundedBoxGeometry(86,86,86,8,16),cv=caseG.attributes.position
 const fabric=paint(2048,768,(c,w,h)=>{
  c.fillStyle='#edece9';c.fillRect(0,0,w,h)
  c.fillStyle='#a3a9ac';c.fillRect(0,568,w,200)
  c.fillStyle='#868e96';c.fillRect(0,565,w,2)
  for(let y=571;y<h;y+=4)for(let x=(y%8);x<w;x+=7){
   c.fillStyle='#80868a';c.fillRect(x,y,3,1.6)
   c.fillStyle='#c6cacc';c.fillRect(x+1.5,y+2.1,3.5,1.7)
  }
 })
 for(let i=0;i<cv.count;i++)caseG.attributes.uv.setXY(i,.5+Math.atan2(cv.getX(i),cv.getZ(i))/(2*PI),cv.getY(i)/86+.5)
 mesh(unit,caseG,new T.MeshStandardMaterial({map:fabric,roughness:.47,metalness:.055}))
 box(unit,0,-43,0,59,1.3,58,iron,.5)
 for(let s of [-1,1]){
  if(detail)for(let row=0;row<8;row++)for(let j=-7;j<=7;j++){
   cyl(unit,s*43.03,-15+row*3.35,j*3.36+(row%2)*1.55,.79,.18,iron,'x',9)
  }
  box(unit,s*43.1,-20.2,8,.6,9,28,shellWhite,.32)
  box(unit,s*43.55,-21,13,.5,3.5,9,black,.23)
  box(unit,s*43.52,-21,0,.5,4,9,steel,.22)
 }
 function bezel(x,y,z,w,h,r,m){
  const o=new T.Shape(),l=-w/2,b=-h/2
  o.moveTo(l+r,b);o.lineTo(-l-r,b);o.quadraticCurveTo(-l,b,-l,b+r);o.lineTo(-l,-b-r);o.quadraticCurveTo(-l,-b,-l-r,-b)
  o.lineTo(l+r,-b);o.quadraticCurveTo(l,-b,l,-b-r);o.lineTo(l,b+r);o.quadraticCurveTo(l,b,l+r,b)
  mesh(unit,new T.ExtrudeGeometry(o,{depth:.6,bevelEnabled:false,curveSegments:10}),m,x,y,z)
 }
 bezel(7,9,42.87,53,24,11,metal('#2c2d32',.22,.34))
 bezel(7,9,43.49,51.2,22.1,10,metal('#12151c',.15,.22))
 label(unit,'DLP',-5,10,44.13,12,3.6,'z','#b2b6bd')
 label(unit,'TEXAS INSTRUMENTS',-5,6.55,44.14,18,1.4,'z','#878a92')
 for(let [z,r,m] of [[44.13,10,iron],[44.43,9,black],[44.74,7.5,metal('#142c44',.72,.13)],[44.99,6.35,tint],[45.24,5.53,metal('#05132d',.61,.08)]]){
  cyl(unit,23,9,z,r,.36,m,'z',56)
 }
 tor(unit,23,9,45.47,5.4,.42,metal('#08609b',.3,.1))
 cyl(unit,20.6,11.3,45.59,1.25,.24,new T.MeshBasicMaterial({color:0x42afb5}),'z',24)
 cyl(unit,24.4,6,45.6,.63,.18,white,'z',18)
 box(unit,0,43.14,0,40,.38,23,metal('#e5e4df'),.18)
 box(unit,-9,7,-43.04,16,6,.8,black,.35)
 box(unit,11,7,-43.04,14,6,.8,iron,.35)
 const mask=carriage('V08',[28,-5,0]),illum=carriage('V09',[70,25,15])
 for(let s of [-1,1]){
  box(illum,s*56,399,-40,9,5,46,iron,1.1)
  for(let j of [-1,1])box(illum,s*56,396,-40+j*10,6,1,5,metal('#ffeb95'))
  box(saddle,s*56,427,-40,8,52,9,sea,1)
 }
 // Two identical 29 mm camera bodies with 8 mm C-mount lenses sit at Z = ±90 mm.
 // Each rotates 18° about its nominal optical centre so both look at the station.
 const cam=(id,dy,dz)=>{
  const g=carriage(id,[0,dy,dz]),a=chunk(g,0,386,90)
  a.rotation.x=Math.PI/10
  return a
 }
 const body=cam('V04',55,80),lens=cam('V05',-30,90)
 const body2=chunk(body.parent,0,386,-90),lens2=chunk(lens.parent,0,386,-90)
 body2.rotation.x=-Math.PI/10;lens2.rotation.x=-Math.PI/10
 const buildCamera=(b,l,z)=>{
  box(b,0,35,0,29,29,29,steel,1.25)
  box(b,0,23,0,29.15,5.1,29.15,dark,1)
  box(b,0,47,0,29.1,5,29.1,iron,1)
  box(b,0,34,14.6,25,11,.34,white)
  label(b,'iRAYPLE',0,36,14.85,20,5,'z','#172b43')
  label(b,'A3504MG100',0,31,14.85,19,3,'z','#163644')
  for(let j of [-1,1]){
   box(saddle,j*17,430,z*103,4,48,22,aqua,1.5);screw(saddle,j*19,420,z*101,'x',3,j)
   for(let x of [-11,11])screw(b,x,23,j*14.65,'z',1.38,j)
  }
  box(b,-5.8,50,0,14,3,16,bright,1)
  box(b,-5.8,51,0,12,3,14,black,.8)
  cyl(b,8,51,0,4.1,5,steel,'y',20)
  cyl(b,8,53,0,3.5,2,black,'y',20)
  for(let [y,r,h,m] of [[19.3,12,2.5,bright],[15,14,6.5,iron],[11,15.3,3,black],[6,16,7,rubber],[1.9,16.1,1,gold],[-3.5,16,10,black],[-9,16.3,2,iron],[-13,16.3,7,black],[-17.5,16.1,2,iron],[-18.6,13.5,.55,black],[-19,10,.6,tint],[-19.3,7.8,.4,black]]){
   cyl(l,0,y,0,r,h,m,'y',52)
  }
  if(detail)for(let i=0;i<44;i++)for(let y of [6,-13])box(l,16.1*Math.cos(i*PI/22),y,16.1*Math.sin(i*PI/22),.55,5.7,.55,iron)
  for(let j of [-3,5])cyl(l,16.8,j,0,1.7,5,steel,'x')
 }
 buildCamera(body,lens,1);buildCamera(body2,lens2,-1)
 for(const z of [1,-1]){
  const shade=chunk(mask,0,386,z*90);shade.rotation.x=z*PI/10;tor(shade,0,-20,0,14,1.2,black,'y')
 }
 const eth=carriage('V07',[65,107,45]),lead=carriage('V02',[-56,82,28])
 tube(eth,[[-6,435,106],[-6,446,110],[-34,452,101],[-43,470,75],[-42,469,-131]],2.7,blue)
 tube(lead,[[8,436,106],[8,444,110],[32,450,100],[41,472,68],[41,473,-128]],1.95,black)
 cyl(lead,8,438,107,4.6,9,bright,'y',20)
 box(eth,-6,440,107,12,14,11,blue,1)
 // The rear camera's cable and power lead leave through the rear slot and run a short way to the loom.
 tube(eth,[[-6,435,-106],[-6,446,-110],[-34,452,-112],[-43,470,-118],[-42,469,-131]],2.7,blue)
 tube(lead,[[8,436,-106],[8,444,-110],[32,450,-113],[41,472,-120],[41,473,-128]],1.95,black)
 cyl(lead,8,438,-107,4.6,9,bright,'y',20)
 box(eth,-6,440,-107,12,14,11,blue,1)
 const motor=part('D01',[-110,15,55]), mount=part('D02',[0,15,80]),belt=part('D03',[0,15,128])
 box(motor,-190,390,137,42,42,39,rubber,3)
 for(let z of [117,156])box(motor,-190,390,z,42,42,6,steel,2)
 for(let x of [-205.5,-174.5])for(let y of [374.5,405.5])screw(motor,x,y,159,'z')
 cyl(motor,-190,390,166,4,23,bright,'z')
 for(let s of [-1,1]){
  let x=s*190
  box(mount,x,404,161.5,42,68,5,aqua,2)
  for(let k of [-12,12])screw(mount,x+k,426,165,'z',3.3)
  cyl(belt,x,390,172,6.4,10,steel,'z')
  for(let z of [167,177])cyl(belt,x,390,z,9.4,1.5,iron,'z')
  screw(belt,x,390,178,'z',3.6)
  box(belt,0,390+s*6.4,172,380,1.8,6,black)
 }
 box(saddle,0,427,172,39,67,7,sea,1.5);box(saddle,0,453,163,39,11,13,aqua,1.5)
 box(saddle,0,396.5,177,40,8,4,iron)
 for(let x of [-13,13])screw(saddle,x,397,180,'z')
 label(saddle,'T J 0 2',0,426,175.7,31,8,'z')
 const drag=part('D07',[0,60,-90]),vid=carriage('V06',[65,78,-42])
 box(drag,0,416,-174,413,5,28,iron,1.5)
 for(let i=0;i<19;i++){
  box(drag,-180+i*10,427,-175,9.6,16,20,rubber,1)
  if(detail)cyl(drag,-180+i*10,427,-164.7,3,.6,steel,'z',12)
 }
 tube(vid,[[16,453,32],[26,472,-32],[38,470,-147],[25,454,-174],[0,430,-174]],3,black)
 const host=part('V01',[-85,40,-122])
 box(host,-115,79,-151,116,116,46,iron,6)
 box(host,-115,79,-129,113,113,3,dark,3)
 for(let j=0;j<16;j++)box(host,-115,55+3.6*j,-127.3,88,1.8,.8,rubber)
 box(host,-115,34,-127.3,104,17,1,black,1)
 for(let j of [-1,1])box(host,-122+j*12,34,-126.5,16,7,1,blue,1)
 cyl(host,-75,34,-126,5,1,mint,'z',18)
 for(let j of [0,1])box(host,-149+j*20,134,-149,16,7,17,rubber,1)
 label(host,'QN10-SE   /   N100',-115,122,-126.9,74,8,'z')
 box(shell,75,36,150,239,40,61,dark,4)
 box(shell,75,39,180.5,235,26,2,aqua,1)
 label(shell,'T J 0 2   -   A',75,39,181.7,86,11,'z')
 for(let x of [-35,184])for(let y of [31,47])screw(shell,x,y,182,'z')
 const stop=part('P05',[95,60,85])
 for(let [y,r,h,m] of [[57,19,3,metal('#ffc52b')],[65,12,13,black],[75,11,9,red],[83,18,10,red],[88,16,3,red]])cyl(stop,163,y,148,r,h,m)
 const start=part('P12',[12,76,82]),panel=part('P13',[-36,96,68])
 for(let [x,col,g] of [[108,metal('#1eb777'),start],[68,blue,panel],[30,white,panel]]){
  cyl(g,x,57,148,12,3,bright);cyl(g,x,60,148,10,5,black);cyl(g,x,64,148,9,4,col)
 }
 const screen=chunk(panel,-12,66,148);screen.rotation.x=-.6
 box(screen,0,0,0,34,24,6,rubber,2)
 const lcd=paint(128,64,c=>{
   c.fillStyle='#06121b';c.fillRect(0,0,128,64);c.fillStyle='#75fff6';c.font='bold 12px monospace'
   c.fillText('VOLUME   mm3',2,12)
   for(let i=0;i<3;i++)c.fillText('ABC'[i]+'  ---.-',3,28+i*15)
 })
 mesh(screen,new T.PlaneGeometry(23,12),new T.MeshBasicMaterial({map:lcd}),0,0,3.1)
 box(shell,208,85,0,4,138,240,iron,2)
 let dcdc=part('P02',[103,66,-70]),drv=part('D06',[95,0,-75])
 for(let [g,y,z,col] of [[drv,55,-67,'#6d4088'],[dcdc,112,-67,'#116e62']]){
  box(g,216,y,z,2,37,62,metal(col),1)
  for(let j of [-1,1]){
   box(g,220,y,z+j*24,7,29,9,blue)
   for(let i=-1;i<2;i++)cyl(g,224,y+8*i,z+j*24,2.6,.5,bright,'x')
  }
  box(g,218,y,z,3,24,28,black)
  for(let i=-4;i<=4;i++)box(g,224,y,z+i*3,12,23,1.5,steel)
  cyl(g,224,y+11,z-17,4,14,black,'x');cyl(g,231,y+11,z-17,3.9,.5,steel,'x')
 }
 const dc=part('P01',[0,-28,-133]),sw=part('P04',[98,32,96])
 box(dc,102,40,-165,54,48,48,dark,3);cyl(dc,102,40,-190,11,8,black,'z');cyl(dc,102,40,-194,7,3,gold,'z')
 box(sw,218,42,106,18,28,20,black,2);box(sw,229,42,106,8,20,15,red,2)
 const seat=part('P10',[0,85,-100])
 box(seat,24,37,-163,90,42,55,dark,3)
 for(let i=0;i<6;i++){
  let fuse=part(['P06','P07','P08','P08','P08','P09'][i],[(i-3)*10,152,-116])
  let x=i*14-11
  if(i===3||i===4){box(fuse,x,58,-160,11,.5,23,black);continue}
  box(fuse,x,63,-160,11,15,23,[red,blue,gold,red,mint,white][i],1.5)
  for(let s of [-1,1])box(fuse,x,53,-160+6*s,3,11,4,bright)
 }
 let loom=part('P11',[30,-28,-80]),signal=part('P14',[111,-32,50]),data=part('P03',[-42,-35,-76])
 if(detail){
  for(let i=0;i<3;i++){
   tube(loom,[[102,45+i*5,-151],[67,65+i*5,-151],[40,45+i*5,-150],[46,35+i*5,-115],[181,41+i*5,-101],[203,96+i*5,-80]],2.4,[red,black,copper][i])
   tube(signal,[[230,60+i*3,71],[234,61+i*3,108],[204,65+i*3,125],[185,42+i*3,148]],1.6,[red,black,blue][i])
   tube(signal,[[-188+i*4,385,121],[-210+i*3,348,134],[-210+i*3,84,133],[-200+i*3,30,122],[-69,26+i*3,121],[35,30,125]],1.7,[red,rubber,blue][i])
  }
  for(let y of [100,200,300,356])box(trim,-214,y,140,23,6,21,rubber,1)
  tube(data,[[229,131,43],[222,151,28],[187,116,-86],[123,81,-124],[-54,49,-115],[-110,34,-126]],2.6,black)
 }else{
  box(loom,95,28,-145,153,8,8,black);box(signal,200,40,120,60,6,6,rubber);box(data,49,30,-108,304,5,5,rubber)
 }
 globalThis.addElectronics(T,root,part,detail)
 for(let g of parts){
  g.userData.base=g.position.clone();pack(g)
  if(detail&&g.name==='V03'){
   unit.updateWorldMatrix(true,false)
   const upright=unit.matrixWorld.clone().invert()
   const center=V(0,0,0).applyMatrix4(unit.matrixWorld)
   upright.premultiply(new T.Matrix4().makeTranslation(center.x,center.y,center.z))
   const turn=new T.Group()
   for(const child of [...g.children])turn.add(child)
   g.add(turn);turn.matrixAutoUpdate=false
   g.userData.inspect=active=>{if(active)turn.matrix.copy(upright);else turn.matrix.identity();turn.matrixWorldNeedsUpdate=true;g.updateMatrixWorld(true)}
  }
  g.traverse(o=>{if(o.isMesh){o.castShadow=detail&&!o.material.transparent;o.receiveShadow=true;o.userData.owner=g}})
 }
 if(!detail){
  let fixed=chunk(root,0,0,0),slide=chunk(root,0,0,0)
  for(let g of parts)(moving.includes(g)?slide:fixed).add(g)
  pack(fixed);pack(slide)
  return {root,parts,setX:x=>slide.position.x=x}
 }
 return {root,parts,setX:x=>{for(let g of moving)g.position.x=x}}
}
window.XQR={robot,box,cyl,tor,mesh,metal,paint,label,pack,tube}
})();


