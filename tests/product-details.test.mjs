import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../store.js',import.meta.url),'utf8');
const functions=source.slice(source.indexOf('function openProductDetails(id){'),source.indexOf('function bindTilt()'));

function setup(){
  const element=(dataset={})=>({dataset,attrs:{},classList:{add(){},remove(){},toggle(){}},setAttribute(k,v){this.attrs[k]=v}});
  const image=element(),zoom=element(),counter=element(),add=element(),buy=element(),quantity=element(),label=element();
  const thumbs=[element({thumb:'0'}),element({thumb:'1'})],arrows=[element({gallery:'-1'}),element({gallery:'1'})],colors=[element({color:'Black'})];
  const gallery={querySelector:s=>s==='img'?image:s==='.detail-image-zoom'?zoom:counter};
  const nodes={'.product-detail-gallery':gallery,'.detail-add':add,'.detail-buy':buy,'.detail-quantity select':quantity,'.detail-selected-color':label};
  const page={querySelector:s=>nodes[s],querySelectorAll:s=>s==='[data-thumb]'?thumbs:s==='[data-gallery]'?arrows:s==='[data-color]'?colors:[add,buy]};
  let added=[],opened=0,navigation='';
  const document={baseURI:'https://example.com/',title:''};
  const context={document,location:{search:'?id=1'},URL,URLSearchParams,window:{location:{assign(url){navigation=url}},EuplexyColors:{value:()=> '#000000'}},products:[{id:1,name:'Phone',category:'phones',price:100,images:['front','back'],colors:['Black']}],$:id=>id==='product-page-content'?page:{click(){opened++}},esc:String,sectionLabel:String,discountLabel:()=>'',effectivePrice:p=>p.price,money:String,addToCart:(...args)=>{added.push(args);return true},renderCart(){},showCheckout:false,checkoutNotice:'',completedOrder:null};
  vm.runInNewContext(functions+';renderProductPage()',context);
  return {page,image,zoom,counter,thumbs,arrows,colors,add,buy,quantity,label,added,context,navigation:()=>navigation,opened:()=>opened};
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
  const t=setup();t.colors[0].onclick();assert.equal(t.label.textContent,'Black');
  t.quantity.onchange({target:{value:'3'}});t.buy.onclick();
  assert.deepEqual(Array.from(t.added[0]),[1,'Black',3,false]);
  assert.equal(t.context.showCheckout,true);assert.equal(t.opened(),1);
});
