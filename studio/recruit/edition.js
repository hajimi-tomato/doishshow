// The four paper profiles follow the proportions of UI-Z03's original sleeve.
const cover=$('.cover'),art=$('#profiles'),ctx=art.getContext('2d')
const grain=document.createElement('canvas')
grain.width=grain.height=188
const g=grain.getContext('2d'),density=g.createImageData(188,188)
for(let p=0;p<density.data.length;p+=4){
 const value=Math.random()>.5?0:255
 density.data.set([value,value,value,Math.random()*14],p)
}
g.putImageData(density,0,0)
document.documentElement.style.setProperty('--grain','url('+grain.toDataURL()+')')
let px=0,py=0,tx=0,ty=0,loop=0,width,height
function draw(){
 const w=width,h=height,small=w<701||(w<=860&&h>665),scale=small?Math.min(w/470,h*.42/405):Math.min(w/1060,h/468)
 const offset=small?w*(w>560?.25:.094):w*.497,base=h-400*scale
 ctx.clearRect(0,0,w,h)
 ctx.save()
 ctx.translate(offset,base);ctx.scale(scale,scale)
 const shades=['#1c2347','#495b98','#8594c4','#bcc6e3']
 for(let i=0;i<4;i++){
  const x=i*(61+px*7)+(px*6),y=i*(0+py*3)
  ctx.save()
  ctx.translate(x,y)
  ctx.fillStyle=shades[3-i]
  ctx.beginPath()
  ctx.moveTo(900,0);ctx.lineTo(154,0)
  ctx.bezierCurveTo(71,0,33,43,33,116)
  ctx.lineTo(33,134);ctx.lineTo(0,188);ctx.lineTo(25,195)
  ctx.lineTo(25,213);ctx.lineTo(34,218);ctx.lineTo(26,223)
  ctx.lineTo(29,246);ctx.quadraticCurveTo(31,263,48,263)
  ctx.lineTo(94,263);ctx.lineTo(94,293)
  ctx.bezierCurveTo(94,312,91,315,65,329)
  ctx.bezierCurveTo(8,357,-11,364,-11,400)
  ctx.lineTo(-11,450);ctx.lineTo(900,450);ctx.closePath();ctx.fill()
  ctx.restore()
 }
 // One small registration point follows the visitor.
 ctx.translate(291+px*31,128+py*13)
 ctx.beginPath();ctx.arc(0,0,13,0,Math.PI*2);ctx.fillStyle='#fff9e8';ctx.fill()
 ctx.restore()
}
function resizeArt(){
 const d=Math.min(devicePixelRatio,2)
 width=cover.clientWidth;height=cover.clientHeight;art.width=width*d;art.height=height*d
 ctx.setTransform(d,0,0,d,0,0);draw()
}
function animateArt(){
 px+=(tx-px)*.09;py+=(ty-py)*.09;draw()
 loop=(Math.abs(tx-px)+Math.abs(ty-py)>.006)?requestAnimationFrame(animateArt):0
}
new ResizeObserver(resizeArt).observe(cover)
cover.onpointermove=e=>{
 if(motion.matches)return
 tx=(e.clientX/width-.5)*2;ty=(e.clientY-cover.getBoundingClientRect().top)/height*2-1
 if(!loop)animateArt()
}
cover.onpointerleave=()=>{tx=ty=0;if(!loop)animateArt()}
$('.sleeveArt').onclick=e=>{
 const btn=e.currentTarget
 const flip=btn.classList.toggle('flipped'),im=btn.lastElementChild
 im.src='assets/recruit-'+(flip?'back':'front')+'.webp'
 im.alt=flip?'校内知推封底':'校内知推封面'
 enter(im,'rotateY(76deg)',460)
}
const studies=[
 [9,'一周的趋势','哪一天出现了转折？','折线连接七天的简历投递量。先看到走势，再定位到转折点，适合追踪渠道的连续变化。','BOSS 直聘　/　近七天简历投递量'],
 [13,'每天的高低','哪一天投递得最多？','沿用相同的日期和坐标轴，换成独立的柱形。共同的基线让每天的差别更容易比较。','BOSS 直聘　/　近七天简历投递量'],
 [8,'来源的占比','人才库里，谁占得更多？','换到人才来源，时间不再是重点。用环形面积表达比例，右边保留渠道名、百分比与人数，方便核对具体数值。','AI 人才库　/　来源构成']
]
select('#plotChoices',studies.map(([id,name,q],i)=>'<span>0'+(i+1)+'</span><b>'+name+'</b>'+icon('right')),i=>{
 let [id,name,q,reason,cap]=studies[i]
 $('#graph').src=widgets['c'+id];$('#graph').alt=cap;$('#graphCap').innerHTML='<strong>'+q+'</strong><p>'+reason+'</p><button class="text" data-include="'+id+'">在工作台里试排 '+icon('right')+'</button>'
 enter($('#graph'),'scale(.96)');enter($('#graphCap'))
 if(i!==2)$('#charts').children[i].click()
})
const changeNav=select('#navDemo',['展开','收起'],i=>{
 $('#systemPreview').innerHTML='<button aria-label="切换导航宽度"><img src="'+widgets[i?'c3':'c4']+'" alt="导航选中态"><img src="'+widgets[i?'c6':'c5']+'" alt="导航悬停态"><img src="assets/s3.webp" alt="首页工作台"></button>'
 $('#systemPreview button').className=i?'shut':'wide'
 $('#systemPreview button').onclick=()=>changeNav(1-i)
 enter($('#systemPreview button'),'translateX(9px)')
})
