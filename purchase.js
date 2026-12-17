// Uses only local data. Supplier sites receive a request only when a visitor chooses a link.
const Purchase=(()=>{
 const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;')
 const link=(name,url,cls='')=>'<a class="'+cls+'" target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+esc(name)+icon('ExternalLink')+'</a>'
 const copy=(name,s)=>'<button type="button" class="buyCopy" data-copy="'+esc(s)+'">'+icon('Copy')+name+'</button>'
 const meta=id=>TJBuy[id], codes=[
  ['V09','C2895481',8,'XL-504UWC'],['V09','C410679',8,'150 Ω 1/4 W'],['D05','C119339',4,'4.7 kΩ 1/4 W'],['D06','C1584261',2,'ULD1V101MPD1TD'],
  ['P04','C3763015',1,'JWMW21RA1A']
 ]
 const board=XQParts.filter(p=>p.code).map(p=>[p.id,p.code,p.qty+p.spare,p.model])
 const supplierRefs={
  V01:[['厂商公布的销售渠道','https://www.texhoominipc.com/contact-us/'],['参考配置与尺寸','https://detail.zol.com.cn/2112/2111285/param.shtml']],
  V02:[['A3504MG100 规格表','https://51camera.com.cn/uploadfile/2021/1121/20211121014150110.pdf#page=2']],
  V03:[['条纹投影技术综述','https://www.mdpi.com/2673-8244/6/1/3'],['DLP 偏轴图解','https://cdn.sparkfun.com/assets/0/0/7/e/8/16437-Getting-Started-DLP660TE_Digital_Micromirror_Device__DMD_.pdf#page=14']],
  V04:[['华睿规格书','https://51camera.com.cn/uploadfile/2021/1121/20211121014150110.pdf#page=2'],['GigE 使用手册','https://file.irayple.com/download/CPQ/GigE_%2810GigE%29_Area_Scan_Camera_User_s_Manual_V1.0.0.pdf']],
  D05:[['欧姆龙规格','https://www.ia.omron.com/products/family/436/specification.html'],['工作模式及接线','https://www.ia.omron.com/data_pdf/cat/ee_e617-e1_3_1_csm1074318.pdf?id=436#page=5']],
  D06:[['DRV8825 参考板','https://www.pololu.com/product/2133']],
  P01:[['插座尺寸及载流','https://www.kycon.com/Pub_Eng_Draw/KPJX-PM-4S.pdf']],
  P02:[['DFR1025 输出设置','https://wiki.dfrobot.com.cn/_SKU_DFR1025_DC-DC_%E9%99%8D%E5%8E%8B%E6%A8%A1%E5%9D%97_60W'],['备用电源规格','https://www.meanwell.com.cn/upload/pdf/SD-25/SD-25-SPEC-CN.PDF']],
  P04:[['NKK 触点规格','https://www.nkkswitches.com/wp-content/themes/impress-blank/search/inc/part.php?part_no=JWMW21RA1A']],
  P09:[['Bourns 系列焊盘图','https://www.bourns.com/docs/Product-Datasheets/SF-2410FP-T.pdf#page=4']],
  T01:[['明纬规格与针脚','https://www.meanwell.com.cn/upload/pdf/GST160A/GST160A-SPEC-CN.PDF']],
  PCB:[['板厂操作说明','https://www.jlc.com/portal/server_guide_4041.html']]
 }
 const related={V01:['V04','V03','P13','V07'],V02:['V04','V07'],V03:['V06','M03','P08','T01'],V04:['V05','V02','V07','D07'],V05:['V04','M03'],V06:['V01','V03'],V07:['V04','V02','D07'],D01:['D02','D03','D06'],D05:['P14'],D07:['V06','V07'],P01:['T01'],P02:['P08'],P08:['P10'],P09:['P10'],P10:['P06','P07','P08','P09'],T01:['P01','P06'],M03:['V03','V04','V05'],U1:['U1座','P03']}
 function keywords(p){
  const b=meta(p.id)
  return [b.status,...b.items.flatMap(i=>[i.title,i.shop,i.q,i.kind])].join(' ')
 }
 function button(p,wide=false){
  const b=meta(p.id)
  const name=wide?icon('ShoppingCart')+'采购渠道 <span>'+b.status+'</span>':b.status
  return '<button class="buyEntry '+(wide?'buyWide ':'')+(b.status==='厂家询价'||b.status==='按图加工'?'custom':'')+'" data-buy="'+p.id+'" aria-label="'+p.id+' '+p.name+' 采购渠道 '+b.status+'">'+name+icon('ChevronRight')+'</button>'
 }
 function line(i){
  const label=i.url?link(i.shop+' · '+i.kind,i.url,'storeLink'):'<small>按规格搜索</small>'
  return '<article><div class="offerTitle"><strong>'+esc(i.title)+'</strong>'+label+'</div><div class="queryLine"><span>'+esc(i.q)+'</span>'+copy('复制搜词',i.q)+'</div><div class="market"><span>平台搜索</span>'+TJMarkets(i.q).map(([k,v])=>link(k,v)).join('')+'</div></article>'
 }
 function fileLink(name,f,save){
  return '<a class="link" href="'+(window.XQDocs?.[f]||'files/'+f+'.zip')+'" download="'+save+'">'+icon('Download')+name+'</a>'
 }
 function batch(){
  return '<div class="purchase" data-part="lc"><div class="eyebrow"><span></span>立创商城　/　批量采购</div><h2>立创批量配单</h2><div class="buyNote">主板 13 种，配套电气件 5 种。清单已含备料，采用其他方案时先去掉对应行。不要再重复导入原 13 种备料表。</div>'+
   '<div class="batchActions"><button class="primary" id="lcCsv">'+icon('Download')+'下载 18 种配单 CSV</button>'+link('打开立创 BOM 配单','https://www.szlcsc.com/bom.html','storeLink')+'</div>'+
   '<p>将 CSV 上传到立创 BOM，匹配「立创编码」和「采购数量」。核对封装、起订量、库存与替代建议后再下单。</p>'+
   [codes,board].map((set,j)=>'<h3>'+(j?'主板元件 · 13 种':'配套电气件 · 5 种')+'</h3><div class="batchRows">'+set.map(([id,code,n,title])=>'<button data-buy="'+id+'"><b>'+code+'</b><span>'+id+'　'+esc(title)+'</span><b>× '+n+'</b>'+icon('ChevronRight')+'</button>').join('')+'</div>').join('')+'</div>'
 }
 function downloadLC(){
  const data=[['立创编码','采购数量','对应编号','规格备注'],...[...board,...codes].map(([id,code,n,title])=>[code,n,id,title])]
  const raw=data.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n')
  const a=document.createElement('a')
  a.download='TJ02-A_立创批量配单_18种.csv'
  a.href=URL.createObjectURL(new Blob(['\ufeff',raw],{type:'text/csv;charset=utf-8'}))
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }
 function costing(){
  return '<div class="purchase" data-part="price"><div class="eyebrow"><span></span>TJ02-A　/　报价试算</div><h2>按到手价核算预算</h2>'+
   '<div class="buyNote">填入含税运的单价。主机按控制价，光学三件按团队选款价，其他为暂估。借用仍需按赛规申报。</div>'+
   '<div class="trialInputs">'+[['V03','投影仪'],['V04','相机 ×2'],['V05','镜头 ×2'],['V02','相机供电 ×2'],['V06','HDMI 线'],['V07','网线 ×2'],['V01','主机含电源']].map(([k,t])=>'<label>'+t+'（元）<input aria-label="'+t+'" type="number" id="price'+k+'" min="0" max="999999" step="0.01" value="'+by(k).price+'"></label>').join('')+'</div>'+
   '<div class="trialResults" role="status" id="trialTotals"></div><p id="difference"></p><div class="buyEnd">计入估价按装机价仅扣除通用主机。试算只在当前窗口生效，清单与采购表仍保留估算价。</div><div class="crossLinks"><button id="priceReset">恢复估价</button><button data-buy="V01">选主机</button><button data-buy="V03">选光机</button></div></div>'
 }
 function bindPrice(modal){
  const fields=['V01','V02','V03','V04','V05','V06','V07'].map(id=>[id,modal.querySelector('#price'+id)])
  function priceCheck(){
   const result=modal.querySelector('#trialTotals'),extra=modal.querySelector('#difference')
   extra.textContent=''
   if(fields.some(([,el])=>!el.value||!el.validity.valid)){result.textContent='请输入 0 到 999999 元的金额，最多两位小数。';return}
   const edits=Object.fromEntries(fields.map(([k,e])=>[k,e.valueAsNumber])),cost=p=>edits[p.id]??p.price
   const installed=XQParts.reduce((a,p)=>a+p.qty*cost(p),0)
   const sum=XQParts.reduce((a,p)=>a+(p.qty+p.spare)*cost(p),0)
   const net=installed-edits.V01
   result.innerHTML=[['含备料采购',sum],['装机估价',installed],['计入估价',net]].map(([n,x])=>'<div>'+n+'<strong>'+money(x)+'</strong></div>').join('')
   const optics=edits.V03+2*edits.V04+2*edits.V05
   extra.textContent='投影、两台相机和两支镜头 '+money(optics)+'。单工位整套 '+money(optics+2*edits.V02+edits.V06+2*edits.V07)+'（借电脑和支架）。全套如借到 T02 标定器材和 T03 样件，预计支出 '+money(sum-by('T02').price-by('T03').price)+'。'
  }
  for(let [,el] of fields)el.oninput=priceCheck
  modal.querySelector('#priceReset').onclick=()=>{for(let [k,el] of fields)el.value=by(k).price;priceCheck()}
  priceCheck()
 }
 function hostInfo(){
  return '<div class="hostTest"><h3>先用现有电脑试一站</h3><p>两台相机同步输出 2592 × 1944 Mono8，逐停位写入 SSD，再按 64 行分块解码。128 GB SSD 装好系统和软件后建议留 25 GB 空间。结果经 USB 给 Pico，HDMI 全屏输出条纹。</p>'+
  '<div class="trialResults"><div>单帧 ×2 相机<strong>9.62 MiB</strong></div><div>每停位 36 帧<strong>346 MiB</strong></div><div>三件六停位<strong>2.02 GiB</strong></div></div>'+
  '<details><summary>开发机实测与目标机验收</summary><p>Ryzen 9 7845HX 合成图测试，写盘、读回及解码三轮合计耗时的中位数 0.499 秒，进程峰值 49.30 MiB。读回可能命中缓存。未测 N100、GigE 采图、投影同步、三角化和积分。</p>'+
  '<p>在新主机上验证 720p 全屏、两路 1 Gbps 点对点采图、两台相机同帧触发、固定曝光与 36 帧完整性。19 秒内收齐一组要求平均约 1.90 帧/秒。用实际卷帘相机调稳图等待时间，不按标称帧率倒推。禁用无线，先确认 GigE 直连符合赛方要求。</p></details>'+
  '<details id="timing"><summary>低配电脑能否在 10 分钟内完成</summary><p>填入实测秒数。采集含换图、等待与 36 帧写盘。处理含左右两组解码、重建和融合积分。预填值来自仿真，未用开发机跑分代替。</p>'+
  '<div class="trialInputs"><label>每停位采集<input type="number" min="0.01" step="any" max="3600" value="19" id="capSec"></label><label>每件处理<input type="number" min="0.01" step="any" max="3600" value="16" id="cpuSec"></label></div>'+
  '<div id="timeResult" class="trialResults" role="status"></div><p id="timeHint"></p><div class="buyEnd">串行估算，每站定位 5 秒，每次站内移动 3 秒，提交 3 秒。若程序并行或需重拍，请按整机计时复核。</div></details>'+
  fileLink('下载低配主机验收脚本与记录','host','低配主机验收.zip')+'</div>'
 }
 function bindTime(modal){
  const inputs=Array.from(modal.querySelectorAll('#timing input'))
  const totals=modal.querySelector('#timeResult'),hint=modal.querySelector('#timeHint')
  function updateTime(){
   if(inputs.some(x=>!x.value||!x.validity.valid)){totals.textContent='请填入 0.01 至 3600 秒。';hint.textContent='';return}
   const [capture,work]=inputs.map(x=>x.valueAsNumber)
   const times=[1,3].map(n=>3*(5+n*(2*capture+3+work)+(n-1)*3)+3)
   totals.innerHTML=times.map((v,i)=>'<div>'+(i?'三次取中':'单次扫描')+'<strong>'+Number(v.toFixed(2))+' 秒</strong>'+(v>600?'超时 ':'剩余 ')+Number(Math.abs(600-v).toFixed(2))+' 秒</div>').join('')
   hint.textContent=times[0]>=600?'单次扫描已没有余量，需缩短采集或处理时间。':times[1]>=600?'建议选单次扫描。三次取中已没有余量。':'两种模式预计均可完成，需另留重拍和异常处理时间。'
  }
  inputs.forEach(x=>x.oninput=updateTime);updateTime()
 }
 function coverage(){
  return '<div class="hostTest"><h3>两次投影能否盖住目标</h3><div class="coverTop"><label for="sampleHeight">目标高度</label><strong id="heightLabel"></strong></div><input type="range" id="sampleHeight" min="0" max="120" value="120">'+
   '<div class="coverPlot"><i></i><i></i><span>120 mm 目标宽度</span></div><p id="coverNumbers" role="status"></p><div class="buyEnd">蓝绿两条分别表示沿 X 左右移动 15 mm 后的照明范围。假设 100% 偏轴为一侧落轴，并向相反方向倾斜 12.56°。现场要扣除暗角和视野盲区。</div></div>'
 }
 function bindHeight(modal){
  const range=modal.querySelector('#sampleHeight')
  range.oninput=()=>{
   const h=+range.value,x=2*(350-h)*TJLab.optics.tan
   modal.querySelector('#heightLabel').textContent=h+' mm'
   modal.querySelectorAll('.coverPlot i').forEach((e,i)=>{e.style.width=x/2+'%';e.style.left=(100+(i?15:-15)-x/2)/2+'%'})
   modal.querySelector('#coverNumbers').textContent='单幅 '+x.toFixed(2)+' mm，两幅合并 '+(x+30).toFixed(2)+' mm，重叠 '+(x-30).toFixed(2)+' mm。理想情况下每侧余量 '+((x-90)/2).toFixed(2)+' mm。'
  }
  range.oninput()
 }

  function lcdAlt(){
   const a=meta('V03').alt
   if(!a)return''
   const cell=(c,th)=>'<'+(th?'th':'td')+'>'+esc(c)+'</'+(th?'th':'td')+'>'
   return '<details class="altBox" id="altLcd"><summary>LCD 备选对比 · '+esc(a.name)+'（'+esc(a.price)+'）</summary>'+
    '<p class="buyNote">'+esc(a.verdict)+'</p>'+
    '<div class="altWrap"><table class="altTable"><thead><tr><th>核对项</th><th>'+esc(a.name)+'</th><th>AOME M2 · 主方案</th></tr></thead><tbody>'+
    a.rows.map(r=>'<tr>'+r.map((c,i)=>cell(c,!i)).join('')+'</tr>').join('')+'</tbody></table></div>'+
    '<div class="altLinks"><span>'+esc(a.name)+'</span>'+a.links.map(([k,v])=>link(k,v)).join('')+'</div>'+
    '<div class="ask"><details><summary>查看卖家询样话术</summary><p>'+esc(a.ask)+'</p></details>'+copy('复制询样话术',a.ask)+'</div>'+
    '<div class="altLinks"><span>其他可询样</span>'+a.also.map(([k,v])=>link(k,v)).join('')+'</div><p class="altSmall">'+esc(a.alsoNote)+'</p>'+
    fileLink('下载 LCD 与 M2 验样单 · 含卖家话术与实测记录表','complete','体积测量_2027_完整设计包.zip')+'</details>'
  }
 function detail(p){
  const id=p.id,b=meta(id),near=related[id]||[]
  const n=p.qty+p.spare
  return '<div class="purchase" data-part="'+id+'"><div class="eyebrow"><span></span>'+id+'　/　'+b.status+'</div><h2>'+p.name+' <small>含备料 '+n+' '+p.unit+'</small></h2>'+
   '<div class="buyNote">'+esc(b.note)+'</div>'+
   (id==='V01'?'<div class="hostLine">天虹 QN10-SE　·　全新 N100　·　8 GB + 128 GB</div>':'')+
   (b.contact?'<div class="buyContact"><span>'+esc(b.contact)+'</span>'+copy('复制邮箱',b.contact)+'</div>':'')+
   (b.ask?'<div class="ask"><details><summary>查看询价单</summary><p>'+esc(b.ask)+'</p></details>'+copy('复制询价单',b.ask)+'</div>':'')+
   (id==='V01'?hostInfo():id==='V03'?'<div class="benchBtns"><button class="outline" data-photo>查看供方原图</button><button class="outline" data-checklab>用实测偏轴试算</button></div>'+coverage()+lcdAlt():'')+
   (id==='V04'?'<div class="batchActions">'+fileLink('实拍解码与主机测试','host','低配主机验收.zip')+'</div>':'')+
   (id==='P13'?'<div class="batchActions">'+fileLink('P13 结果显示联调','panel','P13_结果显示联调.zip')+'</div>':'')+
   (id==='P09'?'<div class="batchActions">'+fileLink('下载 P09 转接板 Gerber','p09','P09_采样保险转接板_Gerber.zip')+'<small>独立打样，未经实物验证</small></div>':'')+
   '<div class="offers">'+b.items.map(line).join('')+'</div>'+
   (b.checks?'<div class="buyChecks">'+fileLink('验样图与 36 帧序列 · 1280 × 720','targets','V03_光机验样图.zip')+'<h3>消费投影验收清单</h3>'+b.checks.map(([k,v])=>'<p><b>'+k+'</b>'+esc(v)+'</p>').join('')+'</div>':'')+
   (id==='PCB'?fileLink('下载含 Gerber 的工程包','eda','TJ02-A_EDA.zip'):'')+
   '<div class="crossLinks">'+(['V01','V02','V03','V04','V05','V06','V07'].includes(id)?'<button data-buy="price">报价试算</button>':'')+(p.code||codes.some(e=>e[0]===id)?'<button data-buy="lc">'+icon('CircuitBoard')+'立创批量配单</button>':'')+
    (supplierRefs[id]||[]).map(([name,url])=>link(name,url)).join('')+
    near.map(k=>'<button data-buy="'+k+'">'+k+' '+by(k).name+icon('ChevronRight')+'</button>').join('')+'</div>'+
   '<div class="buyEnd">商品页与平台搜索均需联网，可能要求登录。若跳转失败，请复制搜词到对应 App。多家渠道可选其一，价格、库存和配送以商家为准。</div></div>'
 }
 function open(id){
  if(id==='list'){document.querySelector('#modal').close();navigate('bom');return}
  if(id!=='lc'&&id!=='price'&&!by(id))return
  dialog(id==='price'?costing():id==='lc'?batch():detail(by(id)))
  const modal=document.querySelector('#modal')
  if(id==='V01')bindTime(modal)
  if(id==='price')bindPrice(modal)
  if(id==='V03')bindHeight(modal)
  if(id==='lc')modal.querySelector('#lcCsv').onclick=downloadLC
  modal.querySelector('#dismiss').focus({preventScroll:true})
  modal.querySelector('#dialogBody').scrollTop=0
  modal.scrollTop=0
 }
 document.addEventListener('click',e=>{
  const target=e.target.closest('[data-buy]')
  if(target)open(target.dataset.buy)
 })
 const accessoryCodes=id=>codes.filter(row=>row[0]===id).map(row=>row[1])
 const head=['配套件立创编码','渠道','分项及备选','渠道入口','采购核对','联系渠道','询价内容','换型复核','平台搜词','淘宝搜索','京东搜索','拼多多搜索']
 function cells(p){
  const b=meta(p.id),items=b.items
  return [accessoryCodes(p.id).join(' | '),b.status,items.map(i=>i.title).join(' | '),items.map(i=>i.shop+' '+i.kind+' '+i.url).join(' | '),b.note,b.contact||'',b.ask||'',(b.checks||[]).map(a=>a.join(' ')).join(' | '),items.map(i=>i.q).join(' | '),...[0,1,2].map(index=>items.map(i=>TJMarkets(i.q)[index][1]).join(' | '))]
 }
 return {button,keywords,open,head,cells,accessoryCodes}
})()

