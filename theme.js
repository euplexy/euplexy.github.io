// Apply the saved preference before the page is painted.
(()=>{
  const key='euplexy-theme',media=matchMedia('(prefers-color-scheme: dark)');
  let preference='system';
  try{const saved=localStorage.getItem(key);if(['system','light','dark'].includes(saved))preference=saved}catch{}
  const sun='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/></svg>';
  const moon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 15.5A9 9 0 0 1 8.5 4a9 9 0 1 0 11.5 11.5Z"/></svg>';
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
    if(button){
      button.innerHTML=dark?sun:moon;
      button.setAttribute('aria-label',dark?'Switch to light mode':'Switch to dark mode');
      button.title=dark?'Switch to light mode':'Switch to dark mode';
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
    button.addEventListener('click',()=>{
      preference=document.documentElement.dataset.theme==='dark'?'light':'dark';
      try{localStorage.setItem(key,preference)}catch{}apply();
    });
    const actions=header.querySelector('.header-actions');
    const cart=actions?.querySelector('.icon-button');
    if(cart)actions.insertBefore(button,cart);
    else header.append(button);
    apply();
  });
})();
