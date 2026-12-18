import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const read=name=>readFileSync(new URL('../'+name,import.meta.url),'utf8');
const ctx={window:{}};
vm.runInNewContext(read('product-options.js'),ctx);
const options=ctx.window.EuplexyOptions;
test('standard sizes remain visible alongside custom available values',()=>{
  const values=Array.from(options.displayValues('shoe_size',['EU 40','UK 7']));
  assert.equal(values.length,12);assert.ok(values.includes('EU 36'));assert.ok(values.includes('EU 46'));assert.ok(values.includes('UK 7'));
  assert.equal(options.valid({optionType:'shoe_size',optionValues:['EU 40']},'EU 36'),false);
});
test('clothing presets apply only to clothing',()=>{
  assert.ok(Array.from(options.displayValues('custom',['M'],'fashion','Women’s clothing')).includes('XXL'));
  assert.deepEqual(Array.from(options.displayValues('custom',['Large'],'other','Other')),['Large']);
});
test('verified purchases remove only purchased quantities',()=>{
  const source=read('store.js');
  const clear=source.slice(source.indexOf('function clearPurchasedCart('),source.indexOf('function addToCart('));
  const state={cart:[{id:1,color:'Black',option:'128 GB',quantity:3},{id:1,color:'White',option:'128 GB',quantity:1}],CART_KEY:'cart',persist(){},renderCart(){}};
  vm.runInNewContext(clear,state);
  state.clearPurchasedCart([{id:1,color:'Black',option:'128 GB',quantity:2}]);
  assert.equal(state.cart.length,2);assert.equal(state.cart[0].quantity,1);assert.equal(state.cart[1].quantity,1);
});
