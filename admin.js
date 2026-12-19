(()=>{
  const $=id=>document.getElementById(id),esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const money=value=>'GH₵ '+Number(value||0).toLocaleString('en-GH',{minimumFractionDigits:2,maximumFractionDigits:2});
  const date=value=>value?new Date(value).toLocaleString('en-GH',{dateStyle:'medium',timeStyle:'short'}):'—';
  const defaultSections=[{key:'phones',label:'Phones',subcategories:['iPhone','Samsung','Infinix','Google Pixel','Other phones']},{key:'phone-accessories',label:'Phone accessories',subcategories:['Headphones','Power banks','Chargers & cables','Cases & covers','Other accessories']},{key:'perfumes',label:'Perfumes',subcategories:['Women’s fragrance','Men’s fragrance','Unisex fragrance','Body mists']},{key:'fashion',label:'Fashion',subcategories:['Women’s clothing','Men’s clothing','Shoes','Bags','Accessories']},{key:'services',label:'Services',subcategories:['Netflix subscriptions','Spotify subscriptions','MTN Data','Telecel Data','AirtelTigo Data','Data subscriptions','Account boosting','Other services']},{key:'shoes',label:'Shoes',subcategories:['Sneakers','Sandals','Formal shoes','Other shoes']},{key:'other',label:'Other',subcategories:['Consoles','Gaming','Other']}];
  function orderActions(order){
    const track=window.EuplexyOrderProgress,next=track.next(order.status),id=esc(order.id);
    const cancel=order.status==='payment pending',refund=['payment made','ready for delivery','out for delivery'].includes(order.status);
    return `<div class="order-action-group">${next?`<button type="button" class="order-action-next" data-order-action="advance" data-order-number="${id}">${next.label}</button>`:''}${cancel?`<button type="button" class="order-action-secondary" data-order-action="cancel" data-order-number="${id}">Cancel order</button>`:''}${refund?`<button type="button" class="order-action-secondary" data-order-action="refund" data-order-number="${id}">Mark refunded</button>`:''}<button type="button" class="order-action-secondary order-action-delete" data-order-action="delete" data-order-number="${id}">Delete order</button></div>`;
  }
  let products=[],promos=[],orders=[],customers=[],feedback=[],settings={announcement:'',heroTitle:'',heroAccent:'',heroDescription:'',sections:defaultSections.map(s=>({...s,subcategories:[...s.subcategories]}))},sections=settings.sections;
  const flash=message=>{const node=$('save-status');node.textContent=message;clearTimeout(flash.timer);flash.timer=setTimeout(()=>node.textContent='',3200)};
  const fail=error=>{console.error('Euplexy admin action failed.',error);flash('Could not save your changes. Please try again.')};
  const slugify=value=>String(value).trim().toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,48);
  function normalizeSections(value){if(!Array.isArray(value)||!value.length)return defaultSections.map(s=>({...s,subcategories:[...s.subcategories]}));const valid=value.filter(s=>s&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s.key)&&String(s.label||'').trim()).map(s=>({key:s.key,label:String(s.label).trim(),subcategories:[...new Set((Array.isArray(s.subcategories)?s.subcategories:[]).map(x=>String(x).trim()).filter(Boolean))]}));return valid.length?valid:defaultSections.map(s=>({...s,subcategories:[...s.subcategories]}))}
  function renderTaxonomy(){settings.sections=sections;const category=$('product-category'),subcat=$('product-subcategory'),subsectionSection=$('subcategory-section'),previous=category.value,subsectionPrevious=subcat.value,sectionPrevious=subsectionSection.value;category.innerHTML=sections.map(s=>`<option value="${esc(s.key)}">${esc(s.label)}</option>`).join('');subsectionSection.innerHTML=sections.map(s=>`<option value="${esc(s.key)}">${esc(s.label)}</option>`).join('');category.value=sections.some(s=>s.key===previous)?previous:sections[0]?.key||'';subsectionSection.value=sections.some(s=>s.key===sectionPrevious)?sectionPrevious:sections[0]?.key||'';const items=sections.find(s=>s.key===category.value)?.subcategories||[];subcat.innerHTML=(items.length?items:['General']).map(s=>`<option value="${esc(s)}">${esc(s)}</option>`).join('');if(items.includes(subsectionPrevious))subcat.value=subsectionPrevious;$('section-manager-list').innerHTML=sections.map(s=>{const target=sections.find(x=>x.key==='other'&&x.key!==s.key)||sections.find(x=>x.key!==s.key);return `<article class="managed-section"><div class="managed-section-head"><div><strong>${esc(s.label)}</strong><small>${esc(s.key)}</small></div><button type="button" data-remove-section="${esc(s.key)}" ${sections.length<2?'disabled':''}>Remove</button></div><div class="managed-subcategories">${s.subcategories.length?s.subcategories.map(x=>`<span>${esc(x)}<button type="button" data-remove-subcategory="${esc(x)}" data-section-key="${esc(s.key)}" aria-label="Remove ${esc(x)} from ${esc(s.label)}">×</button></span>`).join(''):'<small>No subsections yet</small>'}</div>${target?`<small>Removing this section moves its products to ${esc(target.label)}.</small>`:''}</article>`}).join('');}
  async function saveSections(){const next=sections;await window.EuplexySupabase.saveSettings({...settings,sections:next});settings={...settings,sections:next};settingsDirty=false;renderTaxonomy();flash('Sections and subsections saved')}
  async function loadData(){try{[products,promos,orders,customers]=await Promise.all([window.EuplexySupabase.listProducts({includeInactive:true}),window.EuplexySupabase.listVouchers(),window.EuplexySupabase.listOrders(),window.EuplexySupabase.listCustomers()]);feedback=await window.EuplexySupabase.listFeedback();settings={...settings,...(await window.EuplexySupabase.getSettings()||{})};sections=normalizeSections(settings.sections);settings.sections=sections;renderAll();if(!$('product-id').value)$('product-category').dispatchEvent(new Event('change'));flash('Store data refreshed')}catch(error){fail(error)}}
  function renderProducts(){$('product-count').textContent=products.length;$('catalogue-subtitle').textContent=`${products.length} products in the catalogue`;$('product-rows').innerHTML=products.map(p=>`<tr><td><div class="admin-product"><img src="${esc(p.image)}" alt=""><span class="admin-product-info"><strong>${esc(p.name)}</strong><small>${p.active?'Published':'Draft'} · ${(p.images||[p.image]).length} photos</small></span></div></td><td>${esc(sections.find(s=>s.key===p.category)?.label||p.category)}<br><small>${esc(p.subcategory||'General')}</small></td><td>${(Number(p.discountPercent||0)||Number(p.discountAmount||0))?`<del>${money(p.price)}</del> `:''}${money(Math.max(0,Number(p.price)*(1-Number(p.discountPercent||0)/100)-Number(p.discountAmount||0)))}</td><td><div class="admin-actions"><button data-edit="${p.id}" aria-label="Edit ${esc(p.name)}">✎</button><button data-delete="${p.id}" aria-label="Delete ${esc(p.name)}">⌫</button></div></td></tr>`).join('')||'<tr><td colspan="4">No products in the catalogue.</td></tr>';$('promo-product').innerHTML=products.filter(p=>p.active).map(p=>`<option value="${p.id}">${esc(p.name)}</option>`).join('');renderPromos()}
  function renderPromos(){$('promo-rows').innerHTML=promos.length?promos.map(p=>{const item=products.find(x=>x.id===Number(p.productId));return `<tr><td><strong>${esc(p.code)}</strong></td><td>${p.type==='percent'?`${Number(p.value)}%`:money(p.value)}</td><td>${p.scope==='all'?'All products':esc(item?.name||'Selected product')}</td><td><div class="admin-actions"><button data-voucher-toggle="${esc(p.code)}">${p.active===false?'Enable':'Pause'}</button><button data-voucher-delete="${esc(p.code)}" aria-label="Delete ${esc(p.code)}">⌫</button></div></td></tr>`}).join(''):'<tr><td colspan="4" class="promo-empty">No vouchers yet.</td></tr>'}
  function renderSettings(){$('setting-title').value=settings.heroTitle||'';$('setting-accent').value=settings.heroAccent||'';$('setting-description').value=settings.heroDescription||'';renderTaxonomy()}
  function renderOrders(){const paid=orders.filter(o=>['payment made','ready for delivery','out for delivery','delivered'].includes(o.status));$('revenue-total').textContent=money(paid.reduce((n,o)=>n+Number(o.total||0),0));$('order-total').textContent=orders.length;$('paid-order-total').textContent=paid.length;$('customer-total').textContent=customers.length;
    const contactOrders=new Map();orders.forEach(o=>{const key=(o.customer?.email||'').toLowerCase();if(key)contactOrders.set(key,o.customer)});
    $('customer-list-count').textContent=`${customers.length} signups`;$('customer-rows').innerHTML=customers.length?customers.map(c=>{const contact=contactOrders.get(c.email.toLowerCase())||{};const count=orders.filter(o=>o.customer?.email?.toLowerCase()===c.email.toLowerCase()).length;return `<tr><td>${esc(c.name||'—')}</td><td>${esc(c.email)}</td><td>${esc(contact.phone||c.phone||'—')}</td><td>${count}</td></tr>`}).join(''):'<tr><td colspan="4" class="promo-empty">No signups yet.</td></tr>';
    const sales=new Map();paid.forEach(o=>(o.items||[]).forEach(i=>{const item=sales.get(i.name)||{name:i.name,quantity:0};item.quantity+=Number(i.quantity)||0;sales.set(i.name,item)}));const top=[...sales.values()].sort((a,b)=>b.quantity-a.quantity).slice(0,8),max=Math.max(1,...top.map(x=>x.quantity));$('top-selling-chart').innerHTML=top.length?top.map(x=>`<div class="sales-chart-row"><span>${esc(x.name)}</span><div class="sales-chart-track"><i style="width:${Math.max(5,x.quantity/max*100)}%"></i></div><strong>${x.quantity}</strong></div>`).join(''):'<p class="chart-empty">Paid orders will appear here.</p>';
    const track=window.EuplexyOrderProgress;
    const rows=items=>items.length?items.map(o=>{
      const itemLines=(o.items||[]).map(i=>`${esc(i.name)}${i.color?' · '+esc(i.color):''}${i.option?' · '+esc(i.option):''} × ${Number(i.quantity)||1}`).join('<br>'),c=o.customer||{};
      return `<tr><td><strong>${esc(o.id)}</strong></td><td><strong>${esc(c.name||'Customer')}</strong><small>${esc(c.email||'')}</small><small>${esc(c.phone||'')}</small>${c.method==='in_person'?'<small>In-person handover</small>':c.method==='delivery'?`<small>Delivery · ${money(c.fee)}</small>`:''}${c.servicePhone?`<small>Subscription: ${esc(c.servicePhone)}</small>`:''}${c.address?`<small>${esc(c.address)} ${esc(c.region||'')}</small>`:''}</td><td>${itemLines||'—'}</td><td>${money(o.total)}</td><td><span class="order-status status-${esc((o.status||'payment pending').replaceAll(' ','-'))}">${track.label(o.status)}</span></td><td>${date(o.createdAt)}${orderActions(o)}</td></tr>`;
    }).join(''):'<tr><td colspan="6" class="promo-empty">No orders yet.</td></tr>';
    $('order-rows').innerHTML=rows(orders);
    $('recent-order-rows').innerHTML=orders.length?orders.slice(0,8).map(o=>`<tr><td>${esc(o.id)}</td><td>${esc(o.customer?.name||o.customer?.email||'Customer')}</td><td>${money(o.total)}</td><td><span class="order-status">${track.label(o.status)}</span></td><td>${date(o.createdAt)}</td></tr>`).join(''):'<tr><td colspan="5" class="promo-empty">No orders yet.</td></tr>';
    $('order-progress-list').innerHTML=orders.length?orders.map(o=>`<article class="progress-order"><div class="progress-order-head"><div><strong>${esc(o.id)}</strong><span>${esc(o.customer?.name||o.customer?.email||'Customer')}</span></div><span class="order-status">${track.label(o.status)}</span></div>${track.markup(o.status)}${orderActions(o)}</article>`).join(''):'<p class="chart-empty">Orders appear here after checkout.</p>';
  }
  function renderFeedback(){
    $('feedback-rows').innerHTML=feedback.length?feedback.map(f=>{const customer=customers.find(c=>c.id===f.user_id);return `<tr><td>${esc(customer?.name||'Customer')}<small>${esc(customer?.email||'')}</small></td><td>${Number(f.rating)} / 5</td><td class="feedback-message">${esc(f.message)}</td><td>${date(f.created_at)}</td></tr>`}).join(''):'<tr><td colspan="4">No private feedback yet.</td></tr>';
  }
  function renderAll(){renderSettings();renderProducts();renderOrders();renderFeedback()}
  function resetProductForm(){$('product-form').reset();window.EuplexyDescriptionEditor?.refresh();$('product-id').value='';$('product-discount').value='0';$('product-discount-amount').value='0';$('product-colors').value='';window.EuplexyProductEditor.setProduct();$('product-form-heading').textContent='Add a product';$('product-submit-label').textContent='Add product';$('cancel-edit').hidden=true;$('product-category').dispatchEvent(new Event('change'))}
  function setMobileMenu(open){
    const sidebar=document.querySelector('.admin-sidebar'),toggle=document.querySelector('.admin-menu-toggle');
    const navigation=document.querySelector('.admin-menu');
    const mobile=matchMedia('(max-width:700px)').matches;
    open=mobile&&open;
    const wasOpen=sidebar.classList.contains('is-menu-open');
    sidebar.classList.toggle('is-menu-open',open);
    navigation.hidden=mobile&&!open;
    toggle.setAttribute('aria-expanded',String(open));
    document.querySelector('.admin-drawer-backdrop').hidden=!open;
    document.querySelector('.admin-main').inert=open;
    if(open){
      sidebar.setAttribute('role','dialog');
      sidebar.setAttribute('aria-modal','true');
      sidebar.setAttribute('aria-label','Admin menu');
      sidebar.querySelector('.admin-drawer-close').focus();
    }else{
      sidebar.removeAttribute('role');
      sidebar.removeAttribute('aria-modal');
      sidebar.removeAttribute('aria-label');
      if(wasOpen&&matchMedia('(max-width:700px)').matches)toggle.focus();
    }
  }
  function openPanel(name){
    if(name==='referrals')window.loadReferrals();
    if(matchMedia('(max-width:700px)').matches){
      const focusInMenu=document.querySelector('.admin-menu').contains(document.activeElement);
      setMobileMenu(false);
      if(focusInMenu)document.querySelector('.admin-menu-toggle').focus();
    }
    for(const key of ['dashboard','orders','progress','customers','referrals','feedback','products','promos','content'])$(key+'-panel').hidden=key!==name;
    document.querySelectorAll('.admin-menu button').forEach(b=>{const selected=b.dataset.panel===name;b.classList.toggle('selected',selected);if(selected)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
    $('page-heading').textContent=({dashboard:'Overview',orders:'Orders',progress:'Delivery progress',customers:'Customer signups',referrals:'Referrals',feedback:'Private feedback',products:'Products',promos:'Vouchers',content:'Store content'})[name]||'Overview';
  }
  $('product-category').addEventListener('change',()=>{const items=sections.find(s=>s.key===$('product-category').value)?.subcategories||[];$('product-subcategory').innerHTML=items.map(x=>`<option value="${esc(x)}">${esc(x)}</option>`).join('')});
  $('section-form').addEventListener('submit',async event=>{event.preventDefault();const label=$('new-section-name').value.trim(),base=slugify(label);if(!base){flash('Enter a section name using letters or numbers');return}let key=base,suffix=2;while(sections.some(s=>s.key===key))key=`${base}-${suffix++}`;sections=[...sections,{key,label,subcategories:[]}];try{await saveSections();event.target.reset()}catch(error){sections=normalizeSections(settings.sections);fail(error)}});
  $('subcategory-form').addEventListener('submit',async event=>{event.preventDefault();const key=$('subcategory-section').value,label=$('new-subcategory-name').value.trim(),section=sections.find(s=>s.key===key);if(!section||!label)return;if(section.subcategories.some(x=>x.toLowerCase()===label.toLowerCase())){flash('That subsection already exists');return}sections=sections.map(s=>s.key===key?{...s,subcategories:[...s.subcategories,label]}:s);try{await saveSections();$('product-category').value=key;$('product-category').dispatchEvent(new Event('change'));$('subcategory-section').value=key;event.target.reset();$('subcategory-section').value=key}catch(error){sections=normalizeSections(settings.sections);renderTaxonomy();fail(error)}});
  $('section-manager-list').addEventListener('click',async event=>{const removeSub=event.target.closest('[data-remove-subcategory]'),removeSection=event.target.closest('[data-remove-section]');if(!removeSub&&!removeSection)return;try{if(removeSub){const key=removeSub.dataset.sectionKey,label=removeSub.dataset.removeSubcategory,section=sections.find(s=>s.key===key);if(!section)return;const target=section.subcategories.find(x=>x!==label)||'General',count=products.filter(p=>p.category===key&&p.subcategory===label).length;if(!confirm(`Remove “${label}” from ${section.label}? ${count?`${count} product(s) will move to “${target}”.`:'Products are not affected.'}`))return;if(count)await window.EuplexySupabase.reassignProducts({fromCategory:key,toCategory:key,fromSubcategory:label,toSubcategory:target});sections=sections.map(s=>s.key===key?{...s,subcategories:s.subcategories.filter(x=>x!==label)}:s);await saveSections();products=await window.EuplexySupabase.listProducts({includeInactive:true});renderAll();flash('Subsection removed');return}const key=removeSection.dataset.removeSection,section=sections.find(s=>s.key===key);if(!section||sections.length<2){flash('Keep at least one section in the store');return}const target=sections.find(s=>s.key==='other'&&s.key!==key)||sections.find(s=>s.key!==key);if(!target)return;const targetSubcategory=target.subcategories[0]||'General',count=products.filter(p=>p.category===key).length;if(!confirm(`Remove “${section.label}”? ${count?`${count} product(s) will move to “${target.label} / ${targetSubcategory}”.`:'No products need to be moved.'}`))return;if(count)await window.EuplexySupabase.reassignProducts({fromCategory:key,toCategory:target.key,toSubcategory:targetSubcategory});sections=sections.filter(s=>s.key!==key);await saveSections();products=await window.EuplexySupabase.listProducts({includeInactive:true});renderAll();flash('Section removed')}catch(error){sections=normalizeSections(settings.sections);renderAll();fail(error)}});
  $('product-form').addEventListener('submit',async event=>{
    event.preventDefault();
    const raw=$('product-id').value,urls=$('product-images').value.split(/[\n,]+/).map(x=>x.trim()).filter(Boolean),files=[...$('product-image-files').files];
    if(!urls.length&&!files.length){flash('Add at least one product photo or URL');return}
    if(urls.length+files.length>12){flash('A product can have up to 12 images');return}
    const types=['image/jpeg','image/png','image/webp','image/gif','image/avif'];
    if(files.some(f=>!types.includes(f.type)||f.size>8388608)){flash('Choose JPG, PNG, WebP, GIF or AVIF files up to 8 MB each');return}
    try{for(const item of urls){const parsed=new URL(item);if(!['http:','https:'].includes(parsed.protocol))throw new Error('Invalid image link')}}catch{flash('Enter valid http or https image URLs');return}
    const percent=Number($('product-discount').value||0),amount=Number($('product-discount-amount').value||0),price=Number($('product-price').value);
    if(percent>0&&amount>0){flash('Choose a percentage or a fixed discount, only one at a time.');return}
    if(amount>price){flash('Fixed discount cannot exceed the product price.');return}
    const colors=[...new Set($('product-colors').value.split(/[,\n]+/).map(x=>x.trim()).filter(Boolean))];
    if(colors.length>30||colors.some(x=>x.length>60)){flash('Use up to 30 colors, each under 60 characters.');return}
    const submit=event.target.querySelector('[type=submit]');submit.disabled=true;
    try{
      const uploaded=files.length?await window.EuplexySupabase.uploadProductImages(files):[];
      const optionConfig=await window.EuplexyProductEditor.read();
      if($('product-published').checked&&price<=0){flash('Set a price before publishing.');return}
      const product={...optionConfig,active:$('product-published').checked,id:raw?Number(raw):null,name:$('product-name').value.trim(),category:$('product-category').value,subcategory:$('product-subcategory').value,price:Number($('product-price').value),discountPercent:percent,discountAmount:amount,colors,images:[...urls,...uploaded],description:$('product-description').value.trim(),tone:$('product-tone').value.trim(),badge:$('product-badge').value.trim()};
      await window.EuplexySupabase.saveProduct(product);
      products=await window.EuplexySupabase.listProducts({includeInactive:true});renderAll();resetProductForm();flash('Product saved');
    }catch(error){fail(error)}finally{submit.disabled=false}
  });
  $('product-rows').addEventListener('click',async event=>{const edit=event.target.closest('[data-edit]'),del=event.target.closest('[data-delete]');if(edit){const p=products.find(x=>x.id===Number(edit.dataset.edit));if(!p)return;$('product-id').value=p.id;$('product-published').checked=p.active;$('product-name').value=p.name;$('product-category').value=p.category;$('product-category').dispatchEvent(new Event('change'));$('product-price').value=p.price;$('product-subcategory').value=p.subcategory||'';$('product-image-files').value='';$('product-images').value=(p.images?.length?p.images:[p.image]).join('\n');$('product-description').value=p.description||'';window.EuplexyDescriptionEditor?.refresh();$('product-tone').value=p.tone||'';$('product-badge').value=p.badge||'';$('product-discount').value=p.discountPercent||0;$('product-discount-amount').value=p.discountAmount||0;$('product-colors').value=(p.colors||[]).join(', ');window.EuplexyProductEditor.setProduct(p);$('product-form-heading').textContent='Edit product';$('product-submit-label').textContent='Save changes';$('cancel-edit').hidden=false;window.scrollTo({top:0,behavior:'smooth'})}if(del&&confirm('Remove this product from the catalogue?')){try{await window.EuplexySupabase.deleteProduct(Number(del.dataset.delete));products=await window.EuplexySupabase.listProducts({includeInactive:true});renderAll();flash('Product removed from the catalogue')}catch(error){fail(error)}}});
  $('cancel-edit').addEventListener('click',resetProductForm);
  $('promo-scope').addEventListener('change',()=>$('promo-product-wrap').hidden=$('promo-scope').value!=='product');
  $('generate-promo').addEventListener('click',()=>$('promo-code').value='EUPLEXY-'+crypto.randomUUID().slice(0,6).toUpperCase());
  $('promo-form').addEventListener('submit',async event=>{event.preventDefault();const code=$('promo-code').value.trim().toUpperCase(),type=$('promo-type').value,value=Number($('promo-value').value),scope=$('promo-scope').value;if(type==='percent'&&value>100){alert('Percentage discounts cannot exceed 100%.');return}try{await window.EuplexySupabase.saveVoucher({code,type,value,scope,productId:scope==='product'?Number($('promo-product').value):null,active:true});promos=await window.EuplexySupabase.listVouchers();renderPromos();event.target.reset();$('promo-product-wrap').hidden=true;flash('Voucher saved')}catch(error){fail(error)}});
  $('promo-rows').addEventListener('click',async event=>{const toggle=event.target.closest('[data-voucher-toggle]'),del=event.target.closest('[data-voucher-delete]');try{if(toggle){const item=promos.find(x=>x.code===toggle.dataset.voucherToggle);await window.EuplexySupabase.updateVoucher(item.code,{active:!item.active})}if(del)await window.EuplexySupabase.deleteVoucher(del.dataset.voucherDelete);if(toggle||del){promos=await window.EuplexySupabase.listVouchers();renderPromos();flash('Voucher updated')}}catch(error){fail(error)}});
  $('content-panel').addEventListener('submit',async event=>{event.preventDefault();settings={...settings,heroTitle:$('setting-title').value.trim(),heroAccent:$('setting-accent').value.trim(),heroDescription:$('setting-description').value.trim(),sections};try{await window.EuplexySupabase.saveSettings(settings);settingsDirty=false;flash('Store content saved')}catch(error){fail(error)}});
  const handleOrderAction=async event=>{
    const button=event.target.closest('[data-order-action]');if(!button)return;
    const order=orders.find(o=>o.id===button.dataset.orderNumber);if(!order)return;
    const action=button.dataset.orderAction,track=window.EuplexyOrderProgress;
    const target=action==='advance'?track.next(order.status)?.status:action==='cancel'?'order cancelled':action==='refund'?'order refunded':null;
    if(action!=='delete'&&!target)return;
    const prompt=action==='delete'?'Permanently delete this order and its order items?':`${action==='advance'?track.next(order.status).label:action==='cancel'?'Cancel this order':'Mark this order refunded'}? This change cannot be reversed.`;
    if(!confirm(prompt))return;
    button.disabled=true;
    try{
      if(action==='delete')await window.EuplexySupabase.deleteOrder(order.id);
      else await window.EuplexySupabase.updateOrderStatus(order.id,target,order.status);
      flash(action==='delete'?'Order deleted':'Order progress updated');
    }catch(error){if(error.message==='This order has already changed. Refresh the orders and try again.')flash('This order has already changed. The latest stage is now shown.');else fail(error)}
    finally{try{orders=await window.EuplexySupabase.listOrders();renderOrders()}catch(error){fail(error)}button.disabled=false}
  };
  $('order-rows').addEventListener('click',handleOrderAction);$('order-progress-list').addEventListener('click',handleOrderAction);
  document.querySelector('.admin-menu-toggle').addEventListener('click',event=>setMobileMenu(event.currentTarget.getAttribute('aria-expanded')!=='true'));
  document.querySelector('.admin-drawer-close').addEventListener('click',()=>setMobileMenu(false));
  document.querySelector('.admin-drawer-backdrop').addEventListener('click',()=>setMobileMenu(false));
  document.addEventListener('keydown',event=>{
    const sidebar=document.querySelector('.admin-sidebar');
    if(!sidebar.classList.contains('is-menu-open'))return;
    if(event.key==='Escape'){event.preventDefault();setMobileMenu(false);return}
    if(event.key!=='Tab')return;
    const items=[...sidebar.querySelectorAll('a[href],button:not([disabled])')].filter(el=>el.getClientRects().length);
    const first=items[0],last=items[items.length-1];
    if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}
    else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}
  });
  const photoPreview=document.createElement('div');
  photoPreview.className='admin-photo-previews';photoPreview.setAttribute('aria-label','Product photo previews');
  const imageField=$('product-images'),fileField=$('product-image-files');
  fileField.parentElement.after(photoPreview);
  let previewUrls=[];
  function showPhotoPreviews(){
    previewUrls.forEach(url=>URL.revokeObjectURL(url));previewUrls=[];
    const urls=imageField.value.split(/[\n,]+/).map(x=>x.trim()).filter(x=>/^https?:\/\//i.test(x));
    for(const file of fileField.files){const url=URL.createObjectURL(file);previewUrls.push(url);urls.push(url)}
    photoPreview.replaceChildren();
    for(const url of urls.slice(0,12)){
      const img=document.createElement('img');img.alt='Product photo preview';img.src=url;photoPreview.append(img);
    }
  }
  imageField.addEventListener('input',showPhotoPreviews);fileField.addEventListener('change',showPhotoPreviews);
  document.addEventListener('reset',event=>{if(event.target===$('product-form'))setTimeout(showPhotoPreviews,0)});
  $('product-rows').addEventListener('click',event=>{if(event.target.closest('[data-edit]'))queueMicrotask(showPhotoPreviews)});
  setMobileMenu(false);
  matchMedia('(max-width:700px)').addEventListener('change',()=>setMobileMenu(false));
  document.querySelector('.admin-menu').addEventListener('click',event=>{const button=event.target.closest('[data-panel]');if(button)openPanel(button.dataset.panel)});document.querySelectorAll('[data-open-panel]').forEach(button=>button.addEventListener('click',()=>openPanel(button.dataset.openPanel)));$('refresh-dashboard').addEventListener('click',loadData);
  let catalogueWatch,settingsDirty=false;
  for(const id of ['content-panel','section-form','subcategory-form','section-manager-list']){
    $(id)?.addEventListener('input',()=>settingsDirty=true);
  }
  window.addEventListener('euplexy-admin-ready',()=>{
    loadData();
    catalogueWatch?.stop();
    catalogueWatch=window.EuplexyCatalogueSync.watch({includeInactive:true,onChange:(list,cloudSettings)=>{
      if($('admin-shell').hidden){catalogueWatch?.stop();return}
      if(JSON.stringify(list)!==JSON.stringify(products)){products=list;renderProducts()}
      if(cloudSettings&&!settingsDirty&&JSON.stringify(cloudSettings)!==JSON.stringify(settings)){
        settings={...settings,...cloudSettings};sections=normalizeSections(settings.sections);settings.sections=sections;renderSettings();
      }
    }});
  });
})();
