const $=id=>document.getElementById(id);
$('open-room').href=room;
const key='doish.public-menu.v2';
let cache={},selected=0;
try{cache=JSON.parse(localStorage.getItem(key))||{}}catch{$('saved').textContent='暂时无法读取进度，可导出文件'}
for(const s of steps){
 const saved=cache[s.id];
 s.checked=s.tasks.map((_,i)=>saved?.checked?.[i]??(i<s.done));
 s.note=saved?.note||'';
}
function save(){
 try{
   localStorage.setItem(key,JSON.stringify(Object.fromEntries(steps.map(({id,checked,note})=>[id,{checked,note}]))));
   $('saved').textContent='进度与备注已保存在当前浏览器';
 }catch{$('saved').textContent='无法保存，请导出进度'}
}
const n=s=>s.checked.filter(Boolean).length;
const count=s=>n(s)+' / '+s.tasks.length;
const main=steps;
const first=()=>main.findIndex(s=>n(s)<s.tasks.length);
function progress(){
 const s=steps[selected], current=first();
 $('count').textContent=count(s);
 $('where').textContent=groups[s.group]+'  /  '+(n(s)===s.tasks.length?'已核完':current===selected?'当前任务':'待推进');
 const tasks=main.flatMap(s=>s.checked);
 const done=tasks.filter(Boolean).length;
 $('fill').style.width=(100*done/tasks.length)+'%';
 $('total').textContent='主线 '+done+' / '+tasks.length+' 项';
 steps.forEach((t,i)=>{
   const btn=$('pick-'+t.id);
   btn.toggleAttribute('aria-current',selected===i);
   if(selected===i)btn.setAttribute('aria-current','step');
   btn.querySelector('em').textContent=n(t)===t.tasks.length?'✓':n(t)+'/'+t.tasks.length
 });
}
function show(i){
 selected=i;
 const s=steps[i];
 $('title').textContent=s.name;
 $('disc').src=artBase+s.art+'-disc.webp';
 $('cover').src=artBase+s.art+'-front.webp';
 $('code').textContent=s.code;
 $('goal').textContent=s.goal;
 $('accept').textContent=s.accept;
 $('subtitle').textContent='执行清单';
 $('label').textContent='验收标准';
 $('links').replaceChildren(...s.links.map(([name,url])=>{
   const a=document.createElement('a');a.href=url;a.textContent=name+' ↗';a.target='_blank';a.rel='noopener';return a
 }));
 $('tasks').replaceChildren(...s.tasks.map((task,j)=>{
   const label=document.createElement('label'),input=document.createElement('input'),span=document.createElement('span');
   input.type='checkbox';input.checked=s.checked[j];span.textContent=task;
   input.onchange=()=>{s.checked[j]=input.checked;save();progress()};
   label.append(input,span);return label
 }));
 $('memo').open=!!s.note;
 $('notes').value=s.note;
 $('prev').disabled=i===0;
 $('next').textContent=i===steps.length-1?'回到当前任务 ↑':'下一步'+' · '+steps[i+1].name+' →';
 progress();
 const b=$('pick-'+s.id),m=$('menu');
 if(m.scrollWidth>m.clientWidth+3)m.scrollLeft+=b.getBoundingClientRect().left-m.getBoundingClientRect().left-6;
 if(b.offsetTop-m.offsetTop<m.scrollTop||b.offsetTop-m.offsetTop+b.offsetHeight>m.scrollTop+m.clientHeight)m.scrollTop=b.offsetTop-m.offsetTop-40;
}
function pick(i){location.hash=steps[i].id}
steps.forEach((s,i)=>{
 if(i===0||steps[i-1].group!==s.group){
   const h=document.createElement('h3');h.textContent=groups[s.group];$('menu').append(h)
 }
 const b=document.createElement('button'),img=document.createElement('img');
 b.id='pick-'+s.id;img.alt='';img.src=artBase+s.art+'-front.webp';
 b.append(img,s.name,document.createElement('em'));b.onclick=()=>pick(i);$('menu').append(b);
});
$('notes').oninput=e=>{steps[selected].note=e.target.value;save()};
$('prev').onclick=()=>pick(selected-1);
$('next').onclick=()=>pick(selected===steps.length-1?Math.max(0,first()):selected+1);
function route(){
 const i=steps.findIndex(s=>s.id===location.hash.slice(1));
 show(i<0?Math.max(0,first()):i);
 window.scrollTo(0,0);
}
window.onhashchange=route;route();
$('download').onclick=()=>{
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([markdown()],{type:'text/markdown;charset=utf-8'}));
 a.download='房间制作菜单-'+new Date().toISOString().slice(0,10)+'.md';a.click();
 setTimeout(()=>URL.revokeObjectURL(a.href),5000)
};
