(()=>{
  const app=document.getElementById('account-app');let mode=location.hash==='#join'?'signup':'login',notice='',pendingEmail='';
  const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const money=value=>'GH₵ '+Number(value||0).toLocaleString('en-GH',{minimumFractionDigits:2,maximumFractionDigits:2});
  const date=value=>value?new Date(value).toLocaleDateString('en-GH',{year:'numeric',month:'short',day:'numeric'}):'—';
  const recoveryLink=()=>new URLSearchParams(location.hash.slice(1)).get('type')==='recovery'||new URLSearchParams(location.search).get('type')==='recovery';
  function authView(){
    const tabs=['recovery','verify'].includes(mode)?'':`<div class="account-tabs"><button data-mode="login" class="${mode==='login'?'active':''}">Log in</button><button data-mode="signup" class="${mode==='signup'?'active':''}">Create account</button></div>`;
    let form='';
    if(mode==='verify')form=`<form class="account-form"><label>Email address<input name="email" type="email" value="${esc(pendingEmail)}" readonly required></label><label>Verification code<input name="code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" required></label><button class="account-submit" type="submit">Verify email</button><button class="account-text-button" type="button" data-resend-signup>Resend email</button><p data-signup-message role="status">Enter the six-digit code if provided, or open the verification link in your email.</p><button class="account-text-button" type="button" data-mode="login">Back to login</button></form>`;
    else if(mode==='signup')form=`<form class="account-form" id="account-auth-form"><label>Full name<input name="name" required autocomplete="name"></label><label>Email address<input name="email" type="email" required autocomplete="email"></label><label>Password<input name="password" type="password" minlength="12" required autocomplete="new-password"></label><label>Confirm password<input name="confirm" type="password" minlength="12" required autocomplete="new-password"></label><button class="account-submit" type="submit">Create account</button><p class="account-help">We’ll email a verification code or link to confirm your account.</p></form>`;
    else if(mode==='forgot')form=`<form class="account-form" id="account-auth-form"><label>Email address<input name="email" type="email" required autocomplete="email"></label><button class="account-submit" type="submit">Send password reset link</button><button class="account-text-button" type="button" data-mode="login">Back to login</button><p class="account-help">We’ll email a secure password reset link.</p></form>`;
    else if(mode==='recovery')form=`<form class="account-form" id="account-auth-form"><label>New password<input name="password" type="password" minlength="12" required autocomplete="new-password"></label><label>Confirm new password<input name="confirm" type="password" minlength="12" required autocomplete="new-password"></label><button class="account-submit" type="submit">Save new password</button></form>`;
    else form=`<form class="account-form" id="account-auth-form"><label>Email address<input name="email" type="email" required autocomplete="username"></label><label>Password<input name="password" type="password" required autocomplete="current-password"></label><button class="account-submit" type="submit">Log in</button><button class="account-text-button" type="button" data-mode="forgot">Forgot password?</button></form>`;
    app.innerHTML=`<section class="account-card"><div class="auth-brand"><img src="public/euplexy-symbol.png" alt="">EUPLEXY</div><h1>${({login:'Welcome back',signup:'Create your account',recovery:'Choose a new password',forgot:'Reset your password',verify:'Check your email'})[mode]}</h1><p>${mode==='login'?'Sign in to track deliveries and see your orders.':mode==='signup'?'Choose a password with at least 12 characters.':''}</p>${tabs}${notice?`<div class="account-notice">${esc(notice)}</div>`:''}${form}</section>`;
  }
  const accountTabs=[
    ['overview','Overview'],['track-orders','Track orders'],['purchase-history','Purchase history'],['referrals','Invite friends'],['private-feedback','Feedback']
  ];
  let accountUser=null,panelRequest=0;
  function selectedTab(){
    const key=location.hash.slice(1);
    return accountTabs.some(([id])=>id===key)?key:'overview';
  }
  function feedbackPanel(){
    return '<span class="eyebrow">For the Euplexy team</span><h2 class="serif">Share private feedback</h2><p>Tell us about your experience. Your message is available only to store administrators.</p><form id="feedback-form" class="account-form"><label>Rating<select name="rating" required>'+[5,4,3,2,1].map(n=>'<option value="'+n+'">'+n+' / 5</option>').join('')+'</select></label><label>Your feedback<textarea name="message" maxlength="2000" rows="4" required></textarea></label><button class="account-submit" type="submit">Send feedback</button><p id="feedback-result" role="status"></p></form>';
  }
  function historyPanel(orders){
    const track=window.EuplexyOrderProgress;
    return '<div class="purchase-heading"><div><span class="eyebrow">Your orders</span><h2 class="serif">Purchase history</h2></div><a class="account-submit" href="shop.html">Shop products</a></div>'+
      (orders.length?'<div class="purchase-list">'+orders.map(order=>
        '<article class="purchase-card"><header><div><strong>Order '+esc(order.id)+'</strong><span>'+date(order.createdAt)+'</span></div><span class="purchase-status">'+esc(track.label(order.status))+'</span></header><ul>'+
        (order.items||[]).map(item=>'<li><span>'+esc(item.name)+(item.color?' · '+esc(item.color):'')+(item.option?' · '+esc(item.option):'')+' × '+(Number(item.quantity)||1)+'</span><strong>'+money(item.lineTotal??Number(item.unitPrice||0)*Number(item.quantity||1))+'</strong></li>').join('')+
        '</ul>'+(order.customer?.method==='delivery'?'<p>Delivery · '+money(order.customer.fee)+'</p>':order.customer?.method==='in_person'?'<p>In-person handover · Free</p>':'')+(order.customer?.servicePhone?'<p>Subscription number · '+esc(order.customer.servicePhone)+'</p>':'')+'<footer><span>'+(order.voucher?'Voucher '+esc(order.voucher)+' · ':'')+'Total</span><strong>'+money(order.total)+'</strong></footer></article>'
      ).join('')+'</div>':'<div class="account-empty"><h3>No purchases yet</h3><p>Orders placed while signed in will appear here.</p><a class="account-submit" href="shop.html">Browse products</a></div>');
  }
  function trackingPanel(orders,host){
    const track=window.EuplexyOrderProgress;
    host.innerHTML='<span class="eyebrow">Delivery updates</span><h2 class="serif">Track your order</h2>'+
      (orders.length?'<label class="color-picker">Choose an order<select id="track-order-select">'+orders.map(o=>'<option value="'+esc(o.id)+'">'+esc(o.id)+' · '+date(o.createdAt)+'</option>').join('')+'</select></label><div id="track-order-status">'+track.markup(orders[0].status)+'</div>':'<p>Your order updates will appear here after checkout.</p>');
    const selector=host.querySelector('#track-order-select');
    if(selector)selector.onchange=()=>{const order=orders.find(o=>o.id===selector.value);if(order)host.querySelector('#track-order-status').innerHTML=track.markup(order.status)};
  }
  async function showTab(key){
    const host=document.getElementById('account-tab-panel');if(!host||!accountUser)return;
    const request=++panelRequest,user=accountUser;
    app.querySelectorAll('[data-account-tab]').forEach(button=>{
      const active=button.dataset.accountTab===key;button.classList.toggle('active',active);
      button.setAttribute('aria-selected',String(active));button.tabIndex=active?0:-1;
    });
    host.setAttribute('aria-labelledby','tab-'+key);
    if(key==='overview'){
      host.innerHTML='<h2>Account overview</h2><div class="account-quick-actions">'+
        [['track-orders','Track orders','Follow your delivery progress.'],['purchase-history','Purchase history','Revisit your previous purchases.'],['referrals','Invite friends','Share your personal shopping link.'],['private-feedback','Private feedback','Share a note with our team.']].map(([id,label,description])=>
          '<button type="button" data-account-shortcut="'+id+'"><strong>'+label+'</strong><span>'+description+'</span></button>').join('')+'</div>';return;
    }
    if(key==='referrals')return window.EuplexyInvites.panel(host);
    if(key==='private-feedback'){host.innerHTML=feedbackPanel();return}
    host.innerHTML='<p role="status"><img class="brand-wait" src="public/euplexy-symbol.png" alt="Loading orders"></p>';
    try{
      const orders=await window.EuplexyAccounts.purchaseHistory(user.id);
      if(request!==panelRequest||!host.isConnected)return;
      if(key==='track-orders')trackingPanel(orders,host);else host.innerHTML=historyPanel(orders);
    }catch(error){
      if(request!==panelRequest||!host.isConnected)return;
      host.innerHTML='<p>We couldn’t load your orders right now.</p><button class="account-submit" type="button" id="retry-account-orders">Try again</button>';
      host.querySelector('button').onclick=()=>showTab(key);
    }
  }
  function ordersView(user){
    accountUser=user;
    app.innerHTML='<section class="account-dashboard"><div class="account-welcome"><div><span class="eyebrow">My account</span><h1 class="serif">Welcome, '+esc(user.name)+'</h1><p>'+esc(user.email)+'</p></div><button class="account-signout" id="account-signout">Sign out</button></div>'+
      '<nav class="account-tab-nav" role="tablist" aria-label="Account sections">'+accountTabs.map(([key,label])=>'<button type="button" role="tab" id="tab-'+key+'" data-account-tab="'+key+'" aria-controls="account-tab-panel">'+label+'</button>').join('')+'</nav>'+
      '<section class="account-tab-panel" id="account-tab-panel" role="tabpanel" tabindex="0"></section></section>';
    document.getElementById('account-signout').onclick=async()=>{await window.EuplexyAccounts.signOut();accountUser=null;panelRequest++;notice='';mode='login';history.replaceState(null,'',location.pathname+location.search);render()};
    showTab(selectedTab());
  }
  app.addEventListener('click',event=>{
    const shortcut=event.target.closest('[data-account-shortcut]');
    if(shortcut){location.hash=shortcut.dataset.accountShortcut;return}
    const button=event.target.closest('[data-account-tab]');if(!button)return;
    const key=button.dataset.accountTab;
    if(location.hash.slice(1)===key)showTab(key);else location.hash=key;
  });
  app.addEventListener('keydown',event=>{
    const button=event.target.closest('[data-account-tab]');if(!button||!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
    event.preventDefault();const index=accountTabs.findIndex(([key])=>key===button.dataset.accountTab);
    const next=event.key==='Home'?0:event.key==='End'?accountTabs.length-1:(index+(event.key==='ArrowRight'?1:-1)+accountTabs.length)%accountTabs.length;
    const key=accountTabs[next][0];document.getElementById('tab-'+key)?.focus();
    if(location.hash.slice(1)===key)showTab(key);else location.hash=key;
  });
  window.addEventListener('hashchange',()=>{if(accountUser&&document.getElementById('account-tab-panel'))showTab(selectedTab())});
  async function render(){try{await window.EuplexyAccounts.ready;if(recoveryLink())mode='recovery';const user=await window.EuplexyAccounts.current();if(user&&!recoveryLink())await ordersView(user);else authView()}catch(error){notice=error.message||'Could not connect to your account. Please try again.';authView()}}
  async function submit(event){event.preventDefault();
    if(event.target.id==='feedback-form'){
      const form=event.target,data=new FormData(form),result=document.getElementById('feedback-result'),button=form.querySelector('button');button.disabled=true;
      try{await window.EuplexySupabase.submitFeedback(String(data.get('message')).trim(),Number(data.get('rating')));form.reset();result.textContent='Thank you. Your private feedback was sent.'}
      catch(error){result.textContent='Feedback could not be sent. Please try again.'}finally{button.disabled=false}return;
    }
    notice='';const data=Object.fromEntries(new FormData(event.target).entries());try{
    if(mode==='login'){await window.EuplexyAccounts.login(data);mode='login';}
    else if(mode==='signup'){if(data.password!==data.confirm)throw new Error('The passwords do not match.');const result=await window.EuplexyAccounts.register(data);if(result.needsConfirmation){pendingEmail=data.email;mode='verify';authView();return}notice='Your account is ready.';}
    else if(mode==='verify'){await window.EuplexyAccounts.verifySignup(data);mode='login';notice='Your email is verified.';}
    else if(mode==='forgot'){await window.EuplexyAccounts.resetPassword(data);notice='If an account uses that email, a password reset link is on its way.';mode='login';}
    else{if(data.password!==data.confirm)throw new Error('The passwords do not match.');await window.EuplexyAccounts.updatePassword(data);history.replaceState(null,'',location.pathname);notice='Password updated successfully.';mode='login';}
    render();
  }catch(error){notice=error.message||'Could not complete account access.';authView()}}
  app.addEventListener('click',event=>{const button=event.target.closest('[data-mode]');if(button){mode=button.dataset.mode;notice='';authView()}});
  app.addEventListener('submit',submit);
  document.querySelectorAll('.nav-dropdown-toggle').forEach(button=>button.addEventListener('click',()=>{const dropdown=button.closest('.nav-dropdown'),open=dropdown.classList.toggle('is-open');button.setAttribute('aria-expanded',String(open))}));
  window.addEventListener('euplexy-auth-change',()=>render());
  render();
})();
