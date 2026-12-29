"use strict";
// Aim Peek Mobil - gercekci asker: model dosyasi (asker.bin, AYAZ/Tools/build_web_asker.py uretir), durus ve boya
// Kemikler: 0 kalca 1 govde 2 bas, sag 3 ust kol 4 on kol 5 but 6 baldir 7 ayak, sol 8..12
const GIYSI = { // uc kamuflaj rengi: zemin, leke, koyu leke
  kar: ["Kar", [.60,.63,.67], [.27,.31,.37], [.075,.085,.10]], firtina: ["Fırtına", [.27,.30,.33], [.115,.135,.16], [.036,.040,.048]],
  buz: ["Buz", [.48,.60,.70], [.09,.25,.38], [.022,.07,.13]], kizil: ["Kızıl", [.52,.49,.46], [.27,.045,.03], [.06,.022,.02]],
  orman: ["Orman", [.15,.175,.085], [.055,.08,.035], [.085,.055,.028]], col: ["Çöl", [.48,.36,.215], [.255,.165,.088], [.60,.50,.35]],
  gece: ["Gece", [.040,.044,.053], [.016,.018,.022], [.075,.08,.095]], alaca: ["Alaca", [.35,.32,.44], [.12,.07,.22], [.04,.025,.07]]
};
const KASK = { kask: ["Kask", "kask", 0], siyah: ["Siyah kask", "kask", 1], kapuson: ["Kapüşon", "kapuson", 0], golge: ["Gölge", "kapuson", 1] };
const VS_ASKER = `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec2 t; layout(location=2) in vec3 n; layout(location=3) in float ao; layout(location=4) in vec3 r; layout(location=5) in uvec2 k; layout(location=6) in float w;
uniform mat4 VP; uniform vec4 K[39]; out vec3 vP,vN,vL,vR; out float vA,vD; out float vT;
void main(){ int a=int(k.x)*3,b=int(k.y)*3; vec4 x=mix(K[a],K[b],w),y=mix(K[a+1],K[b+1],w),z=mix(K[a+2],K[b+2],w),q=vec4(p/16000.,1.);
 vP=vec3(dot(x,q),dot(y,q),dot(z,q)); vN=vec3(dot(x.xyz,n),dot(y.xyz,n),dot(z.xyz,n)); vL=q.xyz; vR=r; vA=ao; vT=t.x; vD=t.y/255.; gl_Position=VP*vec4(vP,1.); }`;
const FS_ASKER = ORTAK + `in vec3 vP,vN,vL,vR; in float vA,vD; in float vT; uniform vec3 KA,KB,KC,TK; uniform vec4 TON; uniform float KAR;
vec3 cevre(vec3 y){ return mix(YER*.55,mix(UFUK*UFUK*1.1,GOK*1.1,smoothstep(.15,.8,y.y)),smoothstep(-.12,.1,y.y)); }
void main(){ float tur=floor(vT+.5),uz=length(vP-GOZ),yak=1.-smoothstep(3.,14.,uz); vec3 n=normalize(vN),g=normalize(GOZ-vP); vec2 q=vL.xy+vL.z*vec2(.83,.41);
 vec3 a=vR*vR; float pur=vD,ince=texture(T,vec3(q*15.,9.)).r,orta=texture(T,vec3(q*4.5+.31,8.)).r; bool el=tur==4.,kumas=tur==2.||pur>.72||el;
 if(tur==2.){ float e=orta-.5,b=texture(T,vec3(q*1.45,8.)).r+e*.34,c=texture(T,vec3(q*1.9+vec2(.37,.71),8.)).r+e*.42,d=texture(T,vec3(q*3.3+vec2(.13,.53),8.)).r+e*.3;
  vec3 m=mix(KA,KB,smoothstep(.515,.53,b)); m=mix(m,KC,smoothstep(.605,.62,c)); m=mix(m,KA*1.12,smoothstep(.655,.67,d)); a=m*a; }
 else if(tur==3.) a=TK*(.3+.9*a.r);
 if(tur!=1.){ float h=kumas?orta*.0045+ince*.0011:orta*.0008; vec3 x=dFdx(vP),y=dFdy(vP),r1=cross(y,n),r2=cross(n,x); float dt=dot(x,r1); n=normalize(abs(dt)*n-yak*sign(dt)*(dFdx(h)*r1+dFdy(h)*r2)); }
 if(el){ float ip=texture(T,vec3(q*46.,9.)).r,avuc=smoothstep(.50,.60,texture(T,vec3(q*3.1+.2,8.)).r); a=mix(vec3(.052,.050,.044),vec3(.030,.029,.027),avuc)*(.45+.85*ip)*(.65+.7*orta); } else if(kumas) a*=(.74+.34*ince)*(.84+.32*orta); else if(tur!=1.) a*=.8+.4*orta;
 float kar=KAR*smoothstep(.45,.95,n.y+(orta-.5)*1.1)*smoothstep(.45,.9,vA)*(tur==1.?0.:.62); a=mix(a,vec3(.72,.77,.84),kar);
 float ao=vA*vA*.55+vA*.45; vec3 c=isikla(a,n,vP,ao); vec3 y=reflect(-g,n),h=normalize(g+GUNES); float nv=max(dot(n,g),0.),fr=pow(1.-nv,5.),s=max(dot(n,GUNES),0.)>0.?golge(vP,n)*golge2(vP,n):0.;
 if(tur==1.){ vec3 cam=mix(vec3(.01,.012,.016),TK*.22,smoothstep(1.62,1.74,vL.y)); c=cam*(GOK+ISIK*.25*s)+cevre(y)*mix(TK*.7+.12,vec3(1.),fr)*(.22+.78*fr)+ISIK*s*(pow(max(dot(n,h),0.),420.)*5.+pow(max(dot(n,h),0.),40.)*.12); }
 else if(kumas) c+=a*(GOK+ISIK*.25*s)*pow(1.-nv,3.)*.7*ao;
 else { float u=mix(90.,9.,pur); c+=(cevre(y)*(.03+.5*fr)*(1.-pur)*(.6+.8*orta)+ISIK*s*pow(max(dot(n,h),0.),u)*mix(.55,.07,pur)*(.5+orta))*ao; }
 c+=TON.rgb*TON.a*pow(1.-nv,2.6); cik=vec4(son(c,vP),1.); }`;
const VS_AGOLGE = `#version 300 es
layout(location=0) in vec3 p; layout(location=5) in uvec2 k; layout(location=6) in float w; uniform mat4 VP; uniform vec4 K[39];
void main(){ int a=int(k.x)*3,b=int(k.y)*3; vec4 q=vec4(p/16000.,1.); gl_Position=VP*vec4(dot(mix(K[a],K[b],w),q),dot(mix(K[a+1],K[b+1],w),q),dot(mix(K[a+2],K[b+2],w),q),1.); }`;

const model = { hazir: false, sira: [], veri: new Float32Array(156) };
async function modelYukle() {
  const c = await fetch("asker.bin?1"); if (!c.ok) throw new Error("asker " + c.status); const v = await c.arrayBuffer(), n = new DataView(v).getUint32(0, true), b = JSON.parse(new TextDecoder().decode(new Uint8Array(v, 4, n))), gl = motor.gl, bas = 4 + n, ib = bas + b.nokta * b.boy;
  model.p = motor.program(VS_ASKER, FS_ASKER); model.g = motor.program(VS_AGOLGE, FS_GOLGE); const vb = gl.createBuffer(), eb = gl.createBuffer(); gl.bindVertexArray(null);
  gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Uint8Array(v, bas, b.nokta * b.boy), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, eb); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint8Array(v, ib), gl.STATIC_DRAW);
  model.bolum = {}; for (const s of b.bolum) { // her bolumun noktalari kendi basindan sayilir
    const vao = gl.createVertexArray(), o = s.taban * b.boy; gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, eb);
    for (const [i, a, tip, norm, kay] of [[0,3,gl.SHORT,false,0],[1,2,gl.UNSIGNED_BYTE,false,6],[2,3,gl.BYTE,true,8],[3,1,gl.UNSIGNED_BYTE,true,11],[4,3,gl.UNSIGNED_BYTE,true,12],[6,1,gl.UNSIGNED_BYTE,true,17]]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, a, tip, norm, b.boy, o + kay); }
    gl.enableVertexAttribArray(5); gl.vertexAttribIPointer(5, 2, gl.UNSIGNED_BYTE, b.boy, o + 15); model.bolum[s.ad] = { vao, ilk: s.ilk * 2, adet: s.adet };
  }
  gl.bindVertexArray(null); model.hazir = true;
}
// Motor her geciste cagirir: golge ya da renk
Motor.prototype.askerler = function (golge, VP, goz, bosalt) {
  if (!model.sira.length) return; const gl = this.gl, p = golge ? model.g : model.p, u = p.u;
  if (golge) { gl.useProgram(p.p); gl.uniformMatrix4fv(u.VP, false, VP); } else { this.hazirla(p, VP, goz); gl.uniform1f(u.KAR, model.sira[0].elde || goz[1] > 50 || !this.tema || this.tema.agac !== "cam" ? 0 : 1); }
  for (const a of model.sira) { const b = model.bolum[a.ad], v = model.veri; for (let i = 0; i < a.K.length; i++) v.set(a.K[i], i * 12); gl.uniform4fv(u["K[0]"], v, 0, a.K.length * 12);
    if (!golge) { const r = a.boya; gl.uniform3fv(u.KA, r.g[1]); gl.uniform3fv(u.KB, r.g[2]); gl.uniform3fv(u.KC, r.g[3]); gl.uniform3fv(u.TK, r.tk); gl.uniform4fv(u.TON, r.ton); }
    gl.bindVertexArray(b.vao); gl.drawElements(gl.TRIANGLES, b.adet, gl.UNSIGNED_SHORT, b.ilk); }
  gl.bindVertexArray(null); if (bosalt) model.sira.length = 0;
};

// ---------- durus ----------
const vfark = (a, b) => [a[0]-b[0], a[1]-b[1], a[2]-b[2]], vbirim = a => { const L = Math.hypot(...a) || 1; return a.map(x => x / L); }, yonDon = (M, v) => [M[0]*v[0]+M[1]*v[1]+M[2]*v[2], M[4]*v[0]+M[5]*v[1]+M[6]*v[2], M[8]*v[0]+M[9]*v[1]+M[10]*v[2]];
const DIN = [1, -1].map(s => ({ omuz: [s*.18,1.41,.01], dirsek: [s*.365,1.2,.025], bilek: [s*.54,1.005,-.03], but: [s*.095,.91,0], diz: [s*.115,.5,-.01], ayak: [s*.13,.09,.015] }));
function enKisa(a, b) { // a yonunu b'ye goturen en kisa donus
  const c = a[0]*b[0]+a[1]*b[1]+a[2]*b[2], v = [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]], k = 1 / Math.max(.02, 1 + c);
  return [c+v[0]*v[0]*k, v[0]*v[1]*k-v[2], v[0]*v[2]*k+v[1],0, v[0]*v[1]*k+v[2], c+v[1]*v[1]*k, v[1]*v[2]*k-v[0],0, v[0]*v[2]*k-v[1], v[1]*v[2]*k+v[0], c+v[2]*v[2]*k,0];
}
// a-b kemigini p-q arasina oturtur; sabit: hangi uc yerinde kalir
function kemik(ust, a, b, p, q, uctan) { const D = carp(enKisa(vbirim(yonDon(ust, vfark(b, a))), vbirim(vfark(q, p))), [ust[0],ust[1],ust[2],0, ust[4],ust[5],ust[6],0, ust[8],ust[9],ust[10],0]), s = uctan ? b : a, h = uctan ? q : p, k = yonDon(D, s); D[3] = h[0]-k[0]; D[7] = h[1]-k[1]; D[11] = h[2]-k[2]; return D; }
const BICAK = donX(-PI / 2), sagEl = s => s === "kiymik" ? BICAK : BIRIM, sagBilek = s => topla(TUTUS[s].sag, yonDon(sagEl(s), BILEK.kabza));
const BILEK = { kabza: [.031, -.03, .082], alt: [-.027, -.045, .08] }, topla = (a, b) => [a[0]+b[0], a[1]+b[1], a[2]+b[2]], AYNA = [-1,0,0,0, 0,1,0,0, 0,0,1,0];
const TKRENK = { 2: [.05,.38,.62], 6: [.75,.07,.035], 7: [.04,.24,.80] }, TONLAR = { 2: [0,0,0,0], 6: [.85,.10,.05,.26], 7: [.05,.28,.85,.26] };
function boyaAl(k, tur) { const g = GIYSI[k.giysi] || GIYSI.kar; return { g, tk: TKRENK[tur], ton: TONLAR[tur] }; }
function askerYeni(k, tur, R0) {
  const R = R0 || kok(k), { hy, on, G } = askerParca(k), uz = k.s === "kivilcim" || k.s === "kiymik", y0 = hy - .955, L = [];
  const v = Math.min(1, Math.hypot(k.vx, k.vz) / 5), ys = Math.sin(k.yaw), yc = Math.cos(k.yaw), hz = Math.hypot(k.vx, k.vz) || 1, ile = v ? (k.vx * ys - k.vz * yc) / hz : 0, yn = v ? (k.vx * yc + k.vz * ys) / hz : 0, sek = Math.abs(Math.sin(k.faz)) * .025 * v, nef = Math.sin(zaman * 1.7 + (k.no || 0)) * .006;
  L[0] = zincir(yer(0, y0 + sek, on * .4), yer(0, .93, 0), donX(-.35 * k.eg), donY(k.poz ? .06 : .16), yer(0, -.93, 0));
  const T = L[1] = zincir(yer(0, y0 + .98 + sek + nef, on * .4), donX(-.2 * k.eg - (k.poz ? 0 : .09) + k.pitch * .3), donY(k.poz ? .08 : uz ? .1 : .46), yer(0, -.98, 0));
  const boyun = nokta(T, [0, 1.5, .005]); L[2] = zincir(yer(boyun[0] + (k.poz ? 0 : .015), boyun[1] + .108, boyun[2] - .022), donY(k.poz ? -.1 : 0), donX(k.poz ? .02 : k.pitch * .6), donZ(k.poz || uz ? 0 : -.1), yer(0, -1.685, 0));
  for (const i of [0, 1]) { // bacaklar: sag, sol
    const D = DIN[i], s = i ? -1 : 1, f = k.faz + (i ? PI : 0), ad = Math.sin(f) * .36 * v, kal = Math.max(0, Math.cos(f)) * .17 * v + (k.yerde ? 0 : .12), but = nokta(L[0], D.but), ayak = [s * (.135 + .05 * k.eg) + yn * ad, .09 + kal, -ile * ad + s * (k.poz ? .035 : .12) * (1 - v) + .03], diz = eklem(but, ayak, .411, .411, [s * .22, 0, -1]), o = 5 + i * 5;
    L[o] = kemik(BIRIM, D.but, D.diz, but, diz); L[o+1] = kemik(BIRIM, D.diz, D.ayak, diz, ayak, true); L[o+2] = zincir(yer(...ayak), donY(s * .16), donX(v ? -Math.max(0, -Math.cos(f)) * .5 * v : 0), yer(...D.ayak.map(x => -x)));
  }
  const rahat = k.poz && k.s === "kiymik", S = TUTUS[k.s], alt = S.sol && k.s !== "kivilcim" && !k.dolum, solY = S.sol ? (k.dolum ? [0, -.1, -.1] : S.sol) : null, sag = nokta(G, sagBilek(k.s)), sol = solY ? nokta(G, topla(solY, alt ? BILEK.alt : [-BILEK.kabza[0], BILEK.kabza[1], BILEK.kabza[2]])) : rahat ? [-.29, hy - .06, -.05] : [-.24, hy + .2, -.24 + on];
  [[sag, [k.poz ? .9 : .75, -1, .25]], [sol, [-.75, -1, .1]]].forEach(([el, kutup], i) => { const D = DIN[i], om = nokta(T, D.omuz), di = eklem(om, el, .281, .27, kutup), o = 3 + i * 5; L[o] = kemik(T, D.omuz, D.dirsek, om, di); L[o+1] = kemik(T, D.dirsek, D.bilek, di, el, true); });
  const uzak = ayar.hafif || Math.hypot(R[3] - goz[0], R[7] - goz[1], R[11] - goz[2]) > (k.poz ? 99 : 6.5) * (motor.kalite > .7 ? 1 : .6) ? "_uzak" : "", boya = boyaAl(k, tur), kask = KASK[k.kask] || KASK.kask, K = L.map(m => carp(R, m)), GR = carp(R, G), koy = (ad, M, b = boya) => model.sira.push({ ad: ad + uzak, K: M, boya: b });
  koy("govde", K); koy(kask[1], K, kask[2] ? { ...boya, g: GIYSI.gece } : boya); silahCiz(GR, k.s, k.parla, 0, desenNo(k)); koy("el_kabza", [zincir(GR, yer(...S.sag), sagEl(k.s))]);
  if (alt) koy("el_alt", [carp(GR, yer(...S.sol))]); else if (solY) koy("el_kabza", [zincir(GR, yer(...solY), AYNA)]); else koy("el_kabza", [zincir(R, yer(...sol), rahat ? donX(-1.25) : BIRIM, yer(.031, .02, -.08), AYNA)]);
}
// Ilk kisi: elde tutulan silahin eldivenleri ve kollari
function elYeni(M, V, K, k, solY, alt) {
  const boya = boyaAl(k, 2), S = TUTUS[k.s], koy = (ad, m) => model.sira.push({ ad, K: [m], boya, elde: true }), kol = (el, d) => { const L = Math.hypot(...vfark(el, d)), y = vbirim(vfark(el, d)), D = enKisa([0, 1, 0], y), o = L / .435; koy("kol", zincir(K, yer(...d), D, [1,0,0,0, 0,o,0,0, 0,0,1,0])); };
  koy("el_kabza", zincir(M, yer(...S.sag), sagEl(k.s))); kol(nokta(V, sagBilek(k.s)), [.27, -.42, .12]);
  if (solY) { koy(alt ? "el_alt" : "el_kabza", alt ? carp(M, yer(...solY)) : zincir(M, yer(...solY), AYNA)); kol(nokta(V, topla(solY, alt ? BILEK.alt : [-.031, -.03, .082])), [-.2, -.42, .02]); }
}

// ---------- kucuk resimler: kutulardaki kiyafet, kask ve silahlar oyunun kendisiyle cizilir ----------
const resimler = {};
function resimCek(ciz, uz, y, acik = .45) {
  const t = motor.tuval, W = 150, H = 150, o = [500, 60, 500], eg = [...goz], ek = { ...kam }; t.width = W; t.height = H; goz[0] = o[0]; goz[1] = o[1] + y; goz[2] = o[2] + uz;
  motor.ciz({ goz, s: [1,0,0], u: [0,1,0], f: [0,0,-1], tanY: acik, sade: [.085, .13, .18] }, () => ciz(yer(...o)), null); const c = el("canvas"); c.width = W; c.height = H; c.getContext("2d").drawImage(t, 0, 0); Object.assign(kam, ek); for (let i = 0; i < 3; i++) goz[i] = eg[i]; return c;
}
function resimleriCek() {
  const b = ozellik => { const k = Object.assign(yeniKisi("", 0, false), { s: "ruzgar", poz: true, giysi: "kar", kask: "kask", faz: 0, vx: 0, vz: 0, yerde: true, x: 0, y: 0, z: 0 }, ozellik); k.olu = 0; return M => askerYeni(k, 2, carp(M, donY(PI + .35))); };
  for (const g in GIYSI) resimler["giysi_" + g] = resimCek(b({ giysi: g, kask: ayar.kask }), 2.0, .92); for (const g in KASK) resimler["kask_" + g] = resimCek(b({ giysi: ayar.giysi, kask: g }), .82, 1.63);
}
// Bir silahin desenli resmi; bir kez cizilir, saklanir
function silahResmi(s, i) {
  const ad = resimAdi(s, i); if (resimler[ad] || !model.hazir) return resimler[ad]; const o = { kivilcim: .035, kiymik: .045, tipi: .12, ruzgar: .04, buzul: .235, kartopu: .05 }[s];
  return resimler[ad] = resimCek(M => silahCiz(zincir(M, donY(PI / 2), yer(0, -.05, o)), s, 0, 0, i), { buzul: 1.95, kivilcim: .5, kiymik: .5, ruzgar: 1.2 }[s] || 1.4, 0, .31);
}
