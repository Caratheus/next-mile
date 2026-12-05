// Next Mile: backup and restore. Saves everything (plan, logged runs, moved sessions, paces) to a file and loads it back.
function backup_(){
 const lb=S.lastBackup?'Last backup: '+new Date(S.lastBackup).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}):'No backup yet.';
 return `<div class="card"><h2 class="mh">Backup</h2><div class="mute">Your data lives on this phone only. Save a copy now and then.</div>
 <div class="note">${lb}</div><button class="btn" data-export="1">Save backup file</button>
 <div class="fld"><label class="mute">Restore from a backup file (replaces data on this device)</label><input type="file" accept=".json,application/json" data-imp="1"></div></div>`}
function exportBackup(){
 S.lastBackup=new Date().toISOString();save();
 const blob=new Blob([JSON.stringify({app:'next-mile',v:1,saved:S.lastBackup,data:S},null,1)],{type:'application/json'});
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='next-mile-backup-'+S.lastBackup.slice(0,10)+'.json';
 document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1000);render()}
function importBackup(file){
 if(!file)return;const r=new FileReader();
 r.onload=()=>{try{const o=JSON.parse(r.result);
  if(o.app!='next-mile'||!o.data||typeof o.data.log!='object')throw 0;
  if(!confirm('Replace the data on this device with this backup?'))return;
  S=Object.assign({log:{},time:1276,moves:[],plan:null},o.data);save();location.reload()}
  catch(e){alert('That file is not a Next Mile backup.')}};
 r.readAsText(file)}
