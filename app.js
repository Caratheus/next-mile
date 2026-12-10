// Next Mile: the logic. Builds the screens, saves your logs and handles taps.
// Needs data.js to load first (it provides weeks, phases, labels, WHY and the dates).
const days=[];
function build(){days.length=0;weeks.forEach((w,i)=>w.forEach((d,j)=>days.push({date:new Date(start.getFullYear(),start.getMonth(),start.getDate()+i*7+j),wi:i,t:d[0],km:d[1],k:d[2]})))}
build();
const today=new Date();today.setHours(0,0,0,0);
const iso=d=>d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();
const fd=(d,o)=>d.toLocaleDateString('en-GB',o||{weekday:'short',day:'numeric',month:'short'});
let S={log:{},time:1276,moves:[],plan:null};
try{const s=JSON.parse(localStorage.getItem('plan5k')||'null');if(s)S=Object.assign(S,s)}catch(e){}
const save=()=>{S.updated=Date.now();try{localStorage.setItem('plan5k',JSON.stringify(S))}catch(e){}if(typeof queuePush=='function')queuePush()};
function loadPlan(p){weeks=p.weeks;phases=p.phases;start=new Date(...p.start);race=new Date(...p.race);meta=p.meta;build()}
if(S.plan)loadPlan(S.plan);
const swapD=(a,b)=>{['t','km','k'].forEach(f=>{const x=a[f];a[f]=b[f];b[f]=x})};
const getD=s=>days.find(d=>iso(d.date)==s);
const applyMoves=()=>S.moves.forEach(m=>{const a=getD(m[0]),b=getD(m[1]);if(a&&b)swapD(a,b)});
applyMoves();
const base=()=>S.time/5;
const mmss=s=>{s=Math.round(s);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const txt=t=>t.replace(/\[p(\d+(?:\.\d+)?)\]/g,(m,x)=>mmss(base()*(1+ +x/100))).replace(/\[(-?\d+)\]/g,(m,o)=>mmss(base()+ +o));
let tab='today',prev='today',openIso=null;
function totals(wi){const ds=days.filter(d=>d.wi==wi);return{plan:ds.reduce((a,d)=>a+d.km,0),act:ds.reduce((a,d)=>a+(parseFloat(S.log[iso(d.date)])||0),0)}}
function logIn(d){const v=S.log[iso(d.date)];return `<input type="number" step="0.1" min="0" inputmode="decimal" placeholder="km" data-d="${iso(d.date)}" value="${v??''}" aria-label="Actual km">`}
function info(d){
 const k=d.k,t=txt(d.t),y=(WHY.find(w=>w[0].test(d.t))||[])[1];
 if(k=='workout')return{title:d.t.includes(':')?d.t.split(':')[0]:'Intervals',warm:'10 min easy jog, then 3-4 short strides (about 20s, relaxed and quick).',main:t,cool:'10 min very easy jog, then a short walk and stretch.',why:y||'A harder session to build fitness for race day.'};
 if(k=='long')return{title:'Long run',warm:'Start very slowly for the first 10 minutes.',main:t,cool:'Finish with a few minutes of walking.',why:'Builds endurance and aerobic strength. Keep the easy parts conversational, so you could talk in full sentences.'+(d.t.includes('[p')?' The goal-pace finish practises your target pace on tired legs.':'')};
 if(k=='race')return{title:'Race day',warm:'15 min easy jog, a few strides and some leg swings.',main:rname(meta.dist)+' race. Start controlled, settle into an even pace and save your effort for the final stretch.',cool:'10 min easy jog or walk.',why:'Everything so far has been preparing for this. Trust your training.'};
 if(k=='break')return{title:'Christmas break',main:t,why:'Stay consistent and enjoy it. Keep easy runs easy.'};
 if(k=='rest')return{title:'Rest day',main:'Rest. A gentle walk is fine.',why:'Adaptation happens during rest, not just during runs.'};
 return{title:'Easy run',main:t,why:'Easy, conversational effort lets you recover and stay consistent. Add 4-6 strides after two easy runs a week.'}}
function detail_(){
 const d=days.find(x=>iso(x.date)==openIso);if(!d)return'';const f=info(d);
 const b=(h,v)=>v?`<div class="blk"><h3>${h}</h3><div>${v}</div></div>`:'';
 return `<button class="back" data-back="1">← Back</button><div class="card"><span class="chip k-${d.k}">${labels[d.k]}</span><div class="big">${f.title}</div><div class="mute">${fd(d.date,{weekday:'long',day:'numeric',month:'long'})}${d.km?' · planned '+d.km+' km':''}</div>${b('Warm-up',f.warm)}${b('Main set',f.main)}${b('Cool-down',f.cool)}${b('Why this session',f.why)}<div class="log"><label class="mute" for="a">Actual km</label>${logIn(d).replace('<input','<input id="a"')}</div></div>`+move_(d)}
let pend=null,msg='';
const HARD={workout:1,long:1,race:1};
const pairs=ks=>ks.reduce((n,k,i)=>n+(i&&HARD[k]&&HARD[ks[i-1]]?1:0),0);
function warnSwap(a,b){const ws=days.filter(x=>x.wi==a.wi),ks=ws.map(x=>x.k),n=pairs(ks),i=ws.indexOf(a),j=ws.indexOf(b);[ks[i],ks[j]]=[ks[j],ks[i]];return pairs(ks)>n}
function doSwap(a,b){swapD(a,b);S.moves.push([iso(a.date),iso(b.date)]);save();openIso=iso(b.date);pend=null;msg='Moved to '+fd(b.date)+'.';render();window.scrollTo(0,0)}
function move_(d){
 if(d.k=='race'||d.date<today)return'';
 const ts=days.filter(x=>x.wi==d.wi&&x!==d&&x.k!='race'&&x.date>=today);if(!ts.length)return'';
 let h=`<div class="card"><h2 class="mh">Move this session</h2><div class="mute">Pick a day to swap with.</div>`;
 if(msg)h+=`<div class="note">${msg}</div>`;
 h+='<div class="chips">'+ts.map(x=>`<button class="btn" data-swap="${iso(x.date)}">${fd(x.date,{weekday:'short',day:'numeric'})} · ${info(x).title}</button>`).join('')+'</div>';
 if(pend)h+=`<div class="warn">That puts two hard sessions on back-to-back days, so recovery will be tighter.<br><button class="btn" data-go="1">Move anyway</button> <button class="btn" data-no="1">Cancel</button></div>`;
 return h+`<button class="btn" data-reset="${d.wi}">Reset week to original</button></div>`}
function today_(){
 const i=days.findIndex(d=>iso(d.date)==iso(today));
 if(today<start){const n=Math.round((start-today)/DAY);return `<div class="card"><div class="big">Plan starts ${fd(start)}</div><div class="mute">${n} day${n==1?'':'s'} to go. First up: ${txt(days[0].t)}.</div></div>`}
 if(i<0)return `<div class="card"><div class="big">Race day has passed</div><div class="mute">Open the Plan tab to review your log.</div></div>`;
 const d=days[i],nx=days[i+1];
 let h=`<div class="card"><span class="chip k-${d.k}">${labels[d.k]}</span><div class="big">${txt(d.t)}</div><div class="mute">${fd(d.date,{weekday:'long',day:'numeric',month:'long'})}${d.km?' · planned '+d.km+' km':''}${d.k=='workout'?' · includes 10 min warm-up and cool-down':''}</div>`;
 if(d.km||d.k=='break')h+=`<div class="log"><label class="mute" for="a">Actual km</label>${logIn(d).replace('<input','<input id="a"')}</div>`;
 h+=`<button class="btn" data-open="${iso(d.date)}">Session details</button></div>`;
 if(nx)h+=`<div class="card"><div class="mute">Tomorrow · ${fd(nx.date)}</div><div style="margin-top:4px">${txt(nx.t)}</div></div>`;
 const t=totals(d.wi);
 h+=`<div class="card"><div class="mute">This week (${phases[d.wi]})</div><div style="margin-top:4px">${t.act.toFixed(1)} km logged${phases[d.wi]=='Christmas break'?'':' of '+t.plan+' planned'}</div></div>`;
 return h}
function plan_(){
 return weeks.map((w,i)=>{const ds=days.filter(d=>d.wi==i),t=totals(i),br=phases[i]=='Christmas break';
 return `<div class="card wk" id="w${i}"><h2>Week ${i+1} · ${phases[i]}</h2><div class="mute">${fd(ds[0].date,{day:'numeric',month:'short'})} – ${fd(ds[ds.length-1].date,{day:'numeric',month:'short'})} · ${br?'own schedule':t.plan+' km planned'} · ${t.act.toFixed(1)} km logged</div>`+
 ds.map(d=>`<div class="row k-${d.k}${iso(d.date)==iso(today)?' today':''}" data-open="${iso(d.date)}"><div class="d"><b>${fd(d.date,{weekday:'short'})}</b>${fd(d.date,{day:'numeric',month:'short'})}</div><div>${txt(d.t)}</div><div>${logIn(d)}</div></div>`).join('')+'</div>'}).join('')}
function paces_(){
 const rows=[['Easy',65,95],['Tempo',10,15],['5K pace',0,0],['Fast reps (800s, 1000s)',-7,-5],['Short reps (400s)',-15,-15]];
 return `<div class="card"><label class="mute" for="t">Current 5K time (mm:ss)</label><div class="log"><input type="text" id="t" value="${mmss(S.time)}" inputmode="numeric"><span class="mute">Session paces update with this.</span></div></div>
 <div class="card"><table><tr><th>Type</th><th>Pace per km</th></tr>${rows.map(r=>`<tr><td>${r[0]}</td><td>${r[1]==r[2]?mmss(base()+r[1]):mmss(base()+r[1])+' – '+mmss(base()+r[2])}</td></tr>`).join('')}</table>
 <div class="note">Starts from the Garmin estimate of 21:16. If sessions feel clearly too easy or hard, adjust the time by a few seconds.</div></div>`}
function render(){
 const v=document.getElementById('view'),gm=typeof gateMode=='function'?gateMode():'load';
 document.body.classList.toggle('gate',gm!='app'||tab=='new');
 if(gm!='app'){v.innerHTML=gm=='load'?'<div class="mute" style="text-align:center;margin-top:30vh">Loading...</div>':gm=='auth'?auth_():gm=='reset'?reset_():new_();return}
 v.innerHTML=tab=='detail'?detail_():tab=='today'?nextRun_():tab=='plan'?plan_():tab=='new'?new_():tab=='settings'?account_()+sound_()+feedback_()+privacy_()+backup_()+version_():goal_();
 if(tab=='today')v.innerHTML+='<div class="startnew"><button data-newplan="1">Start a New Plan</button></div>';
 document.querySelectorAll('.tabs button').forEach(b=>b.classList.toggle('on',b.dataset.t==(tab=='detail'?prev:tab)));
}
document.querySelector('.tabs').addEventListener('click',e=>{const bt=e.target.closest('[data-t]');if(!bt)return;const t=bt.dataset.t;tab=t;render();
 if(t=='plan'){const i=days.find(d=>iso(d.date)==iso(today));const el=document.getElementById('w'+(i?i.wi:0));if(el)el.scrollIntoView()}});
document.getElementById('view').addEventListener('change',e=>{
 const el=e.target;
 if(el.dataset.imp){importBackup(el.files[0]);return}
 if(el.dataset.f){F[el.dataset.f]=el.type=='checkbox'?el.checked:el.value;return}
 if(el.dataset.snd!==undefined){S.mute=!el.checked;save();return}
 if(el.dataset.d){const was=parseFloat(S.log[el.dataset.d])>0;if(el.value==='')delete S.log[el.dataset.d];else S.log[el.dataset.d]=el.value;save();render();if(!was&&parseFloat(el.value)>0)celebrate(el.dataset.d)}
 else if(el.id=='cur'||el.id=='gl'){const t=parseT(el.value);if(t){if(el.id=='cur'){meta.current=t;S.time=Math.round(equiv(t,meta.dist,5))}else meta.goal=t;save()}render()}
 else if(el.id=='t'){const m=el.value.trim().match(/^(\d{1,2}):(\d{2})$/);if(m&&+m[2]<60&&+m[1]>=12&&+m[1]<=40){S.time=+m[1]*60+ +m[2];save()}render()}});
document.getElementById('view').addEventListener('click',e=>{
 if(e.target.closest('input'))return;
 if(e.target.closest('[data-back]')){tab=prev;render();return}
 if(e.target.closest('[data-signin]')){doAuth(false);return}
 if(e.target.closest('[data-signup]')){doAuth(true);return}
 if(e.target.closest('[data-out]')){signOut();return}
 if(e.target.closest('[data-fb]')){sendFb();return}
 if(e.target.closest('[data-upd]')){checkUpdate();return}
 if(e.target.closest('[data-export]')){exportBackup();return}
 if(e.target.closest('[data-cancel]')){tab='today';render();return}
 if(e.target.closest('[data-newplan]')){tab='new';render();window.scrollTo(0,0);return}
 if(e.target.closest('[data-forgot]')){forgot();return}
 if(e.target.closest('[data-setpw]')){setPw();return}
 if(e.target.closest('[data-delacct]')){delAccount();return}
 const am=e.target.closest('[data-authmode]');if(am){authMode=am.dataset.authmode;aMsg='';render();return}
 const dy=e.target.closest('[data-cell]');if(dy){cycleCell(+dy.dataset.cell);return}
 if(e.target.closest('[data-build]')){buildPreview();return}
 if(e.target.closest('[data-start]')){startPlan();return}
 if(e.target.closest('[data-orig]')){S.plan=null;S.moves=[];save();location.reload();return}
 const sw=e.target.closest('[data-swap]');
 if(sw){const a=getD(openIso),b=getD(sw.dataset.swap);if(warnSwap(a,b)){pend=sw.dataset.swap;msg='';render()}else doSwap(a,b);return}
 if(e.target.closest('[data-go]')){doSwap(getD(openIso),getD(pend));return}
 if(e.target.closest('[data-no]')){pend=null;render();return}
 const rs=e.target.closest('[data-reset]');
 if(rs){S.moves=S.moves.filter(m=>getD(m[0]).wi!=+rs.dataset.reset);build();applyMoves();save();pend=null;msg='Week reset.';render();return}
 const o=e.target.closest('[data-open]');
 if(o){msg='';pend=null;if(tab!='detail')prev=tab;openIso=o.dataset.open;tab='detail';render();window.scrollTo(0,0)}});
render();
