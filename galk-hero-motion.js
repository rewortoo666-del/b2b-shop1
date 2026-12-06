(()=>{'use strict';
const root=document.documentElement,hero=document.getElementById('hero'),panel=document.getElementById('pw'),settings=document.getElementById('galk-fx');
if(!hero||!panel)return;
const reduce=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(hover: hover) and (pointer:fine)');
let frame=0,point=null,bounds=null;
function reset(){if(frame)cancelAnimationFrame(frame);frame=0;point=null;bounds=null;panel.style.removeProperty('--mx');panel.style.removeProperty('--my')}
function sync(){const pref=settings?.value||'auto';const mode=reduce.matches||pref==='lite'?'off':root.dataset.fx==='full'&&fine.matches&&innerWidth>850?'full':'soft';if(root.dataset.heroMotion!==mode){root.dataset.heroMotion=mode;if(mode!=='full')reset()}}
function canTilt(){return root.dataset.heroMotion==='full'&&!document.hidden&&!hero.classList.contains('fx-off')&&!root.classList.contains('galk-dialog-active')&&!root.classList.contains('lock')}
hero.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&canTilt())bounds=hero.getBoundingClientRect()},{passive:true});
hero.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||!canTilt())return;point={x:e.clientX,y:e.clientY};if(frame)return;frame=requestAnimationFrame(()=>{frame=0;if(!point||!canTilt())return;const r=bounds||(bounds=hero.getBoundingClientRect());const clamp=n=>Math.max(-1,Math.min(1,n));panel.style.setProperty('--mx',clamp((point.x-r.left)/r.width*2-1).toFixed(3));panel.style.setProperty('--my',clamp((point.y-r.top)/r.height*2-1).toFixed(3))})},{passive:true});
hero.addEventListener('pointerleave',reset,{passive:true});
addEventListener('scroll',()=>{bounds=null},{passive:true});addEventListener('resize',()=>{reset();sync()},{passive:true});
settings?.addEventListener('change',sync);reduce.addEventListener('change',sync);fine.addEventListener('change',sync);
new MutationObserver(()=>{sync();if(!canTilt())reset()}).observe(root,{attributes:true,attributeFilter:['data-fx','class']});
document.addEventListener('visibilitychange',()=>{if(document.hidden)reset()});sync();
})();