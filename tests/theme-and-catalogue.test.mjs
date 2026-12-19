import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const read=name=>readFileSync(new URL('../'+name,import.meta.url),'utf8');
test('theme follows the device until a preference is saved',()=>{
  const media={matches:true,addEventListener(type,fn){this.change=fn}};
  const html={dataset:{},style:{}},stored=new Map(),events={};
  const context={matchMedia:()=>media,localStorage:{getItem:k=>stored.get(k),setItem:(k,v)=>stored.set(k,v)},
    document:{documentElement:html,getElementById:()=>null,addEventListener:(k,v)=>events[k]=v},window:{addEventListener:(k,v)=>events[k]=v}};
  vm.runInNewContext(read('theme.js'),context);
  assert.equal(html.dataset.theme,'dark');
  media.matches=false;media.change();assert.equal(html.dataset.theme,'light');
  events.storage({key:'euplexy-theme',newValue:'dark'});assert.equal(html.dataset.theme,'dark');
  media.change();assert.equal(html.dataset.theme,'dark');
  events.storage({key:'euplexy-theme',newValue:'system'});assert.equal(html.dataset.theme,'light');
});

test('theme dropdown saves preferences and follows system mode',()=>{
  const html={dataset:{},style:{}},stored=new Map(),events={};
  const select={attributes:{},dataset:{},setAttribute(k,v){this.attributes[k]=v},addEventListener(k,fn){this[k]=fn}};
  const cart={},actions={querySelector:()=>cart,insertBefore:(b,c)=>{assert.equal(b,select);assert.equal(c,cart)}};
  const header={querySelector:()=>actions};
  let mounted=false;
  const document={documentElement:html,getElementById:()=>mounted?select:null,
    querySelector:()=>header,createElement:tag=>{assert.equal(tag,'select');return select},
    addEventListener:(k,fn)=>events[k]=()=>{mounted=true;fn()}};
  const media={matches:false,addEventListener(k,fn){this.change=fn}};
  vm.runInNewContext(read('theme.js'),{document,matchMedia:()=>media,
    localStorage:{getItem:k=>stored.get(k),setItem:(k,v)=>stored.set(k,v)},
    window:{addEventListener(){}}});
  events.DOMContentLoaded();
  assert.equal(select.attributes['aria-label'],'Color theme: system');
  assert.equal(select.dataset.mode,'system');
  assert.equal(select.value,'system');
  select.value='dark';select.change();
  assert.equal(html.dataset.theme,'dark');
  assert.equal(stored.get('euplexy-theme'),'dark');
  select.value='light';select.change();assert.equal(html.dataset.theme,'light');
  select.value='system';select.change();media.matches=true;media.change();
  assert.equal(html.dataset.theme,'dark');
  assert.equal(stored.get('euplexy-theme'),'system');
});

test('catalogue refresh reports changes only and stops cleanly',async()=>{
  let products=[{id:1}],changes=0,interval,cleared=false;
  const events={},document={hidden:false,addEventListener(){},removeEventListener(){}};
  const window={addEventListener:(k,v)=>events[k]=v,removeEventListener(){},EuplexySupabase:{
    listProducts:async()=>products,getSettings:async()=>({sections:[]})}};
  vm.runInNewContext(read('catalogue-sync.js'),{window,document,navigator:{onLine:true},
    setInterval:fn=>(interval=fn,1),clearInterval:()=>cleared=true});
  const watcher=window.EuplexyCatalogueSync.watch({onChange:()=>changes++});
  await new Promise(r=>setImmediate(r));assert.equal(changes,1);
  await interval();assert.equal(changes,1);
  products=[{id:2}];await interval();assert.equal(changes,2);
  watcher.stop();products=[];await interval();assert.equal(changes,2);assert.equal(cleared,true);
});

test('all-section rotation stays stable during a visit',()=>{
  const source=read('store.js'),part=source.slice(source.indexOf('const catalogueRanks='),source.indexOf('window.addEventListener(\'pageshow\''));
  const context={Math};vm.runInNewContext(part+';globalThis.shuffle=shuffledCatalogue',context);
  const items=[{id:1},{id:2},{id:3}];
  const first=Array.from(context.shuffle(items),x=>x.id);
  assert.deepEqual(Array.from(context.shuffle(items),x=>x.id),first);
  assert.deepEqual([...first].sort(),[1,2,3]);
});
