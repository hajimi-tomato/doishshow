'use strict'
;(()=>{
 const road=$('#road'), g=road.getContext('2d'), gauge=$('#gauge').getContext('2d')
 const readout=$('#readout'),speed=$('#speed')
 const vehicle=new Image()
 const tau=2*Math.PI
 const pace=$('#pace'),turn=$('.turn')
 let w=0,h=0,dpr=1,small=false,frame=0,last=0,meters=0,velocity=40,cruise=60
 let visible=false,previousSpeed=-1,lastDistance=-1
 const point=(x,y,r,color)=>{
   g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,tau);g.fill()
 }
 function radiance(x,y,rx,ry,color){
   g.save();g.translate(x,y);g.scale(rx,ry)
   const l=g.createRadialGradient(0,0,0,0,0,1)
   l.addColorStop(0,color);l.addColorStop(1,'transparent')
   g.globalCompositeOperation='lighter';g.fillStyle=l;g.fillRect(-1,-1,2,2);g.restore()
 }
 // This silhouette follows the car group in the original driving cluster.
 const outline=new Path2D('M133 91 Q139 80 180 81 Q219 80 225 91 L236 108 L238 99 L251 99 L251 106 L238 108 L243 142 Q244 148 257 157 Q264 161 262 185 L260 217 L250 228 Q246 238 223 240 L133 240 Q112 237 110 229 L100 217 L98 181 Q96 158 109 153 Q117 149 119 140 L127 107 L111 107 L111 99 L124 99 L127 105Z')
 function car(cx,cy,size,angle){
   const brake=Math.min(1,Math.max(0,(velocity-targetSpeed())/7))
   g.save();g.translate(cx,cy);g.rotate(angle);g.scale(size/165,size/165);g.translate(-180,-161)
   radiance(181,69,127,126,'#ffd49866')
   for(const side of [124,236]){
    radiance(side,38,40,120,'#ffe7b163')
    radiance(side,270,21,95,'rgba(252,71,24,'+(.32+brake*.35)+')')
   }
   g.shadowColor='#0b0605';g.shadowBlur=size*.2;g.shadowOffsetY=size*.1
   g.fillStyle='#282020';g.fill(outline)
   g.shadowColor='transparent';g.shadowOffsetY=0
   g.save();g.clip(outline)
   if(vehicle.naturalWidth)g.drawImage(vehicle,780,355,360,260,0,0,360,260)
   const light=g.createLinearGradient(110,126,252,198)
   light.addColorStop(0,'#ffd49761');light.addColorStop(.36,'#a6754a22');light.addColorStop(.7,'#14101135');light.addColorStop(1,'#ffeba865')
   g.fillStyle=light;g.fillRect(87,72,190,175)
   g.restore()
   g.strokeStyle='#fbd9a178';g.lineWidth=1.3;g.stroke(outline)
   g.lineCap='round'
   for(const side of [-1,1]){
    g.save();g.translate(180,0);g.scale(side,1);g.beginPath()
    g.moveTo(0,220);g.bezierCurveTo(27,220,59,220,70,213);g.lineTo(65,219);g.lineTo(47,222)
    g.shadowColor='#ff4800';g.shadowBlur=10;g.strokeStyle='#fe512a';g.lineWidth=3.2+brake;g.stroke()
    g.strokeStyle='#ffe0a6';g.lineWidth=1.1+brake;g.stroke();g.restore()
   }
   g.restore()
 }
 function dial(v){
   if(v===previousSpeed)return
   previousSpeed=v
   speed.textContent=v
   const c=gauge,ratio=v/100,begin=.81*Math.PI,sweep=1.38*Math.PI
   c.clearRect(0,0,340,260);c.save();c.translate(170,164)
   const arc=(r,amount,tint,line)=>{
    c.beginPath();c.arc(0,0,r,begin,begin+sweep*amount);c.lineWidth=line;c.strokeStyle=tint;c.stroke()
   }
   arc(142,1,'#fcdbac33',1.6);arc(106,1,'#e7c59e36',1.3)
   for(let j=0;j<=60;j++){
     c.save();c.rotate(begin+sweep*j/60)
     c.beginPath();c.moveTo(j%6===0?111:122,0);c.lineTo(132,0)
     c.lineWidth=j%6===0?3:1.7;c.strokeStyle=j/60<=ratio?'#ffe0a2':'#f5debb5c';c.stroke();c.restore()
   }
   c.shadowBlur=15;c.shadowColor='#ffbc6b';arc(142,ratio,'#ffce8c',3.5)
   c.rotate(begin+ratio*sweep);c.fillStyle='#ffedc9';c.beginPath();c.arc(142,0,6,0,tau);c.fill();c.restore()
 }
 function paint(){
   if(!w||!h)return
   const t=meters/450,p=t*tau,span=small?w*.88:Math.min(w*.5,h*1.18)
   // Carry the turn across the route boundary so the camera never cuts.
   const bend=Math.exp(-((Math.min(meters,450-meters)/40)**2))
   const X=w*(small?.56:.71)+span*.095*bend,Y=h*(small?.604:.39),drop=h-Y
   const curve=(f,lane=0)=>X+span*((small?-.105:-.18)*f-(.116+.083*bend)*Math.sin(Math.PI*f)+.077*Math.sin(p*2+2.3*f)*Math.sin(f*Math.PI)+lane*(.012+.488*f**1.35))
   const y=f=>Y+f*drop
   g.clearRect(0,0,w,h)
   const edge=(lane,from=0,to=1,n=38)=>{
    for(let i=0;i<=n;i++){const f=from+(to-from)*i/n;g.lineTo(curve(f,lane),y(f))}
   }
   const grad=(a,b,c)=>{
    const v=g.createLinearGradient(0,Y,0,h)
    v.addColorStop(0,a);v.addColorStop(.45,b);v.addColorStop(1,c);return v
   }
   const amber=grad('#fff3c9','#f6b16b','#b77443')
   g.beginPath();edge(-1);edge(1,1,0);g.closePath()
   g.fillStyle=grad('#ecac6799','#362928','#170f10');g.fill()
   for(const sign of [-1,1]){
     g.beginPath();edge(sign*1.025);edge(sign*1.21,1,0);g.closePath();g.fillStyle=grad('#ffd08a44','#ae5f1e30','#cd733100');g.fill()
     for(const [k,width,alpha] of [[.98,2,.86],[1.026,1,.74],[1.18,.75,.43],[1.35,.8,.26],[.48,.9,.15],[.57,.7,.23],[.84,1,.3]]){
       g.globalAlpha=alpha;g.beginPath();edge(k*sign);g.strokeStyle=amber;g.lineWidth=width;g.stroke()
     }
     g.globalAlpha=1
     for(let j=0;j<19;j++){
       const z=(j+meters/10%1)/19
       const a=z/(6-5*z),b=Math.min(1,(z+.015)/(6-5*(z+.015)))
       g.globalAlpha=Math.min(1,5*a)
       g.beginPath();edge(sign*.46,a,b,4);g.strokeStyle=amber;g.lineWidth=.65+3*a;g.stroke()
       const sx=curve(a,sign*1.095),sy=y(a)
       g.beginPath();g.moveTo(sx,sy);g.lineTo(sx,sy-22*a);g.lineWidth=.7+1.4*a;g.strokeStyle='#a5764c';g.stroke()
       point(sx,sy-22*a,.5+2.6*a,'#ffe0a6')
       if(a>.23)radiance(sx,sy-22*a,a*14,a*11,'#ff99388f')
     }
     g.globalAlpha=1
   }
   const r=Math.max(9,Math.min(w*.013,h*.025))
   radiance(X,Y,w*.34,2.6,'#ffda9cce');radiance(X,Y,w*.29,h*.022,'#ffa75a72')
   radiance(X,Y,w*.21,h*.158,'#ffba6c68')
   point(X,Y,r,'#ffdaa2');point(X,Y,r*.7,'#352522');point(X,Y,r*.25,'#ffd598')
   const f=.53+.026*Math.cos(p*2)+.0018*(velocity-45)
   const heading=Math.atan((curve(f-.01)-curve(f+.01))/(drop*.02))*.47
   if(vehicle.naturalWidth)car(curve(f),y(f),Math.min(small?w*.148:w*.091,span*.185,drop*.28),heading)
   const remaining=Math.round(450-meters)
   if(lastDistance!==remaining){
    if(remaining>420&&lastDistance>=0&&lastDistance<24&&!reduce.matches){
      $('.marker').animate([{opacity:.06,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:650})
    }
    readout.textContent=remaining
    turn.textContent=remaining<45?'即将右转':'前方右转'
    lastDistance=remaining
   }
   dial(Math.round(velocity))
 }
 function targetSpeed(){
   const dist=Math.min(450-meters,meters*1.55)
   const f=Math.min(1,dist/78)
   return Math.min(cruise,40)+(cruise-Math.min(cruise,40))*f*f*(3-2*f)
 }
 function advance(time){
   frame=0
   const dt=Math.min(.12,(time-last)/1000)
   if(dt>=1/48){
     last=time
     velocity+=Math.max(-10*dt,Math.min(8*dt,targetSpeed()-velocity))
     meters=(meters+velocity/3.6*dt)%450
     paint()
   }
   frame=requestAnimationFrame(advance)
 }
 function run(){
   const idle=reduce.matches||!visible||document.hidden||$('#viewer').open
   if(idle){cancelAnimationFrame(frame);frame=0}
   else if(!frame){last=performance.now();frame=requestAnimationFrame(advance)}
   pace.textContent='巡航 '+cruise
   $('#start').classList.toggle('still',idle)
   $('#accelerate').disabled=cruise>=90;$('#brake').disabled=cruise<=20
 }
 const setPace=step=>{
   cruise=Math.max(20,Math.min(90,cruise+step))
   if(reduce.matches){velocity=cruise;paint()}
   run()
 }
 $('#accelerate').onclick=()=>setPace(10)
 $('#brake').onclick=()=>setPace(-10)
 reduce.addEventListener('change',run)
 document.addEventListener('visibilitychange',run)
 new MutationObserver(run).observe($('#viewer'),{attributes:true,attributeFilter:['open']})
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;run()}).observe(road)
 vehicle.onload=paint;vehicle.src='assets/drive.jpg'
 new ResizeObserver(()=>{
   w=road.clientWidth;h=road.clientHeight;small=w<=760
   dpr=Math.min(devicePixelRatio,1.6,2520/w)
   road.width=w*dpr;road.height=h*dpr;g.setTransform(dpr,0,0,dpr,0,0)
   paint()
 }).observe(road)
 run()
})()


;(()=>{
 const bridge=$('#bridge canvas'),ink=bridge.getContext('2d')
 const start=$('#start'),sky=$('.horizon')
 function makeRibbon(){
   const w=bridge.clientWidth,h=bridge.clientHeight,dpr=Math.min(1.7,devicePixelRatio)
   bridge.width=w*dpr;bridge.height=h*dpr;ink.setTransform(dpr,0,0,dpr,0,0)
   const lines=ink.createLinearGradient(0,0,w,0)
   ;[[0,'#95603300'],[.11,'#bd774641'],[.25,'#fbb973a0'],[.52,'#fbe6cd34'],[.72,'#ffcca693'],[1,'#efa04a00']].forEach(([pos,color])=>lines.addColorStop(pos,color))
   for(let i=0;i<=70;i++){
     const t=i/70
     ink.beginPath()
     ink.moveTo(0,h*(.7-.22*t))
     ink.bezierCurveTo(.3*w,h*(.62+.59*t),.52*w,h*(.2-.24*t),w,h*(.42+.32*t))
     ink.strokeStyle=lines;ink.lineWidth=i%14===0?.88:.5;ink.globalAlpha=i===0?1:.14+.12*Math.cos(t*13);ink.stroke()
   }
 }
 new ResizeObserver(makeRibbon).observe(bridge)
 let queued=false
 function transition(){
   queued=false
   const offset=Math.min(1,Math.max(0,-start.getBoundingClientRect().top/start.offsetHeight))
   sky.style.transform=reduce.matches?'':'translateY('+offset*8+'%)'
   bridge.style.transform=reduce.matches?'':'translateY('+((.6-offset)*29)+'%)'
   bridge.style.opacity=.5+.5*Math.sin(offset*Math.PI)
 }
 window.addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(transition)}},{passive:true})
 transition()
 if(matchMedia('(hover:hover)').matches&&!reduce.matches){
   all('.screen,#layout,.collection article>button,.modes article>button,.mock,.iconStudy').forEach(el=>{
     el.onpointermove=e=>{
       const rect=el.getBoundingClientRect()
       el.style.setProperty('--light',100*(e.clientX-rect.left)/rect.width+'%')
     }
   })
 }
})()
