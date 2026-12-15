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
  V02:[['屏幕接线与文档','https://docs.waveshare.net/5inch_HDMI_LCD_H/User-Guide-PC/']],
  V03:[['TI 微镜规格','https://www.ti.com.cn/product/cn/DLP4500']],
  V04:[['海康机器人规格','https://www.hikrobotics.com/cn/machinevision/productdetail/?id=9920']],
  V05:[['原厂镜头图纸','https://www.hikrobotics.com/cn2/source/vision/document/2023/4/27/MVL-MF0828M-8MP_20221024.pdf']],
  D05:[['欧姆龙规格','https://www.ia.omron.com/products/family/436/specification.html'],['工作模式及接线','https://www.ia.omron.com/data_pdf/cat/ee_e617-e1_3_1_csm1074318.pdf?id=436#page=5']],
  D06:[['DRV8825 参考板','https://www.pololu.com/product/2133']],
  P01:[['插座尺寸及载流','https://www.kycon.com/Pub_Eng_Draw/KPJX-PM-4S.pdf']],
  P02:[['DFR1025 输出设置','https://wiki.dfrobot.com.cn/_SKU_DFR1025_DC-DC_%E9%99%8D%E5%8E%8B%E6%A8%A1%E5%9D%97_60W'],['备用电源规格','https://www.meanwell.com.cn/upload/pdf/SD-25/SD-25-SPEC-CN.PDF']],
  P04:[['NKK 触点规格','https://www.nkkswitches.com/wp-content/themes/impress-blank/search/inc/part.php?part_no=JWMW21RA1A']],
  P09:[['Bourns 系列焊盘图','https://www.bourns.com/docs/Product-Datasheets/SF-2410FP-T.pdf#page=4']],
  T01:[['明纬规格与针脚','https://www.meanwell.com.cn/upload/pdf/GST160A/GST160A-SPEC-CN.PDF']],
  PCB:[['板厂操作说明','https://www.jlc.com/portal/server_guide_4041.html']]
 }
 const related={V03:['V06','M03','P08','T01'],V04:['V05','V07','D07'],V05:['V04','M03'],V06:['V02','V03'],V07:['V04','D07'],D01:['D02','D03','D06'],D05:['P14'],D07:['V06','V07'],P01:['T01'],P02:['P08'],P08:['P10'],P09:['P10'],P10:['P06','P07','P08','P09'],T01:['P01','P06'],M03:['V03','V04','V05'],U1:['U1座','P03']}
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
 function detail(p){
  const id=p.id,b=meta(id),near=related[id]||[]
  const n=p.qty+p.spare
  return '<div class="purchase" data-part="'+id+'"><div class="eyebrow"><span></span>'+id+'　/　'+b.status+'</div><h2>'+p.name+' <small>含备料 '+n+' '+p.unit+'</small></h2>'+
   '<div class="buyNote">'+esc(b.note)+'</div>'+
   (b.contact?'<div class="buyContact"><span>'+esc(b.contact)+'</span>'+copy('复制电话',b.contact.match(/\d{11}/)[0])+'</div>':'')+
   (b.ask?'<div class="ask"><details><summary>查看询价单</summary><p>'+esc(b.ask)+'</p></details>'+copy('复制询价单',b.ask)+'</div>':'')+
   (id==='P09'?'<div class="batchActions">'+fileLink('下载 P09 转接板 Gerber','p09','P09_采样保险转接板_Gerber.zip')+'<small>独立打样，未经实物验证</small></div>':'')+
   '<div class="offers">'+b.items.map(line).join('')+'</div>'+
   (b.checks?'<div class="buyChecks">'+fileLink('下载验样图和说明 · 1280 × 800','targets','V03_光机验样图.zip')+'<h3>换用此光机前</h3>'+b.checks.map(([k,v])=>'<p><b>'+k+'</b>'+esc(v)+'</p>').join('')+'</div>':'')+
   (id==='PCB'?fileLink('下载含 Gerber 的工程包','eda','TJ02-A_EDA.zip'):'')+
   '<div class="crossLinks">'+(p.code||codes.some(e=>e[0]===id)?'<button data-buy="lc">'+icon('CircuitBoard')+'立创批量配单</button>':'')+
    (supplierRefs[id]||[]).map(([name,url])=>link(name,url)).join('')+
    near.map(k=>'<button data-buy="'+k+'">'+k+' '+by(k).name+icon('ChevronRight')+'</button>').join('')+'</div>'+
   '<div class="buyEnd">商品页与平台搜索均需联网，可能要求登录。若跳转失败，请复制搜词到对应 App。多家渠道可选其一，价格、库存和配送以商家为准。</div></div>'
 }
 function open(id){
  if(id==='list'){document.querySelector('#modal').close();navigate('bom');return}
  if(id!=='lc'&&!by(id))return
  dialog(id==='lc'?batch():detail(by(id)))
  const modal=document.querySelector('#modal')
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

