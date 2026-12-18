import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../app-shell.js',import.meta.url),'utf8');
const flush=()=>new Promise(resolve=>setImmediate(resolve));
function setup(version='current'){
  const listeners={},windowListeners={},storage=new Map(),nodes=[];
  let reloads=0,overlay=false;
  class Field{matches(){return true}closest(){return {}}}
  const document={
    visibilityState:'visible',readyState:'complete',baseURI:'https://euplexy.github.io/',
    body:{classList:{contains:()=>true},append:node=>nodes.push(node)},
    querySelector:selector=>selector.includes('euplexy-build')?{content:'current'}:overlay?{}:null,
    addEventListener:(name,fn)=>listeners[name]=fn,
    createElement:()=>({children:[],setAttribute(){},append(...children){this.children.push(...children)},remove(){this.removed=true}})
  };
  const context={document,window:{addEventListener:(name,fn)=>windowListeners[name]=fn},
    navigator:{onLine:true},location:{href:'https://euplexy.github.io/',reload:()=>reloads++},
    sessionStorage:{getItem:key=>storage.get(key),setItem:(key,value)=>storage.set(key,value)},
    fetch:async()=>({ok:true,json:async()=>({version})}),URL,URLSearchParams,Element:Field};
  vm.runInNewContext(source,context);
  return {document,listeners,windowListeners,Field,storage,nodes,get reloads(){return reloads},set overlay(value){overlay=value}};
}
test('returning to the app never reloads the current page',async()=>{
  const app=setup();await flush();
  for(let i=0;i<3;i++){
    app.document.visibilityState='hidden';app.listeners.visibilitychange();
    app.document.visibilityState='visible';app.listeners.visibilitychange();await flush();
    app.windowListeners.pageshow({persisted:true});
  }
  assert.equal(app.reloads,0);assert.equal(app.nodes.length,0);
});
test('a new build offers one manual refresh and can be dismissed',async()=>{
  const app=setup('new-build');await flush();
  assert.equal(app.reloads,0);assert.equal(app.nodes.length,1);
  const [, ,refresh,later]=app.nodes[0].children;
  assert.equal(refresh.textContent,'Refresh now');
  later.onclick();assert.equal(app.storage.get('euplexy-update-dismissed'),'new-build');
  assert.equal(app.nodes[0].removed,true);
});
test('manual refresh preserves an active checkout and edits',async()=>{
  const app=setup('new-build');await flush();
  const refresh=app.nodes[0].children[2];
  app.overlay=true;refresh.onclick();assert.equal(app.reloads,0);
  app.overlay=false;app.listeners.input({target:new app.Field()});refresh.onclick();assert.equal(app.reloads,0);
  app.listeners.reset();refresh.onclick();refresh.onclick();assert.equal(app.reloads,1);
});
