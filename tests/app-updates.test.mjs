import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../app-shell.js',import.meta.url),'utf8');
const flush=()=>new Promise(resolve=>setImmediate(resolve));

function setup(version='current'){
  const listeners={},windowListeners={},storage=new Map();
  let reloads=0,overlay=false;
  class Field {
    matches(){return true}
    closest(){return {}}
  }
  const document={
    visibilityState:'visible',baseURI:'https://euplexy.github.io/',
    body:{classList:{contains:()=>true},append:()=>{}},
    querySelector:selector=>selector.includes('euplexy-build')?{content:'current'}:overlay?{}:null,
    addEventListener:(name,fn)=>listeners[name]=fn,
    createElement:()=>({setAttribute(){},append(){},remove(){}})
  };
  const context={
    document,window:{addEventListener:(name,fn)=>windowListeners[name]=fn},
    navigator:{onLine:true},location:{href:'https://euplexy.github.io/',reload:()=>reloads++},
    sessionStorage:{getItem:key=>storage.get(key),setItem:(key,value)=>storage.set(key,value),removeItem:key=>storage.delete(key)},
    fetch:async()=>({ok:true,json:async()=>({version})}),URL,URLSearchParams,Element:Field
  };
  vm.runInNewContext(source,context);
  return {document,listeners,windowListeners,Field,storage,get reloads(){return reloads},set overlay(value){overlay=value}};
}

test('reopening refreshes the current page',async()=>{
  const app=setup();await flush();assert.equal(app.reloads,0);
  app.document.visibilityState='hidden';app.listeners.visibilitychange();
  app.document.visibilityState='visible';app.listeners.visibilitychange();await flush();
  assert.equal(app.reloads,1);
});

test('reopening preserves forms and checkout',async()=>{
  const app=setup();await flush();app.listeners.input({target:new app.Field()});
  app.document.visibilityState='hidden';app.listeners.visibilitychange();
  app.document.visibilityState='visible';app.listeners.visibilitychange();await flush();
  assert.equal(app.reloads,0);
  const checkout=setup();await flush();checkout.overlay=true;
  checkout.document.visibilityState='hidden';checkout.listeners.visibilitychange();
  checkout.document.visibilityState='visible';checkout.listeners.visibilitychange();await flush();
  assert.equal(checkout.reloads,0);
});

test('a new build triggers one refresh',async()=>{
  const app=setup('new-build');await flush();
  assert.equal(app.reloads,1);
  assert.equal(JSON.parse(app.storage.get('euplexy-refresh-attempt')).version,'new-build');
});
