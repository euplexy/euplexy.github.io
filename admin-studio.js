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

// Label table cells when the manager switches to the compact card layout.
(()=>{
  function labelTables(){
    document.querySelectorAll('.admin-table').forEach(table=>{
      const headings=Array.from(table.querySelectorAll('thead th'),th=>th.textContent.trim());
      table.querySelectorAll('tbody tr').forEach(row=>{
        Array.from(row.cells).forEach((cell,i)=>{
          if(cell.dataset.title) cell.dataset.column=cell.dataset.title;
          else cell.dataset.column=headings[i]||'';
        });
      });
    });
  }
  labelTables();
  new MutationObserver(labelTables).observe(document.body,{childList:true,subtree:true});
})();
