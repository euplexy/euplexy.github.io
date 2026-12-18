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
  }
  apply();
  media.addEventListener('change',()=>{if(preference==='system')apply()});
  window.addEventListener('storage',event=>{
    if(event.key!==key)return;
    preference=['light','dark','system'].includes(event.newValue)?event.newValue:'system';
    apply();const select=document.getElementById('euplexy-theme-select');if(select)select.value=preference;
  });
  document.addEventListener('DOMContentLoaded',()=>{
    updateIcons(document.documentElement.dataset.theme==='dark');
    const header=document.querySelector('.site-header .header-right')||document.querySelector('.site-header');
    if(!header)return;
    const label=document.createElement('label');label.className='theme-control';
    const text=document.createElement('span');text.textContent='Theme';
    const select=document.createElement('select');select.id='euplexy-theme-select';select.setAttribute('aria-label','Color theme');
    for(const [value,name] of [['system','System'],['light','Light'],['dark','Dark']]){
      const option=document.createElement('option');option.value=value;option.textContent=name;select.append(option);
    }
    select.value=preference;select.addEventListener('change',()=>{
      preference=select.value;try{localStorage.setItem(key,preference)}catch{}apply();
    });
    label.append(text,select);header.append(label);
  });
})();
