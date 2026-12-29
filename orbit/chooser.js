(() => {
  function mount() {
    const tariffs = document.getElementById('tariffs')
    if (!tariffs || document.getElementById('solution-picker')) return
    const plans = [
      ['Продавать в Telegram', 'Базовый', 'Telegram Mini App', 'Покупатель открывает каталог в Telegram и собирает корзину. Менеджер получает заказ с товарами и количеством.', 'M3 11 21 4l-4 16-6-5-3 3v-5l9-6-7 7'],
      ['Разделить опт и розницу', 'Опт & Ритейл', 'Telegram Mini App', 'Настройте цены для розницы, опта и партий от пяти штук. При смене режима витрина пересчитает стоимость.', 'M3 5h10l8 8-8 8-10-10z M8 9h.01'],
      ['Обновлять цены из канала', 'B2B Комбайн', 'Telegram Mini App', 'Публикуйте поступления в канале. Админка разберёт посты, а вы сможете отправить новинки клиентам из базы.', 'M4 10a8 8 0 0 1 14-4l2 3m0-5v5h-5M20 14a8 8 0 0 1-14 4l-2-3m0 5v-5h5'],
      ['Запустить сайт с каталогом', 'Лендинг / Витрина', 'Сайт под ключ', 'Клиенты откроют каталог в браузере с телефона или компьютера. Заявки поступят в Telegram.', 'M3 4h18v16H3z M3 9h18M7 6.5h.01M10 6.5h.01'],
      ['Дать партнёрам кабинет', 'Полноценный B2B-сайт', 'Сайт под ключ', 'Партнёры получат личный кабинет, оптовые прайсы и фильтры для поиска товаров. Сайт можно связать с CRM.', 'M3 21V7l9-4 9 4v14H3Zm6 0v-7h6v7M8 9h.01M12 9h.01M16 9h.01'],
      ['Разбирать заказы с ИИ', 'ИИ-помощник менеджера', 'Дополнительный модуль', 'ИИ распознаёт текстовые и голосовые заказы, считает сумму и формирует накладную.', 'M12 3v4M5 7h14v13H5zM2 12v4M22 12v4M9 12v1M15 12v1M10 16h4']
    ]
    const buttons = Array.from(tariffs.querySelectorAll('button[data-t]'))
    const offers = plans.map(([,name]) => buttons.find(b => b.dataset.t.includes(name)))
    if (offers.some(b => !b)) return
    const host = document.createElement('div')
    host.id = 'solution-picker'
    const root = host.attachShadow({mode:'open'})
    root.innerHTML = `<style>
      :host{display:block;position:relative;font:400 16px/1.45 Onest,Arial,sans-serif;color:#f9f8ff;background:#0a0a13bd;border-top:1px solid #ffffff17}
      *{box-sizing:border-box}
      section{display:grid;grid-template-columns:1.28fr 1fr;gap:clamp(28px,5vw,86px);align-items:center;width:min(88%,1460px);margin:auto;padding:clamp(60px,7vw,100px) 0}
      small{display:block;color:#b9aaff;text-transform:uppercase;letter-spacing:.16em;font-size:11px;font-weight:650}
      h2,h3{font-family:Unbounded,Onest,sans-serif;letter-spacing:-.05em;line-height:1.17;margin:16px 0 26px;font-weight:600}
      h2{font-size:clamp(26px,3vw,49px)}
      h3{font-size:clamp(20px,2vw,32px);margin:14px 0}
      fieldset{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;padding:0;border:0;margin:0;min-width:0}
      label{position:relative;cursor:pointer;display:flex}
      input{position:absolute;inset:0;opacity:0;width:100%;height:100%;cursor:pointer;margin:0}
      label span{width:100%;display:flex;align-items:center;gap:10px;min-height:70px;padding:13px;border:1px solid #d5ccff29;border-radius:17px;background:#151522;color:#d9d9ea;font-size:clamp(14px,1.12vw,18px);font-weight:550;transition:background .22s,border-color .22s}
      svg{flex:none;color:#b9a8ff}
      input:checked+span{background:#33295c;border-color:#bbabff;color:white}
      input:hover+span{border-color:#a694df}
      input:focus-visible+span,a:focus-visible,button:focus-visible{outline:2px solid #e8e2ff;outline-offset:3px}
      article{position:relative;isolation:isolate;overflow:hidden;padding:clamp(26px,3vw,45px);background:radial-gradient(ellipse at 98% 0%,#48387877,transparent 58%),linear-gradient(125deg,#191926,#11111d);border-radius:26px;border:1px solid #d2c4ff47}
      article:before{content:'';position:absolute;right:-115px;top:-163px;border:1px solid #dfcdff40;width:235px;height:235px;border-radius:50%;box-shadow:0 0 0 12px #bc9cff0b,0 0 0 29px #bc9cff0b,0 0 0 51px #bc9cff09;z-index:-1}
      p{margin:0;color:#c5c6db;max-width:39em}
      strong{font:600 clamp(26px,2.4vw,36px)/1.2 Unbounded,sans-serif;display:block;margin:20px 0 7px;letter-spacing:-.05em}
      .fee{font-size:14px;color:#c1bdd3}
      nav{display:flex;align-items:center;gap:17px;flex-wrap:wrap;margin-top:24px}
      button,a{font:600 15px Onest,sans-serif;cursor:pointer}
      button{color:#151126;background:#e2dcff;border:0;border-radius:32px;padding:14px 21px}
      button:hover{background:#fff}
      a{color:#e4ddff;text-decoration:none}
      a:hover{text-decoration:underline}
      @media(max-width:980px){section{grid-template-columns:1fr;gap:25px}label span{min-height:56px}}
      @media(max-width:560px){section{width:91%;padding:48px 0}article{padding:21px 18px}label span{padding:10px;display:grid;gap:6px;align-content:start;font-size:14px;line-height:1.3;border-radius:14px}fieldset{gap:7px}nav{gap:14px}button,a{font-size:14px}button{padding:13px 15px}p{font-size:15px}}
    </style>
    <section aria-labelledby="question">
      <div><small>Подбор решения</small><h2 id="question">Какая у вас задача?</h2>
      <fieldset aria-labelledby="question">${plans.map(([task,,,,path],i) =>
        `<label><input type="radio" name="task" value="${i}" ${i===0?'checked':''}><span><svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>${task}</span></label>`
      ).join('')}</fieldset></div>
      <article><div aria-live="polite" aria-atomic="true"><small></small><h3></h3><p></p><strong></strong><div class="fee"></div></div>
      <nav><button type="button">Обсудить проект ↗</button><a href="#tariffs">Все тарифы ↓</a></nav></article>
    </section>`
    const find = sel => root.querySelector(sel)
    const update = index => {
      const [, title, group, desc] = plans[index]
      const price = offers[index].dataset.t.match(/\(([\d\s]+₽)\)/)?.[1]
      find('article small').textContent = group
      find('h3').textContent = title
      find('p').textContent = desc
      find('strong').textContent = price || offers[index].closest('.price-card').querySelector('.price-amount').textContent
      find('.fee').textContent = index<3?'Разовая разработка. Сервер и поддержка — 3 500 ₽ в месяц.':index===5?'Разовая оплата. Нужен совместимый проект.':'Разовая стоимость разработки.'
      find('button').onclick = () => offers[index].click()
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) find('[aria-live]').animate([{opacity:.55,transform:'translateY(6px)'},{opacity:1,transform:'translateY(0)'}], {duration:230})
    }
    find('fieldset').addEventListener('change',e=>update(Number(e.target.value)))
    tariffs.before(host)
    update(0)
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true})
  else mount()
})()

