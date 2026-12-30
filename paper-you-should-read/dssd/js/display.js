// Both windows render the same step from the shared list of stops.
function presenterDisplay(onKey) {
  const button=$('present');
  const status=$('displayStatus');
  const move=$('moveDisplay');
  let audience=null, ready=false, closeCheck, timeout, restoreNotes=false;
  let frame;
  const active=()=>!!audience && !audience.closed;

  function sync(index,cc,errors) {
    frame={type:'dssd-frame',index,cc,errors,epoch:performance.timeOrigin};
    if(ready && active()) audience.postMessage(frame,displayOrigin);
  }
  function show(state,label,hint) {
    status.hidden=false;
    status.dataset.state=state;
    $('displayLabel').textContent=label;
    $('displayHint').textContent=hint;
    $('focusDisplay').hidden=!active();
    $('dismissDisplay').hidden=active();
    move.hidden=state!=='connected' || !screen.isExtended || !window.getScreenDetails;
  }
  function present(state) {
    document.body.classList.toggle('presenting',state);
    const label=state?'End show':'Presenter view';
    button.querySelector('span').textContent=label;
    button.setAttribute('aria-label',label);
    button.setAttribute('aria-pressed',String(state));
    button.title=state?'Close the audience window':'Open the film in a second window (P)';
    if(state) {
      restoreNotes=!$('notes').hidden;
      clean(false);
    }
    toggleNotes(state||restoreNotes);
  }
  function end() {
    clearInterval(closeCheck);
    clearTimeout(timeout);
    ready=false;
    if(active()) audience.close();
    audience=null;
    status.hidden=true;
    present(false);
  }
  function open() {
    if(active()) {
      toggleNotes(true);
      audience.focus();
      return;
    }
    if(audience) end();
    // Open directly in the click/keypress handler to preserve user activation.
    const url=new URL('index.html?audience=1',location.href);
    url.hash=address(cuts[current]);
    try {
      audience=window.open(url,'_blank','popup,width=1120,height=630,resizable=yes');
    } catch { audience=null; }
    if(!active()) {
      audience=null;
      clean(false);
      show('error','Window blocked','Allow pop-ups for this site, then try Presenter view again.');
      return;
    }
    present(true);
    show('waiting','Connecting','Opening the audience window…');
    closeCheck=setInterval(()=>{ if(!active()) end(); },500);
    timeout=setTimeout(()=>{
      if(!ready && active()) show('error','Waiting for window','Check the new window, or end the show and try again.');
    },8000);
  }

  window.addEventListener('message',event=>{
    if(!fromDisplay(event,audience) || !event.data) return;
    const {type,key,full}=event.data;
    if(type==='dssd-key' && ready) onKey(key);
    if(type==='dssd-ready') {
      clearTimeout(timeout);
      ready=true;
      audience.postMessage(frame,displayOrigin);
      if(full) show('fullscreen','Audience full screen','Click either screen to advance one line.');
      else show('connected','Audience connected','Move the audience window to the other display, then click the scene or press F.');
    }
    if(type==='dssd-fullscreen-error') {
      show('error','Full screen unavailable','Use the browser’s full-screen command in the audience window.');
    }
  });

  // Screen access is optional. Dragging the window works without permission.
  move.onclick=async()=>{
    const target=audience;
    try {
      const {screens,currentScreen}=await window.getScreenDetails();
      if(target!==audience || !active()) return;
      const others=screens.filter(s=>s!==currentScreen);
      if(others.length!==1) {
        $('displayHint').textContent='Drag the audience window to the display you want, then press F in it.';
        return;
      }
      const other=others[0];
      target.moveTo(other.availLeft+20,other.availTop+20);
      target.focus();
      $('displayHint').textContent='Check the audience window on the other display. Click it or press F for full screen.';
    } catch {
      $('displayHint').textContent='Drag the audience window to the other display, then press F in it.';
    }
  };
  button.onclick=()=>active()?end():open();
  $('focusDisplay').onclick=()=>{ if(active()) audience.focus(); };
  $('dismissDisplay').onclick=()=>{ status.hidden=true; };
  window.addEventListener('pagehide',()=>{ if(audience) end(); });
  return {active,open,sync};
}
// Only file URLs need a wildcard destination. Messages are always checked
// against the specific window opened by this presentation.
const localFile=location.protocol==='file:';
const displayOrigin=localFile?'*':location.origin;
function fromDisplay(event,peer) {
  return peer && event.source===peer && (localFile
    ? event.origin==='null'||event.origin==='file://'
    : event.origin===displayOrigin);
}
