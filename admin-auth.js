(()=>{
  const $=id=>document.getElementById(id);
  const auth=$('admin-auth'),shell=$('admin-shell'),passwordForm=$('admin-password-login'),
    requestForm=$('admin-otp-request'),verifyForm=$('admin-otp-verify');
  const supabase=window.EuplexySupabase.client,sessionKey='euplexy-admin-session';
  let email='';
  function message(id,text){const node=$(id);node.textContent=text;node.hidden=!text}
  function showPassword(){passwordForm.hidden=false;requestForm.hidden=verifyForm.hidden=true;message('password-error','');message('admin-auth-error','');message('otp-error','')}
  function showRequest(){passwordForm.hidden=true;requestForm.hidden=false;verifyForm.hidden=true;message('admin-auth-error','');message('otp-error','')}
  function showVerify(){passwordForm.hidden=requestForm.hidden=true;verifyForm.hidden=false;$('admin-otp-code').value='';$('admin-otp-code').focus()}
  async function openAdmin(user){
    if(!user||!await window.EuplexySupabase.hasAdminGrant(user.id))throw new Error('This account does not have administrator access.');
    sessionStorage.setItem(sessionKey,'1');auth.hidden=true;shell.hidden=false;
    window.dispatchEvent(new CustomEvent('euplexy-admin-ready',{detail:user}));
  }
  async function finish(user){try{await openAdmin(user)}catch(error){await supabase.auth.signOut();sessionStorage.removeItem(sessionKey);throw error}}
  passwordForm.addEventListener('submit',async event=>{
    event.preventDefault();const button=passwordForm.querySelector('[type=submit]');button.disabled=true;message('password-error','');
    try{const {data,error}=await supabase.auth.signInWithPassword({email:$('admin-password-email').value.trim().toLowerCase(),password:$('admin-password').value});
      if(error)throw error;await finish(data.user);
    }catch(error){message('password-error',error.message||'Could not sign in.')}finally{button.disabled=false}
  });
  async function sendCode(){
    email=$('admin-email').value.trim().toLowerCase();const button=requestForm.querySelector('[type=submit]');button.disabled=true;message('admin-auth-error','');
    try{const emailRedirectTo=new URL('admin.html',document.baseURI).href+'?admin_signin=1';
      const {error}=await supabase.auth.signInWithOtp({email,options:{shouldCreateUser:false,emailRedirectTo}});
      if(error)throw error;showVerify();
    }catch(error){message('admin-auth-error',error.message||'Could not send your email.')}finally{button.disabled=false}
  }
  requestForm.addEventListener('submit',event=>{event.preventDefault();sendCode()});
  verifyForm.addEventListener('submit',async event=>{
    event.preventDefault();const code=$('admin-otp-code').value.trim(),button=verifyForm.querySelector('[type=submit]');
    if(!/^[0-9]{6}$/.test(code)){message('otp-error','Enter the six-digit email code.');return}
    button.disabled=true;message('otp-error','');
    try{const {data,error}=await supabase.auth.verifyOtp({email,token:code,type:'email'});if(error)throw error;await finish(data.user)}
    catch(error){message('otp-error',error.message||'That code is invalid or expired.')}finally{button.disabled=false}
  });
  $('use-admin-code').onclick=showRequest;$('back-to-password').onclick=showPassword;
  $('resend-admin-code').onclick=sendCode;$('back-to-admin-email').onclick=showRequest;
  $('admin-logout').onclick=async()=>{sessionStorage.removeItem(sessionKey);await supabase.auth.signOut();shell.hidden=true;auth.hidden=false;showPassword()};
  const callback=new URLSearchParams(location.search).get('admin_signin')==='1';
  window.EuplexyAccounts.ready.then(async()=>{
    if(!callback&&sessionStorage.getItem(sessionKey)!=='1'){showPassword();return}
    const {data,error}=await supabase.auth.getUser();if(error)throw error;
    if(data.user){await finish(data.user);if(callback)history.replaceState(null,'',location.pathname)}
    else showPassword();
  }).catch(()=>showPassword());
})();
