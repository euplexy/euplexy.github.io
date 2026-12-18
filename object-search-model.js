// MobileNet embeddings computed from grayscale pixels. Images never leave the device.
(()=>{
  let loading;
  const base=()=>new URL('public/object-model/',document.baseURI);
  function script(url){
    return new Promise((resolve,reject)=>{
      const el=document.createElement('script');el.src=url;
      el.onload=resolve;el.onerror=()=>reject(new Error('Image model unavailable'));
      document.head.append(el);
    });
  }
  function load(){
    return loading??=(async()=>{
      // TensorFlow's bundled generator runtime expects this global to exist.
      // Define it before loading so the bundle works with the site's strict CSP.
      if(!('regeneratorRuntime' in window))window.regeneratorRuntime={};
      if(typeof window.tf?.loadGraphModel!=='function')await script(new URL('tf.min.js',base()).href);
      if(typeof window.tf?.loadGraphModel!=='function')throw new Error('Image runtime unavailable');
      // CPU also works on devices without WebGL.
      await tf.ready();
      const model=await tf.loadGraphModel(new URL('model.json',base()).href);
      return model;
    })().catch(error=>{loading=null;throw error});
  }
  function grayscale(image){
    const canvas=document.createElement('canvas');canvas.width=canvas.height=224;
    const ctx=canvas.getContext('2d',{willReadFrequently:true});
    const w=image.naturalWidth||image.width,h=image.naturalHeight||image.height;
    if(!w||!h)throw new Error('Invalid image');
    const scale=Math.min(224/w,224/h),dw=w*scale,dh=h*scale;
    ctx.fillStyle='#fff';ctx.fillRect(0,0,224,224);
    ctx.drawImage(image,(224-dw)/2,(224-dh)/2,dw,dh);
    const pixels=ctx.getImageData(0,0,224,224);
    for(let i=0;i<pixels.data.length;i+=4){
      const gray=Math.round(.299*pixels.data[i]+.587*pixels.data[i+1]+.114*pixels.data[i+2]);
      pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=gray;
    }
    ctx.putImageData(pixels,0,0);return canvas;
  }
  async function embed(image){
    const model=await load(),canvas=grayscale(image);
    const tensor=tf.tidy(()=>{
      const pixels=tf.browser.fromPixels(canvas).toFloat().div(127.5).sub(1).expandDims(0);
      return model.execute(pixels,'module_apply_default/MobilenetV2/Logits/AvgPool').flatten();
    });
    try{
      const data=Array.from(await tensor.data());
      const norm=Math.sqrt(data.reduce((sum,n)=>sum+n*n,0))||1;
      // Compact normalized vectors, independent of colour.
      return data.map(n=>Math.round(n/norm*10000));
    }finally{tensor.dispose()}
  }
  function similarity(a,b){
    if(!a||!b||a.length!==b.length)return -1;
    let dot=0,aa=0,bb=0;
    for(let i=0;i<a.length;i++){dot+=a[i]*b[i];aa+=a[i]*a[i];bb+=b[i]*b[i]}
    return dot/Math.sqrt(aa*bb||1);
  }
  window.EuplexyObjectModel={embed,similarity,load};
})();
