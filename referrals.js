(()=>{
  const key='euplexy-invite';
  const valid=s=>/^[a-f0-9]{10}$/.test(s||'');
  const incoming=new URL(location.href).searchParams.get('r');
  const read=()=>{try{return sessionStorage.getItem(key)}catch{return incoming}};
  if(valid(incoming))try{sessionStorage.setItem(key,incoming)}catch{}
  async function register(){
    const {data,error}=await window.EuplexySupabase.client.rpc('my_euplexy_invite');
    if(error||!valid(data?.code))throw new Error('Invite unavailable');
    return data;
  }
  const record=user=>{
    if(!user)return;
    if(user.user_metadata?.euplexy_invite)register().catch(()=>{});
    try{sessionStorage.removeItem(key)}catch{}
  };
  window.addEventListener('euplexy-auth-change',e=>setTimeout(()=>record(e.detail),0));
  window.EuplexyAccounts.ready.then(user=>{
    record(user);
    const shop=document.getElementById('shop');
    if(user||!valid(incoming)||!shop)return;
    const invite=document.createElement('a');
    invite.href=new URL('account.html#join',document.baseURI).href;
    invite.className='invite-welcome';
    invite.textContent='You’re invited to Euplexy. Create your account';
    shop.prepend(invite);
    window.addEventListener('euplexy-auth-change',e=>{if(e.detail)invite.remove()});
  }).catch(()=>{});
  async function panel(host){
    host.innerHTML='<p role="status">Getting your invitation…</p>';
    try{
      const {code,joined}=await register();
      if(!host.querySelector('[role=status]')||location.hash!=='#referrals')return;
      const link=new URL('./?r='+code,document.baseURI).href;
      const title='Shop with me at Euplexy',url=encodeURIComponent(link);
      host.innerHTML='<h2>Invite friends</h2><p>Share your personal link. Friends who join and sign in with a confirmed email will count here.</p><div class="invite-box"><label>Your referral link<input readonly></label><button class="account-submit" type="button">Copy link</button></div><div class="share-row"></div><p role="status"></p><strong></strong>';
      const input=host.querySelector('input'),status=host.querySelector('[role=status]'),row=host.querySelector('.share-row');
      input.value=link;
      const wallet=document.createElement('div');host.append(wallet);rewards(wallet);history(host);
      host.querySelector('strong').textContent=joined+' confirmed '+(joined===1?'signup':'signups');
      host.querySelector('button').onclick=async()=>{
        try{await navigator.clipboard.writeText(link);status.textContent='Link copied.'}
        catch{input.select();status.textContent='Select Copy to copy your link.'}
      };
      for(const [label,href] of [['WhatsApp','https://wa.me/?text='+encodeURIComponent(title+' '+link)],['Facebook','https://www.facebook.com/sharer/sharer.php?u='+url],['X','https://twitter.com/intent/tweet?url='+url]]){
        const a=document.createElement('a');a.href=href;a.target='_blank';a.rel='noopener noreferrer';a.textContent=label;row.append(a);
      }
      if(navigator.share){
        const more=document.createElement('button');more.textContent='Share…';
        more.onclick=()=>navigator.share({title,text:title,url:link}).catch(e=>{if(e.name!=='AbortError')status.textContent='Copy your link to share it.'});row.append(more);
      }
    }catch{host.innerHTML='<p>Sign in with a confirmed email to get your link.</p><button class="account-submit">Try again</button>';host.querySelector('button').onclick=()=>panel(host)}
  }
  async function rewards(host,checkout=false){
    try{
      const {data,error}=await window.EuplexySupabase.client.rpc('my_referral_rewards');
      if(error)throw error;
      if(!host.isConnected||!data.length)return;
      const box=document.createElement('div');box.className='earned-rewards';
      const title=document.createElement('strong');title.textContent='Your referral vouchers';box.append(title);
      for(const reward of data){
        const row=document.createElement('div'),label=document.createElement('span'),button=document.createElement('button');
        label.textContent=(reward.kind==='percent'?reward.amount+'%':'GH₵ '+Number(reward.amount).toFixed(2))+' off';
        button.type='button';button.textContent=checkout?'Apply':'Copy code';
        const code=document.createElement('code');code.textContent=reward.code;
        button.onclick=async()=>{
          if(checkout){
            document.getElementById('checkout-promo').value=reward.code;
            document.getElementById('apply-promo').click();
          }else{
            try{await navigator.clipboard.writeText(reward.code);button.textContent='Copied'}
            catch{button.textContent='Select code';window.getSelection().selectAllChildren(code)}
          }
        };
        row.append(label,button);if(!checkout)row.append(code);box.append(row);
      }
      host.append(box);
    }catch{if(!checkout&&host.isConnected)host.insertAdjacentHTML('beforeend','<p>Could not load your vouchers. Reopen this tab to retry.</p>')}
  }
  async function history(host){
    const section=document.createElement('section');section.className='referral-history';
    section.innerHTML='<h3>People you referred</h3><p role="status">Loading referral history…</p>';
    host.append(section);
    try{
      const {data,error}=await window.EuplexySupabase.client.rpc('my_referral_history');
      if(error)throw error;
      section.querySelector('p').remove();
      if(!data.length){section.append(Object.assign(document.createElement('p'),{textContent:'Your referred friends will appear here after confirming their accounts.'}));return}
      for(const row of data){
        const card=document.createElement('article'),name=document.createElement('strong'),status=document.createElement('p');
        name.textContent=row.friend;status.textContent='First purchase · '+(row.paid?new Date(row.paid).toLocaleDateString('en-GB'):'Pending');
        const reward=document.createElement('p');reward.textContent='Reward · '+row.state+(row.amount?' · '+(row.kind==='percent'?row.amount+'%':'GH₵ '+Number(row.amount).toFixed(2)):'')+(row.used_on?' · '+new Date(row.used_on).toLocaleDateString('en-GB'):'');
        card.append(name,status,reward);section.append(card);
      }
    }catch{section.querySelector('p').textContent='Referral history is temporarily unavailable.'}
  }
  window.EuplexyInvites={panel,rewards,code:()=>valid(read())?read():undefined};
})();
