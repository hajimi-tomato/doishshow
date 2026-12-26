const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s)),asset=k=>widgets[k]||'assets/'+k+'.webp'
const paths={folder:'M3 5h7l2 3h9v11H3ZM3 11h18',layers:'m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',right:'M3 12h18m-7-7 7 7-7 7',left:'M21 12H3m7-7-7 7 7 7',down:'M12 3v18m-7-7 7 7 7-7',up:'M5 19 19 5M6 5h13v13',expand:'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6',reset:'M4 11a8 8 0 1 1 1 6M4 4v7h7',calendar:'M3 5h18v16H3zM3 10h18M8 3v4M16 3v4',clock:'M12 3a9 9 0 1 0 .01 0M12 7v5l4 2',download:'M12 3v12m-5-5 5 5 5-5M3 15v6h18v-6',x:'M5 5l14 14M19 5 5 19',list:'M3 5h2M3 12h2M3 19h2M9 5h12M9 12h12M9 19h12',side:'M3 4h18v16H3zM10 4v16',full:'M3 4h18v16H3zM7 9h10M7 14h6',swap:'M3 8h17l-4-4M21 16H4l4 4',chart:'M4 20V9M12 20V4M20 20V12'}
const icon=k=>'<i data-i="'+k+'" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg></i>'
all('i[data-i]').forEach(e=>e.outerHTML=icon(e.dataset.i))
const motion=matchMedia('(prefers-reduced-motion: reduce)')
function enter(el,from='translateY(7px)',ms=330){if(!motion.matches)el.animate([{opacity:.35,transform:from},{opacity:1,transform:'none'}],{duration:ms,easing:'cubic-bezier(.2,.74,.2,1)'})}
const titles=['账号登录','手机验证码登录','扫码登录','首页工作台','初筛 · 展开导航','初筛 · 收起导航','独立简历详情','面试邀请','能力评价','离职标记','自定义分组标签','职位管理','跟进计划','AI 智聘','企业人才库','侧栏 · 简历详情','侧栏 · 跟进记录','侧栏 · 聊天记录','侧栏 · HR 评价']
const boards=['封面','项目背景','设计目标','用户调研','设计思路','原型图展示','登录设计','导航栏','工作台','信息管理','简历阅读','跟进与面试','独立详情','人才筛选','AI 智聘','职位管理','多端样机','页面总览','致谢']
const proposals=boards.map((_,i)=>'p'+(i===16?'16-1':i>16?i:i+1)),screens=[0,1,2,3,4,5,15,16,17,18,6,12,7,14,9,8,10,13,11].map(i=>'s'+i)
const title=k=>k[0]==='p'?boards[proposals.indexOf(k)]:titles[+k.slice(1)]
const viewer=$('#viewer'),cv=$('#canvas'),thumbs=$('#thumbs')
let series,current
function openModal(){if(!viewer.open)viewer.showModal()}
function gallery(){
 if(!thumbs.children.length)thumbs.innerHTML=[proposals,screens].map((g,i)=>'<h3>'+(i?'界面与弹窗':'完整提案')+'</h3>'+g.map((k,j)=>'<button data-img="'+k+'"><img loading="lazy" src="'+asset(k)+'" alt="">'+String(j+1).padStart(2,'0')+'　'+title(k)+'</button>').join('')).join('')
 $('#caption').textContent='校内知推';thumbs.hidden=false;cv.hidden=true;$('#strip').hidden=$('#scale').hidden=$('#index').hidden=true;openModal();$('#close').focus({preventScroll:true})
}
function view(k){
 series=k[0]==='p'?proposals:screens;current=series.indexOf(k)
 $('#caption').textContent=title(k);$('#count').textContent=(current+1)+' / '+series.length
 thumbs.hidden=true;cv.hidden=$('#strip').hidden=$('#scale').hidden=$('#index').hidden=false;cv.className=''
 cv.innerHTML='<img src="'+asset(k)+'" alt="'+title(k)+'">';if(k==='s3'&&chart&&document.activeElement.closest('#dash')){const source=cv.firstChild;$('#caption').textContent='首页工作台 · 柱状图试排';const overlay=$('.barWidget');if(location.protocol!=='file:')source.decode().then(()=>{const c=document.createElement('canvas');c.width=2880;c.height=1800;const ctx=c.getContext('2d');ctx.drawImage(source,0,0);ctx.drawImage(overlay,2063,400,787,642);source.src=c.toDataURL()}).catch(()=>{});else $('#caption').textContent='首页工作台 · 原稿'}openModal();$('#close').focus({preventScroll:true})
}
function scale(e){
 const img=cv.firstChild,x=e.target===img?e.offsetX/img.clientWidth:.5,y=e.target===img?e.offsetY/img.clientHeight:.35
 cv.style.setProperty('--enlarge',Math.max(cv.clientWidth*1.55,Math.min(2100,img.naturalWidth))+'px')
 if(cv.classList.toggle('big')){cv.scrollLeft=x*img.offsetWidth-cv.clientWidth/2;cv.scrollTop=y*img.offsetHeight-cv.clientHeight/2}
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-img],[data-gallery]')
 if(el)el.dataset.img?view(el.dataset.img):gallery()
})
$('#index').onclick=gallery;$('#close').onclick=()=>viewer.close();$('#scale').onclick=cv.onclick=scale
$('#prev').onclick=()=>view(series[(current+series.length-1)%series.length]);$('#next').onclick=()=>view(series[(current+1)%series.length])
viewer.onkeydown=e=>{if(!cv.hidden&&['ArrowLeft','ArrowRight'].includes(e.key)&&!cv.className){e.preventDefault();$(e.key==='ArrowLeft'?'#prev':'#next').click()}}
viewer.onclick=e=>{if(e.target===viewer)viewer.close()}
function select(root,labels,cb){
 const box=$(root);box.innerHTML=labels.map(l=>'<button>'+l+'</button>').join('')
 const pick=i=>{Array.from(box.children).forEach((b,j)=>b.setAttribute('aria-pressed',j===i));cb(i)}
 Array.from(box.children).forEach((b,i)=>b.onclick=()=>pick(i));pick(0);return pick
}
function preview(dest,id){
 $(dest).innerHTML='<button class="preview" data-img="'+id+'" aria-label="放大'+title(id)+'"><img loading="lazy" src="'+asset(id)+'" alt="'+title(id)+'">'+icon('expand')+'</button>'
}
const people=[
 ['董先生','资深 HR','42','招聘计划怎么定？','分析招聘数据，与各部门协调人才需求。筛选简历，向领导汇报招聘成果和规划。','关注面试者的综合能力及沟通能力，需要清晰的面试流程和评估功能。','评估系统 面试评价 数据清晰易懂 智能筛选'],
 ['孙女士','企业 HR','25','怎样安排下一场面试？','每周发布 1–2 个职位，筛选 20 份简历，使用系统的简历筛选和面试安排功能。','希望系统提供智能简历筛选和面试安排工具，实时查看招聘进度和数据统计。','效率 可视化数据 满足招聘需求 职位信息'],
 ['连经理','人事经理','34','每天审核 10–20 个职位。','处理 5–10 条用户反馈，定期发布通知，监控系统数据。','希望系统提供高效的审核工具和数据监控功能，需要支持批量操作和自动化任务。','节约成本 集中式管理数据 安全高效 审核职位信息']
]
select('#names',people.map(([n,r,a],i)=>'<img src="assets/a'+i+'.png" alt=""><span><strong>'+n+'</strong><small>'+r+' · '+a+' 岁</small></span>'+icon('right')),i=>{
 const [,,,head,day,need,tags]=people[i]
 $('#profile').innerHTML='<h3>'+head+'</h3><p><b>日常工作　</b>'+day+'</p><p><b>工作需求　</b>'+need+'</p><div class="tags">'+tags.split(' ').map(t=>'<span>'+t+'</span>').join('')+'</div>'
 const [piece,id,link]=[[15,'s11','职位看板'],[11,'s3','面试日历'],[18,'s11','部门职位表']][i]
 $('#profile').insertAdjacentHTML('beforeend','<div class="evidence"><button data-img="'+id+'"><img alt="'+link+'" src="'+widgets['c'+piece]+'"></button><button data-img="'+id+'" class="text">'+link+' ↗</button></div>')
 enter($('#profile'))
})
select('#logins',['账号','验证码','扫码'],i=>{preview('#loginView','s'+i);enter($('#loginView'),'translateX(8px)')})
preview('#poolView','s14');preview('#ai','s13');preview('#job','s11')
$('#forms').innerHTML=['s9','s8','s10'].map(k=>'<button data-img="'+k+'"><img loading="lazy" src="'+asset(k)+'" alt="">'+title(k)+icon('up')+'</button>').join('')
let chart=0
preview('#dash','s3')
select('#charts',['折线图','柱状图'],i=>{
 chart=i;$('#chartNote').textContent=i?'同样是七天，独立的柱子让每天的高低更好比较。':'连续的线条让一周内的变化趋势更明显。'
 $('#dash .preview').classList.toggle('barMode',!!i)
})
$('#dash .preview').insertAdjacentHTML('beforeend','<img alt="柱状图组件" class="barWidget" src="'+widgets.c13+'">')

let mode=0,slim=0,tabIndex=0
const stage=$('#stage'),tabs=$('#reviewTabs'),stepLabels=['初筛列表','侧栏快览','独立详情']
const stories=[
 ['先定岗位，再看简历。','岗位树和候选人列表并排。展开导航能读到模块名，收起后，更多宽度让给了表格。','初筛页 · 提案第 10 页'],
 ['岗位树还在。','个人摘要固定在左，右侧可以从求职意向读到教育和工作经历。保留列表位置的代价，是正文变窄了。','简历详情 · 提案第 11 页'],
 ['哪次跟进还没完成？','跟进人和时间沿纵向排列，已完成与待完成的状态留在同一侧。回看记录时，个人摘要仍在原处。','跟进记录 · 提案第 11 页'],
 ['对话需要上下文。','从面试邀请到接受邀请，消息按先后顺序放在右侧。无需退出对话去核对这是谁。','聊天记录 · 提案第 11 页'],
 ['先看概况，再读评价。','上方集中呈现评分和标签，下方留给不同同事的具体记录。同一人的资料始终可见。','HR 评价 · 提案第 11 页'],
 ['把候选队列留在手边。','独立页用左侧队列替换岗位树，中心展开简历，状态和操作收在右侧。连续阅读更方便，换岗位则要回到列表。','独立样稿 · 岗位与头像和侧栏稿不同']
]
const make=(container,label,fn,active,cls='')=>{const e=document.createElement('button');e.innerHTML=label;e.onclick=fn;e.className=cls;if(active!=null)e.setAttribute('aria-pressed',active);container.append(e);return e}
function hit(label,x,y,w,h,fn,cls=''){
 const e=make(stage,'',()=>{const key=document.activeElement===e&&e.matches(':focus-visible');fn();if(key&&!viewer.open)tabs.querySelector('button').focus({preventScroll:true})},null,'hit '+cls);e.ariaLabel=e.title=label
 Object.assign(e.style,{left:x+'%',top:y+'%',width:w+'%',height:h+'%'})
}
const go=i=>{mode=i;render()}
function render(){
 const id='s'+[4+slim,15+tabIndex,6][mode],prev=stage.dataset.mode,story=stories[[0,1+tabIndex,5][mode]]
 const active=document.activeElement,ref=tabs.contains(active)?active.textContent:''
 all('#steps button').forEach((e,i)=>e.setAttribute('aria-pressed',i===mode))
 $('#story').innerHTML='<h3>'+story[0]+'</h3><p>'+story[1]+'</p><small>'+story[2]+'</small>'
 $('#zoom').dataset.img=id;$('#zoom').ariaLabel='放大'+title(id)
 $('#evidence').dataset.img=['p10','p11','p13'][mode]
 tabs.replaceChildren();const old=stage.querySelector('img:last-of-type')
 stage.querySelectorAll('button').forEach(e=>e.remove())
 if(!old||old.dataset.id!==id){
  const img=new Image();img.src=asset(id);img.alt=title(id);img.dataset.id=id;stage.append(img)
  const split=mode===1&&prev==='1',opening=mode===1&&prev==='0'
  const frames=split?[{clipPath:'inset(0 0 0 58.4%)',opacity:0},{clipPath:'inset(0 0 0 58.4%)',opacity:1}]:opening?[{clipPath:'inset(0 0 0 100%)'},{clipPath:'inset(0 0 0 0%)'}]:[{opacity:0},{opacity:1}]
  if(old&&!motion.matches)img.animate(frames,{duration:opening?470:260,easing:'cubic-bezier(.22,.7,.18,1)'}).finished.then(()=>old.remove())
  else old?.remove()
 }
 stage.dataset.mode=mode
 const openTab=i=>{tabIndex=i;go(1)}
 if(!mode){
  const flip=()=>{slim=1-slim;render()}
  hit('打开首份简历',slim?34:40,26,slim?54:50,7,()=>go(1),'entry')
  hit('切换导航宽度',0,13,slim?7:14,77,flip)
  ;['展开导航','收起导航'].forEach((t,i)=>make(tabs,t,()=>{slim=i;render()},slim===i))
  make(tabs,'打开首份简历 →',()=>go(1),null,'jump')
 }else if(mode===1){
  hit('返回初筛',0,0,30.5,100,()=>go(0))
  ;['简历详情','跟进记录','聊天记录','HR 评价'].forEach((t,i)=>{
   hit(t,60.5+i*6.7,0,6.7,7,()=>openTab(i));make(tabs,t,()=>openTab(i),tabIndex===i)
  })
  hit('下次跟进',73,92,8,7,()=>view('s12'));hit('面试邀请',81,92,8,7,()=>view('s7'))
  make(tabs,'对照独立页 →',()=>go(2),null,'jump')
 }else{
  make(tabs,'← 回到侧栏',()=>go(1));make(tabs,'返回初筛',()=>go(0))
  hit('面试邀请',90,21,9,5,()=>view('s7'));hit('能力评价',90,65,9,8,()=>view('s8'));hit('返回初筛',14,8,13,7,()=>go(0))
 }
 if(ref)(Array.from(tabs.children).find(b=>b.textContent===ref)||tabs.firstChild).focus({preventScroll:true})
}
stepLabels.forEach((l,i)=>make($('#steps'),icon(['list','side','full'][i])+l+icon('right'),()=>go(i)))
$('#reset').onclick=()=>{slim=tabIndex=0;go(0)}
render()
const nav=all('nav a')
function scrollMark(){let current=nav.filter(a=>$(a.hash).getBoundingClientRect().top<innerHeight*.38).pop();if(innerHeight+scrollY>=document.body.scrollHeight-4)current=nav.at(-1);nav.forEach(a=>a.classList.toggle('active',a===current))}
addEventListener('scroll',scrollMark,{passive:true});scrollMark()
