(()=>{
  const storageKey='euplexy-paystack-checkout-v1';
  let busy=false, verifying=false, paymentMode='unknown';
  const read=()=>{try{return JSON.parse(sessionStorage.getItem(storageKey)||'null')}catch{return null}};
  const write=value=>{try{sessionStorage.setItem(storageKey,JSON.stringify(value))}catch{}};
  const clear=()=>{try{sessionStorage.removeItem(storageKey)}catch{}};
  async function digest(value){
    const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(value)));
    return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
  }
  function notice(text,retry=false){
    let box=document.getElementById('paystack-notice');
    if(!box){box=document.createElement('div');box.id='paystack-notice';box.className='paystack-notice';
      box.setAttribute('role','status');document.querySelector('main')?.prepend(box)}
    box.replaceChildren();const p=document.createElement('p');p.textContent=text;box.append(p);
    if(retry){const b=document.createElement('button');b.type='button';b.textContent='Check payment again';b.onclick=()=>verifyReturn();box.append(b)}
    const close=document.createElement('button');close.type='button';close.textContent='Dismiss';
    close.onclick=()=>box.remove();box.append(close);
  }
  async function invoke(body){
    const {data,error}=await window.EuplexySupabase.client.functions.invoke('paystack',{body});
    if(error){
      let message='Paystack is unavailable right now. Please try again or arrange payment with Euplexy.';
      try{const detail=await error.context?.json();if(detail?.error)message=detail.error}catch{}
      throw new Error(message);
    }
    return data;
  }
  async function start(form){
    if(busy)return;busy=true;
    const button=form.querySelector('[type=submit]');button.disabled=true;const original=button.innerHTML;button.textContent='Opening Paystack…';
    let message=form.querySelector('.paystack-error');
    if(!message){message=document.createElement('p');message.className='paystack-error';message.setAttribute('role','alert');form.append(message)}
    message.textContent='';
    try{
      if(!currentCustomer?.id)throw new Error('Please sign in before paying.');
      const values=new FormData(form);
      const payload={name:String(values.get('name')||'').trim(),phone:String(values.get('phone')||'').trim(),
        region:String(values.get('region')||''),address:String(values.get('address')||''),
        items:cart.map(row=>({product_id:Number(row.id),quantity:Number(row.quantity),color:row.color||''})),
        voucher:activePromo?.code||null};
      const fingerprint=await digest([currentCustomer.id,payload]), cartHash=await digest(cart);
      const previous=read(), requestId=previous?.fingerprint===fingerprint?previous.requestId:crypto.randomUUID();
      write({requestId,fingerprint,cartHash});
      const result=await invoke({action:'initialize',request_id:requestId,...payload});
      if(result.paid){notice('This order has already been paid. View its status in My Account.');return}
      const target=new URL(result.authorization_url);
      if(target.protocol!=='https:'||target.hostname!=='checkout.paystack.com')throw new Error('Invalid payment link.');
      write({requestId,fingerprint,cartHash,reference:result.reference});
      window.location.assign(target.href);
    }catch(error){message.textContent=error.message||'Could not start payment. Please try again.'}
    finally{busy=false;button.disabled=false;button.innerHTML=original}
  }
  async function verifyReturn(){
    if(verifying)return;
    const query=new URLSearchParams(location.search);
    const reference=query.get('payment')==='return'?(query.get('reference')||query.get('trxref')):read()?.reference;
    if(!reference||!/^eup-[a-f0-9]{32}$/.test(reference))return;
    verifying=true;
    try{
      await window.EuplexyAccounts.ready;
      if(!await window.EuplexyAccounts.current()){notice('Sign in to the account used for this payment, then check it again.',true);return}
      const result=await invoke({action:'verify',reference});
      if(result.paid){
        if(result.test){clear();const clean=new URL(location.href);['payment','reference','trxref'].forEach(k=>clean.searchParams.delete(k));
          history.replaceState(null,'',clean);notice('Test payment verified. No real order or charge was created.');return}
        const saved=read();
        if(saved?.reference===reference&&saved.cartHash===await digest(cart)){
          cart=[];persist(CART_KEY,cart);activePromo=null;promoMessage='';renderCart();
        }
        clear();
        const clean=new URL(location.href);['payment','reference','trxref'].forEach(k=>clean.searchParams.delete(k));
        history.replaceState(null,'',clean);
        notice(result.needs_review?'Payment received. Please contact Euplexy about this order.':
          'Payment confirmed for order '+result.order_number+'. Track it in My Account.');
      }else notice('Payment is still '+(result.status||'pending')+'. Check again shortly or view My Account.',true);
    }catch{notice('We could not verify this payment yet. Check again before paying again.',true)}
    finally{verifying=false}
  }
  document.addEventListener('submit',event=>{
    if(event.target.id!=='checkout-form')return;
    event.preventDefault();event.stopImmediatePropagation();start(event.target);
  },true);
  document.addEventListener('click',event=>{
    const button=event.target.closest('#manual-payment');if(!button)return;
    const form=button.closest('form');if(form&&form.reportValidity())saveOrder(new FormData(form));
  });
  function showTestMode(){
    if(paymentMode!=='test')return;
    const form=document.getElementById('checkout-form');
    if(!form||form.querySelector('.paystack-test-note'))return;
    const note=document.createElement('p');note.className='checkout-secure-note paystack-test-note';
    note.setAttribute('role','status');note.textContent='Paystack test mode · No real charge or store order will be created.';
    form.prepend(note);const button=form.querySelector('[type=submit]');
    if(button)button.textContent='Test Paystack checkout →';
  }
  document.addEventListener('DOMContentLoaded',()=>{
    verifyReturn();
    invoke({action:'mode'}).then(result=>{paymentMode=result.mode;showTestMode()}).catch(()=>{});
    const observer=new MutationObserver(showTestMode);observer.observe(document.body,{childList:true,subtree:true});
  });
})();
