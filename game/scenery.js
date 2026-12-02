// The sound cuts the circuit in two. Tidal shelves, basalt cliffs and the two bridge decks
// are drawn once at high resolution, keeping work per frame independent of map detail.
const Scenery = (() => {
  const K=Ink;
  const west=[[77,285],[84,223],[108,177],[131,151],[153,141],[160,116],[216,104],[255,74],[298,82],[342,66],[383,72],[431,88],[467,119],[486,167],[492,202],[515,230],[536,234],[532,264],[517,280],[522,320],[502,343],[494,387],[499,409],[485,430],[504,459],[496,496],[519,523],[510,548],[534,569],[520,627],[491,657],[443,673],[418,666],[379,684],[330,671],[299,676],[250,664],[216,650],[178,644],[170,623],[146,605],[143,570],[126,547],[139,511],[153,494],[153,470],[192,447],[235,439],[248,417],[216,409],[177,414],[160,397],[129,395],[110,361],[89,349],[94,326],[77,310]];
  const east=[[547,308],[559,276],[551,254],[580,233],[578,207],[593,186],[596,158],[615,139],[619,114],[655,106],[675,83],[708,88],[729,71],[765,77],[790,68],[831,88],[855,91],[875,116],[899,125],[924,152],[930,183],[949,204],[949,243],[960,254],[950,287],[929,308],[929,333],[901,348],[882,379],[859,392],[858,421],[831,446],[819,483],[798,491],[786,518],[764,525],[748,551],[705,567],[684,595],[647,600],[616,631],[593,633],[566,652],[557,632],[563,612],[551,595],[563,559],[553,532],[563,498],[580,481],[581,453],[599,430],[584,406],[594,383],[572,364],[570,336],[549,331]];
  const bounds={x:-360,y:-315,w:1710,h:1360};
  function contains(outline,x,y) {
    let inside=false;
    for (let i=0,j=outline.length-1;i<outline.length;j=i++) {
      const [a,b]=outline[i],[c,d]=outline[j];
      if ((b>y)!==(d>y) && x<(c-a)*(y-b)/(d-b)+a) inside=!inside;
    }
    return inside;
  }
  function shore(ctx,points,cx,cy,random) {
    function scaled(k,dy) { return points.map(([x,y])=>[cx+(x-cx)*k,cy+(y-cy)*k+dy]); }
    for (const [scale,offset,color] of [[1.26,27,'#287882'],[1.19,28,'#32908f'],[1.115,27,'#59aaa0'],[1.054,27,'#9cc5aa'],[1.022,29,'#e1d5a7']]) {
      K.poly(ctx,scaled(scale,offset),color);
    }
    K.line(ctx,scaled(1.155,30),'#69b4aa',1.35,true);
    K.line(ctx,scaled(1.043,30),'#f3e6ba',2.5,true);
    K.poly(ctx,points.map(([x,y])=>[x+5,y+32]),'#6b5550');
    const shades=['#ac7358','#be8460','#8b6355','#d19467','#915e4e','#aa7354'];
    for (let i=0;i<points.length;i++) {
      const a=points[i], b=points[(i+1)%points.length], depth=24+random()*8;
      K.poly(ctx,[a,b,[b[0]+4,b[1]+depth],[a[0]+5,a[1]+29]],shades[i%shades.length]);
      if (i%3!==1) K.line(ctx,[[a[0]+1,a[1]+10],[(a[0]+b[0])/2+1,(a[1]+b[1])/2+11]],'#d69c75',1.6);
      if (i%3===0) K.line(ctx,[[b[0]-1,b[1]+13],[b[0]+3,b[1]+25]],'#78594d',1);
      if (a[0]>b[0]) {
        const mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;
        K.line(ctx,[[a[0]+1,a[1]+20],[mx+2,my+19],[b[0]+3,b[1]+22]],'rgba(105,75,64,.38)',1.15);
        if (i%2===0) K.line(ctx,[[mx-2,my+6],[mx+1,my+13],[mx-.7,my+16]],'rgba(112,83,65,.42)',1.1);
        if (i%3!==0) K.line(ctx,[[a[0]+5,a[1]+32],[mx+5,my+34],[b[0]+6,b[1]+31]],'#d8dfb9',1.6);
      }
    }
    K.poly(ctx,points,'#c8b77e');
    K.line(ctx,points,'#ead49d',3,true);
    ctx.save(); K.path(ctx,points); ctx.clip();
    const patches=['#bfba80','#d3c48b','#bac086','#ccd095','#d5c790','#cec48c'];
    for (let i=0;i<82;i++) {
      const x=cx+(random()-.5)*560, y=cy+(random()-.5)*700, r=8+random()*38;
      K.poly(ctx,[[x-r,y],[x-r*.6,y-r*.31],[x+r*.2,y-r*.48],[x+r,y-r*.16],[x+r*.68,y+r*.2],[x-r*.2,y+r*.31]],patches[i%patches.length]);
    }
    for (let i=0;i<1800;i++) {
      const x=cx+(random()-.5)*550, y=cy+(random()-.5)*700, r=1+random()*3;
      K.line(ctx,[[x,y],[x+r,y-r*.65]],i%3 ? '#b2a977' : '#e7d69e',1);
    }
    ctx.restore();
  }
  function rock(ctx,x,y,r) {
    K.oval(ctx,x+2,y+2,r*1.32,r*.64,'#499294');
    K.line(ctx,[[x-r*1.15,y+2],[x-r*.6,y+r*.56],[x+r*.8,y+r*.44],[x+r*1.12,y+1]],'#c4dcba',1.8);
    K.poly(ctx,[[x-r,y],[x-r*.46,y-r*.8],[x+r*.32,y-r*1.08],[x+r,y-r*.2],[x+r*.52,y+r*.42],[x-r*.5,y+r*.28]],'#6d7770');
    K.poly(ctx,[[x-r,y],[x-r*.46,y-r*.8],[x+r*.32,y-r*1.08],[x+r*.12,y-r*.35],[x-r*.24,y-r*.13]],'#beb18f');
    K.poly(ctx,[[x+r*.12,y-r*.35],[x+r*.32,y-r*1.08],[x+r,y-r*.2],[x+r*.52,y+r*.42]],'#56696a');
  }
  function ribbon(ctx,width,color) {
    K.line(ctx,Track.samples.map(p=>[p.x,p.y]),color,width,true);
  }
  function roadQuad(ctx,a,b,inside,outside,color) {
    const point=(p,w)=>[p.x-p.ty*w,p.y+p.tx*w];
    K.poly(ctx,[point(a,inside),point(b,inside),point(b,outside),point(a,outside)],color);
  }
  function road(ctx,random) {
    ctx.lineJoin='round'; ctx.lineCap='round';
    ribbon(ctx,76,'#a9a384');
    for (const span of [[511,573,306],[497,571,604]]) {
      const [xmin,xmax,y]=span;
      const deck=Track.samples.filter(p=>p.x>xmin-8&&p.x<xmax+8&&Math.abs(p.y-y)<45);
      if (!deck.length) continue;
      const first=deck[0],last=deck.at(-1);
      for (const p of [first,last]) for(const side of [-39,39]) {
        const px=p.x-p.ty*side,py=p.y+p.tx*side;
        K.rect(ctx,px-2,py+4,5,28,'#536c6a');
      }
      K.line(ctx,deck.map(p=>[p.x,p.y+5]),'#49676c',81);
      K.line(ctx,deck.map(p=>[p.x,p.y]),'#e2ca97',81);
    }
    ribbon(ctx,68,'#e6d9b0'); ribbon(ctx,62,'#364853');
    ribbon(ctx,53,'#40515b');
    // The thin aggregate and dark rubber grooves follow the camber.
    for (let i=0;i<2350;i++) {
      const p=Track.at(random()*Track.length,1,(random()-.5)*59);
      K.rect(ctx,p.x,p.y,.7+random(),.7,i%2 ? 'rgba(223,231,213,.095)' : 'rgba(9,35,45,.13)');
    }
    const total=Math.round(Track.length/9),step=Track.length/total;
    for (let i=0;i<total;i++) {
      const a=Track.at(i*step), b=Track.at((i+1)*step);
      for (const sign of [-1,1]) {
        const racingKerb=Math.abs(a.curve)>.004 || (a.s<135 || a.s>Track.length-155);
        if (racingKerb) roadQuad(ctx,a,b,sign*30.2,sign*35.3,i%2 ? '#f1dcb3' : '#dc644a');
      }
      if (i%4!==0) continue;
      const council=Track.at(i*step+10);
      if (Math.abs(a.curve)<.007) K.line(ctx,[[a.x,a.y],[council.x,council.y]],'#889395',1);
    }
    for (let i=0;i<Track.samples.length;i+=3) {
      const p=Track.samples[i];
      if (Math.abs(p.curve)<.008 || i%39>27) continue;
      const q=Track.samples[(i+3)%Track.samples.length], side=p.curve>0 ? -1 : 1;
      roadQuad(ctx,p,q,side*37.8,side*40,'#646d65');
      roadQuad(ctx,p,q,side*37.8,side*38.5,'#f0dbb3');
    }
    for (const pad of Track.charges) {
      const p=Track.at(pad.s,1,pad.side);
      ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(Math.atan2(p.ty,p.tx));
      K.poly(ctx,[[-9,-8],[5,-8],[10,0],[5,8],[-9,8]],'#285d63','#9bd4b8',.9);
      for (const dx of [-5,1]) K.line(ctx,[[dx-1,-4],[dx+3,0],[dx-1,4]],'#a7f3c1',2.35);
      ctx.restore();
    }
    for (const dir of [1,-1]) for(let i=0;i<6;i++) {
      const p=Track.at(-12-Math.floor(i/2)*30-(i%2)*5,dir,i%2 ? 14 : -14);
      ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(Math.atan2(p.ty,p.tx));
      K.line(ctx,[[-9,-8],[11,-8],[11,8],[-9,8]],'#c0c3ac',1);
      ctx.restore();
    }
    for(let j=0;j<12;j++) for(let i=0;i<3;i++) {
      const a=Track.at(-6+i*4),b=Track.at(-2+i*4);
      roadQuad(ctx,a,b,-32+j*64/12,-32+(j+1)*64/12,(i+j)%2 ? '#efead3' : '#23323a');
    }
  }
  function makeFloor() {
    const scale=1.65, c=document.createElement('canvas'); c.width=bounds.w*scale;c.height=bounds.h*scale;
    const ctx=c.getContext('2d'); ctx.scale(scale,scale); ctx.translate(-bounds.x,-bounds.y); ctx.lineJoin='round';
    const random=Track.seedRandom(32731);
    const water=ctx.createLinearGradient(-100,40,930,880);
    water.addColorStop(0,'#1d6476'); water.addColorStop(.5,'#277e88');water.addColorStop(1,'#18566a');
    K.rect(ctx,bounds.x,bounds.y,bounds.w,bounds.h,water);
    for (let i=0;i<1800;i++) {
      const x=bounds.x+random()*bounds.w,y=bounds.y+random()*bounds.h, w=2+random()**2*19;
      K.line(ctx,[[x-w,y+1],[x-w*.24,y-1],[x+w*.3,y],[x+w,y-.8]],i%7===0 ? '#84b6af' : i%3 ? '#448e96' : '#267382',i%7===0 ? 1.25 : .8);
    }
    shore(ctx,west,310,364,random); shore(ctx,east,748,348,random);
    for (const [x,y,r] of [[65,390,8],[134,450,10],[97,431,5],[255,53,7],[289,39,13],[318,40,5],[948,376,8],[973,355,15],[988,339,7],[563,405,6],[540,464,6],[535,454,9],[648,696,9],[630,706,4],[456,711,6],[864,38,6],[1018,513,12]]) rock(ctx,x,y,r);
    // A windswept service path runs up from each keeper's house.
    for (const trail of [[[330,266],[355,280],[392,290],[430,314],[469,350]],[[704,350],[730,326],[756,314],[774,291]],[[326,506],[367,519],[420,508],[453,469]]]) {
      K.line(ctx,trail,'#b49e73',8); K.line(ctx,trail,'#e0c99b',5.3);
    }
    road(ctx,random);
    return c;
  }
  return { makeFloor,bounds,west,east,contains };
})();
