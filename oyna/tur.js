"use strict";
// Aim Peek Mobil - Rekabet: turlar, bomba kurma ve cozme. Kurallari odayi kuran (alistirmada bu telefon) isletir, digerleri izler.
const TS = { hazir: 6, oyun: 100, kurulu: 40, son: 5, kurma: 3.5, cozme: 6, yari: 6 }, EVRE = ["bekle", "hazir", "oyun", "kurulu", "son"], SEBEP = ["", "Süre bitti", "Rakip takım düştü", "Bomba patladı", "Bomba çözüldü"], ALAN = ["", "A", "B"];
let tur = null, alanHucre = [], izlenen = null;
const rek = () => ayar.mod === "rekabet", yetkili = () => !ag || ag.sahip, turDonuk = () => !!tur && tur.evre === "hazir", turVurulur = () => !tur || tur.evre === "oyun" || tur.evre === "kurulu";
const alanNo = (x, z) => "12".indexOf(harita.harf[harita.hucre(x, z)]) + 1;

function turBasla() {
  tur = rek() ? { no: 0, evre: "bekle", t: 0, sal: 0, kur: null, is: 0, p: 0, kaz: 0, seb: 0, alan: 1, bip: 0 } : null; izlenen = null;
  alanHucre = ["1", "2"].map(c => harita.bos.filter(i => harita.harf[i] === c));
}
// Kurma: saldiran takim, A ya da B alaninda. Cozme: savunan takim, bombanin yaninda
function isleyebilir(k) {
  if (!tur || k.olu || !k.yerde) return false; if (tur.evre === "oyun") return k.tk === tur.sal && alanNo(k.x, k.z) > 0;
  return tur.evre === "kurulu" && k.tk !== tur.sal && Math.hypot(k.x - tur.kur.x, k.z - tur.kur.z) < 1.9;
}
function turGec(evre, ek) { const e = { ...tur }; Object.assign(tur, { evre, t: TS[evre] || 0, is: 0, p: 0 }, ek); turOlay(e); }
function yeniTur() { const no = tur.no + 1; turGec("hazir", { no, sal: no > TS.yari ? 1 : 0, kur: null, alan: Math.random() < .5 ? 1 : 2 }); }
function turBitti(kaz, seb) { puan[kaz]++; turGec("son", { kaz, seb }); }
function turAdim(dt) {
  if (!tur || durum !== "oyun") return; tur.t = Math.max(0, tur.t - dt);
  if (tur.evre === "kurulu" && (tur.bip -= dt) <= 0) { tur.bip = Math.max(.12, tur.t / 40); const n = ses.nerede(tur.kur.x, tur.kur.z); ses.cal("ton", { guc: .5 * n.guc, sure: .07, sik: 1850, dalga: "square", pan: n.pan }); }
  if (!yetkili()) return; const n = [0, 0], c = [0, 0], sal = tur.sal; for (const k of kisiler) { n[k.tk]++; if (!k.olu) c[k.tk]++; }
  if (tur.evre === "bekle") { if (n[0] && n[1]) yeniTur(); return; }
  if (!n[0] || !n[1]) return turGec("bekle", { kur: null });
  if (tur.evre === "hazir") { if (tur.t <= 0) turGec("oyun"); return; }
  if (tur.evre === "son") { if (tur.t <= 0) Math.max(...puan) >= MOD.rekabet.hedef ? bitir() : yeniTur(); return; }
  const l = kisiler.filter(k => k.isle && isleyebilir(k)), w = l.find(k => k.no === tur.is) || l[0], kuruyor = tur.evre === "oyun";
  if (!w) tur.is = tur.p = 0; else { if (w.no !== tur.is) { tur.is = w.no; tur.p = 0; } tur.p += dt / (kuruyor ? TS.kurma : TS.cozme); if (tur.p >= 1) return kuruyor ? turGec("kurulu", { kur: { x: w.x, y: w.y, z: w.z, a: alanNo(w.x, w.z) } }) : turBitti(w.tk, 4); }
  if (!c[1 - sal]) turBitti(sal, 2); else if (kuruyor && !c[sal]) turBitti(1 - sal, 2); else if (tur.t <= 0) kuruyor ? turBitti(1 - sal, 1) : turBitti(sal, 3);
}
// Evre degisince her telefonda olanlar: dogus, yazi, ses
function turOlay(e) {
  if (tur.no !== e.no) {
    izlenen = null; giris.ates = false; for (const k of ag ? [ben] : kisiler) { k.isle = false; dog(k); k.gorev = 1 + (k.no & 1); k.gectim = false; k.gordu = -99; }
    const s = ben.tk === tur.sal; haber((tur.no === TS.yari + 1 ? "Taraflar değişti. " : `Tur ${tur.no}. `) + (s ? "Saldırıyorsun: A ya da B'ye bomba kur" : "Savunuyorsun: bomba kurdurma"), 5); return;
  }
  if (tur.evre === e.evre) return; const ton = (d, g = .2) => d.forEach((s, i) => ses.cal("ton", { guc: g, sure: .3, sik: s, dalga: "triangle", bas: i * .13 }));
  if (tur.evre === "oyun") { haber("Başla!", 1.2); ton([660, 990]); }
  else if (tur.evre === "kurulu") { tur.bip = 0; haber(`Bomba ${ALAN[tur.kur.a]} alanına kuruldu` + (ben.tk === tur.sal ? "" : ", çöz!"), 3); ton([880, 660, 880]); }
  else if (tur.evre === "son") { const biz = ben.tk === tur.kaz; haber(`${biz ? "Turu aldınız" : "Turu verdiniz"}. ${SEBEP[tur.seb]}`, 4.5); ton(biz ? [523, 659, 784] : [440, 370, 294]); if (tur.seb === 3 && tur.kur) patlat(tur.kur); }
  else if (tur.evre === "bekle") haber("Rakip oyuncu bekleniyor", 3);
}
function patlat(b) {
  const n = ses.nerede(b.x, b.z), g = Math.max(.25, n.guc); ses.cal("gur", { guc: g, sure: 1.6, sik: 1400, son: 60, pan: n.pan }); ses.cal("ton", { guc: g, sure: .9, sik: 90, son: 24, pan: n.pan }); if (n.d < 18) hasarT = 1;
  for (let i = 0; i < 90 && parcaciklar.length < 200; i++) { const a = rast(2 * PI), h = rast(2, 11); parcaciklar.push({ p: [b.x, b.y + .3, b.z], v: [Math.cos(a) * h, rast(2, 10), Math.sin(a) * h], t: rast(.5, 1.3), r: sec1([[1,.55,.12], [1,.8,.3], [.25,.23,.22], [.5,.5,.52]]), b: rast(.12, .42) }); }
  tur.kur = null;
}

// ---------- botlar ----------
function turHedef(k) {
  if (!tur || !turVurulur()) return -1; const sal = k.tk === tur.sal;
  if (tur.evre === "kurulu") return sal ? sec1(alanHucre[tur.kur.a - 1]) : harita.hucre(tur.kur.x, tur.kur.z);
  if (!sal) return sec1(alanHucre[(k.gorev || 1) - 1]);
  if (!k.gectim) { if (!k.ara || k.araTur !== tur.no) { const u = harita.bos.filter(i => { const x = i % harita.w; return x > 24 && x < 34; }); k.ara = sec1(u); k.araTur = tur.no; } if (Math.hypot(...harita.orta(k.ara).map((v, i) => v - (i ? k.z : k.x))) > 5) return k.ara; k.gectim = true; } // herkes ayri yoldan gelir
  return sec1(alanHucre[tur.alan - 1]);
}
const botIsler = k => !!tur && (!tur.is || tur.is === k.no) && zaman - k.gordu > 1.2 && isleyebilir(k);

// ---------- ag ----------
const turPaket = () => tur && [tur.no, EVRE.indexOf(tur.evre), Math.round(tur.t * 10) / 10, tur.sal, tur.kur ? [tur.kur.x, tur.kur.y, tur.kur.z, tur.kur.a].map(yuvarla) : 0, tur.is, yuvarla(tur.p), tur.kaz, tur.seb];
function turAl(r, sessiz) {
  if (!tur || !Array.isArray(r) || r.length < 9 || !EVRE[r[1]]) return; const e = { ...tur }, b = Array.isArray(r[4]) && r[4].every(Number.isFinite) ? r[4] : null;
  if (!sessiz && (r[0] < e.no || r[0] === e.no && r[1] < EVRE.indexOf(e.evre) && r[1])) return; // geciken eski paket
  Object.assign(tur, { no: r[0] | 0, evre: EVRE[r[1]], sal: r[3] ? 1 : 0, is: r[5] | 0, p: say(r[6], 0, 1), kaz: r[7] ? 1 : 0, seb: SEBEP[r[8]] ? r[8] : 0 }); if (Math.abs(tur.t - r[2]) > .4 || tur.evre !== e.evre) tur.t = say(r[2], 0, 200);
  if (tur.evre === "kurulu" || tur.evre === "son" && e.evre !== "son") tur.kur = b ? { x: say(b[0], 0, 200), y: say(b[1], 0, 9), z: say(b[2], 0, 200), a: b[3] === 2 ? 2 : 1 } : null; else if (tur.evre !== "son") tur.kur = null;
  if (tur.evre === "kurulu" && !tur.kur) tur.evre = e.evre; if (!sessiz) turOlay(e);
}

// ---------- olunce takim arkadasini izle ----------
function izleKamera() {
  if (!tur || ben.olu < 3) return false; if (!izlenen || izlenen.olu || !kisiler.includes(izlenen)) izlenen = kisiler.find(k => k !== ben && !k.olu && k.tk === ben.tk) || null; const k = izlenen;
  if (!k) { if (ben.katil) return false; goz[0] = harita.w; goz[1] = 22; goz[2] = harita.h * 1.6; kam.yaw = 0; kam.pitch = -.5; return true; }
  const o = [k.x, gozY(k) + .15, k.z], p = k.pitch * .6 - .1, f = yonu(k.yaw, p), v = harita.isin(o, f.map(x => -x), 3), d = Math.max(.3, (v ? v.t : 3) - .35); kam.yaw = k.yaw; kam.pitch = p; for (let i = 0; i < 3; i++) goz[i] = o[i] - f[i] * d; goz[1] += .22; return true;
}

// ---------- ekran ----------
const alanB = [...document.querySelectorAll("#alanlar div")], bombaTus = $(".pad.bomba"), isB = $("#isle"), turB = $("#turBilgi");
function isaretKoy(b, p, ad) {
  const d = [p[0] - goz[0], p[1] - goz[1], p[2] - goz[2]], ic = v => d[0] * v[0] + d[1] * v[1] + d[2] * v[2], z = ic(kam.f); b.hidden = z < .5; if (b.hidden) return;
  const x = EN / 2 * (1 + ic(kam.s) / (z * kam.tanY * EN / BOY_)), y = BOY_ / 2 * (1 - ic(kam.u) / (z * kam.tanY)); if (x < 0 || x > EN) { b.hidden = true; return; } b.style.transform = `translate(${x | 0}px,${kisit(y, 104, BOY_ - 120) | 0}px) translate(-50%,-50%)`; yaz(b.firstChild, ad); yaz(b.lastChild, Math.hypot(d[0], d[2]) | 0 ? (Math.hypot(d[0], d[2]) | 0) + " m" : "");
}
const alanOrta = i => { const l = alanHucre[i].map(h => harita.orta(h)); return [l.reduce((a, p) => a + p[0], 0) / l.length, 2.4, l.reduce((a, p) => a + p[1], 0) / l.length]; };
function turHud() {
  turB.hidden = !tur; E.sure.classList.toggle("tehlike", !!tur && tur.evre === "kurulu"); if (!tur) { for (const b of alanB) b.hidden = true; isB.hidden = true; if (!duzenAcik) bombaTus.hidden = true; return; }
  const t = Math.ceil(tur.t), sag = i => kisiler.filter(k => k.tk === i && !k.olu).length; yaz(E.sure, tur.evre === "bekle" ? "--" : `${t / 60 | 0}:${String(t % 60).padStart(2, "0")}`);
  yaz(turB, tur.evre === "bekle" ? "Rakip bekleniyor" : `Tur ${tur.no}  ${ben.tk === tur.sal ? "SALDIRI" : "SAVUNMA"}  ${sag(0)} - ${sag(1)}`);
  if (tur.kur) { isaretKoy(alanB[0], [tur.kur.x, tur.kur.y + .9, tur.kur.z], "BOMBA"); alanB[1].hidden = true; alanB[0].className = "bombaI"; } else { alanB[0].className = ""; for (const i of [0, 1]) isaretKoy(alanB[i], alanOrta(i), ALAN[i + 1]); }
  const olur = isleyebilir(ben), kur = tur.evre === "oyun", biri = tur.is && tur.is !== ben.no; if (!duzenAcik) { bombaTus.hidden = !olur; yaz(bombaTus.lastElementChild, kur ? "KUR" : "ÇÖZ"); }
  isB.hidden = !olur; if (olur) { yaz(isB.firstChild, ben.isle && !biri ? (kur ? "Bomba kuruluyor" : "Bomba çözülüyor") : biri ? "Arkadaşın yapıyor" : (document.body.classList.contains("fareli") ? "E tuşuna" : (kur ? "KUR" : "ÇÖZ") + " tuşuna") + " basılı tut"); isB.lastChild.firstChild.style.transform = `scaleX(${ben.isle || biri ? tur.p : 0})`; }
}
// Kurulan bomba: bize ozgu buz sandigi, ustunde yanip sonen isik
function turCiz() {
  const b = tur && tur.kur; if (!b) return; const M = zincir(yer(b.x, b.y, b.z), donY(.5)), yan = Math.sin(zaman * (tur.t < 10 ? 22 : 9)) > 0; kutu(M, 0, .1, 0, .46, .2, .3, RENK.koyu, 3); kutu(M, 0, .21, 0, .4, .03, .24, [.16,.17,.18]); for (const x of [-.13, .13]) kutu(M, x, .1, 0, .05, .215, .315, [.9,.55,.1], 3);
  for (const x of [-.08, 0, .08]) cubuk(M, [x, .26, -.08], [x, .26, .08], .06, .06, [.3,.75,.95], 3, "boru"); kutu(M, .15, .25, .06, .05, .05, .05, yan ? [1,.12,.06] : [.25,.03,.02], 1, 0, "top"); if (yan) kutu(M, .15, .25, .06, .09, .09, .09, [1,.3,.2], 1, 0, "top");
}
