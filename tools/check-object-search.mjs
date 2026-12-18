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
  await send('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/'});
  let ready=false;
  for(let i=0;i<150&&!ready;i++){
    await delay(200);
    const result=await send('Runtime.evaluate',{expression:'!!window.EuplexyObjectModel',returnByValue:true});
    ready=result.result.value;
  }
  assert.ok(ready,'Object model script loaded');
  const result=await send('Runtime.evaluate',{awaitPromise:true,returnByValue:true,timeout:120000,expression:`
    (async()=>{
      const image=new Image();image.src=new URL('public/catalog/00.webp',document.baseURI);await image.decode();
      const model=window.EuplexyObjectModel, vector=await model.embed(image);
      const index=await (await fetch('public/object-embeddings.json')).json();
      function shape(color){
        const c=document.createElement('canvas');c.width=c.height=224;
        const x=c.getContext('2d');x.fillStyle='white';x.fillRect(0,0,224,224);
        x.fillStyle=color;x.fillRect(50,35,100,150);return c;
      }
      const red=await model.embed(shape('rgb(255,0,0)'));
      const green=await model.embed(shape('rgb(0,130,0)'));
      return {length:vector.length,match:model.similarity(vector,index['catalog/00.webp']),
        other:model.similarity(vector,index['catalog/01.webp']),colour:model.similarity(red,green)};
    })()
  `});
  if(result.exceptionDetails)throw new Error(JSON.stringify(result.exceptionDetails));
  const values=result.result.value;
  assert.equal(values.length,1280);
  assert.ok(values.match>.98&&values.match>values.other,JSON.stringify(values));
  assert.ok(values.colour>.999,JSON.stringify(values));
  console.log('Browser object search verified',values);
}finally{
  socket?.close();browser.kill();server.close();
  await delay(1000);
  if(path.dirname(path.resolve(profile))===path.resolve(tmpdir())&&path.basename(profile).startsWith('euplexy-browser-'))
    await rm(profile,{recursive:true,force:true,maxRetries:5,retryDelay:500}).catch(()=>{});
}
