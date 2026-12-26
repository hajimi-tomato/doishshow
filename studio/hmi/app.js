'use strict'
const $ = s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const reduce=matchMedia('(prefers-reduced-motion:reduce)')
const pressed=(list,target)=>list.forEach(b=>b.setAttribute('aria-pressed',b===target))
const meterModes = {
 drive:{label:'行驶',note:'转向提示只占挡位下方的一条窄带，车道与两侧表盘依然完整。'},
 park:{label:'驻车',note:'驻车原稿 · 车辆改为侧面视图，左前胎的 1.5 bar 被标出；媒体与行车数据留在右边。'},
 charge:{label:'充电',note:'充电原稿 · 视线转向 64% 电量和剩余 23 分钟，媒体区让位给充电进度。'}
}
const meterHeading=$('#drive h2'),meterIntro=$('#drive .twocol p')
const meterCopy={
 drive:[meterHeading.innerHTML,meterIntro.textContent],
 park:['车停下了，<br>哪里需要留意？','车道退出画面，车辆转向侧面。左侧四个胎压值对应四个车轮，左前轮的读数与上方提醒呼应。'],
 charge:['还要等多久，<br>才可以再出发？','充电时，电量和等待时间靠在一起。先看到 64%，再往下读到剩余 23 分钟，右侧只留下车。']
}
$('#meterBack').onclick=()=>{setMeter('drive');$('#layers button').focus({preventScroll:true})}
function setMeter(k){
 window.setPilotFromBoard?.(k)
 meterHeading.innerHTML=meterCopy[k][0]
 meterIntro.textContent=meterCopy[k][1]
 $('#layers').hidden=k!=='drive'
 $('#meterHint').hidden=k==='drive'
 const mode=meterModes[k],buttons=all('#meterModes button');
 pressed(buttons,buttons.find(b=>b.dataset.mode===k));
 const meterImg=$('#meter > img')
 if(!reduce.matches&&!meterImg.src.endsWith('/'+k+'.jpg')) meterImg.animate([{opacity:.55},{opacity:1}],{duration:300})
 meterImg.src='assets/'+k+'.jpg';$('#meter > img').alt=mode.label+'仪表原稿';
 $('#meter').classList.remove('dense');$('#routeNote').textContent=mode.note;
 const link=$('#meterOriginal');link.dataset.img=k;link.textContent='放大'+mode.label+'原稿 ↗';
 const layer=all('#layers button');pressed(layer,k==='drive'?layer[0]:null);
}
all('#meterModes button').forEach(b=>b.onclick=()=>setMeter(b.dataset.mode));
all('#layers button').forEach((b,i,list)=>b.onclick=()=>{
 setMeter('drive');
 pressed(list,b);$('#meter').classList.toggle('dense',!!i)
 $('#routeNote').textContent=i?'布局实验 · 路名、里程和到达时间都能读到了，挡位和地平线之间的留白也变窄了。':'挡位下方留出一条窄带，车道、车辆和两侧的表盘都看得见。'
})

const titles={drive:'行驶',park:'驻车',charge:'充电',home:'首页',map:'导航',air:'空调',music:'音乐',apps:'应用'}
const notes={
 home:'我把首页分成三列。地图靠近驾驶位，音乐和电话共用中间一列，右侧最宽，留给车况与应用。',
 map:'封面上的 450 米就来自这里。路口在左，天气在右，中间一整条路线留给车辆位置。',
 air:'驾驶位与副驾的温度分居两端。试试两边的上下箭头，一侧调整时，另一侧保持不变。',
 music:'左侧保留当前播放和进度，右侧放歌单。点一下暂停图标，对比两种播放状态。这里只演示控件，不播放音频。',
 apps:'十六枚图标共用弧光和底板。「音乐」和「空调设置」可以直接打开。'
}
const details={map:'转向卡里，箭头和距离最醒目。道路名称排在下一行，里程、时长、到达时间则共用最小的字号。',air:'车内透视把左右温区分开。中央留给风量，底部依然看得到除雾和温度。',music:'海报、曲目和控制键沿同一条中线对齐。另一侧的推荐内容可以更换，播放区的位置不变。',apps:'下载、邮箱、视频与主题沿着同一条基线排列。图标共享底板，白色符号承担识别任务。'}
const pic=k=>'assets/'+k+(titles[k]?'.jpg':'.png')
const proposals=['封面','背景与理念','关键词','情绪版','视觉规范','页面布局','总览','仪表盘','中控屏','样机','尾页']
const keys=[...proposals.map((_,i)=>String(i+1)),...Object.keys(titles)]
const label=k=>titles[k]||proposals[Number(k)-1]
const count=i=>String(i+1).padStart(2,'0')
const archive=$('#viewer'),stage=$('#slides')
let at=0
function enter(){
 if(!archive.open){archive.showModal();document.documentElement.classList.add('modal')}
 stage.className='';$('#zoom').textContent='原尺寸'
}
function preview(key){
 enter();at=keys.indexOf(String(key))
 $('#viewer strong').textContent=label(key)
 $('#zoom').hidden=$('#grid').hidden=$('.step').hidden=false
 $('.step span').textContent=count(at)+' / '+keys.length
 $('#prev').disabled=!at;$('#next').disabled=at===keys.length-1
 stage.innerHTML='<img src="'+pic(key)+'" alt="'+label(key)+'">'
 stage.scrollTo(0,0)
 $('#close').focus({preventScroll:true})
}
function showIndex(){
 enter()
 $('#zoom').hidden=$('#grid').hidden=$('.step').hidden=true
 $('#viewer strong').textContent='原稿预览'
 stage.className='index'
 stage.innerHTML=keys.map((k,i)=>(i===0?'<h3>设计提案 · 11</h3>':i===11?'<h3>完整界面 · 08</h3>':'')+'<button data-img="'+k+'"><img loading="lazy" alt="" src="'+pic(k)+'">'+(i<11?count(i)+'　':'')+label(k)+'</button>').join('')
 stage.scrollTop=0
}
$('#zoom').onclick=()=>{$('#zoom').textContent=stage.classList.toggle('full')?'适应宽度':'原尺寸'}
$('#grid').onclick=showIndex
$('#close').onclick=()=>archive.close()
archive.onclose=()=>{document.documentElement.classList.remove('modal');stage.replaceChildren()}
$('#prev').onclick=()=>preview(keys[at-1])
$('#next').onclick=()=>preview(keys[at+1])
archive.onkeydown=e=>{
 if(!stage.className&&['ArrowRight','ArrowLeft'].includes(e.key)){
   e.preventDefault();$(e.key==='ArrowRight'?'#next':'#prev').click()
 }
}
document.addEventListener('click',e=>{
 const a=e.target.closest('[data-img]')
 if(a)preview(a.dataset.img)
 if(e.target.closest('[data-index]'))showIndex()
 if(e.target.closest('[data-screens]')){
  showIndex()
  stage.querySelector('h3:last-of-type').scrollIntoView({block:'start',behavior:'instant'})
 }
})
const keysOfUI=Object.keys(notes),ctrl=$('#touch'),display=$('#display')
let current='home',historyUI=[],temps=[20,20],quiet=false
const styleBox=(e,x,y,w,h,W=860,H=484)=>{
 Object.assign(e.style,{left:x*100/W+'%',top:y*100/H+'%',width:w*100/W+'%',height:h*100/H+'%'})
}
function spot(name,x,y,w,h,fn){
 const el=document.createElement('button')
 styleBox(el,x,y,w,h)
 el.setAttribute('aria-label',name);el.onclick=fn
 ctrl.append(el)
 return el
}
const columns=[
 [205,420,'左列从上到下都留给导航。转向提示压在地图上方，沿着一列就能看完下一步动作和道路位置。'],
 [636,482,'中间一列分给切歌和拨号。封面缩成一枚圆形唱片，剩下的宽度刚好能排开歌名、进度和播放键。'],
 [1133,742,'右列最宽，横向车身和数字可以并排。视频和应用在下方，代价是离驾驶位更远。']
]
function highlightColumn(i){
 const targets=all('#homeFocus button'),mask=$('#focusMask')
 pressed(targets,targets[i])
 mask.classList.toggle('lit',i!==-1)
 if(i!==-1)styleBox(mask,columns[i][0],331,columns[i][1],543,1920,1080)
 $('#stateNote').textContent=i===-1?notes[current]:columns[i][2]
}
all('#homeFocus button').forEach((btn,i)=>btn.onclick=()=>highlightColumn(btn.getAttribute('aria-pressed')==='true'?-1:i))
function changeView(k,back=false){
 if(!back&&k!==current)historyUI.push(current)
 current=k
 pressed(all('#switches button'),$('#switches [data-page="'+k+'"]'))
 $('#homeFocus').hidden=k!=='home'
 highlightColumn(-1)
 $('#center h2').innerHTML=({home:'一眼看路，<br>伸手切歌。',music:'正在听的，<br>接下来听的。',air:'两边的温度，<br>各自调节。',map:'转弯之前，<br>看清这条路。',apps:'十六个入口，<br>一套图标。'})[k]
 display.src=pic(k);display.alt=titles[k]+'原稿'
 ctrl.replaceChildren()
 function go(k,x,y,w,h){spot('打开'+titles[k],x,y,w,h,()=>changeView(k))}
 spot('返回上一屏',16,31,55,52,()=>changeView(historyUI.pop()||'home',true))
 ;['home','map','music','apps','air'].forEach((id,i)=>go(id,16,[86,186,236,336,388][i],56,49))
 go('air',278,412,214,54);go('air',675,412,134,54)
 if(k==='home'){
  go('map',92,149,188,242);go('music',285,149,216,116);go('apps',682,276,155,110)
  spot('查看驻车车况原稿',510,149,330,116,()=>preview('park'))
 }
 if(k==='apps'){go('music',722,80,92,108);go('air',243,184,86,104);spot('查看充电仪表',482,290,86,104,()=>preview('charge'))}
 if(k==='music'){
  const b=spot('切换播放图标',198,306,47,47,()=>{
   quiet=!quiet;updatePlay();showPlayer(expanded)
  })
  function updatePlay(){b.className=quiet?'muted':'';b.setAttribute('aria-pressed',quiet)}
  updatePlay()
 }
 if(k==='map')spot('查看完整导航原图',98,127,235,106,()=>preview('map'))
 if(k==='air') [130,810].forEach((x,i)=>{
  const el=document.createElement('div');el.className='temp';styleBox(el,x-31,118,62,203)
  const base=document.createElement('span')
  base.className='baseTemp';styleBox(base,i?700:317,422,73,37)
  ctrl.append(el,base)
  const change=n=>{
   temps[i]=Math.min(28,Math.max(16,temps[i]+n))
   el.hidden=temps[i]===20
   base.hidden=!n&&temps[i]===20
   base.textContent=temps[i].toFixed(1)+'°C'
   el.innerHTML='<span>⌃</span><small>'+(temps[i]===28?'':(temps[i]+.5).toFixed(1))+'</small><b>'+temps[i].toFixed(1)+'</b><small>'+(temps[i]===16?'':(temps[i]-.5).toFixed(1))+'</small><span>⌄</span>'
   up.disabled=temps[i]===28;down.disabled=temps[i]===16
   if(n)$('#stateNote').textContent='主驾 '+temps[0].toFixed(1)+' °C　副驾 '+temps[1].toFixed(1)+' °C。两侧温区独立调整，底栏跟随当前调节的温区变化。'
  }
  const up=spot((i?'副驾':'主驾')+'升温',x-31,117,62,101,()=>change(.5))
  const down=spot((i?'副驾':'主驾')+'降温',x-31,221,62,100,()=>change(-.5))
  change(0)
 })
 if(!reduce.matches)$('#dashboard').animate([{opacity:.55,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:370,easing:'ease-out'})
}
keysOfUI.forEach(k=>{
 const b=document.createElement('button')
 b.textContent=titles[k];b.dataset.page=k;b.onclick=()=>changeView(k)
 $('#switches').append(b)
})
$('#viewState').onclick=()=>preview(current)
$('#resetState').onclick=()=>{temps=[20,20];quiet=false;showPlayer(expanded);historyUI=[];changeView('home',true)}
changeView('home')
$('#collection').innerHTML=['map','air'].map(k=>'<article><button data-img="'+k+'"><img loading="lazy" width="1920" height="1080" alt="'+titles[k]+'原图" src="'+pic(k)+'"></button><h3>'+titles[k]+'<button data-jump="'+k+'">体验 ↗</button></h3><p>'+details[k]+'</p></article>').join('')
all('[data-jump]').forEach(b=>b.onclick=()=>{changeView(b.dataset.jump);$('#center').scrollIntoView()})
$('#album').onclick=()=>{
 const img=$('#album img:last-child'),front=img.src.endsWith('front.webp')
 if(!reduce.matches)img.animate([{transform:'rotateY(80deg)'},{transform:'rotateY(0)'}],{duration:390})
 img.src='assets/'+(front?'back':'front')+'.webp'
 $('#album').setAttribute('aria-label',front?'查看封面':'翻看光盘背面')
}
function scrollSpy(){
 const section=all('nav a').filter(a=>$(a.hash).getBoundingClientRect().top<=innerHeight*.34).at(-1)
 all('nav a').forEach(a=>a===section?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'))
}
window.addEventListener('scroll',scrollSpy,{passive:true});scrollSpy()


// Work from the exported 1920 × 1080 home board, leaving the rails untouched.
const original=new Image()
const mounted=$('#mount'),screenInk=mounted.getContext('2d')
const currentLayout=document.createElement('canvas')
currentLayout.width=1920
currentLayout.height=1080
function updateCabin(){
 currentLayout.getContext('2d').drawImage(art,0,0)
 showLayout(true)
}
function showLayout(own){
 pressed(all('#variants button'),all('#variants button')[own?1:0])
 screenInk.drawImage(own?currentLayout:original,0,0)
 const place=['左侧','中间','右侧']
 const [map,media]=[0,1].map(id=>place[order.indexOf(id)])
 const pair=flip?'电话在上，音乐在下。':'音乐在上，电话在下。'
 const hints=[
  '地图仍靠近驾驶位。'+(order[1]===1?'中间一列，'+pair:'车况移到中间，音乐和电话靠近副驾。'),
  (flip?'电话':'音乐')+'离驾驶位最近。地图移到'+map+'，转弯时需要把视线移得更远。',
  '车况和应用占据左侧，地图移到'+map+'。'+(media==='中间'?pair:'音乐和电话在'+media+'。')
 ]
 const same=order.join()==='0,1,2'&&!flip
 window.renderCabin?.(own)
 $('#verdict').textContent=own?window.layoutNote?.(same?'原始布局里，地图靠近驾驶位。音乐和电话在中间，车况与应用靠右。':hints[order[0]])||'':'原提案并列展示行驶仪表、首页和充电界面，用于比较三块屏幕的视觉风格。'
}
all('#variants button').forEach((b,i)=>b.onclick=()=>{
 if(!ready)return
 showLayout(!!i)
 if(!reduce.matches)$('#panorama').animate([{opacity:.55},{opacity:1}],{duration:260})
})
let enlarged=-1
function magnifyCabin(i=1){
 const stage=$('#inspect')
 enlarged=enlarged===i?-1:i
 const zoom=enlarged>=0
 stage.classList.toggle('near',zoom)
 stage.dataset.zoom=enlarged
 const label=zoom?'查看全景 －':'放大中控 ＋'
 $('#closer').textContent=label
 stage.setAttribute('aria-label',zoom?'查看全景':'放大座舱屏幕')
 stage.setAttribute('aria-pressed',zoom)
 all('.enlarge').forEach((b,j)=>{b.setAttribute('aria-pressed',j===enlarged);b.setAttribute('aria-label',(j===enlarged?'收起':'放大')+b.textContent)})
}
all('.enlarge').forEach((b,i)=>b.onclick=()=>magnifyCabin(i))
$('#inspect').onclick=e=>{
 const rect=e.currentTarget.getBoundingClientRect()
 const x=e.detail?(e.clientX-rect.left)/rect.width:.5
 magnifyCabin(enlarged>=0?enlarged:x<.355?0:x>.625?2:1)
}
$('#closer').onclick=()=>magnifyCabin(enlarged>=0?enlarged:1)
$('#editAgain').onclick=()=>{window.useHome();if(comparing){comparing=false;paint()}}
$('.install').onclick=()=>{if(ready)window.useHome()}

const art=$('#art'),ctx=art.getContext('2d'),shelf=$('#slots')
const names=['导航','音乐与电话','车况与应用']
const cols=[[205,420],[636,482],[1133,742]]
const presets=[[0,1,2],[1,0,2],[2,1,0]]
let order=[0,1,2],flip=false,comparing=false,selected='',historyLab=[],drag=null,ready=false
const status=txt=>$('#notice').textContent=txt
function area(col,idx,y,h,label,key){
 const b=document.createElement('button')
 b.dataset.col=col;b.dataset.key=key;b.setAttribute('aria-label',label)
 b.setAttribute('aria-pressed',selected===key)
 styleBox(b,idx,y,cols[col][1],h,1920,1080)
 shelf.append(b)
}
function paint(){
 if(!ready)return
 ctx.drawImage(original,0,0)
 shelf.replaceChildren()
 const active=presets.findIndex(p=>p.join()===order.join()&&!flip)
 pressed(all('#presets button'),all('#presets button')[active])
 $('#undo').disabled=!historyLab.length||comparing
 $('#save').disabled=comparing
 $('#compare').textContent=comparing?'返回我的布局':'对照原稿'
 $('#compare').setAttribute('aria-pressed',comparing)
 $('#zones').hidden=comparing||$('#reach').getAttribute('aria-pressed')!=='true'
 if(comparing){status('原稿 · 左侧为地图，中间上方是音乐，下方是电话。');return}
 if(active!==0){
  ctx.fillStyle='#382d29';ctx.fillRect(204,331,1672,543)
 }
 let x=205
 order.forEach((id,i)=>{
  const [src,width]=cols[id]
  if(id===1){
   for(let n=0;n<2;n++){
    const item=flip?1-n:n,top=n?610:331
    ctx.drawImage(original,src,item?610:331,width,263,x,top,width,263)
    area(id,x,top,263,item?'电话':'音乐',item?'phone':'song')
   }
  }else{
   ctx.drawImage(original,src,331,width,543,x,331,width,543)
   area(id,x,331,543,names[id],String(id))
  }
  x+=width+(i===0?11:15)
 })
 updateCabin()
 status('从左到右　'+order.map(i=>i===1&&flip?'电话与音乐':names[i]).join('　/　'))
}
function remember(){historyLab.push({order:[...order],flip});selected='';comparing=false}
function choose(key){
 const buttons=all('#slots button'),from=buttons.find(b=>b.dataset.key===selected),to=buttons.find(b=>b.dataset.key===key)
 if(!to)return
 if(!from||key===selected){
  selected=from?'':key
  if(!selected)return paint()
  pressed(buttons,to);status('已选「'+to.getAttribute('aria-label')+'」　·　再选一处交换位置')
  return
 }
 const x=order.indexOf(+from.dataset.col),y=order.indexOf(+to.dataset.col)
 remember()
 if(x===y)flip=!flip
 else [order[x],order[y]]=[order[y],order[x]]
 paint()
 const focus=all('#slots button').find(b=>b.dataset.key===key)
 focus?.focus({preventScroll:true})
 if(!reduce.matches)art.animate([{opacity:.74},{opacity:1}],{duration:270})
}
shelf.onpointerdown=e=>{
 if(!e.target.dataset.key||e.button!==0||!e.isPrimary)return
 drag={x:e.clientX,y:e.clientY,key:e.target.dataset.key,active:false}
 e.target.setPointerCapture(e.pointerId)
}
function makeGhost(el){
 const ghost=document.createElement('canvas')
 const rect=el.getBoundingClientRect(),base=art.getBoundingClientRect()
 const scale=art.width/base.width
 ghost.width=rect.width*scale;ghost.height=rect.height*scale
 ghost.getContext('2d').drawImage(art,(rect.left-base.left)*scale,(rect.top-base.top)*scale,ghost.width,ghost.height,0,0,ghost.width,ghost.height)
 ghost.id='ghost';ghost.style.width=rect.width*.72+'px'
 document.body.append(ghost)
 return ghost
}
const targetAt=e=>document.elementFromPoint(e.clientX,e.clientY)?.closest('#slots button')
shelf.onpointermove=e=>{
 if(!drag||!e.isPrimary)return
 if(!drag.active&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6)return
 if(!drag.active)drag.ghost=makeGhost(e.target)
 drag.ghost.style.transform='translate('+e.clientX+'px,'+e.clientY+'px) translate(-50%,-50%)'
 drag.active=true
 const over=targetAt(e)
 all('#slots button').forEach(b=>b.setAttribute('aria-pressed',b===over||b.dataset.key===drag.key))
}
shelf.onpointerup=e=>{
 if(!drag||!e.isPrimary)return
 const target=targetAt(e),d=drag;drag=null
 if(d.active){
  d.ghost.remove()
  selected=d.key
  if(!target){selected='';paint();return}
 }
 choose(target?.dataset.key||d.key)
}
shelf.onpointercancel=()=>{drag?.ghost?.remove();drag=null;selected='';paint()}
shelf.onclick=e=>{if(!e.detail&&e.target.dataset.key)choose(e.target.dataset.key)}
all('#presets button').forEach((b,i)=>b.onclick=()=>{remember();order=[...presets[i]];flip=false;paint()})
$('#reach').onclick=e=>{comparing=false;e.currentTarget.setAttribute('aria-pressed',e.currentTarget.getAttribute('aria-pressed')!=='true');selected='';paint()}
$('#undo').onclick=()=>{if(historyLab.length){({order,flip}=historyLab.pop());selected='';paint()}}
$('#compare').onclick=()=>{selected='';comparing=!comparing;paint()}
$('#save').onclick=()=>art.toBlob(blob=>{
 if(!blob){status('保存失败，请重试');return}
 const a=document.createElement('a')
 a.href=URL.createObjectURL(blob);a.download='无界风息-我的中控.png';a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 status('已生成 1920 × 1080 PNG，分区示意不会出现在导出图中。')
})
original.onload=()=>{ready=true;paint()}
original.onerror=()=>{ready=false;$('#save').disabled=true;status('首页原稿未加载，请保留 assets 文件夹并重新打开。')}
if(location.protocol==='file:'){
  const helper=document.createElement('script');
  helper.src='assets/home-offline.js';
  helper.onload=()=>{original.src=window.hmiOfflineHome;delete window.hmiOfflineHome};
  helper.onerror=()=>original.onerror();
  document.head.append(helper)
}else{original.src=pic('home')}

const menu=$('#menu')
document.addEventListener('click',e=>menu.setAttribute('aria-expanded',e.target===menu&&menu.getAttribute('aria-expanded')!=='true'))
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu.setAttribute('aria-expanded','false')})
