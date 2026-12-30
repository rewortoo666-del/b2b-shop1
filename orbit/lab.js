(() => {
 const demo = document.querySelector('#m-demo')
 const body = demo.querySelector('.modal-b')
 const panel = demo.querySelector('.modal-p')
 const tabs = [...document.querySelectorAll('#try .lab-switch button')]
 const stories = [...document.querySelectorAll('.lab-story')]
 const stages = [...demo.querySelectorAll('.lab-switch button')]
 function select(buttons, active) {
   for (const button of buttons) button.setAttribute('aria-pressed',String(button===active))
 }
 tabs.forEach((button,index) => button.addEventListener('click', () => {
   select(tabs,button)
   stories.forEach((story,i)=>story.hidden=i!==index)
 }))
 for (const stage of stages) stage.addEventListener('click', () => {
   select(stages,stage)
   demo.dataset.view=stage.id.slice(4)
   panel.scrollTop=body.scrollTop=0
 })
 demo.querySelector('.pane').append(document.getElementById('sweep'))
 const change = document.createElement('button')
 change.className='lab-start'
 change.textContent='К товарам →'
 change.onclick=()=>stages[0].click()
 demo.querySelector('.pane').append(change)
 const reset = document.createElement('button')
 reset.className='lab-back'
 reset.textContent='Очистить корзину'
 reset.onclick=()=>document.getElementById('demoClearCart').click()
 demo.querySelector('.cart-bar').after(reset)
 const cart = document.getElementById('sendOrder')
 const sync = () => reset.hidden=cart.disabled
 new MutationObserver(sync).observe(cart,{attributes:true,attributeFilter:['disabled']})
 sync()
 const form=document.getElementById('aiForm')
 const composer=document.getElementById('aiIn')
 const reply=document.getElementById('aiFeed')
 const examples=document.getElementById('aiEx')
 function shorten() {
   examples.hidden=true
   reply.scrollTop=reply.scrollHeight
 }
 examples.addEventListener('click',event=>{if(event.target.closest('button'))shorten()})
 form.addEventListener('submit',()=>{if(reply.querySelector('.u'))shorten()})
 document.getElementById('aiReset').addEventListener('click',()=>examples.hidden=false)
 const assistant=document.getElementById('m-ai')
 const fit=()=>{
   if(!assistant.classList.contains('on'))return
   assistant.style.setProperty('--available', (window.visualViewport?.height || innerHeight)+'px')
   if(document.activeElement===composer) reply.scrollTop=reply.scrollHeight
 }
 window.visualViewport?.addEventListener('resize',fit)
 new MutationObserver(fit).observe(assistant,{attributes:true,attributeFilter:['class']})
})()
;(() => {
 const groups=[...document.querySelectorAll('#tariffs .price-group')]
 const nav=document.createElement('nav')
 nav.className='lab-switch'
 nav.setAttribute('aria-label','Перейти к тарифам')
 const labels=['Mini App','Сайты','Модули']
 groups.forEach((group,index)=>{
   const button=document.createElement('button')
   button.textContent=labels[index]
   button.onclick=()=>group.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
   nav.append(button)
 })
 groups[0]?.before(nav)
})()
;(() => {
 const wrap=document.querySelector('.lab-wrap')
 const tabs=[...wrap.querySelectorAll('.lab-switch button')]
 let start
 wrap.addEventListener('touchstart',event=>{
   start=event.touches.length===1 ? event.touches[0] : null
 },{passive:true})
 wrap.addEventListener('touchend',event=>{
   if(!start)return
   const end=event.changedTouches[0]
   const dx=end.clientX-start.clientX
   const dy=end.clientY-start.clientY
   start=null
   if(Math.abs(dx)<55 || Math.abs(dx)<Math.abs(dy)*1.6)return
   const active=tabs.findIndex(button=>button.getAttribute('aria-pressed')==='true')
   tabs[active+Math.sign(-dx)]?.click()
 },{passive:true})
})()
;(() => {
 const frame=document.getElementById('store')
 const open=document.querySelector('#electro a[href="orbit/electro.html"]')
 const close=document.createElement('button')
 close.id='store-return'
 close.hidden=true
 close.textContent='← Вернуться на сайт'
 document.body.append(close)
 const root=document.documentElement
 function exit(){
   if(close.hidden)return
   root.classList.remove('electro-full')
   close.hidden=true
   open.focus({preventScroll:true})
   window.dispatchEvent(new Event('resize'))
 }
 function escape(event){
   if(event.key==='Escape' && !event.defaultPrevented)exit()
 }
 function bindFrame(){
   frame.contentDocument?.addEventListener('keydown',escape)
 }
 bindFrame()
 frame.addEventListener('load',bindFrame)
 document.addEventListener('keydown',escape)
 close.onclick=exit
 open.addEventListener('click',event=>{
   if(event.ctrlKey||event.metaKey||event.shiftKey)return
   event.preventDefault()
   frame.inert=false
   close.hidden=false
   root.classList.add('electro-full')
   close.focus({preventScroll:true})
 })
})()
