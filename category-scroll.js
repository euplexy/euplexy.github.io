// Keep category navigation usable with touch, a mouse wheel and the keyboard.
document.querySelectorAll('.market-category-nav .category-list').forEach(list=>{
  list.tabIndex=0;
  list.addEventListener('wheel',event=>{
    if(event.ctrlKey||Math.abs(event.deltaX)>=Math.abs(event.deltaY))return;
    const max=list.scrollWidth-list.clientWidth;
    if(max<=1)return;
    const delta=event.deltaY*(event.deltaMode===1?16:event.deltaMode===2?list.clientWidth:1);
    if((delta>0&&list.scrollLeft<max-1)||(delta<0&&list.scrollLeft>1)){
      event.preventDefault();
      list.scrollLeft+=delta;
    }
  },{passive:false});
  list.addEventListener('keydown',event=>{
    if(event.target!==list)return;
    if(event.key==='ArrowRight'||event.key==='ArrowLeft'){
      event.preventDefault();
      list.scrollBy({left:event.key==='ArrowRight'?160:-160,behavior:'auto'});
    }
  });
});
