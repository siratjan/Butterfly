// Raum 3: Flohmarkt am Fluss, gleich an der Bruecke. Zwischen vielen alten Dingen liegt ein Feuerzeug.
import { ruettle, TAU, klemm, misch, weich, naeher, V, farbe, Kamera, Programm, Form, NETZ_FELDER, LICHT, SCHATTEN, Funken } from './kern.js';
import { Falter, Fuehrer, CYAN } from './falter.js';
import { mischLicht } from './see.js';
import { DINGE, FEUERZEUG, feuerzeug } from './dinge.js';
import { bauUfer, bauLaub, WASSER, KAI, DRUEBEN, TISCHE, HOEHE, STUFE } from './ufer.js';

const TAG = { uOben: farbe('#3f7cc0'), uMitte: farbe('#9cc3dc'), uWarm: farbe('#f0d2ae'), uUnten: farbe('#ffe6bf'), uNebel: farbe('#d9cdb8'), uSonnenfarbe: farbe('#ffdca6', 2.7), uSonne: V.norm([-0.5, 0.80, -1]), uNebelD: 0.0058, uSterne: 0, uWolken: 0.9, uScheibe: 5, uKante: 0.55 };
const ABEND = { uOben: farbe('#1b1b4c'), uMitte: farbe('#7a4a92'), uWarm: farbe('#e2728a'), uUnten: farbe('#ffa766'), uNebel: farbe('#8f5572'), uSonnenfarbe: farbe('#ff9f62', 2.2), uSonne: V.norm([-0.30, 0.13, -1]), uNebelD: 0.0075, uSterne: 0.5, uWolken: 1, uScheibe: 7, uKante: 1.2 };

/* ───────────── Drehungen als Quaternion ───────────── */
const qum = (a, w) => { const s = Math.sin(w / 2); return [a[0] * s, a[1] * s, a[2] * s, Math.cos(w / 2)]; }, X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1];
const qmal = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
const qmisch = (a, b, t) => { const s = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -1 : 1, q = a.map((x, i) => misch(x, b[i] * s, t)), l = Math.hypot(...q); return q.map(x => x / l); };
const achsen = q => { const [x, y, z, w] = q; return [[1 - 2 * (y * y + z * z), 2 * (x * y + z * w), 2 * (x * z - y * w)], [2 * (x * y - z * w), 1 - 2 * (x * x + z * z), 2 * (y * z + x * w)], [2 * (x * z + y * w), 2 * (y * z - x * w), 1 - 2 * (x * x + y * y)]]; };
const matrix = (p, q, s, m) => { const [a, b, c] = achsen(q), o = V.minus(p, V.mal(V.plus(V.plus(V.mal(a, m[0]), V.mal(b, m[1])), V.mal(c, m[2])), s)); return new Float32Array([a[0] * s, a[1] * s, a[2] * s, 0, b[0] * s, b[1] * s, b[2] * s, 0, c[0] * s, c[1] * s, c[2] * s, 0, o[0], o[1], o[2], 1]); };

/* ───────────── Was wo liegt: [Tisch, Ding, x, z, Drehung, Einstellungen] ───────────── */
const F = farbe, STUFENRAND = -1.18;
const PLATZ = [
  [0, 'grammophon', -0.76, -1.17, 0.35], [0, 'vase', -0.31, -1.29, 0.2], [0, 'rahmen', 0.00, -1.33, 0, { kipp: 0.13 }], [0, 'kerzenstaender', 0.26, -1.25, 0], [0, 'kerzenstaender', 0.37, -1.33, 0], [0, 'buecher', 0.62, -1.29, 0.1, { saat: 1, zahl: 5 }], [0, 'wecker', 0.89, -1.27, -0.2],
  [0, 'teekanne', -0.37, -1.00, -0.5], [0, 'matroschka', -0.10, -0.99, 0.15], [0, 'matroschka', 0.000, -0.955, 0.05, { s: 0.74, f: F('#1f5a78'), g: F('#d9552f') }], [0, 'matroschka', 0.070, -0.925, -0.1, { s: 0.52, f: F('#3c6b3a'), g: F('#e7c25a') }], [0, 'schatulle', 0.32, -0.95, -0.22], [0, 'buecher', 0.64, -0.99, -0.3, { saat: 4, zahl: 2 }], [0, 'oellampe', 0.90, -0.98, 0.4],
  [0, 'muenzen', -0.86, -0.75, 0, { saat: 7 }], [0, 'taschenuhr', -0.60, -0.70, 0.2, { liegt: 1 }], [0, 'schluessel', -0.36, -0.70, 0.9, { liegt: 1 }], [0, 'etui', -0.10, -0.71, -0.12, { liegt: 1 }], [0, 'flakon', 0.14, -0.71, 0.1], [0, 'kompass', 0.50, -0.70, 0.15, { liegt: 1 }], [0, 'schach', 0.68, -0.72, 0], [0, 'auto', 0.88, -0.70, -0.4],
  [1, 'schreibmaschine', -0.70, -1.12, 0.12], [1, 'globus', -0.24, -1.29, 0.5], [1, 'buecher', 0.09, -1.29, -0.1, { saat: 2, zahl: 5 }], [1, 'sanduhr', 0.34, -1.27, 0], [1, 'radio', 0.75, -1.28, -0.12],
  [1, 'kamera', -0.29, -0.96, 0.28], [1, 'telefon', 0.03, -0.96, -0.15], [1, 'fernglas', 0.36, -0.95, 0.5], [1, 'vase', 0.58, -0.99, 0, { s: 0.68, f: F('#b2342e'), g: F('#f2dcae') }], [1, 'muehle', 0.84, -0.96, -0.3],
  [1, 'billig', -0.86, -0.70, 0.5, { liegt: 1 }], [1, 'kompass', -0.62, -0.71, -0.2, { liegt: 1 }], [1, 'taschenuhr', -0.36, -0.70, -0.3, { liegt: 1 }], [1, 'muenzen', -0.10, -0.74, 0, { saat: 9 }], [1, 'schluessel', 0.13, -0.69, -0.5, { liegt: 1 }], [1, 'etui', 0.40, -0.70, 0.2, { liegt: 1 }], [1, 'schach', 0.62, -0.72, 0, { f: F('#efe0c0') }], [1, 'flakon', 0.86, -0.71, -0.3],
  [2, 'oellampe', -0.88, -1.28, 0], [2, 'telefon', -0.56, -1.28, 0.2, { f: F('#9c1f22') }], [2, 'teddy', -0.20, -1.27, 0.15], [2, 'vase', 0.08, -1.30, 0, { f: F('#2c6a55'), g: F('#f1ead8') }], [2, 'rahmen', 0.38, -1.33, 0, { kipp: 0.13, f: F('#5a6a78') }], [2, 'buecher', 0.68, -1.28, 0.2, { saat: 3, zahl: 6 }], [2, 'wecker', 0.92, -1.27, -0.15, { f: F('#b83a2c') }],
  [2, 'auto', -0.84, -0.98, 0.35, { f: F('#2a5fa0') }], [2, 'muehle', -0.54, -0.96, 0.2], [2, 'schatulle', -0.20, -0.96, 0.15], [2, 'kamera', 0.15, -0.97, -0.2], [2, 'teekanne', 0.47, -0.98, 0.4, { f: F('#efe3cf') }], [2, 'sanduhr', 0.74, -0.97, 0.3], [2, 'matroschka', 0.93, -0.98, -0.2],
  [2, 'schach', -0.90, -0.72, 0], [2, 'schach', -0.82, -0.75, 0, { f: F('#efe0c0') }], [2, 'billig', -0.62, -0.70, -0.35, { liegt: 1, f: F('#d8482c') }], [2, 'schluessel', -0.42, -0.70, 0.4, { liegt: 1 }], [2, 'fernglas', -0.13, -0.73, -0.25], [2, 'taschenuhr', 0.16, -0.70, 0.15, { liegt: 1 }], [2, 'muenzen', 0.42, -0.75, 0, { saat: 12 }], [2, 'kompass', 0.66, -0.70, -0.3, { liegt: 1 }], [2, 'etui', 0.89, -0.71, 0.15, { liegt: 1 }],
];
// Hier kann das Feuerzeug liegen, jedes Mal woanders. Nie am Tisch, an dem sie ankommt.
const VERSTECKE = [[0, 0.055, -1.10, 0.5, 1], [0, -0.53, -0.93, -0.7, 1], [0, 0.34, -0.72, 0.35, 1], [1, -0.13, -1.06, 0.6, 1], [1, 0.20, -1.09, -0.5, 1], [1, 0.60, -0.86, 0.8, 1]];

/* ───────────── Weg von der Bruecke zum ersten Tisch: Auge, Blickrichtung, Neigung ───────────── */
const WEG = [[9.0, 2.5, -18.5, -2.60, -0.10], [8.8, 2.4, -13.5, -2.42, -0.10], [8.3, 2.1, -7.2, -2.16, -0.08], [6.3, 1.85, -2.2, -1.80, -0.10], [4.0, 1.70, 0.35, -1.10, -0.26], [2.35, 1.58, 0, 0, -0.50]];
const kurve = (P, u) => { const w = klemm(u) * (P.length - 1), i = Math.min(P.length - 2, Math.floor(w)), t = w - i, p = k => P[klemm(k, 0, P.length - 1)]; return P[0].map((_, c) => 0.5 * (2 * p(i)[c] + (p(i + 1)[c] - p(i - 1)[c]) * t + (2 * p(i - 1)[c] - 5 * p(i)[c] + 4 * p(i + 1)[c] - p(i + 2)[c]) * t * t + (3 * p(i)[c] - p(i - 1)[c] - 3 * p(i + 1)[c] + p(i + 2)[c]) * t ** 3)); };
const acht = u => { const s = Math.sin(u), c = Math.cos(u), d = 1 + s * s; return [c / d, s * c / d, 0.3 * s]; };

// So heissen die Dinge im Protokoll, wenn der Name allein nicht reicht
const NAMEN = { buecher: 'Bücher', kerzenstaender: 'Kerzenständer', oellampe: 'Öllampe', muenzen: 'Münzen', muehle: 'Kaffeemühle', flakon: 'Parfümflakon', auto: 'Blechauto', schach: 'Schachfigur', etui: 'Silbernes Etui', rahmen: 'Bilderrahmen', schluessel: 'Schlüssel', radio: 'Röhrenradio', billig: 'Einwegfeuerzeug' };
export class Markt {
  constructor(buehne, ton, melde, texte, bahnhof) {
    const gl = this.gl = buehne.gl; this.buehne = buehne; this.ton = ton; this.melde = melde; this.texte = texte;
    this.kamera = new Kamera(); this.kamera.spiegelY = WASSER; this.kamera.nah = 0.05; this.zeiger = { x: 0, y: 0, da: false, unten: false }; this.t = 0; this.zeit = 0; this.phase = 'ankunft'; this.mitSpiegel = true; this.licht = { ...TAG };
    this.schatten = bahnhof.schatten; this.pM = bahnhof.pM; this.formen = bahnhof.formen; this.puffer = bahnhof.puffer.map(() => new Float32Array(12 * 12));
    this.welt = bauUfer(gl); this.laub = bauLaub(gl); this.flaeche = new Form(gl, [-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1], [[0, 2]]);
    this.schar = new Falter(gl, 130); this.f = new Fuehrer(); this.funken = new Funken(gl, 2200); this.programme(gl); this.lege(gl); this.volk();
  }

  /* ── Zeichenprogramme ── */
  programme(gl) {
    const VS = `layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNor; layout(location=2) in vec4 aFarbe; layout(location=3) in vec2 aU; uniform mat4 uVP,uM; uniform float uDeckel; uniform vec2 uGelenk; out vec3 vP,vN,vL; out vec4 vF; out vec2 vU;
      void main(){ vec3 p=aPos,n=aNor; if(uDeckel!=0.&&aU.x>.5){ float c=cos(uDeckel),s=sin(uDeckel); vec2 q=p.xy-uGelenk; p.xy=uGelenk+vec2(c*q.x-s*q.y,s*q.x+c*q.y); n.xy=vec2(c*n.x-s*n.y,s*n.x+c*n.y); }
        vL=aPos; vU=aU; vF=aFarbe; vP=(uM*vec4(p,1.)).xyz; vN=mat3(uM)*n; gl_Position=uVP*vec4(vP,1.); }`;
    this.pStoff = new Programm(gl, 'stoff', VS, LICHT + SCHATTEN + `in vec3 vP,vN,vL; in vec4 vF; in vec2 vU; out vec4 o; uniform float uVersatz,uFrei,uUnter; uniform vec4 uDinge[18]; uniform vec3 uKR,uKO,uKV; uniform float uGlut,uAbend,uFuell;
      // Was sich in Metall und Lack spiegelt: Himmel, dunkle Haeuserkante, warmes Pflaster
      vec3 umg(vec3 R){ float y=R.y, k=rausch(vec2(atan(R.x,-R.z)*4.,1.7))*.10+rausch(vec2(atan(R.x,-R.z)*13.,5.))*.04; vec3 h=himmel(normalize(vec3(R.x,abs(R.y)+.03,R.z)),false)*1.05; vec3 b=(uUnten*.16+uWarm*.07)*vec3(.95,.72,.52)*(.55+.9*rausch(R.xz/(abs(y)+.12)*2.2)); return mix(b,h,smoothstep(k-.03,k+.05,y))*(1.-.62*exp(-pow((y-.03)*9.,2.))); }
      // Studiolicht fuer das, was sie in der Hand haelt: weiche Lichtflaechen links oben und rechts, dunkle Raender
      vec3 studio(vec3 R){ vec3 r=vec3(dot(R,uKR),dot(R,uKO),-dot(R,uKV)); float v=smoothstep(-.75,.55,r.z); vec3 c=mix(vec3(.22,.15,.10),vec3(1.05,1.0,.95),smoothstep(-.65,.55,r.y))*(.16+.84*v); vec2 q=vec2(r.x+.40+r.y*.18,r.y-.34);
        c+=vec3(2.2,2.0,1.75)*smoothstep(.34,.16,abs(q.x))*smoothstep(.62,.30,abs(q.y))*v; c+=vec3(1.25,.95,.70)*smoothstep(.16,.05,abs(r.x-.72))*smoothstep(.95,.5,abs(r.y)); c+=vec3(.35,.45,.65)*smoothstep(.10,.02,abs(r.x+.93)); return c; }
      vec3 spiegelung(vec3 R){ return uFrei>.5?studio(R):umg(R); }
      void main(){
        if(vP.y<uUnter) discard; int m=int(vF.a+.5); vec3 N=normalize(vN),W=normalize(uAuge-vP); vec3 G=N; if(dot(N,W)<0.) N=-N; vec3 a=vF.rgb;
        float s=uFrei>.5?1.:sichtbar(vP+N*uVersatz); vec3 R=reflect(-W,N); float nw=max(dot(N,W),0.), so=max(dot(R,uSonne),0.); vec3 c; vec3 Lf=normalize(uFalter-vP); float fl=pow(max(dot(R,Lf),0.),40.)/(.02+dot(uFalter-vP,uFalter-vP));
        if(m==1){ float k=rausch3(vL*160.); vec3 A=mix(a,vec3(1.),pow(1.-nw,5.)*.7); c=A*(uFrei>.5?studio(normalize(R+(k-.5)*.012))*1.15:umg(normalize(R+(k-.5)*.05))*(1.25+.1*k))+A*uSonnenfarbe*(pow(so,260.)*7.+pow(so,28.)*.65)*s+a*.05*uMitte+A*uFalterfarbe*fl*.05; }
        else if(m==2){ c=beleuchte(a,N,vP,s); float f=.05+.90*pow(1.-nw,5.); c+=spiegelung(R)*f+uSonnenfarbe*(pow(so,420.)*5.+pow(so,50.)*.10)*s+uFalterfarbe*fl*.03; }
        else if(m==3){ float g=rausch3(vL*vec3(9.,70.,70.)),h=rausch3(vL*vec3(24.,320.,320.)); a*=.55+.62*smoothstep(.15,.85,g*.7+h*.3); c=beleuchte(a,N,vP,s); c+=spiegelung(R)*(.02+.30*pow(1.-nw,5.))+uSonnenfarbe*pow(so,60.)*.22*s; }
        else if(m==4){ float f=.08+.92*pow(1.-nw,4.); c=mix(spiegelung(normalize(refract(-W,N,.8)))*a*.75,spiegelung(R),f)+uSonnenfarbe*pow(so,420.)*6.*s; }
        else if(m==5){ float w=rausch3(vL*vec3(420.,420.,420.)); a*=.74+.44*w; c=beleuchte(a,N,vP,s)+a*pow(1.-nw,2.)*(uMitte*.35+uSonnenfarbe*.10*s); c+=a*uSonnenfarbe*pow(max(dot(-W,uSonne),0.),2.)*.12; }
        else if(m==6){ c=beleuchte(a*.3,N,vP,s)+a*uGlut; }
        else if(m==7){ a*=.90+.14*rausch3(vL*90.); c=beleuchte(a,N,vP,s); }
        else if(m==8){ // Hausfront: Fenster, Rahmen, Laeden, Fachwerk
          a*=.86+.22*rausch3(vP*vec3(.6,.9,.6)); if(abs(N.y)<.5){ float u=dot(vP.xz,vec2(-G.z,G.x)); vec2 q=vec2(u/1.5+vU.y*3.7,vP.y/2.65),z=floor(q),f=fract(q); bool laden=vP.y<2.65; float h=hash(z+vU.y);
            float fx=fwidth(q.x)+.004, fy=fwidth(q.y)+.004; if(vU.x>.5&&!laden){ float b=max(smoothstep(.05+fx,.05,abs(f.x-.5)>.45?.5-abs(f.x-.5):.5),0.); b=max(b,smoothstep(.055+fy,.055,min(f.y,1.-f.y))); b=max(b,smoothstep(.02+fy,.02,abs(f.y-.27))); float d=abs((h>.5?f.x:1.-f.x)*.24+.03-f.y); b=max(b,smoothstep(.022+fy,.022,d)*step(f.y,.27)); a=mix(a,vec3(.045,.028,.018),b); }
            vec2 e=laden?vec2(.40,.36):vec2(.27,.27), m0=laden?vec2(.5,.40):vec2(.5,.57); vec2 r=abs(f-m0)-e; float ra=smoothstep(fx,0.,r.x-.035)*smoothstep(fy,0.,r.y-.022), glas=smoothstep(fx,0.,r.x)*smoothstep(fy,0.,r.y); float sp=max(smoothstep(.014+fx,.014,abs(f.x-.5)),smoothstep(.011+fy,.011,abs(f.y-m0.y-.08)))*(laden?0.:1.);
            a=mix(a,laden?vec3(.10,.07,.05):vec3(.72,.68,.60),ra*(1.-glas*(1.-sp))); vec3 b=beleuchte(a,N,vP,s); vec3 g=mix(vec3(.02,.025,.035),himmel(normalize(vec3(R.x,abs(R.y)+.35,R.z)),false),.26+.5*pow(1.-nw,3.))+vec3(1.,.62,.28)*step(mix(.86,.52,uAbend),h)*(.35+.75*uAbend); c=mix(b,g,glas*(1.-sp)); } else c=beleuchte(a,N,vP,s); }
        else if(m==9){ float u=abs(N.x)>.5?vP.z:vP.x; vec2 q=abs(N.y)>.6?vP.xz/vec2(.62,.42):vec2(u/.78,vP.y/.36); q.x+=.5*mod(floor(q.y),2.); vec2 f=abs(fract(q)-.5),fw=fwidth(q); float j=max(smoothstep(.5-.022-fw.x,.5,f.x),smoothstep(.5-.040-fw.y,.5,f.y))*exp(-length(fw)*2.); a*=(.72+.42*hash(floor(q)))*(.82+.34*wolke(vP.xy*2.3+vP.z*1.7)); a*=1.-.5*j; a=mix(a,a*vec3(.5,.62,.42),smoothstep(-1.2,-2.2,vP.y)*.8); c=beleuchte(a,N,vP,s); }
        else if(m==10){ float u=abs(N.x)>.5?vP.z:vP.x; vec2 q=vec2(u/.5,vP.y/.16); q.x+=.5*mod(floor(q.y),2.); a*=.80+.34*mix(.5,hash(floor(q)),exp(-length(fwidth(q))*1.5)); c=beleuchte(a,N,vP,s); }
        else if(m==11){ float y=vP.y*5.2, d=fwidth(y); a*=mix(1.,.62+.55*fract(y),exp(-d*1.6))*(.78+.4*rausch3(vP*vec3(2.2,3.,2.2))); c=beleuchte(a,N,vP,s); }
        else if(m==12){ // Tischtuch mit Kontaktschatten unter den Dingen
          vec2 p=vP.xz; float w=rausch(p*vec2(620.,620.)); float mu=smoothstep(.62,.74,sin(p.x*46.)*sin(p.y*46.)*.5+.5); a*=(.80+.32*w)*(1.+mu*.45); float ao=1.; if(N.y>.6) for(int i=0;i<18;i++){ vec2 d=p-uDinge[i].xy; float r=uDinge[i].z; ao*=1.-.62*exp(-dot(d,d)/(r*r)*1.5)*uDinge[i].w; } c=beleuchte(a,N,vP,s)*mix(1.,ao,.85)+a*pow(1.-nw,2.)*uMitte*.2; }
        else { a*=.84+.28*rausch3(vL*vec3(11.)); c=beleuchte(a,N,vP,s); }
        // Widerschein der sonnigen Haeuserfronten im Ruecken
        if(m!=1&&m!=8) c+=a*uSonnenfarbe*(.05+.17*max(dot(N,normalize(vec3(-.35,.55,1.))),0.))*smoothstep(uFuell-3.5,uFuell,vP.z);
        o=vec4(uFrei>.5?c:dunst(c,vP),1.); }`);
    this.pStoffS = new Programm(gl, 'stoffschatten', VS, `in vec3 vP,vN,vL; in vec4 vF; in vec2 vU; void main(){ if(vP.y<-2.3) discard; }`);
    this.pBoden = new Programm(gl, 'pflaster', `layout(location=0) in vec2 a; uniform mat4 uVP; out vec3 vP; void main(){ vP=vec3(a.x*90.,0.,mix(${KAI.toFixed(1)},60.,a.y*.5+.5)); gl_Position=uVP*vec4(vP,1.); }`,
      LICHT + SCHATTEN + `in vec3 vP; out vec4 o; void main(){ vec3 W=normalize(uAuge-vP); vec2 p=vP.xz+(vec2(rausch(vP.xz*1.7),rausch(vP.xz*1.7+7.))-.5)*.10, q=p/vec2(.17,.125); q.x+=.5*mod(floor(q.y),2.); vec2 z=floor(q),f=fract(q)-.5; float fw=length(fwidth(q)), nah=exp(-fw*1.6);
        vec2 e=max(abs(f)-vec2(.27),0.); float l=length(e), stein=smoothstep(.235,.10,l); vec3 N=normalize(vec3(-sign(f.x)*e.x*2.6*nah,1.,-sign(f.y)*e.y*2.6*nah)+(vec3(rausch(p*60.),1.,rausch(p*60.+3.))-vec3(.5,1.,.5))*.10*nah);
        float h=hash(z); vec3 a=mix(vec3(.20,.17,.14),vec3(.40,.34,.27),h*.7+.3*wolke(p*.8)); a=mix(mix(a,vec3(.30,.255,.205),.0),a*.38,(1.-stein)*nah); float s=sichtbar(vP+vec3(0.,.02,0.)); vec3 c=beleuchte(a,N,vP,s); vec3 R=reflect(-W,N); c+=uSonnenfarbe*pow(max(dot(R,uSonne),0.),22.)*.12*s*stein; o=vec4(dunst(c,vP),1.); }`);
    this.pWasser = new Programm(gl, 'fluss', `layout(location=0) in vec2 a; uniform mat4 uVP; out vec3 vP; void main(){ vP=vec3(a.x*140.,${WASSER.toFixed(1)},mix(${DRUEBEN.toFixed(1)},${KAI.toFixed(1)},a.y*.5+.5)); gl_Position=uVP*vec4(vP,1.); }`,
      LICHT + SCHATTEN + `in vec3 vP; out vec4 o; uniform sampler2D uSpiegel; uniform vec2 uSchirm; vec2 gef(vec2 p){ float e=.06,a=rausch(p); return vec2(rausch(p+vec2(e,0))-a,rausch(p+vec2(0,e))-a)/e; }
      void main(){ vec3 r=vP-uAuge; float d=length(r), nah=1./(1.+d*.05); vec2 p=vP.xz; vec2 g=gef(p*vec2(1.1,2.1)+vec2(uZeit*.35,uZeit*.1))*.034+gef(p*vec2(3.1,5.2)+vec2(uZeit*.7,-uZeit*.3))*.022*nah; vec3 N=normalize(vec3(-g.x,1.,-g.y)),W=-r/d; vec2 s=gl_FragCoord.xy/uSchirm+N.xz*vec2(.30,.50)*(.25+.75*nah);
        vec3 sp=texture(uSpiegel,clamp(s,vec2(.002),vec2(.998))).rgb; float fr=mix(.14,1.,pow(1.-max(dot(N,W),0.),3.2)); vec3 c=mix(vec3(.030,.055,.045)*(uMitte+uUnten*.5)*1.6,sp*.92,fr); vec3 R=reflect(-W,normalize(vec3(-g.x*2.4,1.,-g.y*2.4))); c+=uSonnenfarbe*pow(max(dot(R,uSonne),0.),200.)*1.3; vec3 L=uFalter-vP; c+=uFalterfarbe*.5*pow(max(dot(R,normalize(L)),0.),60.)/(1.+dot(L,L)*.05); o=vec4(dunst(c,vP),1.); }`);
    const LV = `layout(location=0) in vec2 a; layout(location=4) in vec4 iA; layout(location=5) in vec4 iB; uniform mat4 uVP; uniform float uZeit; out vec3 vP,vN; out vec2 vQ; out float vS,vE;
      void main(){ vec3 C=iA.xyz; float s=iB.w,g=abs(iA.w); vE=iA.w<0.?1.:0.; vec3 n=normalize(iB.xyz+.8*(vec3(fract(s*17.3),fract(s*31.7),fract(s*53.1))-.5)); if(vE>.5){ float T=uZeit*(.35+.25*s)+s*20.; C.y=5.6-mod(T,5.8); C.x+=sin(T*1.7+s*9.)*.5+mod(T,5.8)*.35; C.z+=cos(T*1.3+s*5.)*.4; n=normalize(vec3(sin(T*3.1),cos(T*2.3),sin(T*1.9+s*3.))); }
        else C+=vec3(sin(uZeit*1.1+C.x*.8+s*6.),.4*sin(uZeit*1.7+s*9.),cos(uZeit*.9+C.z*.7+s*4.))*.035; vec3 u=normalize(cross(n,vec3(sin(s*40.),.2,cos(s*40.)))),v=cross(n,u); vP=C+(u*a.x+v*a.y)*g; vN=normalize(iB.xyz); vQ=a; vS=s; gl_Position=uVP*vec4(vP,1.); }`;
    const LF = `float blatt(vec2 p,float w,float l){ float c=cos(w),s=sin(w); p=vec2(c*p.x+s*p.y,-s*p.x+c*p.y); p.y-=l; float b=.17*(1.-p.y*p.y*9.); return b-abs(p.x); }
      float form(vec2 q,float s,float e){ if(e>.5) return .42*(1.-q.y*q.y)-abs(q.x); float f=-1.; for(int i=0;i<8;i++){ float k=float(i); f=max(f,blatt(q,k*.785+s*6.,.36+.28*fract(k*.618+s*3.))); } return f; }`;
    this.pLaub = new Programm(gl, 'laub', LV, LICHT + SCHATTEN + LF + `in vec3 vP,vN; in vec2 vQ; in float vS,vE; out vec4 o; uniform float uVersatz,uUnter,uSommer; void main(){ if(vP.y<uUnter||form(vQ,vS,vE)<0.) discard; float h=fract(vS*7.7); vec3 a=mix(vec3(.10,.20,.035),vec3(.42,.36,.04),smoothstep(.25,.85,h)); a=mix(a,vec3(.62,.24,.03),smoothstep(.86,1.,h)); a=mix(a,mix(vec3(.045,.13,.03),vec3(.20,.32,.05),h),uSommer); if(vE>.5) a=mix(vec3(.62,.40,.05),vec3(.60,.20,.04),h);
        vec3 W=normalize(uAuge-vP); float s=mix(sichtbar(vP+vN*.25),1.,.25); vec3 N=normalize(vN+vec3(0.,.25,0.)); vec3 c=a*mix(uUnten*.16+uWarm*.05,uMitte*.30+uOben*.45,.5+.5*N.y)*1.1+a*uSonnenfarbe*(.42*max(dot(N,uSonne),0.)+.55*pow(max(dot(-W,uSonne)*.5+.5,0.),3.))*s; o=vec4(dunst(c,vP),1.); }`);
    this.pLaubS = new Programm(gl, 'laubschatten', LV, LF + `in vec3 vP,vN; in vec2 vQ; in float vS,vE; void main(){ if(form(vQ,vS,vE)<0.) discard; }`);
    this.pFlamme = new Programm(gl, 'flamme', `layout(location=0) in vec2 a; uniform mat4 uVP; uniform vec3 uOrt,uR,uH; uniform float uGross; out vec2 vQ; void main(){ vQ=vec2(a.x,a.y*.5+.5); gl_Position=uVP*vec4(uOrt+(uR*a.x*.5+uH*(vQ.y*1.25-.10))*uGross,1.); }`,
      `float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); } float rausch(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
      in vec2 vQ; out vec4 o; uniform float uZeit,uStark; void main(){ float y=vQ.y, x=vQ.x+(rausch(vec2(1.3,y*2.2-uZeit*2.6))-.5)*.55*y*y; float w=.62*pow(max(y,0.),.55)*pow(max(1.-y,0.),.85)*1.55+.001; float d=abs(x)/w; float k=smoothstep(1.,.25,d)*smoothstep(1.,.93,y)*smoothstep(0.,.05,y); vec3 c=mix(vec3(1.5,.42,.06),vec3(2.6,1.75,.75),smoothstep(.75,.15,d)); c=mix(vec3(.10,.25,1.3),c,smoothstep(.05,.30,y+(1.-d)*.06)); c*=1.-.55*smoothstep(.45,.0,d)*smoothstep(.42,.12,y); c+=vec3(.55,.22,.05)*exp(-d*d*.7)*(1.-y)*y*1.2; o=vec4(c*max(k,.0)*uStark+vec3(.35,.15,.04)*exp(-dot(vec2(x*1.6,(y-.4)*2.),vec2(x*1.6,(y-.4)*2.))*2.2)*uStark*.5,1.); }`);
  }

  /* ── Dinge auf die Tische legen ── */
  lege(gl) {
    const formen = {}; const hole = (name, o = {}) => { const k = name + JSON.stringify([o.f, o.g, o.saat, o.zahl]); if (!formen[k]) { const n = name === 'feuerzeug' ? feuerzeug() : DINGE[name](o), a = [9, 9, 9], b = [-9, -9, -9]; for (let i = 0; i < n.v.length; i += 12) for (let c = 0; c < 3; c++) { a[c] = Math.min(a[c], n.v[i + c]); b[c] = Math.max(b[c], n.v[i + c]); } formen[k] = { form: new Form(gl, n.v, NETZ_FELDER, n.i), v: n.v, mitte: V.mal(V.plus(a, b), 0.5), halb: V.mal(V.minus(b, a), 0.5) }; } return formen[k]; };
    this.dinge = PLATZ.map(([t, name, x, z, dreh, o = {}]) => this.ding(hole(name, o), name, TISCHE[t].x + x, z, dreh, o, t)); this.netz = hole('feuerzeug'); this.versteck = VERSTECKE[Math.random() * VERSTECKE.length | 0]; this.dinge.push(this.feuerzeug = this.ding(this.netz, 'feuerzeug', 0, 0, 0, { liegt: 1 }, 0)); this.verstecke(this.versteck);
  }
  ding(q, name, x, z, dreh, o, t) {
    const d = { ...q, name, dreh, o, s: o.s ?? 1, h: 0, soll: 0, r: Math.hypot(...q.halb), spin: 0, spinV: 0, neig: 0 }; d.q0 = qmal(qum(Y, dreh), qum(X, o.liegt ? -Math.PI / 2 : -(o.kipp ?? 0))); this.stelle(d, x, z, t); return d;
  }
  stelle(d, x, z, t) {
    const [a, b, c] = achsen(d.q0); let u = 9; for (let i = 0; i < d.v.length; i += 36) u = Math.min(u, (a[1] * (d.v[i] - d.mitte[0]) + b[1] * (d.v[i + 1] - d.mitte[1]) + c[1] * (d.v[i + 2] - d.mitte[2])) * d.s);
    const stufe = z < STUFENRAND && !(['grammophon', 'schreibmaschine'].includes(d.name)); d.p0 = [x, HOEHE + (stufe ? STUFE : 0) - u, z]; d.fuss = [x, z, Math.max(d.halb[0], d.o.liegt ? d.halb[1] : d.halb[2]) * d.s * 1.15];
  }
  verstecke(v) { const f = this.feuerzeug; f.dreh = v[3]; f.q0 = qmal(qum(Y, v[3]), qum(X, -Math.PI / 2)); this.stelle(f, TISCHE[v[0]].x + v[1], v[2], v[0]); }

  /* ── Leute: schlendern auf der Promenade und ueber die Bruecke, einige stehen an den Staenden ── */
  volk() {
    const r = Math.random, zahl = this.formen.map(() => 0); this.leute = []; const neu = p => { let typ = Math.random() * this.formen.length | 0; while (zahl[typ] >= 12) typ = (typ + 1) % this.formen.length; zahl[typ]++; const f = ['#7a4a3a', '#3f5a72', '#8a7a4a', '#5a3b52', '#4a6a58', '#a8643c', '#c9b79a', '#7f3436']; this.leute.push({ typ, ton: V.mal(farbe(f[r() * f.length | 0]), 0.8 + r() * 0.5), mass: typ % 2 ? misch(0.9, 0.99, r()) : misch(0.96, 1.06, r()), ph: r() * TAU, kopf: (r() - 0.5) * 0.6, ...p }); };
    for (let i = 0; i < 16; i++) { const s = r() < 0.5 ? -1 : 1; neu({ art: 'weg', s, x: misch(-20, 14, r()), z: s > 0 ? misch(1.5, 2.1, r()) : misch(2.3, 2.9, r()), h: s * Math.PI / 2, tempo: misch(0.55, 1.1, r()), geht: 1 }); }
    for (let i = 0; i < 7; i++) { const s = r() < 0.5 ? -1 : 1; neu({ art: 'bruecke', s, x: s > 0 ? misch(9.7, 10.1, r()) : misch(10.2, 10.6, r()), z: misch(-25, -5, r()), h: s > 0 ? 0 : Math.PI, tempo: misch(0.8, 1.2, r()), geht: 1 }); }
    for (const [x, z, h] of [[-1.62, -2.5, 0.25], [1.22, -2.55, -0.2], [3.95, -2.3, -0.3], [-5.4, -2.1, 0.1], [-8.6, -2.2, 0], [-5.9, 0.15, Math.PI], [-8.0, 0.1, Math.PI], [-6.7, 3.0, 0], [-3.1, 3.05, 0.1], [-0.1, 3.0, -0.1], [-9.2, 3.0, 0], [2.9, 5.2, Math.PI], [-3.6, 5.2, Math.PI], [-6.2, 5.2, Math.PI]]) neu({ art: 'steht', x, z, h, geht: 0 });
  }
  gehe(dt) { for (const p of this.leute) { if (!p.geht) continue; if (p.art === 'weg') { p.x += p.s * p.tempo * dt; if (p.x * p.s > 16) p.x = -p.s * 24; } else { p.z += p.s * p.tempo * dt; if (p.s > 0 && p.z > -3) p.z = -27; if (p.s < 0 && p.z < -27) p.z = -3; } p.ph += TAU * p.tempo * dt / (1.52 * p.mass); } }

  /* ── Ankommen ── */
  betreten() { this.t = 0; this.zeit = 0; this.phase = 'ankunft'; this.weg = 0; this.x = this.xSoll = WEG.at(-1)[0]; this.nick = this.nickSoll = null; this.schwung = 0; this.hand = -1; this.ruhe = 0; this.f.p = [8.2, 2.3, -14]; this.f.hell = 1.2; this.ton.stimmung('tag', 5, 1500); this.melde('satz', ''); this.sag = [[2.2, this.texte.aufgabe, 4.6], [7.2, this.texte.nureins, 3.6]]; }

  /* ── Wischen, Tippen, Drehen ── */
  breite() { const k = this.kamera; return 2 * 1.35 * (k.tan || 0.6) * this.buehne.asp; }
  ziehe(dx, dy = 0) {
    if (this.phase !== 'suchen') return; const b = this.buehne; this.gezogen = (this.gezogen || 0) + Math.abs(dx);
    if (this.dreht && this.hand >= 0) { const d = this.dinge[this.hand]; d.spinV = dx / b.w * 7; d.spin += d.spinV; d.neig = klemm(d.neig + dy / b.h * 4, -1.1, 1.1); d.zeit = 0; return; }
    const w = -dx / b.w * Math.max(this.breite(), 0.7) * 1.15; this.xSoll = klemm(this.xSoll + w, -3.15, 3.15); this.schwung = w; this.nickSoll = klemm(this.nickSoll + dy / b.h * 1.1, this.nickRuhe - 0.12, 0.02); this.ruhe = 0; if (this.hand >= 0 && Math.abs(this.xSoll - this.x) > 0.25) this.zurueck();
  }
  druck(unten) { this.dreht = unten && this.hand >= 0 && this.trifft(this.dinge[this.hand], this.zeiger.x, this.zeiger.y, 1.15) > 0; }
  // Strahl gegen den Rahmen des Dings, als Ellipsoid. zugabe macht kleine Dinge leichter zu treffen
  trifft(d, x, y, zugabe = 1, rand = 0) {
    const k = this.kamera, R = k.strahl(x, y), [a, b, c] = achsen(d.q), v = V.minus(k.auge, d.p), h = d.halb.map(q => q * d.sj * zugabe + rand), o = [V.punkt(v, a) / h[0], V.punkt(v, b) / h[1], V.punkt(v, c) / h[2]], r = [V.punkt(R, a) / h[0], V.punkt(R, b) / h[1], V.punkt(R, c) / h[2]];
    const A = V.punkt(r, r), B = V.punkt(o, r), C = V.punkt(o, o) - 1.25, D = B * B - A * C; return D < 0 ? 0 : (-B - Math.sqrt(D)) / A;
  }
  tippe(x, y) {
    if (this.phase === 'ankunft') { this.eile = true; return; } if (this.phase !== 'suchen') return;
    const imBlick = this.hand >= 0 ? this.dinge[this.hand] : null; if (imBlick && this.trifft(imBlick, x, y, 1.1) > 0) return this.zurueck();
    let bester = -1, t0 = 1e9; for (const [z, rand] of [[1, 0.002], [1, 0.018]]) { this.dinge.forEach((d, i) => { if (i === this.hand || Math.abs(d.p0[0] - this.x) > 1.6) return; const t = this.trifft(d, x, y, z, d === this.feuerzeug ? rand + 0.008 : rand); if (t > 0 && t < t0) { t0 = t; bester = i; } }); if (bester >= 0) break; }
    if (bester < 0) return this.zurueck(); if (this.dinge[bester] === this.feuerzeug) return this.finde();
    this.zurueck(true); this.hand = bester; const d = this.dinge[bester]; this.melde('versuch', NAMEN[d.name] || d.name[0].toUpperCase() + d.name.slice(1), false); d.soll = 1; d.zeit = 0; d.spin = -0.35; d.spinV = 0; d.neig = 0; this.ton.nehmen(); ruettle(8); this.melde('satz', this.texte.dinge[d.name] ?? '', 5.5); this.ruhe = 0;
  }
  zurueck(still) { if (this.hand < 0) return; this.dinge[this.hand].soll = 0; this.hand = -1; if (!still) { this.ton.ablegen(); this.melde('satz', ''); } }
  finde() {
    this.melde('versuch', 'Das goldene Feuerzeug', true); this.zurueck(true); this.phase = 'gefunden'; this.zeit = 0; const d = this.feuerzeug; d.soll = 1; d.zeit = 0; d.spin = 0; this.xAb = this.x; this.nickAb = this.nick; this.schwarm = []; this.ton.nehmen(); ruettle([12, 40, 25]); this.melde('satz', ''); this.sag = [[1.0, this.texte.gefunden, 4]];
  }

  update(dt) {
    this.t += dt; this.zeit += dt; const t = this.t, z = this.zeit, k = this.kamera, asp = this.buehne.asp, f = this.f, hoch = asp < 0.8; k.fov = hoch ? 1.16 : asp < 1.3 ? 0.98 : 0.84; this.nickRuhe = hoch ? -0.52 : -0.60; this.nickSoll ??= this.nickRuhe;
    while (this.sag?.length && z >= this.sag[0][0] && !(this.phase === 'suchen' && this.hand >= 0)) { const [, text, dauer] = this.sag.shift(); this.melde('satz', text, dauer); }
    if (Math.random() < dt * 0.22 && this.phase !== 'gefunden') this.ton.vogel();
    let fahrt = 0, abend = 0, finale = 0;
    if (this.phase === 'ankunft') {
      this.weg = Math.min(1, this.weg + dt / 10.5 * (this.eile ? 2.6 : 1)); const u = this.weg, e = misch(u, weich(0, 1, u), 0.75), [x, y, zz, g, n] = kurve(WEG, e); k.auge = [x, y + Math.sin(t * 5.2) * 0.012 * (1 - u), zz]; k.gier = g; k.nick = misch(n, this.nickRuhe, weich(0.8, 1, e)); k.roll = 0; fahrt = 1 - weich(0.75, 1, e);
      const v = kurve(WEG, Math.min(1, e + 0.13)), r = [Math.sin(g), Math.cos(g)]; f.fliege(e > 0.86 ? [2.35 + Math.sin(t * 1.3) * 0.2, 1.35, -1.0] : [v[0] + Math.sin(t * 1.2) * 0.35 + r[0] * 1.6, v[1] - 0.15 + Math.sin(t * 1.9) * 0.15, v[2] - r[1] * 1.6], dt, 9, 4); f.haltung(k.auge, dt);
      if (u >= 1) { this.melde('aufgabe', 'Gegenstand finden'); this.phase = 'suchen'; this.zeit = 0; this.nick = this.nickRuhe; let ab = 0.6; this.sag = [...this.sag.map(q => q[1]), this.texte.bedienung].map(text => { const e = [ab, text, 5]; ab += 5.4; return e; }); this.sag.push([ab + 45, this.texte.nureins, 5]); }
    } else if (this.phase === 'suchen') {
      if (!this.zeiger.unten) { this.schwung *= Math.exp(-4.2 * dt); this.xSoll = klemm(this.xSoll + this.schwung * dt * 26, -3.15, 3.15); this.ruhe += dt; if (this.ruhe > 2.2) this.nickSoll = naeher(this.nickSoll, this.nickRuhe, 0.8, dt); }
      this.x = naeher(this.x, this.xSoll, 11, dt); this.nick = naeher(this.nick, this.nickSoll, 9, dt); k.auge = [this.x + Math.sin(t * 0.5) * 0.008, 1.58 + Math.sin(t * 0.9) * 0.006, 0]; k.gier = klemm((this.xSoll - this.x) * 0.25, -0.12, 0.12); k.nick = this.nick; k.roll = 0;
      // Der Schmetterling ist nur dabei. Er zeigt nicht, wo es liegt.
      f.fliege([this.x + Math.sin(t * 0.7) * 0.34, 1.16 + 0.10 * Math.sin(t * 1.7), -1.45 + 0.25 * Math.sin(t * 0.43)], dt, 7, 3.6); f.haltung(k.auge, dt);
      const d = this.hand >= 0 ? this.dinge[this.hand] : null; if (d) { d.zeit += dt; if (!this.dreht) { d.spin += (0.5 + 0) * dt + d.spinV * dt * 12; d.spinV *= Math.exp(-4 * dt); } if (d.zeit > 5.2 && !this.zeiger.unten) this.zurueck(); }
    } else {
      // Gefunden: Deckel auf, Flamme an, der Tag wird zum Abend, dann hinaus ans Gelaender
      const raus = weich(4.6, 8.6, z); finale = weich(4.6, 8.2, z); abend = weich(2.0, 7.5, z); k.auge = [misch(this.xAb, 1.28, weich(4.4, 7.6, z)), misch(1.58, 2.02, weich(4.4, 6.2, z)) + Math.sin(t * 0.8) * 0.008, misch(0, -2.9, weich(5.0, 8.8, z))]; k.gier = misch(0, hoch ? 0.16 : 0.24, raus) + Math.sin(t * 0.25) * 0.010; k.nick = misch(this.nickAb, hoch ? 0.05 : 0.02, raus); k.roll = 0;
      if (z > 1.5 && !this.auf) { this.auf = true; this.ton.kling(); ruettle(10); } if (z > 2.25 && !this.an) { this.an = true; this.ton.zuenden(); this.ton.stimmung('see', 6, 1000); ruettle([8, 30, 30]); const p = this.flammeOrt || this.feuerzeug.p; for (let i = 0; i < 40; i++) this.funken.neu([...p], [(Math.random() - 0.5) * 0.5, Math.random() * 0.6, (Math.random() - 0.5) * 0.5], [1.8, 0.9, 0.3], 0.4 + Math.random() * 0.5, 0.007, 0.8); }
      if (z > 5.6 && !this.gemeldet) { this.gemeldet = true; this.melde('geloest', 3); } if (z > 12.5 && !this.fertig) { this.fertig = true; this.melde('marktfertig'); }
      const m = this.flammeOrt; if (m && z > 2.6) f.fliege(V.plus(m, V.plus(V.mal(k.rechts, Math.cos(t * 1.5) * 0.11 * (1 + finale)), [0, 0.05 + 0.03 * Math.sin(t * 2.1), 0])), dt, 9, 4); f.haltung(k.auge, dt);
      // Aus der Flamme steigen Schmetterlinge und bilden drei Fuenftel der Acht ueber dem Fluss
      if (this.an && m && this.schwarm.length < 105 && z > 3.0 && Math.random() < dt * 26) { this.schwarm.push({ p: [...m], v: V.plus(V.mal(k.rechts, (Math.random() - 0.5) * 0.5), [0, 0.35 + Math.random() * 0.3, -0.3]), ph: Math.random() * 9, a: 0, gr: misch(0.20, 0.34, Math.random()), u: Math.random(), fw: [0, 1, 0] }); }
      if (this.an && m && Math.random() < dt * 30) this.funken.neu([...m], [(Math.random() - 0.5) * 0.08, 0.18 + Math.random() * 0.2, (Math.random() - 0.5) * 0.08], [1.5, 0.65, 0.18], 0.7 + Math.random() * 0.8, 0.0042, -0.1);
    }
    this.gehe(dt); this.abend = abend; this.finale = finale; const L = mischLicht(TAG, ABEND, abend), d = this.dunkel = naeher(this.dunkel ?? 0, this.phase === 'gefunden' ? 0.55 * weich(0.2, 1.2, z) * (1 - weich(4.8, 7.5, z)) : this.hand >= 0 ? 0.34 : 0, 5, dt); this.hellLicht = L; this.licht = { ...L }; for (const q of ['uOben', 'uMitte', 'uWarm', 'uUnten', 'uNebel', 'uSonnenfarbe']) this.licht[q] = V.mal(L[q], 1 - d);
    this.ton.fahrt(fahrt * 0.35); k.rechne(asp); this.bewege(dt); this.fuelle(t, dt);
  }
  // Dinge zwischen Tisch und Hand
  bewege(dt) {
    const k = this.kamera, basis = qmal(qum(Y, -k.gier), qum(X, k.nick)); for (const d of this.dinge) {
      const ist = d === this.feuerzeug && this.phase === 'gefunden'; d.h = naeher(d.h, d.soll, d.soll ? 5.5 : 7, dt); if (d.h < 0.002 && !d.soll) { d.h = 0; d.p = d.p0; d.q = d.q0; d.sj = d.s; continue; }
      const e = weich(0, 1, d.h), fern = 0.5, F0 = ist ? this.finale : 0, ziel = V.plus(k.auge, V.plus(V.mal(k.vorn, fern), V.plus(V.mal(k.oben, ist ? misch(-0.030, -0.128, F0) : 0.035), V.mal(k.rechts, ist && this.buehne.asp > 0.8 ? misch(0, -0.12, F0) : 0)))), breit = Math.min(1, 0.27 * this.buehne.asp / 0.46 / 0.24), gross = (ist ? misch(0.098, 0.056, F0) : 0.092) * Math.min(1.25, breit) / d.r;
      if (ist) { d.spin = misch(-0.5 + 0.30 * Math.sin(this.zeit * 0.9), -0.32 + 0.1 * Math.sin(this.zeit * 0.6), weich(0, 2, this.zeit)); d.neig = 0.05; } const q1 = qmal(basis, qmal(qum(X, 0.24 + d.neig), qum(Y, d.spin)));
      d.p = V.plus(V.misch(d.p0, ziel, e), [0, Math.sin(e * Math.PI) * 0.06, 0]); d.q = qmisch(d.q0, q1, e); d.sj = misch(d.s, gross, e);
    }
    const f = this.feuerzeug, z = this.zeit; this.deckel = this.phase === 'gefunden' ? 2.05 * weich(1.5, 1.72, z) * (1 + 0.06 * Math.exp(-(Math.max(0, z - 1.7)) * 9) * Math.sin(Math.max(0, z - 1.7) * 40)) : 0; if (this.phase === 'gefunden') { const [a, b, c] = achsen(f.q), m = V.minus(FEUERZEUG.flamme, f.mitte); this.flammeOrt = V.plus(f.p, V.mal(V.plus(V.plus(V.mal(a, m[0]), V.mal(b, m[1])), V.mal(c, m[2])), f.sj)); }
  }
  fuelle(t, dt) {
    const n = this.formen.map(() => 0), z = this.zeit, k = this.kamera; for (const p of this.leute) this.puffer[p.typ].set([p.x, p.z, p.h, p.mass, p.ph, p.geht * 0.85, 0, 0, ...p.ton, p.geht ? p.kopf : p.kopf * Math.sin(t * 0.4 + p.ph)], n[p.typ]++ * 12); n.forEach((m, i) => this.formen[i].exemplare(this.puffer[i].subarray(0, m * 12), m));
    const S = this.schar; S.leeren(); this.f.setze(S, this.phase === 'gefunden' ? misch(0.040, 0.030, this.finale) : this.phase === 'suchen' ? 0.052 : 0.16);
    if (this.schwarm) {
      const da = weich(5.6, 8.2, z), hoch = this.buehne.asp < 0.8, vorn = [Math.sin(0.16), 0, -Math.cos(0.16)], seit = [Math.cos(0.16), 0, Math.sin(0.16)], ab = 15, a = Math.min(ab * k.tan * this.buehne.asp * 0.86, 5.4), m = V.plus([1.28, 0, -2.9], V.plus(V.mal(vorn, ab), [0, hoch ? 5.6 : 5.2, 0]));
      this.schwarm.forEach((b, nr) => { b.a += dt; const u = TAU / 4 - (nr + 0.5) / 105 * TAU * 0.6 + 0.02 * Math.sin(t + b.ph), welt = q => V.plus(m, V.plus(V.mal(seit, q[0] * a), V.plus([0, q[1] * a, 0], V.mal(vorn, q[2] * a)))), q = acht(u), q2 = acht(u - 0.02), w = b.ph + t * 0.5, reif = da * weich(0.4, 2.6, b.a);
        const frei = V.plus(k.auge, V.plus(V.mal(k.vorn, 2.2 + b.u * 2), V.plus(V.mal(k.rechts, Math.cos(w) * (0.5 + b.u * 0.8)), [0, 0.2 + Math.sin(w * 1.3) * 0.5 + b.u * 0.4, 0]))), ruhe = V.plus(welt(q), [Math.sin(t * 1.3 + b.ph) * 0.07, Math.cos(t * 1.6 + b.ph) * 0.07, 0]), ziel = V.misch(frei, ruhe, reif), zug = misch(1.4, 4.2, reif), br = misch(1.9, 3.2, reif);
        for (let c = 0; c < 3; c++) { b.v[c] += (ziel[c] - b.p[c]) * zug * dt; b.v[c] *= Math.exp(-br * dt); b.p[c] += b.v[c] * dt; } b.fw = V.norm(V.misch(b.fw, V.norm(V.misch(V.plus(b.v, [0, 0.01, 0]), V.minus(welt(q2), welt(q)), reif)), 1 - Math.exp(-4 * dt)));
        S.setze(b.p, b.gr * misch(0.07, 1, weich(0.2, 4.5, b.a)), b.fw, V.norm(V.plus(V.norm(V.minus(k.auge, b.p)), [0.2 * Math.sin(b.ph), 0.4, 0])), 0.1 + 0.62 * (1 + Math.sin(t * 11 + b.ph * 3)), 1.15, V.misch([1.0, 0.62, 0.22], CYAN, weich(0.3, 2.4, b.a))); });
    }
    S.fertig(); this.funken.update(dt || 0.001); const an = this.phase === 'gefunden' && this.an ? klemm((z - 2.25) * 5) * (0.92 + 0.08 * Math.sin(t * 23) * Math.sin(t * 13)) : 0; this.brennt = an; this.schein = an > 0 ? { uFalter: this.flammeOrt, uFalterfarbe: V.mal([1.5, 0.72, 0.24], 0.11 * an) } : { uFalter: this.f.p, uFalterfarbe: V.mal(CYAN, this.phase === 'suchen' ? 0.035 : 0.10) };
    // Die 18 naechsten Dinge werfen einen weichen Kontaktschatten aufs Tuch
    this.nahe = this.dinge.map(d => [Math.abs(d.p0[0] - k.auge[0]), d]).sort((a, b) => a[0] - b[0]); this.kontakt = new Float32Array(72); this.nahe.slice(0, 18).forEach(([, d], i) => this.kontakt.set([d.fuss[0], d.fuss[1], d.fuss[2], 1 - d.h], i * 4)); this.sicht = this.nahe.filter(([a, d]) => d.h > 0 || (this.phase === 'ankunft' ? a < 9 : a < 1.05 + this.buehne.asp * 0.9 + (this.phase === 'gefunden' ? 1 : 0))).map(q => q[1]);
  }

  vorher() {
    const nah = this.phase === 'suchen' || (this.phase === 'gefunden' && this.zeit < 5) || (this.phase === 'ankunft' && this.weg > 0.86), k = this.kamera, L = this.hellLicht.uSonne; this.weite = nah ? misch(1.9, 2.9, klemm(this.buehne.asp / 1.8)) : 17;
    // Beim Suchen steht die Szene fast still: die Schattenkarte nur erneuern, wenn sie weitergeht oder ein Ding sich bewegt
    const ruhig = this.phase === 'suchen', mx = ruhig ? Math.round(k.auge[0] / 0.3) * 0.3 : k.auge[0], bewegt = this.dinge.some(d => d.h > 0 && d.h < 0.4), marke = ruhig ? `${mx.toFixed(1)} ${this.weite.toFixed(2)}` : null; if (ruhig && this.marke === marke && !bewegt) return; this.marke = bewegt ? null : marke;
    const m = nah ? [mx, 0.8, -1.0] : V.plus([k.auge[0], 0, k.auge[2]], V.mal(V.norm([k.vorn[0], 0, k.vorn[2]]), 12));
    this.schatten.beginne(L, m, this.weite); const U = { uVP: this.schatten.vp, uZeit: this.t, uM: EINS, uDeckel: 0 }; this.pStoffS.an(U); this.welt.zeichne(); for (const d of this.sicht) if (d.h < 0.3) { this.pStoffS.an({ uM: matrix(d.p, d.q, d.sj, d.mitte) }); d.form.zeichne(); } this.pLaubS.an(U); this.laub.zeichne(); this.pM.schatten.an(U); this.formen.forEach(f => f.zeichne()); this.schatten.fertig();
  }
  zeichne(B, b) {
    const gl = this.gl, k = this.kamera, sp = b.spiegel, U = { ...this.licht, ...this.schein, uVP: b.vp, uAuge: k.auge, uZeit: this.t, uPunkt: b.punkt, uSchatten: this.schatten.bild, uSchattenVP: this.schatten.vp, uVersatz: this.weite / 2048 * 2.6, uFrei: 0, uGlut: 0.62, uAbend: this.abend || 0, uFuell: -2.5, uSommer: 0, uUnter: sp ? WASSER : -9, uKR: k.rechts, uKO: k.oben, uKV: k.vorn, uM: EINS, uDeckel: 0, uGelenk: FEUERZEUG.gelenk, uDinge: this.kontakt };
    B.himmel(k, U, sp); this.pStoff.an(U); this.welt.zeichne(); this.pLaub.an(U); this.laub.zeichne(); if (!sp || this.phase !== 'suchen') { this.pM.licht.an(U, { uEigen: 0 }); this.formen.forEach(f => f.zeichne()); } if (sp) { this.schar.zeichne(b); return; }
    this.pBoden.an(U); this.flaeche.zeichne(); this.pWasser.an(U, { uSpiegel: B.ziele.spiegel.bild, uSchirm: [B.ziele.b, B.ziele.h] }); this.flaeche.zeichne();
    this.pStoff.an(U); for (const d of this.sicht) if (!d.h) { this.pStoff.an({ uM: matrix(d.p, d.q, d.sj, d.mitte) }); d.form.zeichne(); }
    this.schar.zeichne(b); this.funken.zeichne(b);
    // In der Hand: ohne Schatten und ohne Dunst, mit vollem Licht
    this.pStoff.an(U, this.hellLicht); for (const d of this.sicht) if (d.h) { this.pStoff.an({ uM: matrix(d.p, d.q, d.sj, d.mitte), uFrei: d.h > 0.25 ? 1 : 0, uDeckel: d === this.feuerzeug ? this.deckel : 0 }); d.form.zeichne(); }
    if (this.brennt > 0) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false); this.pFlamme.an({ uVP: b.vp, uOrt: this.flammeOrt, uR: k.rechts, uH: V.norm(V.plus(k.oben, [0, 0.6, 0])), uGross: 0.036 * this.feuerzeug.sj * this.brennt, uZeit: this.t, uStark: this.brennt }); this.flaeche.zeichne(); gl.disable(gl.BLEND); gl.depthMask(true); }
  }
}
const EINS = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
