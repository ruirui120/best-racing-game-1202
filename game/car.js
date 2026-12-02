const Chassis = [
  { name:'Wick GT', style:'gt', number:7, color:'#fd573b', stripe:'#fff2cc', top:161, grip:1, accel:1.02, trait:'Balanced' },
  { name:'Petrel RS', style:'arrow', number:21, color:'#18a9b8', stripe:'#f8edbc', top:154, grip:1.24, accel:1.09, trait:'Corner grip' },
  { name:'Cairn V8', style:'wide', number:48, color:'#f9ba43', stripe:'#243d48', top:172, grip:.91, accel:.91, trait:'Top speed' }
];
const RivalLiveries = [
  { driver:'Finch', color:'#e8b53c', stripe:'#1e424a', style:'arrow', number:16 },
  { driver:'Vela', color:'#4eb5d1', stripe:'#fcf4d4', style:'wide', number:32 },
  { driver:'Orra', color:'#986bc8', stripe:'#fff2d8', style:'gt', number:54 },
  { driver:'Reed', color:'#78b05e', stripe:'#143d46', style:'arrow', number:29 },
  { driver:'Sable', color:'#e8e7d8', stripe:'#27526a', style:'wide', number:81 }
];
function makeGridCar(livery, slot, isPlayer, tune) {
  return { ...livery, tune, isPlayer, slot, distance:-12-Math.floor(slot/2)*30 - (slot%2)*5,
    side:slot%2 ? 14 : -14, speed:0, lateral:0, angle:0, slip:0, boost:.52, burning:false, tow:false,
    sparks:0, bump:0, lastPad:-1, lap:1, lapStart:0, splits:[], finishTime:null, padFlash:0 };
}
// The road guides a relaxed wheel into a bend. Cornering force still grows with speed squared.
// Countersteer, shed speed or use the width of the road to keep the tyres on the tarmac.
function driveCar(car, command, dt, direction) {
  const p = Track.at(car.distance,direction,car.side);
  const steer = Track.clamp(command.steer || 0,-1,1);
  const brake = Track.clamp(command.brake || 0,0,1);
  const throttle = Track.clamp(command.throttle || 0,0,1);
  const speedRatio = car.speed / car.tune.top;
  const load = p.curve * car.speed * car.speed;
  const grip = car.tune.grip;
  car.burning = Boolean(command.boost && car.boost > .004 && car.speed > 35 && !brake);
  const limit = car.tune.top + (car.burning ? 45 : 0) + (car.tow ? 5 : 0);
  const powered = throttle*(85 * car.tune.accel * (1-.59*Math.min(speedRatio,1)) + (car.burning ? 76 : 0));
  const resistance = 5+8*speedRatio*speedRatio+(throttle ? 0 : 10);
  car.speed += (powered-resistance-brake*(138+car.speed*.26))*dt;
  if (car.speed > limit) car.speed -= Math.min(car.speed-limit,(car.burning ? 30 : 64)*dt);
  car.speed = Track.clamp(car.speed,0,car.tune.top+45);
  const steerPower = Math.min(1,car.speed/38) * (110 + 22*brake) * Math.sqrt(grip);
  const outward = -load*(.245/grip)*(1-.28*brake);
  const targetSideSpeed = steer*steerPower + Track.clamp(outward,-178,178);
  car.lateral += (targetSideSpeed-car.lateral)*(1-Math.exp(-dt*(4.8*grip + brake)));
  const beforeSide = car.side;
  car.side += car.lateral*dt;
  const edge = Track.halfWidth-5;
  if (Math.abs(car.side)>edge) {
    car.side = Math.sign(car.side)*edge;
    if (Math.abs(beforeSide)<edge-.02 && Math.abs(car.lateral)>16 && car.bump<=0) {
      car.speed *= .84; car.bump=.34; car.sparks=.40;
    }
    car.speed = Math.max(0,car.speed-(car.speed>64 ? 82 : 14)*dt);
    car.lateral *= .32;
  }
  const pose = Math.atan2(car.lateral*.65,Math.max(32,car.speed)) + steer*.15*Math.min(1,car.speed/50);
  car.angle += (pose-car.angle)*(1-Math.exp(-dt*8));
  car.slip = Track.clamp((Math.abs(load)/grip-148)/230 + (brake>.3 && car.speed>74 ? .38 : 0),0,1);
  car.distance += car.speed*dt*Math.cos(car.angle*.55)/Track.clamp(1-p.curve*car.side,.72,1.32);
  if (car.burning) car.boost=Math.max(0,car.boost-dt*.36);
  else if (car.tow) car.boost=Math.min(1,car.boost+dt*.13);
  car.sparks=Math.max(0,car.sparks-dt); car.bump=Math.max(0,car.bump-dt); car.padFlash=Math.max(0,car.padFlash-dt);
}
function readRacingLine(car, race, pace = 1) {
  const dir = race.direction;
  const road = Track.at(car.distance,dir);
  const preview = Track.at(car.distance+15+car.speed*.19,dir);
  const beyond = Track.at(car.distance+17+car.speed*.43,dir);
  const curve = Math.max(Math.abs(preview.curve),Math.abs(beyond.curve)*.8,.002);
  const bendSpeed = Math.sqrt((315*car.tune.grip)/curve);
  const desired = Math.min(car.tune.top*pace,bendSpeed*pace);
  let lane = Math.sin(car.distance/115+car.slot*2.37)*5+(car.slot%3-1)*5;
  if (Math.abs(preview.curve)>.005) lane += Math.sign(preview.curve)*7;
  for (const rival of race.cars) {
    if (rival===car) continue;
    const ahead = rival.distance-car.distance;
    if (ahead>0 && ahead<55 && Math.abs(car.side-rival.side)<17) {
      lane = rival.side>0 ? -17 : 17;
      break;
    }
  }
  const correction = (lane-car.side)*3.15-car.lateral*.22;
  const counter = road.curve * car.speed**2*.245/car.tune.grip;
  return { steer:Track.clamp((correction+counter)/(110*Math.sqrt(car.tune.grip)),-1,1),
    throttle:car.speed<desired+1 ? 1 : .23, brake:Track.clamp((car.speed-desired-2)/21,0,.85),
    boost:car.boost>.24 && Math.abs(road.curve)<.005 && curve<.007 && car.speed>101 };
}
