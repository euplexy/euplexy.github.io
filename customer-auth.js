(()=>{
  const client=window.EuplexySupabase.client;
  let sessionUser=null;
  const ready=client.auth.getSession().then(({data,error})=>{if(error)throw error;sessionUser=data.session?.user||null;return sessionUser});
  client.auth.onAuthStateChange((_event,session)=>{sessionUser=session?.user||null;window.dispatchEvent(new CustomEvent('euplexy-auth-change',{detail:sessionUser}))});
  const normalize=value=>String(value||'').trim().toLowerCase();
  const publicUser=user=>user?{id:user.id,email:user.email,name:user.user_metadata?.display_name||user.user_metadata?.name||user.email?.split('@')[0]||''}:null;
  async function register({name,email,password}){
    name=String(name||'').trim();email=normalize(email);
    if(name.length<2)throw new Error('Enter your name.');
    if(password.length<10)throw new Error('Use a password with at least 10 characters.');
    const emailRedirectTo=new URL('account.html',window.location.href).href;
    const {data,error}=await client.auth.signUp({email,password,options:{emailRedirectTo,data:{display_name:name}}});
    if(error)throw error;
    sessionUser=data.session?.user||null;
    return{user:publicUser(data.user),needsConfirmation:!data.session};
  }
  async function login({email,password}){
    const {data,error}=await client.auth.signInWithPassword({email:normalize(email),password});
    if(error)throw error;sessionUser=data.user;return publicUser(data.user);
  }
  async function resetPassword({email}){
    const redirectTo=new URL('account.html',window.location.href).href;
    const {error}=await client.auth.resetPasswordForEmail(normalize(email),{redirectTo});
    if(error)throw error;return true;
  }
  async function updatePassword({password}){
    if(password.length<10)throw new Error('Use a password with at least 10 characters.');
    const {data,error}=await client.auth.updateUser({password});
    if(error)throw error;sessionUser=data.user;return publicUser(data.user);
  }
  async function current(){await ready;const {data,error}=await client.auth.getUser();if(error&&error.name!=='AuthSessionMissingError')throw error;sessionUser=data.user||null;return publicUser(sessionUser)}
  async function signOut(){const {error}=await client.auth.signOut();if(error)throw error;sessionUser=null}
  async function purchaseHistory(userId){return window.EuplexySupabase.getCustomerOrders(userId)}
  window.EuplexyAccounts={ready,register,login,resetPassword,updatePassword,current,signOut,purchaseHistory};
})();
