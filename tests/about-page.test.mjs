import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const read=name=>readFileSync(new URL('../'+name,import.meta.url),'utf8');
test('About is available in chat and removed from storefront headers',()=>{
  for(const page of ['shop','product','account','about','phones','accessories','perfumes','fashion','shoes','services','other']){
    const header=read(page+'.html').match(/<header class="site-header[\s\S]*?<\/header>/)?.[0];
    assert.ok(header);
    assert.doesNotMatch(header,/href="about\.html"/);
  }
  assert.match(read('storefront-extras.js'),/\['About us',.*link\('Open About Us','about\.html'\)/);
});
test('About page includes responsive and dark styling and collection links',()=>{
  const html=read('about.html'),css=read('about.css');
  assert.match(html,/href="about\.css"/);
  assert.match(html,/class="about-hero"/);
  assert.match(html,/class="about-collection-grid"/);
  assert.match(css,/max-width:760px/);
  assert.match(css,/data-theme=dark/);
});
