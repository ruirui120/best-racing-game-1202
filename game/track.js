// Distances are measured along the road. Positive lateral offsets are to the driver's right.
const Track = (() => {
  const knots = [
    [746, 454], [804, 376], [872, 304], [899, 229], [859, 158], [772, 127],
    [682, 147], [637, 208], [645, 266], [595, 306], [500, 294], [463, 230],
    [447, 168], [382, 124], [280, 132], [184, 185], [145, 269], [175, 338],
    [300, 371], [340, 424], [304, 476], [219, 504], [198, 551], [271, 600],
    [425, 615], [566, 593], [663, 549]
  ];
  const halfWidth = 31;
  const samples = [];
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
  const wrap = (n, period) => ((n % period) + period) % period;
  function spline(a, b, c, d, t) {
    return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * b - a - 3 * c + d)));
  }
  let length = 0;
  for (let i = 0; i < knots.length; i++) {
    const [a,b,c,d] = [-1,0,1,2].map(n => knots[wrap(i + n, knots.length)]);
    for (let step = 0; step < 20; step++) {
      const t = step / 20;
      const x = spline(a[0],b[0],c[0],d[0],t);
      const y = spline(a[1],b[1],c[1],d[1],t);
      const last = samples[samples.length - 1];
      if (last) length += Math.hypot(last.x - x, last.y - y);
      samples.push({ x, y, s: length });
    }
  }
  length += Math.hypot(samples[0].x - samples.at(-1).x, samples[0].y - samples.at(-1).y);
  for (let i = 0; i < samples.length; i++) {
    const here = samples[i], prev = samples[wrap(i-1,samples.length)], next = samples[(i+1)%samples.length];
    const dx = next.x-prev.x, dy = next.y-prev.y, len = Math.hypot(dx,dy);
    here.tx = dx/len; here.ty = dy/len;
    const h1 = Math.atan2(here.y-prev.y,here.x-prev.x), h2 = Math.atan2(next.y-here.y,next.x-here.x);
    here.curve = Math.atan2(Math.sin(h2-h1),Math.cos(h2-h1)) / (len*0.5);
  }
  function at(distance, direction = 1, side = 0) {
    const s = wrap(distance*direction, length);
    let left = 0, right = samples.length;
    while (left + 1 < right) {
      const mid = (left + right) >> 1;
      if (samples[mid].s <= s) left = mid; else right = mid;
    }
    const a = samples[left], b = samples[(left+1)%samples.length];
    const t = (s-a.s) / ((right === samples.length ? length : b.s)-a.s);
    const mix = (v,w) => v+(w-v)*t;
    const dx = mix(a.tx,b.tx)*direction, dy = mix(a.ty,b.ty)*direction;
    const norm = Math.hypot(dx,dy), tx = dx/norm, ty = dy/norm;
    return { x: mix(a.x,b.x)-ty*side, y: mix(a.y,b.y)+tx*side,
      tx, ty, nx: -ty, ny: tx, curve: mix(a.curve,b.curve)*direction, s };
  }
  function nearRoad(x,y,margin) {
    return samples.some(p => Math.abs(p.x-x)<margin && (p.x-x)**2+(p.y-y)**2<margin**2);
  }
  const charges = [0.085, 0.304, 0.51, 0.705, 0.91].map((f,i) => ({ s:f*length, side:[-11,12,-9,10,-8][i] }));
  function seedRandom(seed) {
    let state = seed >>> 0;
    return () => { state = (Math.imul(state,1664525)+1013904223)>>>0; return state/4294967296; };
  }
  return { at, samples, length, halfWidth, charges, nearRoad, clamp, wrap, seedRandom };
})();
