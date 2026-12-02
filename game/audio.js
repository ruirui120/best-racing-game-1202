class MotorAudio {
  constructor() { this.enabled=true; this.context=null; this.beat=-1; }
  unlock() {
    const Audio=window.AudioContext||window.webkitAudioContext;
    if (!Audio) return;
    if (!this.context) {
      const ctx=this.context=new Audio();
      this.master=ctx.createGain(); this.master.gain.value=this.enabled?.42:0; this.master.connect(ctx.destination);
      this.engine=ctx.createOscillator(); this.engine.type='sawtooth';
      this.overtone=ctx.createOscillator(); this.overtone.type='triangle';
      this.motorLevel=ctx.createGain(); this.motorLevel.gain.value=0;
      this.tone=ctx.createBiquadFilter(); this.tone.type='lowpass'; this.tone.frequency.value=380;
      this.engine.connect(this.tone);this.overtone.connect(this.tone);this.tone.connect(this.motorLevel);
      this.motorLevel.connect(this.master);this.engine.start();this.overtone.start();
      const buffer=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate), data=buffer.getChannelData(0);
      const noise=Track.seedRandom(419);for(let i=0;i<data.length;i++) data[i]=noise()*2-1;
      const source=ctx.createBufferSource();source.buffer=buffer;source.loop=true;
      this.tyres=ctx.createBiquadFilter();this.tyres.type='bandpass';this.tyres.Q.value=1.8;
      this.noiseLevel=ctx.createGain();this.noiseLevel.gain.value=0;
      source.connect(this.tyres);this.tyres.connect(this.noiseLevel);this.noiseLevel.connect(this.master);source.start();
    }
    if (this.context.state==='suspended') this.context.resume().catch(()=>{});
  }
  toggle() {
    this.enabled=!this.enabled; this.unlock();
    if (this.context) this.master.gain.setTargetAtTime(this.enabled?.42:0,this.context.currentTime,.04);
  }
  note(hz,length,when=0,type='sine',strength=.16,end=hz) {
    if (!this.context || !this.enabled) return;
    const ctx=this.context,t=ctx.currentTime+when,o=ctx.createOscillator(),g=ctx.createGain();
    o.type=type;o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(end,t+length);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(strength,t+.009);
    g.gain.exponentialRampToValueAtTime(.0001,t+length);
    o.connect(g);g.connect(this.master);o.start(t);o.stop(t+length+.014);
    o.onended=()=>{o.disconnect();g.disconnect();};
  }
  cue(event) {
    if (event==='count') this.note(392,.13,0,'square',.09);
    if (event==='go') {this.note(784,.34,0,'triangle',.27);this.note(1174.66,.27,.05,'sine',.16);}
    if (event==='charge') [523.25,659.25,1046.5].forEach((f,i)=>this.note(f,.16,i*.052,'sine',.2));
    if (event==='lap') [587.33,880].forEach((f,i)=>this.note(f,.25,i*.10,'triangle',.20));
    if (event==='tap') this.note(98,.12,0,'triangle',.3,41);
    if (event==='finish') [392,493.88,587.33,783.99,659.25,783.99,1046.5].forEach((f,i)=>this.note(f,i===6?.63:.23,i*.115,'triangle',.23));
  }
  update(race,throttle) {
    if (!this.context) { race.events.length=0; return; }
    for(const e of race.events) this.cue(e); race.events.length=0;
    const ctx=this.context,t=ctx.currentTime,c=race.player,active=race.phase==='race';
    const gear=Math.min(5,Math.floor(c.speed/32)), rpm=41+(c.speed-gear*28)*1.45+gear*5;
    this.engine.frequency.setTargetAtTime(rpm+(throttle?4:0),t,.045);
    this.overtone.frequency.setTargetAtTime(rpm*2.015,t,.055);
    this.tone.frequency.setTargetAtTime(180+c.speed*2.4+(c.burning?220:0),t,.06);
    this.motorLevel.gain.setTargetAtTime(active ? .07+throttle*.05 : race.phase==='countdown'?.035:0,t,.07);
    this.tyres.frequency.setTargetAtTime(c.sparks ? 2100 : c.burning ? 950 : 1560,t,.03);
    this.noiseLevel.gain.setTargetAtTime(active ? Math.max(c.slip*.082,c.sparks*.7,c.burning?.07:0) : 0,t,.06);
  }
}
