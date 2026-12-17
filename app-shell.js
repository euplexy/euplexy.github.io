(()=>{
  if('serviceWorker' in navigator){
    window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}),{once:true});
  }
  if(document.body.classList.contains('admin-body'))return;
  const main=document.querySelector('main');if(!main)return;
  const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
  if(standalone)return;

  const area=document.createElement('aside');area.className='app-install';area.hidden=true;
  const button=document.createElement('button');button.type='button';button.textContent='Add Euplexy to home screen';
  const status=document.createElement('p');status.hidden=true;status.setAttribute('role','status');
  const help=document.createElement('div');help.className='install-help';help.hidden=true;
  const title=document.createElement('strong');title.textContent='Add Euplexy to your home screen';
  const steps=document.createElement('ol');
  const close=document.createElement('button');close.type='button';close.textContent='Got it';
  help.append(title,steps,close);area.append(button,status,help);main.after(area);
  let installPrompt=null;
  const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  const mobile=ios||/Android|Mobile/i.test(navigator.userAgent);
  if(mobile)area.hidden=false;
  function showHelp(){
    const instructions=ios
      ?['In Safari, tap the Share button.','Choose Add to Home Screen.','Tap Add to finish.']
      :['Open your browser’s menu (⋮).','Choose Install app or Add to Home screen.','Confirm the installation.'];
    steps.replaceChildren(...instructions.map(text=>{const li=document.createElement('li');li.textContent=text;return li}));
    help.hidden=false;button.setAttribute('aria-expanded','true');close.focus();
  }
  close.onclick=()=>{help.hidden=true;button.setAttribute('aria-expanded','false');button.focus()};
  button.setAttribute('aria-expanded','false');
  window.addEventListener('beforeinstallprompt',event=>{
    event.preventDefault();installPrompt=event;area.hidden=false;help.hidden=true;
    button.setAttribute('aria-expanded','false');
  });
  button.onclick=async()=>{
    if(!installPrompt){showHelp();return}
    const prompt=installPrompt;installPrompt=null;button.disabled=true;status.hidden=true;
    try{
      // Browsers require a user gesture and their own installation confirmation.
      await prompt.prompt();
      const choice=await prompt.userChoice;
      if(choice.outcome==='dismissed'){
        status.textContent='Installation was cancelled. You can try again from your browser menu.';
        status.hidden=false;
      }
    }catch{showHelp()}
    finally{button.disabled=false}
  };
  window.addEventListener('appinstalled',()=>{area.hidden=true;installPrompt=null});
})();
