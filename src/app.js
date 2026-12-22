import {$,desktop,N,notify,icon,get,put} from './common.js';
const defaults={focus:25,break:5,auto:true,volume:60,alerts:false};
let prefs={...defaults},phase='focus',running=false,remaining=1500000,deadline=0,started=false,stats={},audio;
let queue=Promise.resolve();
function save(){
 const state={prefs:{...prefs},stats:{...stats}};
 queue=queue.then(()=>put('settings',state));
}
function day(){
 const now=new Date();return [now.getFullYear(),now.getMonth()+1,now.getDate()].join('-')
}
function today(){
 if(stats.date!==day())stats={date:day(),count:0,minutes:0};
 $('sessions').textContent=stats.count;$('minutes').textContent=stats.minutes
}
function readyAudio(){
 try{
  audio??=new (window.AudioContext||window.webkitAudioContext)();
  if(audio.state==='suspended')audio.resume().catch(()=>{})
 }catch{}
}
function chime(){
 if(!prefs.volume)return;
 readyAudio();
 if(!audio){notify('Audio is unavailable.');return}
 const t=audio.currentTime;
 const tones=phase==='focus'?[659,988]:[988,659];
 tones.forEach((f,i)=>{
  const oscillator=audio.createOscillator(),gain=audio.createGain();
  const at=t+i*.24;
  oscillator.frequency.value=f;oscillator.connect(gain);gain.connect(audio.destination);
  gain.gain.setValueAtTime(.0001,at);
  gain.gain.exponentialRampToValueAtTime(.3*prefs.volume/100,at+.025);
  gain.gain.exponentialRampToValueAtTime(.0001,at+1.4);
  oscillator.start(at);oscillator.stop(at+1.5)
 })
}
async function alertUser(message){
 notify(message);chime();
 if(!prefs.alerts)return;
 try{
  if(desktop)await N.os.showNotification('Focus Bell',message);
  else new Notification('Focus Bell',{body:message})
 }catch{notify(message+' Notifications unavailable.')}
}
const other=()=>phase==='focus'?'break':'focus';
const title=()=>phase==='focus'?'Focus':'Break';
function formatTime(ms){
 const seconds=Math.ceil(ms/1000);
 return String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0')
}
function draw(){
 const value=formatTime(remaining);
 $('time').textContent=value;
 $('ring').setAttribute('stroke-dashoffset',String(100-100*remaining/(prefs[phase]*60000)));
 document.title=(started?value+' · '+title()+' · ':'')+'Focus Bell';
 today()
}
function render(){
 $('phase').textContent=title().toUpperCase();
 $('work').setAttribute('aria-pressed',String(phase==='focus'));
 $('rest').setAttribute('aria-pressed',String(phase==='break'));
 $('toggle').replaceChildren(icon(running?'pause':'play'),running?'Pause':started?'Resume':'Start '+phase);
 $('next').textContent='Up next · '+prefs[other()]+' min '+other();
 $('status').textContent=running?'Ends at '+new Date(deadline).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}):started?'Paused':'Ready when you are';
 for(const k of ['focus','break','reset'])$(k).disabled=started;
 for(const b of document.querySelectorAll('[data-preset]')){
  b.disabled=started;b.setAttribute('aria-pressed',String(b.dataset.preset===prefs.focus+','+prefs.break))
 }
 draw()
}
function reset(next){
 running=false;started=false;phase=next;remaining=prefs[phase]*60000;render()
}
function start(){
 readyAudio();started=running=true;deadline=Date.now()+remaining;render()
}
function tick(){
 if(!running){today();return}
 remaining=Math.max(0,deadline-Date.now());
 if(remaining>0){draw();return}
 if($('switch').open)$('switch').close();
 if(phase==='focus'){
  today();stats.count++;stats.minutes+=prefs.focus;save();
  alertUser('Focus session complete. Time for a break.');
  reset('break');if(prefs.auto)start()
 }else{
  alertUser('Break finished. Ready for another focus session?');reset('focus')
 }
}
let requested;
function change(next){
 if(!started)return reset(next);
 requested=next;$('switch').showModal();$('stay').focus()
}
$('stay').onclick=()=>$('switch').close();
$('end').onclick=()=>{$('switch').close();reset(requested)};
$('restart').onclick=()=>change(phase);
$('skip').onclick=()=>change(other());
$('work').onclick=()=>{if(phase!=='focus')change('focus')};
$('rest').onclick=()=>{if(phase!=='break')change('break')};
$('toggle').onclick=()=>{
 if(running){tick();if(running){running=false;render()}}
 else start()
};
function fill(){
 for(const k of ['focus','break','volume'])$(k).value=prefs[k];
 for(const k of ['auto','alerts'])$(k).checked=prefs[k];
 $('level').textContent=prefs.volume+'%';$('toggle').disabled=false;reset(phase)
}
for(const k of ['focus','break'])$(k).oninput=()=>{
 const valid=['focus','break'].every(id=>$(id).checkValidity());
 $('toggle').disabled=!valid;
 if(valid){prefs.focus=Number($('focus').value);prefs.break=Number($('break').value);reset(phase);save()}
};
for(const b of document.querySelectorAll('[data-preset]'))b.onclick=()=>{
 [prefs.focus,prefs.break]=b.dataset.preset.split(',').map(Number);fill();save()
};
$('volume').oninput=()=>{prefs.volume=Number($('volume').value);$('level').textContent=prefs.volume+'%'};
$('volume').onchange=save;
$('auto').onchange=()=>{prefs.auto=$('auto').checked;save()};
$('test').onclick=()=>{if(prefs.volume)chime();else notify('Volume is muted.')};
$('alerts').onchange=async()=>{
 let on=$('alerts').checked;
 if(on&&!desktop){
  try{on='Notification' in window&&await Notification.requestPermission()==='granted'}catch{on=false}
  if(!on)notify('This browser does not allow notifications here.')
 }
 $('alerts').checked=prefs.alerts=on;save()
};
$('reset').onclick=()=>{prefs={...defaults};fill();save()};
(async()=>{
 const state=await get('settings');
 if(state?.prefs){Object.assign(prefs,state.prefs);stats=state.stats||{}}
 fill();setInterval(tick,250);document.addEventListener('visibilitychange',tick)
})();
