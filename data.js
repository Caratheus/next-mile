// Next Mile: the plan itself. Edit sessions, weeks and dates here.
const E=['Easy 6km',6,'easy'],R=['Rest',0,'rest'],Q=['Own easy run',0,'break'];
const Wk=(t,l,h)=>[E,[t,8.5,'workout'],['Long run '+l+'km easy',l,'long'],[h,8.5,'workout'],R,R,E];
let weeks=[
Wk('Fartlek: 8 x 2 min comfortably hard / 1 min easy',12,'5 x 3 min @ [0]/km (5K pace), 90s jog'),
Wk('Hills: 8 x 60s uphill at 5K effort, jog down',13,'Tempo: 20 min continuous, [15] easing to [5]/km'),
[E,Q,['Longer easy run ~12km (suggested)',12,'break'],['Light session (suggested): pyramid fartlek 1-2-3-4-3-2-1 min at 5K effort, 1 min easy between',8,'break'],Q,Q,Q],
[Q,Q,['Longer easy run ~12km (suggested)',12,'break'],['Light session (suggested): 6 x 600m @ [-7]/km, 90s jog',8,'break'],Q,Q,E],
Wk('Cruise intervals: 4 x 1.2km @ [13]/km, 60s jog',13,'5 x 800m @ [-7]/km, 200m jog'),
Wk('Over-unders: 2 x 10 min alternating 2 min @ [5] / 2 min @ [25]/km, 2 min jog between',14,'4 x 1000m @ [-5]/km, 90s jog'),
Wk('Progression: 4 x 5 min at [30], [20], [10], [0]/km',13,'3 x 1500m @ [0]/km (race pace), 2 min jog'),
Wk('Short hills: 6 x 45s hard uphill, jog down',10.5,'6 x 400m @ [-15]/km, 60s jog'),
[['Easy 6km + strides',6,'easy'],['3 x 1km @ [0]/km, 2 min jog',7.5,'workout'],['25 min easy + 4 strides',5,'easy'],['RACE DAY: 5K',8,'race']]
];
let phases=['Build','Build','Christmas break','Christmas break','Specific','Specific','Specific','Sharpen','Race week'];
const labels={easy:'Easy',rest:'Rest',workout:'Workout',long:'Long run',break:'Break',race:'Race'};
const DAY=864e5;let start=new Date(2026,11,7),race=new Date(2027,1,4);
let meta={name:'5K plan',dist:5,goal:1276};   // the plan's name, distance and goal time (seconds)

// Plain-English notes shown on the workout detail screen. The first part of each pair is a pattern that matches the session text.
const WHY=[[/^Fartlek/,'Mixes harder and easier minutes by feel. It builds speed and fitness without the pressure of exact splits.'],[/^(Short )?[Hh]ills/,'Hard uphill running builds leg strength and power with low impact. Jog back down to recover fully.'],[/^Tempo/,'Sustained, comfortably hard running raises the pace you can hold for longer, a key 5K ingredient.'],[/^Cruise/,'Tempo pace broken into chunks with short rests, so you spend more time at threshold than in one go.'],[/^Over-unders/,'Alternating slightly faster and slower running teaches your body to handle and recover from surges.'],[/^Progression/,'Starts easy and gets faster each block, teaching you to finish strong and pace sensibly.'],[/@ \[0\]|race pace|5K pace/,'Practises goal 5K pace so it feels familiar on race day.'],[/m @|km @/,'Faster reps with recovery build speed and the ability to hold a strong pace.']];
