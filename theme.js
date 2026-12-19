// Apply the saved preference before the page is painted.
(()=>{
  const key='euplexy-theme',media=matchMedia('(prefers-color-scheme: dark)');
  let preference='system';
  try{const saved=localStorage.getItem(key);if(['system','light','dark'].includes(saved))preference=saved}catch{}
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
      button.value=preference;
      button.dataset.mode=preference;
      button.setAttribute('aria-label','Color theme: '+preference);
      button.title='Color theme: '+preference;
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
    updateIcons(document.documentElement.dataset.theme==='dark');
    const header=document.querySelector('.site-header .header-right')||document.querySelector('.site-header');
    if(!header)return;
    const button=document.createElement('select');
    button.id='euplexy-theme-toggle';button.className='theme-toggle';
    button.innerHTML='<option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option>';
    button.addEventListener('change',()=>{
      preference=['system','light','dark'].includes(button.value)?button.value:'system';
      try{localStorage.setItem(key,preference)}catch{}apply();
    });
    const actions=header.querySelector('.header-actions');
    const cart=actions?.querySelector('.icon-button');
    if(cart)actions.insertBefore(button,cart);
    else header.append(button);
    apply();
  });
})();
