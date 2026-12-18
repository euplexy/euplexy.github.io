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
      const link=new URL('./?r='+code,document.baseURI).href;
      const title='Shop with me at Euplexy',url=encodeURIComponent(link);
      host.innerHTML='<h2>Invite friends</h2><p>Share your personal link. Friends who join and sign in with a confirmed email will count here.</p><div class="invite-box"><label>Your referral link<input readonly></label><button class="account-submit" type="button">Copy link</button></div><div class="share-row"></div><p role="status"></p><strong></strong>';
      const input=host.querySelector('input'),status=host.querySelector('[role=status]'),row=host.querySelector('.share-row');
      input.value=link;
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
  window.EuplexyInvites={panel,code:()=>valid(read())?read():undefined};
})();
