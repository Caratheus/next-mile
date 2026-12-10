// Next Mile: shared settings and notes. Plans are generated per person by generator.js and saved in their account.
let weeks=[],phases=[];   // filled in when a plan is started
const labels={easy:'Easy',rest:'Rest',workout:'Workout',long:'Long run',break:'Break',race:'Race'};
const DAY=864e5;let start=new Date(),race=new Date();
let meta={name:'',dist:5,goal:0};   // the active plan's name, distance and goal time (seconds)


// Plain-English notes shown on the workout detail screen. The first part of each pair is a pattern that matches the session text.
const WHY=[[/\[p(9|13\.5)\]/,'Practises goal race pace for long stretches, so the effort feels familiar and controlled on race day.'],[/^Fartlek/,'Mixes harder and easier minutes by feel. It builds speed and fitness without the pressure of exact splits.'],[/^(Short )?[Hh]ills/,'Hard uphill running builds leg strength and power with low impact. Jog back down to recover fully.'],[/^Tempo/,'Sustained, comfortably hard running raises the pace you can hold for longer, a key 5K ingredient.'],[/^Cruise/,'Tempo pace broken into chunks with short rests, so you spend more time at threshold than in one go.'],[/^Over-unders/,'Alternating slightly faster and slower running teaches your body to handle and recover from surges.'],[/^Progression/,'Starts easy and gets faster each block, teaching you to finish strong and pace sensibly.'],[/@ \[0\]|race pace|5K pace/,'Practises goal 5K pace so it feels familiar on race day.'],[/m @|km @/,'Faster reps with recovery build speed and the ability to hold a strong pace.']];
