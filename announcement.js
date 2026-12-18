// A continuous brand ribbon. The duplicate track makes the loop seamless.
(()=>{
  function mount(bar){
    const track=document.createElement('div');track.className='brand-ticker-track';track.setAttribute('aria-hidden','true');
    for(let copy=0;copy<2;copy++){
      const group=document.createElement('div');group.className='brand-ticker-group';
      for(let i=0;i<16;i++){
        const word=document.createElement('span');word.className='brand-ticker-word';word.textContent='Euplexy';
        const dot=document.createElement('i');dot.className='brand-ticker-dot';
        group.append(word,dot);
      }
      track.append(group);
    }
    const label=document.createElement('span');label.className='brand-ticker-label';label.textContent='Euplexy';
    const toggle=document.createElement('button');toggle.type='button';toggle.className='brand-ticker-toggle';
    toggle.setAttribute('aria-label','Pause brand banner');toggle.setAttribute('aria-pressed','false');toggle.textContent='Ⅱ';
    toggle.onclick=()=>{
      const paused=bar.classList.toggle('is-paused');
      toggle.setAttribute('aria-pressed',String(paused));
      toggle.setAttribute('aria-label',paused?'Resume brand banner':'Pause brand banner');
      toggle.textContent=paused?'▶':'Ⅱ';
    };
    bar.classList.add('brand-ticker');bar.replaceChildren(label,track,toggle);
    bar.removeAttribute('aria-label');
  }
  document.querySelectorAll('.announcement').forEach(mount);
})();
