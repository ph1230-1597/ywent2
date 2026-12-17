// 2.0 • stand-alone sample checks, usable over file://.
const Bench=(()=>{
 const q=s=>document.querySelector(s), pn=n=>Number(n).toLocaleString('zh-CN',{maximumFractionDigits:2})
 const photo=()=>window.XQDocs?.m2||'files/m2.png'
 const doc=(key,label)=>'<a class="link" href="'+(window.XQDocs?.[key]||'files/'+key+'.zip')+'" download="'+label+'.zip">'+icon('Download')+label+'</a>'
 const tasks=[
 ['确认赛规与机型','问清封闭的 GigE 点对点采图能否用于比赛。两台相机各连主机一个网口，不设网关或 DNS，关闭其余网卡、Wi-Fi 和蓝牙。未确认前先借样。'],
 ['验证投影与相机视场','用哑光板标出 120 × 120 mm。按每站 ±15 mm，在 230、290、350 mm 投网格，记录两台相机与投影共同覆盖的区域。核对四角和接缝。'],
 ['检查焦点与换帧','290 mm 调好后锁焦。固定亮度、曝光、增益和白平衡相关处理，关动态增强、梯形和自动对焦。每次先换图并等待，软件触发后收完整帧再换图。每停位两台相机各收齐 36 帧。'],
 ['验证卷帘与灰度','用灰场试多档曝光，观察横带、过曝、调制度和漂移。用解码包分别读入两台相机的 36 张原始灰度图。检查无效掩膜是否穿过样件轮廓、孔底或关键曲面。确认缺帧可自动重拍。'],
 ['测槽孔与曲面','做多高度标定，测已知尺寸的平板、台阶、15 mm 开口和 5 mm 深的槽孔、喷砂铝曲面。记录重复性和拼接残差。前后两台相机互补遮挡；四路仍缺测的格子保留标志，不补零。'],
 ['完成离线演练','在实装角度连跑 20 分钟，检查散热和电量。在 600 秒内自动完成三件测量和一次结果提交，考虑重拍余量。再次核对实物尺寸、重量、接线和紧急停止。']
 ]
 function init(){
  const sample=['V03','V04','V05','V02','V06','V07']
  const host=q('#bench')
  host.innerHTML='<div class="benchWrap"><div class="benchBanner"><div><div class="eyebrow"><span></span>TJ02-A　/　2.0</div><h1>单工位验证</h1></div><button class="outline" data-buy="price">'+icon('List')+'报价试算</button></div>'+
  '<div class="bcols"><article class="bcard opticCard"><div class="brow"><h2>投影覆盖范围</h2><span class="bstatus" id="edgeBadge">几何估算</span></div>'+
  '<p>将 M2 侧转 90°，沿 X 轴左右各移动 15 mm。拖动高度，检查两幅投影能否盖住 120 mm 的样件。</p>'+
  '<div class="labView"><svg viewBox="0 0 530 300" id="fieldPlot" role="img" aria-label="两次投影和目标俯视范围，尺寸为毫米"></svg>'+
  '<div class="legend"><span>左停位</span><span>右停位</span><span>目标外框</span></div></div>'+
  '<div class="brow"><label for="labH">样件高度</label><strong id="labHeight"></strong></div><input aria-label="样件高度" id="labH" type="range" min="0" max="120" value="120">'+
  '<div class="labStops">'+[0,60,120].map(h=>'<button data-high="'+h+'">'+h+' mm</button>').join('')+'</div>'+
  '<div class="bStats" id="labStats" aria-live="polite"></div>'+
  '<details id="geometry"><summary>用实测光斑修正偏轴与投射比</summary><p>投影口垂直对着距镜头 290 mm 的测试板，先不反倾。沿短边方向，以镜头轴线落点为零，向偏移一侧为正。填入靠负向和靠正向的两条亮边坐标。跨过轴线时左值填负数。</p>'+
  '<div class="entryRow"><label>左边界 / mm<input type="number" value="0" step="any" id="edgeA"></label><label>右边界 / mm<input type="number" value="135.9375" step="any" id="edgeB"></label><button class="outline" id="edgeReset">恢复标称</button></div><p id="edgeRead"></p></details>'+
  '<p class="fine">按一侧落轴估算标称 100% 偏轴。仅表示理想针孔光路。未计失焦、暗角、遮挡和安装公差，不能作为精度证明。实测输入只影响本页。</p></article>'+
  '<div class="bstack"><article class="bcard"><div class="brow"><h2>第一批采购</h2><strong class="bPrice">¥3,048</strong></div><p>先借电脑、支架和量具。投影、两台相机和两支镜头按团队选款价计，供电与线材暂估。也可先买一台相机验证，再加第二台（+¥939）。</p>'+
  '<div class="sampleRows">'+sample.map((k,i)=>'<button data-buy="'+k+'"><img alt="" src="'+XQThumb[k]+'"><span><b>'+['AOME M2','华睿 A3504MG100 ×2','M2808 系列 · 8 mm ×2','6 针电源线及适配器 ×2','HDMI 随动线','千兆高柔网线 ×2'][i]+'</b><small>'+['团队询价 · 供方联系','团队选款 · 淘宝','团队选款 · 淘宝','暂估 · 优先同店配套','暂估 · 先试随附线','暂估 · 随动一根'][i]+'</small></span><strong>¥'+pn(by(k).price)+'</strong>'+icon('ChevronRight')+'</button>').join('')+'</div>'+
  '<div class="brow bsummary"><span>投影 + 两台相机 + 两支镜头 ¥2,700</span><button data-page="bom">全部 55 项 '+icon('ChevronRight')+'</button></div></article>'+
  '<article class="bcard"><h2>一定要用 DLP 吗？</h2><p>不必。静态灰码与相移可以用 LCD 投影。已有 LCD 可先借测，能接 HDMI、原尺寸输出且三处锁焦清晰才值得换。普通 LCD 屏还需要投影光路。</p><p>本版采用已询价的 M2。DLP 要查时序亮带，LCD 要查像素栅格、黑位和过渡残影。两者都要验证亮度响应与卷帘读出。</p><div class="benchBtns"><button class="outline" data-buy="V03">M2 验样要求</button><button class="outline" id="modelLink">查看实物与模型</button></div></article></div></div>'+
  '<article class="bcard bchecks"><div class="brow"><h2>上机检查</h2><strong id="doneLab"></strong></div><p>逐项完成后勾选，记录保存在当前浏览器。勾选只作试验记录。</p><div class="checkGrid">'+tasks.map(([t,n],i)=>'<label><input type="checkbox" id="labTick'+i+'"><span><strong>'+(i+1)+'　'+t+'</strong><small>'+n+'</small></span></label>').join('')+'</div><div class="benchBtns">'+doc('targets','M2 试投与 36 帧序列')+doc('host','实拍解码与主机测试')+doc('panel','P13 结果显示联调')+'<button class="outline" id="recordLab">'+icon('Download')+'导出检查记录</button></div></article></div>'
  function render(){
   let h=q('#labH').valueAsNumber,d=350-h,a=q('#edgeA').valueAsNumber,b=q('#edgeB').valueAsNumber
   q('#labHeight').textContent=h+' mm'
   const valid=Number.isFinite(a)&&Number.isFinite(b)&&a<b&&a>=-580&&b<=580
   const tilt=(Math.atan(b/290)+Math.atan(a/290))/2
   const r=d*Math.tan((Math.atan(b/290)-Math.atan(a/290))/2), z=x=>(d*Math.cos(tilt)-x*Math.sin(tilt))*(b-a)*8/9/290
   const margin=r-45,over=2*r-30,zmin=Math.min(z(r),z(-r))
   const enough=margin>=0&&over>=0&&zmin>=60
   q('#edgeBadge').textContent=!valid?'待输入':enough?'理想覆盖':'需调整光路'
   q('#edgeBadge').classList.toggle('low',!valid||!enough)
   q('#edgeRead').textContent=valid?'建议初始反倾角 '+(tilt*180/Math.PI).toFixed(2)+'°，按 16∶9 换算投射比 '+(290*9/16/(b-a)).toFixed(3)+'。接近极限时必须逐高度实拍。':'左边界须小于右边界。两项都应在 −580 至 580 mm 之间。'
   q('#labStats').innerHTML=valid?[['单幅宽度',2*r],['合并外宽',2*r+30],['重叠宽度',Math.max(over,0)],['每侧余量',margin]].map(([k,v])=>'<div>'+k+'<b>'+v.toFixed(2)+'<small> mm</small></b></div>').join(''):''
   const plot=q('#fieldPlot')
   if(!valid){plot.innerHTML='';return}
   const sc=Math.min(1.32,124/Math.max(70,z(-r),z(r)),197/(15+r))
   const poly=delta=>[[-r,-1],[r,-1],[r,1],[-r,1]].map(([x,t])=>[(delta+x)*sc,t*z(x)*sc].join(',')).join(' ')
   const m=60*sc
   plot.innerHTML='<defs><pattern id="meshLab" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="#2f5266"/></pattern></defs><rect width="530" height="300" fill="url(#meshLab)"/><g transform="translate(265,150)">'+
   '<path d="M-244 0H244M0 -136V136" stroke="#426072" stroke-dasharray="4 5"/><text x="230" y="-10" fill="#8faab9">X</text><text x="8" y="139" fill="#8faab9">Z</text>'+
   '<polygon points="'+poly(-15)+'" fill="#14c9ad" fill-opacity=".23" stroke="#33d7c2" stroke-width="2"/><polygon points="'+poly(15)+'" fill="#439aff" fill-opacity=".22" stroke="#70aff7" stroke-width="2"/>'+
   '<rect x="'+(-m)+'" y="'+(-m)+'" width="'+2*m+'" height="'+2*m+'" stroke="#ffcd81" stroke-width="2" stroke-dasharray="5 4" fill="none"/><g text-anchor="middle" fill="#f5ffff" font-size="15"><text y="-5" font-weight="600">120 × 120</text><text y="17" font-size="12">mm</text></g></g>'+
   '<g fill="#bcdae7" font-size="13"><text x="16" y="23">俯视 · XZ</text><text x="511" text-anchor="end" y="23">工作距 '+d+' mm</text><text x="16" y="283">反倾 '+(tilt*180/Math.PI).toFixed(2)+'°</text><text x="511" y="283" text-anchor="end">最窄 Z '+(2*zmin).toFixed(1)+' mm</text></g>'
  }
  for(let id of ['#labH','#edgeA','#edgeB'])q(id).oninput=render
  host.querySelectorAll('[data-high]').forEach(el=>el.onclick=()=>{q('#labH').value=el.dataset.high;render()})
  q('#edgeReset').onclick=()=>{q('#edgeA').value=0;q('#edgeB').value=135.9375;render()}
  q('#modelLink').onclick=()=>select('V03')
  const boxes=Array.from(host.querySelectorAll('input[type=checkbox]'))
  function tick(save){
   q('#doneLab').textContent=boxes.filter(x=>x.checked).length+' / '+tasks.length+' 项'
   if(save)try{localStorage.setItem('yw2-lab-v2',JSON.stringify(boxes.map(x=>x.checked)))}catch{q('#doneLab').textContent+=' · 仅本次'}
  }
  boxes.forEach((e,i)=>{try{e.checked=!!JSON.parse(localStorage.getItem('yw2-lab-v2'))?.[i]}catch{}e.onchange=()=>tick(true)})
  q('#recordLab').onclick=()=>{
   const txt=['Ywent2 2.0　单工位检查日志',new Date().toLocaleString('zh-CN'),'模型输入，未证明实测有效','样件高 '+q('#labH').value+' mm，290 mm 处边界 '+q('#edgeA').value+' / '+q('#edgeB').value+' mm',q('#edgeRead').textContent,q('#labStats').innerText,'',...tasks.map(([t,n],i)=>(boxes[i].checked?'[已勾选] ':'[待验证] ')+t+'\r\n'+n+'\r\n记录　\r\n')].join('\r\n')
   const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff',txt],{type:'text/plain;charset=utf-8'}));a.download='Ywent2_单工位验收记录.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
  }
  tick(false);render()
 }
 return {init,photo}
})()

