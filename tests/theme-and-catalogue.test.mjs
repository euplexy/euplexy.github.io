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

test('theme icon opens a menu and saves system, light, or dark',()=>{
  const html={dataset:{},style:{}},stored=new Map(),events={},nodes=[];
  function element(){
    return {attributes:{},dataset:{},style:{},children:[],hidden:false,offsetWidth:190,offsetHeight:150,
      setAttribute(k,v){this.attributes[k]=v},addEventListener(k,fn){this[k]=fn},
      append(n){this.children.push(n)},contains(n){return n===this||this.children.includes(n)},
      focus(){document.activeElement=this},getBoundingClientRect(){return {right:250,bottom:60}}};
  }
  const cart={},actions={querySelector:()=>cart,insertBefore:(b,c)=>{assert.equal(c,cart);nodes.push(b)}};
  const header={querySelector:()=>actions};
  const body=element();
  const document={body,documentElement:html,getElementById:()=>nodes[0]||null,
    querySelector:()=>header,querySelectorAll:sel=>sel==='.theme-option'?(body.children[0]?.children||[]):[],
    createElement:()=>element(),addEventListener:(k,v)=>events[k]=v};
  const media={matches:false,addEventListener(k,fn){this.change=fn}};
  vm.runInNewContext(read('theme.js'),{document,matchMedia:()=>media,
    localStorage:{getItem:k=>stored.get(k),setItem:(k,v)=>stored.set(k,v)},
    window:{innerWidth:800,innerHeight:600,addEventListener(){}}});
  events.DOMContentLoaded();
  const button=nodes[0],menu=body.children[0];
  assert.equal(button.attributes['aria-expanded'],'false');
  button.click();assert.equal(menu.hidden,false);
  assert.equal(document.activeElement,menu.children[0]);
  menu.children[2].click();assert.equal(html.dataset.theme,'dark');
  assert.equal(stored.get('euplexy-theme'),'dark');assert.equal(menu.hidden,true);
  button.click();menu.children[0].click();media.matches=true;media.change();
  assert.equal(html.dataset.theme,'dark');assert.equal(stored.get('euplexy-theme'),'system');
  button.click();menu.keydown({key:'Escape',preventDefault(){}});
  assert.equal(menu.hidden,true);assert.equal(document.activeElement,button);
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
