import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import vm from 'node:vm';

const read=name=>readFileSync(new URL('../'+name,import.meta.url),'utf8');
test('object index contains a valid vector for each indexed local photo',()=>{
  const vectors=JSON.parse(read('public/object-embeddings.json'));
  const photos=JSON.parse(read('public/photo-samples.json'));
  assert.deepEqual(Object.keys(vectors).sort(),Object.keys(photos).sort());
  for(const [path,vector] of Object.entries(vectors)){
    assert.ok(existsSync(new URL('../public/'+path,import.meta.url)),path);
    assert.equal(vector.length,1280);
    assert.ok(vector.every(Number.isFinite));
    assert.ok(vector.some(n=>n>0));
  }
});
test('similarity compares feature vectors and handles missing vectors',()=>{
  const window={};
  vm.runInNewContext(read('object-search-model.js'),{window});
  const {similarity}=window.EuplexyObjectModel;
  assert.equal(similarity([1,0],[1,0]),1);
  assert.equal(similarity([1,0],[0,1]),0);
  assert.equal(similarity([1],null),-1);
});
test('storefront location describes Ghana without claiming an Accra base',()=>{
  for(const page of ['shop','about','account','product','phones','accessories','perfumes','fashion','shoes','services','other']){
    const html=read(page+'.html');
    assert.doesNotMatch(html,/Accra, Ghana|Accra Ghana|Based in Accra|· Accra/i,page);
  }
  assert.match(read('about.html'),/Based in Ghana/);
  assert.doesNotMatch(read('storefront-extras.js'),/store in Accra/);
});
test('photo search uses grayscale model features without colour histograms',()=>{
  const model=read('object-search-model.js'),search=read('photo-search.js');
  assert.match(model,/pixels\.data\[i\]=pixels\.data\[i\+1\]=pixels\.data\[i\+2\]=gray/);
  assert.match(search,/EuplexyObjectModel\.similarity/);
  assert.doesNotMatch(search,/colour:|histogram|diff\(a\.colour/);
});
