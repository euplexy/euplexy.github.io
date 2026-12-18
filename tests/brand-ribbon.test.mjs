import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const read=name=>readFileSync(new URL('../'+name,import.meta.url),'utf8');
class Node{
  constructor(){this.children=[];this.attributes={};this.classes=new Set();
    this.classList={add:x=>this.classes.add(x),toggle:x=>{if(this.classes.has(x)){this.classes.delete(x);return false}this.classes.add(x);return true}}}
  append(...nodes){this.children.push(...nodes)}
  replaceChildren(...nodes){this.children=nodes}
  setAttribute(k,v){this.attributes[k]=v}
  removeAttribute(k){delete this.attributes[k]}
}
test('brand ribbon repeats evenly and can be paused',()=>{
  const bar=new Node();
  const document={createElement:()=>new Node(),querySelectorAll:()=>[bar]};
  vm.runInNewContext(read('announcement.js'),{document});
  const [label,track,toggle]=bar.children;
  assert.equal(label.textContent,'Euplexy');
  assert.equal(track.children.length,2);
  for(const group of track.children){
    assert.equal(group.children.filter(n=>n.textContent==='Euplexy').length,16);
  }
  toggle.onclick();assert.equal(toggle.attributes['aria-pressed'],'true');
  toggle.onclick();assert.equal(toggle.attributes['aria-pressed'],'false');
});
test('storefront pages include the ribbon and dark logo assets exist',()=>{
  for(const page of ['shop','product','account','about','phones','accessories','perfumes','fashion','shoes','services','other']){
    const html=read(page+'.html');
    assert.match(html,/src="announcement.js"/);
    assert.doesNotMatch(html,/<div class="announcement"[^>]*>Accra/);
  }
  for(const name of ['euplexy-logo-dark.png','euplexy-app-dark-64.png','euplexy-app-dark-180.png']){
    const png=readFileSync(new URL('../public/'+name,import.meta.url));
    assert.equal(png.subarray(1,4).toString(),'PNG');
  }
});
