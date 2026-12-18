import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
test('phone colour options have matching local photos',()=>{
 const models=JSON.parse(readFileSync(new URL('../phone-colour-config.json',import.meta.url),'utf8'));
 assert.equal(models.length,5);
 for(const model of models){
  assert.ok(model.colors.length>=2);
  assert.equal(model.image,model.color_images[model.colors[0]]);
  for(const colour of model.colors){
   const file=new URL('../'+new URL(model.color_images[colour]).pathname.slice(1),import.meta.url);
   assert.ok(existsSync(file),model.name+' '+colour);
  }
 }
});
