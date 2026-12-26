/*! Atom intro: no dependencies. Canvas 2D (orbits, logo) + one WebGL shader (background, shockwave, flash). */

const DURATION = 4.75;           // seconds
const TAU = Math.PI * 2;
const D = Math.PI / 180;
const SEEN_KEY = 'atomIntroSeen';

const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, m) => a + (b - a) * m;
const easeInOut = m => (m < 0.5 ? 4 * m * m * m : 1 - (-2 * m + 2) ** 3 / 2);
const phase = (t, from, to) => clamp((t - from) / (to - from));

// Smooth keyframes written as [time, value, time, value, ...]
function kf(t, k) {
  const n = k.length / 2;
  if (t <= k[0]) return k[1];
  if (t >= k[2 * n - 2]) return k[2 * n - 1];
  let i = 0;
  while (t > k[2 * i + 2]) i++;
  const slope = j => (j <= 0 || j >= n - 1 ? 0 : (k[2 * j + 3] - k[2 * j - 1]) / (k[2 * j + 2] - k[2 * j - 2]));
  const h = k[2 * i + 2] - k[2 * i];
  const u = (t - k[2 * i]) / h, u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * k[2 * i + 1] + (u3 - 2 * u2 + u) * h * slope(i)
    + (-2 * u3 + 3 * u2) * k[2 * i + 3] + (u3 - u2) * h * slope(i + 1);
}

/* ---------- scene data (units are pixels of the original 1280x720 video) ---------- */

// draw: when the streak is drawn; from/dir: where it starts and which way it runs
const ORBITS = [
  { draw: [0.4, 1.22], from: -1.7, dir: 1, width: 1.75,
    r: [0.34, 285, 0.65, 275, 1, 232, 1.5, 250, 1.8, 236, 2.3, 185],
    tilt: [0.34, 72, 1.2, 76, 1.6, 79, 2.3, 75],
    phi: [0.34, 52, 0.65, 42, 1, 39, 1.5, 41, 2.3, 32],
    dx: [0.34, 0, 1.4, 0], dy: [0.34, 0, 1.4, 0] },
  { draw: [0.22, 1.08], from: -1.5, dir: -1, width: 1.75,
    r: [0.22, 300, 0.65, 285, 1, 232, 1.5, 228, 2.3, 185],
    tilt: [0.22, 52, 0.7, 58, 1, 70, 1.5, 73, 1.9, 83, 2.3, 75],
    phi: [0.22, -56, 0.7, -42, 1, -34, 1.5, -31, 2.3, -31],
    dx: [0.22, -30, 0.7, -26, 1.3, 0], dy: [0.22, 6, 0.7, 5, 1.3, 0] },
  { draw: [0.7, 1.2], from: 0.3, dir: -1, width: 1.4, band: true,
    r: [0.7, 225, 1, 204, 1.5, 202, 2.3, 176],
    tilt: [0.7, 62, 1.5, 70, 2.05, 89, 2.35, 76],
    phi: [0.7, 122, 1.5, 110, 2.3, 90],
    dx: [0.7, 20, 1.4, 0], dy: [0.7, -10, 1.4, 0] },
];

// wide outer arcs: radius, tilt, angle, start, speed, length, appear, vanish
const TRAILS = [
  [345, 76, 39, 0.2, 2.4, 2.9, 1.05, 2.36],
  [305, 73, -33, 2.0, -2.6, 2.7, 1.12, 2.32],
  [272, 62, -60, 1.2, -2.2, 2.4, 1.2, 2.15],
];

function seeded(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let x = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}
const rnd = seeded(7);
const SPARKS = Array.from({ length: 130 }, (_, i) => ({
  o: i % 3, a: rnd() * TAU, off: (rnd() - 0.5) * 0.26,
  born: 0.85 + rnd() * 1.2, life: 0.3 + rnd() * 0.6, size: 0.7 + rnd() * 1.7,
}));

/* ---------- WebGL layer ---------- */

const VERT = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 res,mid;uniform float s,t,R,fade,flash,flare;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n(p);p=p*2.03+17.1;a*=.5;}return v;}
void main(){
 vec2 px=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y);
 vec2 b=(px-res*.5)/max(res.x/1280.,res.y/720.)+vec2(640.,360.);
 vec2 g=(b-vec2(650.,130.))/vec2(390.,420.);
 vec3 col=vec3(1.,4.,3.)/255.+vec3(45.,59.,52.)/255.*exp(-dot(g,g));
 float vig=1.-smoothstep(.25,1.05,length((px/res-.5)*vec2(1.25,1.3)));
 // mirrored leaf texture
 vec2 m=abs(mod(b+vec2(-10.,40.),360.)-180.);
 vec2 w=vec2(fbm(m*.015),fbm(m*.015+5.2));
 float leaf=fbm(mat2(.8,.6,-.6,.8)*(m+w*105.)*vec2(.015,.052));
 float ridge=pow(1.-abs(2.*fract(leaf*4.)-1.),2.);
 col+=(ridge-.3)*(vec3(.009,.014,.012)+col*.22)*vig;
 col*=mix(.3,1.,vig);
 // faint grid and dust
 vec2 gr=abs(fract(b/64.)-.5);
 col+=smoothstep(.485,.5,max(gr.x,gr.y))*.014*exp(-dot(g,g)*1.5);
 vec2 d=b/23.+vec2(t*.05,-t*.09);
 col+=step(.93,h(floor(d)))*(1.-smoothstep(0.,.09,length(fract(d)-.5)))*.2*vig;

 vec2 p=(px-mid)/s;float r=length(p);vec2 dir=p/max(r,.001);
 if(fade>0.){
  float n1=fbm(dir*3.2+vec2(t*.5,0.));
  float n2=fbm(p*.022+vec2(n1*3.,-t*.7));
  float e=r-R*(1.+(n1-.5)*.42)-(n2-.5)*85.;
  float wid=10.+R*.058;
  float clump=.3+1.5*n(dir*3.+vec2(3.,t*.6));
  float band=exp(-e*e/(wid*wid))*clump;
  float fil=pow(1.-abs(2.*fbm(p*.034+vec2(n2*3.6,n1*2.+t))-1.),9.);
  float spk=pow(n(dir*46.+vec2(r*.006,-t*2.)),5.);
  float young=1.-smoothstep(150.,340.,R);
  float ring=band*(.05+1.05*fil+spk*(.25+.8*young))+spk*exp(-abs(e-18.)/18.)*(.2+.8*young);
  float ins=pow(n(dir*38.+vec2(0.,r*.012-t*3.)),6.)*smoothstep(R*.15,R*.55,r)*(1.-smoothstep(R*.55,R,r))*(.12+.75*young);
  vec2 q=vec2(atan(p.y,p.x)*55.,r*.11-t*7.);
  float dots=step(.965,h(floor(q)))*(1.-smoothstep(.1,.45,length(fract(q)-.5)))*smoothstep(R*.45,R*.8,r)*(1.-smoothstep(R,R*1.2,r));
  col+=vec3(.6,.75,.77)*(ring*(1.+.7*young)+ins+dots*.7)*fade;
  col+=vec3(.05,.08,.075)*fade*exp(-r*r/(R*R*1.2+1.));
 }
 if(flash>0.){
  float rays=pow(n(dir*22.+t*3.),3.);
  col+=vec3(.68,.97,.95)*flash*(exp(-r*r/1700.)*.95+exp(-r/75.)*.34+rays*exp(-r/52.)*1.5*smoothstep(10.,60.,r));
 }
 if(flare>0.)col+=vec3(.55,.85,.85)*flare*(exp(-p.y*p.y/7.)*exp(-abs(p.x)/240.)+.2*exp(-p.y*p.y/260.)*exp(-abs(p.x)/220.));
 gl_FragColor=vec4(col+(h(px+fract(t))-.5)/128.,1.);
}`;

function createBackdrop(canvas) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
  if (!gl) return null;                       // the CSS gradient behind the canvas stays visible
  const shader = (type, src) => {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    return sh;
  };
  const prog = gl.createProgram();
  gl.attachShader(prog, shader(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(prog, 'a');
  gl.enableVertexAttribArray(a);
  gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  const u = {};
  for (const k of ['res', 'mid', 's', 't', 'R', 'fade', 'flash', 'flare']) u[k] = gl.getUniformLocation(prog, k);
  return {
    draw(v) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(u.res, canvas.width, canvas.height);
      gl.uniform2f(u.mid, v.mid[0], v.mid[1]);
      for (const k of ['s', 't', 'R', 'fade', 'flash', 'flare']) gl.uniform1f(u[k], v[k]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    destroy() { gl.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
}

/* ---------- 2D drawing ---------- */

function makeGlint() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.14, 'rgba(225,252,252,.75)');
  g.addColorStop(0.45, 'rgba(150,215,220,.14)');
  g.addColorStop(1, 'rgba(150,215,220,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 64, 64);
  return c;
}

// point on a tilted 3D circle, projected to the screen
function onOrbit(cx, cy, k, r, tilt, phi, a) {
  const x = r * Math.cos(a), y = r * Math.sin(a) * Math.cos(tilt);
  const c = Math.cos(phi), s = Math.sin(phi);
  return [cx + (x * c - y * s) * k, cy + (x * s + y * c) * k];
}

function comet(ctx, pointAt, width, alpha, k, silver) {
  if (alpha <= 0.01) return;
  const N = 64;
  let prev = pointAt(0);
  for (let i = 1; i <= N; i++) {
    const u = i / N, next = pointAt(u), tail = (1 - u) ** 1.8;
    const path = () => { ctx.beginPath(); ctx.moveTo(prev[0], prev[1]); ctx.lineTo(next[0], next[1]); ctx.stroke(); };
    ctx.strokeStyle = 'rgb(120,190,198)';
    ctx.globalAlpha = alpha * (0.03 + 0.17 * tail);
    ctx.lineWidth = width * k * (4 + 9 * tail);
    path();
    ctx.strokeStyle = silver ? 'rgb(170,188,188)' : 'rgb(236,252,252)';
    ctx.globalAlpha = alpha * (0.24 + 0.76 * tail);
    ctx.lineWidth = Math.max(0.5, width * k * (0.7 + 2.9 * tail));
    path();
    prev = next;
  }
}

function glint(ctx, sprite, x, y, size, alpha, streak) {
  if (alpha <= 0.01) return;
  ctx.globalAlpha = alpha;
  ctx.drawImage(sprite, x - size / 2, y - size / 2, size, size);
  if (streak) ctx.drawImage(sprite, x - size * 1.6, y - size * 0.07, size * 3.2, size * 0.14);
}

function silverFill(ctx, len, flip) {
  const g = ctx.createLinearGradient(-len, flip * len * 0.25, len, -flip * len * 0.25);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.24, '#b2c0c0');
  g.addColorStop(0.52, '#617070');
  g.addColorStop(0.78, '#dde8e8');
  g.addColorStop(1, '#ffffff');
  return g;
}

function ribbon(ctx, cx, cy, a, b, phi, flip, k) {
  const w = 8;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(phi);
  ctx.fillStyle = silverFill(ctx, a * k, flip);
  const ia = (a - w * 0.66) * k, ib = Math.max(1, b - w * 0.42) * k, ox = w * 0.14 * k * flip, oy = w * 0.09 * k;
  ctx.beginPath();
  ctx.ellipse(0, 0, (a + w * 0.66) * k, (b + w * 0.42) * k, 0, 0, TAU);
  ctx.moveTo(ox + ia, oy);
  ctx.ellipse(ox, oy, ia, ib, 0, 0, TAU);
  ctx.fill('evenodd');
  ctx.restore();
}

function drawScene(ctx, sprite, t, cx, cy, k, atomAlpha) {
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'butt';
  const lines = 1 - phase(t, 2.15, 2.6);       // streaks hand over to the solid logo

  const live = ORBITS.map(o => ({
    r: kf(t, o.r), tilt: kf(t, o.tilt) * D, phi: kf(t, o.phi) * D, o,
    x: cx + kf(t, o.dx) * k, y: cy + kf(t, o.dy) * k,
  }));

  const bloom = phase(t, 0.7, 1.6) * lines;
  if (bloom > 0) glint(ctx, sprite, cx, cy, 620 * k, 0.2 * bloom, false);

  if (lines > 0) {
    for (const q of live) {
      const o = q.o, p = phase(t, o.draw[0], o.draw[1]);
      if (p <= 0) continue;
      const sweep = TAU * p * (0.9 + 0.1 * p);
      const head = o.from + o.dir * (sweep + Math.max(0, t - o.draw[1]) * 3.1);
      const at = u => onOrbit(q.x, q.y, k, q.r, q.tilt, q.phi, head - o.dir * sweep * u);
      if (o.band) {                              // the thick silver ring
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 0.66 * lines * Math.min(1, p * 3);
        ctx.strokeStyle = 'rgb(160,180,180)';
        let prev = at(0);
        for (let i = 1; i <= 72; i++) {
          const next = at(i / 72);
          const a = head - o.dir * sweep * (i / 72);
          ctx.lineWidth = (4 + 12 * Math.max(0, -Math.cos(a - 0.6))) * k;
          ctx.beginPath();
          ctx.moveTo(...prev);
          ctx.lineTo(...next);
          ctx.stroke();
          prev = next;
        }
        ctx.globalCompositeOperation = 'lighter';
      }
      comet(ctx, at, o.width, lines * (o.band ? 0.75 : 1), k, o.band);
      // a second hairline just inside, as in the video
      comet(ctx, u => onOrbit(q.x, q.y, k, q.r * 0.93, q.tilt, q.phi, head - o.dir * (0.3 + sweep * u * 0.6)),
        0.45, lines * 0.55, k);
      const h = at(0);
      glint(ctx, sprite, h[0], h[1], 48 * k, lines, false);
      if (t > 1) {                               // electrons riding the finished ring
        const e = onOrbit(q.x, q.y, k, q.r, q.tilt, q.phi, o.from + 2.4 + o.dir * t * 2.2);
        glint(ctx, sprite, e[0], e[1], 40 * k, lines * phase(t, 1, 1.25), false);
      }
    }

    for (const [r, tilt, phi, from, speed, len, a, b] of TRAILS) {
      const alpha = phase(t, a, a + 0.25) * (1 - phase(t, b - 0.3, b));
      if (alpha <= 0) continue;
      const head = from + speed * (t - a);
      const rr = r * kf(t, [1.55, 1, 2.2, 0.56]);
      comet(ctx, u => onOrbit(cx, cy, k, rr, tilt * D, phi * D, head - Math.sign(speed) * len * u * phase(t, a, a + 0.45)),
        1.5, alpha * lines, k);
    }

    // the short stray stroke on the right
    const sp = phase(t, 0.35, 1.05);
    if (sp > 0 && sp < 1) {
      const bez = v => [
        cx + ((1 - v) ** 2 * 190 + 2 * v * (1 - v) * 262 + v * v * 122) * k,
        cy + ((1 - v) ** 2 * 34 + 2 * v * (1 - v) * -96 + v * v * -156) * k,
      ];
      const lead = Math.min(1, sp * 1.5), trail = Math.max(0, sp * 1.5 - 0.5);
      comet(ctx, u => bez(lerp(lead, trail, u)), 0.8, 1 - phase(sp, 0.75, 1), k);
    }

    ctx.fillStyle = '#e6fbfb';
    for (const s of SPARKS) {
      const age = (t - s.born) / s.life;
      if (age <= 0 || age >= 1) continue;
      const q = live[s.o];
      const pt = onOrbit(q.x, q.y, k, q.r * (1 + s.off), q.tilt, q.phi, s.a + q.o.dir * (t - s.born) * 0.8);
      ctx.globalAlpha = Math.sin(Math.PI * age) * lines * 0.9;
      ctx.beginPath();
      ctx.arc(pt[0], pt[1], s.size * k, 0, TAU);
      ctx.fill();
    }
  }

  const charge = kf(t, [1.65, 0, 2.05, 0.85, 2.25, 0.5, 2.45, 0]);
  if (charge > 0.01) glint(ctx, sprite, cx, cy, 190 * k, Math.min(1, charge), true);

  const solid = phase(t, 2.05, 2.32);
  if (solid > 0) {
    const pop = kf(t, [2.05, 0.82, 2.35, 0.96, 2.7, 1]);
    const spin = phase(t, 2.9, 3.6);             // gentle 3D drift once it is built
    const geo = ORBITS.map((o, i) => {
      const final = i === 2 ? [176, 43] : [187, 47];
      return {
        a: final[0] * pop,
        b: final[1] * pop * (1 + 0.14 * spin * Math.sin(t * 1.5 + i * 2.1)),
        phi: kf(t, o.phi) * D + 0.035 * spin * Math.sin(t * 1.2 + i * 2),
      };
    });

    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = solid * atomAlpha;
    ctx.save();
    ctx.shadowColor = 'rgba(190,245,245,.32)';
    ctx.shadowBlur = 16 * k * (ctx.getTransform().a || 1);
    geo.forEach((q, i) => ribbon(ctx, cx, cy, q.a, q.b, q.phi, i % 2 ? -1 : 1, k));
    ctx.translate(cx, cy);
    ctx.strokeStyle = silverFill(ctx, 46 * k, 1);
    ctx.lineWidth = 7 * k;
    ctx.beginPath();
    ctx.arc(0, 0, 42 * pop * k, 0, TAU);
    ctx.stroke();
    ctx.restore();

    ctx.globalCompositeOperation = 'lighter';
    const tip = (i, a) => {
      const q = geo[i], tilt = Math.acos(q.b / q.a);
      return onOrbit(cx, cy, k, q.a, tilt, q.phi, a);
    };
    const points = [[2, 0, 0], [2, Math.PI, 1], [1, 0, 2], [1, Math.PI, 3], [0, -1.2 + (t - 2.3) * 2.2, 4]];
    for (const [i, a, seed] of points) {
      const pt = tip(i, a);
      const tw = 0.65 + 0.35 * Math.sin(t * 7 + seed * 1.9);
      glint(ctx, sprite, pt[0], pt[1], 58 * k, solid * atomAlpha * tw, seed === 2);
    }
  }

  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
}

/* ---------- controller ---------- */

const resolve = x => (typeof x === 'string' ? document.querySelector(x) : x) || null;

function alreadySeen() {
  try { return sessionStorage.getItem(SEEN_KEY) === '1'; } catch { return false; }
}
function markSeen() {
  try { sessionStorage.setItem(SEEN_KEY, '1'); } catch { /* storage blocked */ }
}

export function playIntro(options = {}) {
  const {
    firstName = 'Saksham', lastName = 'Sharma',
    nameTarget, atomTarget,                  // elements on your page the name and atom fly to
    once = true, force = false,              // once = one play per browser tab session
    autoplay = true,
    onReveal, onDone,
  } = options;

  const html = document.documentElement;
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if (!force && (reduced || (once && alreadySeen()))) {
    html.classList.add('atom-intro-reveal');
    onReveal?.();
    onDone?.();
    return { skip() {}, destroy() {}, seek() {} };
  }

  const root = document.createElement('div');
  root.className = 'atom-intro';
  root.innerHTML = '<canvas class="ai-bg" aria-hidden="true"></canvas><canvas aria-hidden="true"></canvas>'
    + '<div class="ai-name" aria-hidden="true"><span></span><span></span></div>'
    + '<button type="button">Skip intro</button>';
  const [bg, fg] = root.querySelectorAll('canvas');
  const name = root.querySelector('.ai-name');
  const [line1, line2] = name.children;
  const button = root.querySelector('button');
  line1.textContent = firstName;
  line2.textContent = lastName;

  html.classList.remove('atom-intro-reveal');
  html.classList.add('atom-intro-playing');
  document.body.appendChild(root);

  const ctx = fg.getContext('2d');
  const sprite = makeGlint();
  let backdrop = null;
  try { backdrop = createBackdrop(bg); } catch { /* fall back to the CSS gradient */ }

  let W, H, dpr, quality;
  function resize() {
    W = root.clientWidth; H = root.clientHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    quality = Math.min(1, Math.sqrt(1.1e6 / (W * H)));
    bg.width = Math.round(W * quality); bg.height = Math.round(H * quality);
    fg.width = Math.round(W * dpr); fg.height = Math.round(H * dpr);
  }

  // hide the real elements while their stand-ins are flying towards them
  const hidden = new Map();
  function hold(el, opacity) {
    if (!el) return;
    if (!hidden.has(el)) hidden.set(el, [el.style.opacity, el.style.transition]);
    el.style.transition = 'none';
    el.style.opacity = opacity;
  }
  function release() {
    for (const [el, [opacity, transition]] of hidden) {
      el.style.opacity = opacity;
      el.style.transition = transition;
    }
    hidden.clear();
  }
  const visibleRect = el => {
    const r = el?.getBoundingClientRect();
    return r && r.width && r.bottom > 0 && r.top < H ? r : null;
  };

  let revealed = false, finished = false, raf = 0, last = 0, time = 0;

  function render(t) {
    const portrait = W / H < 1;
    const s = portrait ? W / 620 : Math.min(W / 1280, H / 720);
    const start = portrait ? [W / 2, H * 0.42] : [W / 2 + 8 * s, H / 2 + s];
    const move = clamp(kf(t, [2.9, 0, 3.25, 0.22, 3.5, 0.52, 3.75, 0.77, 4.0, 0.89, 4.35, 1]));
    const atomEl = resolve(atomTarget), nameEl = resolve(nameTarget);

    // where the atom ends up
    let end = portrait ? [W / 2, H * 0.27] : [start[0] + 290 * s, start[1] - 78 * s];
    let endK = s * (portrait ? 0.6 : 0.46);
    const ar = visibleRect(atomEl);
    if (ar) {
      end = [ar.left + ar.width / 2, ar.top + ar.height / 2];
      endK = Math.min(ar.width, ar.height) / 420;
    }
    const cx = lerp(start[0], end[0], move), cy = lerp(start[1], end[1], move);
    const k = lerp(s, endK, move);
    const handoff = phase(t, 4.35, 4.72);
    const atomAlpha = ar ? 1 - handoff : 1;

    // background, shockwave, flash
    backdrop?.draw({
      mid: [start[0] * quality, start[1] * quality], s: s * quality, t,
      R: kf(t, [2.2, 30, 2.27, 88, 2.38, 165, 2.5, 218, 2.72, 300, 2.95, 365, 3.25, 478, 3.6, 590, 4.1, 760]),
      fade: kf(t, [2.2, 0, 2.34, 1, 2.6, 0.85, 2.95, 0.68, 3.25, 0.52, 3.6, 0.34, 4.1, 0]),
      flash: kf(t, [1.7, 0, 2.05, 0.22, 2.27, 1, 2.42, 0.72, 2.75, 0]),
      flare: kf(t, [2.12, 0, 2.27, 0.9, 2.45, 0.35, 2.7, 0]),
    });
    // your page shows through from here (later on phones, so the flying name doesn't cross your text)
    const revealAt = portrait ? 3.95 : 3.5;
    bg.style.opacity = 1 - phase(t, revealAt, revealAt + 0.75);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    drawScene(ctx, sprite, t, cx, cy, k, atomAlpha);
    hold(atomEl, ar ? handoff : 0);

    // name
    const startFs = portrait ? W * 0.13 : 82 * s;
    let finalFs = startFs;
    let x1 = null, y1 = null;
    const nr = visibleRect(nameEl);
    if (nr) {
      const cs = getComputedStyle(nameEl);
      for (const p of ['fontFamily', 'fontWeight', 'fontStyle', 'letterSpacing', 'lineHeight']) name.style[p] = cs[p];
      finalFs = parseFloat(cs.fontSize);
      x1 = nr.left + parseFloat(cs.paddingLeft);
      y1 = nr.top + parseFloat(cs.paddingTop);
    }
    name.style.fontSize = `${finalFs}px`;
    const scale0 = startFs / finalFs;
    const w = name.offsetWidth;
    const x0 = portrait ? (W - w * scale0) / 2 : W / 2 - 366 * s;
    const y0 = portrait ? H * 0.56 : H / 2 - 180 * s;
    if (x1 === null) {
      x1 = portrait ? (W - w) / 2 : W / 2 - 406 * s;
      y1 = portrait ? H * 0.46 : y0 + 4 * s;
    }
    name.style.transform = `translate(${lerp(x0, x1, move)}px,${lerp(y0, y1, move)}px) scale(${lerp(scale0, 1, move)})`;
    [[line1, phase(t, 2.95, 3.35), phase(t, 2.95, 3.55)], [line2, phase(t, 3.2, 3.65), phase(t, 3.2, 4.0)]].forEach(([el, p, a]) => {
      const edge = p * 130 - 30;
      el.style.maskImage = el.style.webkitMaskImage = `linear-gradient(90deg,#000 ${edge}%,transparent ${edge + 30}%)`;
      el.style.opacity = a;
    });
    hold(nameEl, 0);

    if (!revealed && t >= revealAt) {
      revealed = true;
      html.classList.add('atom-intro-reveal');
      onReveal?.();
    }
  }

  function teardown() {
    cancelAnimationFrame(raf);
    window.removeEventListener('resize', onResize);
    window.removeEventListener('keydown', onKey);
    release();
    html.classList.remove('atom-intro-playing');
  }

  function finish(skipped) {
    if (finished) return;
    finished = true;
    const landed = !skipped && resolve(nameTarget);
    teardown();
    if (once) markSeen();
    if (!revealed) { revealed = true; html.classList.add('atom-intro-reveal'); onReveal?.(); }
    if (landed) name.remove();                 // the real heading is now in exactly that spot
    root.style.opacity = '0';
    root.style.pointerEvents = 'none';
    setTimeout(() => { backdrop?.destroy(); root.remove(); }, 380);
    onDone?.();
  }

  function frame(now) {
    if (finished) return;
    // never jump more than 0.25 s, so a background tab pauses instead of skipping ahead
    time += last ? Math.min(0.25, (now - last) / 1000) : 0;
    last = now;
    try {
      if (time >= DURATION) return finish(false);
      render(time);
    } catch (err) {
      console.error('intro:', err);
      return finish(true);                     // never leave a visitor stuck behind the overlay
    }
    raf = requestAnimationFrame(frame);
  }

  const onResize = () => { resize(); if (!autoplay) render(time); };
  const onKey = e => { if (e.key === 'Escape') finish(true); };
  window.addEventListener('resize', onResize);
  window.addEventListener('keydown', onKey);
  button.addEventListener('click', () => finish(true));

  resize();
  try { render(0); } catch (err) { console.error('intro:', err); finish(true); }
  if (autoplay && !finished) raf = requestAnimationFrame(frame);

  return {
    skip: () => finish(true),
    seek(t) { cancelAnimationFrame(raf); time = t; render(t); },
    destroy() {                                 // silent removal (React unmount)
      if (finished) { root.remove(); return; }
      finished = true;
      teardown();
      backdrop?.destroy();
      root.remove();
    },
  };
}
