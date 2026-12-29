/* GALK B2B — analytics, no form values or messages in goal parameters. */
(()=>{
  'use strict';
  if(!['galk-b2b.ru','www.galk-b2b.ru'].includes(location.hostname))return;
  const id=114791365;
  if(!window.ym){
    window.ym=function(){(window.ym.a=window.ym.a||[]).push(arguments)};
    window.ym.l=Date.now();
    const tag=document.createElement('script');
    tag.async=true;tag.src='https://mc.yandex.ru/metrika/tag.js?id='+id;
    document.head.append(tag);
    // Do not automatically report outgoing links containing pre-filled personal data.
    window.ym(id,'init',{ssr:true,webvisor:false,clickmap:true,accurateTrackBounce:true,trackLinks:false});
  }
  const allowed=new Set(['contact_click','telegram_click','demo_catalog_open','demo_ai_open','demo_calc_open','tariff_select','portfolio_open','lead_prepared','lead_accepted']);
  window.galkGoal=(name)=>{if(allowed.has(name)&&typeof window.ym==='function')window.ym(id,'reachGoal',name);};
  const events={'m-demo':'demo_catalog_open','m-ai':'demo_ai_open','m-calc':'demo_calc_open'};
  document.addEventListener('click',e=>{
    const el=e.target instanceof Element?e.target.closest('a,button,[data-open],[data-t],[data-app-open]'):null;
    if(!el)return;
    if(el.hash==='#electro'||el.id==='unlock'||el.id==='telegram'||el.dataset.action==='catalog')window.galkGoal('demo_catalog_open')
    if(el.hash==='#ai-live'||el.dataset.action==='chat'||el.id==='manager')window.galkGoal('demo_ai_open')
    if(events[el.dataset.open])window.galkGoal(events[el.dataset.open]);
    if(el.hasAttribute('data-t'))window.galkGoal('tariff_select');
    if(el.hasAttribute('data-app-open'))window.galkGoal('portfolio_open');
    if(el.id==='cfgSend')window.galkGoal('contact_click');
    if(el.tagName==='A'){
      let url;try{url=new URL(el.href,location.href)}catch{return;}
      if(url.origin===location.origin&&url.hash==='#contact')window.galkGoal('contact_click');
      if(['t.me','telegram.me'].includes(url.hostname)){
        if(/^\/galk_b2b\/?$/i.test(url.pathname)||el.id==='v11-manual-lead')window.galkGoal('telegram_click');
        else if(!el.hasAttribute('data-app-open'))window.galkGoal('portfolio_open');
      }
      if(url.origin!==location.origin&&url.hostname.endsWith('.github.io')&&!el.hasAttribute('data-app-open'))window.galkGoal('portfolio_open');
    }
  },true);
})();
