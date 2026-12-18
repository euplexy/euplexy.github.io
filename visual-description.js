(()=>{
  function parse(text){
    const sections=[];let section=null,block=null;
    function current(){if(!section){section={heading:'',blocks:[]};sections.push(section)}return section}
    for(const line of String(text||'').replace(/\r/g,'').split('\n')){
      const h=line.match(/^#{1,3}\s+(.+)$/),b=line.match(/^[-•*]\s+(.+)$/);
      if(h){section={heading:h[1],blocks:[]};sections.push(section);block=null}
      else if(!line.trim()){block=null}
      else if(b){if(block?.type!=='bullets'){block={type:'bullets',items:[]};current().blocks.push(block)}block.items.push(b[1])}
      else{if(block?.type!=='text'){block={type:'text',value:''};current().blocks.push(block)}block.value+=(block.value?'\n':'')+line}
    }
    return sections.length?sections:[{heading:'',blocks:[{type:'text',value:''}]}];
  }
  function serialize(sections){
    return sections.map(s=>[s.heading.trim()?'## '+s.heading.trim():'',
      ...s.blocks.map(b=>b.type==='bullets'?b.items.map(x=>x.trim()).filter(Boolean).map(x=>'- '+x).join('\n'):b.value.trim())
    ].filter(Boolean).join('\n\n')).filter(Boolean).join('\n\n');
  }
  function mount(field,changed){
    let sections=[],last=null;
    const host=document.createElement('div');host.className='visual-description';
    field.closest('label').after(host);field.closest('label').style.display='none';
    function save(){field.value=serialize(sections);last=field.value;changed()}
    function button(label,fn){const b=document.createElement('button');b.type='button';b.className='admin-secondary';b.textContent=label;b.onclick=fn;return b}
    function render(){
      host.replaceChildren();
      sections.forEach((s,index)=>{
        const card=document.createElement('div');card.className='description-block';
        const title=document.createElement('label');title.className='admin-field';title.textContent='Section heading';
        const input=document.createElement('input');input.placeholder='e.g. Key features';input.value=s.heading;input.maxLength=120;
        input.oninput=()=>{s.heading=input.value;save()};title.append(input);card.append(title);
        s.blocks.forEach((block,bi)=>{
          if(block.type==='text'){
            const label=document.createElement('label');label.className='admin-field';label.textContent='Paragraph';
            const area=document.createElement('textarea');area.rows=3;area.placeholder='Write your product details here…';area.value=block.value;
            area.oninput=()=>{block.value=area.value;save()};label.append(area);card.append(label);
          }else{
            const list=document.createElement('div');list.className='description-bullets';
            block.items.forEach((item,i)=>{
              const row=document.createElement('div');row.className='admin-inline-add';
              const input=document.createElement('input');input.value=item;input.placeholder='Feature or specification';
              input.setAttribute('aria-label','Bullet point');input.oninput=()=>{block.items[i]=input.value;save()};
              row.append(input,button('Remove',()=>{block.items.splice(i,1);save();render()}));list.append(row);
            });
            list.append(button('+ Bullet point',()=>{block.items.push('');render()}));card.append(list);
          }
          card.append(button('Remove '+(block.type==='text'?'paragraph':'list'),()=>{s.blocks.splice(bi,1);save();render()}));
        });
        const actions=document.createElement('div');actions.className='description-actions';
        actions.append(button('+ Paragraph',()=>{s.blocks.push({type:'text',value:''});render()}),
          button('+ Bullet list',()=>{s.blocks.push({type:'bullets',items:['']});render()}));
        if(index>0)actions.append(button('Move up',()=>{[sections[index-1],sections[index]]=[sections[index],sections[index-1]];save();render()}));
        if(index<sections.length-1)actions.append(button('Move down',()=>{[sections[index+1],sections[index]]=[sections[index],sections[index+1]];save();render()}));
        actions.append(button('Remove section',()=>{if(confirm('Remove this description section?')){sections.splice(index,1);save();render()}}));
        card.append(actions);host.append(card);
      });
      host.append(button('+ Add description section',()=>{sections.push({heading:'',blocks:[{type:'text',value:''}]});render()}));
    }
    function refresh(){if(last===field.value)return;last=field.value;sections=parse(field.value);render()}
    refresh();return {refresh,host};
  }
  window.EuplexyVisualDescription={mount,parse,serialize};
})();
