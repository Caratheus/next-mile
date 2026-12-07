// Next Mile: the "New plan" screen. Uses generator.js to build a plan, then swaps it in.
let F={dist:'5',rdist:'5',grid:[1,2,0,2,0,0,3],date:'',rtime:'',wkm:'',goal:''},P=null,ERR='';
const GL=['Rest','Easy','Workout','Long'];
const DN=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
const opt=(a,c)=>a.map(x=>`<option value="${x[0]}"${x[0]==c?' selected':''}>${x[1]}</option>`).join('');
const fld=(l,h)=>`<div class="fld"><label class="mute">${l}</label>${h}</div>`;
function new_(){
 const D=[['5','5K'],['10','10K']];
 let h=`<div class="card">${S.plan?'<button class="back" data-cancel="1">← Back</button>':''}<div class="big">${S.plan?'Start a new plan':'Start your plan'}</div><div class="mute">${S.plan?'Starts next Monday. Your logged runs are kept.':'Tell us about your race and your week and we will build your plan.'}</div>`
 +fld('Goal distance',`<select data-f="dist">${opt(D,F.dist)}</select>`)
 +fld('Race date',`<input type="date" data-f="date" value="${F.date}">`)
 +fld('Recent race distance',`<select data-f="rdist">${opt(D,F.rdist)}</select>`)
 +fld('Recent race time (mm:ss or h:mm:ss)',`<input type="text" data-f="rtime" value="${F.rtime}" placeholder="21:16">`)
 +fld('Your week (tap a day to change it)',`<div class="dchips">${DN.map((n,i)=>`<button data-cell="${i}" class="g${F.grid[i]}">${n}<small>${GL[F.grid[i]]}</small></button>`).join('')}</div><div class="note">Rest, Easy, Workout or Long run. Only one long run.</div>`)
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
 if(!S.plan)h+=`<button class="btn" data-out="1">Sign out</button> <button class="btn" data-delacct="1" style="color:#e0382b">Delete my account</button>`;
 return h}
function buildPreview(){
 ERR='';P=null;const rt=parseT(F.rtime),d=new Date(F.date+'T00:00:00');
 if(!F.grid.some(x=>x>0))ERR='Pick at least one running day in your week.';
 else if(!rt)ERR='Enter your recent race time as mm:ss (or h:mm:ss).';
 else if(!F.date||isNaN(d))ERR='Pick a race date.';
 else{const eq5=equiv(rt,+F.rdist,5);
  if(eq5<720||eq5>3000)ERR='That time looks unusual. Check it and the race distance.';
  else{const res=generatePlan({dist:+F.dist,race:d,eq5k:eq5,grid:F.grid,wkm:parseFloat(F.wkm)||0,today:new Date(),goal:0});
   if(res.error)ERR=res.error;
   else{P=res;P.eq5k=eq5;P.eqGoal=equiv(rt,+F.rdist,+F.dist);P.meta.goal=goalFrom(P.eqGoal,res.weeks.length);F.goal=fmtT(P.meta.goal)}}}
 render()}
function startPlan(){
 if(!P)return;const g=parseT(F.goal);if(g)P.meta.goal=g;P.meta.current=Math.round(P.eqGoal);
 S.plan={weeks:P.weeks,phases:P.phases,start:P.start,race:P.race,meta:P.meta};S.time=Math.round(P.eq5k);S.moves=[];save();
 loadPlan(S.plan);P=null;tab='today';render();window.scrollTo(0,0)}
function cycleCell(i){const g=F.grid;g[i]=(g[i]+1)%4;if(g[i]==3)g.forEach((x,j)=>{if(j!=i&&x==3)g[j]=1});render()}

// ---- Next Run screen: the next session still to do, then what is coming up
function nextRun_(){
 const todo=days.filter(d=>d.km>0&&d.date>=today&&!(parseFloat(S.log[iso(d.date)])>0));
 if(!todo.length)return '<div class="card"><div class="big">Plan complete</div><div class="mute">Nothing left to run. Start a new plan below.</div></div>';
 const d=todo[0],f=info(d),n=Math.max(0,Math.ceil((race-today)/DAY)),dd=Math.round((d.date-today)/DAY),t=totals(d.wi);
 const when=dd<=0?'Today':dd==1?'Tomorrow':fd(d.date,{weekday:'long',day:'numeric',month:'short'});
 let h=`<div class="hero2"><div class="eyebrow">NEXT RUN · ${when.toUpperCase()}</div><div class="h2">${f.title}</div><div class="sess">${txt(d.t)}</div>
 <div class="meta">${d.km} km planned${d.k=='workout'?' · warm-up and cool-down included':''}</div>
 <div class="log"><label for="a">Actual km</label>${logIn(d).replace('<input','<input id="a"')}<button class="btn2" data-open="${iso(d.date)}">Details</button></div></div>`;
 h+=`<div class="card"><div class="mute">Week ${d.wi+1} · ${phases[d.wi]}</div><div class="prog"><i style="width:${Math.min(100,t.plan?t.act/t.plan*100:0)}%"></i></div><div class="mute">${t.act.toFixed(1)} of ${t.plan} km this week</div></div>`;
 const nx=todo.slice(1,4);
 if(nx.length)h+=`<div class="card"><h2 class="mh">Coming up</h2>${nx.map(x=>`<div class="up" data-open="${iso(x.date)}"><div class="d"><b>${fd(x.date,{weekday:'short'})}</b>${fd(x.date,{day:'numeric',month:'short'})}</div><div><div class="ut">${info(x).title}</div><div class="mute">${txt(x.t)}</div></div><div class="mute">${x.km} km</div></div>`).join('')}</div>`;
 if(getD(iso(today)))h+=`<div style="text-align:center;margin:4px 0 10px"><button class="lnk" data-open="${iso(today)}">Ran something else today? Log it</button></div>`;
 return h+`<div class="mute" style="text-align:center">${n} days to race day</div>`}
// ---- Goal screen: goal time, current PB and paces
function goal_(){
 const n=Math.max(0,Math.ceil((race-today)/DAY)),pct=Math.min(100,Math.max(0,(today-start)/(race-start)*100)),gain=meta.current&&meta.goal?meta.current-meta.goal:0;
 const rows=[['Easy',65,95],['Tempo',10,15],['10K pace',11,11],['5K pace',0,0],['Fast reps (800s, 1000s)',-7,-5],['Short reps (400s)',-15,-15]];
 return `<div class="hero2"><div class="eyebrow">GOAL · ${meta.dist}K</div><div class="h2 big2">${meta.goal?fmtT(meta.goal):'Set a goal'}</div>
 <div class="meta">Race day ${fd(race,{weekday:'short',day:'numeric',month:'short',year:'numeric'})} · ${n} days to go</div><div class="prog"><i style="width:${pct}%"></i></div></div>
 <div class="card"><div class="two">${fld('Current PB',`<input type="text" id="cur" value="${meta.current?fmtT(meta.current):''}" placeholder="mm:ss" inputmode="numeric">`)}${fld('Goal PB (end of plan)',`<input type="text" id="gl" value="${meta.goal?fmtT(meta.goal):''}" placeholder="mm:ss" inputmode="numeric">`)}</div>
 ${gain>0?`<div class="note">${fmtT(gain)} faster than your current best.</div>`:''}</div>
 <div class="card"><h2 class="mh">Your paces</h2><table>${rows.map(r=>`<tr><td>${r[0]}</td><td>${r[1]==r[2]?mmss(base()+r[1]):mmss(base()+r[1])+' – '+mmss(base()+r[2])} /km</td></tr>`).join('')}</table>
 <div class="note">Worked out from your current PB. If sessions feel clearly too easy or hard, adjust it by a few seconds.</div></div>`}
document.getElementById('gear').addEventListener('click',()=>{tab='settings';render();window.scrollTo(0,0)});
