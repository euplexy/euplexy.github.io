(()=>{
  if('serviceWorker' in navigator){
    window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}),{once:true});
  }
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
