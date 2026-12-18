(()=>{
  const build=document.querySelector('meta[name="euplexy-build"]')?.content;
  const dismissedKey='euplexy-update-dismissed';
  let registration,dirty=false,reloading=false,checking=false,pendingVersion='',banner,lastCheck=0;
  function safeToRefresh(){
    const url=new URL(location.href),hash=new URLSearchParams(url.hash.slice(1));
    const authOrPayment=['code','token_hash','access_token','payment','reference','trxref','admin_signin']
      .some(key=>url.searchParams.has(key)||hash.has(key));
    return !dirty&&!authOrPayment&&!document.querySelector('#cart-overlay:not([hidden]), dialog[open]');
  }
  function dismissed(version){
    try{return sessionStorage.getItem(dismissedKey)===version}catch{return false}
  }
  function showUpdate(){
    if(banner||dismissed(pendingVersion))return;
    banner=document.createElement('aside');banner.className='euplexy-update-notice';banner.setAttribute('role','status');
    const icon=document.createElement('span');icon.className='update-icon';icon.textContent='↻';icon.setAttribute('aria-hidden','true');
    const text=document.createElement('span');text.className='update-message';text.textContent='A fresh Euplexy update is ready.';
    const button=document.createElement('button');button.type='button';button.textContent='Refresh now';
    const later=document.createElement('button');later.type='button';later.className='update-later';later.textContent='Later';
    button.onclick=()=>{
      if(!safeToRefresh()){text.textContent='Finish your current activity before refreshing.';return}
      if(reloading||!navigator.onLine)return;
      reloading=true;button.disabled=true;text.textContent='Refreshing Euplexy…';
      try{sessionStorage.setItem(dismissedKey,pendingVersion)}catch{}
      location.reload();
    };
    later.onclick=()=>{try{sessionStorage.setItem(dismissedKey,pendingVersion)}catch{}banner.remove();banner=null};
    banner.append(icon,text,button,later);document.body.append(banner);
  }
  async function checkVersion(){
    if(!build||checking||reloading||!navigator.onLine||document.visibilityState==='hidden')return;
    checking=true;lastCheck=Date.now();
    try{
      const response=await fetch(new URL('version.json',document.baseURI),{cache:'no-store'});
      if(!response.ok)return;
      const {version}=await response.json();
      if(typeof version!=='string')return;
      if(version!==build){pendingVersion=version;showUpdate()}
      else{pendingVersion='';if(banner){banner.remove();banner=null}}
    }catch{}finally{checking=false}
  }
  document.addEventListener('input',event=>{
    const field=event.target;
    if(field instanceof Element&&field.matches('input:not([type="search"]), textarea, select, [contenteditable="true"]')&&
      (field.closest('form')||field.closest('#admin-shell')))dirty=true;
  });
  document.addEventListener('reset',()=>{dirty=false});
  function resume(){
    if(document.visibilityState!=='visible')return;
    // Refresh data in place. Returning from a browser prompt must never reload the page.
    if(Date.now()-lastCheck>30000){checkVersion();registration?.update().catch(()=>{})}
  }
  document.addEventListener('visibilitychange',resume);
  window.addEventListener('pageshow',event=>{if(event.persisted)resume()});
  window.addEventListener('online',checkVersion);
  if('serviceWorker' in navigator){
    const register=()=>navigator.serviceWorker.register('sw.js',{updateViaCache:'none'})
      .then(reg=>{registration=reg}).catch(()=>{});
    if(document.readyState==='complete')register();else window.addEventListener('load',register,{once:true});
  }
  if(build)checkVersion();
  if(document.body.classList.contains('admin-body'))return;
  const main=document.querySelector('main');if(!main)return;
  const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
  if(standalone)return;

  const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  const mobile=ios||/Android|Mobile/i.test(navigator.userAgent);
  if(!mobile)return;
  const area=document.createElement('aside');area.className='app-install app-install-mobile';area.hidden=true;
  const button=document.createElement('button');button.type='button';button.textContent='Add Euplexy to home screen';
  const status=document.createElement('p');status.hidden=true;status.setAttribute('role','status');
  const help=document.createElement('div');help.className='install-help';help.hidden=true;
  const title=document.createElement('strong');title.textContent='Add Euplexy to your home screen';
  const steps=document.createElement('ol');
  const close=document.createElement('button');close.type='button';close.textContent='Got it';
  help.append(title,steps,close);area.append(button,status,help);main.after(area);
  const supportsWebInstall=typeof navigator.install==='function'&&window.isSecureContext;
  function updateAvailability(){
    area.hidden=!(mobile||supportsWebInstall||window.euplexyInstallPrompt);
  }
  updateAvailability();
  function showHelp(){
    const instructions=ios
      ?['In Safari, tap the Share button.','Choose Add to Home Screen.','Tap Add to finish.']
      :['Open your browser’s menu (⋮).','Choose Install app or Add to Home screen.','Confirm the installation.'];
    steps.replaceChildren(...instructions.map(text=>{const li=document.createElement('li');li.textContent=text;return li}));
    help.hidden=false;button.setAttribute('aria-expanded','true');close.focus();
  }
  close.onclick=()=>{help.hidden=true;button.setAttribute('aria-expanded','false');button.focus()};
  button.setAttribute('aria-expanded','false');
  window.addEventListener('euplexy-install-ready',()=>{
    updateAvailability();help.hidden=true;
    button.setAttribute('aria-expanded','false');
  });
  button.onclick=async()=>{
    if(button.disabled)return;
    if(!supportsWebInstall&&!window.euplexyInstallPrompt){showHelp();return}
    button.disabled=true;status.hidden=true;help.hidden=true;
    try{
      // Invoke the browser API directly in the tap handler to retain user activation.
      if(supportsWebInstall){
        await navigator.install();
        status.textContent='Euplexy was installed or opened.';
        status.hidden=false;
      }else{
        const prompt=window.euplexyInstallPrompt;window.euplexyInstallPrompt=null;
        await prompt.prompt();
        const choice=await prompt.userChoice;
        if(choice.outcome==='dismissed'){
        status.textContent='Installation was cancelled. You can try again from your browser menu.';
        status.hidden=false;
        }else{
          status.textContent='Installation accepted. Look for Euplexy on your home screen.';
          status.hidden=false;
        }
      }
    }catch(error){
      if(error.name==='AbortError'){
        status.textContent='Installation was cancelled or is unavailable in this browser.';
      }else{
        status.textContent='This browser could not open the installation prompt.';
      }
      status.hidden=false;
      if(error.name!=='AbortError')showHelp();
    }
    finally{button.disabled=false}
  };
  window.addEventListener('euplexy-installed',()=>{area.hidden=true;window.euplexyInstallPrompt=null});
})();
