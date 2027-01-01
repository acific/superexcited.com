// The film look: a WebGL layer over the slider. It draws the same photos through a soft lens and burns from one to the next.
// The real slider stays underneath for swiping, keys and screen readers. Without WebGL2 this returns null and the plain slider shows.
window.film = (box, track, shots) => {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
  if (!gl) return null;

  const VERT = `#version 300 es
in vec2 p; out vec2 uv; void main(){ uv=vec2(p.x,-p.y)*.5+.5; gl_Position=vec4(p,0,1); }`;
  const FRAG = `#version 300 es
precision highp float;
in vec2 uv; out vec4 o;
uniform sampler2D A,B; uniform vec2 res,posA,posB,mouse,zoom; uniform float t,time,seed,soft,away;
float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float v=0.,a=.5; for(int i=0;i<5;i++){ v+=a*noise(p); p=p*2.03+17.; a*=.5; } return v; }
// like object-fit:cover with an object-position
vec2 cover(vec2 u,vec2 pos,float z){ float ra=res.x/res.y,ia=1672./941.; vec2 s=ra>ia?vec2(1,ia/ra):vec2(ra/ia,1); return ((u-.5)/z+.5)*s+(1.-s)*pos; }
// sharp in the middle, smeared and split into colors towards the edges
vec3 lens(sampler2D tex,vec2 u,vec2 pos,float z,float extra){
  vec2 c=vec2(.5)+(mouse-.5)*.16, d=u-c; float r=length(d*vec2(min(res.x/res.y,1.35),1.));
  float e=smoothstep(.34,.86,r)+extra; vec3 sum=vec3(0),w=vec3(0); float j=hash(gl_FragCoord.xy+fract(time)*61.);
  for(int i=0;i<12;i++){ float f=(float(i)+j)/12.; vec3 k=clamp(1.-abs(f-vec3(.72,.5,.28))*2.,0.,1.);
    sum+=k*textureLod(tex,cover(u+d*(f-.5)*e*.18,pos,z),e*3.2).rgb; w+=k; }
  vec3 col=sum/w, glow=textureLod(tex,cover(u,pos,z),5.5).rgb;
  return col+max(glow-.5,0.)*vec3(1.,.5,.15)*.4; // light bleeding around the highlights, as on film
}
void main(){
  float tick=floor(time*12.);
  vec2 u=uv+(vec2(hash(vec2(tick,1.)),hash(vec2(tick,2.)))-.5)*.0012+(mouse-.5)*.012; // the film never sits quite still
  float mid=sin(3.14159*t), on=smoothstep(0.,.06,t)*smoothstep(1.,.94,t);
  float n=fbm(uv*vec2(res.x/res.y,1.)*2.4+seed), k=clamp((n-.2)/.6,0.,1.)*.7+(uv.x+uv.y*.4)/1.4*.3;
  float d=mix(-.2,1.2,t)-k, burn=exp(-abs(d)*15.)*on;
  vec2 warp=(vec2(n,fbm(uv*5.+seed+9.))-.5)*burn*.22;
  float extra=soft*2.2+mid*.3+burn*.8+away*1.6;
  vec3 col=vec3(0); float m=smoothstep(-.015,.03,d)*on+step(.94,t)*(1.-on);
  if(t<.94) col=lens(A,u+warp,posA,zoom.x+mid*.06,extra)*(1.-.75*smoothstep(-.2,0.,d)*on);
  if(t>0.) col=mix(col,lens(B,u+warp,posB,zoom.y+(1.-t)*.1,extra),m);
  col+=mix(vec3(.9,.12,0.),vec3(1.,.8,.05),burn)*burn*1.5+vec3(1.,.95,.7)*pow(burn,5.);
  // now and then a speck of dust or a scratch
  vec2 cell=floor(uv*vec2(res.x/res.y,1.)*26.), at=fract(uv*vec2(res.x/res.y,1.)*26.)-.5;
  col+=step(.9988,hash(cell+tick))*smoothstep(.13,.05,length(at*vec2(1.,1.+2.*hash(cell))))*.35;
  col+=step(.93,hash(vec2(floor(time*2.),7.)))*smoothstep(.0007,0.,abs(uv.x-hash(vec2(floor(time*2.),3.))))*.14;
  col*=1.+(hash(vec2(tick,5.))-.5)*.035;
  col*=1.-.5*pow(length((uv-.5)*1.25),2.4);
  col*=smoothstep(1.,.8,uv.y)*.999+.001;             // melts into the black page below
  col*=(1.-soft*.85)*(1.-away*.7);
  o=vec4(col+(hash(gl_FragCoord.xy+time)-.5)/200.,1);
}`;
  const prog = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return null; }
    gl.attachShader(prog, s);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.bindAttribLocation(prog, 0, 'p');
  const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = {}; for (const n of ['A', 'B', 'res', 'posA', 'posB', 'mouse', 'zoom', 't', 'time', 'seed', 'soft', 'away']) U[n] = gl.getUniformLocation(prog, n);
  gl.uniform1i(U.A, 0); gl.uniform1i(U.B, 1);

  const N = shots.length, photos = [...track.children], pos = shots.map(s => s.pos.split(' ').map(v => parseFloat(v) / 100));
  const tex = [];
  const ready = i => {
    if (tex[i]) return true;
    if (!photos[i].complete || !photos[i].naturalWidth) return false;
    tex[i] = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex[i]);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, photos[i]);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT);
    return true;
  };

  let from = 0, to = 0, t = 0, next = -1, burning = false, seed = 3, soft = 1, time = 0, last = 0, raf = 0, moving = true, seen = true, shown = false;
  const age = new Float32Array(N), mouse = [.5, .5], aim = [.5, .5];
  const LONG = 1.7; // seconds for one burn

  const size = () => {
    const w = box.clientWidth, h = track.clientHeight, s = Math.min(devicePixelRatio || 1, 1.5, Math.sqrt(2.4e6 / (w * h || 1)));
    canvas.style.height = h + 'px';
    const W = Math.round(w * s), H = Math.round(h * s);
    if (W && H && (canvas.width !== W || canvas.height !== H)) { canvas.width = W; canvas.height = H; gl.viewport(0, 0, W, H); if (shown) paint(); }
  };
  const ease = x => x < .5 ? 2 * x * x : 1 - (2 - 2 * x) ** 2 / 2;
  function paint() {
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex[from]);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tex[to] || tex[from]);
    gl.uniform2f(U.res, canvas.width, canvas.height);
    gl.uniform2fv(U.posA, pos[from]); gl.uniform2fv(U.posB, pos[to]); gl.uniform2fv(U.mouse, mouse);
    gl.uniform2f(U.zoom, 1.03 + age[from] * .007, 1.03 + age[to] * .007);
    gl.uniform1f(U.t, burning ? ease(t) : t); gl.uniform1f(U.time, time % 600); gl.uniform1f(U.seed, seed);
    gl.uniform1f(U.soft, soft * soft); gl.uniform1f(U.away, Math.min(1, Math.max(0, scrollY / (track.clientHeight || 1))));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  const begin = i => { from = t > .5 ? to : from; to = i; t = 0; burning = from !== to; age[to] = 0; seed = Math.random() * 40; };
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
    if (!ready(from)) return;
    shown = true;
    if (moving) { time += dt; age[from] += dt; if (to !== from) age[to] += dt; }
    soft = Math.max(0, soft - dt / 1.5);
    for (const i of [0, 1]) mouse[i] += (aim[i] - mouse[i]) * Math.min(1, dt * 3);
    if (burning && ready(to)) {
      t += dt / LONG * (next >= 0 ? 3 : 1); // hurry if someone is waiting for the next one
      if (t >= 1) { from = to; t = 0; burning = false; if (next >= 0) { const n = next; next = -1; begin(n); } }
    }
    if (!burning) ready((from + 1) % N); // have the next photo waiting
    paint();
  }
  const wake = () => { const on = seen && !document.hidden; cancelAnimationFrame(raf); if (on) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  const point = e => { if (e.pointerType !== 'mouse') return; const r = box.getBoundingClientRect(); aim[0] = (e.clientX - r.left) / r.width; aim[1] = (e.clientY - r.top) / r.height; };
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake(); });
  const ro = new ResizeObserver(size);
  const stop = () => {
    cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); document.removeEventListener('visibilitychange', wake);
    box.classList.remove('film'); canvas.remove();
  };
  canvas.setAttribute('aria-hidden', 'true');
  box.classList.add('film'); track.after(canvas); size(); ro.observe(track); io.observe(box);
  document.addEventListener('visibilitychange', wake); box.addEventListener('pointermove', point, { passive: true });
  const me = {
    lost: false,
    to(i) { if (burning) { if (i !== to) next = i; else next = -1; } else if (i !== from) begin(i); },
    // a finger on the slider burns the film by hand
    follow(x) {
      if (burning) { if (Math.abs(x - (next >= 0 ? next : to)) < .02) return; burning = false; next = -1; }
      const a = Math.min(N - 1, Math.max(0, Math.floor(x + .002))), f = Math.max(0, x - a);
      if (f < .004) { from = to = a; t = 0; return; }
      if (a !== from || a + 1 !== to) { if (to === from) seed = Math.random() * 40; from = a; to = Math.min(N - 1, a + 1); ready(to); }
      t = f;
    },
    move(on) { moving = on; },
    stop() { stop(); gl.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
  canvas.addEventListener('webglcontextlost', () => { me.lost = true; stop(); });
  return me;
};
