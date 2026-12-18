// Two identical text tracks keep the ribbon moving without a visible seam.
(()=>{
  function mount(bar){
    const track=document.createElement('div');
    track.className='brand-ticker-track';
    track.setAttribute('aria-hidden','true');
    for(let copy=0;copy<2;copy++){
      const group=document.createElement('div');
      group.className='brand-ticker-group';
      for(let i=0;i<16;i++){
        const word=document.createElement('span');
        word.className='brand-ticker-word';
        word.textContent='Quality and Excellence';
        group.append(word);
      }
      track.append(group);
    }
    const label=document.createElement('span');
    label.className='brand-ticker-label';
    label.textContent='Quality and Excellence';
    bar.classList.add('brand-ticker');
    bar.replaceChildren(label,track);
    bar.removeAttribute('aria-label');
  }
  document.querySelectorAll('.announcement').forEach(mount);
})();
