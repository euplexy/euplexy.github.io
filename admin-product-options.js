(()=>{
  const $=id=>document.getElementById(id),colorField=$('product-colors');
  if(!colorField)return;
  const section=document.createElement('div');section.className='admin-product-options';
  section.innerHTML=`<h3>Sizes and capacities</h3>
    <label class="admin-field"><span>Option type</span><select id="option-type">
      <option value="">No size or capacity</option><option value="shoe_size">Shoe size</option>
      <option value="volume">Perfume volume</option><option value="storage">Phone storage</option>
      <option value="data">Data bundle</option><option value="custom">Clothing size / custom option</option>
    </select></label>
    <p>Tick available options. Leave others unticked to show them crossed out. Optional prices override the base price. Set a price to 0 to keep that option unavailable for purchase.</p>
    <div id="option-rows" class="option-rows"></div>
    <div class="admin-inline-add"><input id="custom-option" placeholder="Add another size or capacity" maxlength="60"><button type="button" class="admin-secondary" id="add-option">Add option</button></div>
    <h3>Colours and photos</h3><p>Add each colour separately, then upload its matching photo or paste an image URL.</p>
    <div id="color-photo-rows"></div><button type="button" class="admin-secondary" id="add-color">+ Add colour</button>`;
  colorField.closest('label').after(section);colorField.closest('label').style.display='none';
  const rows=$('color-photo-rows'),options=$('option-rows'),api=window.EuplexyOptions;
  let editing=false,autoType='';
  function optionRow(value,checked=false,price='',custom=false){
    const row=document.createElement('div');row.className='option-row';row.dataset.value=value;
    const label=document.createElement('label'),check=document.createElement('input');check.type='checkbox';check.checked=checked;
    const name=document.createElement('span');name.textContent=value;label.append(check,name);
    const cost=document.createElement('input');cost.type='number';cost.min='0';cost.step='0.01';cost.placeholder='Base price';cost.value=price;cost.setAttribute('aria-label',value+' price');
    const sync=()=>{cost.disabled=!check.checked;row.classList.toggle('is-unavailable',!check.checked)};check.onchange=sync;sync();
    row.append(label,cost);
    if(custom){const remove=document.createElement('button');remove.type='button';remove.textContent='Remove';remove.className='admin-text-remove';remove.onclick=()=>row.remove();row.append(remove)}
    options.append(row);
  }
  function renderOptions(type,available=[],prices={}){
    options.replaceChildren();$('custom-option').disabled=!type;$('add-option').disabled=!type;
    if(!type)return;
    const category=$("product-category").value,sub=$("product-subcategory").value;
    const preset=api.presetFor(type,category,sub);
    for(const value of api.displayValues(type,available,category,sub))optionRow(value,available.includes(value),prices[value]??'',!preset.includes(value));
  }
  function addOption(){
    const field=$('custom-option'),value=field.value.trim();
    if(!value)return;
    if([...options.children].some(r=>r.dataset.value.toLowerCase()===value.toLowerCase())){field.setCustomValidity('This option already exists.');field.reportValidity();return}
    if(options.children.length>=60)return;
    optionRow(value,true,'',true);field.value='';field.setCustomValidity('');
  }
  $('add-option').onclick=addOption;$('custom-option').oninput=e=>e.target.setCustomValidity('');
  $('custom-option').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();addOption()}};
  function syncColors(){
    colorField.value=[...rows.children].map(r=>r.querySelector('.color-name').value.trim()).filter(Boolean).join(', ');
  }
  function colorRow(name='',url=''){
    const row=document.createElement('div');row.className='color-photo-row';
    row.innerHTML='<label class="admin-field"><span>Colour name</span><input class="color-name" maxlength="60" placeholder="e.g. Black"></label><label class="admin-field"><span>Photo URL</span><input type="url" placeholder="https://…"></label><label class="admin-field"><span>Or upload a photo</span><input type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif"></label><img class="color-photo-preview" alt="Colour photo preview" hidden><button type="button" class="admin-text-remove">Remove colour</button>';
    const nameInput=row.querySelector('.color-name'),urlInput=row.querySelector('[type=url]'),file=row.querySelector('[type=file]'),preview=row.querySelector('img');
    nameInput.value=name;urlInput.value=url;let objectUrl='';
    function refresh(){
      if(objectUrl){URL.revokeObjectURL(objectUrl);objectUrl=''}
      if(file.files[0])objectUrl=URL.createObjectURL(file.files[0]);
      const src=objectUrl||(['https://','http://'].some(prefix=>urlInput.value.trim().toLowerCase().startsWith(prefix))?urlInput.value.trim():'');
      preview.hidden=!src;if(src)preview.src=src;else preview.removeAttribute('src');
    }
    nameInput.oninput=syncColors;urlInput.oninput=refresh;file.onchange=refresh;
    row.querySelector('button').onclick=()=>{if(objectUrl)URL.revokeObjectURL(objectUrl);row.remove();syncColors()};
    rows.append(row);refresh();syncColors();
  }
  $('add-color').onclick=()=>{if(rows.children.length<30)colorRow()};
  function typeFor(category,sub=''){
    return category==='shoes'||(category==='fashion'&&/shoe/i.test(sub))?'shoe_size':
      category==='fashion'&&/clothing/i.test(sub)?'custom':category==='perfumes'?'volume':
      category==='phones'?'storage':category==='services'&&/data|mtn|telecel|airteltigo/i.test(sub)?'data':'';
  }
  function setProduct(p={}){
    editing=!!p.id;autoType=typeFor(p.category,p.subcategory);
    const type=p.optionType||(!p.id?autoType:'');
    $('option-type').value=type;renderOptions(type,p.optionValues||[],p.optionPrices||{});
    for(const img of rows.querySelectorAll('img'))if(img.src.startsWith('blob:'))URL.revokeObjectURL(img.src);
    rows.replaceChildren();
    for(const c of p.colors||[])colorRow(c,p.colorImages?.[c]||'');
    syncColors();
  }
  function suggest(){
    if(editing||$('product-id').value)return;
    const type=typeFor($('product-category').value,$('product-subcategory').value);
    if(type===autoType&&type!=='custom')return;
    autoType=type;$('option-type').value=type;renderOptions(type);
  }
  $('option-type').onchange=()=>{autoType=$('option-type').value;renderOptions(autoType)};
  $('product-category').addEventListener('change',()=>queueMicrotask(suggest));
  $('product-subcategory').addEventListener('change',()=>queueMicrotask(suggest));
  async function read(){
    const type=$('option-type').value,values=[],prices=Object.create(null),images=Object.create(null),seen=new Set();
    for(const row of options.children){
      const check=row.querySelector('[type=checkbox]'),cost=row.querySelector('[type=number]');
      if(!check.checked)continue;
      values.push(row.dataset.value);
      if(cost.value){const n=Number(cost.value);if(!Number.isFinite(n)||n<0)throw new Error('Enter a valid option price.');prices[row.dataset.value]=n}
    }
    if(type&&!values.length)throw new Error('Tick at least one available size or capacity.');
    for(const row of rows.children){
      const color=row.querySelector('.color-name').value.trim(),url=row.querySelector('[type=url]').value.trim(),file=row.querySelector('[type=file]').files[0];
      if(!color){if(url||file)throw new Error('Give each colour photo a colour name.');continue}
      if(seen.has(color.toLowerCase()))throw new Error('Use unique colour names.');seen.add(color.toLowerCase());
      if(url){const parsed=new URL(url);if(!['http:','https:'].includes(parsed.protocol))throw new Error('Use an HTTP or HTTPS image URL.');images[color]=url}
      if(file){if(!['image/jpeg','image/png','image/webp','image/gif','image/avif'].includes(file.type)||file.size>8388608)throw new Error('Choose an image up to 8 MB.');images[color]=(await window.EuplexySupabase.uploadProductImages([file]))[0]}
    }
    syncColors();return {optionType:type,optionValues:type?values:[],optionPrices:type?prices:{},colorImages:images};
  }
  setProduct();window.EuplexyProductEditor={setProduct,read};
})();
