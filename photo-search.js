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
    <div class="photo-frame"><img alt="Your search photo"></div>
    <h2 id="photo-progress-title" role="status">Searching for similar products…</h2>
    <p>Comparing your photo with our catalogue</p>
    <button type="button">Cancel search</button>`;
  document.body.append(progress);
  const preview=progress.querySelector('.photo-frame img');
  function dismiss(){
    if(progress.open)progress.close();
    preview.removeAttribute('src');
  }
  progress.querySelector('button').onclick=reset;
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
    const canvas=document.createElement('canvas');canvas.width=canvas.height=32;
    const ctx=canvas.getContext('2d',{willReadFrequently:true});
    ctx.fillStyle='#fff';ctx.fillRect(0,0,32,32);
    ctx.drawImage(image,0,0,32,32);
    const data=ctx.getImageData(0,0,32,32).data,bins=new Array(64).fill(0),gray=[];
    let count=0;
    for(let i=0;i<data.length;i+=4){
      const [r,g,b]=[data[i],data[i+1],data[i+2]];
      gray.push((r*.299+g*.587+b*.114)/255);
      if(Math.min(r,g,b)>235)continue;
      bins[(r>>6)*16+(g>>6)*4+(b>>6)]++;count++;
    }
    // Average edge strength in each cell captures the product's outline and layout.
    const edges=new Array(64).fill(0);
    for(let y=1;y<31;y++)for(let x=1;x<31;x++){
      const i=y*32+x;
      edges[(y>>2)*8+(x>>2)]+=Math.abs(gray[i+1]-gray[i-1])+Math.abs(gray[i+32]-gray[i-32]);
    }
    const strength=edges.reduce((a,b)=>a+b,0);
    return {colour:bins.map(n=>n/Math.max(1,count)),edges:edges.map(n=>n/Math.max(1,strength)),strength:strength/900};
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
    return .4*diff(a.colour,b.colour)+.5*diff(a.edges,b.edges)+.1*Math.abs(a.strength-b.strength);
  }
  async function search(file){
    if(!file||!file.type.startsWith('image/'))return;
    if(dialog.open)dialog.close();
    const run=++generation,url=URL.createObjectURL(file);
    const minimumSearchTime=new Promise(resolve=>setTimeout(resolve,5000));
    notice.hidden=true;
    preview.src=url;
    progress.showModal();
    try{
      const target=vector(await loadPhoto(url)),list=products.slice(),matches=[];
      let cursor=0;
      async function worker(){
        while(cursor<list.length&&run===generation){
          const product=list[cursor++];
          try{
            const src=new URL(product.image,document.baseURI);
            matches.push({product,score:distance(target,await features(src))});
          }catch{}
        }
      }
      await Promise.all(Array.from({length:8},worker));
      await minimumSearchTime;
      if(run!==generation)return;
      dismiss();notice.hidden=false;
      matches.sort((a,b)=>a.score-b.score);
      if(!matches.length){status.textContent='No searchable photos are available right now.';return}
      window.EuplexyPhotoSearch.results=matches.slice(0,24).map(m=>m.product);
      category='all';input.value='';renderProducts();
      notice.scrollIntoView({block:'start'});
      status.textContent='Similar photos · '+Math.min(24,matches.length)+' results';
    }catch{
      if(run===generation){
        dismiss();notice.hidden=false;status.textContent='Could not read that photo. Try a JPG or PNG.';
      }
    }
    finally{URL.revokeObjectURL(url);pick.value=camera.value=''}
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
