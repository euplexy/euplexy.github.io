import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';

const root=new URL('../',import.meta.url);
const models=JSON.parse(readFileSync(new URL('content/iphone-catalogue.json',root),'utf8'));
test('iPhone catalogue has distinct models and model-specific options',()=>{
  assert.equal(models.length,36);
  assert.equal(new Set(models.map(m=>m.name)).size,models.length);
  assert.ok(models.some(m=>m.name==='Apple iPhone X'));
  const pro=models.find(m=>m.name==='Apple iPhone 18 Pro Max');
  assert.deepEqual(pro.option_values,['256 GB','512 GB','1 TB','2 TB']);
  assert.ok(models.find(m=>m.name==='Apple iPhone X').option_values.includes('64 GB'));
  for(const model of models){
    assert.equal(model.option_type,'storage');
    assert.ok(model.colors.length&&model.option_values.length);
    assert.ok(model.colors.every(c=>model.color_images[c]),model.name+' has a photo for every finish');
    assert.ok(Object.keys(model.color_images).every(c=>model.colors.includes(c)));
    assert.ok(model.images.length<=12);
    for(const url of [model.image,...model.images,...Object.values(model.color_images)]){
      assert.ok(url.startsWith('https://euplexy.github.io/'));
      assert.ok(existsSync(new URL(new URL(url).pathname.slice(1),root)),url);
    }
  }
});
