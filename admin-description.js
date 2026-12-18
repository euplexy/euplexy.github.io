(()=>{
  const $=id=>document.getElementById(id),field=$('product-description'),form=$('product-form');
  if(!field||!form||!window.EuplexyDescription)return;
  field.rows=12;field.maxLength=10000;
  const guides=[
    [/iphone/i,'Explore this iPhone for everyday communication, photography and apps.','Storage, model generation, condition, battery health and included accessories'],
    [/samsung/i,'Explore this Samsung phone for connected everyday use.','Model, storage, network compatibility, condition and included accessories'],
    [/infinix/i,'Explore this Infinix phone for everyday browsing, calls and entertainment.','Model, memory, storage, display and charging details'],
    [/pixel/i,'Explore this Google Pixel phone for photography and everyday Android use.','Model, storage, network compatibility and included accessories'],
    [/headphone|earbud/i,'Enjoy personal listening with these audio accessories.','Connection type, battery life, microphone and included charging accessories'],
    [/power.?bank/i,'Keep compatible devices powered while away from a socket.','Capacity, input and output ports, charging speed and included cable'],
    [/charg|cable/i,'A charging accessory for compatible devices and everyday charging setups.','Connector type, power rating, compatibility and included items'],
    [/case|cover/i,'A phone case designed to complement and help protect a compatible device.','Exact phone model, material, cutouts and available colours'],
    [/women.*fragrance/i,'Discover a fragrance for customers who enjoy a distinctive scent.','Fragrance family, scent notes, concentration and bottle size'],
    [/men.*fragrance/i,'Explore this fragrance for everyday or occasion wear.','Scent notes, fragrance family, concentration and bottle size'],
    [/unisex|perfume/i,'Explore this fragrance and its scent profile.','Top, heart and base notes, concentration and bottle size'],
    [/body mist/i,'A body mist for a lighter fragrance experience.','Scent notes, bottle size and application guidance'],
    [/women.*clothing/i,'A fashion piece for styling with everyday wardrobe favourites.','Fabric, fit, measurements, available sizes and care'],
    [/men.*clothing/i,'A versatile clothing piece for casual or coordinated outfits.','Fabric, fit, measurements, available sizes and care'],
    [/sneaker/i,'A pair of sneakers for everyday casual styling.','Upper material, sole, size chart, colour and care'],
    [/sandal/i,'A pair of sandals for relaxed everyday wear.','Strap material, sole, size chart and colour'],
    [/formal.*shoe/i,'A pair of shoes for formal and smart outfits.','Material, finish, size chart and care'],
    [/shoe/i,'A footwear option for completing your outfit.','Material, fit, size chart and colour'],
    [/bag/i,'A bag for carrying everyday essentials.','Dimensions, material, compartments and strap details'],
    [/netflix/i,'A digital Netflix subscription service.','Plan, duration, region eligibility and activation process'],
    [/spotify/i,'A digital Spotify Premium subscription service.','Plan type, duration, eligibility and activation process'],
    [/mtn.*data/i,'A mobile data bundle for eligible MTN Ghana numbers.','Available capacities, validity and delivery time'],
    [/telecel/i,'A mobile data bundle for eligible Telecel Ghana numbers.','Available capacities, validity and delivery time'],
    [/airtel|tigo/i,'A mobile data bundle for eligible AirtelTigo numbers.','Available capacities, validity and delivery time'],
    [/data/i,'A mobile data bundle for use on a supported Ghanaian network.','Network, capacities, validity and fulfilment details'],
    [/boost/i,'A request-based gaming service with an agreed scope.','Game, target, timing and applicable account rules'],
    [/console|gaming/i,'A gaming product for compatible entertainment setups.','Platform, model, condition, included items and compatibility'],
    [/accessories/i,'An accessory to complement your everyday setup.','Material, compatibility, dimensions and included items']
  ];
  const fallback={
    phones:['Explore this phone for everyday mobile use.','Model, storage, condition and included accessories'],
    'phone-accessories':['An accessory for a compatible phone setup.','Compatibility, material, connection and included items'],
    perfumes:['Explore this fragrance and its scent profile.','Scent notes, concentration and bottle size'],
    fashion:['A fashion piece for your wardrobe.','Material, fit, measurements and care'],
    shoes:['A footwear option for everyday styling.','Material, size chart, fit and colour'],
    services:['A digital service available through Euplexy.','Scope, duration, eligibility and fulfilment'],
    other:['Explore this item from Euplexy.','Specifications, included items and compatibility']
  };
  let previous='',visual;
  function refresh(){
    visual?.refresh();
    const count=form.querySelector('[data-count]'),preview=form.querySelector('.description-preview');
    if(count)count.textContent=field.value.length+' / '+field.maxLength+' characters';
    if(preview)preview.innerHTML=field.value.trim()?window.EuplexyDescription.render(field.value):'<p>No description yet.</p>';
  }
  function suggest(){
    if($('product-id').value){previous='';return}
    if(field.value.trim()&&field.value!==previous)return;
    const sub=$('product-subcategory').value||'',category=$('product-category').value;
    const match=guides.find(([pattern])=>pattern.test(sub));
    const guide=match||[null,...(fallback[category]||fallback.other)];
    const name=$('product-name').value.trim();
    previous='## Overview\n'+(name?name+' is available from Euplexy. ':(!match&&sub?'Explore our '+sub+' selection. ':''))+guide[1]+'\n\n## Things to consider\nCheck '+guide[2].toLowerCase()+' when choosing this item.\n\n## Before ordering\nConfirm available options and any additional details with Euplexy.';
    field.value=previous;refresh();
  }
  const tools=document.createElement('div');tools.className='description-editor-tools';
  tools.innerHTML='<div><button type="button" class="admin-secondary" data-template>Use subsection template</button><span data-count aria-live="polite"></span></div><p>Edit each section below. Add paragraphs or bullet lists with the buttons, then preview before saving.</p><details><summary>Preview product description</summary><div class="description-preview detail-description"></div></details>';
  field.closest('label').after(tools);
  visual=window.EuplexyVisualDescription?.mount(field,refresh);
  tools.querySelector('[data-template]').onclick=()=>{
    if(field.value.trim()&&field.value!==previous&&!confirm('Replace your current description with the subsection template?'))return;
    const old=field.value;field.value='';previous='';const id=$('product-id').value;
    // Templates can also be used while editing an existing product.
    if(id)$('product-id').value='';
    try{suggest()}finally{if(id)$('product-id').value=id}
    if(!field.value)field.value=old;refresh();field.focus();
  };
  field.addEventListener('input',refresh);
  for(const id of ['product-category','product-subcategory','product-name'])$(id).addEventListener(id==='product-name'?'input':'change',()=>queueMicrotask(suggest));
  tools.querySelector('details').addEventListener('toggle',refresh);
  window.EuplexyDescriptionEditor={refresh};
  // Keep related controls together and make the long form easier to navigate.
  const groups=[
    ['1. Product basics',[$('product-name').closest('label'),$('product-category').closest('.admin-form-row'),$('product-subcategory').closest('label')],true],
    ['2. Product photos',[$('product-image-files').closest('label'),$('product-images').closest('label')],true],
    ['3. Description',[field.closest('label'),visual?.host,tools],true],
    ['4. Sizes, capacities and colours',[form.querySelector('.admin-product-options')],false],
    ['5. Pricing and extra details',[],false]
  ];
  const used=new Set(groups.flatMap(g=>g[1]).filter(Boolean));
  const remaining=[...form.children].filter(n=>!used.has(n)&&n.tagName!=='INPUT'&&n.tagName!=='BUTTON'&&n.id!=='product-submit-label');
  groups[4][1]=remaining;
  const anchor=form.querySelector('[type=submit]');
  for(const [title,nodes,open] of groups){
    const details=document.createElement('details');details.className='admin-form-section';details.open=open;
    const summary=document.createElement('summary');summary.textContent=title;details.append(summary);
    const body=document.createElement('div');body.className='admin-section-body';
    nodes.filter(Boolean).forEach(n=>body.append(n));details.append(body);form.insertBefore(details,anchor);
  }
  form.addEventListener('invalid',e=>{for(let n=e.target.parentElement;n&&n!==form;n=n.parentElement)if(n.tagName==='DETAILS')n.open=true},true);
  form.addEventListener('reset',()=>setTimeout(()=>{previous='';suggest();refresh()},0));
  window.EuplexyDescriptionEditor={refresh};
  suggest();refresh();
})();
