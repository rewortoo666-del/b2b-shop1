import {impulse} from './flux.js?v=pc2'
import {build} from './titan.js?v=pc2'
import path from './curves.js?v=inside'
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const chapters=all('#journey .chapter'), docks=all('#journey .dock'), phone=$('#handset'), plane=$('#plane'), store=$('#store'), lock=$('#lock'),chat=$('#ultra-chat-stage'),progress=$('#position')
const words=chapters.map(c=>c.querySelector('.words'))
const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>x*x*(3-2*x),mix=(a,b,t)=>a+(b-a)*t
const reduced=matchMedia('(prefers-reduced-motion: reduce)'),mobile=matchMedia('(max-width:760px)')
const layers=[$('#face'),$('#request'),$('#manager')],pilot=$('#pilot'),flow=$('#flow')
let nativeW=0,nativeH=0,flowWidth=0,collapsed=false,fold=1,scene=0
function sample(u){
 const k=clamp(u)*120,index=Math.min(119,Math.floor(k)),a=path[index],b=path[index+1]
 return [mix(a[0],b[0],k-index),...a.slice(1).map((part,i)=>part.map((v,q)=>mix(v,b[i+1][q],k-index)))]
}
const rad=Math.PI/180
function waves(){
 const c=$('#atmos canvas'),ctx=c.getContext('2d')
 const resolution=Math.min(2,Math.max(1.35,innerWidth*devicePixelRatio/1720))
 c.width=2100*resolution;c.height=1240*resolution;ctx.scale(resolution,resolution)
 let seed=5
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 for(let i=0;i<2000;i++){
  ctx.fillStyle='rgba(200,201,255,'+rand()*.5+')'
  ctx.fillRect(rand()*2100,rand()*1240,rand()*2,rand()*2)
 }
 for(let i=0;i<3;i++){
  const g=ctx.createRadialGradient(1510-i*280,570+i*118,0,1510-i*280,570+i*118,680)
  g.addColorStop(0,['#7347fd57','#5043c23e','#51359122'][i]);g.addColorStop(1,'#22154200')
  ctx.fillStyle=g;ctx.fillRect(0,0,2100,1240)
 }
 ctx.globalCompositeOperation='lighter'
 for(let j=0;j<175;j++){
  const t=j/174
  ctx.beginPath();ctx.moveTo(-50,890+t*350)
  ctx.bezierCurveTo(610,700+t*570,950,1250-t*680,1490,555+t*62)
  ctx.bezierCurveTo(1720,253+t*580,1940,620-t*265,2260,146+t*228)
  ctx.strokeStyle='rgba(121,98,240,'+(j%34===0?.48:.028+.04*Math.pow(1-t,6))+')'
  ctx.lineWidth=j%34===0?1.4:.9;ctx.stroke()
 }
}
waves()
const stars=document.createElement('div')
stars.id='glints'
$('#atmos').append(stars)
if(!reduced.matches){
 for(let i=0;i<(mobile.matches?64:20);i++){
  const dot=document.createElement('i'),size=.7+Math.random()*1.7
  dot.style.cssText='left:'+Math.random()*100+'%;top:'+Math.random()*110+'%;width:'+size+'px;height:'+size+'px;--duration:'+(6+Math.random()*13)+'s;--phase:-'+Math.random()*15+'s'
  stars.append(dot)
 }
}
const trail=document.createElement('div')
trail.className='trail'
phone.prepend(trail)
let px=0,py=0,dx=0,dy=0
addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse'||reduced.matches||scrollY>stop||e.target.closest?.('#handset'))return
 dx=e.clientX/innerWidth-.5;dy=e.clientY/innerHeight-.5;queue()
},{passive:true})
let past=false
let torque=0,speed=0,previousPosition=null,grip=null,handAngle=0,inertia=0,ignoreClick=false
let frame=0,model,dirty=true,coords=[],start=0,stop=0,last=0,scrollPos=scrollY,flip=0,flipTarget=0,drag=0,screen='',spin=null
function queue(){if(!frame)frame=requestAnimationFrame(render)}
function invalidate(){dirty=true;queue()}
try{model=build($('#titan'),invalidate)}catch(e){phone.classList.add('no3d');console.warn('Резервный режим 3D',e)}
function measure(){
 scrollPos=scrollY
 coords=docks.map((d,i)=>{
  const r=d.getBoundingClientRect(),b=chapters[i].getBoundingClientRect()
  return {top:b.top+scrollY-70,x:r.x+r.width/2,h:r.height,y:r.top+scrollY+r.height/2,at:mobile.matches?r.top+scrollY+r.height/2-innerHeight*.51:b.top+scrollY-88}
 })
 flowWidth=flow.querySelector(".dock").clientWidth
 nativeW=Math.round(coords[1].h/736*328*1620/1600)
 nativeH=Math.round(coords[1].h/736*706*1620/1600)
 store.style.width=nativeW+'px'
 store.style.height=nativeH+'px'
 start=coords[0].at
 stop=coords.at(-1).at
 invalidate()
}
const angles=[-27,-360,-720,-900,-1080,-1440,-1800],tilts=[10,0,0,-11,0,0,0],pitch=[-6,0,0,-6,0,0,0]
let lag=0
let lastPulse=0
let pendingFrame=false
function render(time){
 const elapsed=time-last
 if(pendingFrame && !mobile.matches && !document.hidden && elapsed<100 && !document.documentElement.classList.contains('pc-compact')){
  lag=Math.max(0,lag+(elapsed>19 ? 1 : -.5))
  if(lag>=8){
   model?.economy()
   dirty=true
  }
 }
 pendingFrame=false
 frame=0
 const dt=Math.min(48,time-last||16);last=time
 const reduce=reduced.matches,small=mobile.matches
 if(spin){
  let k=clamp((time-spin.time)/spin.ms)
  window.scrollTo({top:mix(spin.from,spin.to,ease(k)),behavior:'instant'})
  if(k===1)spin=null;else queue()
 }
 if(scrollY>stop+innerHeight*1.25&&!spin){
  if(!past){
   phone.style.visibility='hidden';store.hidden=true;progress.style.opacity='0'
   impulse(0,0,0,0,1,small,true,0)
   words.forEach(w=>w.style.opacity='1')
   screen='';past=true
  }
  scrollPos=scrollY;previousPosition=null
  return
 }
 past=false
 const factor=reduce?1:1-Math.exp(-dt/57)
 scrollPos+= (scrollY-scrollPos)*factor
 if(Math.abs(scrollPos-scrollY)<.18||Math.abs(scrollPos-scrollY)>innerHeight*2.4)scrollPos=scrollY;else queue()
 flip+= (flipTarget-flip)*(reduce?1:1-Math.exp(-dt/145))
 if(Math.abs(flipTarget-flip)<.04)flip=flipTarget;else queue()
 let i=0
 while(i<5&&scrollPos>=coords[i+1].at)i++
 const a=coords[i],b=coords[i+1],f=clamp((scrollPos-a.at)/(b.at-a.at))
 const mobilePhase=clamp((scrollPos-a.at-innerHeight*.09)/Math.max(1,b.top-a.at-innerHeight*.09))
 const phase=small?mobilePhase:f
 const timeRatio=i===3?(phase-.08)/.51:i===4?(phase-.41)/.51:(phase-.115)/.77
 const t=reduce?Math.round(phase):sample(timeRatio)[0]
 const j=i+(t>=.5?1:0)
 scene=j
 const goal=collapsed?0:1
 fold+=(goal-fold)*(reduce?1:1-Math.exp(-dt/155))
 if(Math.abs(fold-goal)>.002)queue();else fold=goal
 const open=fold*(i===3?clamp((phase-.51)/.385):i===4?clamp((.49-phase)/.385):0)
 const split=reduce?(j===4?goal:0):open
 const data=sample(split),parts=data.slice(1)
 const expansion=data[0]
 const out=scrollPos-stop
 const moving=t===1||t===0?0:Math.sin(t*Math.PI)
 // A short impulse when the rim passes a node, followed by a damped rebound.
 const position=i+t
 if(previousPosition!==null&&!reduce&&Math.abs(position-previousPosition)<.48){
  for(const node of [.075,.72]){
   if((previousPosition-i-node)*(t-node)<0)speed+=Math.sign(position-previousPosition)*(node<.2?410:-245)
  }
 }
 previousPosition=position
 const step=Math.min(32,dt)/1000
 for(let k=0;k<4;k++){
  speed+=(-390*torque-22*speed)*step/4
  torque+=speed*step/4
 }
 if(reduce||Math.abs(speed)+Math.abs(torque)<.13){torque=0;speed=0}
 else queue()
 if(!grip&&handAngle!==0){
  const goal=Math.round(handAngle/360)*360
  for(let k=0;k<4;k++){
   inertia+=((goal-handAngle)*126-19*inertia)*step/4
   handAngle+=inertia*step/4
  }
  if(Math.abs(handAngle-goal)+Math.abs(inertia)<.18||reduce){handAngle=0;inertia=0}
  else queue()
 }
 const kick=torque*moving
 const thrust=reduce?0:Math.sin(t*2*Math.PI)*moving
 const dir=i%2?1:-1
 const x=mix(a.x,b.x,t)+kick*dir*(small?.4:1.75)+thrust*dir*(small?12:innerWidth*.038)+(small?expansion*4:0)+(small?moving*innerWidth*.38*(i%2===0?1:-1):0)
 const y=small?mix(a.y,b.y,ease(clamp((phase-.12)/.76)))-scrollPos:mix(a.y-a.at,b.y-b.at,t)-Math.max(0,out)+moving*innerHeight*.008+thrust*innerHeight*.048
 const base=mix(a.h,b.h,t)/736
 const scale=mix(base,Math.min(base*.92,(small?innerWidth*.93:flowWidth)/1040),expansion)*(1-moving*(small?.56:.16)+Math.sin(t*2*Math.PI)*.042)
 const focus=[1,0,0,1,0,0,0]
 const drift=reduce?0:mix(focus[i],focus[i+1],t)
 px+=(dx-px)*(1-Math.exp(-dt/130));py+=(dy-py)*(1-Math.exp(-dt/130))
 if(Math.abs(dx-px)+Math.abs(dy-py)>.006&&drift>.01)queue()
 const yaw=(kick*1.6+(i===0?handAngle*(1-t):0)+mix(angles[i],angles[i+1],t)+flip*(i===2?t:i===3?1-t:0)-drag*28+drift*px*14)*rad
 const roll=(mix(tilts[i],tilts[i+1],t)+dir*thrust*14+kick*dir*.85)*rad
 const tilt=(mix(pitch[i],pitch[i+1],t)+moving*14+thrust*12+drift*py*10)*rad
 stars.style.transform='translate3d('+px*18+'px,'+py*12+'px,0)'
 if(small)phone.style.setProperty('--energy',.53+moving*.46)
 trail.style.opacity=moving*.85
 trail.style.transform='translateX('+((a.x-b.x)*moving*.24)+'px) rotate(-12deg) scaleX('+(1+moving*.35)+')'
 phone.style.visibility=y+scale*440<0?'hidden':'visible'
 phone.style.opacity=String(1-clamp(out/(innerHeight*.82)))
 phone.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+scale+')'
 plane.style.transform='rotateZ('+roll+'rad) rotateY('+yaw+'rad) rotateX('+(-tilt)+'rad)'
 const shown=split>.015
 if(shown)plane.style.setProperty('--reveal',clamp((expansion-.45)/.45))
 const planeDepth=[20,31,3]
 layers.forEach((el,k)=>{
  const [u,v,w,ry,rz]=parts[k]
  el.style.transform='translate3d('+u+'px,'+v+'px,'+(w-(1-k)*12)+'px) rotateZ('+rz+'rad) rotateY('+ry+'rad) translateZ('+planeDepth[k]+'px)'
  if(k)el.hidden=!shown
 })
 pilot.hidden=j!==5
 pilot.style.opacity=clamp(1-Math.abs(i+t-5)*3)
 if(dirty||render.split!==split||yaw!==render.y||roll!==render.r||tilt!==render.x){
  model?.draw(yaw,roll,tilt,parts);render.split=split;render.y=yaw;render.r=roll;render.x=tilt;dirty=false
 }
 const next=j===0?'lock':shown?'flow':j===5?'chat':j===6?'price':'store'
 if(screen!==next){
  screen=next;$('#telegram').hidden=!shown;$('#order-screen').hidden=j!==6;lock.hidden=screen!=='lock';chat.hidden=screen!=='chat';store.hidden=screen!=='store';store.inert=store.hidden;if(!store.hidden)store.classList.remove('priming');$('#sensor').hidden=screen!=='lock'
 }
 if(next==='store'){
  const parked=roll===0&&tilt===0&&Math.cos(yaw)>.999999&&Math.abs(scale*332-nativeW)<1.5
  const w=nativeW,h=nativeH
  if(parked){
   store.style.left=Math.round(x-w/2)+'px';store.style.top=Math.round(y-h/2)+'px'
   store.style.transform='none'
  }else{
   store.style.left='0px';store.style.top='0px'
   store.style.transform='translate3d('+(x-w/2)+'px,'+(y-h/2)+'px,0) scale('+scale+') perspective(1620px) '+plane.style.transform+' translateZ(20px) scale('+(328/w)+','+(706/h)+')'
  }
  store.style.visibility=Math.cos(yaw)>0?'visible':'hidden'
 }
 if(small || time-lastPulse>=15 || timeRatio<=0 || timeRatio>=1 || reduce){
  impulse(x,y,scale,t,dir,small,reduce,timeRatio)
  lastPulse=time
 }
 pendingFrame=Boolean(frame)
 $('#face').inert=!grip&&Math.cos(yaw)<0
 $('#backplate').inert=Math.cos(yaw)>=0
 progress.style.opacity=clamp(1-out/120)
 progress.style.setProperty('--p',((i+t+1)/7*100)+'%')
 if(progress.firstChild.textContent!=='0'+(j+1))progress.firstChild.textContent='0'+(j+1)
 for(let n=0;n<chapters.length;n++){
  const w=words[n]
  const distance=Math.abs(i+t-n)
  w.style.opacity=reduce||out>innerHeight?'1':String(1-.65*ease(clamp((distance-.14)/.42)))
 }
}
function travel(i){
 const to=mobile.matches?Math.max(0,coords[i].y-innerHeight*.51):coords[i].at
 if(reduced.matches||Math.abs(scrollY-to)>innerHeight*1.6){
  scrollTo({top:to,behavior:reduced.matches?'instant':'smooth'});return
 }
 spin={time:performance.now(),from:scrollY,to,ms:1160}
 queue()
}
$('#assemble').onclick=e=>{
 collapsed=!collapsed;$('.flow-links').hidden=collapsed
 e.currentTarget.textContent=collapsed?'Разделить телефон':'Собрать телефон'
 queue()
}
$('#telegram').onclick=()=>travel(1)
$('#request').onclick=()=>{document.querySelector('[data-step="4"]').click();travel(6)}
$('#manager').onclick=()=>travel(5)
pilot.onclick=()=>$('#ultra-chat-input').focus({preventScroll:true})
function rotate(){flipTarget=flipTarget?0:180;queue()}
$('#backplate').onclick=()=>{if(screen==='store'&&Math.abs(scrollPos-coords[3].at)<innerHeight*.3)rotate();else travel(Math.min(6,coords.findIndex(c=>c.at>scrollPos) < 0 ? 6 : coords.findIndex(c=>c.at>scrollPos)))}
$('[data-action=flip]').onclick=rotate
$('[data-action=chat]').onclick=()=>{travel(5);$('#ultra-chat-input').focus({preventScroll:true})}
$('[data-action=catalog]').onclick=()=>{
 const btn=[...store.contentDocument.querySelectorAll('nav button')].find(e=>e.innerText.includes('Каталог'))
 btn?.click();travel(2)
}
all('.finishes button').forEach(button=>button.onclick=()=>{
 all('.finishes button').forEach(b=>b.setAttribute('aria-pressed',String(b===button)))
 $('.finishes span').textContent=button.ariaLabel
 flipTarget=0;model?.color(button.style.getPropertyValue('--metal'));invalidate()
})
let startX=null
const unlock=$('#unlock'),knob=$('#unlock b')
function setDrag(v){drag=v;knob.style.transform='translateX('+v*214+'px)';$('#unlock span').style.opacity=1-v;queue()}
unlock.onpointerdown=e=>{startX=e.clientX;unlock.setPointerCapture(e.pointerId)}
unlock.onpointermove=e=>{if(startX!==null)setDrag(clamp((e.clientX-startX)/(coords[0].h*.22)))}
unlock.onpointerup=e=>{if(drag>.3||Math.abs(e.clientX-startX)<8)travel(1);startX=null;setDrag(0)}
unlock.onpointercancel=()=>{startX=null;setDrag(0)}
lock.onpointerdown=e=>{
 if(e.target.closest('#unlock')||reduced.matches||e.button!==0)return
 ignoreClick=false;grip={x:e.clientX,angle:handAngle,last:performance.now(),at:e.clientX}
 lock.setPointerCapture(e.pointerId)
}
lock.onpointermove=e=>{
 if(!grip)return
 const now=performance.now(),unit=350/Math.max(145,coords[0].h*.47)
 inertia=Math.max(-950,Math.min(950,unit*(e.clientX-grip.at)*1000/Math.max(8,now-grip.last)))
 handAngle=grip.angle+(e.clientX-grip.x)*unit
 if(Math.abs(e.clientX-grip.x)>6)ignoreClick=true
 grip.at=e.clientX;grip.last=now;queue()
}
function releaseGrip(e){
 if(!grip)return
 if(performance.now()-grip.last>90||e.type==='pointercancel')inertia=0
 if(ignoreClick&&Math.abs(inertia)>410&&Math.abs(handAngle)<170)inertia*=.65
 grip=null;queue()
}
lock.onpointerup=lock.onpointercancel=releaseGrip
lock.onclick=e=>{if(!ignoreClick&&(!e.detail||!unlock.contains(e.target)))travel(1);ignoreClick=false}
all('a[href="#electro"],a[href="#catalog"],a[href="#design"],a[href="#ai-live"]').forEach(a=>a.addEventListener('click',e=>{
 if(e.ctrlKey||e.metaKey)return
 e.preventDefault();travel(chapters.findIndex(c=>'#'+c.id===a.hash))
}))
addEventListener('scroll',queue,{passive:true})
for(const event of ['touchstart','wheel','keydown'])addEventListener(event,()=>spin=null,{passive:true})
addEventListener('resize',measure)
const sizing=new ResizeObserver(measure)
for(const el of [$('#journey'),...docks,...chapters])sizing.observe(el)
measure()
// Recalculate the phone's position with the final font metrics before revealing the page.
document.fonts.ready.then(() => {
 measure()
 requestAnimationFrame(() => window.dispatchEvent(new Event('galk-rendered')))
})
if(!reduced.matches){
 const ob=new IntersectionObserver(entries=>entries.forEach(e=>{
  if(e.isIntersecting){
   e.target.animate([{opacity:0,translate:'0 32px'},{opacity:1,translate:'0 0'}],{duration:720,easing:'cubic-bezier(.16,.76,.32,1)'})
   ob.unobserve(e.target)
  }
 }))
 all('.sec .sec-head,.price-group,.v8-case,.st,.faq details,.f21-card,.d21-card,.ct-l,.cn,.seo-service-link').forEach(el=>ob.observe(el))
}


all('[data-open-part]').forEach(button=>button.onclick=()=>document.getElementById(button.dataset.openPart).click())
