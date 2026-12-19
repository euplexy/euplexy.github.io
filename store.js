const PRODUCT_KEY='euplexy-products-gh-v2';
const SETTINGS_KEY='euplexy-settings-gh-v3';
const PROMO_KEY='euplexy-promos-gh-v2';
const CART_KEY='euplexy-cart-v1';
const ORDER_KEY='euplexy-orders-local-v1';
const WHATSAPP_NUMBER='233509936719';
const DEFAULT_SECTIONS=[{key:'phones',label:'Phones',subcategories:['iPhone','Samsung']},{key:'phone-accessories',label:'Phone accessories',subcategories:['Headphones','Power banks','Chargers & cables','Cases & covers','Other accessories']},{key:'perfumes',label:'Perfumes',subcategories:['Women’s fragrance','Men’s fragrance','Unisex fragrance','Body mists']},{key:'fashion',label:'Fashion',subcategories:['Women’s clothing','Men’s clothing','Shoes','Bags','Accessories']},{key:'services',label:'Services',subcategories:['Netflix subscriptions','Spotify subscriptions','MTN Data','Telecel Data','AirtelTigo Data']},{key:'shoes',label:'Shoes',subcategories:['Sneakers','Sandals','Formal shoes','Sports shoes','Other shoes']},{key:'other',label:'Other',subcategories:['Consoles','Gaming','Laptops','Tablets','Other']}];
let CATEGORIES=DEFAULT_SECTIONS.map(({key,label})=>({key,label})),SUBCATEGORIES=Object.fromEntries(DEFAULT_SECTIONS.map(({key,subcategories})=>[key,subcategories]));
const DEFAULT_PRODUCTS=[
 {id:1,name:'iPhone 13 · 128GB',category:'phones',subcategory:'iPhone',price:6999,image:'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=900&q=85',badge:'Popular',tone:'Midnight'},
 {id:2,name:'Samsung Galaxy A35 5G',category:'phones',subcategory:'Samsung',price:4699,image:'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&q=85',badge:'5G ready',tone:'Awesome Navy'},
  {id:4,name:'20W USB-C Fast Charger',category:'phone-accessories',subcategory:'Chargers & cables',price:149,image:'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=900&q=85',badge:'Fast charge',tone:'White'},
 {id:5,name:'Wireless Earbuds',category:'phone-accessories',subcategory:'Headphones',price:259,image:'https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?auto=format&fit=crop&w=900&q=85',badge:'',tone:'Black'},
 {id:6,name:'Protective Phone Case',category:'phone-accessories',subcategory:'Cases & covers',price:99,image:'https://images.unsplash.com/photo-1601593346740-925612772716?auto=format&fit=crop&w=900&q=85',badge:'',tone:'Clear · assorted models'},
 {id:7,name:'Noir Eau de Parfum',category:'perfumes',subcategory:'Unisex fragrance',price:480,image:'https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=900&q=85',badge:'Bestseller',tone:'Woody · 100ml'},
 {id:8,name:'Amber Bloom Perfume',category:'perfumes',subcategory:'Women’s fragrance',price:350,image:'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=900&q=85',badge:'',tone:'Floral · 80ml'},
 {id:9,name:'Everyday Linen Set',category:'fashion',subcategory:'Women’s clothing',price:420,image:'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=85',badge:'New',tone:'Sizes S–XL'},
 {id:10,name:'Classic Streetwear Tee',category:'fashion',subcategory:'Men’s clothing',price:180,image:'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=85',badge:'',tone:'Sizes S–XXL'},
 {id:11,name:'Netflix subscription · 1 month',category:'services',subcategory:'Netflix subscriptions',price:85,image:'https://images.unsplash.com/photo-1574375927938-d5a98e8ffe85?auto=format&fit=crop&w=900&q=85',badge:'Digital service',tone:'1 month'},
 {id:12,name:'Spotify Premium · 1 month',category:'services',subcategory:'Spotify subscriptions',price:45,image:'https://images.unsplash.com/photo-1614680376573-df3480f0c6ff?auto=format&fit=crop&w=900&q=85',badge:'Digital service',tone:'1 month'},
];
const DEFAULT_SETTINGS={announcement:'Ghana · Fast delivery across Ghana',heroTitle:'QUALITY &',heroAccent:'EXCELLENCE',heroDescription:'Thoughtfully selected phones, accessories, fragrance, fashion and digital services. Proudly serving you since 2022.',sections:DEFAULT_SECTIONS};
const $=id=>document.getElementById(id);
const read=(key,fallback)=>{try{const v=JSON.parse(localStorage.getItem(key));return v??fallback}catch{return fallback}};
const esc=(value='')=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=value=>'GH₵ '+Number(value||0).toLocaleString('en-GH',{minimumFractionDigits:2,maximumFractionDigits:2});
const inferSubcategory=p=>p.subcategory||'Other';
const CATALOG_MIGRATION_KEY='euplexy-catalog-starter-migrated-v1';let savedCatalog=read(PRODUCT_KEY,[]);let products;if(!localStorage.getItem(CATALOG_MIGRATION_KEY)){if(!Array.isArray(savedCatalog))savedCatalog=[];products=DEFAULT_PRODUCTS.map(p=>({...p,...(savedCatalog.find(x=>Number(x.id)===p.id)||{})})).concat(savedCatalog.filter(x=>!DEFAULT_PRODUCTS.some(p=>p.id===Number(x.id))));localStorage.setItem(PRODUCT_KEY,JSON.stringify(products));localStorage.setItem(CATALOG_MIGRATION_KEY,'1')}else products=Array.isArray(savedCatalog)?savedCatalog:DEFAULT_PRODUCTS.map(p=>({...p}));
let settings={...DEFAULT_SETTINGS,...read(SETTINGS_KEY,{})};
function applySections(value){const sections=Array.isArray(value)&&value.length?value:DEFAULT_SECTIONS;CATEGORIES=sections.map(s=>({key:String(s.key),label:String(s.label)}));SUBCATEGORIES=Object.fromEntries(sections.map(s=>[String(s.key),Array.isArray(s.subcategories)?s.subcategories:[]]))}
applySections(settings.sections);
let promos=read(PROMO_KEY,[]),cart=read(CART_KEY,[]),orders=read(ORDER_KEY,[]);
let checkoutVerifyEmail='';
let category=document.body.dataset.category||'all',showCheckout=false,activePromo=null,promoMessage='',completedOrder=null,currentCustomer=null,checkoutAuthMode='login',checkoutNotice='';
const subcategoryFilters={};
function persist(key,value){localStorage.setItem(key,JSON.stringify(value))}

function configuredPrice(p,option=''){return Number(p?.optionPrices&&Object.hasOwn(p.optionPrices,option)?p.optionPrices[option]:p?.price||0)}
function effectivePrice(p,option=''){return Math.max(0,Math.round((Number(p?.optionPrices&&Object.hasOwn(p.optionPrices,option)?p.optionPrices[option]:p?.price||0)*(100-Math.min(99,Number(p?.discountPercent||0)))/100-Number(p?.discountAmount||0))*100)/100)}
function discountLabel(p){return Number(p.discountPercent)>0?`${Number(p.discountPercent)}% OFF`:Number(p.discountAmount)>0?`− ${money(p.discountAmount)}`:''}
function isPromoted(p){
  if(discountLabel(p)||/\b(promo|promotion|sale|offer|discount)\b/i.test(p.badge||''))return true;
  const now=Date.now();
  return promos.some(v=>v.active!==false&&v.scope==='product'&&Number(v.productId)===Number(p.id)
    &&(!v.startsAt||Date.parse(v.startsAt)<=now)&&(!v.expiresAt||Date.parse(v.expiresAt)>now)
    &&(v.maxRedemptions==null||Number(v.redemptionCount||0)<Number(v.maxRedemptions)));
}
function promotedFirst(items){return items.map((product,index)=>({product,index,promoted:isPromoted(product)}))
  .sort((a,b)=>Number(b.promoted)-Number(a.promoted)||a.index-b.index).map(x=>x.product)}
// Keep a stable random order for this visit. Promotions always remain first.
const catalogueRanks=new Map();
function shuffledCatalogue(items){
  for(const p of items)if(!catalogueRanks.has(p.id))catalogueRanks.set(p.id,Math.random());
  return [...items].sort((a,b)=>catalogueRanks.get(a.id)-catalogueRanks.get(b.id));
}
window.addEventListener('pageshow',event=>{
  if(event.persisted){catalogueRanks.clear();renderProducts()}
});
function subtotal(){return cart.reduce((sum,row)=>sum+effectivePrice(products.find(p=>p.id===row.id),row.option)*row.quantity,0)}
function promoBase(promo){return cart.reduce((sum,row)=>{const p=products.find(x=>x.id===row.id);if(!p||(promo.scope==='product'&&p.id!==Number(promo.productId)))return sum;return sum+effectivePrice(p,row.option)*row.quantity},0)}
function promoDiscount(){if(!activePromo)return 0;const base=promoBase(activePromo);return Math.min(base,activePromo.type==='percent'?base*Number(activePromo.value)/100:Number(activePromo.value))}
function cartCount(){return cart.reduce((n,row)=>n+row.quantity,0)}
function renderSettings(){
  const heroTitle=$('hero-title'),heroAccent=$('hero-accent'),heroDescription=$('hero-description');
  if(heroTitle)heroTitle.textContent=settings.heroTitle;
  if(heroAccent)heroAccent.textContent=settings.heroAccent;
  if(heroDescription)heroDescription.textContent=settings.heroDescription;
}
function isStorefrontProduct(p){return p.category!=='phones'||['iPhone','Samsung'].includes(p.subcategory)}
products=products.filter(isStorefrontProduct);
function renderCategories(){$('category-list').innerHTML=[{key:'all',label:'All sections'},...CATEGORIES].map(c=>`<button class="chip ${category===c.key?'active':''}" data-category="${esc(c.key)}">${esc(c.label)}</button>`).join('')}
function renderCardColours(p){if(p.category!=='phones'||!p.colors?.length)return '';return '<div class="card-colours" aria-label="Available colours">'+p.colors.map(c=>{const shade=window.EuplexyColors?.value(c)||'#aaa';return '<button type="button" data-view="'+p.id+'" data-colour="'+esc(c)+'" aria-label="View '+esc(p.name)+' in '+esc(c)+'" title="'+esc(c)+'" style="--swatch:'+shade+'"></button>'}).join('')+'</div>'}
function cardName(p){
  const size=p.category==='perfumes'&&p.optionType==='volume'&&p.optionValues?.length===1?p.optionValues[0]:'';
  return p.name+(size&&!/\b\d+\s*ml\b/i.test(p.name)?' · '+size:'');
}
function card(p,i){
  const sale=discountLabel(p),price=effectivePrice(p);
  return `<article class="product-card"><div class="product-art ${isLogoArtwork(p)?'network-logo':''}"><button type="button" class="product-image-link" data-view="${p.id}" aria-label="Open ${esc(p.name)}"><img src="${esc(p.image)}" alt="${esc(p.name)}" loading="${i<8?'eager':'lazy'}" decoding="async" fetchpriority="${i<4?'high':'auto'}"></button>${sale?`<span class="sale-badge">${esc(sale)}</span>`:''}</div><div class="product-meta has-view">${isNetworkLogo(p)?'':`<button class="product-view-link" type="button" data-view="${p.id}">${esc(cardName(p))}</button>`}<div class="price ${sale?'is-discounted':''}">${sale?`<del class="price-old" aria-label="Original price ${money(p.price)}">${money(p.price)}</del>`:''}<strong class="price-current">${configuredPrice(p)>0?money(price):'Price coming soon'}</strong></div></div>${renderCardColours(p)}</article>`;
}
function renderProducts(){if(!$('category-sections'))return;renderCategories();const catalogue=window.EuplexyPhotoSearch?.results||products;const q=$('search').value.trim().toLowerCase();let total=0;if(category==='all'){const all=window.EuplexyPhotoSearch?.results||promotedFirst(shuffledCatalogue(catalogue.filter(p=>`${p.name} ${p.tone||''} ${p.description||''} ${inferSubcategory(p)} ${sectionLabel(p.category)}`.toLowerCase().includes(q))));$('category-sections').innerHTML=`<section class="category-section all-products">${all.length?`<div class="product-grid">${all.map(card).join('')}</div>`:`<p class="category-empty">${q?'No matching items.':'No products available yet.'}</p>`}</section>`;$('empty-results').hidden=all.length>0||!q;bindTilt();return}$('category-sections').innerHTML=CATEGORIES.filter(c=>category===c.key).map(c=>{const group=catalogue.filter(p=>p.category===c.key);const terms=[...new Set([...(SUBCATEGORIES[c.key]||[]),...group.map(inferSubcategory)])];const selected=subcategoryFilters[c.key]||'all';const items=group.filter(p=>(selected==='all'||inferSubcategory(p)===selected)&&`${p.name} ${p.tone||''} ${p.description||''} ${inferSubcategory(p)} ${c.label}`.toLowerCase().includes(q));total+=items.length;return `<section class="category-section" id="section-${c.key}"><div class="category-section-heading"><div><h3 class="serif">${esc(c.label)}</h3></div></div><div class="subcategory-list"><button class="subcategory-chip ${selected==='all'?'active':''}" data-filter="${c.key}" data-value="all">All</button>${terms.map(t=>`<button class="subcategory-chip ${selected===t?'active':''}" data-filter="${c.key}" data-value="${esc(t)}">${esc(t)}</button>`).join('')}</div>${items.length?`<div class="product-grid">${items.map(card).join('')}</div>`:`<p class="category-empty">${q?'No matching items.':'New finds coming soon.'}</p>`}</section>`}).join('');$('empty-results').hidden=total>0||!q;bindTilt()}
function sectionLabel(key){return CATEGORIES.find(c=>c.key===key)?.label||key}
function openProductDetails(id,colour=''){
  if(!products.some(p=>p.id===Number(id)))return;
  const url=new URL('product.html',document.baseURI);
  url.searchParams.set('id',String(id));if(colour)url.searchParams.set('colour',colour);
  window.location.assign(url.href);
}
function isNetworkLogo(p){return /\/(?:mtn-transparent\.svg|at-transparent\.png|telecel-transparent\.png)(?:[?#]|$)/i.test(p.image||'')}
function isLogoArtwork(p){return isNetworkLogo(p)||/\/(?:33-netflix|34-spotify)\.svg(?:[?#]|$)/i.test(p.image||'')}
function renderProductPage(){
  const dialog=$('product-page-content');if(!dialog)return;
  const id=Number(new URLSearchParams(location.search).get('id'));
  const p=products.find(x=>x.id===id);
  if(!p){dialog.innerHTML='<div class="product-not-found"><h1>Product unavailable</h1><p>This item could not be found.</p><a class="button" href="shop.html">Back to shop</a></div>';return}
  const images=[...new Set([...(Array.isArray(p.images)&&p.images.length?p.images:[p.image]),...Object.values(p.colorImages||{})].filter(Boolean))];
  const colors=Array.isArray(p.colors)?p.colors:[];
  const options=Array.isArray(p.optionValues)?p.optionValues:[];
  const displayOptions=options.length?(window.EuplexyOptions?.displayValues(p.optionType,options,p.category,p.subcategory)||options):[];
  let index=0,selected='',selectedOption='',quantity=1,zoomed=false;
  const sale=discountLabel(p),price=effectivePrice(p),isService=p.category==='services';
  dialog.innerHTML=`<div class="detail-shell">
    <div class="detail-topbar"><div class="detail-breadcrumb"><span>Shop</span><span aria-hidden="true">›</span><span>${esc(sectionLabel(p.category))}</span>${p.subcategory?`<span aria-hidden="true">›</span><span>${esc(p.subcategory)}</span>`:''}</div><a class="detail-back-link" href="shop.html"><span aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M20 12H4m7-7-7 7 7 7"/></svg></span> Back to shop</a></div>
    <div class="detail-layout">
      <section class="detail-media ${isLogoArtwork(p)?'network-logo':''}" aria-label="Product images">
        <div class="product-detail-gallery"><button type="button" class="gallery-retry" hidden>Retry photo</button><div class="finish-preview" hidden><span></span><small>Photo coming soon for this finish</small></div><button type="button" class="detail-image-zoom" aria-label="Enlarge product image" aria-pressed="false"><img src="${esc(images[0]||'')}" alt="${esc(p.name)} photo 1" loading="eager" decoding="async" fetchpriority="high"></button>
        ${sale?`<span class="detail-sale-badge">${esc(sale)}</span>`:''}
        ${images.length>1?`<button class="gallery-arrow previous" type="button" data-gallery="-1" aria-label="Previous image"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><button class="gallery-arrow next" type="button" data-gallery="1" aria-label="Next image"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button><span class="gallery-counter" aria-live="polite"></span>`:''}</div>
        ${images.length>1?`<div class="detail-thumbnails" role="group" aria-label="Choose product photo">${images.map((url,i)=>`<button type="button" data-thumb="${i}" aria-label="Show photo ${i+1}" aria-pressed="${i===0}"><img src="${esc(url)}" alt="" loading="eager" decoding="async" fetchpriority="auto"></button>`).join('')}</div>`:''}
        <p class="detail-image-hint">Full image shown · Tap for an optional close-up</p>
      </section>
      <section class="product-detail-copy">
        <span class="detail-kicker">Euplexy · ${esc(sectionLabel(p.category))}</span>
        <h1 id="product-detail-title">${isNetworkLogo(p)?'Mobile data bundle':esc(p.name)}</h1>
        ${p.tone?`<p class="detail-tone">${esc(p.tone)}</p>`:''}
        <div class="detail-price">${sale?`<del>${money(p.price)}</del>`:''}<strong>${configuredPrice(p)>0?money(price):'Price coming soon'}</strong>${sale?`<span class="detail-discount">${esc(sale)}</span>`:''}</div>
        ${colors.length?`<div class="color-picker detail-colors"><span>Colour <strong class="detail-selected-color">Choose a colour</strong></span><div class="color-swatches" role="group" aria-label="Available colours">${colors.map(c=>{const shade=window.EuplexyColors?.value(c);return `<button type="button" class="color-swatch ${shade?'':'unknown-color'}" data-color="${esc(c)}" aria-label="${esc(c)}" title="${esc(c)}" aria-pressed="false" ${shade?'style="--swatch:'+shade+';background-color:'+shade+'"':''}></button>`}).join('')}</div><small class="detail-color-photo-note" role="status" hidden>A matching photo has not been added for this colour.</small></div>`:''}
        ${options.length?`<div class="detail-options"><span>${esc(window.EuplexyOptions?.labels[p.optionType]||'Option')} <strong class="detail-selected-option">Choose an option</strong></span><div role="group" aria-label="Product options">${displayOptions.map(v=>options.includes(v)?`<button type="button" data-option="${esc(v)}" aria-pressed="false">${esc(v)}</button>`:`<button type="button" class="option-unavailable" disabled aria-label="${esc(v)} unavailable">${esc(v)}</button>`).join('')}</div></div>`:''}
        <section class="detail-description"><h3>About this product</h3><div class="product-description">${window.EuplexyDescription?window.EuplexyDescription.render(p.description||'Contact Euplexy for more information about this product.'):'<p>'+esc(p.description||'Contact Euplexy for more information about this product.')+'</p>'}</div></section>
      </section>
      <aside class="detail-purchase" aria-label="Purchase options">
        <div class="detail-purchase-price">${configuredPrice(p)>0?money(price):'Price coming soon'}</div>
        <p class="detail-delivery">${isService?'Digital service · Details confirmed after ordering':'Delivery across Ghana'}</p>
        <label class="detail-quantity">Quantity<select aria-label="Quantity">${Array.from({length:20},(_,i)=>`<option value="${i+1}">${i+1}</option>`).join('')}</select></label>
        <button class="detail-add" type="button" ${colors.length||options.length?'disabled':''}>Add to cart</button>
        <button class="detail-buy" type="button" ${colors.length||options.length?'disabled':''}>Buy now</button>
        <p class="detail-purchase-note">Secure checkout</p>
      </aside>
    </div></div>`;
  const gallery=dialog.querySelector('.product-detail-gallery'),image=gallery.querySelector('img'),zoom=gallery.querySelector('.detail-image-zoom');
  const thumbs=Array.from(dialog.querySelectorAll('[data-thumb]'));
  const retry=gallery.querySelector('.gallery-retry');
  const failed=new Set();
  const strip=dialog.querySelector('.detail-thumbnails');
  if(strip){
    // The eager thumbnails already request every full photo. Reuse those requests.
    strip.classList.add('is-loading');
    const reveal=()=>strip.classList.remove('is-loading');
    const timeout=setTimeout(reveal,450);
    Promise.all(thumbs.map(async (button,i)=>{
      const photo=button.querySelector('img');
      try{await photo.decode()}
      catch{
        if(!photo.naturalWidth && photo.complete){
          failed.add(i);
          button.hidden=true;
        }
      }
    })).then(()=>{clearTimeout(timeout);reveal()});
  }
  function photoError(){
    zoom.hidden=true;
    retry.hidden=false;
    failed.add(index);
  }
  if(retry)retry.onclick=()=>{image.removeAttribute('src');showImage(index)};
  const showImage=i=>{
    index=(i+images.length)%images.length;zoom.hidden=false;gallery.querySelector('.finish-preview').hidden=true;zoomed=false;zoom.classList.remove('is-zoomed');zoom.setAttribute('aria-pressed','false');zoom.setAttribute('aria-label','Enlarge product image');
    if(retry)retry.hidden=true;
    image.onerror=photoError;
    image.onload=()=>{
      failed.delete(index);
      if(thumbs[index]?.hidden){
        thumbs[index].hidden=false;
        thumbs[index].querySelector('img').src=images[index];
      }
      const ratio=image.naturalWidth/image.naturalHeight;
      if(Number.isFinite(ratio)&&ratio>0&&gallery.style)gallery.style.setProperty('--photo-ratio',String(Math.max(.8,Math.min(1.65,ratio))));
    };
    if(!images.length){photoError();return}
    if(image.getAttribute?.('src')!==images[index])image.src=images[index];
    else if(image.complete && !image.naturalWidth)photoError();
    image.alt=p.name+' photo '+(index+1);
    const counter=gallery.querySelector('.gallery-counter');if(counter)counter.textContent=(index+1)+' / '+images.length;
    dialog.querySelectorAll('[data-thumb]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.thumb)===index)));
  };
  function movePhoto(step){
    for(let offset=1;offset<=images.length;offset++){
      const next=(index+step*offset+images.length)%images.length;
      if(!failed.has(next)){showImage(next);return}
    }
    showImage(index);
  }
  showImage(0);
  zoom.onclick=()=>{zoomed=!zoomed;zoom.classList.toggle('is-zoomed',zoomed);zoom.setAttribute('aria-pressed',String(zoomed));zoom.setAttribute('aria-label',zoomed?'Reduce product image':'Enlarge product image')};
  dialog.querySelectorAll('[data-gallery]').forEach(b=>b.onclick=()=>movePhoto(Number(b.dataset.gallery)));
  dialog.querySelectorAll('[data-thumb]').forEach(b=>b.onclick=()=>showImage(Number(b.dataset.thumb)));
  dialog.onkeydown=e=>{if(images.length>1&&['ArrowLeft','ArrowRight'].includes(e.key)&&e.target.closest('.detail-media')){e.preventDefault();movePhoto(e.key==='ArrowLeft'?-1:1)}};
  const updateSelection=()=>{
    const ready=(!colors.length||!!selected)&&(!options.length||!!selectedOption)&&configuredPrice(p,selectedOption)>0;
    dialog.querySelectorAll('.detail-add,.detail-buy').forEach(b=>b.disabled=!ready);
    const currentPrice=effectivePrice(p,selectedOption);
    dialog.querySelector('.detail-purchase-price').textContent=configuredPrice(p,selectedOption)>0?money(currentPrice):'Price coming soon';
    dialog.querySelector('.detail-price strong').textContent=configuredPrice(p,selectedOption)>0?money(currentPrice):'Price coming soon';
    const original=dialog.querySelector('.detail-price del');
    if(original)original.textContent=money(p.optionPrices&&Object.hasOwn(p.optionPrices,selectedOption)?p.optionPrices[selectedOption]:p.price);
  };
  dialog.querySelectorAll('[data-color]').forEach(button=>button.onclick=()=>{
    selected=button.dataset.color;
    dialog.querySelectorAll('[data-color]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    dialog.querySelector('.detail-selected-color').textContent=selected;
    const photo=p.colorImages&&Object.hasOwn(p.colorImages,selected)?p.colorImages[selected]:'';
    if(photo&&images.includes(photo)){showImage(images.indexOf(photo))}else{if(retry)retry.hidden=true;zoom.hidden=true;const preview=gallery.querySelector('.finish-preview');preview.hidden=false;preview.style.setProperty('--finish-color',window.EuplexyColors?.value(selected)||'#aaa');preview.querySelector('span').textContent=selected;}
    const note=dialog.querySelector('.detail-color-photo-note');if(note)note.hidden=!!photo;
    updateSelection();
  });
  dialog.querySelectorAll('[data-option]').forEach(button=>button.onclick=()=>{
    selectedOption=button.dataset.option;
    dialog.querySelectorAll('[data-option]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    dialog.querySelector('.detail-selected-option').textContent=selectedOption;
    updateSelection();
  });
  dialog.querySelector('.detail-quantity select').onchange=e=>{quantity=Number(e.target.value)};
  const purchase=checkout=>{
    if(!addToCart(p.id,selected,quantity,false,selectedOption))return;
    if(checkout){$('open-cart').click();showCheckout=true;checkoutNotice='';completedOrder=null;renderCart()}
  };
  dialog.querySelector('.detail-add').onclick=()=>purchase(false);
  dialog.querySelector('.detail-buy').onclick=()=>purchase(true);
  if(p.optionType==='volume'&&options.length===1){
    dialog.querySelector('[data-option]')?.onclick();
  }
  const requestedColour=new URLSearchParams(location.search).get('colour');
  if(requestedColour&&colors.includes(requestedColour)){const button=[...dialog.querySelectorAll('[data-color]')].find(b=>b.dataset.color===requestedColour);if(button)button.onclick()}
  document.title=p.name+' — Euplexy';
}
function revealFirstPhotos(){
  const grid=$('category-sections').querySelector('.product-grid');
  if(!grid)return;
  const photos=Array.from(grid.querySelectorAll('img[loading="eager"]'));
  if(!photos.length)return;
  grid.classList.add('photos-pending');
  const reveal=()=>grid.classList.remove('photos-pending');
  const timer=setTimeout(reveal,450);
  Promise.allSettled(photos.map(photo=>photo.decode?.())).then(()=>{clearTimeout(timer);reveal()});
}
function bindTilt(){revealFirstPhotos();if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;document.querySelectorAll('.product-card').forEach(el=>{el.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const r=el.getBoundingClientRect();el.style.setProperty('--tilt-x',`${-((e.clientY-r.top)/r.height-.5)*7}deg`);el.style.setProperty('--tilt-y',`${((e.clientX-r.left)/r.width-.5)*9}deg`)});el.addEventListener('pointerleave',()=>{el.style.setProperty('--tilt-x','0deg');el.style.setProperty('--tilt-y','0deg')})})}
let cartNoticeTimer;
function cartNotice(message){
  let notice=$('cart-notice');
  if(!notice){notice=document.createElement('div');notice.id='cart-notice';notice.className='cart-notice';notice.setAttribute('role','status');document.body.append(notice)}
  notice.replaceChildren();
  const icon=document.createElement('span');icon.className='cart-notice-icon';icon.setAttribute('aria-hidden','true');
  icon.innerHTML='<svg viewBox="0 0 24 24" fill="none"><path d="m5 12 4 4L19 6" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const text=document.createElement('span');text.textContent=message;notice.append(icon,text);
  notice.classList.add('is-visible');clearTimeout(cartNoticeTimer);
  cartNoticeTimer=setTimeout(()=>notice.classList.remove('is-visible'),2400);
}
function clearPurchasedCart(snapshot){
  if(!Array.isArray(snapshot))return;
  for(const bought of snapshot){
    const row=cart.find(x=>Number(x.id)===Number(bought.id)&&(x.color||'')===(bought.color||'')&&(x.option||'')===(bought.option||''));
    if(row)row.quantity=Math.max(0,Number(row.quantity)-Number(bought.quantity||0));
  }
  cart=cart.filter(x=>x.quantity>0);persist(CART_KEY,cart);activePromo=null;promoMessage='';renderCart();
}
function addToCart(id,color='',quantity=1,openCart=false,option=''){
  const p=products.find(x=>x.id===Number(id));if(!p||!Number.isInteger(quantity)||quantity<1||quantity>20)return false;
  if(configuredPrice(p,option)<=0)return false;
  if(p.colors?.length&&!p.colors.includes(color)){if(openCart)openProductDetails(id);return false}
  if(p.optionType?!p.optionValues?.includes(option):!!option){if(openCart)openProductDetails(id);return false}
  const row=cart.find(x=>x.id===p.id&&(x.color||'')===color&&(x.option||'')===option);
  if(row){if(row.quantity+quantity>20)return false;row.quantity+=quantity}else cart.push({id:p.id,quantity,color,option});
  persist(CART_KEY,cart);renderCart();
  if(openCart){$('cart-overlay').hidden=false;document.body.classList.add('cart-open')}
  else cartNotice('Added to Euplexy Cart');
  return true;
}
// The assistant uses the same catalogue, cart and checkout as the storefront.
window.EuplexyShopping={
  async catalogue(){
    const list=await window.EuplexySupabase.listProducts();
    products=list;renderProducts();renderCart();
    return list.map(p=>({...p,displayPrice:effectivePrice(p),sectionLabel:sectionLabel(p.category)}));
  },
  add:(id,color,quantity,option)=>addToCart(id,color||'',quantity,false,option||''),
  price:(id,option)=>effectivePrice(products.find(p=>p.id===Number(id)),option),
  cart:()=>cart.map(row=>{const p=products.find(x=>x.id===row.id);return p?{
    name:p.name,image:p.image,colorImages:p.colorImages,color:row.color||'',option:row.option||'',quantity:row.quantity,price:effectivePrice(p,row.option)}:null}).filter(Boolean),
  checkout(){
    if(!cart.length)return false;
    showCheckout=true;completedOrder=null;checkoutNotice='';checkoutAuthMode='login';
    renderCart();$('cart-overlay').hidden=false;document.body.classList.add('cart-open');return true;
  }
};
function checkoutStrip(){
  const count=cartCount();
  return `<div class="checkout-strip"><button type="button" id="back-to-bag">Edit cart</button><span>${count} ${count===1?'item':'items'}</span><strong>${money(subtotal())}</strong></div>`;
}
function renderCheckoutAccess(){const content=$('cart-content');const tabs=`<div class="checkout-auth-tabs"><button type="button" data-auth-mode="login" class="${checkoutAuthMode==='login'?'active':''}">Log in</button><button type="button" data-auth-mode="signup" class="${checkoutAuthMode==='signup'?'active':''}">Create account</button></div>`;let form='';if(checkoutAuthMode==='signup')form=`<form class="checkout-auth-form" id="checkout-auth-form"><label>Full name<input name="name" required autocomplete="name"></label><label>Email address<input name="email" type="email" required autocomplete="email"></label><label>Password (12 characters minimum)<input name="password" type="password" minlength="12" required autocomplete="new-password"></label><label>Confirm password<input name="confirm" type="password" minlength="12" required autocomplete="new-password"></label><button class="button" type="submit">Create account</button><p class="account-help">We’ll email a verification link before your first sign-in.</p></form>`;else if(checkoutAuthMode==='forgot')form=`<form class="checkout-auth-form" id="checkout-auth-form"><label>Email address<input name="email" type="email" required autocomplete="email"></label><button class="button" type="submit">Send password reset link</button><button class="account-text-button" type="button" data-auth-mode="login">Back to login</button><p class="account-help">We’ll email a secure password reset link.</p></form>`;else if(checkoutAuthMode==='verify')form=`<form class="checkout-auth-form" id="checkout-auth-form"><label>Email address<input name="email" type="email" value="${esc(checkoutVerifyEmail)}" readonly required></label><label>Verification code<input name="code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" required></label><button class="button" type="submit">Verify email</button><button class="account-text-button" type="button" data-resend-signup>Resend email</button><p data-signup-message role="status">Enter the code if provided, or open the verification link in your email.</p><button class="account-text-button" type="button" data-auth-mode="login">Back to login</button></form>`;else form=`<form class="checkout-auth-form" id="checkout-auth-form"><label>Email address<input name="email" type="email" required autocomplete="username"></label><label>Password<input name="password" type="password" required autocomplete="current-password"></label><button class="button" type="submit">Continue</button><div class="checkout-auth-links"><button class="account-text-button" type="button" data-auth-mode="forgot">Forgot password?</button></div></form>`;content.innerHTML=`<div class="checkout-auth">${checkoutStrip()}<h3>${({login:'Sign in to continue',signup:'Create your account',forgot:'Reset your password',verify:'Check your email'})[checkoutAuthMode]}</h3>${['login','signup'].includes(checkoutAuthMode)?tabs:''}${checkoutNotice?`<p class="auth-notice" role="status">${esc(checkoutNotice)}</p>`:''}${form}</div>`}
async function handleCheckoutAuth(form){const data=Object.fromEntries(new FormData(form).entries());checkoutNotice='';try{if(checkoutAuthMode==='login'){currentCustomer=await window.EuplexyAccounts.login(data)}else if(checkoutAuthMode==='signup'){if(data.password!==data.confirm)throw new Error('The passwords do not match.');const result=await window.EuplexyAccounts.register(data);currentCustomer=result.user;if(result.needsConfirmation){currentCustomer=null;checkoutVerifyEmail=data.email;checkoutAuthMode='verify';checkoutNotice='Check your email to verify your account.';renderCheckoutAccess();return}}else if(checkoutAuthMode==='verify'){currentCustomer=await window.EuplexyAccounts.verifySignup(data);checkoutAuthMode='login'}else{await window.EuplexyAccounts.resetPassword({email:data.email});currentCustomer=null;checkoutNotice='If an account uses that email, a password reset link is on its way.';renderCheckoutAccess();return}renderCart()}catch(error){checkoutNotice=error.message||'Could not complete account access.';renderCheckoutAccess()}}function renderCart(){const count=cartCount();$('cart-count').textContent=count;$('cart-count').hidden=!count;const content=$('cart-content');$('drawer-title').textContent=showCheckout?'Checkout':`Your cart (${count})`;if(completedOrder){content.innerHTML=`<div class="empty-cart"><div class="order-check">✓</div><h3 class="serif order-title">Order saved securely</h3><p>Your order has not been paid. Continue to WhatsApp to send the order details to Euplexy.</p><a class="button" href="${esc(completedOrder.whatsappUrl)}" target="_blank" rel="noopener">Continue to WhatsApp <span>↗</span></a><button class="chip keep-shopping" id="keep-shopping">Continue shopping</button></div>`;return}if(showCheckout&&!currentCustomer){renderCheckoutAccess();return}if(showCheckout){const {physical,services}=checkoutKinds();
const phone=(name,label)=>`<label>${label}<input type="tel" name="${name}" autocomplete="tel" required maxlength="18" pattern="(?:[+]233|0)(?: *[0-9]){9}" title="Enter a Ghana number, e.g. 024 123 4567" placeholder="024 123 4567"></label>`;
content.innerHTML=`<div class="checkout-heading"><span class="eyebrow">Secure checkout</span><h3 class="serif">${physical?'Delivery &amp; payment':'Subscription &amp; payment'}</h3></div>
<form class="checkout-form" id="checkout-form"><div class="checkout-fields">
${physical?`<label>Full name<input name="name" required minlength="2" maxlength="120" autocomplete="name" value="${esc(currentCustomer.name||'')}"></label>
${phone('phone','Contact number')}
<label>Delivery method<select name="fulfilment" required>
<option value="delivery">Delivery across Ghana · GH₵40</option>
<option value="in_person">In-person handover · Free</option></select></label>
<div class="shipping-fields"><label>Region<select name="region" required><option value="">Choose your region</option>${['Greater Accra','Ashanti','Central','Eastern','Western','Western North','Volta','Oti','Northern','Savannah','North East','Upper East','Upper West','Bono','Bono East','Ahafo'].map(x=>`<option>${x}</option>`).join('')}</select></label>
<div class="address-field-wrap"><label class="checkout-address">Town or area<input name="address" required minlength="2" maxlength="145" placeholder="Search or type your location" autocomplete="off"></label></div>
<label>Landmark or exact location<input name="landmark" required maxlength="95" placeholder="Street, building or nearby landmark"></label></div>
<p class="checkout-secure-note" id="handover-note" hidden>We’ll call you to agree on a meeting point and time. No courier fee applies.</p>`:
`<input type="hidden" name="name" value="${esc(currentCustomer.name?.trim()?.length>=2?currentCustomer.name:'Euplexy customer')}"><input type="hidden" name="fulfilment" value="digital">`}
${services?`${phone(physical?'service_phone':'phone','Subscription number')}<p class="checkout-secure-note">We’ll use this Ghana number for all services in this order.</p>`:''}
</div><div id="checkout-rewards"></div><div class="promo-entry"><label for="checkout-promo">Voucher code</label><div><input id="checkout-promo" maxlength="24" placeholder="Enter voucher" value="${esc(activePromo?.code||'')}"><button type="button" id="apply-promo">Apply</button></div><p class="promo-feedback ${promoMessage?'shown':''}" id="promo-feedback">${esc(promoMessage)}</p></div><div class="order-summary"><div><span>Subtotal</span><strong>${money(subtotal())}</strong></div>${activePromo?`<div class="discount-row"><span>Voucher · ${esc(activePromo.code)}</span><strong>− ${money(promoDiscount())}</strong></div>`:''}${physical?`<div class="delivery-line"><span>Delivery</span><strong>${money(40)}</strong></div>`:''}<div class="summary-total" aria-live="polite"><span>Total</span><strong>${money(checkoutTotal(physical?'delivery':'digital'))}</strong></div></div><button class="button pay-button" type="submit">Pay with Paystack</button><p class="checkout-secure-note">You will be redirected to Paystack to pay securely. Your order is confirmed after payment verification.</p><button class="chip" type="button" id="manual-payment">Arrange payment with Euplexy</button><button class="chip back-to-bag" type="button" id="back-to-bag">Back to cart</button></form>`;if(!activePromo)window.EuplexyInvites?.rewards($('checkout-rewards'),true);return}if(!cart.length){content.innerHTML='<div class="empty-cart">Your cart is empty.<br><a class="button" href="shop.html" id="browse-products" style="margin-top:20px">Explore the collection</a></div>';return}content.innerHTML=cart.map((row,index)=>{const p=products.find(x=>x.id===row.id);if(!p)return '';return `<div class="cart-line"><img src="${esc(p.colorImages&&Object.hasOwn(p.colorImages,row.color||'')?p.colorImages[row.color]:p.image)}" alt="${esc(p.name)}"><div><h3>${esc(p.name)}</h3><span>${money(effectivePrice(p,row.option))} · ${esc([row.color,row.option].filter(Boolean).join(' · ')||p.tone||'')}</span><div class="qty"><button data-qty="${index}" data-delta="-1" aria-label="Decrease quantity">−</button><span>${row.quantity}</span><button data-qty="${index}" data-delta="1" aria-label="Increase quantity">+</button></div></div><strong>${money(effectivePrice(p,row.option)*row.quantity)}</strong></div>`}).join('')+`<div class="cart-total"><span>Subtotal</span><strong>${money(subtotal())}</strong></div><p class="cart-note">${checkoutKinds().physical?'Choose nationwide delivery or in-person handover at checkout.':'Enter your subscription number at checkout.'}</p><button class="button cart-checkout" id="go-checkout">Continue to checkout</button><button class="chip keep-shopping" id="keep-shopping">Keep shopping</button><button class="account-text-button clear-cart" id="clear-cart" type="button"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3m-9 0 1 13h10l1-13M10 10v7m4-7v7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>Clear cart</button>`}
function checkoutKinds(){
  const categories=cart.map(row=>products.find(p=>p.id===row.id)?.category);
  return {physical:categories.some(c=>c!=='services'),services:categories.includes('services')};
}
function checkoutTotal(method){
  return Math.max(0,subtotal()-promoDiscount())+(method==='delivery'?40:0);
}
function fulfilmentDetails(data){
  const method=data.get('fulfilment');
  const address=method==='delivery'?[data.get('address'),data.get('landmark')].map(v=>String(v||'').trim()).join(' · '):'';
  return {method,address,servicePhone:data.get('service_phone')||(method==='digital'?data.get('phone'):'')};
}
function refreshDelivery(form){
  const fields=form?.querySelector('.shipping-fields');
  if(!fields)return;
  const method=form.elements.fulfilment.value,delivery=method==='delivery';
  fields.hidden=!delivery;
  fields.querySelectorAll('input,select').forEach(field=>field.disabled=!delivery);
  form.querySelector('#handover-note').hidden=delivery;
  form.querySelector('.delivery-line span').textContent=delivery?'Delivery':'In-person handover';
  form.querySelector('.delivery-line strong').textContent=delivery?money(40):'Free';
  form.querySelector('.summary-total strong').textContent=money(checkoutTotal(method));
}
document.addEventListener('change',event=>{
  if(event.target.matches('#checkout-form [name="fulfilment"]'))refreshDelivery(event.target.form);
});
async function applyVoucher(){const form=$('checkout-form'),values=form?Object.fromEntries(new FormData(form).entries()):{},code=$('checkout-promo').value.trim().toUpperCase(),button=$('apply-promo');if(!button||button.disabled)return;button.disabled=true;let promo=null;try{promo=await window.EuplexySupabase.previewVoucher(code)}catch{promoMessage='Could not check the voucher. Please try again.'}if(!promo){activePromo=null;if(!promoMessage||promoMessage==='Voucher applied.')promoMessage='Voucher not found or currently paused.'}else if(!promoBase(promo)){activePromo=null;promoMessage='This voucher does not apply to your cart.'}else{activePromo=promo;promoMessage='Voucher applied.'}renderCart();const next=$('checkout-form');if(next)Object.entries(values).forEach(([name,value])=>{const field=next.elements.namedItem(name);if(field)field.value=String(value)});refreshDelivery(next)}
async function saveOrder(form){try{if(!currentCustomer?.id)throw new Error('Log in before placing an order.');const customer={name:String(form.get('name')).trim(),email:String(currentCustomer.email).trim(),phone:String(form.get('phone')).trim(),region:String(form.get('region')||''),...fulfilmentDetails(form)};const lines=cart.map(row=>{const p=products.find(x=>x.id===row.id);return{productId:p.id,name:p.name+(row.color?' · '+row.color:'')+(row.option?' · '+row.option:''),quantity:row.quantity,unitPrice:effectivePrice(p,row.option)}});const order=await window.EuplexySupabase.placeOrder({name:customer.name,phone:customer.phone,region:customer.region,address:customer.address,method:customer.method,servicePhone:customer.servicePhone,items:cart,voucherCode:activePromo?.code||''});const id=order.order_number,total=Number(order.total);const text=[`EUPLEXY ORDER ${id}`,...lines.map(x=>`${x.name} × ${x.quantity} — ${money(x.unitPrice*x.quantity)}`),`Total: ${money(total)}`,`Name: ${customer.name}`,`Email: ${customer.email}`,`Phone: ${customer.phone}`,customer.method==='delivery'?'Delivery · GH₵40':customer.method==='in_person'?'In-person handover':'',customer.servicePhone?'Subscription: '+customer.servicePhone:'',customer.region?`Region: ${customer.region}`:'',customer.address?`Location: ${customer.address}`:''].filter(Boolean).join('\n');completedOrder={id,status:order.status,total,customer,items:lines,voucher:activePromo?.code||'',createdAt:new Date().toISOString(),whatsappUrl:`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`};cart=[];persist(CART_KEY,cart);activePromo=null;promoMessage='';showCheckout=false;checkoutNotice='';renderCart()}catch(error){alert(`Order could not be saved: ${error.message||'Please try again.'}`)}}if($('category-sections'))$('category-sections').addEventListener('click',e=>{const filter=e.target.closest('[data-filter]');if(filter){subcategoryFilters[filter.dataset.filter]=filter.dataset.value;renderProducts();return}const add=e.target.closest('[data-add]');if(add){addToCart(add.dataset.add);return}});
if($('category-sections'))$('category-sections').addEventListener('click',e=>{const view=e.target.closest('[data-view]');if(view)openProductDetails(view.dataset.view,view.dataset.colour||'')});
if($('category-list'))$('category-list').addEventListener('click',e=>{const b=e.target.closest('[data-category]');if(b){category=b.dataset.category;renderProducts()}});
if($('search')&&$('product-page-content')){
  const searchShop=()=>{const url=new URL('shop.html',document.baseURI);url.searchParams.set('q',$('search').value.trim());window.location.assign(url.href)};
  $('search-submit').addEventListener('click',searchShop);
  $('search').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();searchShop()}});
}else if($('search'))$('search').addEventListener('input',renderProducts);
if($('search-submit')&&!$('product-page-content'))$('search-submit').addEventListener('click',()=>{const results=$('category-sections');if(results)results.scrollIntoView({behavior:'smooth',block:'start'})});
document.querySelectorAll('.nav-dropdown-toggle').forEach(button=>button.addEventListener('click',()=>{const menu=button.closest('.nav-dropdown'),open=menu.classList.toggle('is-open');button.setAttribute('aria-expanded',String(open))}));
$('open-cart').addEventListener('click',()=>{$('cart-overlay').hidden=false;document.body.classList.add('cart-open');showCheckout=false;completedOrder=null;renderCart()});
$('close-cart').addEventListener('click',()=>{$('cart-overlay').hidden=true;document.body.classList.remove('cart-open')});
$('cart-overlay').addEventListener('click',e=>{if(e.target.id==='cart-overlay'){e.currentTarget.hidden=true;document.body.classList.remove('cart-open')}});
$('cart-content').addEventListener('click',e=>{const mode=e.target.closest('[data-auth-mode]');if(mode){checkoutAuthMode=mode.dataset.authMode;checkoutNotice='';renderCheckoutAccess();return}const qty=e.target.closest('[data-qty]');if(qty){const row=cart[Number(qty.dataset.qty)];if(row)row.quantity=Math.min(20,row.quantity+Number(qty.dataset.delta));cart=cart.filter(x=>x.quantity>0);persist(CART_KEY,cart);renderCart();return}if(e.target.closest('#clear-cart')){if(confirm('Remove all items from your cart?')){cart=[];persist(CART_KEY,cart);activePromo=null;promoMessage='';renderCart()}return}if(e.target.closest('#apply-promo')){applyVoucher();return}if(e.target.closest('#go-checkout')){showCheckout=true;checkoutNotice='';completedOrder=null;renderCart();return}if(e.target.closest('#back-to-bag')){showCheckout=false;renderCart();return}if(e.target.closest('#keep-shopping,#browse-products')){$('cart-overlay').hidden=true;document.body.classList.remove('cart-open');completedOrder=null;showCheckout=false;renderCart()}});
$('cart-content').addEventListener('submit',e=>{if(e.target.id==='checkout-auth-form'){e.preventDefault();handleCheckoutAuth(e.target);return}if(e.target.id==='checkout-form'){e.preventDefault();saveOrder(new FormData(e.target))}});
$('cart-content').addEventListener('input',e=>{if(e.target.id==='checkout-promo')promoMessage=''});
const hero=document.querySelector('.hero-visual');if(hero&&!matchMedia('(prefers-reduced-motion: reduce)').matches){hero.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const r=hero.getBoundingClientRect();hero.style.setProperty('--tilt-x',`${-((e.clientY-r.top)/r.height-.5)*5}deg`);hero.style.setProperty('--tilt-y',`${((e.clientX-r.left)/r.width-.5)*8}deg`)});hero.addEventListener('pointerleave',()=>{hero.style.setProperty('--tilt-x','0deg');hero.style.setProperty('--tilt-y','0deg')})}
window.addEventListener('storage',e=>{if(e.key===PRODUCT_KEY){products=read(PRODUCT_KEY,DEFAULT_PRODUCTS);renderProducts()}if(e.key===SETTINGS_KEY){settings={...DEFAULT_SETTINGS,...read(SETTINGS_KEY,{})};applySections(settings.sections);renderSettings();renderProducts()}if(e.key===PROMO_KEY){promos=read(PROMO_KEY,[])}if(e.key===ORDER_KEY){orders=read(ORDER_KEY,[])}});
async function connectStoreBackend(){try{const [cloudProducts,cloudSettings,customer]=await Promise.all([window.EuplexySupabase.listProducts(),window.EuplexySupabase.getSettings(),Promise.resolve(window.EuplexyAccounts.ready).then(()=>window.EuplexyAccounts.current())]);currentCustomer=customer;products=cloudProducts.filter(isStorefrontProduct);cart=cart.filter(row=>products.some(p=>p.id===Number(row.id)&&configuredPrice(p,row.option)>0));persist(CART_KEY,cart);renderProductPage();promos=[];if(cloudSettings)settings={...DEFAULT_SETTINGS,...cloudSettings};applySections(settings.sections);renderSettings();renderProducts();renderCart()}catch(error){console.error('Euplexy store data could not be refreshed.',error);if($('product-page-content'))$('product-page-content').innerHTML='<div class="product-not-found"><h1>Product details unavailable</h1><p>Please refresh to try again.</p><a class="button" href="shop.html">Back to shop</a></div>';const host=$('category-sections');if(host){const note=document.createElement('p');note.className='backend-status';note.textContent='Products are temporarily unavailable. Please refresh the page to try again.';host.before(note)}}}
if($('search'))$('search').value=new URLSearchParams(location.search).get('q')?.slice(0,300)||'';
renderSettings();renderProducts();renderCart();
window.euplexyCatalogueReady=connectStoreBackend().then(()=>{
  hideLoader();
  window.EuplexyCatalogueSync.watch({onChange:(list,cloudSettings)=>{
    const next=list.filter(isStorefrontProduct);
    const changed=JSON.stringify(next)!==JSON.stringify(products);
    if(!changed && (!cloudSettings || JSON.stringify({...DEFAULT_SETTINGS,...cloudSettings})===JSON.stringify(settings)))return;
    products=next;
    if(cloudSettings){settings={...DEFAULT_SETTINGS,...cloudSettings};applySections(settings.sections);renderSettings()}
    renderProducts();
    if(changed){
      if($('product-page-content'))renderProductPage();
      // Leave checkout input and an open cart intact during background refresh.
      if($('cart-overlay')?.hidden)renderCart();
    }
  }});
});
const cartQuery=new URLSearchParams(location.search);
if(cartQuery.get('cart')==='1'){
  cartQuery.delete('cart');history.replaceState(null,'',location.pathname+(cartQuery.size?'?'+cartQuery:'')+location.hash);
  $('open-cart').click();
}
const loader=$('site-loader');document.body.setAttribute('aria-busy','true');let loaderDone=false;function hideLoader(){if(loaderDone)return;loaderDone=true;setTimeout(()=>{loader.classList.add('is-hidden');document.body.removeAttribute('aria-busy');setTimeout(()=>loader.remove(),700)},60)}setTimeout(hideLoader,1500);
