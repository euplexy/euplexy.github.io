import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
test('storefront uses text search without visual search controls',()=>{
  for(const page of ['shop','product','account','about','phones','accessories','perfumes','fashion','shoes','services','other']){
    const html=readFileSync(new URL('../'+page+'.html',import.meta.url),'utf8');
    assert.doesNotMatch(html,/photo-search-button|photo-search\.js|object-search-model\.js|photo-search\.css/,page);
    assert.match(html,/aria-label="Search products"/,page);
  }
});
