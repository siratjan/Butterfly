// Der 3D-Motor: Rechnen, Netze bauen, zeichnen, Leuchten. Kommt ohne Bibliothek aus.

/* ───────────── Rechnen ───────────── */
export const TAU = Math.PI * 2;
export const klemm = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const misch = (a, b, t) => a + (b - a) * t;
export const weich = (a, b, x) => { const t = klemm((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const naeher = (a, b, rate, dt) => b + (a - b) * Math.exp(-rate * dt);
export function wuerfel(saat) {
  let a = saat | 0;
  return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
export const ruettle = m => { if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(m); };
export const V = {
  plus: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  minus: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  mal: (a, s) => [a[0] * s, a[1] * s, a[2] * s],
  mul3: (a, b) => [a[0] * b[0], a[1] * b[1], a[2] * b[2]],
  punkt: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  kreuz: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  lang: a => Math.hypot(a[0], a[1], a[2]),
  norm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  misch: (a, b, t) => [misch(a[0], b[0], t), misch(a[1], b[1], t), misch(a[2], b[2], t)],
};
// Farbe aus dem Malkasten (sRGB) in Lichtwerte umrechnen
export const farbe = (hex, k = 1) => [1, 3, 5].map(i => Math.pow(parseInt(hex.slice(i, i + 2), 16) / 255, 2.2) * k);

export const M = {
  mal(a, b) {
    const o = new Float32Array(16);
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++)
      o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
    return o;
  },
  persp(fovy, asp, n, f) {
    const t = 1 / Math.tan(fovy / 2), o = new Float32Array(16);
    o[0] = t / asp; o[5] = t; o[10] = (f + n) / (n - f); o[11] = -1; o[14] = 2 * f * n / (n - f);
    return o;
  },
  ortho(b, h, n, f) {
    const o = new Float32Array(16);
    o[0] = 1 / b; o[5] = 1 / h; o[10] = 2 / (n - f); o[14] = (f + n) / (n - f); o[15] = 1;
    return o;
  },
  blick(auge, ziel, oben = [0, 1, 0]) {
    const z = V.norm(V.minus(auge, ziel)), x = V.norm(V.kreuz(oben, z)), y = V.kreuz(z, x);
    return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -V.punkt(x, auge), -V.punkt(y, auge), -V.punkt(z, auge), 1]);
  },
  spiegel: new Float32Array([1, 0, 0, 0, 0, -1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]), // an der Wasserflaeche y = 0
};

// Kamera: Lage, Blickrichtung und alles, was sich daraus ergibt
export class Kamera {
  constructor() { this.auge = [0, 1.6, 0]; this.gier = 0; this.nick = 0; this.roll = 0; this.fov = 1; this.nah = 0.08; this.fern = 420; this.spiegelY = 0; }
  rechne(asp) {
    const cn = Math.cos(this.nick), sn = Math.sin(this.nick);
    this.vorn = [Math.sin(this.gier) * cn, sn, -Math.cos(this.gier) * cn];
    this.asp = asp;
    const o = [Math.sin(this.roll) * Math.cos(this.gier), Math.cos(this.roll), Math.sin(this.roll) * Math.sin(this.gier)];
    const B = M.blick(this.auge, V.plus(this.auge, this.vorn), o);
    this.rechts = [B[0], B[4], B[8]]; this.oben = [B[1], B[5], B[9]];
    const P = M.persp(this.fov, asp, this.nah, this.fern);
    this.vp = M.mal(P, B);
    this.vpSpiegel = M.mal(this.vp, this.spiegelY ? new Float32Array([1, 0, 0, 0, 0, -1, 0, 0, 0, 0, 1, 0, 0, 2 * this.spiegelY, 0, 1]) : M.spiegel);
    this.tan = Math.tan(this.fov / 2);
    return this;
  }
  // Strahl durch einen Bildpunkt, x und y von -1 bis 1
  strahl(x, y) { return V.norm(V.plus(V.plus(this.vorn, V.mal(this.rechts, x * this.tan * this.asp)), V.mal(this.oben, y * this.tan))); }
  aufSchirm(p) {
    const m = this.vp, w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15];
    return [(m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) / w, (m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) / w, w];
  }
}

/* ───────────── Netze bauen ───────────── */
// Ein Eckpunkt: Lage 3, Normale 3, Farbe 3, Leuchten/Toenung 1, Knochen 1, Gelenkanteil 1
export const ECKE = 12;
export class Netz {
  constructor() { this.v = []; this.i = []; this.knochen = 0; this.gelenk = null; }
  get ecken() { return this.v.length / ECKE; }
  // Ein Stueck mit weichen Normalen anfuegen. punkte: [[x,y,z],...], dreiecke: flache Liste
  stueck(punkte, dreiecke, f, a = 0, hart = false) {
    if (hart) {
      const p2 = [], d2 = [];
      for (const k of dreiecke) { d2.push(p2.length); p2.push(punkte[k]); }
      punkte = p2; dreiecke = d2;
    }
    const n = punkte.map(() => [0, 0, 0]);
    for (let k = 0; k < dreiecke.length; k += 3) {
      const [a0, b0, c0] = [dreiecke[k], dreiecke[k + 1], dreiecke[k + 2]];
      const c = V.kreuz(V.minus(punkte[b0], punkte[a0]), V.minus(punkte[c0], punkte[a0]));
      for (const e of [a0, b0, c0]) { n[e][0] += c[0]; n[e][1] += c[1]; n[e][2] += c[2]; }
    }
    const m = [0, 0, 0]; punkte.forEach(p => { m[0] += p[0]; m[1] += p[1]; m[2] += p[2]; });
    const mitte = V.mal(m, 1 / punkte.length);
    let aussen = 0; punkte.forEach((p, k) => { aussen += V.punkt(V.norm(n[k]), V.minus(p, mitte)); });
    const s = aussen < 0 ? -1 : 1, basis = this.ecken;
    punkte.forEach((p, k) => {
      const q = V.norm(n[k]), fk = typeof f === 'function' ? f(p, k) : f;
      this.v.push(p[0], p[1], p[2], q[0] * s, q[1] * s, q[2] * s, fk[0], fk[1], fk[2], a, this.knochen, this.gelenk ? this.gelenk(p) : 0);
    });
    for (const k of dreiecke) this.i.push(basis + k);
    return this;
  }
  // Koerper aus uebereinanderliegenden Querschnitten: {m:[x,y,z], rx, rz, e} (e = Eckigkeit, 2 = Ellipse)
  huelle(schnitte, seg, f, a = 0, kappen = true) {
    const p = [], d = [];
    for (const s of schnitte) for (let j = 0; j < seg; j++) {
      const w = j / seg * TAU, c = Math.cos(w), t = Math.sin(w), e = 2 / (s.e || 2);
      p.push([s.m[0] + Math.sign(c) * Math.abs(c) ** e * s.rx, s.m[1], s.m[2] + Math.sign(t) * Math.abs(t) ** e * s.rz]);
    }
    const n = schnitte.length;
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < seg; j++) {
      const a0 = i * seg + j, b0 = i * seg + (j + 1) % seg;
      d.push(a0, a0 + seg, b0, b0, a0 + seg, b0 + seg);
    }
    if (kappen) for (const [i, dreh] of [[0, 1], [n - 1, -1]]) {
      const k = p.length; p.push([...schnitte[i].m]);
      for (let j = 0; j < seg; j++) { const a0 = i * seg + j, b0 = i * seg + (j + 1) % seg; dreh > 0 ? d.push(k, a0, b0) : d.push(k, b0, a0); }
    }
    return this.stueck(p, d, f, a);
  }
  // Rohr entlang einer Punktkette
  rohr(kette, radius, seg, f, a = 0, zu = true) {
    const p = [], d = [], n = kette.length;
    let quer = null;
    for (let i = 0; i < n; i++) {
      const t = V.norm(V.minus(kette[Math.min(n - 1, i + 1)], kette[Math.max(0, i - 1)]));
      if (!quer) quer = Math.abs(t[1]) < 0.9 ? V.norm(V.kreuz(t, [0, 1, 0])) : V.norm(V.kreuz(t, [1, 0, 0]));
      quer = V.norm(V.minus(quer, V.mal(t, V.punkt(quer, t))));
      const hoch = V.kreuz(quer, t), r = typeof radius === 'function' ? radius(i / (n - 1)) : radius;
      for (let j = 0; j < seg; j++) {
        const w = j / seg * TAU;
        p.push(V.plus(kette[i], V.plus(V.mal(quer, Math.cos(w) * r), V.mal(hoch, Math.sin(w) * r))));
      }
      if (i) for (let j = 0; j < seg; j++) {
        const a0 = (i - 1) * seg + j, b0 = (i - 1) * seg + (j + 1) % seg;
        d.push(a0, a0 + seg, b0, b0, a0 + seg, b0 + seg);
      }
    }
    if (zu) for (const i of [0, n - 1]) { const k = p.length; p.push([...kette[i]]); for (let j = 0; j < seg; j++) d.push(k, i * seg + j, i * seg + (j + 1) % seg); }
    return this.stueck(p, d, f, a);
  }
  // Glied mit runden Enden zwischen zwei Punkten
  glied(p0, p1, r0, r1, seg, f, a = 0, ringe = 4) {
    const t = V.norm(V.minus(p1, p0)), k = [], r = [];
    for (const [s, q] of [[-0.92, 0.38], [-0.55, 0.83], [0, 1]]) { k.push(V.plus(p0, V.mal(t, s * r0))); r.push(q * r0); }
    for (let i = 1; i < ringe; i++) { k.push(V.misch(p0, p1, i / ringe)); r.push(misch(r0, r1, i / ringe)); }
    for (const [s, q] of [[0, 1], [0.55, 0.83], [0.92, 0.38]]) { k.push(V.plus(p1, V.mal(t, s * r1))); r.push(q * r1); }
    return this.rohr(k, u => r[Math.round(u * (k.length - 1))], seg, f, a);
  }
  kugel(m, r, seg, f, a = 0) {
    const n = Math.max(4, seg >> 1), s = [], R = typeof r === 'number' ? [r, r, r] : r;
    for (let i = 0; i <= n; i++) { const w = misch(0.12, Math.PI - 0.12, i / n); s.push({ m: [m[0], m[1] - Math.cos(w) * R[1], m[2]], rx: Math.sin(w) * R[0], rz: Math.sin(w) * R[2] }); }
    return this.huelle(s, seg, f, a);
  }
  quader(m, g, f, a = 0, dreh = 0) {
    const p = [], c = Math.cos(dreh), s = Math.sin(dreh);
    for (let k = 0; k < 8; k++) {
      const x = (k & 1 ? 0.5 : -0.5) * g[0], y = (k & 2 ? 0.5 : -0.5) * g[1], z = (k & 4 ? 0.5 : -0.5) * g[2];
      p.push([m[0] + x * c + z * s, m[1] + y, m[2] - x * s + z * c]);
    }
    const d = [0, 2, 1, 1, 2, 3, 4, 5, 6, 5, 7, 6, 0, 1, 4, 1, 5, 4, 2, 6, 3, 3, 6, 7, 0, 4, 2, 2, 4, 6, 1, 3, 5, 3, 7, 5];
    return this.stueck(p, d, f, a, true);
  }
  // Flache Form in der xy-Ebene, nach vorn (z) gezogen. umriss: [[x,y],...] konvex oder sternfoermig um die Mitte
  platte(umriss, z0, z1, f, a = 0) {
    const n = umriss.length, m = umriss.reduce((s, p) => [s[0] + p[0] / n, s[1] + p[1] / n], [0, 0]), p = [], d = [];
    for (const z of [z0, z1]) { for (const [x, y] of umriss) p.push([x, y, z]); p.push([m[0], m[1], z]); }
    for (let j = 0; j < n; j++) {
      const k = (j + 1) % n;
      d.push(n, k, j, 2 * n + 1, n + 1 + j, n + 1 + k, j, k, n + 1 + j, k, n + 1 + k, n + 1 + j);
    }
    return this.stueck(p, d, f, a, true);
  }
}

/* ───────────── Zeichnen ───────────── */
export class Programm {
  constructor(gl, name, vs, fs) {
    this.gl = gl;
    const teil = (art, text) => {
      const s = gl.createShader(art); gl.shaderSource(s, text); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) {
        const log = gl.getShaderInfoLog(s) || '', nr = +(log.match(/0:(\d+)/) || [])[1];
        throw new Error(`Shader ${name}: ${log}\n${nr ? text.split('\n').slice(nr - 2, nr + 1).join('\n') : ''}`);
      }
      return s;
    };
    const p = this.p = gl.createProgram();
    gl.attachShader(p, teil(gl.VERTEX_SHADER, KOPF + vs)); gl.attachShader(p, teil(gl.FRAGMENT_SHADER, KOPF + fs));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(`Programm ${name}: ${gl.getProgramInfoLog(p)}`);
    this.u = {}; let einheit = 0;
    for (let k = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); k < n; k++) {
      const i = gl.getActiveUniform(p, k), nm = i.name.replace('[0]', '');
      this.u[nm] = { ort: gl.getUniformLocation(p, i.name), art: i.type, feld: i.size > 1 };
      if (i.type === gl.SAMPLER_2D || i.type === gl.SAMPLER_2D_SHADOW) this.u[nm].einheit = einheit++;
    }
  }
  an(...saetze) {
    const gl = this.gl; gl.useProgram(this.p);
    for (const satz of saetze) for (const n in satz) {
      const u = this.u[n], w = satz[n]; if (!u || w === undefined || w === null) continue;
      switch (u.art) {
        case gl.FLOAT: u.feld ? gl.uniform1fv(u.ort, w) : gl.uniform1f(u.ort, w); break;
        case gl.FLOAT_VEC2: gl.uniform2fv(u.ort, w); break;
        case gl.FLOAT_VEC3: gl.uniform3fv(u.ort, w); break;
        case gl.FLOAT_VEC4: gl.uniform4fv(u.ort, w); break;
        case gl.FLOAT_MAT4: gl.uniformMatrix4fv(u.ort, false, w); break;
        case gl.INT: gl.uniform1i(u.ort, w); break;
        default: gl.activeTexture(gl.TEXTURE0 + u.einheit); gl.bindTexture(gl.TEXTURE_2D, w); gl.uniform1i(u.ort, u.einheit);
      }
    }
    return this;
  }
}

// Eckpunkte + Dreiecke + optional ein Satz Exemplare. felder: [[platz, anzahl], ...]
export class Form {
  constructor(gl, daten, felder, index, exemplarFelder) {
    this.gl = gl; this.vao = gl.createVertexArray(); gl.bindVertexArray(this.vao);
    const lege = (puffer, liste, teiler) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, puffer);
      const schritt = liste.reduce((s, f) => s + f[1], 0) * 4; let ab = 0;
      for (const [platz, n] of liste) {
        gl.enableVertexAttribArray(platz); gl.vertexAttribPointer(platz, n, gl.FLOAT, false, schritt, ab);
        gl.vertexAttribDivisor(platz, teiler); ab += n * 4;
      }
      return schritt / 4;
    };
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, daten instanceof Float32Array ? daten : new Float32Array(daten), gl.STATIC_DRAW);
    this.breite = lege(b, felder, 0); this.ecken = daten.length / this.breite; this.puffer = b;
    if (index) {
      const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(index), gl.STATIC_DRAW); this.index = index.length;
    }
    if (exemplarFelder) { this.ex = gl.createBuffer(); this.exBreite = lege(this.ex, exemplarFelder, 1); }
    gl.bindVertexArray(null);
  }
  exemplare(daten, n) {
    const gl = this.gl; this.anzahl = n;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.ex); gl.bufferData(gl.ARRAY_BUFFER, daten, gl.DYNAMIC_DRAW);
  }
  neu(daten, n) { const gl = this.gl; this.ecken = n; gl.bindBuffer(gl.ARRAY_BUFFER, this.puffer); gl.bufferData(gl.ARRAY_BUFFER, daten, gl.DYNAMIC_DRAW); }
  zeichne(art, ab = 0, n) {
    const gl = this.gl; art = art ?? gl.TRIANGLES; gl.bindVertexArray(this.vao);
    if (this.ex) { if (this.anzahl) gl.drawElementsInstanced(art, this.index, gl.UNSIGNED_INT, 0, this.anzahl); }
    else if (this.index) gl.drawElements(art, n ?? this.index, gl.UNSIGNED_INT, ab * 4);
    else gl.drawArrays(art, ab, n ?? this.ecken);
  }
}
export const NETZ_FELDER = [[0, 3], [1, 3], [2, 4], [3, 2]];

const KOPF = `#version 300 es
precision highp float; precision highp int; precision highp sampler2DShadow;
`;

/* Gemeinsames Licht: Himmel, Nebel, Sonne, Kantenlicht, Schmetterling */
export const LICHT = `
uniform vec3 uAuge, uSonne, uSonnenfarbe, uOben, uMitte, uWarm, uUnten, uNebel, uFalter, uFalterfarbe;
uniform float uZeit, uNebelD, uKante, uSterne, uWolken, uScheibe;
float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float hash3(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float rausch(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
float rausch3(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(mix(hash3(i),hash3(i+vec3(1,0,0)),f.x),mix(hash3(i+vec3(0,1,0)),hash3(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(hash3(i+vec3(0,0,1)),hash3(i+vec3(1,0,1)),f.x),mix(hash3(i+vec3(0,1,1)),hash3(i+vec3(1,1,1)),f.x),f.y),f.z); }
float wolke(vec2 p){ float s=0.,a=.5; for(int k=0;k<4;k++){ s+=a*rausch(p); p=p*2.03+vec2(7.1,3.7); a*=.5; } return s; }
vec3 himmel(vec3 d, bool fein){
  float h=abs(d.y);
  vec3 c=mix(uUnten,uWarm,smoothstep(0.,.1,h)); c=mix(c,uMitte,smoothstep(.06,.3,h)); c=mix(c,uOben,smoothstep(.22,.8,h));
  float s=max(dot(d,uSonne),0.);
  c+=uSonnenfarbe*(pow(s,5.)*.07+pow(s,36.)*.16);
  if(fein){
    if(uWolken>0.){
      vec2 p=d.xz/(h+.16); float n=wolke(p*vec2(.55,1.5)+vec2(uZeit*.008,0.));
      float w=smoothstep(.46,.78,n)*smoothstep(.015,.14,h)*uWolken;
      vec3 wf=mix(uMitte*.55,uWarm*1.15+uSonnenfarbe*pow(s,4.)*.35,smoothstep(.5,.85,n+s*.18));
      c=mix(c,wf,w*.75);
    }
    c+=uSonnenfarbe*smoothstep(.99935,.99965,s)*uScheibe;
    if(uSterne>0.){
      vec3 q=d*150.; vec3 z=floor(q); float r=hash3(z);
      float f=smoothstep(.42,.0,length(fract(q)-.5))*step(.988,r);
      c+=vec3(.75,.85,1.)*f*uSterne*(.6+.5*sin(uZeit*(1.+r*3.)+r*90.))*smoothstep(.02,.25,h)*1.6;
    }
  }
  return c;
}
vec3 dunst(vec3 c, vec3 P){
  vec3 r=P-uAuge; float d=length(r); r/=d;
  float f=1.-exp(-d*uNebelD);
  return mix(c,uNebel+uSonnenfarbe*pow(max(dot(r,uSonne),0.),6.)*.10,f);
}
vec3 beleuchte(vec3 albedo, vec3 N, vec3 P, float sicht){
  vec3 W=normalize(uAuge-P);
  if(dot(N,W)<0.) N=-N;
  vec3 c=albedo*mix(uUnten*.16+uWarm*.05,uMitte*.30+uOben*.45,.5+.5*N.y);
  c+=albedo*uSonnenfarbe*max(dot(N,uSonne),0.)*sicht*.55;
  float k=pow(1.-max(dot(N,W),0.),3.2);
  c+=(uSonnenfarbe*(.10+.90*pow(max(dot(-W,uSonne),0.),3.))*mix(.35,1.,sicht)*.55+uMitte*.10)*k*uKante;
  vec3 L=uFalter-P; float d2=dot(L,L); L*=inversesqrt(d2+1e-4);
  c+=(albedo+.02+k*.12)*uFalterfarbe*(max(dot(N,L),0.)*.8+.2)/(.25+d2);
  return c;
}
`;

const VOLLBILD = `out vec2 vUv; void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); vUv=p; gl_Position=vec4(p*2.-1.,1.,1.); }`;

export class Buehne {
  constructor(leinwand) {
    const gl = this.gl = leinwand.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' });
    if (!gl) throw new Error('KEIN_WEBGL');
    this.leinwand = leinwand;
    this.hdr = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));
    gl.getExtension('OES_texture_float_linear');
    this.leer = gl.createVertexArray();
    this.guete = 1; this.zeiten = []; this.ziele = null;
    this.blende = { farbe: [0, 0, 0], menge: 1 };
    this.leuchten = 0.9; this.saum = 1;
    this.pHimmel = new Programm(gl, 'himmel', `out vec3 vR; uniform vec3 uVorn,uRechts,uHoch; uniform vec2 uTan;
      void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.; vR=uVorn+uRechts*p.x*uTan.x+uHoch*p.y*uTan.y; gl_Position=vec4(p,1.,1.); }`,
      LICHT + `in vec3 vR; out vec4 o; void main(){ o=vec4(himmel(normalize(vR),true),1.); }`);
    this.pHell = new Programm(gl, 'hell', VOLLBILD, `in vec2 vUv; out vec4 o; uniform sampler2D uBild; uniform vec2 uPx;
      void main(){ vec3 c=vec3(0.); for(int x=0;x<2;x++)for(int y=0;y<2;y++) c+=min(texture(uBild,vUv+(vec2(x,y)-.5)*uPx).rgb,vec3(12.))*.25;
      float h=max(c.r,max(c.g,c.b)); o=vec4(c*smoothstep(.55,1.5,h),1.); }`);
    this.pKlein = new Programm(gl, 'klein', VOLLBILD, `in vec2 vUv; out vec4 o; uniform sampler2D uBild; uniform vec2 uPx;
      void main(){ vec3 c=texture(uBild,vUv).rgb*4.; for(int x=-1;x<2;x+=2)for(int y=-1;y<2;y+=2) c+=texture(uBild,vUv+vec2(x,y)*uPx).rgb; o=vec4(c/8.,1.); }`);
    this.pGross = new Programm(gl, 'gross', VOLLBILD, `in vec2 vUv; out vec4 o; uniform sampler2D uBild; uniform vec2 uPx;
      void main(){ vec3 c=vec3(0.); for(int x=-1;x<2;x+=2)for(int y=-1;y<2;y+=2) c+=texture(uBild,vUv+vec2(x,y)*uPx*.5).rgb*2.;
      c+=texture(uBild,vUv+vec2(uPx.x,0)).rgb+texture(uBild,vUv-vec2(uPx.x,0)).rgb+texture(uBild,vUv+vec2(0,uPx.y)).rgb+texture(uBild,vUv-vec2(0,uPx.y)).rgb; o=vec4(c/12.,1.); }`);
    this.pEnde = new Programm(gl, 'ende', VOLLBILD, `in vec2 vUv; out vec4 o; uniform sampler2D uBild,uGlanz; uniform vec3 uBlende; uniform float uMenge,uLeuchten,uSaum,uZeit; uniform vec2 uPx;
      void main(){
        vec2 r=vUv-.5; float rand=dot(r,r); vec2 v=r*rand*uSaum*.012;
        vec3 c=vec3(texture(uBild,vUv+v).r,texture(uBild,vUv).g,texture(uBild,vUv-v).b);
        c+=texture(uGlanz,vUv).rgb*uLeuchten;
        c*=1.-smoothstep(.12,.62,rand)*.62;
        c=mix(c,uBlende,uMenge);
        c=mix(vec3(dot(c,vec3(.25,.6,.15))),c,1.16);      // etwas satter
        c=max(c*1.06-.004,0.); c=c*(1.+c/9.)/(1.+c*.72);   // Lichter weich abfangen
        c=min(pow(c,vec3(1./2.2)),1.); c=mix(c,c*c*(3.-2.*c),.42);  // Kontrast
        float k=fract(sin(dot(floor(vUv/uPx/1.5)+fract(uZeit*7.3)*91.,vec2(12.9898,78.233)))*43758.5453);
        o=vec4(c+(k-.5)*.022,1.);
      }`);
    this.groesse();
  }
  textur(b, h, innen, fmt, art, filter) {
    const gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, innen, b, h, 0, fmt, art, null);
    for (const [k, w] of [[gl.TEXTURE_MIN_FILTER, filter], [gl.TEXTURE_MAG_FILTER, filter], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, w);
    return t;
  }
  ziel(b, h, proben = 0, tiefe = false) {
    const gl = this.gl, z = { b, h };
    const [innen, art] = this.hdr ? [gl.RGBA16F, gl.HALF_FLOAT] : [gl.RGBA8, gl.UNSIGNED_BYTE];
    z.bild = this.textur(b, h, innen, gl.RGBA, art, gl.LINEAR);
    z.fbo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, z.fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, z.bild, 0);
    if (proben) {
      const max = gl.getInternalformatParameter(gl.RENDERBUFFER, innen, gl.SAMPLES); proben = Math.min(proben, max && max.length ? max[0] : 0);
    }
    if (proben) {
      z.farbe = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, z.farbe); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, proben, innen, b, h);
      z.malen = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, z.malen);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, z.farbe);
    } else z.malen = z.fbo;
    if (tiefe) {
      z.tiefe = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, z.tiefe);
      proben ? gl.renderbufferStorageMultisample(gl.RENDERBUFFER, proben, gl.DEPTH_COMPONENT24, b, h) : gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, b, h);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, z.tiefe);
    }
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE && !gl.isContextLost()) {
      if (this.hdr) { this.hdr = false; this.weg(z); return this.ziel(b, h, proben, tiefe); }
      throw new Error('Zielbild unvollstaendig');
    }
    return z;
  }
  weg(z) {
    const gl = this.gl; if (!z) return;
    gl.deleteTexture(z.bild); gl.deleteFramebuffer(z.fbo); if (z.malen !== z.fbo) gl.deleteFramebuffer(z.malen);
    if (z.farbe) gl.deleteRenderbuffer(z.farbe); if (z.tiefe) gl.deleteRenderbuffer(z.tiefe);
  }
  groesse() {
    const w = Math.max(1, this.leinwand.clientWidth || innerWidth), h = Math.max(1, this.leinwand.clientHeight || innerHeight);
    let d = Math.min(devicePixelRatio || 1, 2); d *= Math.min(1, Math.sqrt(2.0e6 / (w * h * d * d))) * this.guete;
    const b = Math.max(2, Math.round(w * d)), k = Math.max(2, Math.round(h * d));
    this.w = w; this.h = h; this.asp = w / h;
    if (this.ziele && this.ziele.b === b && this.ziele.h === k) return;
    if (this.ziele) { this.weg(this.ziele.szene); this.weg(this.ziele.spiegel); this.ziele.stufen.forEach(z => this.weg(z)); }
    this.leinwand.width = b; this.leinwand.height = k;
    const stufen = []; let sb = b >> 1, sh = k >> 1;
    for (let i = 0; i < 6 && Math.min(sb, sh) > 6; i++) { stufen.push(this.ziel(sb, sh)); sb >>= 1; sh >>= 1; }
    this.ziele = { b, h: k, szene: this.ziel(b, k, 4, true), spiegel: this.ziel(b >> 1, k >> 1, 0, true), stufen };
    this.punkt = k / 2; // Umrechnung Meter -> Bildpunkte bei Abstand 1 und Oeffnung 90 Grad
  }
  // Wird das Bild zu langsam, sinkt die Aufloesung stufenweise
  messe(ms) {
    if (ms > 120) return;
    this.zeiten.push(ms); if (this.zeiten.length < 70) return;
    const m = this.zeiten.sort((a, b) => a - b)[35]; this.zeiten = [];
    if (this.fest) return;
    // Haben die letzten Senkungen nichts gebracht, liegt es nicht an der Aufloesung: zurueck und so lassen
    // (erst nach drei Schritten urteilen, denn bei 60 Hz springt die Bildzeit nur zwischen 17 und 33 ms)
    const v = this.vorher; if (v && m < v.m * 0.85) this.vorher = null;
    else if (v && ++v.n >= 3) { this.guete = v.g; this.fest = true; this.groesse(); return; }
    if (m > 23 && this.guete > 0.5) { this.vorher ??= { m, g: this.guete, n: 0 }; this.guete *= 0.84; this.groesse(); }
  }
  himmel(kam, licht, spiegel) {
    const gl = this.gl, f = v => spiegel ? [v[0], -v[1], v[2]] : v;
    gl.depthMask(false); gl.disable(gl.DEPTH_TEST);
    this.pHimmel.an(licht, { uVorn: f(kam.vorn), uRechts: f(kam.rechts), uHoch: f(kam.oben), uTan: [kam.tan * kam.asp, kam.tan] });
    gl.bindVertexArray(this.leer); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.enable(gl.DEPTH_TEST); gl.depthMask(true);
  }
  voll(p, satz, ziel, b, h) {
    const gl = this.gl; gl.bindFramebuffer(gl.FRAMEBUFFER, ziel); gl.viewport(0, 0, b, h);
    p.an(satz); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  male(szene, zeit) {
    const gl = this.gl, Z = this.ziele, k = szene.kamera.rechne(this.asp);
    if (gl.isContextLost()) return;
    gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.BLEND);
    szene.vorher?.(this);
    const lauf = (z, spiegel) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, z.malen); gl.viewport(0, 0, z.b, z.h);
      gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      szene.zeichne(this, { vp: spiegel ? k.vpSpiegel : k.vp, spiegel, punkt: z.h / 2 / k.tan });
      gl.disable(gl.BLEND); gl.depthMask(true);
    };
    if (szene.mitSpiegel) lauf(Z.spiegel, true);
    lauf(Z.szene, false);
    if (Z.szene.malen !== Z.szene.fbo) {
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, Z.szene.malen); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, Z.szene.fbo);
      gl.blitFramebuffer(0, 0, Z.b, Z.h, 0, 0, Z.b, Z.h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    }
    gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(this.leer);
    const S = Z.stufen;
    this.voll(this.pHell, { uBild: Z.szene.bild, uPx: [1 / Z.b, 1 / Z.h] }, S[0].fbo, S[0].b, S[0].h);
    for (let i = 1; i < S.length; i++) this.voll(this.pKlein, { uBild: S[i - 1].bild, uPx: [1 / S[i - 1].b, 1 / S[i - 1].h] }, S[i].fbo, S[i].b, S[i].h);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    for (let i = S.length - 1; i > 0; i--) this.voll(this.pGross, { uBild: S[i].bild, uPx: [1 / S[i].b, 1 / S[i].h] }, S[i - 1].fbo, S[i - 1].b, S[i - 1].h);
    gl.disable(gl.BLEND);
    this.voll(this.pEnde, { uBild: Z.szene.bild, uGlanz: S[0].bild, uBlende: this.blende.farbe, uMenge: this.blende.menge, uLeuchten: this.leuchten * 0.32, uSaum: this.saum, uZeit: zeit % 10, uPx: [1 / Z.b, 1 / Z.h] }, null, Z.b, Z.h);
  }
}

/* ───────────── Schattenkarte ───────────── */
export class Schatten {
  constructor(gl, n) {
    this.gl = gl; this.n = n;
    const t = this.bild = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, n, n, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
    for (const [k, w] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, k, w);
    this.fbo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0);
    gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);
  }
  beginne(sonne, mitte, weite) {
    const gl = this.gl;
    this.vp = M.mal(M.ortho(weite, weite, 1, 160), M.blick(V.plus(mitte, V.mal(sonne, 70)), mitte));
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo); gl.viewport(0, 0, this.n, this.n);
    gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(2.5, 4);
  }
  fertig() { this.gl.disable(this.gl.POLYGON_OFFSET_FILL); }
}
export const SCHATTEN = `
uniform sampler2DShadow uSchatten; uniform mat4 uSchattenVP;
float sichtbar(vec3 P){
  vec4 q=uSchattenVP*vec4(P,1.); vec3 s=q.xyz*.5+.5;
  if(any(lessThan(s,vec3(0.)))||any(greaterThan(s,vec3(1.)))) return 1.;
  float t=0.; vec2 e=1./vec2(textureSize(uSchatten,0));
  for(int x=0;x<2;x++)for(int y=0;y<2;y++) t+=texture(uSchatten,vec3(s.xy+(vec2(x,y)-.5)*e*1.4,s.z));
  float r=max(abs(q.x),abs(q.y)); return mix(t*.25,1.,smoothstep(.85,1.,r));
}
`;

/* ───────────── Funken: kleine Lichtpunkte mit eigener Bewegung ───────────── */
export class Funken {
  constructor(gl, n = 2600) {
    this.n = n; this.gl = gl; this.p = new Float32Array(n * 3); this.v = new Float32Array(n * 3); this.f = new Float32Array(n * 3);
    this.l = new Float32Array(n); this.L = new Float32Array(n).fill(1); this.g = new Float32Array(n); this.s = new Float32Array(n); this.k = 0;
    this.aus = new Float32Array(n * 8); this.boden = null;
    this.form = new Form(gl, this.aus, [[0, 4], [1, 4]]);
    this.prog = new Programm(gl, 'funken', `layout(location=0) in vec4 aP; layout(location=1) in vec4 aF; uniform mat4 uVP; uniform float uPunkt; out vec4 vF;
      void main(){ gl_Position=uVP*vec4(aP.xyz,1.); gl_PointSize=clamp(aP.w*uPunkt/max(gl_Position.w,.05),1.,64.); vF=aF; vF.a*=smoothstep(.35,1.3,gl_Position.w); if(gl_Position.w<.1) gl_Position=vec4(2.,2.,2.,1.); }`,
      `in vec4 vF; out vec4 o; void main(){ float d=length(gl_PointCoord-.5)*2.; float a=exp(-d*d*5.)*(1.-smoothstep(.8,1.,d)); o=vec4(vF.rgb*vF.a*a,1.); }`);
  }
  // Ein Funke: Ort, Geschwindigkeit, Farbe, Dauer, Groesse, Schwerkraft
  neu(p, v, f, dauer, gross = 0.03, schwer = 0) {
    const i = this.k; this.k = (this.k + 1) % this.n;
    this.p.set(p, i * 3); this.v.set(v, i * 3); this.f.set(f, i * 3); this.l[i] = this.L[i] = dauer; this.g[i] = gross; this.s[i] = schwer;
  }
  update(dt) {
    let m = 0; const { p, v, aus } = this, br = Math.exp(-0.9 * dt);
    for (let i = 0; i < this.n; i++) {
      if (this.l[i] <= 0) continue;
      this.l[i] -= dt; if (this.l[i] <= 0) continue;
      const j = i * 3; v[j + 1] -= this.s[i] * dt;
      for (let k = 0; k < 3; k++) { v[j + k] *= br; p[j + k] += v[j + k] * dt; }
      if (this.boden !== null && p[j + 1] < this.boden) { this.l[i] = 0; continue; }
      const u = this.l[i] / this.L[i], a = Math.min(1, u * 2.2) * Math.min(1, (1 - u) * 12 + 0.15);
      aus.set([p[j], p[j + 1], p[j + 2], this.g[i], this.f[j], this.f[j + 1], this.f[j + 2], a], m * 8); m++;
    }
    this.m = m; this.form.neu(aus.subarray(0, m * 8), m);
  }
  zeichne(b) {
    if (!this.m) return; const gl = this.gl;
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false);
    this.prog.an({ uVP: b.vp, uPunkt: b.punkt }); this.form.zeichne(gl.POINTS);
    gl.disable(gl.BLEND); gl.depthMask(true);
  }
}
