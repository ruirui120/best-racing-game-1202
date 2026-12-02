const Landmarks = (() => {
  const K=Ink;
  function pine(ctx,size,tone) {
    ctx.scale(size,size);
    K.oval(ctx,4,1,9,3.5,'rgba(57,70,62,.17)');
    K.rect(ctx,-1.1,-6,2.6,7,'#705d48');
    const dark=['#325f58','#416e5b','#446a58'][tone%3],light=['#64896b','#779674','#71906a'][tone%3];
    K.poly(ctx,[[-8,-3],[-4.7,-10],[-7,-9],[-2.8,-17],[-4,-16],[.5,-27],[4,-19],[3,-18],[6,-12],[4.3,-12],[8.3,-4],[3,-5],[1,-2]],dark);
    K.poly(ctx,[[-8,-3],[-4.7,-10],[-7,-9],[-2.8,-17],[-4,-16],[.5,-27],[.6,-17],[-1,-13],[.7,-13],[-3,-6]],light);
    K.line(ctx,[[-3,-14],[-.4,-16]],'#94a37b',.75);
  }
  function gable(ctx,x,y,w,h,tall,roof) {
    ctx.save();ctx.translate(x,y);
    const d=h, e=tall, ridge=tall+h*.6;
    K.poly(ctx,[[-w/2,-d*.5],[w/2,-d*.5],[w/2+11,d*.85],[-w/2+5,d*.9]],'rgba(65,64,51,.19)');
    K.poly(ctx,[[-w/2,0],[w/2,0],[w/2,-e],[-w/2,-e]],'#ead2a1','#8d826a',.7);
    K.poly(ctx,[[w/2,0],[w/2+d*.55,-d*.71],[w/2+d*.55,-e-d*.71],[w/2,-e]],'#bb9f78');
    K.poly(ctx,[[-w/2-2,-e],[w/2+1,-e],[w/2+d*.34,-ridge-2],[-w/2+d*.34,-ridge-2]],roof,'#816c59',.8);
    K.poly(ctx,[[w/2+1,-e],[w/2+d*.34,-ridge-2],[w/2+d*.65,-e-d*.75]],'#e6bd87');
    for (let i=3;i<w-2;i+=7) {
      K.rect(ctx,-w/2+i,-e+3,3.2,4.5,'#486566');
      K.rect(ctx,-w/2+i+.5,-e+3.2,.65,3.8,'#c9d1ac');
    }
    K.rect(ctx,w/2-6,-5.5,3.5,5.5,'#726e5c');
    K.line(ctx,[[-w/2,-e+1],[w/2,-e+1]],'#fff0bd',1.3);
    for (let i=3;i<w;i+=5) K.line(ctx,[[-w/2+i,-e-1],[-w/2+i+d*.34,-ridge]],'rgba(255,235,174,.23)',.7);
    ctx.restore();
  }
  function lantern(ctx,t,scale) {
    ctx.scale(scale,scale);
    K.poly(ctx,[[-11,1],[11,2],[54,25],[45,28]],'rgba(54,66,59,.2)');
    K.oval(ctx,0,1,16,5.2,'#9d987b'); K.oval(ctx,-1,-1,15,4.4,'#ddd2ac');
    K.poly(ctx,[[-11,0],[-6.7,-68],[6.8,-68],[11,0],[6,2],[-4,2]],'#f1dfb6','#8f8871',.8);
    K.poly(ctx,[[3,-67],[6.8,-67],[11,0],[6.1,1.5]],'#bdb79d');
    for (const [top,bottom,wt,wb] of [[-58,-43,7.4,8.3],[-29,-14,9.2,10.3]]) {
      K.poly(ctx,[[-wt,top],[wt,top],[wb,bottom],[1,bottom+1.4],[-wb,bottom]],'#d4664c');
      K.poly(ctx,[[wt*.45,top],[wt,top],[wb,bottom],[wb*.5,bottom+.6]],'#a75445');
    }
    K.rect(ctx,-2.1,-10,4.3,10,'#4a5854'); K.oval(ctx,0,-10,2.2,2.4,'#4a5854');
    for(const y of [-37,-61]) { K.rect(ctx,-1.9,y,3.2,5.2,'#405b5c'); K.rect(ctx,-1.4,y+.2,.7,4.4,'#a9c4b4'); }
    K.poly(ctx,[[-7,-64],[-12,-70],[-12,-73],[12,-73],[12,-70],[7,-64]],'#4a5855');
    K.oval(ctx,0,-73,12.5,3.2,'#d7caa4');
    for(let x=-11;x<=12;x+=4) K.rect(ctx,x,-80,1,7,'#3f5556');
    K.line(ctx,[[-12,-80],[-6,-78.8],[4,-78],[12,-79.8]],'#344e53',1.25);
    K.rect(ctx,-7.1,-89,14.2,14,'#294b53');
    K.rect(ctx,-5.4,-87,10.8,9.6,'#ffe397');
    K.rect(ctx,-1,-87,4.6,9.6,'#fff2b7');
    for(let x=-6;x<=7;x+=4) K.rect(ctx,x,-88,1,11,'#596b64');
    K.poly(ctx,[[-10,-89],[0,-99],[10,-89],[4,-87.5],[-6,-87.8]],'#b95443','#624f47',.6);
    K.poly(ctx,[[-10,-89],[0,-99],[-2,-89]],'#f38455');
    K.line(ctx,[[0,-99],[0,-104]],'#344f55',1.3);
    const sweep=Math.sin(t*.48-.8);
    ctx.save(); ctx.globalAlpha=.10+.06*(sweep*.5+.5);
    K.poly(ctx,[[0,-85],[sweep*112,-97+Math.cos(t*.48)*8],[sweep*128,-78+Math.cos(t*.48)*8],[0,-80]],'#fff3a7'); ctx.restore();
  }
  function grandstand(ctx,length) {
    const w=length;
    K.poly(ctx,[[-w/2-1,0],[w/2,0],[w/2+9,5],[-w/2+6,5]],'rgba(59,66,58,.18)');
    for (const x of [-w/2+4,w/2-4]) K.rect(ctx,x,-9,2,9,'#6d6d59');
    for(let i=0;i<3;i++) {
      const y=-4-i*4; K.rect(ctx,-w/2+i,y,w-2*i,3,'#9e9b82');
      K.rect(ctx,-w/2+i,y,w-2*i,1,'#d7ceaa');
      for(let j=0;j<Math.floor(w/5.1);j++) {
        const x=-w/2+3+j*5+(i%2)*1.6;
        if ((j+i*7)%9===2) continue;
        K.oval(ctx,x,y-1,1.55,2,['#385a60','#d97554','#d3ae59','#5d8e83','#e9d2ad'][(i*2+j)%5]);
        K.oval(ctx,x-.2,y-2.9,1,1.2,j%3 ? '#b48a68' : '#755d50');
      }
    }
    K.line(ctx,[[-w/2+1,-1],[-w/2+1,-20],[w/2-1,-20],[w/2-1,-1]],'#617171',1.1);
    K.poly(ctx,[[-w/2-4,-19],[w/2+3,-19],[w/2-1,-26],[-w/2+1,-26]],'#f3d7a5','#9b8a6c',.6);
    for(let i=-w/2+2;i<w/2-3;i+=11) K.poly(ctx,[[i-3,-19],[i+2,-19],[i+5,-26],[i,-26]],'#d57653');
  }
  function flag(ctx,t) {
    K.line(ctx,[[0,0],[0,-25]],'#635f50',1.35);
    K.poly(ctx,[[0,-25],[7,-24+Math.sin(t*2)*.6],[13,-26+Math.sin(t*2.1)],[11,-20],[5,-17.8],[0,-19.5]],'#df6848');
    K.oval(ctx,0,-25.7,1.1,1,'#f6d59a');
  }
  function sailboat(ctx,t,sail) {
    const sway=Math.sin(t*.8)*.6;
    ctx.translate(0,sway);
    K.line(ctx,[[-6,6],[-4,12],[-6,21]],'#a6c9bb',.9);
    K.line(ctx,[[4,5],[5,14],[3,18]],'#77b0a9',.9);
    K.oval(ctx,2,2,6.5,14,'rgba(13,64,75,.28)');
    K.poly(ctx,[[-5,7],[-5,-5],[0,-14],[4,-6],[5,6],[2,12],[-2,12]],'#efe2bb','#526b69',.8);
    K.poly(ctx,[[-3.7,6],[-2.6,-5],[0,-9],[3,-4],[3,7],[0,9]],'#a77d5d');
    K.line(ctx,[[0,6],[0,-27]],'#5e6c64',.9);
    K.poly(ctx,[[-.5,-26],[-10,-3],[-1,.5]],'#f7e7b9','#a0a78c',.6);
    K.poly(ctx,[[.8,-24],[6,-1],[1,1]],sail);
  }
  function jetty(ctx) {
    for(let x=0;x<50;x+=5) { K.rect(ctx,x,-3,4.6,8,'#ab8b66'); K.rect(ctx,x,-2,4.6,.9,'#d6ba8a'); }
    for(const x of [4,26,46]) for(const y of [-4,5]) { K.rect(ctx,x,y,2.5,5,'#6b6a59'); K.oval(ctx,x+1.2,y,1.4,1,'#d9ba8c'); }
  }
  function turnBoard(ctx,flip) {
    K.rect(ctx,-5,-7,1.5,7,'#6b6956'); K.rect(ctx,4,-7,1.5,7,'#6b6956');
    K.rect(ctx,-8,-14,16,8,'#edd8a3'); K.rect(ctx,-7,-13,14,6,'#354f53');
    for (const x of [-3,3]) K.line(ctx,[[x-flip*1.5,-12],[x+flip*.9,-10],[x-flip*1.5,-8]],'#f5c45e',1.45);
  }
  function bridgeRails(add,x,y,span,high) {
    const center=Track.samples.reduce((best,p)=>Math.hypot(p.x-x,p.y-y)<Math.hypot(best.x-x,best.y-y)?p:best);
    for (const side of [-37.8,37.8]) {
      const base=Array.from({length:9},(_,i)=>Track.at(center.s-span/2+span*i/8,1,side));
      const ox=base[4].x,oy=base[4].y;
      const deck=base.map(p=>[p.x-ox,p.y-oy-1]);
      const top=deck.map(([px,py],i)=>[px,py-5-Math.sin(i*Math.PI/8)*(high?22:4)]);
      add(ox,oy,c=>{
        K.line(c,deck,'#3e5555',3.7);
        K.line(c,top,'#694e43',high?3.8:2);
        K.line(c,top.map(([px,py])=>[px,py-1]),high?'#e18a59':'#ead1a0',high?2.3:1);
        for(let i=0;i<deck.length;i++) {
          K.line(c,[deck[i],top[i]],high?'#aa674b':'#7e8270',i%4?1.3:2.4);
          if(high && i+1<deck.length) K.line(c,i%2?[deck[i],top[i+1]]:[top[i],deck[i+1]],'#bc7752',1.25);
        }
        for(const i of [0,8]) {
          K.rect(c,deck[i][0]-2,deck[i][1]-4,4,6,'#cec2a1');
          K.rect(c,deck[i][0]-2,deck[i][1]-4,4,1.2,'#f4dca1');
        }
      },90);
    }
  }
  function timingHut(ctx) {
    K.poly(ctx,[[-15,-2],[13,-2],[21,4],[-9,6]],'rgba(48,66,63,.22)');
    K.rect(ctx,-12,-11,26,11,'#e2c6a0');
    K.rect(ctx,-11,-10,24,4.7,'#425e62');
    for(let x=-10;x<14;x+=5) K.rect(ctx,x,-10,1.1,4.8,'#d7d3aa');
    K.poly(ctx,[[-15,-11],[14,-11],[18,-16],[-10,-16]],'#587e7b','#476565',.6);
    K.rect(ctx,-11,-3.7,24,2,'#cb7052');
    K.line(ctx,[[9,-15],[9,-23],[7,-26]],'#68746b',.9);
    for (const x of [-11,4,13]) K.rect(ctx,x,0,2,3,'#6c705f');
  }
  function makeProps() {
    const props=[];
    const add=(x,y,paint,reach=50)=>props.push({x,y,paint,reach});
    const rand=Track.seedRandom(632);
    const clear=[[755,265,45],[382,286,40],[399,442,30],[680,404,42],[269,542,35],[353,553,31]];
    for(const [cx,cy,rad,count] of [[296,255,69,32],[402,355,71,42],[414,467,42,22],[380,569,42,18],[798,242,48,19],[715,360,53,22],[651,480,56,27],[827,175,34,15],[208,276,31,12]]) {
      for(let i=0;i<count;i++) {
        const a=rand()*Math.PI*2,r=Math.sqrt(rand())*rad,x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r;
        const size=.37+rand()*.67,tone=Math.floor(rand()*3);
        if (Track.nearRoad(x,y,46) || clear.some(p=>Math.hypot(x-p[0],y-p[1])<p[2])) continue;
        if (!Scenery.contains(Scenery.west,x,y) && !Scenery.contains(Scenery.east,x,y)) continue;
        add(x,y,ctx=>pine(ctx,size,tone));
      }
    }
    add(754,269,(c,t)=>lantern(c,t,1.26),150);
    add(777,282,c=>gable(c,0,0,25,13,11,'#ba6a50'));
    add(730,291,c=>gable(c,0,0,16,10,8,'#8e9b86'));
    add(389,288,c=>gable(c,0,0,40,16,14,'#b76f50'));
    add(355,277,c=>gable(c,0,0,19,10,11,'#708889'));
    add(397,447,(c,t)=>{gable(c,0,0,20,14,9,'#9b6550'); lantern(c,t,.51);},76);
    add(276,552,c=>grandstand(c,54));
    add(344,561,c=>grandstand(c,53));
    add(657,415,c=>grandstand(c,37));
    add(707,406,timingHut);
    add(694,425,c=>gable(c,0,0,13,8,6,'#d18a5c'));
    bridgeRails(add,540,600,85,true);
    bridgeRails(add,549,303,74,false);
    for(const [x,y] of [[249,555],[371,560],[674,416],[791,283],[367,290]]) add(x,y,flag);
    add(119,345,jetty); add(533,489,jetty);
    for(const [x,y,color] of [[86,327,'#e98b65'],[553,522,'#d87957'],[989,436,'#77abb0'],[610,706,'#e1b456'],[285,25,'#e68660']]) add(x,y,(c,t)=>sailboat(c,t+x,color));
    for(const [s,side] of [[.124,-1],[.209,-1],[.375,1],[.56,-1],[.736,1],[.822,-1]]) {
      const p=Track.at(s*Track.length,1,43*side);add(p.x,p.y,c=>turnBoard(c,p.curve>=0 ? 1 : -1));
    }
    return props.sort((a,b)=>a.y-b.y);
  }
  function gantry(ctx,phase,countdown) {
    const p=Track.at(0), width=39;
    const a={x:p.x-p.nx*width,y:p.y-p.ny*width}, b={x:p.x+p.nx*width,y:p.y+p.ny*width};
    const lift=32, dx=b.x-a.x,dy=b.y-a.y, len=Math.hypot(dx,dy);
    K.poly(ctx,[[a.x,a.y],[b.x,b.y],[b.x+15,b.y+7],[a.x+15,a.y+7]],'rgba(20,40,45,.11)');
    for (const post of [a,b]) {
      K.oval(ctx,post.x,post.y,4,2.3,'#70736b');
      K.rect(ctx,post.x-1.7,post.y-lift-1,3.6,lift+1,'#29474e');
      K.rect(ctx,post.x-1.8,post.y-13,1,13,'#e2c995');
      K.rect(ctx,post.x-2.7,post.y-5,5.5,4,'#ca654b');
    }
    ctx.save();
    // Banner lettering is sheared onto a vertical face of the gantry.
    ctx.transform(dx/len,dy/len,0,1,a.x,a.y-lift);
    K.poly(ctx,[[-3,-12],[len+3,-12],[len+3,1],[-3,1]],'#1d383f','#b9bba0',.65);
    K.poly(ctx,[[-3,-12],[0,-15],[len+5,-15],[len+3,-12]],'#f6c57b');
    for (let end of [0,len-9]) for(let i=0;i<3;i++) for(let j=0;j<3;j++)
      K.rect(ctx,end+i*3,-10+j*3,3,3,(i+j)%2 ? '#273c40' : '#f7e8c5');
    K.label(ctx,'FINISH',len/2,-2,10.5,'#fff1c9','900');
    for(let i=0;i<3;i++) {
      const lit=phase==='countdown' && 3-Math.ceil(countdown)>=i;
      K.oval(ctx,len/2-6+i*6,3,1.8,1.8,lit ? '#ff7554' : phase==='race' ? '#8ce2b3' : '#839c89');
    }
    ctx.restore();
  }
  function birds(ctx,t) {
    for (let i=0;i<6;i++) {
      const x=547+Math.cos(t*.13+i*.68)*30+i*8,y=112+Math.sin(t*.22+i*.8)*12-i*5;
      const wing=2.4+Math.sin(t*3+i)*1.3;
      K.line(ctx,[[x-4,y-wing],[x-2,y-1],[x,y],[x+2,y-1.6],[x+4.4,y-wing]],'#d8debd',1);
    }
  }
  return { makeProps,gantry,birds };
})();
