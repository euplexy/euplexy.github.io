(()=>{
  const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function render(value){
    const lines=String(value||'').replace(/\r/g,'').split('\n');
    const html=[];let paragraph=[],bullets=[];
    const flush=()=>{
      if(paragraph.length){html.push('<p>'+paragraph.map(escape).join('<br>')+'</p>');paragraph=[]}
      if(bullets.length){html.push('<ul>'+bullets.map(x=>'<li>'+escape(x)+'</li>').join('')+'</ul>');bullets=[]}
    };
    for(const line of lines){
      const heading=line.match(/^#{1,3}\s+(.+)$/),bullet=line.match(/^[-•*]\s+(.+)$/);
      if(heading){flush();html.push('<h4>'+escape(heading[1])+'</h4>')}
      else if(bullet){if(paragraph.length)flush();bullets.push(bullet[1])}
      else if(!line.trim())flush();
      else{if(bullets.length)flush();paragraph.push(line)}
    }
    flush();return html.join('');
  }
  window.EuplexyDescription={render};
})();
