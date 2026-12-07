// Next Mile: optional sign-in and online saving with Supabase.
// Without signing in, the app still works and saves on this device only.
// The URL and publishable key are meant to be public; the security rules in Supabase protect each person's data.
const SB_URL='https://cnuemhjhhthlwtwuvieu.supabase.co',SB_KEY='sb_publishable_1WItqc9glnJ7Z6mCOwL9zg__w_aUZHy';
let sb=null,usr=null,aMsg='',AE='',pushT=null,authReady=false,authMode='up',recovering=/type=recovery/.test(location.hash);
try{if(window.supabase)sb=supabase.createClient(SB_URL,SB_KEY)}catch(e){}
// Tapping the link in a password reset email brings the person back here in 'recovery' mode.
if(sb)sb.auth.onAuthStateChange((ev,s)=>{if(ev=='PASSWORD_RECOVERY'){recovering=true;authReady=true;if(s)usr=s.user;render()}});

const pack=()=>({log:S.log,time:S.time,moves:S.moves,plan:S.plan,lastBackup:S.lastBackup||null});
function queuePush(){if(!sb||!usr)return;clearTimeout(pushT);pushT=setTimeout(push,1500)}
async function push(){
 if(!sb||!usr)return;
 try{const r=await sb.from('user_data').upsert({user_id:usr.id,data:pack(),updated_at:new Date(S.updated||Date.now()).toISOString()});
  aMsg=r.error?'Could not save online: '+r.error.message:'';if(tab=='paces')render()}catch(e){}}
// Newest copy wins. The first time a device meets an account, the two sets of logs are merged so nothing is lost.
async function pull(){
 if(!sb||!usr)return;
 try{const r=await sb.from('user_data').select('data,updated_at').eq('user_id',usr.id).maybeSingle();
  if(r.error){aMsg='Could not load online data: '+r.error.message;render();return}
  let wiped=false;
  if(S.cloudUser&&S.cloudUser!=usr.id){S={log:{},time:1276,moves:[],plan:null,updated:0};wiped=true;localStorage.setItem('plan5k',JSON.stringify(S))}
  if(!r.data){S.cloudUser=usr.id;localStorage.setItem('plan5k',JSON.stringify(S));await push();if(wiped)location.reload();return}
  const c=r.data.data||{},ct=Date.parse(r.data.updated_at);
  if(S.cloudUser!=usr.id){
   S.log=Object.assign({},S.log,c.log||{});if(c.plan)S.plan=c.plan;if(c.moves)S.moves=c.moves;if(c.time)S.time=c.time;
   S.cloudUser=usr.id;S.updated=Date.now();localStorage.setItem('plan5k',JSON.stringify(S));await push();location.reload();return}
  if(ct>(S.updated||0)){Object.assign(S,{log:c.log||{},time:c.time||S.time,moves:c.moves||[],plan:c.plan||null,updated:ct});
   localStorage.setItem('plan5k',JSON.stringify(S));location.reload()}
  else if((S.updated||0)>ct)await push()
 }catch(e){}}

function account_(){
 const h=t=>`<div class="card"><h2 class="mh">Account</h2>${t}</div>`;
 if(!sb)return h('<div class="mute">Online saving is not available right now (no connection to the sign-in service). The app still works on this device.</div>');
 if(usr)return h(`<div class="mute">Signed in as ${usr.email}. Your plan and runs save online.</div>${aMsg?`<div class="warn">${aMsg}</div>`:''}<button class="btn" data-out="1">Sign out</button><div class="note">Signing out keeps your plan and runs. Sign back in to carry on.</div>
 <button class="btn" data-delacct="1" style="color:#e0382b">Delete my account</button><div class="note">Permanently removes your account, plan and runs.</div>`);
 return h(`<div class="mute">Sign in to save your plan and runs online and use them on other devices. Optional.</div>
 ${fld('Email',`<input type="email" data-a="e" value="${AE}" autocomplete="email">`)}
 ${fld('Password (6+ characters)',`<input type="password" data-a="p" autocomplete="current-password">`)}
 ${aMsg?`<div class="${aMsg.startsWith('Check')?'note':'warn'}">${aMsg}</div>`:''}
 <div class="note">By creating an account you agree to the privacy notice on this page.</div>
 <button class="btn" data-signin="1">Sign in</button> <button class="btn" data-signup="1">Create account</button>`)}
async function doAuth(up){
 const e=document.querySelector('[data-a=e]').value.trim(),p=document.querySelector('[data-a=p]').value;AE=e;
 if(!e||p.length<6){aMsg='Enter your email and a password of at least 6 characters.';render();return}
 aMsg='Working...';render();
 try{const r=up?await sb.auth.signUp({email:e,password:p,options:{emailRedirectTo:location.origin+location.pathname}}):await sb.auth.signInWithPassword({email:e,password:p});
  if(r.error){aMsg=r.error.message;render();return}
  if(up&&!r.data.session){aMsg='Check your email and tap the link to confirm, then come back here and sign in.';authMode='in';render();return}
  aMsg='';usr=r.data.user;await pull();render()}
 catch(x){aMsg='Something went wrong. Check your connection and try again.';render()}}
async function signOut(){
 if(!confirm('Sign out? Your plan and runs are kept. Sign back in to carry on.'))return;
 await push();await sb.auth.signOut();location.reload()}

if(sb)sb.auth.getSession().then(r=>{usr=r.data.session?r.data.session.user:null;authReady=true;if(usr)pull();render()}).catch(()=>{authReady=true;render()});
else render();
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&usr)pull()});

function privacy_(){return `<div class="card"><details><summary><b>Privacy and important notes</b></summary>
 <div class="blk"><h3>What is stored</h3><div>Your email address, your plan, your logged runs and your paces. Nothing else: no location, no contacts, no tracking and no adverts.</div></div>
 <div class="blk"><h3>Where</h3><div>On your phone, and, once you sign in, in an online database run by our provider, Supabase. Access rules mean other users cannot see your data. The person running Next Mile has administrator access to the database, so can technically see what is stored. It is never shared or sold.</div></div>
 <div class="blk"><h3>Deleting your data</h3><div>You can delete your account and everything stored from the Paces tab at any time. Deleting is permanent. Signing out does not delete anything: your plan and runs stay in your account and on this phone for when you sign back in.</div></div>
 <div class="blk"><h3>Not coaching or medical advice</h3><div>Plans are general guidance made by a program. Build up gradually, stop if something hurts, and see a doctor or physiotherapist about injuries or health concerns before starting a new training plan.</div></div>
 </details></div>`}

// Which screen to show: loading, sign up / sign in, "start your plan", or the app itself.
function gateMode(){
 if(sb&&recovering)return 'reset';
 if(sb&&!authReady)return 'load';
 if(sb&&!usr)return 'auth';
 if(!sb&&!S.cloudUser)return 'auth';   // offline and never signed in on this device
 return S.plan?'app':'start'}
function auth_(){
 const up=authMode=='up';
 return `<div class="authp"><img class="logo" src="logo.svg" alt="Next Mile"><h1>Next Mile</h1><div class="mute">Training plans that fit your week.</div>
 <div class="card">${!sb?'<div class="warn">You need an internet connection to sign up or sign in. Connect and reload.</div>':''}
 <div class="big">${up?'Create your account':'Welcome back'}</div>
 ${fld('Email',`<input type="email" data-a="e" value="${AE}" autocomplete="email">`)}
 ${fld('Password (6+ characters)',`<input type="password" data-a="p" autocomplete="${up?'new-password':'current-password'}">`)}
 ${aMsg?`<div class="${aMsg.startsWith('Check')?'note':'warn'}">${aMsg}</div>`:''}
 <button class="btn wide" data-${up?'signup':'signin'}="1">${up?'Create account':'Sign in'}</button>
 ${up?'':'<div class="note"><button class="lnk" data-forgot="1">Forgot password?</button></div>'}
 <div class="note">${up?'Already have an account?':'New here?'} <button class="lnk" data-authmode="${up?'in':'up'}">${up?'Sign in':'Create an account'}</button></div>
 <div class="note">You only need to sign in once on this device. By continuing you agree to the privacy notice below.</div></div>${privacy_()}<div class="note">Next Mile ${typeof APP_VERSION!='undefined'?APP_VERSION:''}</div></div>`}

async function forgot(){
 const e=document.querySelector('[data-a=e]').value.trim();AE=e;
 if(!e){aMsg='Enter your email above, then tap "Forgot password?".';render();return}
 try{const r=await sb.auth.resetPasswordForEmail(e,{redirectTo:location.origin+location.pathname});
  aMsg=r.error?r.error.message:'Check your email for a link to reset your password.'}
 catch(x){aMsg='Something went wrong. Check your connection and try again.'}
 render()}
function reset_(){return `<div class="authp"><img class="logo" src="logo.svg" alt="Next Mile"><h1>Next Mile</h1><div class="card"><div class="big">Set a new password</div>
 ${fld('New password (6+ characters)',`<input type="password" data-a="np" autocomplete="new-password">`)}
 ${aMsg?`<div class="warn">${aMsg}</div>`:''}<button class="btn wide" data-setpw="1">Save new password</button></div></div>`}
async function setPw(){
 const p=document.querySelector('[data-a=np]').value;
 if(p.length<6){aMsg='Choose a password of at least 6 characters.';render();return}
 const r=await sb.auth.updateUser({password:p});
 if(r.error){aMsg=r.error.message;render();return}
 recovering=false;aMsg='';history.replaceState(null,'',location.pathname);usr=r.data.user;await pull();render()}
// Deleting needs a small database function (delete_my_account) because the browser may not delete users directly.
async function delAccount(){
 const t=prompt('This permanently deletes your account, plan and runs, and cannot be undone. Type DELETE to confirm.');
 if(t!=='DELETE'){if(t!==null)alert('Nothing was deleted.');return}
 const r=await sb.rpc('delete_my_account');
 if(r.error){alert('Could not delete the account: '+r.error.message);return}
 try{await sb.auth.signOut()}catch(e){}
 try{localStorage.removeItem('plan5k');Object.keys(localStorage).filter(k=>k.startsWith('sb-')).forEach(k=>localStorage.removeItem(k))}catch(e){}
 location.reload()}
