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
  launcher.setAttribute('aria-label','Open Euplexy chat');
  launcher.setAttribute('aria-expanded','false');launcher.setAttribute('aria-controls','euplexy-chat');
  launcher.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H9l-5 4V5Z"/><path d="M8 10h8M8 13h5"/></svg><span>Chat</span>';
  const panel=document.createElement('section');panel.id='euplexy-chat';panel.className='chat-panel';panel.hidden=true;
  panel.setAttribute('aria-label','Euplexy Assistant');
  panel.innerHTML='<header class="chat-header"><span class="chat-avatar" aria-hidden="true">E</span><div><strong>Euplexy Assistant</strong><small>Shopping help · Automated replies</small></div><button type="button" class="chat-close" aria-label="Close chat">×</button></header><div class="chat-messages" role="log" aria-live="polite" aria-relevant="additions"></div>';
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

  function options(items){
    messages.querySelectorAll('.chat-options').forEach(node=>node.remove());
    const group=document.createElement('div');group.className='chat-options';group.setAttribute('aria-label','Choose an answer');
    items.forEach(([label,action])=>{
      const button=document.createElement('button');button.type='button';button.textContent=label;
      button.onclick=()=>{group.remove();message(label,'user');action()};group.append(button);
    });
    messages.append(group);scroll();
  }
  function mainMenu(){
    options([
      ['Browse products',browse],['Track my order',async()=>{await trackOrder();back()}],
      ['Delivery',()=>{message('Euplexy serves Ghana. Enter your region and landmark or location at checkout for physical deliveries. Contact us for delivery timing and fees.');link('Contact on WhatsApp','https://wa.me/233509936719',true);back()}],
      ['Payments & vouchers',()=>{message('Sign in and continue to checkout. You can enter a voucher there. Payment instructions are shown after saving your order.');back()}],
      ['My account',()=>{message('Open My Account to sign in, create an account or reset your password.');link('Open My Account','account.html');back()}],
      ['Contact support',()=>{message('The Euplexy team can assist you on WhatsApp.');link('Chat on WhatsApp','https://wa.me/233509936719',true);back()}]
    ]);
  }
  function back(){options([['Main menu',mainMenu]])}
  function browse(){
    message('Choose a section to explore.');
    const sections=[['All products','shop.html'],['Phones','phones.html'],['Phone accessories','accessories.html'],['Perfumes','perfumes.html'],['Fashion','fashion.html'],['Shoes','shoes.html'],['Services','services.html']];
    options([...sections.map(([label,href])=>[label,()=>{message('Explore '+label+' in the catalogue.');link('Open '+label,href);back()}]),['Main menu',mainMenu]]);
  }
  function fitBelowMenu(){
    const menu=document.querySelector('.market-category-nav')||document.querySelector('.site-header');
    const bottom=menu?menu.getBoundingClientRect().bottom:0;
    panel.style.setProperty('--chat-top',Math.max(12,Math.min(bottom+8,window.innerHeight-150))+'px');
  }
  window.addEventListener('resize',()=>{if(!panel.hidden)fitBelowMenu()});
  window.addEventListener('scroll',()=>{if(!panel.hidden)fitBelowMenu()},{passive:true});
  function open(){
    fitBelowMenu();panel.hidden=false;launcher.setAttribute('aria-expanded','true');launcher.setAttribute('aria-label','Close Euplexy chat');
    panel.querySelector('.chat-close').focus();
    if(!messages.children.length){
      let returning=false;try{returning=sessionStorage.getItem('euplexy-bot-welcomed')==='1';sessionStorage.setItem('euplexy-bot-welcomed','1')}catch{}
      message(returning?'Welcome back! How can I help today?':'Welcome to Euplexy! 👋 Choose an option below and I’ll help you find what you need.');
      mainMenu();
    }
  }
  function close(){panel.hidden=true;launcher.setAttribute('aria-expanded','false');launcher.setAttribute('aria-label','Open Euplexy chat');launcher.focus()}
  launcher.onclick=()=>panel.hidden?open():close();
  panel.querySelector('.chat-close').onclick=close;
  panel.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
})();
