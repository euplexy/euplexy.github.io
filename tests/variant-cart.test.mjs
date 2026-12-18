import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../store.js',import.meta.url),'utf8');
const pricing=source.slice(source.indexOf('function configuredPrice('),source.indexOf('function discountLabel('));
const add=source.slice(source.indexOf('function addToCart('),source.indexOf('// The assistant uses'));

test('variant prices and cart lines remain separate',()=>{
  const ctx={products:[{id:1,price:100,discountPercent:10,optionType:'storage',optionValues:['128 GB','256 GB'],
    optionPrices:{'256 GB':150},colors:['Black']}],cart:[],CART_KEY:'cart',persist(){},renderCart(){},cartNotice(){},openProductDetails(){},$:()=>({}),document:{body:{classList:{add(){}}}}};
  vm.runInNewContext(pricing+add,ctx);
  assert.equal(ctx.effectivePrice(ctx.products[0],'256 GB'),135);
  assert.equal(ctx.addToCart(1,'Black',1,false,'unknown'),false);
  assert.equal(ctx.addToCart(1,'Black',1,false,'128 GB'),true);
  assert.equal(ctx.addToCart(1,'Black',2,false,'256 GB'),true);
  assert.equal(ctx.addToCart(1,'Black',1,false,'256 GB'),true);
  assert.equal(ctx.cart.length,2);assert.equal(ctx.cart[1].quantity,3);
});
