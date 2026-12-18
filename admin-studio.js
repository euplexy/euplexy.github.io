(()=>{
  const search=document.getElementById('catalogue-search'),filter=document.getElementById('catalogue-filter'),rows=document.getElementById('product-rows');
  if(!search||!rows)return;
  function apply(){
    const q=search.value.trim().toLowerCase();
    for(const row of rows.rows){
      const draft=row.textContent.includes('Draft');
      row.hidden=!row.textContent.toLowerCase().includes(q)||(filter.value==='draft'&&!draft)||(filter.value==='live'&&draft);
    }
  }
  search.addEventListener('input',apply);filter.addEventListener('change',apply);
  new MutationObserver(apply).observe(rows,{childList:true});
})();
