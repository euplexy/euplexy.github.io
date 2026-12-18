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
