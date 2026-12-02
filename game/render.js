class CircuitRenderer {
  constructor(canvas,map) {
    this.canvas=canvas; this.ctx=canvas.getContext('2d',{alpha:false});
    this.map=map; this.floor=Scenery.makeFloor(); this.props=Landmarks.makeProps();
    this.overview=false; this.camera=null; this.lastMode='';
    const scale=Math.min(1.5,Math.max(1,window.devicePixelRatio||1));
    canvas.width=Math.round(1280*scale); canvas.height=Math.round(720*scale); this.resolution=scale;
    map.width=320; map.height=158;
  }
  viewOf(race) {
    const p=Track.at(race.player.distance,race.direction,race.player.side);
    if (race.phase==='title') return {x:528,y:360,zoom:.965,cx:810,cy:342};
    if (race.phase==='results') return {x:686,y:437,zoom:1.59,cx:770,cy:369};
    if (this.overview) return {x:520,y:359,zoom:1.12,cx:640,cy:351};
    const lead=race.phase==='countdown' ? 5 : 29+race.player.speed*.17;
    return {x:p.x+p.tx*lead,y:p.y+p.ty*lead,zoom:2.27-race.player.speed*.0019,cx:647,cy:373};
  }
  draw(race,t,instant=false) {
    const ctx=this.ctx,r=this.resolution;
    const view=this.viewOf(race),mode=race.phase==='countdown' ? 'race' : race.phase;
    if (!this.camera || instant || this.lastMode!==mode) this.camera={...view};
    else for(const key of ['x','y','zoom','cx','cy']) this.camera[key]+=(view[key]-this.camera[key])*.145;
    this.lastMode=mode;
    const cam=this.camera, zy=cam.zoom*.74;
    ctx.setTransform(r,0,0,r,0,0);
    Ink.rect(ctx,0,0,1280,720,'#216678');
    ctx.translate(cam.cx,cam.cy); ctx.scale(cam.zoom,zy); ctx.translate(-cam.x,-cam.y);
    const b=Scenery.bounds; ctx.drawImage(this.floor,b.x,b.y,b.w,b.h);
    this.drawTyreMarks(ctx,race);
    Landmarks.birds(ctx,t);
    const queue=[];
    for (const obj of this.props) {
      if (Math.abs(obj.x-cam.x)>840/cam.zoom+obj.reach || Math.abs(obj.y-cam.y)>550/zy+obj.reach) continue;
      queue.push({ y:obj.y, draw:()=>{ctx.save(); ctx.translate(obj.x,obj.y); obj.paint(ctx,t);ctx.restore();} });
    }
    for (const car of race.cars) {
      const p=Track.at(car.distance,race.direction,car.side);
      queue.push({ y:p.y+1, draw:()=>this.drawCar(ctx,car,p,t) });
    }
    const finish=Track.at(0);
    queue.push({y:finish.y+finish.ny*39+1, draw:()=>Landmarks.gantry(ctx,race.phase,race.countdown)});
    queue.sort((a,b)=>a.y-b.y);
    for (const item of queue) item.draw();
    this.drawParticles(ctx,race);
    const player=Track.at(race.player.distance,race.direction,race.player.side);
    this.playerMarker(ctx,player,cam.zoom,race.phase);
    if (race.direction<0) this.dusk(ctx,race,t);
    if (race.phase==='title') {
      this.landmarkLabel(ctx,758,148,813,69,'EAST LIGHT');
      this.landmarkLabel(ctx,539,620,565,706,'LANTERN BRIDGE');
      this.landmarkLabel(ctx,775,474,828,497,'START / FINISH');
    }
    if (race.phase==='results') this.finishStreamers(ctx,finish,t);
    ctx.setTransform(r,0,0,r,0,0);
    if (race.phase==='title' || this.overview) this.compass(ctx);
    this.drawMap(race);
  }
  drawTyreMarks(ctx,race) {
    ctx.lineCap='round';
    for(const mark of race.marks) {
      if (race.time-mark.t>8) continue;
      ctx.globalAlpha=mark.alpha*Math.max(0,1-(race.time-mark.t)/8);
      Ink.line(ctx,[[mark.x,mark.y],[mark.x+mark.dx,mark.y+mark.dy]],'#122832',1.7);
    }
    ctx.globalAlpha=1;
  }
  drawCar(ctx,car,p,t) {
    const ang=Math.atan2(p.ty,p.tx)+car.angle;
    ctx.save(); ctx.translate(p.x+2.2,p.y+3.6); ctx.rotate(ang);
    Ink.oval(ctx,0,0,15.7,8.3,'rgba(17,37,44,.42)');ctx.restore();
    ctx.save(); ctx.translate(p.x,p.y-1.8); ctx.rotate(ang);
    if (car.burning) {
      for(const side of [-3.7,3.7]) {
        const length=13+4*Math.sin(t*39+side);
        Ink.poly(ctx,[[-12,side-1.8],[-17-length,side],[-12,side+1.8]],'#ffc359');
        Ink.poly(ctx,[[-12,side-1],[-23,side],[-12,side+1]],'#fff7bc');
      }
    } else if(car.tow && car.isPlayer) {
      for(const side of [-8,8]) Ink.line(ctx,[[-5,side],[-17,side*1.2],[-27,side*1.16]],'rgba(191,235,225,.5)',.8);
    }
    drawChassis(ctx,car,t);ctx.restore();
  }
  drawParticles(ctx,race) {
    for(const p of race.particles) {
      const f=p.age/p.life;
      ctx.globalAlpha=(1-f)*(p.kind==='smoke' ? .45 : .88);
      if (p.kind==='spark') Ink.line(ctx,[[p.x,p.y],[p.x-p.dx*.06,p.y-p.dy*.06]],'#ffd26a',1.7);
      else Ink.oval(ctx,p.x,p.y-f*(p.kind==='smoke'?5:1),p.r*(.65+f),p.r*(.5+f),p.kind==='jet' ? '#f7bf72' : '#c8c8ad');
    }
    ctx.globalAlpha=1;
  }
  dusk(ctx,race,t) {
    const K=Ink;
    ctx.save();
    ctx.globalCompositeOperation='multiply';K.rect(ctx,-1000,-1000,3300,3000,'#97a6ba');
    ctx.globalCompositeOperation='source-over';K.rect(ctx,-1000,-1000,3300,3000,'rgba(58,51,90,.10)');
    for(const [x,y,s,offset] of [[754,269,1.26,0],[397,447,.51,2.8]]) {
      const ly=y-82*s,angle=t*.52+offset;
      const ex=x+Math.cos(angle)*160*s,ey=ly+Math.sin(angle)*44*s;
      const light=ctx.createLinearGradient(x,ly,ex,ey);
      light.addColorStop(0,'rgba(255,225,137,.60)');light.addColorStop(1,'rgba(255,226,150,0)');
      K.poly(ctx,[[x,ly-2],[ex+Math.sin(angle)*10,ey-12*s],[ex-Math.sin(angle)*10,ey+12*s],[x,ly+2]],light);
      K.oval(ctx,x,ly,3.6*s,2.1*s,'#ffe6a3');
    }
    for(const car of race.cars) {
      const p=Track.at(car.distance,race.direction,car.side);
      ctx.save();ctx.translate(p.x,p.y);ctx.rotate(Math.atan2(p.ty,p.tx)+car.angle);
      const cone=ctx.createLinearGradient(12,0,60,0);
      cone.addColorStop(0,'rgba(252,224,151,.43)');cone.addColorStop(1,'rgba(252,224,151,0)');
      for(const side of [-4,4]) {
        K.poly(ctx,[[12,side-1],[60,side-8],[60,side+8],[12,side+1]],cone);
        K.rect(ctx,11.8,side-1,2.1,2,'#fff1b3');
      }
      ctx.restore();
    }
    ctx.restore();
  }
  playerMarker(ctx,p,zoom,phase) {
    ctx.save(); ctx.translate(p.x,p.y-11); ctx.scale(1/zoom,1/(zoom*.74));
    const title=phase==='title', y=title?-8:-15;
    Ink.poly(ctx,[[-4.7,y],[4.7,y],[0,y+5.3]],'#ffec9b','#293a40',1);
    Ink.rect(ctx,-14,y-13,28,13,'#193940');
    Ink.label(ctx,'YOU',0,y-3.4,9,'#fff0c2','bold');ctx.restore();
  }
  landmarkLabel(ctx,x,y,ex,ey,label) {
    const K=Ink;
    K.line(ctx,[[x,y],[ex,ey],[ex+10,ey]],'rgba(225,234,202,.8)',1.35);
    K.oval(ctx,x,y,2.2,2.2,'#e7e8c4');
    ctx.save(); ctx.translate(ex+13,ey+3); ctx.scale(1,1/.74);
    ctx.font='bold 9px "DejaVu Sans Mono",monospace';ctx.textAlign='left';
    ctx.fillStyle='#e9edcf';ctx.fillText(label,0,0);ctx.restore();
  }
  compass(ctx) {
    ctx.save();ctx.translate(1224,121);ctx.globalAlpha=.9;
    Ink.oval(ctx,0,1,19,19,'rgba(26,75,80,.35)');
    ctx.beginPath();ctx.arc(0,1,18,0,Math.PI*2);ctx.strokeStyle='#a6c5b4';ctx.lineWidth=.75;ctx.stroke();
    Ink.poly(ctx,[[0,-16],[-4.5,5],[0,2]],'#f4e8be');
    Ink.poly(ctx,[[0,-16],[4.5,5],[0,2]],'#8cb8a8');
    Ink.line(ctx,[[0,2],[0,14]],'#cad7bc',1);
    Ink.label(ctx,'N',0,-23,10,'#e3e4c4');ctx.restore();
  }
  finishStreamers(ctx,p,t) {
    const rand=Track.seedRandom(719);
    for(let i=0;i<33;i++) {
      const x=p.x+(rand()-.5)*130,y=p.y-18-rand()*75+(t*11+i*7)%20;
      ctx.save();ctx.translate(x,y);ctx.rotate(i*.7+t*.5);
      Ink.rect(ctx,0,0,1.5,3+rand()*3,['#f9c35b','#f3e8c2','#ec7754','#a5d5b4'][i%4]);ctx.restore();
    }
  }
  drawMap(race) {
    const ctx=this.map.getContext('2d');
    ctx.setTransform(2,0,0,2,0,0);ctx.clearRect(0,0,160,79);
    const xy=p=>[12+(p.x-140)*.174,5+(p.y-120)*.134];
    const line=Track.samples.filter((_,i)=>i%3===0).map(xy);
    ctx.lineJoin='round';
    Ink.line(ctx,line,'#0e292e',5.4,true);Ink.line(ctx,line,'#a3bcb1',2.1,true);
    const f=xy(Track.at(0));Ink.rect(ctx,f[0]-2.5,f[1]-2.5,5,5,'#f2dfb2');
    for(const c of race.cars) {
      const q=xy(Track.at(c.distance,race.direction,c.side*.56));
      if (c.isPlayer) { Ink.oval(ctx,q[0],q[1],4.1,4.1,'#f7e7bd');Ink.oval(ctx,q[0],q[1],2.65,2.65,c.color); }
      else Ink.oval(ctx,q[0],q[1],2.25,2.25,c.color);
    }
  }
}
