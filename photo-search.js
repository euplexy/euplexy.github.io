// Compare colour distributions locally. Images selected by customers stay on their device.
(()=>{
  const bar=document.querySelector('.market-search'), input=document.getElementById('search');
  if(!bar||!input)return;
  const pick=document.createElement('input');
  pick.type='file';pick.accept='image/*';pick.hidden=true;
  const button=document.createElement('button');
  button.type='button';button.className='photo-search-button';
  button.setAttribute('aria-label','Search by photo');button.title='Search by photo';
  button.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h4l2-3h4l2 3h4v13H4Z"/><circle cx="12" cy="13" r="3.5"/></svg>';
  bar.insertBefore(button,bar.querySelector('#search-submit'));bar.append(pick);
  const notice=document.createElement('div');notice.className='photo-search-notice';notice.hidden=true;
  const status=document.createElement('span');status.setAttribute('role','status');
  const clear=document.createElement('button');clear.type='button';clear.textContent='Clear photo search';
  notice.append(status,clear);document.getElementById('shop')?.prepend(notice);
  let generation=0;
  window.EuplexyPhotoSearch={results:null};
  function reset(){
    generation++;window.EuplexyPhotoSearch.results=null;notice.hidden=true;pick.value='';
    renderProducts();
  }
  function vector(image){
    const canvas=document.createElement('canvas');canvas.width=canvas.height=24;
    const ctx=canvas.getContext('2d',{willReadFrequently:true});
    ctx.drawImage(image,0,0,24,24);
    const data=ctx.getImageData(0,0,24,24).data, bins=new Array(64).fill(0);
    let count=0;
    for(let i=0;i<data.length;i+=4){
      if(data[i+3]<100||Math.min(data[i],data[i+1],data[i+2])>235)continue;
      bins[(data[i]>>6)*16+(data[i+1]>>6)*4+(data[i+2]>>6)]++;count++;
    }
    return bins.map(n=>n/Math.max(1,count));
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
  button.onclick=()=>pick.click();
  clear.onclick=reset;
  input.addEventListener('input',()=>{if(window.EuplexyPhotoSearch.results)reset()});
  pick.onchange=async()=>{
    const file=pick.files?.[0];if(!file)return;
    const run=++generation,url=URL.createObjectURL(file);
    notice.hidden=false;status.textContent='Finding similar photos…';
    try{
      const target=vector(await loadPhoto(url));
      const list=products.slice(), matches=[];let cursor=0;
      async function worker(){
        while(cursor<list.length&&run===generation){
          const product=list[cursor++];
          try{
            const src=new URL(product.image,document.baseURI);
            const photo=await loadPhoto(src.href,src.origin!==location.origin);
            const bins=vector(photo);
            const score=bins.reduce((sum,n,i)=>sum+Math.abs(n-target[i]),0);
            matches.push({product,score});
          }catch{}
        }
      }
      await Promise.all(Array.from({length:8},worker));
      if(run!==generation)return;
      matches.sort((a,b)=>a.score-b.score);
      if(!matches.length){status.textContent='No searchable photos are available right now.';return}
      window.EuplexyPhotoSearch.results=matches.slice(0,24).map(m=>m.product);
      category='all';input.value='';renderProducts();
      status.textContent='Similar colours · '+Math.min(24,matches.length)+' results';
    }catch{if(run===generation)status.textContent='Could not read that photo. Try a JPG or PNG.'}
    finally{URL.revokeObjectURL(url);pick.value=''}
  };
})();
