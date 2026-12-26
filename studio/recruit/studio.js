// The grid uses thirds of a standard chart height as its vertical unit.
// All operations store component IDs and geometry, never a screenshot of the canvas.
(()=>{
const editor=$('#editor'),work=$('#workspace'),pieces=$('#pieces'),context=$('#context'),surface=$('#surface')
const categories=['全部','数据','业务','导航']
const catalog={
14:['进度概览',1,3,1],0:['初筛统计',1,3,1],15:['职位看板',1,3,1],
8:['人才来源',1,1,3],9:['投递折线',1,1,3],13:['投递柱形',1,1,3],10:['51 智聘',1,1,3],
12:['待办事项',2,1,3],11:['面试日历',2,2,3],18:['部门职位表',2,2,4],1:['候选人行',2,3,1],
2:['账号列表',2,1,8],16:['简历摘要',2,1,7],17:['职位筛选',2,1,7],
3:['窄栏选中',3],4:['宽栏选中',3],5:['宽栏悬停',3],6:['窄栏悬停',3]}
const order=[14,12,8,11,9,13,10,0,15,18,1,16,17,2,4,3,5,6]
const label=id=>catalog[id][0],img=id=>widgets['c'+id],isNav=id=>catalog[id][1]===3
const preset={
 base:[4,14,12,8,9,11,10],channel:[3,0,9,13,10,8,11],jobs:[4,15,17,18,12,8],blank:[null]
}
const storageKey='campus.worktable.2'
let slot=null,state,uid=1,picked=null,group=0,history=[],future=[],comparing=false,returnPick=null,saved=true
const copy=o=>JSON.parse(JSON.stringify(o))
function presetState(name){
 const [rail,...ids]=preset[name]
 const next={name,rail,items:[]}
 for(const id of ids)next.items.push(free(next.items,newItem(id)))
 return next
}
function newItem(id){return {id,k:uid++,x:0,y:0,w:catalog[id][2],h:catalog[id][3]}}
function collide(a,b){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y}
function free(items,b,start=0){
 for(let y=start;;y++){
  for(let x=0;x<=3-b.w;x++){
   const test={...b,x,y}
   if(!items.some(v=>collide(test,v)))return test
  }
 }
}
// Pin the moved part and attempt an equal-size exchange before shifting collisions.
function land(b,x,y){
 const old={...b}
 b.x=Math.max(0,Math.min(x,3-b.w));b.y=Math.max(0,y)
 const others=state.items.filter(i=>i.k!==b.k),displaced=others.filter(i=>collide(b,i))
 const fixed=[b,...others.filter(i=>!collide(b,i))]
 for(const item of displaced){
  let loc={...item,x:old.x,y:old.y}
  if(item.w!==old.w||item.h!==old.h||fixed.some(v=>collide(v,loc)))loc=free(fixed,item)
  Object.assign(item,loc);fixed.push(item)
 }
}
try{
 const v=JSON.parse(localStorage.getItem(storageKey))
 if(v&&Object.hasOwn(preset,v.name)&&(v.rail===null||[3,4,5,6].includes(v.rail))&&Array.isArray(v.items)&&v.items.length<=30&&v.items.every(t=>order.includes(t.id)&&!isNav(t.id)&&[t.x,t.y,t.k,t.w,t.h].every(Number.isInteger)&&t.k>0&&t.w>=1&&t.w+t.x<=3&&t.x>=0&&t.y>=0&&t.y<500&&t.h>=1&&t.h<=12)){
 state=v;uid=Math.max(0,...v.items.map(t=>t.k))+1}
}catch{}
if(!state)state=presetState('base')
const buttons=(root,txt,fn,opts={})=>{
 const btn=make(root,txt,fn,opts.on,opts.cls)
 if(opts.tip)btn.ariaLabel=btn.title=opts.tip
 btn.disabled=!!opts.disabled
 return btn
}
function stash(){
 try{localStorage.setItem(storageKey,JSON.stringify(state));saved=true}catch{saved=false}
}
const active=()=>state.items.find(i=>i.k===picked)
function announce(t=''){
 $('#status').textContent=t||(comparing?'原始首页 · Frame 1739333697':(state.items.length+(state.rail!=null))+' 个组件　·　'+(saved?'布局保存在本机':'布局仅在当前页面保留'))
}
function change(fn,note){
 if(comparing)return
 slot=null;const before=copy(state)
 fn()
 if(JSON.stringify(state)!==JSON.stringify(before)){
  history.push(before);if(history.length>50)history.shift()
  future=[];stash()
 }
 paint();if(note)announce(note)
}
function rewind(from,to){
 if(!from.length||comparing)return
 slot=null;to.push(state);state=from.pop();picked=null;stash();paint()
}
function fit(){
 const blocks=state.items.slice().sort((a,b)=>a.y-b.y||a.x-b.x),set=[]
 for(const item of blocks){Object.assign(item,free(set,item));set.push(item)}
}
function add(id,cell=slot){
 if(comparing)return
 if(!isNav(id)&&state.items.length>=30){announce('已放入 30 个组件，可先移除一个再添加');return}
 change(()=>{
  if(isNav(id)){state.rail=id;picked='rail';return}
  const b=free(state.items,newItem(id))
  state.items.push(b);if(cell)land(b,cell.x,cell.y)
  picked=b.k
 })
 reveal()
}
function reveal(){
 const e=work.querySelector('.chosen');if(!e)return
 const r=e.getBoundingClientRect(),s=surface.getBoundingClientRect()
 if(r.bottom>s.bottom||r.top<s.top)surface.scrollTop+=r.top-s.top-12
}
function remove(){
 if(picked===null)return
 change(()=>{if(picked==='rail')state.rail=null;else state.items=state.items.filter(i=>i.k!==picked);picked=null})
}
function move(dx,dy){
 const b=active();if(!b)return
 change(()=>land(b,b.x+dx,b.y+dy));reveal()
}
function size(w){
 const b=active()
 change(()=>{
 const normal=catalog[b.id];b.w=w;b.h=Math.min(12,Math.max(1,Math.round(normal[3]*w/normal[2])))
 land(b,b.x,b.y)
 });reveal()
}
function palette(){
 const root=$('.filters');root.replaceChildren()
 categories.forEach((name,i)=>buttons(root,name,()=>{group=i;palette()},{on:i===group}))
 pieces.replaceChildren()
 for(const id of order){
  if(group&&catalog[id][1]!==group)continue
  const btn=buttons(pieces,'<span><img draggable="false" src="'+img(id)+'" alt=""></span><b>'+label(id)+'</b><i>＋</i>',()=>add(id),{tip:(isNav(id)?'切换到':'添加')+label(id)})
  btn.dataset.part=id
 }
}
function controls(){
 context.replaceChildren()
 $('#template').value=state.name
 $('#undo').disabled=!history.length||comparing;$('#redo').disabled=!future.length||comparing
 for(const id of ['#save','#restore','#template'])$(id).disabled=comparing
 $('#save').disabled=comparing||(!state.items.length&&state.rail===null)
 $('#compare').textContent=comparing?'返回我的布局':'对照原稿'
 editor.classList.toggle('comparing',comparing)
 $('.library').inert=comparing
 if(comparing){context.innerHTML='<b>工作台原稿</b><span>你的排列已保留</span>';return}
 const item=active(),id=picked==='rail'?state.rail:item?.id
 if(slot){
  context.innerHTML='<b>第 '+(slot.x+1)+' 栏</b><span>从组件库选择内容放到这里</span>'
  buttons(context,'取消',()=>{slot=null;paint()},{cls:'tidy'})
  return
 }
 if(id==null){
  context.innerHTML='<b>三栏画布</b><span>选择组件添加，拖动调整位置</span>'
  buttons(context,'自动排列',()=>change(fit),{cls:'tidy',disabled:!state.items.length})
  return
 }
 const title=document.createElement('b');title.textContent=label(id);context.append(title)
 if(item){
  const widths=document.createElement('div');widths.className='set';context.append(widths)
  for(let n=1;n<=3;n++)buttons(widths,n+' 栏',()=>size(n),{on:item.w===n,disabled:catalog[item.id][3]>=7&&n>1})
  if([9,13].includes(id))buttons(context,id===9?'柱形':'折线',()=>change(()=>{item.id=id===9?13:9}))
  buttons(context,'复制',()=>add(id))
 }else{
  buttons(context,[4,5].includes(id)?'收起导航':'展开导航',()=>change(()=>{state.rail=({3:4,4:3,5:6,6:5})[id]}))
  buttons(context,[3,4].includes(id)?'悬停态':'选中态',()=>change(()=>{state.rail=({3:6,4:5,5:4,6:3})[id]}))
 }
 buttons(context,'移除',remove,{cls:'danger'})
 buttons(context,icon('x'),()=>{picked=null;paint()},{tip:'取消选择'})
}
const unit=350,gap=12,step=unit+gap,row=103
function measure(){
 let rows=Math.max(7,...state.items.map(i=>i.y+i.h))
 const rail=state.rail==null?0:[4,5].includes(state.rail)?159:78
 return {rows,rail,width:step*3+gap+rail,height:row*rows+gap}
}
function rect(b){
 const {rail,rows}=measure()
 if(b==='rail')return [0,0,rail,rows*row+gap]
 return [rail+gap+b.x*step,gap+b.y*row,b.w*step-gap,b.h*row-gap]
}
function place(el,box){
 const {width,height}=measure(),[x,y,w,h]=box
 Object.assign(el.style,{left:x*100/width+'%',width:w*100/width+'%',top:y*100/height+'%',height:h*100/height+'%'})
}
function block(b){
 const rail=b==='rail',key=rail?'rail':b.k,id=rail?state.rail:b.id
 const el=buttons(work,'<img draggable="false" src="'+img(id)+'" alt="">',()=>{
  slot=null;picked=key===picked?null:key;mark()
 },{tip:label(id),cls:'block'+(rail?' rail':'')+([14,0].includes(id)?' stripArt':'')})
 el.dataset.key=key
 place(el,rect(b))
}
function mark(){
 work.querySelectorAll('.insertSlot').forEach(el=>el.classList.toggle('target',slot?.x===+el.dataset.col&&slot?.y===+el.dataset.row))
 work.querySelectorAll('.block').forEach(e=>{
 const on=e.dataset.key===String(picked)
 e.classList.toggle('chosen',on);e.setAttribute('aria-pressed',on)
 })
 controls();announce()
}
function adaptPage(){
 const {width,height,rows}=measure()
 const space=surface.clientHeight-parseFloat(getComputedStyle(surface).paddingTop)*2
 const ratio=comparing?1.6:width/height
 work.style.maxWidth=(comparing||rows<=7)&&space>0?Math.max(space*ratio,Math.min(570,surface.clientWidth*.84))+'px':'100%'
}
new ResizeObserver(adaptPage).observe(surface)
function paint(){
 const {width,height}=measure()
 const scroll=surface.scrollTop
 const before=new Map(Array.from(work.querySelectorAll('[data-key]'),e=>[e.dataset.key,e.getBoundingClientRect()]))
 work.replaceChildren()
 work.style.aspectRatio=comparing?'1.6':width+'/'+height
 if(comparing)work.innerHTML='<img alt="工作台原稿" src="'+img(7)+'">'
 else{
  if(state.rail!=null)block('rail')
  for(const b of state.items)block(b)
  const cells=[]
  for(let y=0;y<measure().rows;y++){
   for(let x=0;x<3;x++){
    if([...state.items,...cells].some(i=>i.x<=x&&i.x+i.w>x&&i.y<=y&&i.y+i.h>y))continue
    let h=1
    while(h<3&&y+h<measure().rows&&!state.items.some(i=>collide(i,{x,y,w:1,h:h+1})))h++
    const pos={x,y,w:1,h};cells.push(pos)
    const el=buttons(work,'＋',()=>{slot={x,y};picked=null;mark();announce('已定位空位，可添加组件')},{tip:'在第 '+(x+1)+' 栏的空位添加组件',cls:'insertSlot'})
    el.dataset.col=x;el.dataset.row=y;place(el,rect(pos))
   }
  }
 }
 mark();adaptPage();surface.scrollTop=scroll
 if(!motion.matches&&!comparing)work.querySelectorAll('[data-key]').forEach(e=>{
  const a=before.get(e.dataset.key),b=e.getBoundingClientRect()
  if(!a)enter(e,'scale(.94)',240)
  else if(a.x!==b.x||a.y!==b.y)e.animate([{transform:'translate('+(a.x-b.x)+'px,'+(a.y-b.y)+'px)'},{transform:'none'}],{duration:248,easing:'ease-out'})
 })
}


function drag(e){
 const node=e.target.closest('[data-key],[data-part]')
 if(!node||e.button!==0||comparing||node.dataset.key==='rail'||(node.dataset.part&&isNav(+node.dataset.part)))return
 const from=node.hasAttribute('data-part'),item=from?newItem(+node.dataset.part):state.items.find(t=>t.k===+node.dataset.key)
 if(!item)return
 const start=node.getBoundingClientRect()
 let ghost,marker,dest=null,skipClick=false
 function calc(v){
  const r=work.getBoundingClientRect(),s=surface.getBoundingClientRect(),m=measure(),scale=r.width/m.width
  if(v.clientX<r.left||v.clientX>r.right||v.clientY<Math.max(s.top,r.top)||v.clientY>s.bottom)return null
  const left=from?.5:(e.clientX-start.left)/start.width,top=from?.5:(e.clientY-start.top)/start.height
  const pos=(px,origin,step,anchor,max)=>Math.min(max,Math.max(0,Math.round(((px-origin)/scale-gap-anchor)/step)))
  return {x:pos(v.clientX,r.left,step,m.rail+left*(item.w*step-gap),3-item.w),y:pos(v.clientY,r.top,row,top*(item.h*row-gap),m.rows)}
 }
 function moving(v){
  if(!ghost&&Math.hypot(v.clientX-e.clientX,v.clientY-e.clientY)<6)return
  if(!ghost){
   skipClick=true
   ghost=new Image();ghost.className='ghost';ghost.src=img(item.id)
   document.body.append(ghost);marker=document.createElement('div');marker.className='landing'
   work.append(marker);node.classList.add('held')
  }
  ghost.style.left=v.clientX+'px';ghost.style.top=v.clientY+'px'
  dest=calc(v);marker.hidden=!dest
  if(dest)place(marker,rect({...item,...dest}))
 }
 function finish(v){
  node.onpointermove=node.onpointerup=node.onpointercancel=node.onlostpointercapture=null
  if(!ghost)return
  ghost.remove();marker.remove();node.classList.remove('held')
  if(skipClick){const stop=ev=>{ev.stopImmediatePropagation();ev.preventDefault()};document.addEventListener('click',stop,{capture:true,once:true});setTimeout(()=>document.removeEventListener('click',stop,true),50)}
  if(v.type!=='pointerup'||!dest)return
  if(from)add(item.id,dest)
  else{change(()=>{picked=item.k;land(item,dest.x,dest.y)});reveal()}
 }
 node.setPointerCapture(e.pointerId)
 node.onpointermove=moving
 node.onpointercancel=node.onpointerup=node.onlostpointercapture=finish
}
pieces.onpointerdown=work.onpointerdown=drag
work.addEventListener('click',e=>{if(e.target===work){slot=null;picked=null;mark()}})
$('#template').onchange=e=>change(()=>{state=presetState(e.target.value);picked=null;surface.scrollTop=0})
$('#restore').onclick=()=>change(()=>{state=presetState(state.name);picked=null;surface.scrollTop=0},'已还原当前模板，可撤销')
$('#undo').onclick=()=>rewind(history,future)
$('#redo').onclick=()=>rewind(future,history)
$('#compare').onclick=()=>{
 slot=null
 if(!comparing)returnPick={picked,scroll:surface.scrollTop}
 comparing=!comparing;paint()
 surface.scrollTop=comparing?0:returnPick.scroll
}
$('#enlarge').onclick=()=>{
 const big=editor.classList.toggle('expanded')
 $('#enlarge').innerHTML=big?icon('x')+' 退出':icon('expand')
 $('#enlarge').title=$('#enlarge').ariaLabel=big?'退出全屏':'展开搭建器'
 for(const el of [...document.querySelectorAll('header,main>section:not(.studio),footer,.colophon,.studio>.wrap')])el.inert=big
}
document.addEventListener('keydown',e=>{
 if(viewer.open)return
 if(e.key==='Escape'&&editor.classList.contains('expanded')){$('#enlarge').click();return}
 if(!editor.contains(document.activeElement)||comparing||e.target.tagName==='SELECT')return
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){
  e.preventDefault();$(e.shiftKey?'#redo':'#undo').click();return
 }
 if(e.key==='Escape'){slot=null;picked=null;mark();return}
 if(picked==null)return
 if(e.key==='Delete'){remove();return}
 const d=({ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]})[e.key]
 if(d&&active()){e.preventDefault();move(...d);work.querySelector('.chosen')?.focus({preventScroll:true})}
})
$('#save').onclick=async()=>{
 const {width,height}=measure(),parts=Array.from(work.querySelectorAll('.block img'))
 const boxes=[...(state.rail!=null?[rect('rail')]:[]),...state.items.map(rect)]
 const factor=Math.min(2,Math.floor(15000/height*1000)/1000)
 const canvas=document.createElement('canvas')
 canvas.width=Math.round(width*factor);canvas.height=Math.round(height*factor)
 const ctx=canvas.getContext('2d')
 try{
  await Promise.all(parts.map(i=>i.decode()))
  ctx.scale(factor,factor);ctx.fillStyle='#f4f6fd';ctx.fillRect(0,0,width,height)
  parts.forEach((image,i)=>{
   let [x,y,w,h]=boxes[i],s=Math.min(w/image.naturalWidth,h/image.naturalHeight),iw=image.naturalWidth*s,ih=image.naturalHeight*s
   ctx.fillStyle=image.parentElement?.classList.contains('stripArt')?'#f4f6fd':'white';ctx.fillRect(x,y,w,h);ctx.drawImage(image,x+(w-iw)/2,y+(x===0?0:(h-ih)/2),iw,ih)
  })
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'))
  const url=URL.createObjectURL(blob),a=document.createElement('a')
  a.href=url;a.download='校内知推-我的工作台.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),15000)
  announce('已生成 PNG　'+canvas.width+' × '+canvas.height)
 }catch{announce('未能生成图片，请减少组件或稍后重试。')}
}
document.addEventListener('click',e=>{
 const trigger=e.target.closest('[data-include]')
 if(!trigger)return
 if(comparing)$('#compare').click()
 const id=+trigger.dataset.include
 const existing=state.items.find(i=>i.id===id)
 if(existing){slot=null;picked=existing.k;mark();reveal();announce('已选中工作台中的'+label(id))}
 else{add(id);if(active()?.id===id)announce('已添加'+label(id)+'，可撤销')}
 editor.scrollIntoView({block:'start'});editor.focus({preventScroll:true})
})
palette();paint()
})()
