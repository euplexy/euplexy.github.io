(()=>{
  const palette=[
    [/black titanium/i,'#45454a'],[/white titanium/i,'#e5e1d9'],[/natural titanium/i,'#b3ad9e'],[/desert titanium/i,'#c2a38b'],[/blue titanium/i,'#596878'],[/cosmic orange/i,'#e46c25'],[/deep blue/i,'#34476b'],[/mist blue|sierra blue|pacific blue/i,'#7096b5'],[/ultramarine/i,'#6669bb'],[/alpine green|sage/i,'#819489'],[/teal/i,'#387d7b'],[/lavender/i,'#b3a8d9'],[/glacier/i,'#a7c4d8'],[/burgundy/i,'#713342'],[/light gold/i,'#dfc9a0'],[/cloud white/i,'#e8e6df'],[/space black/i,'#353337'],[/deep purple/i,'#66577e'],
    [/rose gold/i,'#b76e79'],[/space gr[ae]y|graphite/i,'#55565b'],[/midnight/i,'#222331'],
    [/navy/i,'#172b4d'],[/light blue|sky blue/i,'#87ceeb'],[/dark green/i,'#18543b'],
    [/cream|ivory/i,'#fff0d1'],[/beige|sand|champagne/i,'#d9be96'],[/gold/i,'#d4af37'],
    [/starlight/i,'#e8deca'],[/silver/i,'#c0c0c0'],[/black/i,'#151515'],[/white|clear|transparent/i,'#ffffff'],
    [/red|crimson/i,'#c62828'],[/blue/i,'#2864c7'],[/green/i,'#26834a'],
    [/pink|rose/i,'#e89bb2'],[/purple|violet/i,'#8055a6'],[/orange/i,'#ef8629'],
    [/yellow/i,'#f5cf35'],[/gr[ae]y/i,'#808080'],[/brown|chocolate/i,'#70432b']
  ];
  function value(name){
    const text=String(name||'').trim();
    if(/^#[0-9a-f]{6}$/i.test(text))return text;
    return palette.find(([pattern])=>pattern.test(text))?.[1]||null;
  }
  window.EuplexyColors={value};
})();

(()=>{
  const links=document.createElement('aside');
  links.className='social-links';
  links.setAttribute('aria-label','Contact Euplexy');
  links.innerHTML=`
    <a class="social-link snapchat" href="https://www.snapchat.com/add/euplexy" target="_blank" rel="noopener noreferrer" aria-label="Euplexy on Snapchat">
      <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3.5c-4.4 0-7.1 3.2-7.1 7.5 0 1.3.2 2.5.1 3.5-.8.4-1.7-.4-2.7.1-.8.4-.9 1.4-.1 1.9.6.5 1.6.7 2.5 1.1-.7 2.1-2.3 3.7-4.8 4.5-.9.3-.9 1.3.1 1.6 1 .4 2 .4 2.7.5l.5 1.5c.2.5.5.6 1.1.5 1.5-.3 2.5-.3 3.6.4 1.2.9 2.5 1.4 4.1 1.4s2.9-.5 4.1-1.4c1.1-.7 2.1-.7 3.6-.4.6.1.9 0 1.1-.5l.5-1.5c.7-.1 1.7-.1 2.7-.5 1-.3 1-1.3.1-1.6-2.5-.8-4.1-2.4-4.8-4.5.9-.4 1.9-.6 2.5-1.1.8-.5.7-1.5-.1-1.9-1-.5-1.9.3-2.7-.1-.1-1 .1-2.2.1-3.5 0-4.3-2.7-7.5-7.1-7.5Z"/></svg>
      <span>Snapchat</span>
    </a>
    <a class="social-link whatsapp" href="https://wa.me/233509936719" target="_blank" rel="noopener noreferrer" aria-label="Euplexy on WhatsApp">
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <path class="wa-outline" d="M16 3.5a12.2 12.2 0 0 0-10.5 18.4L3.8 28.2l6.5-1.7A12.2 12.2 0 1 0 16 3.5Z"/>
        <path class="wa-phone" d="M12.2 9.1c-.5-.2-1.1-.2-1.5.3-.7.7-1.1 1.5-1 2.6.2 2.5 2.7 5.8 5.2 7.6 2.4 1.7 4.5 2.4 6.1 1.9 1-.3 1.8-1.2 2-2.2.1-.4 0-.7-.4-.9l-3.1-1.5c-.4-.2-.7-.1-1 .3l-1.2 1.4c-.2.2-.4.3-.8.1-1.6-.8-2.9-2-3.8-3.5-.2-.4-.2-.6.1-.9l1.1-1.3c.3-.3.4-.6.2-1l-1.4-2.9c-.1-.3-.3-.5-.5-.6Z"/>
      </svg>
      <span>WhatsApp</span>
    </a>`;
  document.body.append(links);

})();

(()=>{
  const launcher=document.createElement('button');
  launcher.type='button';launcher.className='chat-launcher';
  launcher.setAttribute('aria-label','Open Euplexy Assistant');
  launcher.setAttribute('aria-expanded','false');launcher.setAttribute('aria-controls','euplexy-chat');
  launcher.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h12a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3h-8l-6 4v-5a3 3 0 0 1-1-2V7a3 3 0 0 1 3-3Z"/><path d="M8 11h.1M12 11h.1M16 11h.1"/></svg><span>Assistant</span>';
  const panel=document.createElement('section');panel.id='euplexy-chat';panel.className='chat-panel';panel.hidden=true;
  panel.setAttribute('aria-label','Euplexy Assistant');
  panel.innerHTML='<header class="chat-header"><span class="chat-avatar" aria-hidden="true"><img src="public/euplexy-symbol.png" alt=""></span><div><strong>Euplexy Assistant</strong><small>Automated shopping support</small></div><button type="button" class="chat-close" aria-label="Close Euplexy Assistant"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button></header><div class="chat-messages" role="log" aria-live="polite" aria-relevant="additions"></div>';
  document.body.append(launcher,panel);
  const messages=panel.querySelector('.chat-messages');
  function scroll(){messages.scrollTop=messages.scrollHeight}
  function message(text,who='bot'){
    const bubble=document.createElement('p');bubble.className='chat-bubble '+who;bubble.textContent=text;messages.append(bubble);scroll();
  }
  function link(label,href,external=false){
    const a=document.createElement('a');a.className='chat-link';a.textContent=label;a.href=href;
    if(external){a.target='_blank';a.rel='noopener noreferrer'}messages.append(a);scroll();
  }
  let progressLoader;
  function loadProgress(){
    if(window.EuplexyOrderProgress)return Promise.resolve(window.EuplexyOrderProgress);
    if(!progressLoader)progressLoader=new Promise((resolve,reject)=>{
      const script=document.createElement('script');script.src='order-progress.js';
      script.onload=()=>resolve(window.EuplexyOrderProgress);
      script.onerror=()=>{progressLoader=null;script.remove();reject(new Error('Progress unavailable'))};
      document.head.append(script);
    });
    return progressLoader;
  }
  async function trackOrder(){
    const status=document.createElement('p');status.className='chat-bubble bot';status.textContent='Checking your orders…';messages.append(status);
    try{
      if(!window.EuplexyAccounts||!window.EuplexySupabase)throw new Error('Account unavailable');
      const user=await window.EuplexyAccounts.current();
      if(!user){status.textContent='Please sign in to view your private order progress.';link('Sign in to My Account','account.html');return}
      const [orders,track]=await Promise.all([window.EuplexySupabase.getCustomerOrders(user.id),loadProgress()]);
      if(!orders.length){status.textContent='You have no orders yet.';link('Browse products','shop.html');return}
      status.textContent='Here is your latest order progress.';
      const box=document.createElement('div');box.className='chat-order-progress';
      const select=document.createElement('select');select.setAttribute('aria-label','Choose an order to track');
      orders.forEach(order=>{const option=document.createElement('option');option.value=order.id;option.textContent='Order '+order.id;select.append(option)});
      if(orders.length>1)box.append(select);
      const heading=document.createElement('strong'),list=document.createElement('ol');box.append(heading,list);
      function paint(order){
        heading.textContent=order.id+' · '+track.label(order.status);list.replaceChildren();
        if(track.terminal.includes(order.status)){list.hidden=true;return}
        list.hidden=false;const current=Math.max(0,track.stages.indexOf(order.status));
        track.stages.forEach((stage,index)=>{
          const item=document.createElement('li');item.className=index<current?'complete':index===current?'current':'upcoming';
          if(index===current)item.setAttribute('aria-current','step');
          item.textContent=(index<current?'✓ ':index===current?'● ':'○ ')+track.label(stage);list.append(item);
        });
      }
      select.onchange=()=>{const order=orders.find(o=>o.id===select.value);if(order)paint(order)};
      paint(orders[0]);messages.append(box);messages.scrollTop=messages.scrollHeight;
    }catch(error){status.textContent='Order progress is temporarily unavailable. Please try again or open My Account.';link('Open My Account','account.html')}
    finally{messages.scrollTop=messages.scrollHeight}
  }
  window.addEventListener('euplexy-auth-change',event=>{
    if(!event.detail)messages.querySelectorAll('.chat-order-progress').forEach(node=>node.remove());
  });

  function productRow(node,product,color='',detail='',amount=product.displayPrice){
    node.classList.add('chat-product');
    const img=document.createElement('img');
    img.alt='';img.width=60;img.height=60;img.referrerPolicy='no-referrer';
    const variant=color&&Object.hasOwn(product.colorImages||{},color)?product.colorImages[color]:'';
    const sources=[...new Set([variant,product.image,product.images?.[0],'public/euplexy-symbol.png'].filter(Boolean))];
    function load(){
      const src=sources.shift();
      if(src)img.src=src;
      else img.hidden=true;
    }
    img.onerror=load;load();
    const copy=document.createElement('span');
    const title=document.createElement('strong');title.textContent=product.name;copy.append(title);
    if(detail){const info=document.createElement('small');info.textContent=detail;copy.append(info)}
    const cost=document.createElement('b');cost.textContent=amount>0?price(amount):'Price unavailable';
    copy.append(cost);node.append(img,copy);
  }
  function options(items,previews=[],home=false){
    messages.querySelectorAll('.chat-options').forEach(node=>node.remove());
    const group=document.createElement('div');group.className='chat-options';group.setAttribute('aria-label','Choose an answer');
    if(home)group.classList.add('chat-home');
    const prompt=messages.lastElementChild;
    for(const args of previews){
      const row=document.createElement('div');productRow(row,...args);group.append(row);
    }
    items.forEach(([label,action,swatch,product],index)=>{
      const button=document.createElement('button');button.type='button';
      if(product)productRow(button,product);
      else if(swatch){
        button.className='chat-color-choice';button.setAttribute('aria-label',label);button.title=label;
        const dot=document.createElement('span');dot.className='color-swatch';dot.setAttribute('aria-hidden','true');
        const color=window.EuplexyColors.value(label);if(color)dot.style.backgroundColor=color;else dot.classList.add('unknown-color');
        button.append(dot);
      }else button.textContent=label;
      if((home&&index===0)||['Checkout','Add to cart'].includes(label))button.classList.add('chat-primary');
      if(home){
        const paths=['M4 7h16l1 14H3zM8 9V6a4 4 0 0 1 8 0v3','M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z','m3 7 9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5m-9 5v10','M2 17V5h12v12H7m7 0h2m4 0h2v-6l-4-3h-4M7 17a2 2 0 1 0-4 0 2 2 0 1 0 4 0m13 0a2 2 0 1 0-4 0 2 2 0 1 0 4 0','M2 5h20v14H2zM2 10h20M6 15h4','M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0','M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 11v6m0-10v.5','M3 15v-3a9 9 0 1 1 18 0v5q0 4-6 4M3 12h4v6H3zM21 12h-4v6h4z'];
        button.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[index]+'"/></svg>');
      }
      button.onclick=()=>{
        group.remove();
        if(swatch){
          const bubble=document.createElement('div');bubble.className='chat-bubble user';
          bubble.setAttribute('aria-label','Selected color: '+label);
          const dot=document.createElement('span');dot.className='color-swatch';dot.setAttribute('aria-hidden','true');
          const color=window.EuplexyColors.value(label);if(color)dot.style.backgroundColor=color;else dot.classList.add('unknown-color');
          bubble.append(dot);messages.append(bubble);scroll();
        }else message(label,'user');
        action();
      };group.append(button);
    });
    messages.append(group);scroll();
    if(prompt&&group.offsetHeight+prompt.offsetHeight+36>messages.clientHeight){
      messages.scrollTop+=prompt.getBoundingClientRect().top-messages.getBoundingClientRect().top-12;
    }
  }
  function mainMenu(){
    options([
      ['Start an order',startOrder],['Browse the shop',browse],['Track my order',async()=>{await trackOrder();back()}],
      ['Delivery help',()=>{message('Delivery anywhere in Ghana costs GH₵40 per order. In-person handover is free by arrangement. For services, enter your subscription number at checkout.');link('Contact on WhatsApp','https://wa.me/233509936719',true);back()}],
      ['Payments & vouchers',()=>{message('Sign in and continue to checkout. You can enter a voucher there. Payment instructions are shown after saving your order.');back()}],
      ['My account',()=>{message('Open My Account to sign in, create an account or reset your password.');link('Open My Account','account.html');back()}],
      ['About us',()=>{message('Learn about Euplexy, our store in Ghana and the collections we offer.');link('Open About Us','about.html');back()}],
      ['Talk to our team',()=>{message('The Euplexy team can assist you on WhatsApp.');link('Chat on WhatsApp','https://wa.me/233509936719',true);back()}]
    ],[],true);
  }
  function back(){options([['Main menu',mainMenu]])}
  const pageSize=6;
  let shopProducts=[];
  function shopping(){return window.EuplexyShopping}
  async function startOrder(){
    const shop=shopping();
    if(!shop){
      message('Open the shop to choose a product with the assistant.');
      link('Start an order in the shop',new URL('shop.html',document.baseURI).href+'?assistant=order');back();return;
    }
    message('Loading available products…');
    const pending=messages.lastElementChild;
    try{
      shopProducts=await shop.catalogue();pending.remove();
      if(!shopProducts.length){message('There are no products available right now.');back();return}
      orderSections();
    }catch{pending.remove();message('I couldn’t load the catalogue. Please try again.');options([['Try again',startOrder],['Main menu',mainMenu]])}
  }
  function orderSections(){
    message('What are you shopping for?');
    const sections=[...new Map(shopProducts.map(p=>[p.category,p.sectionLabel||p.category])).entries()];
    options([['All products',()=>orderPage(null,0)],...sections.map(([key,label])=>[label,()=>orderPage(key,0)]),
      ['Review cart',reviewCart],['Main menu',mainMenu]]);
  }
  function price(value){return 'GH₵ '+Number(value||0).toLocaleString('en-GH',{minimumFractionDigits:2,maximumFractionDigits:2})}
  function orderPage(category,page){
    const list=category?shopProducts.filter(p=>p.category===category):shopProducts;
    const last=Math.max(0,Math.ceil(list.length/pageSize)-1),index=Math.min(page,last);
    message('Choose a product · Page '+(index+1)+' of '+(last+1));
    const choices=list.slice(index*pageSize,(index+1)*pageSize).map(p=>[
      p.name+' · '+price(p.displayPrice),()=>chooseProduct(p,category,index),false,p
    ]);
    if(index>0)choices.push(['Previous products',()=>orderPage(category,index-1)]);
    if(index<last)choices.push(['More products',()=>orderPage(category,index+1)]);
    choices.push(['Sections',orderSections],['Review cart',reviewCart]);options(choices);
  }
  function chooseProduct(product,category,page){
    const colors=Array.isArray(product.colors)?product.colors:[];
    if(colors.length){
      message('Choose a colour.');
      options([...colors.map(color=>[color,()=>chooseOption(product,color,category,page),true]),
        ['Back to products',()=>orderPage(category,page)]],[[product]]);return;
    }
    chooseOption(product,'',category,page);
  }
  function chooseOption(product,color,category,page){
    const values=Array.isArray(product.optionValues)?product.optionValues:[];
    if(!values.length){chooseQuantity(product,color,category,page,'');return}
    message('Choose an option.');
    options([...values.map(option=>[option,()=>chooseQuantity(product,color,category,page,option)]),
      ['Back to products',()=>orderPage(category,page)]],[[product,color,color]]);
  }
  function chooseQuantity(product,color,category,page,option){
    message('How many would you like?');
    options([... [1,2,3,4,5,10,20].map(qty=>[String(qty),()=>confirmItem(product,color,qty,category,page,option)]),
      ['Back to products',()=>orderPage(category,page)]],[[product,color,[color,option].filter(Boolean).join(' · '),shopping().price(product.id,option)]]);
  }
  function confirmItem(product,color,quantity,category,page,option){
    message('Review your selection.');
    options([['Add to cart',()=>{
      if(!shopping()?.add(product.id,color,quantity,option)){
        message('This item could not be added. Check the available color or the limit of 20 per item.');
        options([['Choose quantity',()=>chooseQuantity(product,color,category,page,option)],['Review cart',reviewCart]]);return;
      }
      message('It’s in your cart. Ready to check out?');
      options([['Checkout',openCheckout],['Review cart',reviewCart],['Add another product',orderSections],['Main menu',mainMenu]]);
    }],['Back to products',()=>orderPage(category,page)]],[[product,color,[color,option,'Qty '+quantity].filter(Boolean).join(' · '),shopping().price(product.id,option)*quantity]]);
  }
  function reviewCart(){
    const rows=shopping()?.cart()||[];
    if(!rows.length){message('Your cart is empty.');options([['Choose a product',startOrder],['Main menu',mainMenu]]);return}
    message('Cart subtotal · '+price(rows.reduce((sum,row)=>sum+row.price*row.quantity,0)));
    options([['Checkout',openCheckout],['Add another product',orderSections],['Main menu',mainMenu]],
      rows.map(row=>[row,row.color,[row.color,row.option,'Qty '+row.quantity].filter(Boolean).join(' · '),row.price*row.quantity]));
  }
  function openCheckout(){
    if(!shopping()?.cart().length){reviewCart();return}
    close();
    if(!shopping().checkout()){open();reviewCart()}
  }
  function browse(){
    message('Choose a section to explore.');
    const sections=[['All products','shop.html'],['Phones','phones.html'],['Phone accessories','accessories.html'],['Perfumes','perfumes.html'],['Fashion','fashion.html'],['Shoes','shoes.html'],['Services','services.html']];
    options([...sections.map(([label,href])=>[label,()=>{message('Explore '+label+' in the catalogue.');link('Open '+label,href);back()}]),['Main menu',mainMenu]]);
  }
  function fitBelowMenu(){
    const menu=document.querySelector('.market-category-nav')||document.querySelector('.site-header');
    const header=document.querySelector('.site-header');
    const viewport=window.visualViewport;
    const viewTop=Math.max(0,viewport?.offsetTop||0);
    const viewBottom=viewTop+(viewport?.height||window.innerHeight);
    const menuBottom=Math.max(menu?.getBoundingClientRect().bottom||0,header?.getBoundingClientRect().bottom||0);
    const safeTop=Math.max(viewTop+8,menuBottom+8);
    const compact=viewBottom-safeTop<220;
    panel.classList.toggle('is-compact',compact);
    const bottom=viewBottom-(compact?8:64);
    const top=compact?viewTop+8:Math.max(safeTop,bottom-470);
    panel.style.setProperty('--chat-top',top+'px');
    panel.style.setProperty('--chat-height',Math.max(0,bottom-top)+'px');
  }
  window.addEventListener('resize',()=>{if(!panel.hidden)fitBelowMenu()});
  window.addEventListener('scroll',()=>{if(!panel.hidden)fitBelowMenu()},{passive:true});
  window.visualViewport?.addEventListener('resize',()=>{if(!panel.hidden)fitBelowMenu()});
  window.visualViewport?.addEventListener('scroll',()=>{if(!panel.hidden)fitBelowMenu()},{passive:true});
  let opener=launcher;
  function open(trigger=launcher){
    opener=trigger;
    fitBelowMenu();panel.hidden=false;launcher.setAttribute('aria-expanded','true');launcher.setAttribute('aria-label','Close Euplexy Assistant');
    panel.querySelector('.chat-close').focus();
    if(!messages.children.length){
      let returning=false;try{returning=sessionStorage.getItem('euplexy-bot-welcomed')==='1';sessionStorage.setItem('euplexy-bot-welcomed','1')}catch{}
      message(returning?'Welcome back! What’s next on your list?':'Hi, I’m your Euplexy Assistant. Shopping for something new or checking on an order?');
      mainMenu();
    }
  }
  function close(){panel.hidden=true;launcher.setAttribute('aria-expanded','false');launcher.setAttribute('aria-label','Open Euplexy Assistant');opener.focus()}
  const aboutTrigger=document.querySelector('[data-open-assistant]');
  if(aboutTrigger)aboutTrigger.onclick=()=>open(aboutTrigger);
  launcher.onclick=()=>panel.hidden?open():close();
  panel.querySelector('.chat-close').onclick=close;
  panel.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
  document.addEventListener('DOMContentLoaded',()=>{
    const url=new URL(location.href);
    if(url.searchParams.get('assistant')==='order'&&shopping()){
      url.searchParams.delete('assistant');history.replaceState(null,'',url);
      open();startOrder();
    }
  });
})();
