import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../store.js',import.meta.url),'utf8');
const pricing=source.slice(source.indexOf('function configuredPrice('),source.indexOf('function effectivePrice('));
const functions=source.slice(source.indexOf('function openProductDetails('),source.indexOf('function bindTilt()'));

function setup(){
  const element=(dataset={})=>({dataset,attrs:{},classList:{add(){},remove(){},toggle(){}},setAttribute(k,v){this.attrs[k]=v}});
  const retry=element(),image=element(),zoom=element(),counter=element(),add=element(),buy=element(),quantity=element(),label=element();
  const thumbs=[element({thumb:'0'}),element({thumb:'1'})],arrows=[element({gallery:'-1'}),element({gallery:'1'})],colors=[element({color:'Black'})];
  const preview=element();preview.querySelector=()=>element();preview.style={setProperty(){}};
  image.removeAttribute=()=>{image.src=''};
  const gallery={querySelector:s=>s==='.gallery-retry'?retry:s==='img'?image:s==='.detail-image-zoom'?zoom:s==='.finish-preview'?preview:counter};
  const option=element({option:'256 GB'}),optionLabel=element(),price=element(),purchasePrice=element();
  const nodes={'.product-detail-gallery':gallery,'.detail-add':add,'.detail-buy':buy,'.detail-quantity select':quantity,'.detail-selected-color':label,
    '.detail-selected-option':optionLabel,'.detail-purchase-price':purchasePrice,'.detail-price strong':price};
  const page={querySelector:s=>nodes[s]||null,querySelectorAll:s=>s==='[data-thumb]'?thumbs:s==='[data-gallery]'?arrows:s==='[data-color]'?colors:s==='[data-option]'?[option]:[add,buy]};
  let added=[],opened=0,navigation='';
  const document={baseURI:'https://example.com/',title:''};
  const context={document,location:{search:'?id=1'},URL,URLSearchParams,window:{location:{assign(url){navigation=url}},EuplexyColors:{value:()=> '#000000'}},products:[{id:1,name:'Phone',category:'phones',price:100,images:['front'],colors:['Black'],colorImages:{Black:'back'},optionType:'storage',optionValues:['256 GB'],optionPrices:{'256 GB':150}}],$:id=>id==='product-page-content'?page:{click(){opened++}},esc:String,sectionLabel:String,discountLabel:()=>'',effectivePrice:(p,o)=>p.optionPrices?.[o]??p.price,money:String,addToCart:(...args)=>{added.push(args);return true},renderCart(){},showCheckout:false,checkoutNotice:'',completedOrder:null};
  vm.runInNewContext(pricing+functions+';renderProductPage()',context);
  return {page,retry,image,zoom,counter,preview,thumbs,arrows,colors,option,price,add,buy,quantity,label,added,context,navigation:()=>navigation,opened:()=>opened};
}

test('product opens at its own address',()=>{
  const t=setup();vm.runInNewContext(functions+';openProductDetails(1)',t.context);
  assert.equal(t.navigation(),'https://example.com/product.html?id=1');
  assert.equal(t.context.document.title,'Phone — Euplexy');
});
test('gallery and zoom respond to thumbnail and arrow controls',()=>{
  const t=setup();assert.equal(t.image.src,'front');
  t.thumbs[1].onclick();assert.equal(t.image.src,'back');assert.equal(t.counter.textContent,'2 / 2');
  t.zoom.onclick();assert.equal(t.zoom.attrs['aria-pressed'],'true');
  t.arrows[1].onclick();assert.equal(t.image.src,'front');assert.equal(t.zoom.attrs['aria-pressed'],'false');
});
test('colour and quantity are passed into checkout',()=>{
  const t=setup();t.colors[0].onclick();assert.equal(t.label.textContent,'Black');assert.equal(t.image.src,'back');
  assert.equal(t.buy.disabled,true);t.option.onclick();assert.equal(t.price.textContent,'150');
  t.quantity.onchange({target:{value:'3'}});t.buy.onclick();
  assert.deepEqual(Array.from(t.added[0]),[1,'Black',3,false,'256 GB']);
  assert.equal(t.context.showCheckout,true);assert.equal(t.opened(),1);
});

test('unpriced finishes and options do not enable purchasing',()=>{
  const t=setup();t.context.products[0].optionPrices['256 GB']=0;
  t.colors[0].onclick();t.option.onclick();
  assert.equal(t.buy.disabled,true);assert.equal(t.price.textContent,'Price coming soon');
  delete t.context.products[0].colorImages.Black;t.colors[0].onclick();
  assert.equal(t.preview.hidden,false);assert.equal(t.zoom.hidden,true);
});

test('gallery skips failed photos and supports retry without leaving the product',()=>{
  const t=setup();
  t.image.onerror();
  assert.equal(t.retry.hidden,false);
  t.arrows[1].onclick();
  assert.equal(t.image.src,'back');
  assert.equal(t.retry.hidden,true);
  t.arrows[0].onclick();
  assert.equal(t.image.src,'back');
  t.image.onerror();
  t.retry.onclick();
  t.image.onload();
  assert.equal(t.zoom.hidden,false);
  assert.equal(t.retry.hidden,true);
});
