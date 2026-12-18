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
test('brand ribbon repeats text without controls or decorative icons',()=>{
  const bar=new Node();
  const document={createElement:()=>new Node(),querySelectorAll:()=>[bar]};
  vm.runInNewContext(read('announcement.js'),{document});
  const [label,track]=bar.children;
  assert.equal(bar.children.length,2);
  assert.equal(label.textContent,'Quality and Excellence');
  assert.equal(track.children.length,2);
  for(const group of track.children){
    assert.equal(group.children.filter(n=>n.textContent==='Quality and Excellence').length,16);
    assert.equal(group.children.length,16);
  }
  assert.equal(track.attributes['aria-hidden'],'true');
  assert.match(read('brand-ticker.css'),/prefers-reduced-motion:reduce/);
  assert.doesNotMatch(read('brand-ticker.css'),/brand-ticker-(?:toggle|dot)/);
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

test('header uses the transparent Euplexy symbol with an accessible name',()=>{
  const symbol=readFileSync(new URL('../public/euplexy-symbol.png',import.meta.url));
  assert.equal(symbol.subarray(1,4).toString(),'PNG');
  assert.equal(symbol[25],6); // PNG truecolour with alpha
  assert.match(read('theme.css'),/site-header a\.brand\{[\s\S]*?euplexy-symbol\.png/);
  assert.match(read('shop.html'),/class="brand"[^>]*aria-label="Euplexy shop"/);
});
