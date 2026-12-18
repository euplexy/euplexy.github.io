(()=>{
  const $=id=>document.getElementById(id), colorField=$('product-colors');
  if(!colorField)return;
  const section=document.createElement('div');section.className='admin-product-options';
  section.innerHTML=`<h3>Product options</h3>
    <label class="admin-field"><span>Option type</span><select id="option-type">
      <option value="">No size or capacity</option><option value="shoe_size">Shoe size</option>
      <option value="volume">Perfume volume</option><option value="storage">Phone storage</option>
      <option value="data">Data bundle</option><option value="custom">Custom option</option>
    </select></label>
    <label class="admin-field"><span>Available options</span><textarea id="option-values" rows="5" placeholder="128 GB&#10;256 GB | 4500"></textarea>
      <small>One option per line. Optionally add a base price in GHS after |. Use EU or UK before shoe sizes.</small></label>
    <button class="admin-secondary" type="button" id="option-preset">Use suggested options</button>
    <h3>Colour photos</h3><p>For each colour, upload a matching photo or enter its online URL. This photo appears when the customer selects that colour.</p>
    <div id="color-photo-rows"></div>`;
  colorField.closest('label').after(section);
  const rows=$('color-photo-rows'),colors=()=>[...new Set(colorField.value.split(/[,\n]+/).map(x=>x.trim()).filter(Boolean))];
  let saved={},automatic='';
  function renderColors(){
    const previous=new Map([...rows.children].map(n=>[n.dataset.color,n]));
    const fragment=document.createDocumentFragment();
    for(const color of colors().slice(0,30)){
      let row=previous.get(color);
      if(!row){
        row=document.createElement('div');row.className='color-photo-row';row.dataset.color=color;
        const title=document.createElement('strong');title.textContent=color;row.append(title);
        const url=document.createElement('input');url.type='url';url.placeholder='https://…';url.value=Object.hasOwn(saved,color)?saved[color]:'';url.setAttribute('aria-label',color+' photo URL');row.append(url);
        const file=document.createElement('input');file.type='file';file.accept='image/jpeg,image/png,image/webp,image/gif,image/avif';file.setAttribute('aria-label','Upload '+color+' photo');row.append(file);
      }
      fragment.append(row);
    }
    rows.replaceChildren(fragment);
  }
  function setProduct(p={}){
    automatic='';
    const suggested=p.id&&!p.optionType?typeFor(p.category,p.subcategory):'';
    $('option-type').value=p.optionType||suggested;
    $('option-values').value=suggested?window.EuplexyOptions.presets[suggested].join('\n'):
      (p.optionValues||[]).map(v=>v+(p.optionPrices?.[v]!=null?' | '+p.optionPrices[v]:'')).join('\n');
    saved={...(p.colorImages||{})};rows.replaceChildren();renderColors();
  }
  async function read(){
    const type=$('option-type').value, lines=$('option-values').value.split(/\n/).map(x=>x.trim()).filter(Boolean);
    const values=[],prices=Object.create(null);
    if(type){
      if(!lines.length||lines.length>60)throw new Error('Add 1 to 60 options.');
      for(const line of lines){
        const parts=line.split('|').map(x=>x.trim()),v=parts[0];
        if(!v||v.length>60||values.some(x=>x.toLowerCase()===v.toLowerCase())||parts.length>2)throw new Error('Options must be unique and under 60 characters.');
        values.push(v);
        if(parts[1]){const n=Number(parts[1]);if(!Number.isFinite(n)||n<=0||n>999999999)throw new Error('Enter a valid option price.');prices[v]=n}
      }
    }
    const images=Object.create(null);
    for(const row of rows.children){
      const url=row.querySelector('[type=url]').value.trim(),file=row.querySelector('[type=file]').files[0];
      if(url){const parsed=new URL(url);if(!['http:','https:'].includes(parsed.protocol))throw new Error('Use an HTTP or HTTPS image URL.');images[row.dataset.color]=url}
      if(file){const uploaded=await window.EuplexySupabase.uploadProductImages([file]);images[row.dataset.color]=uploaded[0]}
      if(!images[row.dataset.color])throw new Error('Add a matching photo for '+row.dataset.color+'.');
    }
    return {optionType:type,optionValues:type?values:[],optionPrices:type?prices:{},colorImages:images};
  }
  colorField.addEventListener('input',renderColors);
  $('option-type').addEventListener('change',()=>{
    if(!$('option-type').value||$('option-values').value===automatic){$('option-values').value='';automatic=''}
  });
  $('option-preset').addEventListener('click',()=>{
    const preset=window.EuplexyOptions.presets[$('option-type').value];
    if(preset)$('option-values').value=preset.join('\n');
  });
  function typeFor(category,sub=''){
    return category==='shoes'||(category==='fashion'&&/shoe/i.test(sub))?'shoe_size':
      category==='perfumes'?'volume':category==='phones'?'storage':
      category==='services'&&/data|mtn|telecel|airteltigo/i.test(sub)?'data':'';
  }
  function suggest(){
    if($('product-id').value||($('option-values').value.trim()&&$('option-values').value!==automatic))return;
    const type=typeFor($('product-category').value,$('product-subcategory').value||'');
    automatic=type?window.EuplexyOptions.presets[type].join('\n'):'';
    $('option-type').value=type;$('option-values').value=automatic;
  }
  $('product-category').addEventListener('change',suggest);
  $('product-subcategory').addEventListener('change',suggest);
  window.EuplexyProductEditor={setProduct,read};
})();
