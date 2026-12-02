const LanternGame = (() => {
  const byId=id=>document.getElementById(id);
  const stage=byId('stage'), renderer=new CircuitRenderer(byId('circuit'),byId('map'));
  const audio=new MotorAudio(), pressed=new Set();
  const params=new URLSearchParams(location.search);
  const shot=['start','play','end'].includes(params.get('shot')) ? params.get('shot') : '';
  const rawSeed=params.get('seed');
  const seed=rawSeed===null || !Number.isFinite(Number(rawSeed)) ? 73 : Number(rawSeed)>>>0;
  let race=new SoundRace(seed), selection=0, direction=1, ambient=0, frozen=Boolean(shot);
  let heldPhase='',previousPhase='',carry=0,last=0;
  const FIXED_STEP=1/60;
  const stored=(key,value)=>{
    try {
      if (value===undefined) return localStorage.getItem('lantern-sound.'+key);
      localStorage.setItem('lantern-sound.'+key,String(value));
    } catch { return null; }
  };
  if (stored('mute')==='1') audio.enabled=false;
  function courseName() { return direction===1 ? 'Beacon Run' : 'Backwash'; }
  function show(id,visible) { const el=byId(id); if (el.hidden===visible) el.hidden=!visible; }
  function setText(id,value) {
    const el=byId(id),text=String(value);
    if (el.textContent!==text) el.textContent=text;
  }
  function resize() {
    const scale=Math.min(window.innerWidth/1280,window.innerHeight/720);
    stage.style.transform='translate(-50%,-50%) scale('+scale+')';
  }
  function choices() {
    const car=Chassis[selection];
    setText('course-name',courseName());setText('track-text',courseName());
    setText('course-detail',(direction===1?'Outbound':'Dusk return')+' · 3 laps · 6 cars');
    setText('car-name',car.name);setText('car-trait',car.trait);
    drawInspection(byId('inspection'),car);
  }
  function input() {
    const any=(...keys)=>keys.some(key=>pressed.has(key));
    return {throttle:any('ArrowUp','KeyW')?1:0, brake:any('ArrowDown','KeyS')?1:0,
      steer:Number(any('ArrowRight','KeyD'))-Number(any('ArrowLeft','KeyA')),boost:any('Space')};
  }
  function resetRace(start) {
    frozen=false; race=new SoundRace(seed,selection,direction); heldPhase='';previousPhase='';
    pressed.clear();carry=0;renderer.camera=null;
    choices();
    if (start) {audio.unlock();race.start();}
    refresh(true);
  }
  function pause() {
    if (race.phase==='paused') {
      race.phase=heldPhase;heldPhase='';carry=0;pressed.clear();audio.unlock();
    } else if (race.phase==='race'||race.phase==='countdown') {
      heldPhase=race.phase;race.phase='paused';pressed.clear();
    } else return;
    frozen=false;refresh();
  }
  function changeCar(by) {selection=Track.wrap(selection+by,Chassis.length);resetRace(false);}
  function changeCourse() {direction*=-1;resetRace(false);}
  function toggleView() {
    if (race.phase!=='race' && race.phase!=='countdown') return;
    renderer.overview=!renderer.overview;renderer.camera=null;refresh(true);
  }
  function toggleSound() {
    audio.toggle();stored('mute',audio.enabled?'0':'1');soundText();
  }
  function soundText() {
    setText('sound-text',audio.enabled?'Sound on':'Sound off');
    byId('sound').setAttribute('aria-label',audio.enabled?'Mute sound':'Enable sound');
    byId('sound').setAttribute('aria-pressed',String(audio.enabled));
  }
  function finishCard() {
    const c=race.player,best=Math.min(...c.splits);
    setText('place-ordinal',['1st','2nd','3rd','4th','5th','6th'][race.position-1]);
    setText('total-result',raceClock(c.finishTime));setText('lap-result',raceClock(best));
    const splits=byId('splits');splits.replaceChildren();
    c.splits.forEach((seconds,i)=>{
      const row=document.createElement('div'),label=document.createElement('span'),mark=document.createElement('em'),time=document.createElement('b');
      label.textContent='Lap '+(i+1);mark.textContent=seconds===best?'Quickest':'';time.textContent=raceClock(seconds);
      row.append(label,mark,time);splits.append(row);
    });
    if (!shot) {
      const recordKey='best.'+direction+'.'+selection,record=Number(stored(recordKey));
      if (Number.isFinite(best)&&(!record||best<record)) stored(recordKey,best);
    }
  }
  function hud() {
    const c=race.player,phase=race.phase,live=phase==='race'||phase==='countdown';
    if (previousPhase!==phase) {
      stage.dataset.phase=phase;
      show('paddock',phase==='title');show('results',phase==='results');
      show('count',phase==='countdown');show('track-name',live);show('pause-menu',phase==='paused');show('pause-shade',phase==='paused');
      byId('pause').disabled=!live && phase!=='paused';byId('view').disabled=!live;
      byId('pause').setAttribute('aria-label',phase==='paused'?'Resume race':'Pause race');
      if (phase==='results') finishCard();
      previousPhase=phase;
    }
    setText('lap',c.lap);setText('position',race.position);
    setText('time',raceClock(c.finishTime??race.time));
    const personal=shot?null:Number(storedBest);
    setText('best',raceClock(c.splits.length?Math.min(...c.splits):personal||null));
    setText('speed',String(Math.round(c.speed*1.30)).padStart(3,'0'));
    setText('gear',c.speed<3?'N':String(Math.min(6,1+Math.floor(c.speed/32))));
    const charge=Math.round(c.boost*100);
    setText('boost-number',charge+'%');byId('charge-fill').style.width=charge+'%';
    byId('speed-panel').dataset.boosting=String(c.burning);
    const fraction=Track.wrap(Math.max(0,c.distance),Track.length)/Track.length;
    setText('sector','Sector '+Math.min(3,1+Math.floor(fraction*3)));
    setText('view-text',live?(renderer.overview?'Tracking view':'Circuit view'):'Camera');
    show('notice',phase==='race' && (race.noticeTime>0 || c.burning || c.tow));
    if (phase==='race') setText('notice',race.noticeTime>0 ? race.notice : c.burning ? 'Beacon boost' : 'Slipstream');
    if (phase==='countdown') {
      const value=Math.max(1,Math.ceil(race.countdown));setText('count-value',value);
      Array.from(byId('lamps').children).forEach((lamp,i)=>lamp.classList.toggle('on',i<=3-value));
    }
  }
  let storedBest=null;
  function refresh(instant=false) {
    if (race.phase==='title' || previousPhase!==race.phase) storedBest=stored('best.'+direction+'.'+selection);
    hud();
    if (race.phase!=='paused') renderer.draw(race,ambient,instant);
    audio.update(race,input().throttle);
  }
  function animate(now) {
    const rate=race.phase==='title' || race.phase==='results' ? 30 : 60;
    if (last && now-last<1000/rate-.35) {requestAnimationFrame(animate);return;}
    const delta=last?Math.min(.12,(now-last)/1000):0;last=now;
    if (!frozen) {
      if (race.phase!=='paused') ambient+=delta;
      carry+=delta;
      while(carry>=FIXED_STEP) {race.step(FIXED_STEP,input());carry-=FIXED_STEP;}
      refresh();
    }
    requestAnimationFrame(animate);
  }
  const bindings={start:()=>resetRace(true),again:()=>resetRace(true),restart:()=>resetRace(true),
    'paddock-return':()=>resetRace(false),quit:()=>resetRace(false),pause,resume:pause,sound:toggleSound,view:toggleView,
    'car-next':()=>changeCar(1),'car-prev':()=>changeCar(-1),course:changeCourse};
  for(const [id,fn] of Object.entries(bindings)) byId(id).addEventListener('click',()=>{fn();byId(id).blur();});
  window.addEventListener('keydown',event=>{
    const key=event.code;
    if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','Enter'].includes(key) && !(event.target instanceof HTMLButtonElement && ['Space','Enter'].includes(key))) event.preventDefault();
    pressed.add(key);
    if (event.repeat) return;
    if (key==='Enter' && !(event.target instanceof HTMLButtonElement)) {
      if (race.phase==='title'||race.phase==='results') resetRace(true);
      else if (race.phase==='paused') pause();
    }
    if (key==='KeyP' || key==='Escape') pause();
    if (key==='KeyM') toggleSound();
    if (key==='KeyV') toggleView();
    if (key==='KeyR' && (race.phase==='results'||race.phase==='paused')) resetRace(true);
  });
  window.addEventListener('keyup',event=>pressed.delete(event.code));
  function focusLost() {
    pressed.clear();
    if (!frozen && (race.phase==='race'||race.phase==='countdown')) pause();
  }
  window.addEventListener('blur',focusLost);
  document.addEventListener('visibilitychange',()=>{if(document.hidden) focusLost();});
  window.addEventListener('resize',resize);resize();
  if (shot) {const frame=stageRacePhotograph(shot,seed);race=frame.race;ambient=frame.ambient;}
  choices();soundText();refresh(true);requestAnimationFrame(animate);
  return { get race(){return race;} };
})();
