'use strict';
const $=(sel,base=document)=>base.querySelector(sel), $$=(sel,base=document)=>[...base.querySelectorAll(sel)];
const meta=JSON.parse($('#metadata').textContent), slides=$$('.slide'), stage=$('#stage'),sheet=$('#sheet'),notes=$('#notes'),overview=$('#overview'),zoom=$('#zoom');
const pad=n=>String(n).padStart(2,'0'), icon=name=>'<svg class="ico" aria-hidden="true"><use href="#i-'+name+'"/></svg>';
const reduce=matchMedia('(prefers-reduced-motion:reduce)'), mobile=matchMedia('(max-aspect-ratio:11/10)');
let current=-1,presenter,figIndex=1;
const hashSlide=()=>Math.min(slides.length-1,Math.max(0,(parseInt(location.hash.slice(1))||1)-1));
$('#total').textContent=pad(slides.length);
const jumpButtons=meta.map((m,i)=>'<button data-go="'+i+'" title="'+pad(i+1)+' · '+m.title+'" aria-label="'+pad(i+1)+' '+m.title+'">');
$('.progress').innerHTML=jumpButtons.join('</button>')+'</button>';
const tocLabels = [
 [['배경과 연구 흐름',1,5],['보정 방법과 실험 설계',6,11]],
 [['결과와 해석',12,19],['고도화',20,21]],
 [['부록',22,27]]
];
const shortLabels=[
 'WSP4VLA','Weight Space Programming','파리에서 시작한 VLA 연구','WSP 선행연구','한눈에 보는 연구 흐름',
 '에이전트에게 준 기준', 'VLA의 시각 연결층','다섯 가지 시각 변화','회귀 목표값과 영상 쌍','Ridge regression과 가중치 편집','세 가지 보정 방식',
 '다섯 변화의 규칙 재사용','카메라 회전과 Fixed ridge','공동 편집과 개별 편집','책 정리 시뮬레이션','보정에서 제외한 58개 과제','출력 보존 항의 원리','변경량의 크기와 방향','핵심 결론',
 '행동 모듈 편집','실물 검증 설계',
 '10개 프로그램의 재현성','다른 VLA로의 전이','같은 영상 수에서의 비교','편집 수식과 계수','논문 그림','연구 자료와 선행연구'
];
$('.toc').innerHTML=tocLabels.map(col=>'<div class="tocCol">'+col.map(([title,start,end])=>{
 const items=meta.slice(start-1,end).map((m,index)=>{
  const i=index+start-1;
  return jumpButtons[i]+'<b>'+pad(i+1)+'</b>'+shortLabels[i]+'</button>'
 });
 return '<h3>'+title+'</h3>'+items.join('')
}).join('')+'</div>').join('');
const flowIndex=slides.findIndex(el=>el.classList.contains('flow'));
const guideButton=$('[data-act=flow]');
let returnIndex=-1;
function updateGuide(){
 const isMap=current===flowIndex;
 const back=isMap&&returnIndex!==-1;
 const title=back?'이전 위치로':'연구 흐름';
 guideButton.innerHTML=icon(back?'left':'flow')+'<span>'+title+'</span>';
 guideButton.title=title+' (G)';
 guideButton.setAttribute('aria-label',title);
 guideButton.classList.toggle('selected',isMap);
}
function showGuide(){
 if(current===flowIndex){
  if(returnIndex!==-1)go(returnIndex);
  else $('.flowRow').focus({preventScroll:true});
  return;
 }
 returnIndex=current;
 go(flowIndex);
}
function fit(){
 const scale=mobile.matches ? stage.clientWidth/700:Math.min(stage.clientWidth/1440,stage.clientHeight/700);
 sheet.style.setProperty('--fit',scale);sheet.style.setProperty('--phoneH',stage.clientHeight/scale+'px');
}
new ResizeObserver(fit).observe(stage);window.addEventListener('resize',fit);
function noteText(){
 const o=meta[current];
 return '<span>'+pad(current+1)+' &nbsp; / &nbsp; '+o.sec+'</span><h2>'+o.title+'</h2>'+o.notes.map(([a,b])=>'<h3>'+a+'</h3><p>'+b+'</p>').join('')+'<small>'+o.source+'</small>';
}
function updateNotes(){
 $('#noteBody').innerHTML=noteText();notes.scrollTop=0;
 if(presenter&&!presenter.closed){
  const doc=presenter.document;doc.querySelector('#noteBody').innerHTML=noteText();
  doc.querySelector('#upnext').textContent=meta[current+1]?'다음 슬라이드  ·  '+meta[current+1].title:'마지막 슬라이드';
  doc.querySelector('#pPrev').disabled=current===0;doc.querySelector('#pNext').disabled=current===slides.length-1;presenter.scrollTo(0,0);
 }
}
function toggleNotes(open=notes.hidden){
 notes.hidden=!open;$('nav [data-act=notes]').setAttribute('aria-expanded',String(open));fit();
}
function popOut(){
 if(presenter&&!presenter.closed){presenter.focus();return}
 presenter=window.open('','_blank','width=580,height=850,scrollbars=yes');
 if(!presenter){toggleNotes(true);return}
 const doc=presenter.document;
 doc.title='WSP4VLA | 발표자 노트';
 doc.documentElement.lang='ko';
 const style=doc.createElement('style');style.textContent='*{box-sizing:border-box}body{font-family:system-ui,sans-serif;padding:22px;color:#182844;word-break:keep-all}header{position:sticky;top:0;background:white;display:flex;align-items:center;gap:10px;padding:12px 0 25px}button{padding:11px 16px;border-radius:8px;color:#fff;background:#2156ea;border:0;font-size:16px;cursor:pointer}button:disabled{opacity:.4}header strong{margin-right:auto}span{color:#2156ea;font-weight:700}h2{font-size:28px}h3{font-size:19px;margin-bottom:6px}p{font-size:18px;line-height:1.6;color:#293e60;margin-top:0}small{font-size:15px;color:#61718a}#upnext{margin-top:24px;padding:22px;background:#ebf2ff;line-height:1.5;border-radius:12px}';doc.head.append(style);
 doc.body.innerHTML='<header><strong>WSP4VLA · 발표자 노트</strong><button id="pPrev">이전</button><button id="pNext">다음</button></header><div id="noteBody"></div><div id="upnext"></div>';
 doc.querySelector('#pPrev').onclick=()=>go(current-1);doc.querySelector('#pNext').onclick=()=>go(current+1);
 presenter.addEventListener('keydown',e=>{if(e.key.toLowerCase()==='g'&&!e.metaKey&&!e.ctrlKey){showGuide();return}if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();go(current+(e.key==='ArrowRight'?1:-1))}});
 toggleNotes(false);updateNotes();
}
function go(n,fromHash=false){
 if(n<0||n>=slides.length)return;
 if(overview.open)overview.close();if(zoom.open)zoom.close();
 if(current===n)return;
 if(current>=0){const outgoing=slides[current];outgoing.classList.remove('on');$$('video',outgoing).forEach(v=>v.pause());}
 current=n;if(n!==flowIndex)returnIndex=-1;updateGuide();const slide=slides[n];slide.classList.add('on');stage.scrollTop=0;
 $('#pager b').textContent=pad(n+1);$('[data-act=prev]').disabled=n===0;$('[data-act=next]').disabled=n===slides.length-1;
 $$('[data-go]').forEach(el=>{el.classList.toggle('filled',+el.dataset.go<=n);if(+el.dataset.go===n)el.setAttribute('aria-current','page');else el.removeAttribute('aria-current')});
 if(!fromHash)try{history.replaceState(null,'','#'+(n+1))}catch{}
 cancelAnimationFrame(wiping);
 if(slide.matches('.views'))playWipe();
 if(slide.matches('.demo'))setDemo(slide);
 if(slide.matches('.heldout'))fillStates(+$('.tabs button[aria-pressed=true]',slide).dataset.val);
 updateNotes();fit();
 if(document.activeElement?.closest('.slide:not(.on)'))stage.focus();
}
window.addEventListener('hashchange',()=>go(hashSlide(),true));
function fillStates(index){
 const a=states[index?'offset':'blur'];
 for(const [id,b,number] of [['#baseDots',3,'#priorCount'],['#editedDots',12,'#afterCount']]){
  let count=0;
  $(id).innerHTML=a.map((v,i)=>{const hit=(v&b)===b;if(hit)count++;return '<i class="'+(hit?'hit':'')+'" style="--i:'+(i%29)+'" title="과제 '+(1+(i>>1))+' · 시작 '+(i%2+1)+' · '+(hit?'동시 성공':'동시 성공 아님')+'"></i>'}).join('');
  $(number).innerHTML=count+'<small> / 116</small>';
 }
 $('#keepCount').textContent='원래 성공 112건 중 '+a.filter(n=>(n&5)===5).length+'건 유지';
 $('#gridStory').textContent=index?'평행이동에서 동시 성공 19건 증가':'흐림에서 동시 성공 72건 증가   ·   58개 과제 중 44개에서 개선';
}
function tab(e){
 const v=+e.dataset.val,slide=slides[current];
 $$('button',e.parentElement).forEach(el=>el.setAttribute('aria-pressed',String(el===e)));
 switch(e.dataset.switch){
 case 'changes':{
  const name=['kitchen','kitchen-blur','kitchen-shadow','kitchen-offset','coffee-mask','drawer-210-rotated'][v];
  $('#scenePic img').src=asset(name+'.png');$('#scenePic img').alt=e.textContent+' 조건';
  $('#vlaHint').textContent=e.textContent+' 영상';$('#envName').textContent=v===4?'Meta-World':v===5?'LIBERO':'LIBERO-90';break}
 case 'sensor':{
  const [a,b,t]=[[10,2,'센서 입력 × 가중치 = 출력'],[5,2,'센서가 바뀌어 입력이 절반으로 감소'],[5,4,'가중치를 두 배로 늘려 목표 출력 회복']][v];
  $('#tx').textContent=a;$('#tw').textContent=b;$('#ty').textContent=a*b;$('#toyTitle').textContent=t;$('#outbar').style.width=(5*a*b)+'%';break}
 case 'unit':$$('.outcome b',slide).forEach(el=>el.textContent=v?el.dataset.count:el.dataset.pct);break;
 case 'keep':protect(v);break;
 case 'frames':for(const [id,cam] of [['#origFrame','original'],['#rotFrame','rotated']])$(id+' img').src=asset('drawer-'+[0,210,360][v]+'-'+cam+'.png');break;
 case 'camera':switchView(slide,v);break;
 case 'env':fillStates(v);break;
 case 'condition':setDemo(slide);break;
 }
}
const ridge=$('#ridgeRange');
ridge.oninput=()=>{
 const k=+ridge.value,det=(3+k)*(1+k)-1;
 const a=4*k/det,b=4*(k+2)/det;
 $('#delta').textContent='[+'+a.toFixed(2)+', +'+b.toFixed(2)+']';
 $('#newW').textContent='['+(10+a).toFixed(2)+', '+(b-4).toFixed(2).replace('-','−')+']';
 $('#ridgeOut').textContent=(6+a+b).toFixed(2);
 $('#deltaBar').style.width=25*(a+b)+'%';
 $('#lambda').textContent='λ = '+k.toFixed(1);
 ridge.style.setProperty('--pc',k*25+'%');
};
function asset(k){return window.embedded?.[k]||'assets/'+k}
function playback(s){return $$('video',s)}
const wipe=$('#wipeControl');
let wiping=0;
function showWipe(x){
 wipe.value=x;
 $('.viewPairs').classList.toggle('comparing',x>0&&x<100);
 wipe.style.setProperty('--pc',x+'%');
 $('.viewPairs').style.setProperty('--cut',x+'%');
}
function playWipe(explicit=false){
 cancelAnimationFrame(wiping);
 if(reduce.matches&&!explicit){showWipe(100);return}
 const start=performance.now()+450;
 showWipe(0);
 function advance(now){
  const progress=Math.max(0,Math.min(1,(now-start)/3250));
  showWipe(50*(1-Math.cos(Math.PI*progress)));
  if(progress<1)wiping=requestAnimationFrame(advance);
 }
 wiping=requestAnimationFrame(advance);
}
wipe.addEventListener('pointerdown',()=>cancelAnimationFrame(wiping));
wipe.addEventListener('input',()=>{cancelAnimationFrame(wiping);showWipe(+wipe.value)});
function protect(v){
 const alpha=v?2:0, a=4/(3+2*alpha), b=(1+alpha)*a;
 for(const [sel,value] of [['#cleanVal',10+a],['#blurVal',6+a+b]]){
  const val=$(sel);
  val.textContent='편집 후 '+value.toFixed(2);
  val.closest('.kbar').style.setProperty('--v',(value/13*100)+'%');
 }
 $('#kEffect').textContent='Clean 출력 변화   +'+a.toFixed(2)+'        Blur 출력 변화   +'+(a+b).toFixed(2);
}
protect(0);
function setDemo(s){
 const cond=+$('[data-switch=condition][aria-pressed=true]',s).dataset.val;
 const names=[['blur-B','blur-V'],['normal-B','normal-V'],['normal-B','blur-B']][cond];
 const labels={'normal-B':'122단계 · 성공','normal-V':'121단계 · 성공','blur-B':'400단계 · 실패','blur-V':'123단계 · 성공'};
 $$('.clip',s).forEach((el,j)=>{
  const name=names[j],clean=name.startsWith('normal');
  const title=cond===2?'원본 · '+(clean?'Clean':'Blur'):j?'공동 편집 정책':'원본 정책';
  el.dataset.clip=name;
  $('.cliplabel strong',el).textContent=title;
  $('video',el).setAttribute('aria-label',title+' 시뮬레이션');
  $('.input img',el).src=asset('start-'+(clean?'clean':'blur')+'.png');
  $('.input div',el).innerHTML='<small>첫 입력</small>'+(clean?'원래':'흐림')+' 영상';
  const label=$('.cliplabel span',el);label.textContent=labels[name];label.className=name==='blur-B'?'failure':'success';
 });
 $('.demoInfo p',s).textContent=['같은 흐림에서 공동 정책만 성공함.','원래 영상에서는 두 정책 모두 성공함.','원본 정책은 영상이 흐려지면 실패함.'][cond];
 s.dataset.max=cond===1?122:400;
 $('input',s).max=s.dataset.max;
 $$('output',s)[1].textContent=fmt(+s.dataset.max/20);
 switchView(s,+$('[data-switch=camera][aria-pressed=true]',s).dataset.val,0,!reduce.matches);
}
const clipCache=new Map();
function videoSource(src){
 const url=asset(src+'.mp4');
 if(url.startsWith('blob:') || location.protocol==='file:')return Promise.resolve(url);
 if(!clipCache.has(src))clipCache.set(src,fetch(url).then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()}).then(bytes=>URL.createObjectURL(new Blob([bytes],{type:'video/mp4'}))).catch(()=>{clipCache.delete(src);return url}));
 return clipCache.get(src);
}
function switchView(s,index,pos=+s.dataset.time||0,play=s.dataset.play==='1'){
 const ticket=s.ticket=(s.ticket||0)+1;
 s.dataset.play=play?'1':'0';s.dataset.time=pos;s.ready=false;
 refresh(s);
 const rows=playback(s);
 const once=async v=>{
  const src=v.closest('.clip').dataset.clip+(index?'sideview':'agentview');
  v.pause();v.poster=asset(src+'.png');
  if(v.dataset.src===src&&v.readyState>=1)return;
  v.removeAttribute('src');v.load();
  const uri=await videoSource(src);
  if(ticket!==s.ticket)return;
  return new Promise(resolve=>{
  v.dataset.src=src;v.muted=true;v.onloadedmetadata=resolve;v.onerror=()=>{$('.step',v.parentElement).textContent='영상을 열 수 없음';resolve()};v.src=uri;v.load();});
 };
 Promise.all(rows.map(once)).then(()=>{
  if(ticket!==s.ticket||!s.classList.contains('on'))return;
  s.ready=true;seek(s,+s.dataset.time);renderPlayer(s);
 });
}
function seek(s,t){s.dataset.time=t;if(s.ready)playback(s).forEach(v=>{if(v.duration)v.currentTime=Math.min(t,v.duration-.035)});refresh(s)}
function fmt(t){return Math.floor(t/60)+':'+pad(Math.floor(t%60))}
function refresh(s){
 const t=Number(s.dataset.time),inp=$('input',s);inp.value=Math.round(t*20);inp.style.setProperty('--pc',(inp.value/inp.max*100)+'%');
 $('output',s).textContent=fmt(t);
 playback(s).forEach(v=>{if(!s.ready){$('.step',v.parentElement).textContent='불러오는 중';return}if(!v.error)$('.step',v.parentElement).textContent=Math.min(+s.dataset.max,Math.round(t*20),Math.round(v.duration*20-1)||0)+'단계'});
 const sym=s.dataset.play==='1'?'pause':'play',bt=$('[data-act=play]',s);
 if(bt.dataset.sym!==sym){bt.innerHTML=icon(sym);bt.dataset.sym=sym}
}
function renderPlayer(s){
 refresh(s);if(!s.ready||!s.classList.contains('on'))return;
 const list=playback(s);const main=list[+(list[1].duration>list[0].duration)];
 cancelAnimationFrame(s.raf);
 if(s.dataset.play!=='1'){list.forEach(v=>v.pause());return}
 const rate=+(s.dataset.rate||1);
 list.forEach(v=>{
  v.playbackRate=rate;
  if(v.currentTime<v.duration-.04)v.play().catch(err=>{if(err.name==='NotAllowedError'){s.dataset.play='0';renderPlayer(s)}});
 });
 function frame(){
  if(!s.classList.contains('on')||s.dataset.play!=='1'||!s.ready)return;
  let time=main.currentTime;s.dataset.time=time;
  if(main.ended||time>=+s.dataset.max/20){
   s.dataset.play='0';seek(s,+s.dataset.max/20);list.forEach(v=>v.pause());return;
  }
  for(const v of list)if(v!==main&&time<v.duration-.02&&Math.abs(v.currentTime-time)>.1&&v.readyState>=2){v.currentTime=time;if(v.paused)v.play().catch(()=>{})}
  refresh(s);s.raf=requestAnimationFrame(frame);
 }
 s.raf=requestAnimationFrame(frame);
}
function player(s,a){
 if(!s.matches('.demo'))return;
 if(a==='speed'){const val=+(s.dataset.rate||1);s.dataset.rate=val===1?2:val===2?.5:1;$('[data-act=speed]',s).textContent=s.dataset.rate+'×'}
 else if(a==='restart'||+s.dataset.time>=+s.dataset.max/20){seek(s,0);s.dataset.play='1'}
 else s.dataset.play=s.dataset.play==='1'?'0':'1';
 renderPlayer(s);
}
$$('.demo').forEach(s=>{
 const range=$('input',s);
 range.oninput=()=>{s.dataset.play='0';renderPlayer(s);seek(s,range.value/20)};
});
function selectFig(num){
 figIndex=num;$$('[data-fig]').forEach(t=>t.setAttribute('aria-pressed',String(+t.dataset.fig===num)));
 const pic=$('.bigFig img');pic.src=asset('f'+num+'.png');pic.alt=$('[data-fig="'+num+'"]').textContent;
}
function act(a){
 switch(a){
  case 'flow':showGuide();break;
  case 'prev':go(current-1);break;case 'next':go(current+1);break;case 'start':go(0);break;
  case 'toc':if(overview.open)overview.close();else{overview.showModal();$('.toc [aria-current]').scrollIntoView({block:'nearest'})}break;
  case 'close':$('dialog[open]')?.close();break;
  case 'notes':toggleNotes();break;
  case 'popup':popOut();break;
  case 'fullscreen':if(document.fullscreenElement)document.exitFullscreen();else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>document.body.classList.toggle('focusmode'));else document.body.classList.toggle('focusmode');break;
  case 'wipe':playWipe(true);break;
  case 'zoom':$('img',zoom).src=asset('f'+figIndex+'.png');zoom.classList.remove('large');zoom.showModal();break;
  default: player(slides[current],a);
 }
}
document.addEventListener('fullscreenchange',()=>{
 const full=!!document.fullscreenElement,el=$('nav [data-act=fullscreen]');el.innerHTML=icon(full?'collapse':'full');el.title=full?'전체 화면 종료 (F)':'전체 화면 (F)';fit();
});
document.addEventListener('click',e=>{
 const t=e.target.closest('button');
 if(t){
  if(t.dataset.jump!=null){
   const dest=+t.dataset.jump-1;
   if(slides[dest].matches('.heldout')){
    $$('[data-switch=env]',slides[dest]).forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.val==='0')));
   }
   go(dest);
  }else if(t.dataset.go!=null)go(+t.dataset.go);
  else if(t.dataset.switch)tab(t);
  else if(t.dataset.fig)selectFig(+t.dataset.fig);
  else act(t.dataset.act);
 }else if(e.target===zoom||e.target===overview)e.target.close();
 else if(e.target===$('img',zoom))zoom.classList.toggle('large');
 else if(e.target.closest('.window'))act('play');
});
document.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey)return;
 if($('dialog[open]')){if(e.key.toLowerCase()==='o'&&overview.open)overview.close();return}
 if(e.key==='Escape'){if(!notes.hidden)toggleNotes(false);document.body.classList.remove('focusmode');return}
 if(e.target.matches('input')&&['ArrowLeft','ArrowRight','Home','End','ArrowUp','ArrowDown'].includes(e.key))return;
 if(e.key===' '&&e.target.closest('button,a'))return;
 const key=e.key.toLowerCase(),fn={arrowleft:'prev',pageup:'prev',arrowright:'next',pagedown:'next',' ':'next',k:'play',r:'restart',f:'fullscreen',o:'toc',g:'flow',n:'notes',p:'popup',home:'start'}[key];
 if(fn){e.preventDefault();act(fn)}
 if(key==='end'){e.preventDefault();go(slides.length-1)}
});
let origin;
stage.addEventListener('touchstart',e=>{origin=e.touches.length===1&&!e.target.closest('input,button,a')?e.touches[0]:null},{passive:true});
stage.addEventListener('touchend',e=>{if(!origin)return;const t=e.changedTouches[0],x=origin.clientX-t.clientX,y=origin.clientY-t.clientY;origin=null;if(Math.abs(x)>55&&Math.abs(x)>1.6*Math.abs(y))go(current+(x>0?1:-1))},{passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&slides[current].matches('.demo')){slides[current].dataset.play='0';renderPlayer(slides[current])}});
ridge.oninput();go(hashSlide(),true);
