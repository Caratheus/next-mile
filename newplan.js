// Next Mile: the "New plan" screen. Uses generator.js to build a plan, then swaps it in.
let F={dist:'5',rdist:'5',runs:[0,1,3,6],long:6,q:'2',date:'',rtime:'',wkm:'',goal:''},P=null,ERR='';
const DN=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
const opt=(a,c)=>a.map(x=>`<option value="${x[0]}"${x[0]==c?' selected':''}>${x[1]}</option>`).join('');
const fld=(l,h)=>`<div class="fld"><label class="mute">${l}</label>${h}</div>`;
function new_(){
 const D=[['5','5K'],['10','10K']];
 let h=`<div class="card"><div class="big">Build a new plan</div><div class="mute">Starts next Monday. Your logged runs are kept.</div>`
 +fld('Goal distance',`<select data-f="dist">${opt(D,F.dist)}</select>`)
 +fld('Race date',`<input type="date" data-f="date" value="${F.date}">`)
 +fld('Recent race distance',`<select data-f="rdist">${opt(D,F.rdist)}</select>`)
 +fld('Recent race time (mm:ss or h:mm:ss)',`<input type="text" data-f="rtime" value="${F.rtime}" placeholder="21:16">`)
 +fld('Running days (tap to choose)',`<div class="dchips">${DN.map((n,i)=>`<button data-day="${i}" class="${F.runs.includes(i)?'on':''}">${n}</button>`).join('')}</div>`)
 +fld('Long run day',`<select data-f="long">${opt(F.runs.map(i=>[String(i),DN[i]]),F.long)}</select>`)
 +fld('Workouts per week',`<select data-f="q">${opt([['1','1'],['2','2']],F.q)}</select>`)
 +fld('Typical weekly km (optional)',`<input type="number" step="1" min="0" inputmode="decimal" data-f="wkm" value="${F.wkm}" placeholder="e.g. 40">`)
 +`<button class="btn" data-build="1">Build plan</button>`;
 if(ERR)h+=`<div class="warn">${ERR}</div>`;
 h+='</div>';
 if(P){
  const pv=t=>t.replace(/\[(-?\d+)\]/g,(m,o)=>mmss(P.eq5k/5+ +o)),dn=DN;
  h+=`<div class="card"><h2 class="mh">Your plan</h2><div class="mute">${P.weeks.length} weeks · about ${Math.round(P.avgKm)} km a week</div>
  <div class="blk"><h3>Your recent time is equivalent to</h3><div>${fmtT(P.eqGoal)} for ${F.dist}K</div></div>
  ${fld('Goal time (edit if you like)',`<input type="text" data-f="goal" value="${F.goal}">`)}
  ${P.warnings.map(w=>`<div class="warn">${w}</div>`).join('')}
  <div class="blk"><h3>Week 1</h3>${P.weeks[0].map((s,i)=>`<div class="mute"><b>${dn[i]}</b> ${pv(s[0])}</div>`).join('')}</div>
  <div class="note">Starting replaces your current plan.</div><button class="btn" data-start="1">Start this plan</button></div>`}
 if(S.plan)h+=`<button class="btn" data-orig="1">Go back to the original plan</button>`;
 return h}
function buildPreview(){
 ERR='';P=null;const rt=parseT(F.rtime),d=new Date(F.date+'T00:00:00');
 if(!F.runs.length)ERR='Pick at least one running day.';
 else if(!rt)ERR='Enter your recent race time as mm:ss (or h:mm:ss).';
 else if(!F.date||isNaN(d))ERR='Pick a race date.';
 else{const eq5=equiv(rt,+F.rdist,5);
  if(eq5<720||eq5>3000)ERR='That time looks unusual. Check it and the race distance.';
  else{const res=generatePlan({dist:+F.dist,race:d,eq5k:eq5,runDays:F.runs,longDay:+F.long,q:+F.q,wkm:parseFloat(F.wkm)||0,today:new Date(),goal:0});
   if(res.error)ERR=res.error;
   else{P=res;P.eq5k=eq5;P.eqGoal=equiv(rt,+F.rdist,+F.dist);P.meta.goal=goalFrom(P.eqGoal,res.weeks.length);F.goal=fmtT(P.meta.goal)}}}
 render()}
function startPlan(){
 if(!P)return;const g=parseT(F.goal);if(g)P.meta.goal=g;
 S.plan={weeks:P.weeks,phases:P.phases,start:P.start,race:P.race,meta:P.meta};S.time=Math.round(P.eq5k);S.moves=[];save();
 loadPlan(S.plan);P=null;tab='today';render()}
function toggleDay(d){const i=F.runs.indexOf(d);if(i<0)F.runs.push(d);else F.runs.splice(i,1);F.runs.sort((a,b)=>a-b);if(!F.runs.includes(+F.long))F.long=F.runs.includes(6)?6:F.runs[F.runs.length-1];render()}
