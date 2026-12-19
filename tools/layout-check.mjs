// Run against a built site with Microsoft Edge installed.
import {createServer} from 'node:http';
import {readFile, mkdtemp, rm} from 'node:fs/promises';
import {spawn} from 'node:child_process';
import {tmpdir} from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';

const root=path.resolve(process.argv[2]||'_site');
const profile=await mkdtemp(path.join(tmpdir(),'euplexy-browser-'));
const types={'.html':'text/html','.js':'text/javascript','.json':'application/json',
  '.css':'text/css','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg'};
const server=createServer(async(req,res)=>{
  try{
    const url=new URL(req.url,'http://localhost');
    let file=path.resolve(root,'.'+decodeURIComponent(url.pathname));
    if(file!==root&&!file.startsWith(root+path.sep))throw new Error('Invalid path');
    if(url.pathname.endsWith('/'))file=path.join(file,'index.html');
    res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream');
    res.end(await readFile(file));
  }catch{res.writeHead(404);res.end()}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const edge=process.env.EDGE_PATH||path.join(process.env['ProgramFiles(x86)'],'Microsoft/Edge/Application/msedge.exe');
const browser=spawn(edge,['--headless=new','--no-first-run','--no-default-browser-check',
  '--use-angle=swiftshader','--enable-unsafe-swiftshader','--remote-debugging-port=0',
  '--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:'ignore'});
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
let socket;
try{
  let port;
  for(let i=0;i<100&&!port;i++){
    try{port=Number((await readFile(path.join(profile,'DevToolsActivePort'),'utf8')).split('\n')[0])}catch{}
    if(!port)await delay(200);
  }
  if(!port)throw new Error('Edge did not start');
  const tabs=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json();
  socket=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);
  await new Promise((resolve,reject)=>{socket.onopen=resolve;socket.onerror=reject});
  let id=0;const pending=new Map();
  socket.onmessage=event=>{
    const msg=JSON.parse(event.data),job=pending.get(msg.id);
    if(job){pending.delete(msg.id);msg.error?job.reject(msg.error):job.resolve(msg.result)}
  };
  const send=(method,params={})=>new Promise((resolve,reject)=>{
    pending.set(++id,{resolve,reject});socket.send(JSON.stringify({id,method,params}));
  });
  await send('Page.enable');
  const ev=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)console.log(r.exceptionDetails.text,r.exceptionDetails.exception?.description?.slice(0,100));return r.result.value};
  await send('Network.enable');
  await send('Network.setBlockedURLs',{urls:['https://*']});
  await send('Page.addScriptToEvaluateOnNewDocument',{source:"window.EuplexyAccounts={ready:Promise.resolve(null),current:async()=>null};window.EuplexySupabase={client:{rpc:async()=>({data:{code:'123456abcd',joined:2}})}};"});

  await send('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/'});
  await delay(700);
  await ev("document.querySelector('.site-loader')?.remove();products=[{id:1,name:'Test shoe',category:'shoes',price:500,image:'public/catalog/curated/50.webp'}];renderProducts()");
  for(const width of [320,375,768,1250]){
    await send('Emulation.setDeviceMetricsOverride',{width,height:850,deviceScaleFactor:1,mobile:false});
    await ev("document.documentElement.dataset.theme='"+(width<800?'dark':'light')+"'");
    await delay(150);
    const layout=await ev("(()=>{let n=document.querySelector('.category-list');return {page:document.documentElement.scrollWidth,viewport:innerWidth,nav:n.scrollWidth,navWidth:n.clientWidth,wrap:getComputedStyle(n).flexWrap,bar:getComputedStyle(n).scrollbarWidth}})()");
    const panel=await ev("(()=>{const n=document.querySelector('.shop-discover');const a=[...n.querySelectorAll('a')].map(x=>x.getBoundingClientRect().width);return {count:a.length,difference:Math.abs(a[0]-a[1])}})()");
    assert.equal(panel.count,2);assert.ok(panel.difference<2,JSON.stringify(panel));
    const watermark=await ev("getComputedStyle(document.querySelector('.shop-discover-link'),'::after').backgroundImage");
    assert.ok(watermark.includes('euplexy-symbol.png'),'Shop panels should show the Euplexy watermark');

    const header=await ev("(()=>{const h=document.querySelector('.site-header');return ['.brand','.market-search','.theme-toggle','.icon-button'].map(x=>{const r=h.querySelector(x).getBoundingClientRect();return {y:r.y+r.height/2,top:r.top,bottom:r.bottom,left:r.left,right:r.right}})})()");
    if(width<=1050){
      const top=[header[0],header[2],header[3]];
      assert.ok(top.every(r=>Math.abs(r.y-top[0].y)<3),JSON.stringify(header));
      assert.ok(top.every((r,i)=>i===0||r.left>=top[i-1].right-1),JSON.stringify(header));
      assert.ok(header[1].top>=top[0].bottom,JSON.stringify(header));
    }else{
      assert.ok(header.every(r=>Math.abs(r.y-header[0].y)<3),JSON.stringify(header));
      assert.ok(header.every((r,i)=>i===0||r.left>=header[i-1].right-1),JSON.stringify(header));
    }


    const theme=await ev("(()=>{const b=document.querySelector('.theme-toggle');b.click();const m=document.querySelector('.theme-menu');const open=!m.hidden;const options=[...m.querySelectorAll('.theme-option')];options[2].click();const dark=document.documentElement.dataset.theme;b.click();options[0].click();return {open,count:options.length,dark,closed:m.hidden,expanded:b.getAttribute('aria-expanded')}})()");
    assert.deepEqual(theme,{open:true,count:3,dark:'dark',closed:true,expanded:'false'});
    const search=await ev("(()=>{const n=document.querySelector('.site-header .market-search'),a=n.querySelector('.search-box').getBoundingClientRect(),b=n.querySelector('.photo-search-button').getBoundingClientRect(),c=n.querySelector('#search-submit').getBoundingClientRect();return {firstGap:b.left-a.right,secondGap:c.left-b.right,account:!!document.querySelector('.site-header .market-account-top')}})()");

    assert.ok(Math.abs(search.firstGap)<2&&Math.abs(search.secondGap)<2&&!search.account,JSON.stringify(search));
    const image=await ev("(()=>{const i=document.querySelector('.product-image-link img'),s=getComputedStyle(i);return {fit:s.objectFit,background:s.backgroundColor}})()");
    assert.equal(image.fit,'contain');assert.equal(image.background,'rgb(255, 255, 255)');
    assert.ok(layout.page<=width,JSON.stringify(layout));
    assert.equal(layout.wrap,'nowrap');assert.equal(layout.bar,'none');
    if(width<500){
      assert.ok(layout.nav>layout.navWidth,JSON.stringify(layout));
      const moved=await ev("(()=>{const n=document.querySelector('.category-list');n.scrollLeft=0;n.dispatchEvent(new WheelEvent('wheel',{deltaY:120,bubbles:true,cancelable:true}));return n.scrollLeft})()");
      assert.ok(moved>0,'Menu should scroll with the mouse wheel');
    }
    await ev("document.getElementById('open-cart').click();cart=[{id:1,quantity:1}];currentCustomer={id:1,name:'Alex',email:'test@example.com'};showCheckout=true;renderCart()");
    await delay(100);
    const close=await ev("(()=>{let b=document.querySelector('#close-cart'),s=b.getBoundingClientRect(),i=b.querySelector('svg').getBoundingClientRect();return {width:s.width,height:s.height,dx:Math.abs(s.x+s.width/2-i.x-i.width/2),dy:Math.abs(s.y+s.height/2-i.y-i.height/2)}})()");
    assert.equal(close.width,44);assert.equal(close.height,44);assert.ok(close.dx<1&&close.dy<1,JSON.stringify(close));
    const delivery=await ev(`(()=>{
      const form=document.querySelector('#checkout-form'),f=form.elements;
      f.phone.value='0241234567';
      const total=()=>form.querySelector('.summary-total strong').textContent.replace(/[^0-9.]/g,'');
      const courier=total();
      f.fulfilment.value='in_person';f.fulfilment.dispatchEvent(new Event('change',{bubbles:true}));
      const handover=total(),valid=form.checkValidity()&&f.address.disabled&&f.region.disabled;
      f.fulfilment.value='delivery';f.fulfilment.dispatchEvent(new Event('change',{bubbles:true}));
      f.address.focus();f.address.value='Tema Community 25';f.address.dispatchEvent(new Event('input',{bubbles:true}));
      return {courier,handover,valid,required:!form.checkValidity()};
    })()`);
    assert.deepEqual(delivery,{courier:'540.00',handover:'500.00',valid:true,required:true});
    for(let i=0;i<25&&!await ev("!!document.querySelector('.address-suggestions [role=option]')");i++)await delay(100);
    assert.equal(await ev(`(()=>{document.querySelector('.address-suggestions [role=option]').click();const f=document.querySelector('#checkout-form').elements;return f.address.value+'|'+f.region.value})()`),'Tema Community 25, Greater Accra, Ghana|Greater Accra');
    const digital=await ev(`(()=>{
      products.push({id:2,category:'services',price:30,name:'Data',image:'public/catalog/35-mtn.svg'});
      cart.push({id:2,quantity:1});renderCart();
      const form=document.querySelector('#checkout-form');
      const mixed=!!form.elements.service_phone&&!!form.elements.address&&form.querySelector('.summary-total').textContent.includes('570.00');
      cart.shift();renderCart();const service=document.querySelector('#checkout-form');
      service.elements.phone.value='+233 24 123 4567';
      const result=[mixed,!service.querySelector('.shipping-fields,.delivery-line,select[name=fulfilment]'),service.checkValidity(),fulfilmentDetails(new FormData(service)).servicePhone];
      products.pop();cart=[{id:1,quantity:1}];renderCart();return result
    })()`);
    assert.deepEqual(digital,[true,true,true,'+233 24 123 4567']);
    await ev("document.getElementById('close-cart').click()");
    console.log('Passed layout and checkout at',width);
  }

  await send('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/product/?id=1'});
  for(let i=0;i<50;i++){
    if(await ev("typeof renderProductPage==='function'&&document.readyState==='complete'"))break;
    await delay(200);
  }
  await ev("document.querySelector('.site-loader')?.remove();products=[{id:1,name:'Test perfume',category:'perfumes',price:500,optionType:'volume',optionValues:['100 ml'],image:'public/catalog/curated/0.webp'}];renderProductPage()");
  const size=await ev("(()=>{const b=document.querySelector('[data-option=\"100 ml\"]');return {selected:b?.getAttribute('aria-pressed'),canAdd:!document.querySelector('.detail-add').disabled}})()");
  assert.equal(size.selected,'true');assert.equal(size.canAdd,true);
  console.log('Passed perfume size selection');

  // Exercise the confirmation dialog with a simulated verified Paystack response.
  await send('Page.addScriptToEvaluateOnNewDocument',{source:"window.EuplexyAccounts={ready:Promise.resolve(),current:async()=>({id:'test',email:'test@example.com'})};window.EuplexySupabase={listProducts:async()=>[],getSettings:async()=>null,listVouchers:async()=>[],client:{functions:{invoke:async(_name,{body})=>({data:body.action==='verify'?{paid:true,order_number:'EUP-TEST-123'}:{mode:'live'}})}}};"});
  await send('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/?payment=return&reference=eup-0123456789abcdef0123456789abcdef'});
  for(let i=0;i<60;i++){
    if(await ev("!!document.querySelector('#purchase-thanks[open]')"))break;
    await delay(200);
  }
  await ev("document.documentElement.dataset.theme='dark'");
  const thanks=await ev("(()=>{const d=document.querySelector('#purchase-thanks'),p=d?.querySelector('.purchase-thanks-description');return {open:!!d?.open,background:d&&getComputedStyle(d).backgroundColor,text:p&&getComputedStyle(p).color,reference:d?.textContent.includes('EUP-TEST-123')}})()");
  assert.ok(thanks.open&&thanks.reference,JSON.stringify(thanks));

  assert.notEqual(thanks.background,thanks.text);
  console.log('Passed dark payment confirmation');

  await send('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/admin/'});
  await delay(600);
  await ev("document.getElementById('admin-auth').hidden=true;document.getElementById('admin-shell').hidden=false;document.getElementById('products-panel').hidden=false;document.getElementById('product-rows').innerHTML='<tr><td>Sample product</td><td>Fashion</td><td>GH₵ 100</td><td>Edit</td></tr>'");
  for(const width of [320,768,1250]){
    await send('Emulation.setDeviceMetricsOverride',{width,height:850,deviceScaleFactor:1,mobile:false});
    await delay(100);
    const layout=await ev("(()=>{let t=document.querySelector('#product-rows').closest('table');return {page:document.documentElement.scrollWidth,viewport:innerWidth,table:t.getBoundingClientRect().width}})()");
    assert.ok(layout.page<=width&&layout.table<=width,JSON.stringify(layout));
    console.log('Passed admin layout at',width);
  }

}finally{
  socket?.close();browser.kill();server.close();
  await delay(1000);
  if(path.dirname(path.resolve(profile))===path.resolve(tmpdir())&&path.basename(profile).startsWith('euplexy-browser-'))
    await rm(profile,{recursive:true,force:true,maxRetries:5,retryDelay:500}).catch(()=>{});
}
