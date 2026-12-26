'use strict'
;(()=>{
 const section=$('#before'), landscape=$('.landscape'),lens=$('#materialView')
 const choices=all('.finishes [aria-pressed]')
 // Rectangles on proposal 04 (920px) and full-size UI boards. Never recolor the originals.
 const finishes=[
  ['杏金','仪表刻度','一圈细金线，托起车速读数。',[486,226,159,248],'drive',[492,82,231,167,740]],
  ['咖色','主屏面板','让语音入口浮在半透明的咖色面板上。',[49,226,223,248],'home',[241,74,297,67,860]],
  ['深棕','音乐控制','深棕压低背景，留一线暖光给播放进度。',[275,330,208,144],'music',[108,267,225,111,860]],
  ['墨灰','导航底图','压暗周围的道路，让路线从地图里浮出来。',[647,333,223,141],'map',[100,129,230,102,860]],
  ['暖白','充电读数','电量用暖白大字，等待时间退到下一行。',[275,226,208,101],'charge',[38,67,241,147,740]]
 ]
 const views=finishes.map(([name,role,note,area,key,rect],i)=>{
  const bg=document.createElement('div'),detail=document.createElement('span')
  const frame=document.createElement('div')
  crop(frame,'4',...area,920)
  frame.firstChild.loading='eager'
  bg.append(frame)
  frame.style.width='max(100%, '+area[2]/area[3]*100+'cqh)'
  if(!i)frame.style.top='50%'
  crop(detail,key,...rect)
  bg.classList.add('scenery');detail.classList.add('specimen')
  landscape.append(bg);lens.append(detail)
  return {bg,detail,key,role,name,note}
 })
 let current=0
 function select(n){
   current=(n+views.length)%views.length
   const item=views[current],button=choices[current],color=button.style.getPropertyValue('--chip')
   pressed(choices,button)
   for(const view of views){
     view.bg.classList.toggle('selected',view===item)
     view.detail.classList.toggle('selected',view===item)
   }
   section.dataset.finish=current
   section.style.setProperty('--chip',color)
   $('#toneName').textContent=item.name
   $('#toneHex').textContent=color
   $('#toneRole').textContent=item.role
   $('#toneNote').textContent=item.note
   lens.dataset.img=item.key
   lens.setAttribute('aria-label','放大'+item.role+'原稿')
 }
 choices.forEach((btn,i)=>{
   btn.onclick=()=>select(i)
   btn.onkeydown=e=>{
     if(!['ArrowLeft','ArrowRight'].includes(e.key))return
     e.preventDefault();select(i+(e.key==='ArrowLeft'?-1:1));choices[current].focus({preventScroll:true})
   }
 })
 all('.stepTone button').forEach((b,i)=>b.onclick=()=>select(current+(i?1:-1)))
 select(0)
 const plate=$('.glassPlate')
 plate.onpointermove=e=>{
  if(reduce.matches||e.pointerType!=='mouse')return
  const r=plate.getBoundingClientRect()
  plate.style.setProperty('--glint',100*(e.clientX-r.left)/r.width+'%')
 }
 let firstX,firstY
 lens.onpointerdown=e=>{firstX=e.clientX;firstY=e.clientY}
 lens.onpointerup=e=>{
   if(!Number.isFinite(firstX)||Math.abs(e.clientX-firstX)<38||Math.abs(e.clientY-firstY)>70)return
   select(current+(firstX>e.clientX?1:-1))
   lens.addEventListener('click',e=>e.stopPropagation(),{once:true,signal:AbortSignal.timeout(400)})
 }
})()
