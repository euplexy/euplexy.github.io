import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
test('shop renders a single photo search control and loads its assets once',()=>{
  const html=read('shop.html');
  for(const part of ['src="photo-search.js"','href="photo-search.css"','class="photo-search-button"']){
    assert.equal(html.split(part).length,2);
  }
  assert.match(html,/class="market-search"[^]*?class="photo-search-button"[^]*?id="search-submit"/);
});
test('every mobile search bar has exactly one photo search entry',()=>{
  for(const page of ['shop','product','account','phones','accessories','perfumes','fashion','shoes','services','other']){
    const html=read(page+'.html');
    assert.equal(html.split('class="photo-search-button"').length,2,page);
    assert.equal(html.split('href="photo-search.css"').length,2,page);
    assert.match(html,/class="market-search"[^]*?aria-label="Search by photo"/);
    if(['account','product'].includes(page))assert.match(html,/href="shop\.html\?photo=1"/);
    else assert.equal(html.split('src="photo-search.js"').length,2,page);
  }
});
