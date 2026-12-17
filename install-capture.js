// Capture the single-use browser prompt before deferred application scripts load.
window.addEventListener('beforeinstallprompt',event=>{
  event.preventDefault();
  window.euplexyInstallPrompt=event;
  window.dispatchEvent(new Event('euplexy-install-ready'));
});
window.addEventListener('appinstalled',()=>{
  window.euplexyInstallPrompt=null;
  window.dispatchEvent(new Event('euplexy-installed'));
});
