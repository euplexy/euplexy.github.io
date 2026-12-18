// Search locally using colour, edges and spatial layout. Customer photos stay on the device.
(()=>{
  const bar=document.querySelector('.market-search'), input=document.getElementById('search');
  const button=bar?.querySelector('.photo-search-button');
  if(!button||!input||button.dataset.ready)return;
  button.dataset.ready='true';
  const pick=document.createElement('input'),camera=document.createElement('input');
  for(const field of [pick,camera]){field.type='file';field.accept='image/*';field.hidden=true}
  camera.setAttribute('capture','environment');
  document.body.append(pick,camera);
  const dialog=document.createElement('dialog');dialog.className='photo-search-dialog';
  dialog.innerHTML='<h2>Search by photo</h2><p>Choose a product photo or take a new one. Your photo stays on this device.</p><div class="photo-search-drop">Drop an image here</div><div class="photo-search-actions"><button type="button" data-gallery>Choose photo</button><button type="button" data-camera>Take photo</button><button type="button" data-close>Cancel</button></div>';
  document.body.append(dialog);
  const notice=document.createElement('div');notice.className='photo-search-notice';notice.hidden=true;
  const status=document.createElement('span');status.setAttribute('role','status');
  const progress=document.createElement('dialog');
  progress.className='photo-search-dialog photo-progress';
  progress.setAttribute('aria-labelledby','photo-progress-title');
  progress.innerHTML=`<div class="photo-brand"><img src="public/euplexy-symbol.png" alt="">Euplexy</div>
    <div class="photo-compare"><div class="photo-frame"><img alt="Your search photo"></div>
    <div class="photo-frame" hidden><img alt="Closest catalogue match"></div></div>
    <h2 id="photo-progress-title" role="status">Searching for similar products…</h2>
    <p>Comparing your photo with our catalogue</p>
    <div class="photo-actions"><button type="button" class="photo-confirm">Search with this photo</button>
    <button type="button" class="photo-other">Change photo</button><button type="button" class="photo-cancel">Cancel</button></div>`;
  document.body.append(progress);
  const preview=progress.querySelector('.photo-frame img');
  const matchFrame=progress.querySelector('.photo-frame:last-child');
  const confirm=progress.querySelector('.photo-confirm'),other=progress.querySelector('.photo-other');
  const title=progress.querySelector('h2'),description=progress.querySelector('p');
  let activeUrl='',sampleRequest;
  function samples(){
    return sampleRequest??=fetch('public/photo-samples.json',{cache:'no-cache'})
      .then(r=>r.json()).catch(()=>({}));
  }
  function dismiss(){
    if(activeUrl)URL.revokeObjectURL(activeUrl);
    activeUrl='';
    matchFrame.hidden=true;
    progress.classList.remove('scanning');
    if(progress.open)progress.close();
    preview.removeAttribute('src');
  }
  progress.querySelector('.photo-cancel').onclick=reset;
  progress.oncancel=e=>{e.preventDefault();reset()};
  const clear=document.createElement('button');clear.type='button';clear.textContent='Clear photo search';
  notice.append(status,clear);document.getElementById('shop')?.prepend(notice);
  let generation=0;
  const cache=new Map();
  window.EuplexyPhotoSearch={results:null};
  function reset(){
    generation++;window.EuplexyPhotoSearch.results=null;notice.hidden=true;dismiss();
    pick.value=camera.value='';renderProducts();
  }
  function vector(image){
    const canvas=document.createElement('canvas');canvas.width=canvas.height=16;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#fff';ctx.fillRect(0,0,16,16);
    ctx.drawImage(image,0,0,16,16);
    return describe(ctx.getImageData(0,0,16,16).data,4);
  }
  function describe(data,stride){
    const colour=new Array(64).fill(0),gray=[],edges=new Array(64).fill(0);
    let count=0;
    for(let i=0;i<data.length;i+=stride){
      const r=data[i],g=data[i+1],b=data[i+2];
      gray.push((r*.299+g*.587+b*.114)/255);
      if(Math.min(r,g,b)>235)continue;
      colour[(r>>6)*16+(g>>6)*4+(b>>6)]++;count++;
    }
    for(let y=1;y<15;y++)for(let x=1;x<15;x++){
      const i=y*16+x;
      edges[(y>>1)*8+(x>>1)]+=Math.abs(gray[i+1]-gray[i-1])+Math.abs(gray[i+16]-gray[i-16]);
    }
    const strength=edges.reduce((a,b)=>a+b,0);
    return {colour:colour.map(n=>n/Math.max(1,count)),edges:edges.map(n=>n/Math.max(1,strength)),gray};
  }
  function loadPhoto(url,remote=false){
    return new Promise((resolve,reject)=>{
      const image=new Image();
      if(remote)image.crossOrigin='anonymous';
      const timer=setTimeout(()=>reject(new Error('Photo timed out')),8000);
      image.onload=()=>{clearTimeout(timer);resolve(image)};
      image.onerror=()=>{clearTimeout(timer);reject(new Error('Photo unavailable'))};
      image.src=url;
    });
  }
  function features(src){
    if(!cache.has(src.href)){
      const promise=loadPhoto(src.href,src.origin!==location.origin).then(vector)
        .catch(error=>{cache.delete(src.href);throw error});
      cache.set(src.href,promise);
    }
    return cache.get(src.href);
  }
  function distance(a,b){
    const diff=(x,y)=>x.reduce((sum,n,i)=>sum+Math.abs(n-y[i]),0);
    return .25*diff(a.colour,b.colour)+.35*diff(a.edges,b.edges)+.4*diff(a.gray,b.gray)/256;
  }
  function search(file){
    if(!file?.type.startsWith('image/'))return;
    if(dialog.open)dialog.close();
    dismiss();
    const run=++generation;
    pick.value=camera.value='';
    preview.src=activeUrl=URL.createObjectURL(file);
    title.textContent='Search with this photo?';
    description.textContent='For the best match, use a clear photo of one product.';
    confirm.hidden=other.hidden=false;
    confirm.textContent='Search with this photo';
    other.textContent='Change photo';
    other.onclick=()=>{reset();dialog.showModal()};
    confirm.onclick=()=>scan(run);
    progress.showModal();
    samples();
  }
  async function scan(run){
    confirm.hidden=other.hidden=true;
    progress.classList.add('scanning');
    title.textContent='Searching for similar products…';
    description.textContent='Comparing your photo with our catalogue';
    try{
      const [index]=await Promise.all([samples(),preview.decode(),window.euplexyCatalogueReady]);
      if(run!==generation)return;
      const target=vector(preview),matches=[],pending=[];
      const base=new URL('public/',document.baseURI).href;
      for(const product of products){
        let best;
        const photos=new Set([product.image,...(product.images||[]),...Object.values(product.colorImages||{})]);
        for(const photo of photos){
          if(!photo)continue;
          const href=new URL(photo,document.baseURI).href;
          const key=href.startsWith(base)?decodeURIComponent(href.slice(base.length).split(/[?#]/)[0]):'';
          if(!Object.hasOwn(index,key))continue;
          if(!cache.has(href))cache.set(href,describe(Uint8Array.from(atob(index[key]),c=>c.charCodeAt(0)),3));
          const score=distance(target,cache.get(href));
          if(!best||score<best.score)best={product,photo,score};
        }
        if(best)matches.push(best);
        else if(product.image)pending.push(product);
      }
      let cursor=0,finished=false;
      async function worker(){
        while(cursor<pending.length&&run===generation){
          const product=pending[cursor++];
          try{
            const photo=product.image;
            const data=await features(new URL(photo,document.baseURI));
            if(!finished)matches.push({product,photo,score:distance(target,data)});
          }catch{}
        }
      }
      if(pending.length){
        const jobs=Promise.all(Array.from({length:6},worker));
        if(matches.length)await Promise.race([jobs,new Promise(resolve=>setTimeout(()=>{cursor=pending.length;resolve()},1200))]);
        else await jobs;
      }
      if(run!==generation)return;
      finished=true;
      matches.sort((a,b)=>a.score-b.score);
      if(!matches.length)throw new Error('No matches');
      const best=matches[0];
      progress.classList.remove('scanning');
      matchFrame.hidden=false;
      matchFrame.querySelector('img').src=best.photo;
      title.textContent='Is this the product?';
      description.textContent=best.product.name;
      confirm.hidden=other.hidden=false;
      confirm.textContent='Yes, view product';
      confirm.onclick=()=>{
        const colour=Object.keys(best.product.colorImages||{}).find(c=>best.product.colorImages[c]===best.photo);
        dismiss();openProductDetails(best.product.id,colour||'');
      };
      other.textContent='See similar products';
      other.onclick=()=>{
        dismiss();notice.hidden=false;
        window.EuplexyPhotoSearch.results=matches.slice(0,24).map(m=>m.product);
        category='all';input.value='';renderProducts();
        status.textContent='Similar photos · '+Math.min(24,matches.length)+' results';
        notice.scrollIntoView({block:'start'});
      };
      confirm.focus();
    }catch{
      if(run===generation){
        dismiss();notice.hidden=false;status.textContent='Could not match this photo. Try a clearer JPG or PNG.';
      }
    }
  }
  button.onclick=()=>dialog.showModal();
  const route=new URL(location.href);
  if(route.searchParams.get('photo')==='1'){
    route.searchParams.delete('photo');
    history.replaceState(history.state,'',route.href);
    dialog.showModal();
  }
  dialog.setAttribute('aria-label','Search by photo');
  dialog.querySelector('[data-gallery]').onclick=()=>pick.click();
  dialog.querySelector('[data-camera]').onclick=()=>camera.click();
  dialog.querySelector('[data-close]').onclick=()=>dialog.close();
  pick.onchange=()=>search(pick.files?.[0]);camera.onchange=()=>search(camera.files?.[0]);
  for(const target of [bar,dialog]){
    target.addEventListener('dragover',e=>{e.preventDefault()});
    target.addEventListener('drop',e=>{e.preventDefault();search(e.dataTransfer.files?.[0])});
  }
  input.addEventListener('paste',e=>{
    const file=Array.from(e.clipboardData?.files||[]).find(f=>f.type.startsWith('image/'));
    if(file){e.preventDefault();search(file)}
  });
  clear.onclick=reset;
  input.addEventListener('input',()=>{if(!notice.hidden)reset()});
})();
