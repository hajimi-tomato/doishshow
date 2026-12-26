'use strict'
// All close-ups use coordinates on the original Figma exports.
function crop(el,key,x,y,w,h,base=860){
 const img=new Image()
 img.alt=''
 img.loading='lazy'
 img.src=pic(key)
 el.classList.add('cut')
 el.style.aspectRatio=w+'/'+h
 img.style.cssText='width:'+base/w*100+'%;left:'+(-100*x/w)+'%;top:'+(-100*y/h)+'%'
 el.replaceChildren(img)
}
all('[data-crop]').forEach(el=>crop(el,el.dataset.source,...el.dataset.crop.split(' ').map(Number)))
const iconNames=['文件下载','邮箱','视频','主题','版本介绍','音乐','设置','空调设置','文件管理','云空间','应用商店','游戏','智能语音','录制','电子书城','智慧充电']
for(const [i,name] of iconNames.entries()){
 const b=document.createElement('button')
 b.setAttribute('aria-label',name)
 b.setAttribute('aria-pressed',false)
 b.innerHTML='<span></span><small>'+name+'</small>'
 crop(b.firstChild,'apps',128+119.63*(i%6),84.4+104.3*Math.floor(i/6),74.5,73)
 b.onclick=()=>b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true')
 $('#iconRow').append(b)
}
const iconBtns=all('#iconScale button')
iconBtns.slice(0,2).forEach((b,i)=>b.onclick=()=>{
 pressed(iconBtns.slice(0,2),b)
 $('#iconRow').classList.toggle('small',!!i)
})
iconBtns[2].onclick=()=>{
 const reveal=$('#iconRow').classList.toggle('reveal')
 iconBtns[2].setAttribute('aria-pressed',reveal)
 iconBtns[2].textContent=reveal?'隐藏名称':'显示名称'
 all('#iconRow button').forEach(b=>b.setAttribute('aria-pressed',false))
}

const songs=[['兄弟抱一下','庞龙'],['天外来物','薛之谦'],['天天','陶喆'],['想去海边','夏日入侵企画'],['于是','郑润泽'],['Breathe','lomp']]
let song=0,expanded=true
const player=$('#musicStage'),songLayer=$('#songLayer')
function place(tag,x,y,w,h,label,fn){
 const el=document.createElement(tag)
 styleBox(el,x,y,w,h)
 if(label)el.setAttribute('aria-label',label)
 if(fn)el.onclick=fn
 songLayer.append(el)
 return el
}
function chooseTrack(i){
 song=(i+songs.length)%songs.length
 showPlayer(true)
 if(loaded&&mine&&unit==='music')showLayout(true)
}
function showPlayer(open){
 const resize=open!==expanded
 expanded=open
 player.classList.toggle('mini',!open)
 pressed(all('#musicSize button'),all('#musicSize button')[Number(open)])
 songLayer.replaceChildren()
 player.firstElementChild.src=pic(open?'music':'home')
 player.firstElementChild.alt=open?'音乐界面':'主屏与音乐卡片'
 $('#songInfo').textContent=open?songs[song].join(' · '):'主屏 · 原始播放卡片'
 if(!open){
   place('button',285,149,216,116,'展开音乐',()=>showPlayer(true)).className='lifted'
 }else{
   place('button',15,29,53,59,'回到首页卡片',()=>showPlayer(false))
   place('button',171,307,34,45,'上一首',()=>chooseTrack(song-1))
   place('button',235,307,34,45,'下一首',()=>chooseTrack(song+1))
   const pauseBtn=place('button',205,311,34,37,'切换播放图标',()=>{
     quiet=!quiet
     if(current==='music')changeView('music',true)
     syncPlay()
   })
   function syncPlay(){
    pauseBtn.className=quiet?'pauseSong':''
    pauseBtn.setAttribute('aria-pressed',quiet)
   }
   syncPlay()
   for(let n=1;n<=5;n++){
     const b=place('button',346+(n-1)*98.6,267,81,81,songs[n][0],()=>chooseTrack(n))
     b.setAttribute('aria-pressed',n===song)
   }
   if(song){
     const cover=place('span',163,92,108,108)
     crop(cover,'music',346+(song-1)*98.6,267,81,81)
     cover.classList.add('cover')
     const text=place('div',120,225,202,78)
     text.className='track'
     text.innerHTML='<b>'+songs[song][0]+'</b><span>'+songs[song][1]+'</span><i></i>'
     if(!reduce.matches)cover.animate([{transform:'translateX(10%)',opacity:.5},{transform:'none',opacity:1}],{duration:320})
   }
 }
 if(resize&&!reduce.matches){
   player.animate([{opacity:.55,transform:'scale(.975)'},{opacity:1,transform:'scale(1)'}],{duration:450,easing:'ease-out'})
   const rect=player.getBoundingClientRect(),s=rect.width/860
   const disc=document.createElement('span')
   if(song)crop(disc,'music',346+(song-1)*98.6,267,81,81)
   else crop(disc,'home',447,159,45,45)
   disc.style.cssText='position:absolute;width:45px;aspect-ratio:1;top:0;left:0;pointer-events:none;transform-origin:0 0'
   player.append(disc)
   const frames=[
     {opacity:1,transform:'translate('+447*s+'px,'+159*s+'px) scale('+s+')',borderRadius:'100%'},
     {opacity:.92,transform:'translate('+163*s+'px,'+92*s+'px) scale('+s*2.4+')',borderRadius:'10%'}]
   frames.push({...frames[1],opacity:0})
   const move=disc.animate(frames,{direction:open?'normal':'reverse',duration:630,easing:'cubic-bezier(.2,.66,.2,1)'})
   move.onfinish=()=>disc.remove()
 }
}
$('#backSong').onclick=()=>chooseTrack(song-1)
$('#nextSong').onclick=()=>chooseTrack(song+1)
$('#miniSwap').onclick=()=>showPlayer(!expanded)
$('#songReset').onclick=()=>{quiet=false;chooseTrack(0);if(current==='music')changeView('music',true)}
all('#musicSize button').forEach((b,i)=>b.onclick=()=>showPlayer(Boolean(i)))
showPlayer(true)

// The panoramic crop is board 10 in half-size reference coordinates.
// Offline data URLs keep canvases exportable even in browsers isolating local files.
const pano=$('#panorama'),ink=pano.getContext('2d'),images={}
let pilot='drive',unit='home',side='music',loaded=false,mine=true
const groups=['pilot','unit','side']
function stationState(){
 const options=[pilot,unit,side]
 groups.forEach((attr,i)=>{
  const list=all('[data-'+attr+']')
  pressed(list,mine?list.find(b=>b.dataset[attr]===options[i]):null)
 })
 $('#saveCabin').disabled=!mine||!loaded||!ready
}
window.layoutNote=text=>titles[pilot]+'仪表 · '+(unit==='home'?text:unit==='map'?'中控展开导航，路线占据中央。':'中控展开音乐，《'+songs[song][0]+'》和歌单各占一侧。')
window.renderCabin=own=>{
 mine=own
 stationState()
 $('#saved').textContent=''
 if(!loaded||!ready)return
 ink.setTransform(4,0,0,4,0,0)
 ink.drawImage(images['10'],100,416,1720,462,0,0,860,231)
 if(!own)return
 const screen=(x,y,w,h,draw)=>{
   ink.save()
   ink.beginPath();ink.roundRect(x,y,w,h,2);ink.clip()
   ink.translate(x,y)
   ink.fillStyle='#0e0c0e';ink.fillRect(0,0,w,h)
   draw(w,h)
   ink.restore()
 }
 screen(69.5,69,232.5,87.3,(w,h)=>ink.drawImage(images[pilot],0,0,w,h))
 screen(309.6,69,224.4,126.25,(w,h)=>{
  ink.drawImage(unit==='home'?mounted:images[unit],0,0,w,h)
  if(unit==='music'&&song){
   ink.scale(w/860,h/484)
   ink.save();ink.beginPath();ink.roundRect(163,92,108,108,11);ink.clip()
   const sc=1920/860
   ink.drawImage(images.music,(346+(song-1)*98.6)*sc,267*sc,81*sc,81*sc,163,92,108,108);ink.restore()
   ink.fillStyle='#49332a';ink.beginPath();ink.roundRect(120,225,202,78,8);ink.fill()
   ink.textAlign='center';ink.fillStyle='#fff';ink.font='16px sans-serif';ink.fillText(songs[song][0],221,250)
   ink.fillStyle='#ecd2b0';ink.font='11px sans-serif';ink.fillText(songs[song][1],221,268)
   ink.fillRect(132,281,178,1)
  }
 })
 screen(541.5,69,232.7,87.3,(w,h)=>{
  if(side==='off')return
  const scale=1920/860
  const part=(x,y,a,b,u,v,d)=>ink.drawImage(images[side],x*scale,y*scale,a*scale,b*scale,u,v,d,d*b/a)
  if(side==='music'){
   ink.fillStyle='#312524';ink.fillRect(0,0,w,h)
   part(333,222,499,187.2,0,0,w)
  }else{
   part(177,238,456,171,0,0,w)
   for(const [x,y,a,b,u,v,d] of [[98,126,234,107,8,19,108],[598,74,232,121,125,19,99]]){
    ink.save();ink.beginPath();ink.roundRect(u,v,d,d*b/a,5);ink.clip()
    part(x,y,a,b,u,v,d);ink.restore()
   }
  }
 })
}
function refreshStations(){
 if(ready)showLayout(true)
 if(!reduce.matches)pano.animate([{opacity:.72},{opacity:1}],{duration:280})
}
window.setPilotFromBoard=k=>{pilot=k;refreshStations()}
window.useHome=()=>{unit='home';refreshStations()}
groups.forEach((attr,i)=>all('[data-'+attr+']').forEach(b=>b.onclick=()=>{
 const k=b.dataset[attr]
 if(!i)pilot=k
 else if(i===1)unit=k
 else side=k
 if(enlarged>=0&&i!==enlarged)magnifyCabin(i)
 refreshStations()
}))
$('#saveCabin').onclick=()=>{
 const button=$('#saveCabin')
 if(!mine||!loaded||!ready)return
 button.disabled=true
 pano.toBlob(blob=>{
   stationState()
   if(!blob){$('#saved').textContent='保存失败，请重试';return}
   const link=document.createElement('a')
   link.download='无界风息-我的三屏座舱.png'
   link.href=URL.createObjectURL(blob)
   link.click()
   setTimeout(()=>URL.revokeObjectURL(link.href),8000)
   $('#saved').textContent='已生成 3440 × 924 PNG · 座舱全景'
 })
}
async function loadCabin(){
 if(location.protocol==='file:'){
   await new Promise((ok,fail)=>{
     const helper=document.createElement('script')
     helper.src='assets/cabin-offline.js';helper.onload=ok;helper.onerror=fail
     document.head.append(helper)
   })
 }
 await Promise.all(['10','drive','park','charge','music','map'].map(async k=>{
   const img=new Image()
   img.src=window.cabinImages?.[k]||pic(k)
   await img.decode()
   images[k]=img
 }))
 delete window.cabinImages
 loaded=true
 if(ready)showLayout(mine)
}
const cabinLoader = new IntersectionObserver(([entry])=>{
 if(!entry.isIntersecting) return
 cabinLoader.disconnect()
 loadCabin().catch(()=>{$('#saved').textContent='样机未载入，请检查 assets 文件夹。'})
},{rootMargin:'1500px 0px'})
cabinLoader.observe($('#lab'))

// A band of fine contours follows the light of the original instrument panel.
// Only re-rasterise when the stage itself changes size.
const timber=$('#timber')
new ResizeObserver(()=>{
 const {width:w,height:h}=timber.getBoundingClientRect()
 const ratio=Math.min(2,devicePixelRatio,2700/w)
 timber.width=w*ratio;timber.height=h*ratio
 const t=timber.getContext('2d')
 t.scale(ratio,ratio)
 const narrow=w<=760,ox=w*(narrow?.56:.71),oy=h*(narrow?.604:.39)
 const scale=narrow?Math.min(w*1.5,h):Math.min(w*.76,h*1.55)
 t.translate(ox,oy)
 t.scale(scale,scale)
 for(const dir of [-1,1]){
  t.save()
  t.scale(dir,1)
  const shape=(a)=>{
   const curve=new Path2D()
   curve.moveTo(.021,.008+a*.035)
   curve.bezierCurveTo(.17+.08*a,.036,.23,-.176+a*.15,.36,-.129+a*.175)
   curve.bezierCurveTo(.51,-.08+a*.18,.53,.11+a*.03,.82,.036+a*.06)
   return curve
  }
  const fill=t.createLinearGradient(0,-.15,0,.083)
  fill.addColorStop(0,'rgba(241,182,124,.34)')
  fill.addColorStop(.66,'rgba(113,73,51,.35)')
  fill.addColorStop(1,'rgba(26,21,20,0)')
  const band=shape(0)
  band.lineTo(.82,.12);band.lineTo(.021,.12);band.closePath()
  const glow=t.createLinearGradient(0,0,.56,0)
  glow.addColorStop(0,'#ffcb8a00');glow.addColorStop(.22,'#eab67960')
  glow.addColorStop(.54,'#ffd19d');glow.addColorStop(.98,'#ffce8a00')
  t.globalAlpha=dir===1?.84:.38
  t.fillStyle=fill;t.fill(band)
  t.strokeStyle=glow
  for(let i=0;i<85;i++){
   t.lineWidth=(i===0?1:.38)/scale
   t.globalAlpha=(dir===1?1:.46)*(i===0?.61:(.19+.08*Math.sin(i*1.2))*(1-i/85))
   t.stroke(shape(i/85))
  }
  t.restore()
 }
}).observe(timber)
