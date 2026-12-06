(()=>{'use strict';
 const root=document.documentElement;
 const fine=matchMedia('(hover:hover) and (pointer:fine)'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const selectors=[
 '#hero .hq-item','#try .d21-card','#story .s19-step','#ai-live .ultra-ai-points>div',
 '#features .f21-card','#tariffs .price-card','#tariffs .subscription-card',
 '#cases .v8-case','#cases-list .case','#about .cn','#about .tm','#about .prin>div',
 '#process .st','#reviews .v9-e-card','#reviews .v8-proof','#seo-services .seo-service-link',
 '#final .steps>span','.v8-trust-strip>div'
 ].join(',');
 const cards=[...document.querySelectorAll(selectors)];
 const staticCards=cards.filter(el=>getComputedStyle(el).position==='static');
 for(const el of cards)el.classList.add('gm-lift');
 for(const el of staticCards)el.classList.add('gm-position');
 let active=null,hit=null;
 const timers=new WeakMap();
 function permitted(){return fine.matches&&!reduce.matches&&!document.hidden&&!root.classList.contains('galk-dialog-active')&&!root.classList.contains('lock')}
 function promote(el){clearTimeout(timers.get(el));el.classList.add('gm-moving');timers.set(el,setTimeout(()=>el.classList.remove('gm-moving'),360))}
 function release(){if(!active)return;const el=active;active=null;hit=null;promote(el);el.classList.remove('gm-over')}
 function sync(){const value=permitted()?'on':'off';if(root.dataset.cardMotion!==value)root.dataset.cardMotion=value;if(value==='off')release()}
 function enter(el){
  if(el===active)return;
  release();
  const r=el.getBoundingClientRect(),style=getComputedStyle(el);
  const offset=parseFloat(style.translate.split(/\s+/)[1])||0;
  // The untransformed footprint remains active even when the lower edge lifts away.
  const lift=parseFloat(style.getPropertyValue('--gm-rise'))||9;
  active=el;hit={left:r.left,right:r.right,top:r.top-offset-lift,bottom:r.bottom-offset};
  promote(el);el.classList.add('gm-over');
 }
 function move(e){
  if(e.pointerType!=='mouse'||!permitted())return;
  if(active&&hit&&e.clientX>=hit.left&&e.clientX<=hit.right&&e.clientY>=hit.top&&e.clientY<=hit.bottom)return;
  const next=e.target instanceof Element?e.target.closest('.gm-lift'):null;
  if(next)enter(next);else release();
 }
 document.addEventListener('pointermove',move,{passive:true});
 document.addEventListener('pointerout',e=>{if(!e.relatedTarget)release()},{passive:true});
 addEventListener('scroll',release,{passive:true,capture:true});
 addEventListener('resize',release,{passive:true});
 addEventListener('blur',release);
 document.addEventListener('visibilitychange',sync);
 fine.addEventListener('change',sync);reduce.addEventListener('change',sync);
 new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['class']});
 sync();
})();
