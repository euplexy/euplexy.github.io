(()=>{
  const auth=document.getElementById('admin-auth'),shell=document.getElementById('admin-shell');
  const passwordForm=document.getElementById('admin-password-login'),requestForm=document.getElementById('admin-otp-request'),verifyForm=document.getElementById('admin-otp-verify');
  const supabase=window.EuplexySupabase.client,ADMIN_TAB_SESSION='euplexy-admin-otp-session';
  let email='';
  const $=id=>document.getElementById(id);
  function message(id,text){const node=$(id);node.textContent=text;node.hidden=!text}
  function showPassword(){passwordForm.hidden=false;requestForm.hidden=true;verifyForm.hidden=true;message('password-error','');message('admin-auth-error','');message('otp-error','')}
  function showRequest(){passwordForm.hidden=true;requestForm.hidden=false;verifyForm.hidden=true;message('password-error','');message('admin-auth-error','');message('otp-error','')}
  function showVerify(){passwordForm.hidden=true;requestForm.hidden=true;verifyForm.hidden=false;message('otp-error','');$('admin-otp-code').value='';$('admin-otp-code').focus()}
  async function ensureAdminMfa(){
    const mfa=supabase.auth.mfa;
    const assurance=await mfa.getAuthenticatorAssuranceLevel();
    if(assurance.error)throw assurance.error;
    if(assurance.data.currentLevel==='aal2')return;
    const factors=await mfa.listFactors();if(factors.error)throw factors.error;
    let factorId=factors.data.totp[0]?.id||null;
    passwordForm.hidden=requestForm.hidden=verifyForm.hidden=true;
    const form=document.createElement('form');form.className='admin-login-card';
    form.innerHTML='<span class="admin-kicker">EUplexy security</span><h1>Authenticator verification</h1><p id="mfa-help"></p><button type="button" class="admin-primary" id="mfa-setup" hidden>Set up authenticator</button><div id="mfa-setup-details" hidden><img id="mfa-qr" alt="Authenticator setup QR code" width="180" height="180"><p>Manual setup key</p><code id="mfa-secret"></code></div><label class="admin-field" id="mfa-code-field" hidden><span>Authenticator code</span><input id="mfa-code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" required></label><p class="auth-error" id="mfa-error" hidden></p><button type="submit" class="admin-primary" id="mfa-verify" hidden>Verify and continue</button><button type="button" class="admin-secondary" id="mfa-cancel">Cancel and sign out</button>';
    auth.append(form);
    const help=form.querySelector('#mfa-help'),setup=form.querySelector('#mfa-setup'),details=form.querySelector('#mfa-setup-details'),field=form.querySelector('#mfa-code-field'),code=form.querySelector('#mfa-code'),verify=form.querySelector('#mfa-verify'),error=form.querySelector('#mfa-error');
    const report=e=>{error.textContent=e.message||'Verification failed. Try again.';error.hidden=false};
    const showCode=()=>{field.hidden=verify.hidden=false;code.focus()};
    help.textContent=factorId?'Enter the code from your authenticator app.':'Add an authenticator app to protect your store manager.';
    if(factorId)showCode();else setup.hidden=false;
    return new Promise((resolve,reject)=>{
      setup.onclick=async()=>{setup.disabled=true;error.hidden=true;try{
        const existing=await mfa.listFactors();if(existing.error)throw existing.error;
        for(const f of existing.data.all||[]){if(f.status==='unverified'&&f.factor_type==='totp'&&f.friendly_name==='Euplexy admin'){const removed=await mfa.unenroll({factorId:f.id});if(removed.error)throw removed.error}}
        const enrolled=await mfa.enroll({factorType:'totp',friendlyName:'Euplexy admin',issuer:'Euplexy'});if(enrolled.error)throw enrolled.error;
        factorId=enrolled.data.id;
        const qr=enrolled.data.totp.qr_code;
        form.querySelector('#mfa-qr').src=qr.startsWith('data:image/')?qr:'data:image/svg+xml;utf8,'+encodeURIComponent(qr);
        form.querySelector('#mfa-secret').textContent=enrolled.data.totp.secret;
        details.hidden=false;setup.hidden=true;help.textContent='Scan this QR code with your authenticator app, then enter its six-digit code.';showCode();
      }catch(e){report(e)}finally{setup.disabled=false}};
      form.onsubmit=async event=>{event.preventDefault();if(!factorId)return;verify.disabled=true;error.hidden=true;try{
        const result=await mfa.challengeAndVerify({factorId,code:code.value.trim()});if(result.error)throw result.error;
        form.remove();resolve();
      }catch(e){code.value='';report(e);code.focus()}finally{verify.disabled=false}};
      form.querySelector('#mfa-cancel').onclick=()=>{form.remove();reject(new Error('Verification cancelled. Please sign in again.'))};
    });
  }
  async function openAdmin(user){if(!user)throw new Error('Sign in with an approved Euplexy administrator account.');if(!await window.EuplexySupabase.hasAdminGrant(user.id))throw new Error('This account does not have administrator access.');await ensureAdminMfa();sessionStorage.setItem(ADMIN_TAB_SESSION,'1');auth.hidden=true;shell.hidden=false;window.dispatchEvent(new CustomEvent('euplexy-admin-ready',{detail:user}))}
  async function verifyAdminSession(user){try{await openAdmin(user)}catch(error){await supabase.auth.signOut();sessionStorage.removeItem(ADMIN_TAB_SESSION);showPassword();throw error}}
  passwordForm.addEventListener('submit',async event=>{event.preventDefault();email=$('admin-password-email').value.trim().toLowerCase();const submit=passwordForm.querySelector('[type=submit]');submit.disabled=true;message('password-error','');try{const {data,error}=await supabase.auth.signInWithPassword({email,password:$('admin-password').value});if(error)throw error;await verifyAdminSession(data.user)}catch(error){message('password-error',error.message||'Unable to sign in. Check your password and try again.')}finally{submit.disabled=false}});
  async function sendCode(){email=$('admin-email').value.trim().toLowerCase();const submit=requestForm.querySelector('[type=submit]');submit.disabled=true;message('admin-auth-error','');try{const {error}=await supabase.auth.signInWithOtp({email,options:{shouldCreateUser:false}});if(error)throw error;showVerify()}catch(error){message('admin-auth-error',error.message||'Could not send a sign-in code. Try again shortly.')}finally{submit.disabled=false}}
  requestForm.addEventListener('submit',event=>{event.preventDefault();sendCode()});
  verifyForm.addEventListener('submit',async event=>{event.preventDefault();const code=$('admin-otp-code').value.trim();if(!/^[0-9]{6}$/.test(code)){message('otp-error','Enter the 6-digit code from your email.');return}const submit=verifyForm.querySelector('[type=submit]');submit.disabled=true;message('otp-error','');try{const {data,error}=await supabase.auth.verifyOtp({email,token:code,type:'email'});if(error)throw error;await verifyAdminSession(data.user)}catch(error){await supabase.auth.signOut();sessionStorage.removeItem(ADMIN_TAB_SESSION);message('otp-error',error.message||'That code is invalid or expired. Request a new code and try again.')}finally{submit.disabled=false}});
  $('use-admin-code').addEventListener('click',showRequest);$('back-to-password').addEventListener('click',showPassword);$('resend-admin-code').addEventListener('click',sendCode);$('back-to-admin-email').addEventListener('click',showRequest);
  $('admin-logout').addEventListener('click',async()=>{sessionStorage.removeItem(ADMIN_TAB_SESSION);await supabase.auth.signOut();shell.hidden=true;auth.hidden=false;showPassword()});
  window.EuplexyAccounts.ready.then(async()=>{if(sessionStorage.getItem(ADMIN_TAB_SESSION)!=='1'){await supabase.auth.signOut();showPassword();return}const {data,error}=await supabase.auth.getUser();if(error)throw error;if(data.user)await verifyAdminSession(data.user);else showPassword()}).catch(()=>showPassword());
})();
