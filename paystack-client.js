(()=>{
  const storageKey='euplexy-paystack-checkout-v1';
  let busy=false, verifying=false, paymentMode='unknown', popupLoad;
  const testPublicKey='pk_test_4cd6c1a1a6a683684bbc8497a10442809e8e5c34';
  function loadTestPopup(){
    if(window.PaystackPop)return Promise.resolve();
    if(popupLoad)return popupLoad;
    popupLoad=new Promise((resolve,reject)=>{
      const script=document.createElement('script');script.src='https://js.paystack.co/v2/inline.js';
      script.onload=()=>window.PaystackPop?resolve():reject(new Error('Paystack did not load.'));
      script.onerror=()=>reject(new Error('Paystack could not load. Please refresh and retry.'));
      document.head.append(script);
    });
    return popupLoad;
  }
  function openTestPopup(form){
    if(!currentCustomer?.email)throw new Error('Please sign in before testing checkout.');
    if(!window.PaystackPop){loadTestPopup().catch(()=>{});throw new Error('Paystack is loading. Please tap again in a moment.')}
    const amount=Math.round(checkoutTotal(form.elements.fulfilment.value)*100);
    if(!Number.isSafeInteger(amount)||amount<=0)throw new Error('The cart has no amount to pay.');
    const purchased=cart.map(row=>({...row}));
    new window.PaystackPop().newTransaction({key:testPublicKey,email:currentCustomer.email,amount,currency:'GHS',
      onSuccess:()=>{clearPurchasedCart(purchased);purchaseThanks(null,true)},
      onCancel:()=>notice('Test checkout cancelled.'),
      onError:()=>notice('Paystack test checkout could not be opened. Please try again.')});
  }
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
  function purchaseThanks(orderNumber,test=false){
    document.getElementById('purchase-thanks')?.remove();
    const dialog=document.createElement('dialog');dialog.id='purchase-thanks';dialog.className='purchase-thanks';
    dialog.setAttribute('aria-labelledby','purchase-thanks-title');
    const mark=document.createElement('div');mark.className='purchase-thanks-mark';mark.setAttribute('aria-hidden','true');
    mark.innerHTML='<svg viewBox="0 0 24 24"><path d="m5 12 4.5 4.5L19 7"/></svg>';
    const status=document.createElement('p');status.className='purchase-thanks-status';status.textContent=test?'Test payment':'Payment confirmed';
    const title=document.createElement('h2');title.id='purchase-thanks-title';title.textContent=test?'Test completed':'Thank you for your purchase';
    const description=document.createElement('p');description.id='purchase-thanks-description';description.className='purchase-thanks-description';
    description.textContent=test?'Your Paystack test finished. No real order or charge was created.':
      'Your payment is confirmed. You can follow your order in My Account.';
    dialog.setAttribute('aria-describedby',description.id);
    const actions=document.createElement('div');actions.className='purchase-thanks-actions';
    if(!test){const link=document.createElement('a');link.className='button';link.href=new URL('account.html',document.baseURI).href+'#track-orders';link.textContent='Track order';actions.append(link)}
    const close=document.createElement('button');close.type='button';close.className='chip';close.textContent='Continue shopping';
    close.onclick=()=>dialog.close();actions.append(close);
    dialog.append(mark,status,title,description);
    if(!test&&orderNumber){
      const reference=document.createElement('div');reference.className='purchase-thanks-reference';
      const label=document.createElement('span');label.textContent='Order number';
      const value=document.createElement('strong');value.textContent=orderNumber;
      reference.append(label,value);dialog.append(reference);
    }
    dialog.append(actions);
    dialog.addEventListener('close',()=>dialog.remove(),{once:true});document.body.append(dialog);
    if(typeof dialog.showModal==='function')dialog.showModal();else{dialog.remove();notice(description.textContent)}
  }
  async function invoke(body){
    const {data,error}=await window.EuplexySupabase.client.functions.invoke('paystack',{body});
    if(error){
      let message='Paystack is unavailable right now. Please try again or arrange payment with Euplexy.';
      try{const detail=await error.context?.json();if(detail?.error)message=detail.error}catch{}
      const failure=new Error(message);failure.status=error.context?.status;throw failure;
    }
    return data;
  }
  async function start(form){
    if(paymentMode==='popup-test'){
      try{openTestPopup(form)}catch(error){notice(error.message)}
      return;
    }
    if(busy)return;busy=true;
    const button=form.querySelector('[type=submit]');button.disabled=true;const original=button.innerHTML;button.textContent='Opening Paystack…';
    let message=form.querySelector('.paystack-error');
    if(!message){message=document.createElement('p');message.className='paystack-error';message.setAttribute('role','alert');form.append(message)}
    message.textContent='';
    try{
      if(!currentCustomer?.id)throw new Error('Please sign in before paying.');
      const values=new FormData(form),details=fulfilmentDetails(values);
      const payload={name:String(values.get('name')||'').trim(),phone:String(values.get('phone')||'').trim(),
        region:String(values.get('region')||''),address:details.address,
        items:cart.map((row,i)=>({...(i===0?{fulfilment:details.method,service_phone:details.servicePhone}:{}),product_id:Number(row.id),quantity:Number(row.quantity),color:row.color||'',option:row.option||''})),
        voucher:activePromo?.code||null};
      const fingerprint=await digest([currentCustomer.id,payload]), cartHash=await digest(cart);
      const previous=read(), requestId=previous?.fingerprint===fingerprint?previous.requestId:crypto.randomUUID();
      const purchased=cart.map(row=>({...row}));
      write({requestId,fingerprint,cartHash,purchased});
      const result=await invoke({action:'initialize',request_id:requestId,...payload});
      if(result.paid){notice('This order has already been paid. View its status in My Account.');return}
      const target=new URL(result.authorization_url);
      if(target.protocol!=='https:'||target.hostname!=='checkout.paystack.com')throw new Error('Invalid payment link.');
      write({requestId,fingerprint,cartHash,purchased,reference:result.reference});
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
        if(result.test){const saved=read();if(saved?.reference===reference&&saved.purchased)clearPurchasedCart(saved.purchased);clear();const clean=new URL(location.href);['payment','reference','trxref'].forEach(k=>clean.searchParams.delete(k));
          history.replaceState(null,'',clean);notice('Test payment verified. No real order or charge was created.');return}
        const saved=read();
        if(saved?.reference===reference){
          if(Array.isArray(saved.purchased))clearPurchasedCart(saved.purchased);
          else if(saved.cartHash===await digest(cart))clearPurchasedCart(cart.map(row=>({...row})));
        }
        clear();
        const clean=new URL(location.href);['payment','reference','trxref'].forEach(k=>clean.searchParams.delete(k));
        history.replaceState(null,'',clean);
        if(result.needs_review)notice('Payment received. Please contact Euplexy about this order.');
        else purchaseThanks(result.order_number);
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
    if(!['test','popup-test'].includes(paymentMode))return;
    const form=document.getElementById('checkout-form');
    if(!form||form.querySelector('.paystack-test-note'))return;
    const note=document.createElement('p');note.className='checkout-secure-note paystack-test-note';
    note.setAttribute('role','status');note.textContent='Paystack test mode · No real charge or store order will be created.';
    form.prepend(note);const button=form.querySelector('[type=submit]');
    if(button)button.textContent='Test Paystack checkout →';
  }
  document.addEventListener('DOMContentLoaded',()=>{
    verifyReturn();
    invoke({action:'mode'}).then(result=>{paymentMode=result.mode;showTestMode()}).catch(error=>{
      if(error.status===503){paymentMode='popup-test';loadTestPopup().catch(()=>{});showTestMode()}
    });
    const observer=new MutationObserver(showTestMode);observer.observe(document.body,{childList:true,subtree:true});
  });
})();
