(()=>{
  const byId=id=>document.getElementById(id);
  const form=byId('reward-settings'),kind=byId('reward-kind'),value=byId('reward-value');
  const enabled=byId('reward-enabled'),filter=byId('referral-filter'),body=byId('referral-rows');
  const message=byId('reward-message'),refresh=byId('referral-refresh'),save=form.querySelector('button');
  const date=v=>new Date(v).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
  let rows=[],version=0;
  function render(){
    body.replaceChildren();
    const q=filter.value.trim().toLowerCase();
    const matches=rows.filter(r=>[r.sender,r.friend,r.receipt].some(v=>v?.toLowerCase().includes(q)));
    byId('referral-count').textContent=rows.length?
      matches.length+' of '+rows.length+' referrals · '+rows.filter(r=>r.paid&&r.state!=='Refunded').length+' paid purchases':'No confirmed referrals yet.';
    for(const r of matches){
      const tr=body.insertRow();
      const amount=r.amount?(r.kind==='percent'?r.amount+'%':'GH₵ '+Number(r.amount).toFixed(2)):'';
      for(const [label,text,note] of [['Referred by',r.sender],['New customer',r.friend,'Joined '+date(r.joined)],['First payment',r.receipt||'Pending',r.paid&&date(r.paid)],['Reward',r.state,amount]]){
        const td=tr.insertCell();td.dataset.title=label;td.textContent=text;
        if(note){const small=document.createElement('small');small.textContent=note;td.append(small)}
      }
    }
  }
  async function ledger(){
    const host=byId('reward-ledger');host.textContent='Loading…';
    const {data,error}=await window.EuplexySupabase.client.rpc('referral_redemptions');
    if(error){host.textContent='Could not load reward ledger.';return}
    host.replaceChildren();
    if(!data.length){host.textContent='No rewards issued yet.';return}
    for(const r of data){
      const card=document.createElement('article');card.className='reward-ledger-card';
      for(const line of [r.sender+' · '+(r.kind==='percent'?r.amount+'%':'GH₵ '+Number(r.amount).toFixed(2)),
        'Referred '+r.friend,'Code '+r.code+' · '+(r.used?'Redeemed or reserved':'Available'),
        ...r.orders.map(o=>o.number+' · '+o.status+' · '+date(o.date))]){
        const p=document.createElement('p');p.textContent=line;card.append(p);
      }
      host.append(card);
    }
  }
  kind.onchange=()=>{value.max=kind.value==='percent'?100:99999999.99};
  async function load(params={}){
    const current=++version,editing=params.p_enabled!==undefined;
    save.disabled=refresh.disabled=kind.disabled=value.disabled=enabled.disabled=true;
    message.textContent=editing?'Saving…':'Loading referrals…';
    try{
      const {data,error}=await window.EuplexySupabase.client.rpc('manage_referrals',params);
      if(current!==version)return;
      if(error)throw error;
      rows=data.rows;render();ledger();
      kind.value=data.policy?.kind||'fixed';kind.onchange();
      value.value=data.policy?.amount??'';enabled.checked=!!data.policy?.enabled;
      byId('reward-state').textContent=enabled.checked?'On':'Off';
      message.textContent=editing?'Reward settings saved.':'';
      save.disabled=kind.disabled=value.disabled=enabled.disabled=false;
    }catch{if(current===version)message.textContent='Could not confirm reward settings. Refresh to try again.'}
    finally{if(current===version)refresh.disabled=false}
  }
  form.onsubmit=e=>{e.preventDefault();load({p_kind:kind.value,p_amount:value.valueAsNumber,p_enabled:enabled.checked})};
  filter.oninput=render;
  window.loadReferrals=refresh.onclick=()=>load();
  byId('admin-logout').addEventListener('click',()=>{version++;rows=[];filter.value='';render();refresh.disabled=false});
})();
