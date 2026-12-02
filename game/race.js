class SoundRace {
  constructor(seed = 73, selection = 0, direction = 1) {
    this.seed=seed; this.selection=selection; this.direction=direction;
    this.random=Track.seedRandom(seed); this.time=0; this.countdown=3; this.phase='title';
    this.events=[]; this.marks=[]; this.particles=[]; this.tick=0; this.runout=0;
    this.notice=''; this.noticeTime=0;
    const chosen=Chassis[selection];
    this.player=makeGridCar({...chosen,driver:'You'},5,true,chosen);
    this.cars=RivalLiveries.map((livery,i) => {
      const tune=Chassis[(i+1)%3];
      const car=makeGridCar(livery,i,false,tune);
      car.pace=.87+this.random()*.09;
      return car;
    });
    this.cars.push(this.player);
    if (direction<0) for (const car of this.cars) car.tune={...car.tune,grip:car.tune.grip*.90};
  }
  start() { this.phase='countdown'; this.events.push('count'); }
  order() {
    return [...this.cars].sort((a,b) => {
      if (a.finishTime!==null || b.finishTime!==null) return (a.finishTime??Infinity)-(b.finishTime??Infinity);
      return b.distance-a.distance;
    });
  }
  get position() { return this.order().indexOf(this.player)+1; }
  announce(message) { this.notice=message; this.noticeTime=1.7; }
  step(dt, controls) {
    if (this.phase==='countdown') {
      const previous=Math.ceil(this.countdown);
      this.countdown=Math.max(0,this.countdown-dt);
      if (Math.ceil(this.countdown)!==previous) this.events.push(this.countdown>0 ? 'count' : 'go');
      if (this.countdown<=0) { this.phase='race'; this.announce('Green flag'); }
      return;
    }
    const afterFlag=this.phase==='results';
    if (afterFlag) {
      if (this.runout>=1.5) return;
      this.runout+=dt;
    } else if (this.phase!=='race') return;
    this.tick++; this.time+=dt; this.noticeTime=Math.max(0,this.noticeTime-dt);
    const progress=this.player.distance;
    const commands=this.cars.map(car => {
      car.tow=this.cars.some(other=>other!==car && other.distance-car.distance>14 && other.distance-car.distance<67 && Math.abs(other.side-car.side)<9);
      if (car.isPlayer) return controls;
      const recovery=Track.clamp((progress-car.distance)/1300,-.035,.07);
      return readRacingLine(car,this,car.pace+recovery);
    });
    const previous=this.cars.map(car=>car.distance);
    this.cars.forEach((car,i) => {
      if (car.finishTime===null) driveCar(car,commands[i],dt,this.direction);
      else {
        car.burning=false; car.tow=false; car.slip=0;
        car.speed=Math.max(32,car.speed-44*dt);
        car.distance+=car.speed*dt;
        car.angle*=1-3*dt;
      }
    });
    this.resolveContact(previous);
    this.cars.forEach((car,i) => {
      if (car.finishTime!==null) return;
      this.collectLight(car,previous[i]);
      this.crossFinish(car,previous[i],dt);
      if (this.tick%3===0) this.makeTyreEffects(car);
    });
    for (const p of this.particles) { p.age+=dt; p.x+=p.dx*dt; p.y+=p.dy*dt; }
    this.particles=this.particles.filter(p=>p.age<p.life);
    if (this.marks.length>440) this.marks.splice(0,this.marks.length-440);
    if (!afterFlag && this.player.finishTime!==null) { this.phase='results'; this.events.push('finish'); }
  }
  crossFinish(car,before,dt) {
    const line=Track.length*car.lap;
    if (before>=line || car.distance<line) return;
    const crossing=this.time-dt+dt*(line-before)/(car.distance-before);
    car.splits.push(crossing-car.lapStart); car.lapStart=crossing;
    if (car.lap===3) { car.finishTime=crossing; return; }
    car.lap++;
    if (car.isPlayer) { this.events.push('lap'); this.announce(car.lap===3 ? 'Final lap' : 'Lap 2'); }
  }
  collectLight(car,before) {
    Track.charges.forEach((pad,i)=>{
      const where=Track.wrap(pad.s*this.direction,Track.length);
      const cycle=Math.floor((car.distance-where)/Track.length);
      const at=where+cycle*Track.length;
      if (before>=at || car.distance<at || Math.abs(car.side-pad.side*this.direction)>11) return;
      car.boost=Math.min(1,car.boost+.43); car.padFlash=.65; car.lastPad=i;
      if (car.isPlayer) { this.events.push('charge'); this.announce('Beacon charged'); }
    });
  }
  resolveContact(previous) {
    for (let i=0;i<this.cars.length;i++) for (let j=i+1;j<this.cars.length;j++) {
      const a=this.cars[i], b=this.cars[j];
      const gap=Math.abs(a.distance-b.distance), side=b.side-a.side;
      if (gap>=28 || Math.abs(side)>=15) continue;
      const clearance=15*Math.sqrt(1-(gap/28)**2);
      if (Math.abs(side)>=clearance) continue;
      const back=a.distance<b.distance ? a : b, front=back===a ? b : a;
      if (Math.abs(side)<6 && gap>14 && back.finishTime===null) {
        const spacing=28*Math.sqrt(1-(side/15)**2);
        back.distance=Math.max(previous[back===a?i:j],front.distance-spacing);
      } else {
        const push=(clearance-Math.abs(side))*.52*(side<0 ? -1 : 1);
        a.side=Track.clamp(a.side-push,-26,26); b.side=Track.clamp(b.side+push,-26,26);
      }
      if (back.speed>front.speed+4 && !back.bump) {
        const diff=back.speed-front.speed;
        back.speed-=diff*.45; front.speed+=diff*.18;
        back.bump=.3; back.sparks=.19;
        if (back.isPlayer || front.isPlayer) this.events.push('tap');
      }
    }
  }
  makeTyreEffects(car) {
    const p=Track.at(car.distance,this.direction,car.side);
    if (car.slip>.27 && car.speed>60) {
      const rear=Track.at(car.distance-11,this.direction,car.side);
      for (const offset of [-5,5]) this.marks.push({ x:rear.x+p.nx*offset, y:rear.y+p.ny*offset,
        dx:-p.tx*7,dy:-p.ty*7,t:this.time,alpha:.12+car.slip*.19 });
    }
    if (car.sparks<=0 && !car.burning && (car.slip<.68 || this.tick%6)) return;
    const spark=car.sparks>0, jet=car.burning && !spark;
    const radius=this.random()*4;
    this.particles.push({x:p.x-p.tx*11+p.nx*(radius-2),y:p.y-p.ty*11+p.ny*(radius-2),
      dx:-p.tx*(12+this.random()*23)+(this.random()-.5)*21,dy:-p.ty*18+(this.random()-.5)*16,
      age:0,life:spark ? .29 : jet ? .32 : .52,kind:spark ? 'spark' : jet ? 'jet' : 'smoke',r:1.2+radius*.65});
  }
}
function raceClock(seconds) {
  if (seconds===null || !Number.isFinite(seconds)) return '—:—.——';
  const cs=Math.max(0,Math.floor(seconds*100+.00001));
  return Math.floor(cs/6000)+':'+String(Math.floor(cs/100)%60).padStart(2,'0')+'.'+String(cs%100).padStart(2,'0');
}
