/* My Brain: "Send to Emma" export. Adds one button to Settings.
   Reads the notes saved on this phone and shares them as one JSON file.
   Text only: photos and files are listed by name, never included.
   Nothing is sent anywhere by this code; the person picks where it goes. */
(function(){
 var KEYS={tasks:'tickoff',projects:'tickoff-proj',car:'tickoff-car',home:'tickoff-home',reviews:'tickoff-rev'};
 function read(k,fallback){try{var v=JSON.parse(localStorage.getItem(k));return v==null?fallback:v}catch(e){return fallback}}
 function names(o){var a=(o&&o.atts)||[];return a.map(function(f){return f&&f.name}).filter(Boolean)}
 function strip(o){if(!o||typeof o!=='object')return o;var c={},k;for(k in o){if(k!=='atts')c[k]=o[k]}c.attachment_names=names(o);return c}
 function buildExport(){
  var car=read(KEYS.car,{}),home=read(KEYS.home,{});
  var d=new Date(),p=function(n){return String(n).padStart(2,'0')};
  var stamp=d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate());
  var data={
   app:'my-brain',format:1,exported_at:d.toISOString(),exported_date:stamp,
   tasks:read(KEYS.tasks,[]).map(strip),
   projects:read(KEYS.projects,[]).map(strip),
   car:{name:car.name||'My car',records:(car.recs||[]).map(strip)},
   home:{name:home.name||'My house',records:(home.recs||[]).map(strip)},
   weekly_review_notes:read(KEYS.reviews,{})
  };
  return {name:'my-brain-export-'+stamp+'.json',text:JSON.stringify(data,null,2),counts:{tasks:data.tasks.length,projects:data.projects.length,car:data.car.records.length,home:data.home.records.length}};
 }
 window.__mbBuildExport=buildExport;
 if(typeof document==='undefined')return;
 function say(t){var m=document.getElementById('stExportMsg');if(m)m.textContent=t}
 async function run(){
  var r;try{r=buildExport()}catch(e){say('Could not read your notes.');return}
  var file;
  try{file=new File([r.text],r.name,{type:'application/json'})}catch(e){file=null}
  try{
   if(file&&navigator.canShare&&navigator.canShare({files:[file]})){
    await navigator.share({files:[file],title:'My Brain notes for Emma'});
    say('Shared: '+r.counts.tasks+' tasks, '+r.counts.projects+' projects.');return}
  }catch(e){if(e&&e.name==='AbortError'){say('');return}}
  try{
   var b=new Blob([r.text],{type:'application/json'}),u=URL.createObjectURL(b),a=document.createElement('a');
   a.href=u;a.download=r.name;document.body.appendChild(a);a.click();a.remove();
   setTimeout(function(){URL.revokeObjectURL(u)},4000);
   say('Saved '+r.name+' to this phone.');return
  }catch(e){}
  try{await navigator.clipboard.writeText(r.text);say('Copied. Paste it into an email to yourself.')}
  catch(e){say('Could not share. Try again.')}
 }
 function install(){
  var s=document.querySelector('#st .sheet'),c=document.getElementById('stClose');
  if(!s||!c||document.getElementById('stExport'))return;
  var w=document.createElement('div');
  w.innerHTML='<label>Send to Emma</label><button class="chp" id="stExport">Export notes</button>'+
   '<div class="nx" style="font-size:12px;color:var(--mute)">Saves your tasks, projects, car and home logs as one file. Send it to yourself. Photos and files are not included.</div>'+
   '<div class="flash" id="stExportMsg" style="color:var(--mute)"></div>';
  while(w.firstChild)s.insertBefore(w.firstChild,c);
  document.getElementById('stExport').addEventListener('click',run);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install);else install();
})();
