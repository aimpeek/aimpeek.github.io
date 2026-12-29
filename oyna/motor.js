"use strict";
// Aim Peek Mobil - cizim motoru: harita kurma, dokular, golge, kopya parcalar
const HUCRE = 2;
const TEMA = {
  zirve: { ad: "Zirve", gunes: [-.45, .62, .64], isik: [2.5, 2.3, 2.1], gok: [.4, .5, .68], yer: [.26, .29, .35], ust: [.16, .36, .68], ufuk: [.72, .82, .93], sis: .0042,
    duvar: [.74, .68, .62], cephe: 2, zemin: [.93, .96, 1], cati: [.94, .97, 1], catiKat: 1, bulut: .5, dag: [.62, .7, .82], agac: "cam",
    plan: PLAN.zirve },
  kum: { ad: "Kum", gunes: [.55, .6, .5], isik: [3.1, 2.6, 1.9], gok: [.34, .38, .45], yer: [.3, .23, .15], ust: [.16, .42, .74], ufuk: [.86, .82, .7], sis: .0036,
    duvar: [.96, .8, .56], cephe: 0, zemin: [.98, .82, .56], cati: [.9, .74, .5], catiKat: 1, bulut: .45, dag: [.86, .68, .44], agac: "palmiye",
    plan: PLAN.kum },
  liman: { ad: "Liman", gunes: [-.5, .66, -.55], isik: [2.8, 2.5, 2.1], gok: [.34, .43, .55], yer: [.22, .23, .24], ust: [.1, .38, .72], ufuk: [.74, .87, .94], sis: .0036,
    duvar: [.98, .96, .92], cephe: 0, zemin: [.66, .67, .68], cati: [.86, .4, .27], catiKat: 4, bulut: .35, dag: [.35, .55, .6], agac: "vinc",
    plan: PLAN.liman }
};
const BOY = { "#": 4.6, B: 5.6, K: 12.4, C: 2.2, c: 1.1, w: 1.1, M: 2.6 };

// Lobi avlusu: arkada kuleli yapi, onu acik meydan
const LOBI = ["##############################","#.........KK......KK.........#","#...BBBBBBKKBB..BBKKBBBBBB...#","#...BBBBBBKKBB..BBKKBBBBBB...#","#.........KK......KK.........#","#..KK....................KK..#","#..KK....................KK..#","#BBBB.........cc.........BBBB#","#BBBB....................BBBB#","#BBBB..................C.BBBB#","#.......................cc...#","#............................#","#............................#","#............................#","#............................#","#............................#","#............................#","#............................#","##############################"];

// ---------- kucuk matris: 12 sayi, satir satir ----------
const BIRIM = [1,0,0,0, 0,1,0,0, 0,0,1,0];
function carp(a, b) {
  const o = new Array(12);
  for (let r = 0; r < 12; r += 4) for (let c = 0; c < 4; c++)
    o[r + c] = a[r] * b[c] + a[r + 1] * b[4 + c] + a[r + 2] * b[8 + c] + (c === 3 ? a[r + 3] : 0);
  return o;
}
const yer = (x, y, z) => [1,0,0,x, 0,1,0,y, 0,0,1,z];
const donX = a => { const c = Math.cos(a), s = Math.sin(a); return [1,0,0,0, 0,c,-s,0, 0,s,c,0]; };
// Arti acida saga doner: on taraf -z'den +x'e
const donY = a => { const c = Math.cos(a), s = Math.sin(a); return [c,0,-s,0, 0,1,0,0, s,0,c,0]; };
const donZ = a => { const c = Math.cos(a), s = Math.sin(a); return [c,-s,0,0, s,c,0,0, 0,0,1,0]; };
const zincir = (...m) => m.reduce(carp);
const nokta = (m, p) => [m[0]*p[0]+m[1]*p[1]+m[2]*p[2]+m[3], m[4]*p[0]+m[5]*p[1]+m[6]*p[2]+m[7], m[8]*p[0]+m[9]*p[1]+m[10]*p[2]+m[11]];
const kisit = (v, a, b) => v < a ? a : v > b ? b : v;
function mat4Carp(a, b) {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c*4+r] = a[r]*b[c*4] + a[4+r]*b[c*4+1] + a[8+r]*b[c*4+2] + a[12+r]*b[c*4+3];
  return o;
}
function bakis(goz, s, u, f) {
  return [s[0],u[0],-f[0],0, s[1],u[1],-f[1],0, s[2],u[2],-f[2],0,
    -(s[0]*goz[0]+s[1]*goz[1]+s[2]*goz[2]), -(u[0]*goz[0]+u[1]*goz[1]+u[2]*goz[2]), f[0]*goz[0]+f[1]*goz[1]+f[2]*goz[2], 1];
}
function perspektif(tanY, oran, n, f) { return [1/(tanY*oran),0,0,0, 0,1/tanY,0,0, 0,0,(f+n)/(n-f),-1, 0,0,2*f*n/(n-f),0]; }

// ---------- harita verisi ----------
class Harita {
  constructor(anahtar, lobi) {
    this.tema = lobi ? { ...TEMA[anahtar], plan: LOBI, gunes: [-.5, .5, .62] } : TEMA[anahtar]; const p = this.tema.plan;
    this.w = p[0].length; this.h = p.length;
    this.harf = p.join(""); this.boy = Float32Array.from(this.harf, c => BOY[c] || 0);
    this.a = []; this.b = []; this.bos = [];
    for (let i = 0; i < this.boy.length; i++) {
      if (this.boy[i]) continue;
      this.bos.push(i); if (this.harf[i] === "a") this.a.push(i); if (this.harf[i] === "b") this.b.push(i);
    }
  }
  yuk(cx, cz) { return cx < 0 || cz < 0 || cx >= this.w || cz >= this.h ? 9 : this.boy[cz * this.w + cx]; }
  orta(i) { return [(i % this.w + .5) * HUCRE, ((i / this.w | 0) + .5) * HUCRE]; }
  hucre(x, z) { return kisit(z / HUCRE | 0, 0, this.h - 1) * this.w + kisit(x / HUCRE | 0, 0, this.w - 1); }
  // Isin izgarada ilerler; carptigi uzaklik ve yuzey yonu doner
  isin(o, d, enCok) {
    let cx = Math.floor(o[0] / HUCRE), cz = Math.floor(o[2] / HUCRE), t = 0, yon = [0, 1, 0];
    const ax = d[0] > 0 ? 1 : -1, az = d[2] > 0 ? 1 : -1;
    const ix = Math.abs(d[0]) > 1e-7 ? 1 / d[0] : 1e9 * ax, iz = Math.abs(d[2]) > 1e-7 ? 1 / d[2] : 1e9 * az;
    let tx = Math.abs(((cx + (ax > 0 ? 1 : 0)) * HUCRE - o[0]) * ix), tz = Math.abs(((cz + (az > 0 ? 1 : 0)) * HUCRE - o[2]) * iz);
    const dx = Math.abs(HUCRE * ix), dz = Math.abs(HUCRE * iz);
    for (let n = 0; n < 200 && t < enCok; n++) {
      const h = this.yuk(cx, cz), t1 = Math.min(tx, tz, enCok);
      if (n > 0 && o[1] + d[1] * t < h) return { t, yon };
      if (d[1] < 0 && o[1] + d[1] * t1 < h) return { t: Math.max(0, (h - o[1]) / d[1]), yon: [0, 1, 0] };
      if (tx < tz) { t = tx; tx += dx; cx += ax; yon = [-ax, 0, 0]; } else { t = tz; tz += dz; cz += az; yon = [0, 0, -az]; }
    }
    return null;
  }
  gorur(a, b) {
    const d = [b[0]-a[0], b[1]-a[1], b[2]-a[2]], L = Math.hypot(...d) || 1;
    const v = this.isin(a, [d[0]/L, d[1]/L, d[2]/L], L); return !v || v.t >= L - .05;
  }
  // Hedefe olan adim sayisi haritasi
  yolla(hedef) {
    const u = new Int16Array(this.boy.length).fill(-1), k = [hedef]; u[hedef] = 0;
    for (let i = 0; i < k.length; i++) { const c = k[i]; for (const n of [c-1, c+1, c-this.w, c+this.w]) if (u[n] === -1 && !this.boy[n]) { u[n] = u[c] + 1; k.push(n); } }
    return u;
  }
  sonraki(u, c) {
    let en = c, s = u[c]; const W = this.w;
    for (const [n, a, b] of [[c-1],[c+1],[c-W],[c+W],[c-W-1,c-1,c-W],[c-W+1,c+1,c-W],[c+W-1,c-1,c+W],[c+W+1,c+1,c+W]])
      if (u[n] >= 0 && u[n] < s && (a === undefined || (!this.boy[a] && !this.boy[b]))) { s = u[n]; en = n; }
    return en;
  }
}

// ---------- dokular (hepsi burada uretilir) ----------
function dokuUret() {
  const N = 512, KAT = 10, veri = new Uint8Array(N * N * 4 * KAT);
  const kars = (x, y, s) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 982451653); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const gur = (u, v, p, s) => {
    const x = u * p, y = v * p, X = Math.floor(x), Y = Math.floor(y); let a = x - X, b = y - Y; a = a*a*(3-2*a); b = b*b*(3-2*b);
    const g = (i, j) => kars((i % p + p) % p, (j % p + p) % p, s);
    return (g(X,Y)*(1-a)+g(X+1,Y)*a)*(1-b) + (g(X,Y+1)*(1-a)+g(X+1,Y+1)*a)*b;
  };
  const gur2 = (u, v, pu, pv, s) => { const x = u * pu, y = v * pv, X = Math.floor(x), Y = Math.floor(y); let a = x - X, b = y - Y; a = a*a*(3-2*a); b = b*b*(3-2*b); const g = (i, j) => kars(i % pu, j % pv, s); return (g(X,Y)*(1-a)+g(X+1,Y)*a)*(1-b) + (g(X,Y+1)*(1-a)+g(X+1,Y+1)*a)*b; };
  const fbm = (u, v, p, s) => gur(u,v,p,s)*.5 + gur(u,v,p*2,s+1)*.25 + gur(u,v,p*4,s+2)*.15 + gur(u,v,p*8,s+3)*.1;
  const orgu = (u, v, sat, sut, boz = 0) => { // tugla/tas orgusu: 0 derz, 1 tugla; ikinci sayi tuglanin rengi
    const y = v * sat, r = Math.floor(y), x = u * sut + (r % 2) * .5, c = Math.floor(x), fx = x - c, fy = y - r;
    const k = Math.min(fx * sat / sut * 2, (1 - fx) * sat / sut * 2, fy, 1 - fy); return [kisit((k - .05 + boz) * 14, 0, 1), kars((c + sut) % sut, r, 7)];
  };
  const cizim = [
    (u, v) => { // siva, yer yer tugla gorunur
      const n = fbm(u, v, 4, 11), put = gur(u, v, 90, 12), akma = gur2(u, v, 70, 3, 14) * gur(u, v, 4, 15), acik = fbm(u, v, 3, 31) * .82 + fbm(u, v, 24, 33) * .18, g = 176 + n * 74 + put * 22 - akma * 52; let r = [g, g * .985, g * .96], h = .72 + n * .1 + put * .07;
      const k = kisit((acik - .628) * 60, 0, 1); if (k > 0) { const [d, t] = orgu(u, v, 18, 7, (put - .5) * .05), b = .62 + t * .35 + put * .2; r = [0,1,2].map(i => r[i]*(1-k) + (d ? [156,112,90][i]*b : 128 + put * 30)*k); h = h * (1-k) + k * (.3 + d * .22 + put * .06); }
      const catlak = Math.abs(fbm(u, v, 6, 35) - .5); if (catlak < .0045 && gur(u, v, 5, 36) > .55) { r = r.map(c => c * .66); h -= .2; } const alt = kisit(1 - Math.abs(acik - .622) * 90, 0, 1); return [...r.map(c => c * (1 - alt * .16)), h * 255]; },
    (u, v) => { const n = fbm(u, v, 5, 3), i = gur(u, v, 64, 9), d = Math.sin((v * 12 + fbm(u, v, 3, 5) * 4) * 6.283) * 5, t = gur(u, v, 170, 10), l = fbm(u, v, 14, 19); const g = 172 + n * 62 + i * 14 + d + t * 22 + l * 20; return [g, g, g, (n * .35 + l * .3 + i * .2 + t * .2) * 255]; },
    (u, v) => { const n = fbm(u, v, 8, 17), q = fbm(u, v, 40, 18), [d, t] = orgu(u, v, 8, 4, (q - .5) * .07), yos = kisit((fbm(u, v, 5, 27) - .56) * 6, 0, 1), g = (d * (128 + t * 84) + (1 - d) * 84) * (.66 + n * .42 + q * .26); return [g * (1 + t * .05 - yos * .1), g * (1 - yos * .03), g * (.98 - yos * .16), (d * (.55 + t * .16) + q * .22 + n * .1) * 255]; },
    (u, v) => { // sandik
      const n = gur(u, v, 6, 21) * .2 + gur2(u, v, 5, 110, 23) * .3 + gur2(u, v, 12, 200, 24) * .16 - .06, p = (v * 5) % 1, e = Math.min(u, 1-u, v, 1-v), capraz = Math.abs(u - v) < .07; let g = .72 + n;
      if (e < .1 || capraz) g += .16; else if (p < .05) g *= .45; if ((e > .1 && e < .115) || Math.abs(Math.abs(u - v) - .075) < .008) g *= .5; return [158*g, 121*g, 82*g, (g * .55 + (e < .1 || capraz ? .3 : 0)) * 255]; },
    (u, v) => { const y = v * 8, r = Math.floor(y), x = (u * 10 + (r % 2) * .5) % 1, f = y - r, g = (150 + Math.sin(x * 3.1416) * 95) * (.55 + f * .5) * (.88 + kars(Math.floor(u*10+(r%2)*.5) % 10, r, 5) * .2); return [g, g, g]; },
    (u, v) => { const x = (u * 12) % 1, g = (x < .5 ? 238 : 182) - (Math.abs(x - .5) < .08 ? 55 : 0) - (Math.min(v, 1 - v) < .035 ? 70 : 0) - kisit((fbm(u, v, 5, 41) - .62) * 5, 0, 1) * 70; return [g, g, g]; },
    (u, v) => { // panjurlu pencere
      const e = Math.min(u, 1-u, v, 1-v); if (e < .05) return [225, 218, 205];
      if (u < .27 || u > .73) { const s = (v * 14) % 1; const g = s < .22 ? .5 : 1; return [62*g, 118*g, 142*g]; }
      if (Math.abs(u - .5) < .02 || Math.abs(v - .5) < .02) return [220, 214, 200]; const g = 26 + (u + v) * 30 + (Math.abs(u - v * .7 - .1) < .06 ? 40 : 0); return [g*.8, g*1.05, g*1.25]; },
    (u, v) => { const e = Math.min(u, 1-u, 1-v); if (e < .07) return [190, 180, 165]; const p = (u * 6) % 1, g = p < .07 ? .4 : .8 + gur(u, v, 24, 51) * .3; if (Math.hypot(u - .8, (v - .45) * 2) < .045) return [235, 200, 110]; return [118*g, 78*g, 52*g]; },
    (u, v) => { const g = fbm(u, v, 4, 61) * 255; return [g, g, g]; },
    (u, v) => { const g = 170 + gur(u, v, 32, 71) * 85; return [g, g, g]; }
  ];
  let o = 0;
  for (let k = 0; k < KAT; k++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const c = cizim[k]((x + .5) / N, (y + .5) / N); veri[o++] = kisit(c[0], 0, 255); veri[o++] = kisit(c[1], 0, 255); veri[o++] = kisit(c[2], 0, 255); veri[o++] = kisit(c[3] === undefined ? c[1] : c[3], 0, 255);
  }
  return { N, KAT, veri };
}

// ---------- shader'lar ----------
const ORTAK = `#version 300 es
precision highp float; precision highp sampler2DArray; precision highp sampler2DShadow;
uniform sampler2DArray T; uniform sampler2DShadow G,G2; uniform mat4 SM,SM2; uniform vec3 GOZ,GUNES,ISIK,GOK,YER,UFUK; uniform float SIS;
out vec4 cik;
float golge(vec3 p,vec3 n){ vec3 s=(SM*vec4(p+n*.07,1.)).xyz*.5+.5; if(s.z>1.||s.x<0.||s.x>1.||s.y<0.||s.y>1.) return 1.; s.z-=.0012; float e=.6/2048.;
 return .25*(texture(G,s+vec3(e,e,0))+texture(G,s+vec3(-e,e,0))+texture(G,s+vec3(e,-e,0))+texture(G,s+vec3(-e,-e,0))); }
float golge2(vec3 p,vec3 n){ vec3 s=(SM2*vec4(p+n*.02,1.)).xyz*.5+.5; float k=max(abs(s.x-.5),abs(s.y-.5)); if(k>.495||s.z>1.) return 1.; s.z-=.0004; float e=.9/1024.;
 return mix(.25*(texture(G2,s+vec3(e,e,0))+texture(G2,s+vec3(-e,e,0))+texture(G2,s+vec3(e,-e,0))+texture(G2,s+vec3(-e,-e,0))),1.,smoothstep(.42,.495,k)); }
vec3 soldur(vec3 c){ return mix(vec3(dot(c,vec3(.3,.59,.11))),c,.8); }
vec3 isikla(vec3 a,vec3 n,vec3 p,float ao){ float d=max(dot(n,GUNES),0.); if(d>0.) d*=golge(p,n)*golge2(p,n); return a*(mix(YER,GOK,n.y*.5+.5)*ao+ISIK*d*mix(.75,1.,ao)); }
vec3 son(vec3 c,vec3 p){ c=mix(c,UFUK*UFUK,1.-exp(-max(length(p-GOZ)-8.,0.)*SIS)); c*=.8; c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14); return soldur(pow(clamp(c,0.,1.),vec3(.4545))); }
`;
const VS_DUNYA = `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec3 u; layout(location=3) in vec4 r;
uniform mat4 VP; out vec3 vP,vN,vU; out vec4 vR; void main(){ vP=p; vN=n; vU=u; vR=r; gl_Position=VP*vec4(p,1.); }`;
const FS_DUNYA = ORTAK + `in vec3 vP,vN,vU; in vec4 vR;
vec3 kabart(vec3 n,float h,float k){ vec3 x=dFdx(vP),y=dFdy(vP),a=cross(y,n),b=cross(n,x); float d=dot(x,a); return normalize(abs(d)*n-k*sign(d)*(dFdx(h)*a+dFdy(h)*b)); }
void main(){ float kat=floor(vU.z+.5),uz=length(vP-GOZ); vec4 t4=texture(T,vec3(vU.xy,kat)); vec3 t=t4.rgb; float ince=texture(T,vec3(vU.xy*5.3,9.)).r; float b=texture(T,vec3(vP.xz*.021+vP.y*.013,8.)).r; vec3 a=t*vR.rgb; a*=a*(.58+b*.72)*(.55+ince*.55); if(abs(vN.y)<.5) a*=mix(.62+b*.3,1.,smoothstep(0.,1.5+b,vP.y)); vec3 n=kabart(normalize(vN),t4.a*.034+ince*.007,1.25*(1.-smoothstep(10.,34.,uz))); vec3 c=isikla(a,n,vP,vR.a); vec3 h=normalize(normalize(GOZ-vP)+GUNES); if(kat==5.) c+=ISIK*.12*pow(max(dot(n,h),0.),24.); if(kat==1.) c+=ISIK*.05*pow(max(dot(n,h),0.),12.)*golge(vP,n); cik=vec4(son(c,vP),1.); }`;
// Dikkat: shader'larda flat kullanma; iOS 18.5 oncesi iPhone'da 3B cizimi cokertiyor (WebKit 286297)
const VS_PARCA = `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=4) in vec4 a; layout(location=5) in vec4 b; layout(location=6) in vec4 c; layout(location=7) in vec4 r;
uniform mat4 VP; out vec3 vP,vN,vL; out vec4 vR;
void main(){ vec4 q=vec4(p,1.); vP=vec3(dot(a,q),dot(b,q),dot(c,q)); vec3 l=vec3(a.x*a.x+b.x*b.x+c.x*c.x,a.y*a.y+b.y*b.y+c.y*c.y,a.z*a.z+b.z*b.z+c.z*c.z)+1e-9;
 vec3 m=n/l; vN=vec3(dot(a.xyz,m),dot(b.xyz,m),dot(c.xyz,m)); vL=r.a>3.5&&r.a<4.5?p:p*sqrt(l); vR=r; gl_Position=VP*vec4(vP,1.); }`;
// Silah desenleri (bilgisayar surumundeki liste): ad, renk, ikinci renk, isik, [isik gucu, puruz, olcek, akis], desen turu
const DESEN = [
  ["Standart"],
  ["Köz", [.025,.02,.02], [.12,.035,.015], [1,.25,.03], [9,.75,7,.12], 0], ["Kristal", [.35,.62,.75], [.75,.9,.95], [.15,.75,1], [3,.12,5,0], 0], ["Obsidyen", [.008,.006,.014], [.03,.015,.06], [.5,.12,1], [7,.1,3.5,.05], 0],
  ["Bakır Çark", [.42,.15,.05], [.5,.32,.09], [1,.7,.2], [.6,.32,9,0], 0], ["Kutup Işığı", [.01,.03,.09], [.02,.16,.16], [.1,1,.5], [6,.22,2.5,.35], 0], ["Kaplan", [.75,.22,.02], [.012,.01,.01], [1,.42,.04], [.5,.4,6,0], 1],
  ["Petek", [.7,.42,.02], [.02,.016,.01], [1,.8,.05], [2,.3,7,0], 2], ["Dijital", [.03,.07,.03], [.12,.2,.06], [.35,1,.15], [3,.5,8,0], 3], ["Dalga", [.01,.06,.2], [.4,.62,.68], [.2,.95,.85], [2,.2,5,.25], 4],
  ["Yıldız Tozu", [.008,.01,.04], [.12,.02,.16], [1,.35,.85], [9,.18,8,.1], 5], ["Ejder", [.35,.012,.01], [.03,.005,.006], [1,.07,.03], [5,.25,8,0], 6]
];
// Tur: 0 duz, 1 parlak, 2 kamuflaj, 3 metal, 4 yer golgesi, 6 dusman, 7 dost
const FS_PARCA = ORTAK + `in vec3 vP,vN,vL; in vec4 vR; uniform vec4 DS[48]; uniform float ZAMAN;
float hs(vec3 p){ p=fract(p*.1031); p+=dot(p,p.yzx+33.33); return fract((p.x+p.y)*p.z); }
float ns(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z); }
vec2 desen(vec2 q,float tur,float olc,float mv){ vec2 r=q*olc*.06; float m,e=0.;
 if(tur>5.5){ vec2 p=r*1.5; float s=floor(p.y),y=p.y-s,f=fract(p.x+.5*mod(s,2.))-.5,d=length(vec2(f,y*.5)); if(d>=.5) d=length(vec2(abs(f)-.5,(y-1.)*.5)); m=smoothstep(.12,.48,d); e=smoothstep(.43,.49,d)*.7; }
 else if(tur>4.5){ vec2 p=r*2.,c=floor(p); float a=hs(vec3(c,2)); vec2 o=.25+.5*vec2(hs(vec3(c,4)),hs(vec3(c,6))); m=smoothstep(.35,.75,ns(vec3(r*.5,mv+3.))); e=(1.-smoothstep(.02,.05+.13*a,length(fract(p)-o)))*step(.45,a)*(.65+.35*sin(mv*20.+a*40.)); }
 else if(tur>3.5){ float v=.5+.5*sin((r.y*1.1+ns(vec3(r*.8,mv))*3.)*6.2832); m=smoothstep(.55,.8,v); e=clamp(1.-abs(v-.62)*14.,0.,1.)*.6; }
 else if(tur>2.5){ vec2 c=floor(r*2.5); float n=ns(vec3(c*.42,3))*.75+hs(vec3(c,8))*.25; m=n>.62?1.:(n>.45?.45:0.); e=step(.93,hs(vec3(c,12))); }
 else if(tur>1.5){ vec2 s=vec2(1.,1.7320508),a=(fract(r/s)-.5)*s,b=(fract(r/s+.5)-.5)*s,g=dot(a,a)<dot(b,b)?a:b; float d=max(abs(g.x),abs(g.x)*.5+abs(g.y)*.8660254); m=smoothstep(.38,.42,d); e=smoothstep(.455,.485,d)*.7; }
 else if(tur>.5){ float v=.5+.5*sin((r.x*.9+r.y*.35+(ns(vec3(r*1.3,3))-.5)*1.8)*6.2832); m=smoothstep(.58,.68,v+(ns(vec3(r*.9,9))-.5)*.35); }
 else { float p=ns(vec3(q*olc*.045,mv+3.))*.6+ns(vec3(q*olc*.11,mv+9.))*.4; m=smoothstep(.38,.62,p); e=clamp(1.-abs(p-.5)*16.,0.,1.); }
 return vec2(m,e); }
void main(){ float k=floor(vR.a+.5); vec3 n=normalize(vN), g=normalize(GOZ-vP), a=vR.rgb*vR.rgb;
 if(k==1.){ cik=vec4(vR.rgb,1.); return; }
 if(k==4.){ cik=vec4(0.,0.,0.,.34*smoothstep(.5,.05,length(vL.xz))); return; }
 vec3 parilti=vec3(0.); float cila=1.;
 if(k>9.){ int d=int(mod(k-10.,20.))*4; float bol=floor((k-10.)/20.); vec4 A=DS[d],B=DS[d+1],C=DS[d+2],P=DS[d+3]; vec3 ln=abs(cross(dFdx(vL),dFdy(vL))); vec2 q=(ln.x>ln.y&&ln.x>ln.z?vL.zy:ln.y>ln.z?vL.zx:vL.xy)*100.+200.;
  if(bol==1.){ a=B.rgb*.3+.004; k=0.; } else { vec2 m=desen(q,A.w,P.z,ZAMAN*P.w); a=mix(A.rgb,B.rgb,m.x); if(bol==2.) a=mix(a,vec3(.2),.3); parilti=C.rgb*m.y*P.x*.16; k=3.; cila=mix(.95,.45,P.y); } }
 else if(k!=3.){ float w=k==0.?0.:1.; vec2 q=vL.xy+vL.z*vec2(.83,.41); if(w>0.){ float d=texture(T,vec3(q*1.9,8.)).r,e=texture(T,vec3(q*2.7+.37,8.)).r; a*=mix(mix(1.,.74,smoothstep(.5,.53,d)),1.14,smoothstep(.55,.58,e)); }
  float doku=texture(T,vec3(q*11.,9.)).r, kiv=texture(T,vec3(q*vec2(1.6,3.4),8.)).r*w; a*=.68+.42*doku;
  vec3 x=dFdx(vP),y=dFdy(vP),r1=cross(y,n),r2=cross(n,x); float h=kiv*.026+doku*.0012,dt=dot(x,r1); n=normalize(abs(dt)*n-(1.-smoothstep(6.,22.,length(vP-GOZ)))*sign(dt)*(dFdx(h)*r1+dFdy(h)*r2)); a*=mix(.72,1.05,n.y*.5+.5); }
 vec3 h=normalize(g+GUNES); float asin=0.,kir=texture(T,vec3((vL.xy+vL.z*vec2(.83,.41))*7.,8.)).r;
 if(k==3.||k==0.){ float yak=1.-smoothstep(2.,7.,length(vP-GOZ)), eg=length(fwidth(vN))/(length(fwidth(vP))+1e-5); asin=smoothstep(25.,140.,eg)*smoothstep(.38,.62,kir)*yak*(k==3.?1.:.35); a=mix(a*(k==3.?.62+.6*kir:.84+.32*kir),vec3(.3,.29,.27),asin*.75); }
 vec3 c=isikla(a,n,vP,.9);
 if(k==3.||k==0.){ float pr=(k==3.?1.:.3)*cila, fr=pow(1.-max(dot(n,g),0.),4.), sn=max(dot(n,GUNES),0.)>0.?1.:0.; vec3 y=reflect(-g,n); vec3 yan=mix(YER,GOK*1.2,smoothstep(-.35,.5,y.y)); c+=pr*(ISIK*sn*(.3+asin*.5)*pow(max(dot(n,h),0.),mix(22.,70.,kir))+yan*(.045+.45*fr)*(.5+kir)); }
 else if(k==2.||k>5.) c+=GOK*.05*pow(1.-max(dot(n,g),0.),3.);
 float kenar=pow(1.-max(dot(n,g),0.),2.5); if(k==6.) c+=vec3(.8,.12,.06)*kenar*.22; if(k==7.) c+=vec3(.08,.32,.8)*kenar*.22;
 c+=parilti; cik=vec4(son(c,vP),1.); }`;
const VS_GOK = `#version 300 es
uniform vec3 S,U,F; out vec3 d; void main(){ vec2 q=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.); d=F+S*q.x+U*q.y; gl_Position=vec4(q,1.,1.); }`;
const FS_GOK = ORTAK + `uniform vec3 UST; uniform float BULUT; in vec3 d;
void main(){ vec3 r=normalize(d); float y=max(r.y,0.); vec3 c=mix(UFUK,UST,pow(y,.55)); if(r.y>.02){ vec2 q=r.xz/(r.y+.12); float n=texture(T,vec3(q*.09,8.)).r*.65+texture(T,vec3(q*.27+.3,8.)).r*.35; c=mix(c,vec3(1.),smoothstep(.72-BULUT*.4,.9-BULUT*.3,n)*smoothstep(.02,.2,r.y)*.85); }
 float s=max(dot(r,GUNES),0.); c+=vec3(1.,.9,.7)*(pow(s,600.)+pow(s,12.)*.16); cik=vec4(soldur(c),1.); }`;
const VS_PGOLGE = `#version 300 es
layout(location=0) in vec3 p; layout(location=4) in vec4 a; layout(location=5) in vec4 b; layout(location=6) in vec4 c;
uniform mat4 VP; void main(){ vec4 q=vec4(p,1.); gl_Position=VP*vec4(dot(a,q),dot(b,q),dot(c,q),1.); }`;
const VS_GOLGE = `#version 300 es
layout(location=0) in vec3 p; uniform mat4 VP; void main(){ gl_Position=VP*vec4(p,1.); }`;
const FS_GOLGE = `#version 300 es
precision highp float; void main(){}`;

class Motor {
  constructor(tuval) {
    const gl = this.gl = tuval.getContext("webgl2");
    if (!gl) throw new Error("webgl2");
    this.tuval = tuval; this.kalite = 1;
    this.dunya = this.program(VS_DUNYA, FS_DUNYA); this.parca = this.program(VS_PARCA, FS_PARCA);
    this.desenYukle(this.parca); this.desen = 0;
    this.gok = this.program(VS_GOK, FS_GOK); this.golge = this.program(VS_GOLGE, FS_GOLGE); this.pgolge = this.program(VS_PGOLGE, FS_GOLGE);
    const d = dokuUret(), t = this.doku = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, t); gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 10, gl.RGBA8, d.N, d.N, d.KAT);
    gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, 0, d.N, d.N, d.KAT, gl.RGBA, gl.UNSIGNED_BYTE, d.veri); gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    const an = gl.getExtension("EXT_texture_filter_anisotropic"); if (an) gl.texParameterf(gl.TEXTURE_2D_ARRAY, an.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    [this.golgeDoku, this.fbo] = this.golgeYap(2048); [this.golgeDoku2, this.fbo2] = this.golgeYap(1024); // sabit harita + hareketli askerler
    this.bosVao = gl.createVertexArray();
    this.yigin = { kutu: this.sekil(kutuSekli()), top: this.sekil(topSekli()), boru: this.sekil(boruSekli()), uzuv: this.sekil(uzuvSekli()), yumusak: this.sekil(kureselKutu(4, .5)), leke: this.sekil(kutuSekli()) };
  }
  desenYukle(p) { const ds = new Float32Array(192); DESEN.forEach((d, i) => { if (i) ds.set([...d[1], d[5], ...d[2], 0, ...d[3], 0, ...d[4]], i * 16); }); this.gl.useProgram(p.p); this.gl.uniform4fv(p.u["DS[0]"], ds); }
  golgeYap(B) {
    const gl = this.gl, doku = gl.createTexture(), fbo = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, doku); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, B, B);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, doku, 0);
    gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null); return [doku, fbo];
  }
  program(vs, fs) {
    const gl = this.gl, p = gl.createProgram();
    for (const [t, k] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const s = gl.createShader(t); gl.shaderSource(s, k); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || "shader"); gl.attachShader(p, s); }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || "program");
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); }
    gl.useProgram(p); if (u.T) gl.uniform1i(u.T, 0); if (u.G) gl.uniform1i(u.G, 1); if (u.G2) gl.uniform1i(u.G2, 2); return { p, u };
  }
  sekil(v) {
    const gl = this.gl, vao = gl.createVertexArray(), b = gl.createBuffer(), k = gl.createBuffer(), EN = 3000, veri = new Float32Array(EN * 16);
    gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW);
    for (const i of [0, 1]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 24, i * 12); }
    gl.bindBuffer(gl.ARRAY_BUFFER, k); gl.bufferData(gl.ARRAY_BUFFER, veri.byteLength, gl.DYNAMIC_DRAW);
    for (let i = 0; i < 4; i++) { gl.enableVertexAttribArray(4 + i); gl.vertexAttribPointer(4 + i, 4, gl.FLOAT, false, 64, i * 16); gl.vertexAttribDivisor(4 + i, 1); }
    gl.bindVertexArray(null); return { vao, k, veri, n: 0, kose: v.length / 6, EN };
  }
  ekle(ad, m, r, tur) {
    if (this.desen && tur !== 1 && !(r[0] < .4 && r[2] > .8)) tur = 10 + this.desen + (r[0] < .16 ? 20 : tur === 3 && r[0] < .31 ? 40 : 0); // desenli silahin parcasi: govde, plastik, celik
    const y = this.yigin[ad]; if (y.n >= y.EN) return; const o = y.n++ * 16, v = y.veri;
    for (let i = 0; i < 12; i++) v[o + i] = m[i]; v[o+12] = r[0]; v[o+13] = r[1]; v[o+14] = r[2]; v[o+15] = tur;
  }
  haritaKur(h) {
    const gl = this.gl, { v, parca } = haritaOrgu(h); this.tema = h.tema; this.hParca = parca;
    if (this.hVao) { gl.deleteVertexArray(this.hVao); gl.deleteBuffer(this.hBuf); }
    this.hVao = gl.createVertexArray(); this.hBuf = gl.createBuffer(); this.hKose = v.length / 13;
    gl.bindVertexArray(this.hVao); gl.bindBuffer(gl.ARRAY_BUFFER, this.hBuf); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW);
    [[0,3,0],[1,3,12],[2,3,24],[3,4,36]].forEach(([i, n, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 52, o); });
    // Harita kipirdamaz: golgesi bir kez cizilir
    const L = Math.hypot(...h.tema.gunes), g = this.gunes = h.tema.gunes.map(x => x / L), f = g.map(x => -x), s0 = [-f[2], 0, f[0]], sl = Math.hypot(...s0), s = s0.map(x => x / sl);
    const u = [s[1]*f[2]-s[2]*f[1], s[2]*f[0]-s[0]*f[2], s[0]*f[1]-s[1]*f[0]], ic = (a, b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2]; this.isikYon = { s, u, f, g };
    const kos = []; for (const x of [-1, h.w * HUCRE + 1]) for (const y of [0, 14]) for (const z of [-1, h.h * HUCRE + 1]) kos.push([x, y, z]); // golge alani haritaya tam oturur
    const ara = e => { const d = kos.map(p => ic(p, e)), a = Math.min(...d), b = Math.max(...d); return [(a + b) / 2, (b - a) / 2]; }, [cs, rs] = ara(s), [cu, ru] = ara(u), [cg, rg] = ara(g), goz = [0,1,2].map(i => s[i]*cs + u[i]*cu + g[i]*(cg + rg + 1));
    this.SM = mat4Carp([1/rs,0,0,0, 0,1/ru,0,0, 0,0,-1/(rg+1),0, 0,0,-1,1], bakis(goz, s, u, f));
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo); gl.viewport(0, 0, 2048, 2048); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.useProgram(this.golge.p); gl.uniformMatrix4fv(this.golge.u.VP, false, this.SM); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3); gl.drawArrays(gl.TRIANGLES, 0, this.hKose); gl.disable(gl.POLYGON_OFFSET_FILL);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindVertexArray(null);
  }
  // Yalnizca kameranin gordugu harita parcalari cizilir
  haritaCiz(kam, oran) {
    const gl = this.gl, tx = kam.tanY * oran, c = 1 / Math.hypot(1, tx), si = tx * c; let ilk = -1, son = 0;
    for (const p of this.hParca) {
      if (p.r) { const dx = p.x - kam.goz[0], dy = 4 - kam.goz[1], dz = p.z - kam.goz[2], z = dx*kam.f[0] + dy*kam.f[1] + dz*kam.f[2], x = Math.abs(dx*kam.s[0] + dz*kam.s[2]); if (z < -p.r || x * c - z * si > p.r) continue; }
      if (p.ilk === son && ilk >= 0) { son += p.adet; continue; } if (ilk >= 0) gl.drawArrays(gl.TRIANGLES, ilk, son - ilk); ilk = p.ilk; son = p.ilk + p.adet;
    }
    if (ilk >= 0) gl.drawArrays(gl.TRIANGLES, ilk, son - ilk);
  }
  boyutla(w, h) {
    const o = Math.min(devicePixelRatio || 1, 2) * this.kalite, W = Math.max(2, w * o | 0), H = Math.max(2, h * o | 0);
    if (this.tuval.width !== W || this.tuval.height !== H) { this.tuval.width = W; this.tuval.height = H; }
  }
  hazirla(p, VP, goz) {
    const gl = this.gl, u = p.u, t = this.tema; gl.useProgram(p.p);
    if (u.VP) gl.uniformMatrix4fv(u.VP, false, VP); if (u.SM) gl.uniformMatrix4fv(u.SM, false, this.SM); if (u.SM2) gl.uniformMatrix4fv(u.SM2, false, this.SM2);
    const v = (n, x) => { if (u[n]) gl.uniform3fv(u[n], x); }; v("GOZ", goz); v("GUNES", this.gunes); v("ISIK", t.isik); v("GOK", t.gok); v("YER", t.yer); v("UFUK", t.ufuk); v("UST", t.ust);
    if (u.SIS) gl.uniform1f(u.SIS, t.sis); if (u.BULUT) gl.uniform1f(u.BULUT, t.bulut); if (u.ZAMAN) gl.uniform1f(u.ZAMAN, performance.now() / 1000 % 600);
  }
  yukle(adlar) { const gl = this.gl; for (const ad of adlar) { const y = this.yigin[ad]; if (y.n) { gl.bindBuffer(gl.ARRAY_BUFFER, y.k); gl.bufferSubData(gl.ARRAY_BUFFER, 0, y.veri, 0, y.n * 16); } } }
  // Askerlerin golgesi: oyuncunun cevresindeki alan her karede yeniden cizilir
  askerGolgesi(kam) {
    const gl = this.gl, { s, u, f, g } = this.isikYon, R = 13, tx = 2 * R / 1024, ic = (a, b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2], o = [kam.goz[0] + kam.f[0] * 9, 1, kam.goz[2] + kam.f[2] * 9];
    for (const e of [s, u]) { const d = ic(o, e), k = Math.round(d / tx) * tx - d; for (let i = 0; i < 3; i++) o[i] += e[i] * k; }
    this.SM2 = mat4Carp([1/R,0,0,0, 0,1/R,0,0, 0,0,-1/30,0, 0,0,-1,1], bakis(o.map((x, i) => x + g[i] * 30), s, u, f));
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo2); gl.viewport(0, 0, 1024, 1024); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(this.pgolge.p); gl.uniformMatrix4fv(this.pgolge.u.VP, false, this.SM2); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 2);
    if (this.kalite > .62) for (const ad of PARCALAR) { const y = this.yigin[ad]; if (y.n) { gl.bindVertexArray(y.vao); gl.drawArraysInstanced(gl.TRIANGLES, 0, y.kose, y.n); } }
    if (this.kalite > .62) this.modeller(true, this.SM2); gl.disable(gl.POLYGON_OFFSET_FILL); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  kopyalar(VP, goz, adlar) {
    const gl = this.gl; this.hazirla(this.parca, VP, goz);
    for (const ad of adlar) { const y = this.yigin[ad]; if (!y.n) continue; gl.bindVertexArray(y.vao); gl.drawArraysInstanced(gl.TRIANGLES, 0, y.kose, y.n); y.n = 0; }
    gl.bindVertexArray(null);
  }
  modeller(...a) { if (this.askerler) this.askerler(...a); if (this.silahlar) this.silahlar(...a); }
  // kam: goz, s, u, f, tanY. elCiz: elde tutulan silahi yigina ekler
  ciz(kam, sahne, elCiz) {
    const gl = this.gl, W = this.tuval.width, H = this.tuval.height, oran = W / H, V = bakis(kam.goz, kam.s, kam.u, kam.f);
    const VP = mat4Carp(perspektif(kam.tanY, oran, .06, 360), V);
    gl.disable(gl.BLEND); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, null); sahne(); this.yukle([...PARCALAR, "leke"]); this.askerGolgesi(kam); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, this.golgeDoku2);
    gl.viewport(0, 0, W, H); gl.disable(gl.CULL_FACE); gl.depthMask(true); if (kam.sade) { gl.clearColor(...kam.sade, 1); gl.clear(gl.COLOR_BUFFER_BIT); } gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.doku); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.golgeDoku);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
    if (!kam.sade) { this.hazirla(this.dunya, VP, kam.goz); gl.bindVertexArray(this.hVao); this.haritaCiz(kam, oran); }
    this.kopyalar(VP, kam.goz, PARCALAR); this.modeller(false, VP, kam.goz, true); if (kam.sade) return;
    this.hazirla(this.gok, VP, kam.goz); const g = this.gok.u; gl.uniform3fv(g.S, kam.s.map(x => x * kam.tanY * oran)); gl.uniform3fv(g.U, kam.u.map(x => x * kam.tanY)); gl.uniform3fv(g.F, kam.f);
    gl.bindVertexArray(this.bosVao); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); this.kopyalar(VP, kam.goz, ["leke"]); gl.depthMask(true); gl.disable(gl.BLEND);
    if (elCiz) { gl.clear(gl.DEPTH_BUFFER_BIT); elCiz(); this.yukle(PARCALAR); const VE = mat4Carp(perspektif(.52, oran, .01, 10), V); this.kopyalar(VE, kam.goz, PARCALAR); this.modeller(false, VE, kam.goz, true); }
  }
}

// ---------- temel sekiller ----------
const PARCALAR = ["kutu", "top", "boru", "uzuv", "yumusak"];
// Kol, bacak ve parmak: ustte kalin, uca dogru incelen yuvarlak govde
function uzuvSekli() {
  const P = [[0,0],[.015,.3],[.05,.42],[.13,.485],[.3,.5],[.5,.47],[.7,.425],[.87,.385],[.95,.32],[.985,.2],[1,0]], o = [], N = 12;
  const n = P.map((p, i) => { const a = P[Math.max(0, i-1)], b = P[Math.min(P.length-1, i+1)], y = b[0]-a[0], r = b[1]-a[1], L = Math.hypot(y, r); return i === 0 ? [0,-1] : i === P.length-1 ? [0,1] : [y/L, -r/L]; });
  const k = (i, a) => [Math.cos(a)*P[i][1], P[i][0]-.5, Math.sin(a)*P[i][1], Math.cos(a)*n[i][0], n[i][1], Math.sin(a)*n[i][0]];
  for (let i = 0; i < P.length-1; i++) for (let j = 0; j < N; j++) { const a = j/N*6.2832, b = (j+1)/N*6.2832; o.push(...k(i,a), ...k(i,b), ...k(i+1,b), ...k(i,a), ...k(i+1,b), ...k(i+1,a)); }
  return new Float32Array(o);
}
function kureselKutu(N, ic) {
  const o = [], yuz = [[[1,0,0],[0,1,0],[0,0,1]],[[-1,0,0],[0,0,1],[0,1,0]],[[0,1,0],[0,0,1],[1,0,0]],[[0,-1,0],[1,0,0],[0,0,1]],[[0,0,1],[1,0,0],[0,1,0]],[[0,0,-1],[0,1,0],[1,0,0]]];
  for (const [n, a, b] of yuz) {
    const p = (i, j) => { const u = i / N * 2 - 1, v = j / N * 2 - 1, q = [0,1,2].map(k => n[k] + a[k] * u + b[k] * v), c = q.map(x => kisit(x, -ic, ic)), d = q.map((x, k) => x - c[k]), L = Math.hypot(...d) || 1; return [...c.map((x, k) => (x + d[k] / L * (1 - ic)) / 2), ...d.map(x => x / L)]; };
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) o.push(...p(i,j), ...p(i+1,j), ...p(i+1,j+1), ...p(i,j), ...p(i+1,j+1), ...p(i,j+1));
  }
  return new Float32Array(o);
}
function kutuSekli() {
  // Kose cizgileri kenara yakin durur: yuzler duz, kenarlar hafif yuvarlak
  const o = [], K = [-1, -.84, .84, 1], ic = .84;
  for (let e = 0; e < 3; e++) for (const yon of [-1, 1]) {
    const p = (i, j) => { const q = [0,0,0]; q[e] = yon; q[(e+1)%3] = K[i]; q[(e+2)%3] = K[j]; const c = q.map(x => kisit(x, -ic, ic)), d = q.map((x, k) => x - c[k]), L = Math.hypot(...d) || 1; return [...c.map((x, k) => (x + d[k] / L * (1 - ic)) / 2), ...d.map(x => x / L)]; };
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o.push(...p(i,j), ...p(i+1,j), ...p(i+1,j+1), ...p(i,j), ...p(i+1,j+1), ...p(i,j+1));
  }
  return new Float32Array(o);
}
const topSekli = () => kureselKutu(5, 0);
function boruSekli() {
  const o = [], N = 12;
  for (let i = 0; i < N; i++) {
    const a = i / N * 6.2832, b = (i + 1) / N * 6.2832, A = [Math.cos(a), Math.sin(a)], B = [Math.cos(b), Math.sin(b)];
    const k = (q, y) => [q[0]/2, y, q[1]/2, q[0], 0, q[1]], t = (q, y) => [q ? q[0]/2 : 0, y, q ? q[1]/2 : 0, 0, y * 2, 0];
    o.push(...k(A,-.5), ...k(B,-.5), ...k(B,.5), ...k(A,-.5), ...k(B,.5), ...k(A,.5)); for (const y of [-.5, .5]) o.push(...t(null,y), ...t(A,y), ...t(B,y));
  }
  return new Float32Array(o);
}

// ---------- harita orgusu ----------
function haritaOrgu(h) {
  const t = h.tema, o = [], H = HUCRE, W = h.w, D = h.h; let tohum = 7; const ras = () => (tohum = (tohum * 16807) % 2147483647) / 2147483647;
  const v = (p, n, u, w, k, r, a) => o.push(p[0], p[1], p[2], n[0], n[1], n[2], u, w, k, r[0], r[1], r[2], a);
  const dort = (p, n, uv, k, r, ao) => { for (const i of [0,1,2,0,2,3]) v(p[i], n, uv[i][0], uv[i][1], k, r, ao[i]); };
  const DUZ = [1,1,1,1], TAM = [[0,0],[1,0],[1,1],[0,1]];
  const kutu = (x0, y0, z0, x1, y1, z1, k, r, m) => {
    const g = (a, b, c, d) => m ? [[a/m,c/m],[b/m,c/m],[b/m,d/m],[a/m,d/m]] : TAM;
    dort([[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0]],[0,0,-1],g(x0,x1,y0,y1),k,r,DUZ); dort([[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],[0,0,1],g(x0,x1,y0,y1),k,r,DUZ);
    dort([[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]],[-1,0,0],g(z0,z1,y0,y1),k,r,DUZ); dort([[x1,y0,z0],[x1,y0,z1],[x1,y1,z1],[x1,y1,z0]],[1,0,0],g(z0,z1,y0,y1),k,r,DUZ);
    dort([[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]],[0,1,0],g(x0,x1,z0,z1),k,r,DUZ); dort([[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]],[0,-1,0],g(x0,x1,z0,z1),k,r,DUZ);
  };
  const ucgen = (a, b, c, k, r, m) => { const e = b.map((x,i)=>x-a[i]), f = c.map((x,i)=>x-a[i]); let n = [e[1]*f[2]-e[2]*f[1], e[2]*f[0]-e[0]*f[2], e[0]*f[1]-e[1]*f[0]]; const L = Math.hypot(...n) * (n[1] < 0 ? -1 : 1) || 1; n = n.map(x => x / L); for (const p of [a,b,c]) v(p, n, (Math.abs(n[0]) > Math.abs(n[2]) ? p[2] : p[0]) / m, p[1] / m * 1.3, k, r, 1); };
  const koni = (x, y, z, R, B, n, k, r, m) => { for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832; ucgen([x+Math.cos(a)*R,y,z+Math.sin(a)*R],[x+Math.cos(b)*R,y,z+Math.sin(b)*R],[x,y+B,z],k,r,m); } };
  const TAS = t.cephe === 2 ? [.72,.74,.8] : [.86,.78,.66], MAVI = [[.25,.5,.75],[.8,.36,.24],[.85,.68,.25],[.3,.6,.5]];
  const dolu = (cx, cz) => h.yuk(cx, cz) > 1 ? 1 : 0, kose = (cx, cz) => 1 - .15 * Math.min(3, dolu(cx-1,cz-1) + dolu(cx,cz-1) + dolu(cx-1,cz) + dolu(cx,cz));
  // Uzaktaki zemin ve dag/kum tepeleri
  dort([[-240,-.05,-260],[360,-.05,-260],[360,-.05,340],[-240,-.05,340]],[0,1,0],[[0,0],[95,0],[95,95],[0,95]],1,t.agac === "vinc" ? [.2,.48,.62] : t.zemin,DUZ);
  for (let i = 0; i < 22; i++) { const a = i / 22 * 6.2832 + ras() * .2, R = 65 + Math.max(W, 30) + ras() * 45; koni(W + Math.cos(a) * R, -2, D + Math.sin(a) * R, 26 + ras() * 24, t.agac === "cam" ? 26 + ras() * 28 : 9 + ras() * 10, 9, 8, t.dag.map(x => x * 1.35), 40); }

  const parca = [], P = 10; let bas = 0; const kes = b => { const n = o.length / 13; if (n > bas) parca.push({ ...b, ilk: bas, adet: n - bas }); bas = n; }; kes({});
  for (let Z0 = 0; Z0 < D; Z0 += P) for (let X0 = 0; X0 < W; X0 += P) { for (let cz = Z0; cz < Math.min(D, Z0 + P); cz++) for (let cx = X0; cx < Math.min(W, X0 + P); cx++) {
    const c = h.harf[cz * W + cx], y = h.yuk(cx, cz), x0 = cx * H, z0 = cz * H, x1 = x0 + H, z1 = z0 + H;
    if (!y) { dort([[x0,0,z0],[x1,0,z0],[x1,0,z1],[x0,0,z1]],[0,1,0],[[x0/7,z0/7],[x1/7,z0/7],[x1/7,z1/7],[x0/7,z1/7]],1,t.zemin,[kose(cx,cz),kose(cx+1,cz),kose(cx+1,cz+1),kose(cx,cz+1)]);
      if (c === "1" || c === "2") for (const [dx, dz] of [[1,0],[-1,0],[0,1],[0,-1]]) { const n = h.harf[(cz + dz) * W + cx + dx]; if (n === c || h.yuk(cx + dx, cz + dz)) continue; const q = .09; kutu(dx > 0 ? x1 - q : x0, .005, dz > 0 ? z1 - q : z0, dx < 0 ? x0 + q : x1, .025, dz < 0 ? z0 + q : z1, 9, [1, .5, .12], 3); } // bomba alaninin cizgisi
      continue; }
    const bina = c === "#" || c === "B" || c === "K", sandik = c === "c" || c === "C", renk = MAVI[(cx * 7 + cz * 3) % 4];
    if (bina) dort([[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]],[0,1,0],[[x0/6,z0/6],[x1/6,z0/6],[x1/6,z1/6],[x0/6,z1/6]],1,t.cati,DUZ);
    if (sandik) { // sandiklar ust uste durur
      dort([[x0,0,z0],[x1,0,z0],[x1,0,z1],[x0,0,z1]],[0,1,0],TAM,1,t.zemin,[.6,.6,.6,.6]);
      for (let k = 0; k < y - .1; k += 1.1) { const p = .06; kutu(x0+p, k, z0+p, x0+.98, k+1.08, z0+.98, 3, [1,1,1]); kutu(x0+1.02, k, z0+p, x1-p, k+1.08, z0+.98, 3, [.92,.9,.88]); kutu(x0+p, k, z0+1.02, x0+.98, k+1.08, z1-p, 3, [.95,.95,.92]); kutu(x0+1.02, k, z0+1.02, x1-p, k+1.08, z1-p, 3, [1,.97,.93]); }
      if (t.agac === "cam") kutu(x0+.05, y-.03, z0+.05, x1-.05, y+.05, z1-.05, 1, t.cati, 5); continue;
    }
    if (c === "w") { dort([[x0,0,z0],[x1,0,z0],[x1,0,z1],[x0,0,z1]],[0,1,0],TAM,1,t.zemin,[.65,.65,.65,.65]); kutu(x0, 0, z0+.1, x1, y-.12, z1-.1, 2, TAS, 3); kutu(x0-.03, y-.12, z0+.04, x1+.03, y, z1-.04, 9, t.agac === "cam" ? [1.1,1.12,1.15] : TAS, 3); continue; }
    if (c === "M") { const p = .05; dort([[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]],[0,1,0],TAM,5,[renk[0]*.9,renk[1]*.9,renk[2]*.9],DUZ); }
    for (const [dx, dz] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      const alt = h.yuk(cx + dx, cz + dz); if (alt >= y - .01) continue;
      const X = dx > 0 ? x1 : dx < 0 ? x0 : 0, Z = dz > 0 ? z1 : dz < 0 ? z0 : 0, yan = dx !== 0, a = yan ? z0 : x0, b = a + H, n = [dx,0,dz];
      const p = (s, yy, d = 0) => yan ? [X + dx * d, yy, s] : [s, yy, Z + dz * d];
      if (c === "M") { dort([p(a,alt),p(b,alt),p(b,y),p(a,y)],n,TAM,5,renk,[.7,.7,1,1]); continue; }
      const kat = t.cephe, r = t.duvar, m = kat === 2 ? 3 : 5; let y0 = alt;
      while (y0 < y - .01) { const y2 = Math.min(y0 + 1.6, y), ao = q => q < .1 ? .66 : 1; dort([p(a,y0),p(b,y0),p(b,y2),p(a,y2)],n,[[a/m,y0/m],[b/m,y0/m],[b/m,y2/m],[a/m,y2/m]],kat,r,[ao(y0),ao(y0),1,1]); y0 = y2; }
      if (alt > 1.2) continue;
      const serit = (s0, s1, d, k, r2) => { const A = p(a, 0, 0), B = p(b, 0, d); kutu(Math.min(A[0],B[0]), s0, Math.min(A[2],B[2]), Math.max(A[0],B[0]), s1, Math.max(A[2],B[2]), k, r2, 3); };
      serit(0, .42, .07, 2, TAS); serit(y - .28, y + .06, .16, 9, TAS);
      const sans = ras(), orta = a + 1, levha = (s0, s1, q0, q1, k, r2) => { const A = p(s0, 0, 0), B = p(s1, 0, .06); kutu(Math.min(A[0],B[0]), q0, Math.min(A[2],B[2]), Math.max(A[0],B[0]), q1, Math.max(A[2],B[2]), k, r2); };
      if ((c === "B" || c === "K") && sans < .34) { levha(orta - .55, orta + .55, 2.9, 4.2, 6, [1,1,1]); const A = p(orta - .7, 0, 0), B = p(orta + .7, 0, .2); kutu(Math.min(A[0],B[0]), 2.76, Math.min(A[2],B[2]), Math.max(A[0],B[0]), 2.88, Math.max(A[2],B[2]), 9, TAS, 3); }
      if (c === "B" && sans > .84) levha(orta - .55, orta + .55, .02, 2.25, 7, [1,1,1]);
      if (c === "#" && sans > .9) levha(orta - .5, orta + .5, 1.6, 2.7, 6, [1,1,1]);
    }
  }
  kes({ x: (X0 + P / 2) * H, z: (Z0 + P / 2) * H, r: 16 }); }
  // Binalarin catisi: kar ya da kiremit; col evinde korkuluk
  const al = new Uint8Array(W * D);
  for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) {
    if (al[z*W+x] || !"BK".includes(h.harf[z*W+x])) continue; const T = h.harf[z*W+x]; let x2 = x, z2 = z; while (h.harf[z*W+x2+1] === T) x2++;
    while (z2 + 1 < D && [...h.harf.slice((z2+1)*W+x, (z2+1)*W+x2+1)].every(k => k === T)) z2++;
    for (let q = z; q <= z2; q++) for (let w = x; w <= x2; w++) al[q*W+w] = 1;
    const e = .35, a = x*H-e, b = (x2+1)*H+e, c = z*H-e, d = (z2+1)*H+e, y = BOY[T] + .05, en = Math.min(b-a, d-c) / 2, u = y + en * (T === "K" ? 2.1 : .55), mx = (a+b)/2, mz = (c+d)/2;
    if (t.agac === "palmiye") { const s = [t.duvar[0]*.95,t.duvar[1]*.92,t.duvar[2]*.9]; kutu(a+e,y,c+e,b-e,y+.55,c+e+.3,0,s,5); kutu(a+e,y,d-e-.3,b-e,y+.55,d-e,0,s,5); kutu(a+e,y,c+e,a+e+.3,y+.55,d-e,0,s,5); kutu(b-e-.3,y,c+e,b-e,y+.55,d-e,0,s,5); }
    else { const p1 = b-a > d-c ? [a+en,u,mz] : [mx,u,c+en], p2 = b-a > d-c ? [b-en,u,mz] : [mx,u,d-en], A=[a,y,c],B=[b,y,c],C=[b,y,d],E=[a,y,d];
      if (b-a > d-c) { ucgen(A,B,p2,t.catiKat,t.cati,3); ucgen(A,p2,p1,t.catiKat,t.cati,3); ucgen(E,C,p2,t.catiKat,t.cati,3); ucgen(E,p2,p1,t.catiKat,t.cati,3); ucgen(A,E,p1,t.catiKat,t.cati,3); ucgen(B,C,p2,t.catiKat,t.cati,3); }
      else { ucgen(A,E,p2,t.catiKat,t.cati,3); ucgen(A,p2,p1,t.catiKat,t.cati,3); ucgen(B,C,p2,t.catiKat,t.cati,3); ucgen(B,p2,p1,t.catiKat,t.cati,3); ucgen(A,B,p1,t.catiKat,t.cati,3); ucgen(E,C,p2,t.catiKat,t.cati,3); }
      if (ras() > .4) kutu(mx-.4, y, mz+en*.35, mx+.4, u+.7, mz+en*.35+.8, 2, TAS, 3); }
  }
  // Duvarin disindaki agaclar ve vincler 
  for (let i = 0; i < 26 * (W > 30 ? 2 : 1); i++) {
    const kenar = i % 4, s = ras(), x = kenar < 2 ? s * W * H : kenar === 2 ? -3 - ras() * 5 : W * H + 3 + ras() * 5, z = kenar < 2 ? (kenar ? -3 - ras() * 5 : D * H + 3 + ras() * 5) : s * D * H;
    if (t.agac === "cam") { const b = 6 + ras() * 4; kutu(x-.25,0,z-.25,x+.25,2,z+.25,7,[.8,.7,.6]); for (let k = 0; k < 4; k++) { koni(x, 1.2+k*b*.2, z, 2.5-k*.5, b*.36, 8, 9, [.2,.36,.27], 2); koni(x, 1.2+k*b*.2+b*.18, z, 1.27-k*.25, b*.185, 8, 9, [.95,1,1.05], 2); } }
    else if (t.agac === "palmiye") { const b = 6 + ras() * 3; for (let k = 0; k < 6; k++) kutu(x-.2+k*.06,k*b/6,z-.2,x+.2+k*.06,(k+1)*b/6,z+.2,9,k%2?[.62,.46,.3]:[.55,.4,.26],2);
      for (let k = 0; k < 9; k++) { const a = k/9*6.2832+s, q = (r, yy, w) => [x+.35+Math.cos(a+w)*r, b+yy, z+Math.sin(a+w)*r]; ucgen(q(.1,.1,0),q(1.5,.75,.2),q(1.5,.75,-.2),9,[.42,.62,.25],2); ucgen(q(1.5,.75,.2),q(1.5,.75,-.2),q(3,-.5,0),9,[.36,.55,.22],2); } }
    else if (i % 6 === 0) { const r = [.95,.55,.2]; kutu(x-.4,0,z-.4,x+.4,15,z+.4,9,r,2); kutu(x-6,14,z-.35,x+9,14.7,z+.35,9,r,2); kutu(x-6,12.8,z-.7,x-4,14,z+.7,9,[.5,.52,.55],2); kutu(x+6.9,8,z-.05,x+7,14,z+.05,9,[.2,.2,.2],2); }
  }
  kes({}); return { v: new Float32Array(o), parca };
}
