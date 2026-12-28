const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const inside=window.parent!==window
function back(){
 if(inside)parent.postMessage('showcase:close',location.origin)
}
if(inside)$('.back').onclick=e=>{e.preventDefault();back()}
const box=$('#lightbox')
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!box.open&&!e.repeat&&inside){e.preventDefault();back()}
})
const go=el=>el.scrollIntoView({block:'start'})
function selectStep(i){
 all('[data-step]').forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
 all('.sheet').forEach((a,j)=>a.hidden=i!==j)
}
all('[data-step]').forEach((b,i)=>b.onclick=()=>{
 selectStep(i)
 if($('.sheets').getBoundingClientRect().top<$('header').offsetHeight-2)go($('#process'))
})
all('[data-next]').forEach((b,i)=>b.onclick=()=>{
 const last=i===8
 if(!last)selectStep(i+1)
 const dest=$(last?'#examples':'#process')
 dest.querySelector(last?'.tabs [aria-pressed=true]':'[data-step][aria-pressed=true]').focus({preventScroll:true})
 go(dest)
})
function study(i){
 all('.case').forEach((a,j)=>a.hidden=j!==i)
 all('.tabs button').forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
}
all('[data-case]').forEach(b=>b.onclick=()=>{
 study(+b.dataset.case)
 if(b.closest('.hero')){
  $('.tabs [aria-pressed=true]').focus({preventScroll:true})
  go($('#examples'))
 }
})
all('[data-shot]').forEach(b=>b.onclick=()=>{
 const plate=b.closest('.plate'), im=plate.querySelector('img')
 plate.querySelectorAll('[data-shot]').forEach(t=>t.setAttribute('aria-pressed',t===b))
 im.src=b.dataset.shot
 im.alt=im.alt.split(' · ')[0]+' · '+b.textContent
})
all('.zoom').forEach(b=>b.onclick=()=>{
 const im=b.querySelector('img')
 $('#lightbox img').src=im.src
 $('#lightbox img').alt=im.alt
 box.classList.remove('actual')
 $('#actual').textContent='原尺寸'
 box.showModal()
 $('#lightbox figure').scrollTo(0,0)
})
$('#actual').onclick=()=>{$('#actual').textContent=box.classList.toggle('actual')?'适合屏幕':'原尺寸'}
$('#close').onclick=()=>box.close()
let frame
function spy(){
 frame=0
 const sections=all('.chapter')
 const current=sections.filter(s=>s.getBoundingClientRect().top<=innerHeight*.4).pop()||sections[0]
 all('nav a').forEach(a=>{
  if(a.hash==='#'+current.id)a.setAttribute('aria-current','location')
  else a.removeAttribute('aria-current')
 })
}
window.addEventListener('scroll',()=>{if(!frame)frame=requestAnimationFrame(spy)},{passive:true})
spy()
const form=$('#sheet'), inputs=all('#sheet input, #sheet textarea'), checks=all('fieldset input')
const key='doish-ui-brief-v2'
const count=()=>{$('output').textContent=checks.filter(c=>c.checked).length+' / '+checks.length}
try{
 const values=JSON.parse(localStorage.getItem(key))
 if(Array.isArray(values))inputs.forEach((field,i)=>{
  if(field.type==='checkbox')field.checked=values[i]===true
  else field.value=values[i]||''
 })
}catch{$('#sheet small').textContent='当前浏览器不支持保留草稿，请导出文件。'}
count()
form.oninput=()=>{
 count()
 try{localStorage.setItem(key,JSON.stringify(inputs.map(f=>f.type==='checkbox'?f.checked:f.value)))
 $('#sheet small').textContent='已保存在当前浏览器。'}
 catch{$('#sheet small').textContent='未能保留草稿，可直接导出。'}
}
form.onsubmit=e=>{
 e.preventDefault()
 const [name,source,idea]=inputs.slice(0,3).map(f=>f.value.trim())
 const record=$('#blank').content.textContent.replace('〔项目名〕',()=>name||'新项目')
 .replace('## 2　Figma 源图索引',()=>['### 本次选题',idea||'待补充设计取舍','## 2　Figma 源图索引','原稿依据　'+(source||'待核对')].join('\n\n'))
 const file=record+'\n\n## 本次自查\n\n'+checks.map(f=>'- ['+(f.checked?'x':' ')+'] '+f.parentNode.textContent).join('\n')+'\n'
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([file],{type:'text/markdown;charset=utf-8'}))
 a.download=(name||'UI项目')+'-开工表.md'
 a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),10000)
}
$('#copy').onclick=async()=>{
 try{await navigator.clipboard.writeText($('#prompt').textContent);$('#copy').textContent='已复制'}
 catch{const r=document.createRange();r.selectNodeContents($('#prompt'));getSelection().removeAllRanges();getSelection().addRange(r);$('#copy').textContent='已选中，请复制'}
 setTimeout(()=>$('#copy').textContent='复制提示词',2800)
}
