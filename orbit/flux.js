const TAU=Math.PI*2,{sin,cos,abs,min,max}=Math
const calm=matchMedia('(prefers-reduced-motion: reduce)')
const link=document.querySelector('#pulse'),g=link.getContext('2d')
let density=1,clear=true
function size(){
 density=innerWidth<=760 ? min(devicePixelRatio,1.65) : min(devicePixelRatio,1600/innerWidth,1000/innerHeight)
 link.width=Math.ceil(innerWidth*density);link.height=Math.ceil(innerHeight*density)
 g.setTransform(density,0,0,density,0,0)
}
size()
addEventListener('resize',size)
function point(ctx,x,y,r,alpha,blue=false){
 const tint=blue?'113,203,255':'174,141,255'
 ctx.globalAlpha=alpha
 const glow=ctx.createRadialGradient(x,y,0,x,y,6*r)
 glow.addColorStop(0,'rgba('+tint+',.92)');glow.addColorStop(1,'rgba('+tint+',0)')
 ctx.fillStyle=glow;ctx.fillRect(x-6*r,y-6*r,12*r,12*r)
 ctx.fillStyle='#efeaff';ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill()
}
export function impulse(x,y,scale,t,dir,small,reduce,phase){
 if(!clear)g.clearRect(0,0,innerWidth,innerHeight)
 clear=true
 if(reduce||phase<=0||phase>=1||scale<.05)return
 clear=false
 const fade=sin(Math.PI*phase)**.65
 const width=min(innerWidth,1000)*(small?.58:.42)
 const h=scale*330
 g.save();g.globalCompositeOperation='source-over'
 for(let side of [-1,1]){
  const sign=dir*side, offset=sign*scale*123
  const head=side===1?phase:1-phase
  const points=[]
  for(let col=0;col<5;col++){
   let row=[]
   for(let j=0;j<4;j++){
    const q=col/4,skew=(j-1.5)/1.5
    const px=x+offset+sign*width*(q*.95+.06*sin(j*14+col*1.6+t))
    const py=y+h*(skew*(.75+q*.5)+.28*sin(col*1.7+j*3+t*4)+side*.3*cos(t*5+col))
    const intensity=(.18+.82*Math.exp(-((q-head)**2)*13))*fade
    row.push([px,py,intensity])
    const edge=(a,b,power)=>{
     if(!a||!b)return
     g.globalAlpha=power*intensity
     g.strokeStyle=side>0?'#9d87ff':'#8cc6ff';g.lineWidth=.9
     g.beginPath();g.moveTo(...a.slice(0,2));g.lineTo(...b.slice(0,2));g.stroke()
    }
    const last=points[col-1],now=row[j]
    edge(row[j-1],now,.33)
    if(last){edge(last[j],now,.57);edge(last[j+(col%2?-1:1)],now,.34)}
   }
   points.push(row)
  }
  for(const row of points)for(const [u,v,a] of row)point(g,u,v,(small?1.2:1.75)+1.55*a,a,side<0)
 }
 g.restore()
}
// Curves are drawn in 3D with a moving camera. Successive sections share one palette.
const curves=[
 (u,v)=>{const a=1+.39*cos(3*u+v);return [a*cos(2*u),a*sin(2*u),.58*sin(3*u+v)]},
 (u,v)=>{const r=1.13+.34*cos(v);return [r*cos(u),.54*sin(3*u)+.36*sin(v),r*sin(u)]},
 (u,v)=>[1.2*cos(u)*cos(v),1.2*sin(v),1.2*sin(u)*cos(v)],
 (u,v)=>[1.55*cos(u),.77*sin(2*u)+.22*cos(v),.66*sin(u)+.22*sin(v)],
 (u,v)=>[(1+.31*cos(v))*cos(u),(.95+.31*cos(v))*sin(u),.67*sin(4*u)+.32*sin(v)],
 (u,v)=>[1.46*cos(u),1.46*sin(u)*cos(v),.52*sin(v)*sin(u)]
]
const stages=new Map(),active=new Set()
let loop=0,previous=0
function draw(item,now){
 const {ctx,canvas,index,kind}=item
 const w=canvas.width,h=canvas.height
 const rect=canvas.getBoundingClientRect()
 const p=1-(rect.top+rect.height/2)/innerHeight
 const enter=calm.matches?1:min(1,max(0,p*4+.12))
 const r=h*.267*(.65+.35*enter)
 const rotation=calm.matches?.3:p*2.7+now*.00032+item.turn
 const tilt=.54+.29*sin(rotation*.78)
 const axis=kind===2?.32:-.31
 const C=cos(rotation),S=sin(rotation),ct=cos(tilt),st=sin(tilt),a=cos(axis),b=sin(axis)
 function project(x,y,z){
  const u=x*C+z*S,q=z*C-x*S,v=y*ct-q*st,d=y*st+q*ct
  const k=r*5/(5-d)
  return [w*.5+(u*a-v*b)*k,h*.5+(v*a+u*b)*k,d]
 }
 ctx.clearRect(0,0,w,h)
 const glow=ctx.createRadialGradient(w/2,h/2,0,w/2,h/2,h*.49)
 glow.addColorStop(0,'#7457ef52');glow.addColorStop(1,'#6748dd00')
 ctx.globalAlpha=enter
 ctx.fillStyle=glow;ctx.fillRect(0,0,w,h)
 ctx.globalCompositeOperation='lighter'
 const rows=kind===2?18:28,n=108
 const points=[]
 if(!item.geometry){
  item.geometry=Array.from({length:rows},(_,j)=>Array.from({length:n+1},(_,i)=>
   curves[kind](TAU*i/n,kind===2?Math.PI*((j+.5)/rows-.5):TAU*j/rows)))
 }
 for(let j=0;j<rows;j++){
  const line=[]
  for(let i=0;i<=n;i++){
   line.push(project(...item.geometry[j][i]))
  }
  points.push(line)
 }
 for(let j=0;j<rows;j++){
  const line=points[j]
  for(let seg=0;seg<12;seg++){
   const i=9*seg
   ctx.globalAlpha=enter*(.12+.55*min(1,max(0,.5+line[i+4][2]*.34)))*(j%6===0?1:.52)
   ctx.strokeStyle=j%6===0?'#c3d6ff':(j<rows/2?'#aa7bff':'#6856ed')
   ctx.lineWidth=h*(j%6===0?.004:.0021)
   ctx.beginPath();ctx.moveTo(line[i][0],line[i][1])
   for(let k=i+1;k<=i+9;k++)ctx.lineTo(line[k][0],line[k][1])
   ctx.stroke()
  }
 }
 for(let i=0;i<n;i+=kind===2?4:6){
  ctx.globalAlpha=enter*.23;ctx.lineWidth=h*.002;ctx.strokeStyle='#bd91ff'
  ctx.beginPath()
  for(let j=0;j<rows;j++)ctx.lineTo(points[j][i][0],points[j][i][1])
  if(kind!==2)ctx.closePath()
  ctx.stroke()
 }
 for(let k=0;k<8;k++){
  const i=Math.floor((k*13+now*.014)%n)
  const [x,y,z]=points[(k*7+index)%rows][i]
  point(ctx,x,y,h*.008,enter*(.59+z*.21),k%2===0)
 }
 ctx.globalAlpha=1
 ctx.globalCompositeOperation='source-over'
}
function tick(time){
 loop=0
 if(document.hidden)return
 if(time-previous>=15||calm.matches){
  const delta=min(50,time-previous)
  previous=time
  for(const el of active){
   const item=stages.get(el)
   item.turn+=(item.goal-item.turn)*(1-Math.exp(-delta/255))
   draw(item,calm.matches?0:time)
  }
 }
 if(active.size&&!calm.matches)loop=requestAnimationFrame(tick)
}
function wake(){if(!loop)loop=requestAnimationFrame(tick)}
const observe=new IntersectionObserver(entries=>{
 for(const en of entries)if(en.isIntersecting)active.add(en.target);else active.delete(en.target)
 wake()
},{rootMargin:'60px'})
for(const [index,id] of ['try','features','tariffs','cases','process','faq','seo-services'].entries()){
 const head=document.querySelector('#'+id+' .sec-head')
 if(!head)continue
 const canvas=document.createElement('canvas')
 canvas.width=615;canvas.height=360;canvas.setAttribute('aria-hidden','true')
 canvas.className='flux-sculpture'
 head.classList.add('flux-heading')
 head.append(canvas)
 const item={canvas,index,kind:index%curves.length,turn:0,goal:0,ctx:canvas.getContext('2d')}
 stages.set(canvas,item)
 observe.observe(canvas)
 canvas.addEventListener('pointerenter',()=>{if(!calm.matches)item.goal+=Math.PI*.56})
 canvas.addEventListener('click',()=>{if(!calm.matches)item.goal+=TAU})
}
document.addEventListener('visibilitychange',wake)
calm.addEventListener('change',wake)
for(const el of document.querySelectorAll('main>.sec')){
 const line=document.createElement('div')
 line.className='signal-path'
 line.setAttribute('aria-hidden','true')
 line.innerHTML='<i></i><b></b><i></i>'
 el.prepend(line)
}

