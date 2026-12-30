const $=id=>document.getElementById(id);
const embedded=parent!==window, studio=$('studio');
if(embedded){
 $('back').textContent='← 返回房间';
 $('home').onclick=e=>{e.preventDefault();parent.postMessage('liquid:room',location.origin)};
 $('out').hidden=false;
 $('out').onclick=()=>{$('confirm').returnValue='';$('confirm').showModal()};
 $('confirm').onclose=()=>{if($('confirm').returnValue==='eject')parent.postMessage('liquid:eject',location.origin)};
}
$('tip').onclick=$('help').onclick=()=>$('manual').showModal();
studio.onload=()=>{
 const d=studio.contentDocument;
 const undo=d.getElementById('undo');
 if(!undo)return;
 let compared=false;
 function hint(){
   if(undo.disabled)compared=false;
   const step=undo.disabled?0:compared?2:1;
   $('cue').textContent=['在照片上拖一笔','按住原图，对比变化','在导出区下载图片'][step];
   document.querySelectorAll('#dots i').forEach((dot,i)=>dot.classList.toggle('on',i<=step));
 }
 new MutationObserver(hint).observe(undo,{attributes:true,attributeFilter:['disabled']});
 d.getElementById('compare').addEventListener('pointerup',()=>{compared=true;hint()});
 d.addEventListener('keydown',e=>{if(embedded&&e.key==='Escape'&&!d.querySelector('dialog[open]')&&!e.defaultPrevented&&!d.fullscreenElement&&!d.querySelector('input:focus,textarea:focus'))$('home').click()});
 hint();
};
studio.src='./workbench.html';
