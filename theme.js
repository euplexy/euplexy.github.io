// Apply the saved preference before the page is painted.
(()=>{
  const key='euplexy-theme',media=matchMedia('(prefers-color-scheme: dark)');
  let preference='system';
  try{const saved=localStorage.getItem(key);if(['system','light','dark'].includes(saved))preference=saved}catch{}
  const icon=body=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+body+'</svg>';
  const sun=icon('<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>');
  const moon=icon('<path d="M20 15.5A9 9 0 0 1 8.5 4a9 9 0 1 0 11.5 11.5Z"/>');
  const system=icon('<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8m-4-4v4"/>');
  function updateIcons(dark){
    for(const meta of document.querySelectorAll?.('meta[name="theme-color"]')||[]){
      meta.setAttribute('content',dark?'#171719':'#fcba8a');
    }
    for(const link of document.querySelectorAll?.('link[rel="icon"],link[rel="apple-touch-icon"]')||[]){
      if(!link.dataset.euplexyLightIcon)link.dataset.euplexyLightIcon=link.getAttribute('href');
      const size=link.rel==='apple-touch-icon'?180:64;
      link.setAttribute('href',dark?'public/euplexy-app-dark-'+size+'.png':link.dataset.euplexyLightIcon);
    }
  }
  function apply(){
    const dark=preference==='dark'||(preference==='system'&&media.matches);
    document.documentElement.dataset.theme=dark?'dark':'light';
    document.documentElement.style.colorScheme=dark?'dark':'light';
    updateIcons(dark);
    const button=document.getElementById('euplexy-theme-toggle');
    if(button)button.innerHTML=dark?moon:sun;
    for(const item of document.querySelectorAll?.('.theme-option')||[]){
      item.setAttribute('aria-checked',String(item.dataset.mode===preference));
    }
  }
  apply();
  media.addEventListener('change',()=>{if(preference==='system')apply()});
  window.addEventListener('storage',event=>{
    if(event.key!==key)return;
    preference=['light','dark','system'].includes(event.newValue)?event.newValue:'system';
    apply();
  });
  document.addEventListener('DOMContentLoaded',()=>{
    const header=document.querySelector('.site-header .header-right')||document.querySelector('.site-header');
    if(!header)return;
    const button=document.createElement('button');
    button.id='euplexy-theme-toggle';button.className='theme-toggle';button.type='button';
    button.setAttribute('aria-label','Choose color theme');
    button.setAttribute('aria-haspopup','menu');
    button.setAttribute('aria-controls','euplexy-theme-menu');
    button.setAttribute('aria-expanded','false');
    button.title='Choose color theme';
    const menu=document.createElement('div');
    menu.id='euplexy-theme-menu';menu.className='theme-menu';menu.hidden=true;
    menu.setAttribute('role','menu');menu.setAttribute('aria-label','Color theme');
    const options=[['system','System',system],['light','Light',sun],['dark','Dark',moon]].map(([mode,label,svg])=>{
      const item=document.createElement('button');
      item.type='button';item.className='theme-option';item.dataset.mode=mode;
      item.setAttribute('role','menuitemradio');item.setAttribute('aria-checked','false');item.tabIndex=-1;
      item.innerHTML=svg+'<span>'+label+'</span>';
      item.addEventListener('click',()=>{
        preference=mode;
        try{localStorage.setItem(key,preference)}catch{}apply();close(true);
      });
      menu.append(item);return item;
    });
    function position(){
      const rect=button.getBoundingClientRect();
      menu.style.top=Math.min(rect.bottom+8,Math.max(8,window.innerHeight-menu.offsetHeight-8))+'px';
      menu.style.left=Math.max(8,Math.min(rect.right-menu.offsetWidth,window.innerWidth-menu.offsetWidth-8))+'px';
    }
    function close(restore=false){
      if(menu.hidden)return;
      menu.hidden=true;button.setAttribute('aria-expanded','false');
      if(restore)button.focus();
    }
    function open(){
      menu.hidden=false;button.setAttribute('aria-expanded','true');position();
      options.find(item=>item.dataset.mode===preference)?.focus();
    }
    button.addEventListener('click',()=>{if(menu.hidden)open();else close(true)});
    menu.addEventListener('keydown',event=>{
      const index=options.indexOf(document.activeElement);
      if(event.key==='Escape'){event.preventDefault();close(true)}
      else if(['ArrowDown','ArrowUp','Home','End'].includes(event.key)){
        event.preventDefault();
        const next=event.key==='Home'?0:event.key==='End'?options.length-1:
          (index+(event.key==='ArrowDown'?1:-1)+options.length)%options.length;
        options[next].focus();
      }else if(event.key==='Tab')close(true);
    });
    document.addEventListener('click',event=>{if(!button.contains(event.target)&&!menu.contains(event.target))close()});
    window.addEventListener('resize',()=>{if(!menu.hidden)position()});
    window.addEventListener('scroll',()=>close(),true);
    const actions=header.querySelector('.header-actions');
    const cart=actions?.querySelector('.icon-button');
    if(cart)actions.insertBefore(button,cart);
    else header.append(button);
    document.body.append(menu);
    apply();
  });
})();
