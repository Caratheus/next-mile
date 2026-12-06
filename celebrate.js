// Next Mile: the "run logged" moment: animated tick, confetti, a ping and a short buzz.
// Sounds are made with the browser's own audio, so there is no sound file to load.
let AC=null;
function unlock(){try{if(!AC)AC=new(window.AudioContext||window.webkitAudioContext)();if(AC.state=='suspended')AC.resume()}catch(e){}}
document.addEventListener('pointerdown',unlock);   // phones only allow sound after a tap
function ping(){
 if(!AC)return;const t=AC.currentTime;
 [[880,0],[1318.5,0.09]].forEach(([f,o])=>{const osc=AC.createOscillator(),g=AC.createGain();
  osc.type='sine';osc.frequency.value=f;g.gain.setValueAtTime(0.0001,t+o);
  g.gain.exponentialRampToValueAtTime(0.25,t+o+0.01);g.gain.exponentialRampToValueAtTime(0.0001,t+o+0.35);
  osc.connect(g);g.connect(AC.destination);osc.start(t+o);osc.stop(t+o+0.4)})}
function sound_(){return `<div class="card"><label class="swrow"><span>Celebration sound and vibration</span><input type="checkbox" data-snd="1"${S.mute?'':' checked'}></label></div>`}
function celebrate(key){
 const d=getD(key);if(!d)return;
 const t=totals(d.wi),done=days.filter(x=>x.wi==d.wi&&x.km>0).every(x=>parseFloat(S.log[iso(x.date)])>0);
 const cols=['#3558e6','#12a07a','#f0b84a','#ff7a4d','#8ba2ff'],el=document.createElement('div');el.className='cele';
 el.innerHTML=`<div class="cbox"><div class="ring"><svg viewBox="0 0 52 52"><circle class="rc" cx="26" cy="26" r="23"/><path class="rt" d="M14 27l8 8 16-17"/></svg></div>
  <div class="ct">${done?'Week complete':'Run logged'}</div><div class="cs">${parseFloat(S.log[key])} km · ${t.act.toFixed(1)} of ${t.plan} km this week</div></div>`
  +Array.from({length:22},(_,i)=>`<i class="cf" style="left:${Math.round(Math.random()*100)}%;background:${cols[i%5]};--d:${(0.9+Math.random()*0.9).toFixed(2)}s;--r:${Math.round(Math.random()*720-360)}deg;animation-delay:${(Math.random()*0.25).toFixed(2)}s"></i>`).join('');
 el.addEventListener('click',()=>el.remove());document.body.appendChild(el);setTimeout(()=>el.remove(),2200);
 if(!S.mute){ping();try{navigator.vibrate&&navigator.vibrate([25,40,25])}catch(e){}}}
