// Next Mile: app version, "new version ready" banner, and the feedback form.
// When you release, bump APP_VERSION here AND the cache name in sw.js so phones notice the update.
const APP_VERSION='v18';
let swReg=null,updMsg='',fbMsg='',fbText='',hadCtl=!!(navigator.serviceWorker&&navigator.serviceWorker.controller);
if('serviceWorker' in navigator){
 navigator.serviceWorker.register('sw.js').then(r=>{swReg=r}).catch(()=>{});
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(hadCtl)showUpdate();hadCtl=true});   // a new version has taken over
}
function showUpdate(){
 if(document.querySelector('.upd'))return;
 const b=document.createElement('div');b.className='upd';b.innerHTML='<span>A new version is ready</span><button>Refresh</button>';
 b.querySelector('button').onclick=()=>location.reload();document.body.appendChild(b)}
async function checkUpdate(){
 updMsg='Checking...';render();
 try{if(!swReg)throw 0;await swReg.update();updMsg='Checked. If a newer version exists, a banner will appear.'}catch(e){updMsg='Could not check right now. Are you online?'}
 render()}
function version_(){return `<div class="card"><h2 class="mh">About</h2><div class="mute">Next Mile ${APP_VERSION}</div>${updMsg?`<div class="note">${updMsg}</div>`:''}<button class="btn" data-upd="1">Check for updates</button></div>`}
function feedback_(){return `<div class="card"><h2 class="mh">Send feedback</h2><div class="mute">Something confusing, broken or missing? Tell us.</div>
 <div class="fld"><textarea id="fb" maxlength="2000" placeholder="Your message">${fbText}</textarea></div>
 ${fbMsg?`<div class="${fbMsg.startsWith('Thanks')?'note':'warn'}">${fbMsg}</div>`:''}<button class="btn" data-fb="1">Send</button></div>`}
async function sendFb(){
 const t=document.getElementById('fb').value.trim();fbText=t;
 if(!t){fbMsg='Write a message first.';render();return}
 if(!sb||!usr){fbMsg='Sign in to send feedback.';render();return}
 try{const r=await sb.from('feedback').insert({message:t,version:APP_VERSION});
  if(r.error)fbMsg='Could not send: '+r.error.message;else{fbMsg='Thanks, your feedback was sent.';fbText=''}}
 catch(e){fbMsg='Could not send. Check your connection.'}
 render()}
