(()=>{
  if('serviceWorker' in navigator){
    window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}),{once:true});
  }
  if(document.body.classList.contains('admin-body'))return;
  const main=document.querySelector('main');if(!main)return;
  const area=document.createElement('aside');area.className='app-install';area.hidden=true;
  const button=document.createElement('button');button.type='button';button.textContent='Add Euplexy to home screen';
  const hint=document.createElement('p');hint.hidden=true;area.append(button,hint);main.after(area);
  let installPrompt=null;
  const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
  if(standalone)return;
  window.addEventListener('beforeinstallprompt',event=>{
    event.preventDefault();installPrompt=event;area.hidden=false;
  });
  const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  if(ios)area.hidden=false;
  button.onclick=async()=>{
    if(installPrompt){
      const prompt=installPrompt;installPrompt=null;await prompt.prompt();await prompt.userChoice;area.hidden=true;
    }else{
      hint.textContent='Open your browser’s Share menu, then choose Add to Home Screen.';hint.hidden=false;
    }
  };
  window.addEventListener('appinstalled',()=>{area.hidden=true;installPrompt=null});
})();
