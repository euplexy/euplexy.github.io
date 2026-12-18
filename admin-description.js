(()=>{
  const field=document.getElementById('product-description');if(!field)return;
  field.rows=12;field.maxLength=10000;
  const tools=document.createElement('div');tools.className='description-editor-tools';
  tools.innerHTML=`<div><button type="button" class="admin-secondary" data-template>Insert description template</button>
    <span data-count aria-live="polite"></span></div>
    <p>Use ## for headings and - for bullet points. Add features, specifications, care instructions or service terms.</p>
    <details><summary>Preview product description</summary><div class="description-preview detail-description"></div></details>`;
  field.closest('label').after(tools);
  const count=tools.querySelector('[data-count]'),preview=tools.querySelector('.description-preview');
  const refresh=()=>{
    count.textContent=field.value.length+' / '+field.maxLength+' characters';
    preview.innerHTML=field.value.trim()?window.EuplexyDescription.render(field.value):'<p>No description yet.</p>';
  };
  tools.querySelector('[data-template]').onclick=()=>{
    const template='## Overview\n\n## Key features\n- \n\n## Specifications\n- \n\n## What to know before ordering\n';
    const start=field.selectionStart,end=field.selectionEnd;
    field.setRangeText((field.value&&start===end?'\n\n':'')+template,start,end,'end');
    field.dispatchEvent(new Event('input'));field.focus();
  };
  field.addEventListener('input',refresh);
  tools.querySelector('details').addEventListener('toggle',refresh);
  window.EuplexyDescriptionEditor={refresh};refresh();
})();
