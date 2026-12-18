// Refresh shared catalogue data without interrupting forms or navigation.
(()=>{
  function watch({includeInactive=false,onChange,onError=()=>{}}){
    let stopped=false,busy=false,last='',timer;
    async function refresh(){
      if(stopped||busy||document.hidden||!navigator.onLine)return;
      busy=true;
      try{
        const api=window.EuplexySupabase;
        const [products,settings]=await Promise.all([api.listProducts({includeInactive}),api.getSettings()]);
        if(stopped)return;
        const signature=JSON.stringify([products,settings]);
        if(signature!==last){last=signature;onChange(products,settings)}
      }catch(error){if(!stopped)onError(error)}
      finally{busy=false}
    }
    const visible=()=>{if(!document.hidden)refresh()};
    window.addEventListener('focus',refresh);
    window.addEventListener('online',refresh);
    document.addEventListener('visibilitychange',visible);
    timer=setInterval(refresh,45000);
    refresh();
    return {refresh,stop(){stopped=true;clearInterval(timer);window.removeEventListener('focus',refresh);
      window.removeEventListener('online',refresh);document.removeEventListener('visibilitychange',visible)}};
  }
  window.EuplexyCatalogueSync={watch};
})();
