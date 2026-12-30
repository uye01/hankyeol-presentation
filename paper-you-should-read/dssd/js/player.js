const $=id=>document.getElementById(id);
const params=new URLSearchParams(location.search), audience=params.has('audience');
const host=audience?window.opener:null;
const icons={
 list:'M5 5h15M5 12h15M5 19h15M2 5h.1M2 12h.1M2 19h.1',
 prev:'m15 5-7 7 7 7',next:'m9 5 7 7-7 7M19 5v14',x:'M5 5l14 14M19 5 5 19',
 screens:'M2 4h13v4M2 4v11h6m1 0v4H5m6-9h11v10H11z',
 notes:'M5 2h14v16l-4 4H5zM9 8h6m-6 4h6m-6 4h3',
 full:'M3 9V3h6m6 0h6v6m0 6v6h-6M9 21H3v-6',
 cc:'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2m6 5c-5-3-5 9 0 6m7-6c-5-3-5 9 0 6'
};
for(const el of document.querySelectorAll('[data-icon]')){
  el.insertAdjacentHTML('afterbegin',`<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true"><path d="${icons[el.dataset.icon]}"/></svg>`);
  if(el.title)el.setAttribute('aria-label',el.title);
}
const first=i=>cuts.findIndex(c=>c.i===i);
function locate(){
  const [id,n]=location.hash.slice(1).split('/');
  const base=sceneList.findIndex(s=>s.id===id);
  return base===-1?0:first(base)+cueIndex(sceneList[base],n);
}
let current=-1,cc=params.get('cc')!=='0',errors=false,readyForCuts=false;
const display=audience?null:presenterDisplay(onKey);
function resize(){
  const r=$('screen').getBoundingClientRect();
  $('frame').style.setProperty('--scale',Math.min(r.width/1600,r.height/900));
}
new ResizeObserver(resize).observe($('screen'));
function clean(on){document.body.classList.toggle('clean',audience||(on&&!display.active()));resize();}
function toggleNotes(on=$('notes').hidden){
  $('notes').hidden=!on;$('note').setAttribute('aria-pressed',on);resize();
  if(on)follow();
}
function follow(){
  if($('notes').hidden)return;
  const line=$('noteLines').querySelector('[aria-current=true]');
  if(line){
    const r=line.getBoundingClientRect(),box=$('notes').getBoundingClientRect();
    if(r.bottom>box.bottom-20||r.top<box.top+72)$('notes').scrollTop+=r.top-box.top-box.height*.4;
  }
}
function annotate(c,changed){
  if(changed){
    $('noteTitle').textContent=c.scene.title;
    $('direction').textContent=c.scene.direction;
    $('noteLines').innerHTML=c.scene.lines.map((s,j)=>`<button data-line="${first(c.i)+j}"${s?'':' class="pause" lang="ko"'}>${s?lineHTML(s):'무음 · '+c.scene.pauses[j]}</button>`).join('');
    $('scriptLink').href='script.html#'+c.scene.id;
    $('notes').scrollTop=0;
    $('chapters').querySelectorAll('button').forEach(el=>el.setAttribute('aria-current',+el.dataset.goto===c.i));
  }
  for(const [i,el] of [...$('noteLines').children].entries())el.setAttribute('aria-current',i===c.k);
  follow();
  $('back').disabled=!current;$('forward').disabled=c.i===sceneList.length-1;
  $('act').textContent=actName(c.i);$('sceneLabel').textContent=c.scene.title;
  $('nextText').textContent=current===cuts.length-1?'Restart':'Next';
  $('slider').value=current;$('slider').setAttribute('aria-valuetext',c.scene.title+' · '+(c.k+1)+' of '+c.scene.lines.length);
  $('timeline').style.setProperty('--percent',100*current/(cuts.length-1)+'%');
  $('errors').hidden=!datasets[c.scene.id];$('errors').setAttribute('aria-pressed',errors);
  $('cc').setAttribute('aria-pressed',cc);
}
function caption(c){
  const target=$('captions');target.hidden=!cc||!c.line;
  // Keep the full paper title and each example together on their own line.
  const html=lineHTML(c.line)
    .replace(/(<em>Dynamical State-Space Diffusion[^<]+<\/em>,)/,'<span>$1</span>')
    .replace(/([.?]) (For example, .+)$/, '$1 <span>$2</span>');
  target.innerHTML=`<span>${html}</span>`;
  if(cc&&c.line&&!reduced.matches)target.firstChild.animate([{opacity:0,transform:'translateY(9px)'},{opacity:1,transform:'none'}],{duration:260,easing:'ease-out'});
}
function cue(index,instant=false,override=null){
  if(!readyForCuts||!Number.isInteger(index)||!cuts[index])return;
  const before=cuts[current],c=cuts[index], changed=before?.i!==c.i;
  const same=current===index;
  current=index;
  errors=override??(forecastMap[c.scene.id]?.[c.k]<0);
  const hash=address(c);
  if(location.hash!==hash)history.replaceState(null,'',hash);
  $('image').setAttribute('aria-label',c.scene.title+(c.line?'. '+c.line.replaceAll('*',''):''));
  $('project').hidden=c.scene.id!=='close'||c.k<5;
  if(!same)caption(c);
  const ms=instant?0:same?260:changed?760:c.scene.id==='complex-mode'?(c.k===8||before?.k===8?1910:1010):datasets[c.scene.id]?780:680;
  roll(compose(c,errors),ms,c.scene.id==='cover');
  if(!audience){annotate(c,changed);display.sync(index,cc,errors);}
}
function advance(dir=1){
  cue(current===cuts.length-1&&dir===1?0:current+dir);
}
function jump(i){if(sceneList[i])cue(first(i));}
function toggleErrors(){if(datasets[cuts[current]?.scene.id])cue(current,false,!errors);}
function toggleCC(){
  cc=!cc;caption(cuts[current]);$('cc').setAttribute('aria-pressed',cc);
  display.sync(current,cc,errors);
}
function overview(){
  if($('menu').open)return $('menu').close();
  $('menu').showModal();$('chapters').querySelector('[aria-current=true]')?.focus();
}
async function fullscreen(){
  if(document.fullscreenElement)return document.exitFullscreen();
  if(!audience&&display.active())return $('focusDisplay').click();
  try{await document.documentElement.requestFullscreen();}
  catch{if(host)send({type:'dssd-fullscreen-error'});else clean(true);}
}
function onKey(key){
  if(!readyForCuts||current===-1)return;
  const i=cuts[current].i;
  switch(key){
    case 'arrowright':case ' ':advance();break;
    case 'arrowleft':advance(-1);break;
    case 'pagedown':jump(i+1);break;
    case 'pageup':jump(i-1);break;
    case 'home':jump(0);break;
    case 'end':cue(cuts.length-1);break;
    case 'r':jump(i);break;
    case 'c':toggleCC();break;
    case 'e':toggleErrors();break;
    case 'o':overview();break;
    case 'h':clean(!document.body.classList.contains('clean'));break;
    case 'p':$('present').click();break;
    case 'n':clean(false);toggleNotes();break;
    case 'f':fullscreen();break;
  }
}
function send(obj){if(host&&!host.closed)host.postMessage(obj,displayOrigin);}
function announce(){send({type:'dssd-ready',full:!!document.fullscreenElement});}
document.addEventListener('fullscreenchange',()=>{clean(!!document.fullscreenElement);if(host)announce();});
document.addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey||$('menu').open||!readyForCuts)return;
  const key=e.shiftKey&&e.key===' '?'arrowleft':e.key.toLowerCase();
  if(![' ','arrowleft','arrowright','home','end','pageup','pagedown','c','e','r','o','h','p','n','f'].includes(key))return;
  if(e.target===$('slider')&&['arrowleft','arrowright','home','end'].includes(key))return;
  if(key===' '&&e.target.matches('button:focus-visible'))return;
  e.preventDefault();if(e.repeat)return;
  if(host&&key!=='f')send({type:'dssd-key',key});else if(!audience||['f','e',' ','arrowleft','arrowright','home','end','pageup','pagedown','r'].includes(key))onKey(key);
});
// Pointer selection should not capture Space on the next narration cue.
document.addEventListener('click',e=>{
  if(e.detail>0)e.target.closest('button')?.blur();
},true);
$('screen').onclick=e=>{
  if(e.target.closest('a')||!readyForCuts)return;
  if(host){if(!document.fullscreenElement)fullscreen();else send({type:'dssd-key',key:' '});}
  else advance();
};
$('back').onclick=()=>advance(-1);$('next').onclick=()=>advance();
$('forward').onclick=()=>jump(cuts[current].i+1);$('note').onclick=()=>toggleNotes();
$('hideNotes').onclick=()=>toggleNotes(false);$('errors').onclick=toggleErrors;
$('cc').onclick=toggleCC;$('full').onclick=fullscreen;$('exitMenu').onclick=overview;$('browse').onclick=overview;
$('slider').max=cuts.length-1;
$('slider').oninput=e=>cue(+e.target.value,true);
$('slider').onchange=e=>e.target.blur();
$('ticks').innerHTML=sceneList.slice(1).map((s,i)=>`<i style="left:${first(i+1)*100/(cuts.length-1)}%"></i>`).join('');
$('chapters').innerHTML=acts.map(([start,a],n)=>`<section><b>${a}</b>${sceneList.slice(start,acts[n+1]?.[0]).map((s,j)=>`<button data-goto="${start+j}">${s.title}</button>`).join('')}</section>`).join('');
$('chapters').onclick=e=>{
  const btn=e.target.closest('button');if(!btn)return;
  $('menu').close();jump(+btn.dataset.goto);
};
$('menu').onclick=e=>{if(e.target===$('menu'))$('menu').close();};
$('noteLines').onclick=e=>{const b=e.target.closest('button');if(b)cue(+b.dataset.line);};
window.addEventListener('hashchange',()=>{if(!host)cue(locate());});
if(audience){
  for(const el of [$('notes'),$('controls'),$('displayStatus')])el.remove();
  $('project').tabIndex=-1;
  window.addEventListener('message',e=>{
    if(!readyForCuts||!fromDisplay(e,host)||e.data?.type!=='dssd-frame')return;
    const {index,cc:visible,errors:mode}=e.data;
    if(!Number.isInteger(index)||!cuts[index])return;
    if(Number.isFinite(e.data.epoch))waveOffset=performance.timeOrigin-e.data.epoch;
    cc=!!visible;$('captions').hidden=!cc||!cuts[index].line;
    if(index!==current||errors!==mode)cue(index,false,!!mode);
  });
}
reduced.addEventListener('change',()=>{
  if(current>=0&&cuts[current].scene.id==='cover')cue(current,true,errors);
});
if(!audience)$('controls').inert=true;
clean(params.has('clean'));
if(params.get('notes')==='1'&&!audience)toggleNotes(true);
resize();
mediaReady.then(()=>{
  readyForCuts=true;
  if(!audience)$('controls').inert=false;
  if(host)announce();else cue(locate(),true);
}).catch(e=>{console.error(e);$('captions').textContent='Unable to load a film asset. Reload this window.';});
