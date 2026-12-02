// Small drawing tools shared by the landscape, the field of cars and the instruments.
const Ink = {
  path(ctx,points,closed=true) {
    ctx.beginPath(); ctx.moveTo(points[0][0],points[0][1]);
    for (let i=1;i<points.length;i++) ctx.lineTo(points[i][0],points[i][1]);
    if (closed) ctx.closePath();
  },
  poly(ctx,points,color,edge,width=1) {
    this.path(ctx,points); ctx.fillStyle=color; ctx.fill();
    if (edge) { ctx.strokeStyle=edge; ctx.lineWidth=width; ctx.stroke(); }
  },
  line(ctx,points,color,width=1,closed=false) {
    this.path(ctx,points,closed); ctx.strokeStyle=color; ctx.lineWidth=width; ctx.stroke();
  },
  oval(ctx,x,y,rx,ry,color) {
    ctx.beginPath(); ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2); ctx.fillStyle=color; ctx.fill();
  },
  rect(ctx,x,y,w,h,color) { ctx.fillStyle=color; ctx.fillRect(x,y,w,h); },
  label(ctx,word,x,y,size,color,weight='bold',align='center') {
    ctx.font=weight+' '+size+'px "Arial", sans-serif'; ctx.textAlign=align;
    ctx.fillStyle=color; ctx.fillText(word,x,y);
  }
};

// All chassis face local +X. Their different noses, wheel covers, cockpits and tails also
// belong to the large inspection drawing in the paddock.
function drawChassis(ctx, car, time = 0) {
  const K=Ink, body=car.color, stripe=car.stripe, dark='#162e36', alloy='#94a69c';
  ctx.save();
  const hulls={
    gt:[[-13,-5.8],[-8.2,-7.4],[4.8,-7.2],[12.3,-5.1],[14.4,-2.4],[14.4,2.4],[12.3,5.1],[4.8,7.2],[-8.2,7.4],[-13,5.8]],
    arrow:[[-12,-5.2],[-7.8,-6.6],[-3,-5.3],[4,-5.3],[6.5,-3.3],[15,-2],[15,2],[6.5,3.3],[4,5.3],[-3,5.3],[-7.8,6.6],[-12,5.2]],
    wide:[[-13.6,-6.8],[-7.8,-7.5],[5.7,-7.5],[12.8,-6.4],[14,-3.7],[14,3.7],[12.8,6.4],[5.7,7.5],[-7.8,7.5],[-13.6,6.8]]
  };
  for (const axle of [-8,7.6]) for (const side of [-1,1]) {
    const y=side*6.65;
    K.rect(ctx,axle-3.6,y-1.65,7.1,3.3,dark);
    K.rect(ctx,axle-2.6,y+side*.4-.4,5.1,.85,'#657477');
  }
  const hull=hulls[car.style]||hulls.gt;
  K.poly(ctx,hull.map(([x,y])=>[x-.3,y+1.35]),dark,dark,.7);
  K.poly(ctx,hull,body,dark,.65);
  K.poly(ctx,[[-12,3],[-7,5.8],[6,5.4],[13,2.9],[10.5,5.6],[1,6.9],[-10,6.4]],'rgba(55,25,31,.28)');
  K.line(ctx,[[-10.8,-4.8],[-7.5,-6.2],[4,-6.3],[10.5,-4.6]],'#fff1c5',.75);
  K.poly(ctx,[[5,-1.7],[13.6,-1.35],[13.8,1.35],[5,1.8]],stripe);
  K.rect(ctx,-12.2,-1.55,4.8,3.1,stripe);
  const canopy=car.style==='wide' ? [[-6.5,-4.7],[2.8,-4.6],[5.8,-3],[5.8,3],[2.4,4.7],[-6.5,4.5]] :
    [[-7.6,-3],[-4.8,-4.5],[1.8,-4.2],[5.7,-2.4],[6,2.4],[1.6,4.2],[-5.2,4.3],[-7.6,3]];
  K.poly(ctx,canopy,'#15343d',dark,.55);
  K.poly(ctx,[[.7,-3.7],[2.4,-3.5],[5,-2],[5.1,2.1],[2.4,3.4],[.7,3.7]],'#74aeb0');
  K.poly(ctx,[[1.4,-3.3],[2.4,-3.1],[4.7,-1.8],[4.7,-.1],[1.2,-1]],'#c1e2cb');
  K.poly(ctx,[[-5.9,-2.8],[-3.7,-3.9],[.4,-3.5],[.4,3.6],[-4,3.8],[-6.3,2.6]],body);
  K.rect(ctx,-4.9,-2.8,3.9,5.6,stripe);
  K.rect(ctx,-10.8,-3.7,2,7.4,'#263e43');
  for (let y=-2.5;y<4;y+=1.65) K.rect(ctx,-10.45,y,1.3,.62,alloy);
  for (const sign of [-1,1]) {
    K.line(ctx,[[9.5,sign*4.8],[12.6,sign*3.6]],'#fff5b8',1.1);
    K.line(ctx,[[-12.6,sign*4.6],[-11.6,sign*3.2]],'#ff8a75',1);
  }
  if (car.style==='arrow') {
    K.rect(ctx,10.6,-6.4,2.75,12.8,body);
    K.rect(ctx,11.1,-6.4,1,12.8,stripe);
  }
  K.rect(ctx,-13.2,-5.5,2.6,1.2,dark); K.rect(ctx,-13.2,4.4,2.6,1.2,dark);
  K.rect(ctx,-15,-7.1,2.8,14.2,dark); K.rect(ctx,-14.85,-6.9,.8,13.8,stripe);
  K.oval(ctx,8.1,0,2.3,2.3,'#fff2d0');
  ctx.save(); ctx.translate(8.1,.1); ctx.rotate(Math.PI/2);
  K.label(ctx,String(car.number),0,1.2,3.5,'#1c343a','900'); ctx.restore();
  ctx.restore();
}
function drawInspection(canvas,car) {
  const ctx=canvas.getContext('2d');
  canvas.width=380; canvas.height=146;
  ctx.scale(2,2);
  ctx.strokeStyle='#d9d6bf'; ctx.lineWidth=.5;
  for (let i=12;i<182;i+=10) { ctx.beginPath(); ctx.moveTo(i,59); ctx.lineTo(i, i%20===12 ? 63 : 61); ctx.stroke(); }
  ctx.translate(94,34); ctx.scale(4.6,2.8); ctx.rotate(-.11);
  Ink.oval(ctx,0,2.5,16.9,8.4,'rgba(28,48,46,.15)'); drawChassis(ctx,car);
}
