// Next Mile: the plan generator. Pure maths and rules, no screens.
const RIEGEL=1.06;
const equiv=(sec,fromKm,toKm)=>sec*Math.pow(toKm/fromKm,RIEGEL);          // convert a race time to another distance
const goalFrom=(sec,weeks)=>sec*(1-Math.min(0.03,0.0025*weeks));           // modest improvement, capped at 3%
const pad=n=>String(n).padStart(2,'0');
function fmtT(s){s=Math.round(s);const h=Math.floor(s/3600),m=Math.floor(s%3600/60);return (h?h+':'+pad(m):m)+':'+pad(s%60)}
function parseT(v){const p=String(v||'').trim().split(':').map(Number);if(p.length<2||p.length>3||p.some(isNaN))return null;const s=p.length==3?p[0]*3600+p[1]*60+p[2]:p[0]*60+p[1];return s>0?s:null}

// Session library. [15] means "5K pace plus 15 sec/km" and is turned into a real pace on screen.
const LIB={
 5:{build:['Fartlek: 8 x 2 min comfortably hard / 1 min easy','Hills: 8 x 60s uphill at 5K effort, jog down','Tempo: 20 min continuous, [15] easing to [5]/km','Cruise intervals: 4 x 1.2km @ [13]/km, 60s jog'],
    spec:['5 x 800m @ [-7]/km, 200m jog','4 x 1000m @ [-5]/km, 90s jog','Over-unders: 2 x 10 min alternating 2 min @ [5] / 2 min @ [25]/km, 2 min jog between','3 x 1500m @ [0]/km (race pace), 2 min jog','Progression: 4 x 5 min at [30], [20], [10], [0]/km'],
    sharp:['6 x 400m @ [-15]/km, 60s jog','Short hills: 6 x 45s hard uphill, jog down'],
    race:'3 x 1km @ [0]/km, 2 min jog'},
 10:{build:['Fartlek: 8 x 2 min comfortably hard / 1 min easy','Hills: 8 x 60s uphill at 5K effort, jog down','Tempo: 25 min continuous, [15] easing to [8]/km','Cruise intervals: 4 x 1.6km @ [13]/km, 60s jog'],
    spec:['4 x 1.5km @ [11]/km, 90s jog','3 x 2km @ [11]/km, 2 min jog','Over-unders: 2 x 12 min alternating 2 min @ [5] / 2 min @ [25]/km, 2 min jog between','Tempo: 30 min continuous, [13]/km','Progression: 4 x 6 min at [30], [20], [10], [0]/km'],
    sharp:['5 x 1km @ [8]/km, 60s jog','Short hills: 6 x 45s hard uphill, jog down'],
    race:'3 x 1.5km @ [11]/km, 2 min jog'}};
// Which weekdays (0=Mon ... 6=Sun) are run days for 1-7 days a week. Sunday is always the long run.
const RUNS={1:[6],2:[1,6],3:[1,3,6],4:[0,1,3,6],5:[0,1,3,4,6],6:[0,1,2,3,4,6],7:[0,1,2,3,4,5,6]};
const QPREF=[1,3,4,2,0,5];   // preferred weekdays for workouts

function generatePlan(o){
 const MS=864e5,N=o.days,Q=Math.min(o.q,Math.max(0,N-1)),dist=o.dist,L=LIB[dist];
 const t=new Date(o.today);t.setHours(0,0,0,0);
 const start=new Date(t);start.setDate(start.getDate()+(7-(t.getDay()+6)%7)%7);   // next Monday (today if Monday)
 const race=new Date(o.race);race.setHours(0,0,0,0);
 let rw=Math.floor(Math.round((race-start)/MS)/7);
 if(race<start||rw<3)return{error:'Choose a race date at least 4 weeks away.'};
 if(rw>19){start.setDate(start.getDate()+(rw-19)*7);rw=19}
 const W=rw+1,dow=(race.getDay()+6)%7,pre=W-1,sh=pre>=4?1:0,sp=Math.max(1,Math.round((pre-sh)*0.4)),bu=pre-sh-sp;
 const ph=[];for(let i=0;i<W;i++)ph.push(i<bu?'Build':i<bu+sp?'Specific':i<pre?'Sharpen':'Race week');
 const per=o.eq5k<1200?8:o.eq5k<1500?7:o.eq5k<1800?6:5;
 const base=o.wkm>0?o.wkm:Math.max(8,N*per);
 const cl=(x,a,b)=>Math.max(a,Math.min(b,x)),r5=x=>Math.round(x*2)/2;
 const vol=i=>{const p=ph[i],peak=Math.min(1.35,1+0.06*(bu+sp-1));
  return p=='Race week'?base*0.55:p=='Sharpen'?base*peak*0.8:base*Math.min(1.35,1+0.06*i)*(i%4==3?0.85:1)};
 const REST=['Rest',0,'rest'],weeks=[];
 for(let i=0;i<W;i++){
  const v=vol(i),p=ph[i],runs=RUNS[N],key=p=='Build'?'build':p=='Specific'?'spec':'sharp';
  const qs=QPREF.filter(d=>runs.includes(d)).slice(0,Q),easy=runs.filter(d=>d!=6&&!qs.includes(d));
  const qk=r5(cl(v*0.16,6,13)),lk=N==1?r5(cl(v,4,dist==10?24:18)):r5(cl(v*0.3,6,dist==10?24:18));
  const ek=easy.length?r5(cl((v-qs.length*qk-lk)/easy.length,4,12)):0;
  const row=[];
  for(let d=0;d<7;d++){
   if(i==W-1){
    if(d>dow)break;
    if(d==dow){row.push(['RACE DAY: '+dist+'K',dist+3,'race']);continue}
    if(d==dow-1||!runs.includes(d)||d==6){row.push(REST);continue}
    row.push(qs[0]==d?[L.race,7.5,'workout']:['Easy '+Math.min(ek||5,5)+'km',Math.min(ek||5,5),'easy']);continue}
   if(!runs.includes(d))row.push(REST);
   else if(d==6)row.push(['Long run '+lk+'km easy',lk,'long']);
   else if(qs.includes(d))row.push([L[key][(i*2+qs.indexOf(d))%L[key].length],qk,'workout']);
   else row.push(['Easy '+ek+'km'+(d==easy[0]?' + strides':''),ek,'easy']);
  }
  weeks.push(row)}
 const tot=weeks.slice(0,-1).map(w=>w.reduce((a,s)=>a+s[1],0)),warnings=[];
 if(W<6)warnings.push('This is a short plan, so the build-up is quick. Keep easy runs easy.');
 if(N==7)warnings.push('Seven days a week leaves no full rest day. Consider making one easy run optional.');
 if(!(o.wkm>0))warnings.push('Weekly distance was estimated. Enter your typical weekly km for a better fit.');
 return{weeks,phases:ph,start:[start.getFullYear(),start.getMonth(),start.getDate()],race:[race.getFullYear(),race.getMonth(),race.getDate()],
  meta:{name:dist+'K plan',dist,goal:o.goal},avgKm:tot.reduce((a,b)=>a+b,0)/tot.length,warnings}}
