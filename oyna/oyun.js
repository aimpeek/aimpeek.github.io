"use strict";
// Aim Peek Mobil - oyun: askerler, silahlar, botlar, dokunma, ses, ekran
const $ = s => document.querySelector(s), app = $("#app"), PI = Math.PI;
const rast = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const sec1 = d => d[Math.random() * d.length | 0];
const aciFark = (a, b) => { let d = (a - b) % (2 * PI); if (d > PI) d -= 2 * PI; if (d < -PI) d += 2 * PI; return d; };

// Degerler bilgisayardaki oyunun silah tablosundan
const SILAH = {
  tipi:     { ad: "Tipi", rol: "Güçlü tüfek", kafa: 140, govde: 38, bacak: 32, uzak: 0, hiz: 9.2, sarjor: 26, yedek: 78, dolum: 2.5, sap: .2, kos: 5, seri: .16, tep: .42, yuru: 5.2, zum: 1.45, bel: 1.1 },
  ruzgar:   { ad: "Rüzgar", rol: "Hızlı, yakın", kafa: 64, govde: 24, bacak: 20, uzak: 20, hiz: 13, sarjor: 28, yedek: 84, dolum: 2.2, sap: .5, kos: 2.2, seri: .18, tep: .28, yuru: 5.5, zum: 1.25, bel: 1 },
  buzul:    { ad: "Buzul", rol: "Dürbünlü", kafa: 240, govde: 145, bacak: 115, uzak: 0, hiz: .7, sarjor: 5, yedek: 10, dolum: 3.6, sap: .03, kos: 8, seri: 0, tep: 3, yuru: 4.7, zum: 3.6, bel: 5, durbun: true },
  kartopu:  { ad: "Kartopu", rol: "Pompalı", kafa: 26, govde: 14, bacak: 11, uzak: 8, hiz: 1.5, sarjor: 6, yedek: 18, dolum: 2.9, sap: 2.6, kos: .8, seri: .4, tep: 2.2, yuru: 5.25, zum: 1.12, bel: 2.8, sacma: 10 },
  kivilcim: { ad: "Kıvılcım", rol: "Tabanca", kafa: 75, govde: 25, bacak: 21, uzak: 28, hiz: 6.5, sarjor: 12, yedek: 36, dolum: 1.7, sap: .4, kos: 2, seri: .35, tep: .5, yuru: 5.6, zum: 1.25, bel: .9 },
  kiymik:   { ad: "Kıymık", rol: "Bıçak", kafa: 150, govde: 55, bacak: 55, uzak: 0, hiz: 1.9, sarjor: 1, yedek: 0, dolum: 1, yuru: 6.4, zum: 1, bicak: true }
};
const ANA = ["tipi", "ruzgar", "buzul", "kartopu"], HEPSI = [...ANA, "kivilcim", "kiymik"], desenTemiz = d => typeof d === "string" && /^[0-9ab]{6}$/.test(d) ? d : "000000", desenNo = (k, s = k.s) => parseInt((k.desen || "000000")[HEPSI.indexOf(s)], 16) || 0;
const MOD = { nefes: { ad: "Son Nefes", tur: "Ölüm kalım", ton: "190,130,235", alt: "Herkes tek. 30 skora ilk ulaşan kazanır.", hedef: 30, kisi: 12 }, takim: { ad: "Takım", tur: "Hızlı maç", ton: "95,195,245", alt: "6'ya 6. 40 skora ilk ulaşan takım kazanır.", hedef: 40, kisi: 12, takim: true }, rekabet: { ad: "Rekabet", tur: "Turlu maç", ton: "255,199,46", alt: "5'e 5. Bombayı kur ya da çöz. 7 tur alan kazanır.", hedef: 7, kisi: 10, takim: true } };
const takimMi = () => !!MOD[ayar.mod].takim;
const ZOR = { kolay: { ad: "Kolay", tepki: .8, sapma: .075, don: 3.2 }, orta: { ad: "Orta", tepki: .5, sapma: .045, don: 5 }, zor: { ad: "Zor", tepki: .28, sapma: .024, don: 8 } };
const ADLAR = ["Kartal", "Poyraz", "Duman", "Şimşek", "Atmaca", "Pars", "Yıldız", "Kaya", "Fırat", "Doğan", "Tufan"];

// ---------- kayit ----------
const NISANGAH = { beyaz: "#ffffff", turkuaz: "#00f5ff", yesil: "#52ff6b", sari: "#fff23d", kirmizi: "#ff4a3d", pembe: "#ff66dd", turuncu: "#ffa31f", mor: "#b874ff" };
const ayar = { ad: "Sen", nisangah: "beyaz", harita: "zirve", mod: "nefes", silah: "tipi", zorluk: "kolay", hassas: 10, ses: 7, yardim: true, donus: 10, donTus: true, tus: {}, giysi: "kar", kask: "kask", desen: "000000", konusma: true, hafif: false };
const enKalite = () => ayar.hafif ? .6 : 1; // hafif: golgesiz, dusuk cozunurluk, sade asker
try { const k = JSON.parse(localStorage.getItem("aimpeek-mobil") || "{}"); for (const a in ayar) if (typeof k[a] === typeof ayar[a]) ayar[a] = k[a]; } catch {}
if (!ayar.tus || Array.isArray(ayar.tus)) ayar.tus = {}; for (const a in ayar.tus) { const t = ayar.tus[a]; if (!Array.isArray(t) || t.length !== 3 || !t.every(Number.isFinite)) delete ayar.tus[a]; } ayar.ad = ayar.ad.trim().slice(0, 12) || "Sen"; if (!NISANGAH[ayar.nisangah]) ayar.nisangah = "beyaz"; if (!TEMA[ayar.harita]) ayar.harita = "zirve"; if (!MOD[ayar.mod]) ayar.mod = "nefes"; if (!ANA.includes(ayar.silah)) ayar.silah = "tipi"; if (!ZOR[ayar.zorluk]) ayar.zorluk = "kolay";
let ag = null; // internet maci (ag.js)
const kaydet = () => { try { localStorage.setItem("aimpeek-mobil", JSON.stringify(ag ? { ...ayar, ...ag.eski } : ayar)); } catch {} };

// ---------- ekran: dik tutulan telefonda oyun yan cevrilir ----------
let EN = 0, BOY_ = 0, donuk = false, ustBos = 0;
function boyut() {
  const w = innerWidth, h = innerHeight, dokunmatik = matchMedia("(pointer:coarse)").matches;
  donuk = h > w && dokunmatik; EN = donuk ? h : w; BOY_ = donuk ? w : h;
  if (EN / BOY_ < 1.5) BOY_ = Math.round(EN / 1.5); ustBos = donuk ? 0 : Math.max(0, (h - BOY_) / 2 | 0); app.style.width = EN + "px"; app.style.height = BOY_ + "px"; app.style.transform = donuk ? `translateX(${w}px) rotate(90deg)` : `translateY(${ustBos}px)`;
}
const yerel = t => donuk ? [t.clientY, innerWidth - t.clientX] : [t.clientX, t.clientY - ustBos];
addEventListener("resize", boyut); boyut();
// Safari telefon cevrilince olcuyu gec bildirir: her karede yeniden bakilir
let olcuW = innerWidth, olcuH = innerHeight; function olcuBak() { if (innerWidth === olcuW && innerHeight === olcuH) return; olcuW = innerWidth; olcuH = innerHeight; boyut(); kolYaz(); tusYerles(); }

// ---------- ses ----------
const ses = {
  k: null, ana: null, gur: null,
  ac() {
    if (!this.k) { const K = window.AudioContext || window.webkitAudioContext; if (!K) return; this.k = new K(); this.ana = this.k.createGain(); this.ana.connect(this.k.destination);
      const b = this.gur = this.k.createBuffer(1, this.k.sampleRate, this.k.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    this.ana.gain.value = ayar.ses / 10; konusSes(); if (this.k.state !== "running") this.k.resume().catch(() => {});
  },
  cal(tur, { guc = 1, sure = .1, sik = 2000, q = .7, pan = 0, dalga = "sine", son, bas = 0 }) {
    const k = this.k; if (!k || k.state !== "running" || guc < .004) return; const t = k.currentTime + bas, g = k.createGain(); let u;
    g.gain.setValueAtTime(guc, t); g.gain.exponentialRampToValueAtTime(.0008, t + sure);
    if (tur === "gur") { u = k.createBufferSource(); u.buffer = this.gur; u.loop = true; const f = k.createBiquadFilter(); f.type = q > 1 ? "bandpass" : "lowpass"; f.Q.value = q; f.frequency.setValueAtTime(sik, t); if (son) f.frequency.exponentialRampToValueAtTime(son, t + sure); u.connect(f); f.connect(g); }
    else { u = k.createOscillator(); u.type = dalga; u.frequency.setValueAtTime(sik, t); if (son) u.frequency.exponentialRampToValueAtTime(son, t + sure); u.connect(g); }
    if (k.createStereoPanner) { const p = k.createStereoPanner(); p.pan.value = kisit(pan, -1, 1); g.connect(p); p.connect(this.ana); } else g.connect(this.ana);
    u.start(t, Math.random() * .5); u.stop(t + sure + .02);
  },
  nerede(x, z) { const dx = x - goz[0], dz = z - goz[2], d = Math.hypot(dx, dz); return { d, guc: 1 / (1 + d * .11), pan: d < .5 ? 0 : (dx * Math.cos(kam.yaw) + dz * Math.sin(kam.yaw)) / d * .8 }; },
  atis(k) {
    const n = this.nerede(k.x, k.z), g = n.guc * (k === ben ? .55 : .7), a = { tipi: [2600, .2, 120], ruzgar: [3600, .12, 170], buzul: [1700, .55, 70], kartopu: [1500, .4, 80], kivilcim: [3200, .14, 190] }[k.s]; if (!a) return;
    this.cal("gur", { guc: g, sure: a[1], sik: a[0] / (1 + n.d * .03), son: 260, pan: n.pan }); this.cal("ton", { guc: g * .9, sure: a[1] * .6, sik: a[2], son: 40, pan: n.pan }); this.cal("gur", { guc: g * .25, sure: a[1] * 3, sik: 700, son: 150, pan: n.pan });
  },
  adim(k) { const n = this.nerede(k.x, k.z), g = (k === ben ? .12 : .4) * n.guc * (k.egil ? .25 : 1); this.cal("gur", { guc: g, sure: .09, sik: ayar.harita === "zirve" ? 1500 : 700, son: 200, pan: n.pan }); },
  tik(sik, guc = .15, bas = 0) { this.cal("gur", { guc, sure: .05, sik, q: 4, bas }); },
  vurus(kafa) { this.cal("ton", { guc: .22, sure: kafa ? .16 : .07, sik: kafa ? 1700 : 1000, son: kafa ? 1500 : 800, dalga: "triangle" }); }
};
addEventListener("touchend", () => ses.ac(), { passive: true }); addEventListener("mousedown", () => ses.ac());

// ---------- durum ----------
let motor, harita, durum = "menu", kisiler = [], ben = null, sure = 0, zaman = 0, izler = [], parcaciklar = [], delikler = [], puan = [0, 0], radarAlt;
const goz = [0, 0, 0], kam = { goz, yaw: 0, pitch: 0, s: [1,0,0], u: [0,1,0], f: [0,0,-1], tanY: .5 }, giris = { x: 0, z: 0, ates: false, nisan: false, zipla: false, egil: false, dokunma: false };
const dost = (a, b) => takimMi() && a.tk === b.tk;
const gozY = k => k.y + 1.62 - .44 * k.eg;

function yeniKisi(ad, tk, bot) {
  return { ad, tk, bot, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, yaw: 0, pitch: 0, eg: 0, egil: false, nisan: 0, nisanli: false, yerde: true, can: 100, olu: 0, dogum: 0, ana: "tipi", s: "tipi", mermi: {}, bekle: 0, dolum: 0, seri: 0, gec: 0, adimY: 0, faz: 0, parla: 0, sal: 0,
    skor: 0, olum: 0, tepme: 0, hedef: null, sezgi: 0, tepki: 0, sonX: 0, sonZ: 0, gordu: -99, sapY: 0, sapP: 0, yolU: null, yolT: 0, git: -1, yan: 1, yanT: 0, dizi: 0 };
}
function dog(k) {
  const W = harita, el = kisiler.filter(b => b !== k && !b.olu && !dost(b, k)); let liste = W.bos;
  const sol = tur ? k.tk === tur.sal : !k.tk; if (takimMi()) liste = sol ? W.a : W.b;
  let en = liste[0], ep = -1;
  for (let i = 0; i < 24; i++) { const c = sec1(liste), [x, z] = W.orta(c); let m = 99; for (const b of kisiler) if (b !== k && !b.olu) m = Math.min(m, Math.hypot(b.x - x, b.z - z) * (el.includes(b) ? 1 : 6)); m = Math.min(m, 34) + rast(5); if (m > ep) { ep = m; en = c; } }
  [k.x, k.z] = W.orta(en); k.x += rast(-.4, .4); k.z += rast(-.4, .4); k.y = k.vx = k.vy = k.vz = 0; k.can = 100; k.olu = 0; k.dogum = zaman; k.pitch = 0; k.egil = k.nisanli = false; k.eg = k.nisan = k.dolum = k.bekle = k.seri = k.tepme = 0; k.hedef = null; k.git = -1; k.yolU = null;
  k.yaw = takimMi() ? (sol ? PI / 2 : -PI / 2) : Math.atan2(W.w - k.x, -(W.h - k.z));
  k.ana = k.bot ? sec1(["tipi", "tipi", "ruzgar", "ruzgar", "kartopu", "buzul"]) : ayar.silah; k.s = k.ana; k.gec = .35;
  for (const s in SILAH) k.mermi[s] = [SILAH[s].sarjor, SILAH[s].yedek];
  if (k === ben) { giris.nisan = giris.egil = false; tuslariYaz(); if (ag) agDogdum(); }
}

// ---------- hareket ----------
const YR = .34;
function carpar(x, z, y) { for (const a of [x - YR, x + YR]) for (const b of [z - YR, z + YR]) if (harita.yuk(Math.floor(a / HUCRE), Math.floor(b / HUCRE)) > y + .3) return true; return false; }
function zemin(x, z, y) { let g = 0; for (const a of [x - YR, x + YR]) for (const b of [z - YR, z + YR]) { const h = harita.yuk(Math.floor(a / HUCRE), Math.floor(b / HUCRE)); if (h <= y + .3 && h > g) g = h; } return g; }
function yuru(k, wx, wz, dt) {
  const w = SILAH[k.s], h = w.yuru * (k.egil ? .5 : 1) * (1 - .35 * k.nisan), o = Math.min(1, dt * (k.yerde ? 12 : 3)); if (k.isle || turDonuk()) wx = wz = 0;
  k.vx += (wx * h - k.vx) * o; k.vz += (wz * h - k.vz) * o;
  const nx = k.x + k.vx * dt; if (carpar(nx, k.z, k.y)) k.vx = 0; else k.x = nx;
  const nz = k.z + k.vz * dt; if (carpar(k.x, nz, k.y)) k.vz = 0; else k.z = nz;
  k.vy -= 18 * dt; k.y += k.vy * dt; const g = zemin(k.x, k.z, Math.max(k.y, k.y - k.vy * dt)); k.yerde = k.y <= g + .001; if (k.yerde) { k.y = g; k.vy = 0; }
  k.eg += ((k.egil ? 1 : 0) - k.eg) * Math.min(1, dt * 11); k.nisan += ((k.nisanli && !k.dolum && !w.bicak ? 1 : 0) - k.nisan) * Math.min(1, dt * 13);
  const v = Math.hypot(k.vx, k.vz); if (k.yerde && v > .4) { k.faz += v * dt * 2.1; k.adimY += v * dt; if (k.adimY > 2.1) { k.adimY = 0; ses.adim(k); } }
  k.bekle = Math.max(0, k.bekle - dt); k.gec = Math.max(0, k.gec - dt); k.seri = Math.max(0, k.seri - dt * 9); k.parla = Math.max(0, k.parla - dt); k.sal = Math.max(0, k.sal - dt);
  const geri = k.tepme * Math.min(1, dt * 7); k.tepme -= geri;
  if (k.dolum > 0 && (k.dolum -= dt) <= 0) { k.dolum = 0; const m = k.mermi[k.s], al = Math.min(w.sarjor - m[0], m[1]); m[0] += al; if (!k.bot) m[1] -= al; }
}
function doldur(k) { const w = SILAH[k.s], m = k.mermi[k.s]; if (k.dolum || w.bicak || m[0] >= w.sarjor || m[1] <= 0) return; k.dolum = w.dolum; if (k === ben) { ses.tik(900, .2, .15); ses.tik(1500, .22, w.dolum * .55); ses.tik(2400, .22, w.dolum * .85); } }
function gecir(k, s) { if (k.s === s) return; k.s = s; k.dolum = 0; k.gec = .3; k.seri = 0; if (k === ben) { giris.nisan = false; ses.tik(1800, .12); } }

// ---------- ates ----------
function kisiIsin(k, o, d, enCok) {
  // Once kafa kuresi, sonra govde silindiri
  const by = k.y + 1.67 - .4 * k.eg, L = [k.x - o[0] + Math.sin(k.yaw) * .05, by - o[1], k.z - o[2] - Math.cos(k.yaw) * .05], tc = L[0]*d[0] + L[1]*d[1] + L[2]*d[2], r2 = L[0]**2 + L[1]**2 + L[2]**2 - tc * tc;
  if (tc > 0 && r2 < .165 ** 2) { const t = tc - Math.sqrt(.165 ** 2 - r2); if (t < enCok) return { t, yer: "kafa" }; }
  const a = d[0]**2 + d[2]**2; if (a < 1e-6) return null; const px = o[0] - k.x, pz = o[2] - k.z, b = px*d[0] + pz*d[2], c = px*px + pz*pz - .29 ** 2, D = b*b - a*c; if (D < 0) return null;
  const t = (-b - Math.sqrt(D)) / a; if (t < 0 || t > enCok) return null; const y = o[1] + d[1] * t - k.y; return y < 0 || y > 1.55 - .42 * k.eg ? null : { t, yer: y < .78 - .3 * k.eg ? "bacak" : "govde" };
}
const yonu = (yaw, pitch) => [Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)];
function sapma(k) { const w = SILAH[k.s], h = Math.min(1, Math.hypot(k.vx, k.vz) / 5); return ((w.sap + (w.bel - w.sap) * (1 - k.nisan)) + w.kos * h * (k.nisan > .5 ? .35 : .55) + w.seri * k.seri + (k.yerde ? 0 : 4)) * (k.egil ? .75 : 1); }
function ates(k) {
  const w = SILAH[k.s], m = k.mermi[k.s]; if (k.olu || k.bekle > 0 || k.dolum || k.gec > 0 || k.isle || turDonuk()) return;
  if (w.bicak) {
    k.bekle = 1 / w.hiz; k.sal = .32; ses.cal("gur", { guc: .2 * ses.nerede(k.x, k.z).guc, sure: .16, sik: 900, son: 3000, q: 2 }); const o = [k.x, gozY(k), k.z], d = yonu(k.yaw, k.pitch);
    for (const b of kisiler) if (b !== k && !b.olu && !dost(b, k)) { const v = kisiIsin(b, o, d, 2.1) || (Math.hypot(b.x - k.x, b.z - k.z) < 1.5 && Math.abs(aciFark(Math.atan2(b.x - k.x, -(b.z - k.z)), k.yaw)) < .5 ? { yer: "govde" } : null); if (v) { const arka = Math.abs(aciFark(b.yaw, k.yaw)) < .9; vur(b, arka ? w.kafa : w.govde, k, false); break; } } if (ag) agAtis([]); return;
  }
  if (m[0] <= 0) { if (k === ben && m[1] <= 0) { ses.tik(2600, .15); k.bekle = .3; if (k.s !== "kivilcim") gecir(k, "kivilcim"); return; } doldur(k); return; }
  m[0]--; k.bekle = 1 / w.hiz; k.parla = .05; ses.atis(k); const o = [k.x, gozY(k), k.z], sp = sapma(k) * PI / 180, namlu = namluYeri(k), toplam = new Map(), uclar = [];
  for (let i = 0; i < (w.sacma || 1); i++) {
    const a = rast(2 * PI), r = Math.sqrt(rast()) * sp, d = yonu(k.yaw + Math.cos(a) * r, k.pitch + k.tepme + Math.sin(a) * r), hv = harita.isin(o, d, 120); let t = hv ? hv.t : 120, kim = null, yr = "";
    for (const b of kisiler) if (b !== k && !b.olu && !dost(b, k)) { const v = kisiIsin(b, o, d, t); if (v) { t = v.t; kim = b; yr = v.yer; } }
    const son = [o[0] + d[0]*t, o[1] + d[1]*t, o[2] + d[2]*t]; uclar.push(son); if (izler.length < 60 && (i < 3)) izler.push({ a: namlu, b: son, t: .06 });
    if (kim) { const g = w[yr] * (w.uzak && t > w.uzak ? .7 : 1), e = toplam.get(kim) || [0, false]; toplam.set(kim, [e[0] + g, e[1] || yr === "kafa"]); if (kim !== ben) sac(son, d.map(x => -x), [.62, .08, .06], 4); }
    else if (hv) { sac(son, hv.yon, harita.tema.zemin.map(x => x * .9), 3); delikler.push({ p: son, n: hv.yon }); if (delikler.length > 50) delikler.shift(); }
  }
  if (ag) agAtis(uclar);
  for (const [b, [g, kf]] of toplam) vur(b, Math.round(g), k, kf);
  k.seri = Math.min(12, k.seri + 1.6); k.tepme = Math.min(.14, k.tepme + w.tep * PI / 180 * (k.nisan > .5 ? .8 : 1.1)); if (!k.bot) k.yaw += rast(-1, 1) * w.tep * .004;
}
function sac(p, n, r, adet) { for (let i = 0; i < adet && parcaciklar.length < 160; i++) parcaciklar.push({ p: [...p], v: n.map(x => x * rast(1, 2.6) + rast(-1.2, 1.2)), t: rast(.25, .5), r, b: rast(.025, .06) }); }
function vur(k, g, kim, kafa) {
  if (ag) return agVur(k, g, kim, kafa); if (k.olu || zaman - k.dogum < 1.2 || !turVurulur()) return; k.can -= g; if (kim === ben) { isabetGoster(kafa); ses.vurus(kafa); }
  if (k === ben) { hasarT = 1; ses.cal("gur", { guc: .3, sure: .12, sik: 500, son: 120 }); }
  if (k.bot && !k.hedef) { k.sonX = kim.x; k.sonZ = kim.z; k.gordu = zaman; k.donSon = zaman; }
  if (k.can <= 0) oldu(k, kim, kafa);
}
function oldu(k, kim, kafa) {
  k.can = 0; k.olu = .001; k.olum++; k.katil = kim; kim.skor++; if (ayar.mod === "takim") puan[kim.tk]++; if (k !== ben) sac([k.x, k.y + 1.2, k.z], [0, .5, 0], [.62, .08, .06], 10);
  akisYaz(kim, k, kafa); if (kim === ben) { haber(kafa ? "Kafadan! " + k.ad : k.ad + " vuruldu", 1.3); ses.cal("ton", { guc: .25, sure: .25, sik: 660, son: 990, dalga: "triangle", bas: .05 }); }
  if (k === ben) { giris.ates = false; haber(kim.ad + " seni vurdu", 2.6); }
  const m = MOD[ayar.mod]; if (!tur && (!ag || ag.sahip) && (ayar.mod === "takim" ? Math.max(...puan) : kim.skor) >= m.hedef) bitir();
}

// ---------- botlar ----------
function botDusun(k, dt) {
  const z = ZOR[ayar.zorluk], w = SILAH[k.s];
  if ((k.sezgi -= dt) <= 0) {
    k.sezgi = rast(.1, .2); let en = null, eu = 48; const o = [k.x, gozY(k), k.z];
    for (const b of kisiler) { if (b === k || b.olu || dost(b, k)) continue; const d = Math.hypot(b.x - k.x, b.z - k.z); if (d > eu) continue; const a = Math.abs(aciFark(Math.atan2(b.x - k.x, -(b.z - k.z)), k.yaw)); if (a > 1.15 && d > 3.5 && b !== k.hedef) continue; if (harita.gorur(o, [b.x, b.y + 1.3 - .4 * b.eg, b.z])) { en = b; eu = d; } }
    if (en && en !== k.hedef) { k.tepki = z.tepki * rast(.8, 1.4); k.dizi = 0; } k.hedef = en;
  }
  let wx = 0, wz = 0, yy = k.yaw, yp = 0; const h = k.hedef;
  k.isle = false; if (h && !h.olu) {
    k.sonX = h.x; k.sonZ = h.z; k.gordu = zaman; const d = Math.hypot(h.x - k.x, h.z - k.z);
    if ((k.yanT -= dt) <= 0) { k.yanT = rast(.4, 1.1); k.yan = sec1([-1, 1, 0]); k.sapY = rast(-1, 1) * z.sapma; k.sapP = rast(-.8, .5) * z.sapma; k.egil = d > 9 && rast() < .25; }
    yy = Math.atan2(h.x - k.x, -(h.z - k.z)) + k.sapY; yp = Math.atan2(h.y + 1.25 - .4 * h.eg - gozY(k), d) + k.sapP;
    const ileri = d > (k.s === "kartopu" ? 5 : 22) ? .8 : d < 4 ? -.5 : 0; wx = Math.cos(k.yaw) * k.yan * .75 + Math.sin(k.yaw) * ileri; wz = Math.sin(k.yaw) * k.yan * .75 - Math.cos(k.yaw) * ileri; k.nisanli = d > 8;
    k.tepki -= dt; if ((k.dizi -= dt) < -rast(.25, .7)) k.dizi = rast(.25, .6);
    if (k.tepki < 0 && k.dizi > 0 && Math.abs(aciFark(yy, k.yaw)) < .1 && zaman - h.dogum > 1) ates(k);
  } else {
    k.nisanli = false; k.egil = false; const c = harita.hucre(k.x, k.z), iz = zaman - k.gordu < 6;
    if ((k.yolT -= dt) <= 0 || !k.yolU || k.git === c) { k.yolT = rast(2.5, 6); const ev = turHedef(k), av = ev < 0 && rast() < .5 ? kisiler.filter(b => b !== k && !b.olu && !dost(b, k)) : [], yeniYer = ev >= 0 ? ev : av.length ? (b => harita.hucre(b.x, b.z))(sec1(av)) : sec1(harita.bos); let g = iz ? harita.hucre(k.sonX, k.sonZ) : yeniYer; if (g === c) { k.gordu = Math.min(k.gordu, zaman - 6); g = yeniYer; } k.git = g; k.yolU = harita.yolla(g); }
    const n = harita.sonraki(k.yolU, c), [nx, nz] = harita.orta(n), dx = nx - k.x, dz = nz - k.z, L = Math.hypot(dx, dz);
    if (n !== c && !harita.boy[n] && L > .05) { wx = dx / L; wz = dz / L; yy = Math.atan2(dx, -dz); } else { k.yolT = 0; }
    if (zaman - (k.donSon || -9) < 1.2) yy = Math.atan2(k.sonX - k.x, -(k.sonZ - k.z)); if (k.mermi[k.s][0] < w.sarjor * .4) doldur(k); if (botIsler(k)) k.isle = k.egil = true;
  }
  k.yaw += kisit(aciFark(yy, k.yaw), -z.don * dt, z.don * dt); k.pitch += kisit(yp - k.pitch, -z.don * dt * .7, z.don * dt * .7); yuru(k, wx, wz, dt);
}

// ---------- oyuncu ----------
const klavye = {};
function benOyna(dt) {
  let x = giris.x, z = giris.z; if (klavye.KeyA) x -= 1; if (klavye.KeyD) x += 1; if (klavye.KeyW) z -= 1; if (klavye.KeyS) z += 1; const L = Math.hypot(x, z); if (L > 1) { x /= L; z /= L; }
  ben.egil = giris.egil || !!klavye.ControlLeft || !!klavye.KeyC; ben.isle = (!!klavye.KeyE || !!klavye.KeyF || [...parmaklar.values()].some(p => p.is === "bomba")) && isleyebilir(ben); if (ben.isle) ben.egil = true; ben.nisanli = giris.nisan && !ben.isle; if ((giris.zipla || klavye.Space) && ben.yerde && !ben.isle && !turDonuk()) { ben.vy = 6.7; ben.yerde = false; ses.adim(ben); } giris.zipla = false;
  donusYap(dt); if (ayar.yardim && giris.dokunma) yardimEt(dt); const c = Math.cos(ben.yaw), s = Math.sin(ben.yaw); yuru(ben, c * x - s * z, s * x + c * z, dt); if (giris.ates) ates(ben);
}
let yavas = 1, donHiz = 0;
// Donme tuslari: kisa dokunus az, basili tutmak hizli dondurur
function donusYap(dt) {
  let y = (klavye.ArrowRight ? 1 : 0) - (klavye.ArrowLeft ? 1 : 0); for (const p of parmaklar.values()) y += p.is === "donSag" ? 1 : p.is === "donSol" ? -1 : 0; y = kisit(y, -1, 1);
  if (!y) { donHiz = 0; return; } donHiz = Math.min(1, Math.max(.35, donHiz) + dt * 2.2); ben.yaw += y * donHiz * 2.6 * (ayar.donus / 10) * yavas / (1 + (SILAH[ben.s].zum - 1) * ben.nisan) * dt;
}
function yardimEt(dt) {
  yavas = 1; let en = .09, he = null; const o = [ben.x, gozY(ben), ben.z];
  for (const b of kisiler) { if (b === ben || b.olu || dost(b, ben)) continue; const d = Math.hypot(b.x - ben.x, b.z - ben.z), y = aciFark(Math.atan2(b.x - ben.x, -(b.z - ben.z)), ben.yaw), p = Math.atan2(b.y + 1.3 - .4 * b.eg - o[1], d) - ben.pitch, a = Math.hypot(y, p); if (a < en + .25 / d && harita.gorur(o, [b.x, b.y + 1.3 - .4 * b.eg, b.z])) { en = a; he = [y, p]; } }
  if (!he) return; yavas = .55; if (giris.ates || giris.nisan) { ben.yaw += he[0] * Math.min(1, dt * 3); ben.pitch += he[1] * Math.min(1, dt * 2.2); }
}
function bak(dx, dy, oran) { if (!ben || ben.olu) return; const z = 1 + (SILAH[ben.s].zum - 1) * ben.nisan, h = oran * (ayar.hassas / 10) * yavas / z; ben.yaw += dx * h; ben.pitch = kisit(ben.pitch - dy * h, -1.45, 1.45); }

// ---------- cizim: asker ve silah ----------
const RENK = { koyu: [.185,.185,.19], metal: [.3,.3,.31], siyah: [.13,.13,.13], altin: [.86,.62,.24], cam: [.35,.62,.85], bez: [.375,.395,.285], yelek: [.29,.31,.225], eldiven: [.23,.26,.18], ten: [.8,.62,.5], bot: [.27,.29,.19], maske: [.87,.86,.81] };
const kutu = (M, x, y, z, a, b, c, r, t = 0, dx = 0, ad = "kutu") => { let m = carp(M, yer(x, y, z)); if (dx) m = carp(m, donX(dx)); motor.ekle(ad, carp(m, [a,0,0,0, 0,b,0,0, 0,0,c,0]), r, t); };
const boru = (M, y, z0, z1, cap, r, t = 3) => { const m = carp(carp(M, yer(0, y, (z0 + z1) / 2)), donX(PI / 2)); motor.ekle("boru", carp(m, [cap,0,0,0, 0,Math.abs(z1 - z0),0,0, 0,0,cap,0]), r, t); };
function cubuk(M, p, q, a, b, r, t = 0, ad = "kutu") {
  const y = [q[0]-p[0], q[1]-p[1], q[2]-p[2]], L = Math.hypot(...y) || .001; y[0] /= L; y[1] /= L; y[2] /= L; let x = [y[1], -y[0], 0]; let l = Math.hypot(...x); if (l < .15) { x = [1, 0, 0]; const n = y[0]; x = [1 - n*y[0], -n*y[1], -n*y[2]]; l = Math.hypot(...x); } x = x.map(v => v / l);
  const z = [x[1]*y[2]-x[2]*y[1], x[2]*y[0]-x[0]*y[2], x[0]*y[1]-x[1]*y[0]]; motor.ekle(ad, carp(M, [x[0]*a,y[0]*L,z[0]*b,(p[0]+q[0])/2, x[1]*a,y[1]*L,z[1]*b,(p[1]+q[1])/2, x[2]*a,y[2]*L,z[2]*b,(p[2]+q[2])/2]), r, t);
}
function eklem(a, b, l1, l2, k) { const d = b.map((x, i) => x - a[i]), L0 = Math.hypot(...d) || .001, L = Math.min(L0, l1 + l2 - .002), n = d.map(x => x / L0), t = (l1*l1 - l2*l2 + L*L) / (2*L), h = Math.sqrt(Math.max(0, l1*l1 - t*t)), c = k[0]*n[0] + k[1]*n[1] + k[2]*n[2]; let p = k.map((x, i) => x - n[i]*c); const pl = Math.hypot(...p) || 1; return a.map((x, i) => x + n[i]*t + p[i]/pl*h); }
// Silahin sifir noktasi kabzasi; namlu -z'ye bakar. sag/sol: ellerin tuttugu yer
const TUTUS = { tipi: { sag: [0,-.035,.02], sol: [0,.010,-.25], ag: [0,.055,-.51], g: .1115 }, ruzgar: { sag: [0,-.035,.02], sol: [0,.012,-.2], ag: [0,.055,-.36], g: .1115 }, buzul: { sag: [0,-.035,.02], sol: [0,.006,-.25], ag: [0,.055,-.78], g: .111 }, kartopu: { sag: [0,-.035,.02], sol: [0,-.004,-.235], ag: [0,.055,-.41], g: .107 }, kivilcim: { sag: [0,-.04,.012], sol: [-.012,-.056,-.01], ag: [0,.034,-.16], g: .0595 }, kiymik: { sag: [0,0,0], sol: null, ag: [0,0,-.18], g: 0 } };
function silahCiz(M, s, parla, dol = 0, desen = 0) {
  motor.desen = desen;
  const R = RENK, sarj = dol > .12 && dol < .72 ? -.16 * Math.sin((dol - .12) / .6 * PI) : 0, ray = (y, z0, z1) => { for (let z = z0; z < z1; z += .022) kutu(M, 0, y, z, .026, .008, .011, R.siyah); }, vida = (...p) => { for (const [y, z, x] of p) for (const e of [-1, 1]) kutu(M, e * x, y, z, .004, .009, .009, R.metal, 3, 0, "top"); }, kabza = () => kutu(M, 0, -.035, .025, .034, .1, .046, R.siyah, 0, .28);
  if (smodel.hazir) { motor.desen = 0; silahKoy(M, s, parla, sarj, desen); }
  else if (s === "tipi") { kutu(M,0,.06,-.08,.046,.046,.3,R.koyu,3); kutu(M,0,.024,-.07,.05,.036,.25,R.siyah); ray(.107,-.25,.05); vida([.03,.03,.026],[.025,-.17,.026],[.055,.05,.024]); kutu(M,.026,.03,.0,.004,.01,.026,R.metal,3,.5); kutu(M,-.024,.07,.02,.012,.012,.04,R.metal,3); for (let i=0;i<5;i++) kutu(M,0,-.02-i*.024+sarj,-.137+i*.005,.033,.005,.05,R.koyu,0,-.22); kutu(M,0,.06,.11,.03,.03,.1,R.metal,3); kutu(M,0,.05,-.33,.046,.056,.22,R.bez,0); for (let i=0;i<4;i++) kutu(M,0,.05,-.26-i*.045,.05,.03,.014,R.siyah); boru(M,.055,-.43,-.62,.02,R.metal); boru(M,.055,-.6,-.66,.032,R.siyah); kutu(M,0,-.055+sarj,-.13,.03,.16,.06,R.siyah,0,-.22); kutu(M,0,.036,.2,.034,.05,.14,R.koyu,3); kutu(M,0,.006,.21,.028,.02,.12,R.siyah); kutu(M,0,.025,.27,.042,.115,.03,R.siyah); kabza(); kutu(M,0,.092,-.1,.024,.02,.32,R.siyah); kutu(M,0,.135,-.4,.007,.05,.012,R.siyah); kutu(M,-.017,.128,-.08,.007,.06,.05,R.koyu); kutu(M,.017,.128,-.08,.007,.06,.05,R.koyu); kutu(M,0,.16,-.08,.041,.007,.05,R.koyu); kutu(M,0,.137,-.1,.005,.005,.005,[1,.25,.1],1); kutu(M,.027,.045,-.06,.003,.022,.09,R.altin,3); }
  else if (s === "ruzgar") { kutu(M,0,.058,-.06,.042,.044,.24,R.koyu,3); kutu(M,0,.022,-.05,.046,.034,.2,R.siyah); ray(.084,-.17,.05); vida([.03,.02,.024],[.026,-.12,.024]); for (let i=0;i<5;i++) kutu(M,0,-.03-i*.03+sarj,-.09,.031,.005,.044,R.koyu,0,-.1); for (let i=0;i<4;i++) boru(M,.055,-.3-i*.03,-.306-i*.03,.031,R.metal); kutu(M,0,.045,-.23,.042,.05,.12,R.siyah); boru(M,.055,-.28,-.43,.028,R.siyah); kutu(M,0,-.075+sarj,-.09,.028,.2,.042,R.siyah,0,-.1); kutu(M,0,.045,.12,.012,.02,.16,R.metal,3); kutu(M,0,.025,.2,.03,.1,.018,R.siyah); kabza(); kutu(M,0,.105,-.05,.03,.045,.07,R.koyu); kutu(M,0,.128,-.05,.02,.02,.072,R.cam,3); kutu(M,-.025,.045,-.05,.003,.02,.1,[.3,.65,.85],3); kutu(M,.025,.045,-.05,.003,.02,.1,[.3,.65,.85],3); }
  else if (s === "buzul") { kutu(M,0,.045,-.08,.05,.07,.36,R.bez); kutu(M,0,.04,-.33,.044,.05,.18,R.bez); boru(M,.058,-.3,-.8,.024,R.metal); boru(M,.058,-.78,-.86,.038,R.siyah); kutu(M,0,-.03+sarj,-.14,.032,.09,.08,R.siyah); kutu(M,0,.02,.2,.042,.1,.24,R.bez); kutu(M,0,.02,.325,.044,.13,.025,R.siyah); kabza(); boru(M,.15,.06,-.24,.04,R.siyah); boru(M,.15,-.2,-.27,.056,R.siyah); boru(M,.15,.09,.04,.05,R.siyah); boru(M,.15,-.268,-.272,.046,R.cam); kutu(M,0,.105,-.02,.016,.06,.03,R.koyu); kutu(M,0,.105,-.15,.016,.06,.03,R.koyu); kutu(M,.04,.06,.02,.05,.012,.012,R.metal,3); }
  else if (s === "kartopu") { kutu(M,0,.045,-.08,.054,.08,.26,R.koyu,3); boru(M,.066,-.18,-.62,.034,R.metal); boru(M,.026,-.18,-.54,.03,R.siyah); kutu(M,0,.012,-.33+Math.min(.1,parla*2),.052,.05,.15,[.42,.27,.16]); for (let i=0;i<4;i++) kutu(M,0,.012,-.28-i*.032,.056,.053,.008,[.26,.16,.09]); kutu(M,0,.015,.18,.044,.09,.24,[.42,.27,.16]); kutu(M,0,.015,.305,.046,.12,.02,R.siyah); kabza(); kutu(M,0,.095,-.6,.007,.02,.012,R.altin,3); }
  else if (s === "kivilcim") { const g = parla > .02 ? .03 : 0; kutu(M,0,.05,-.085+g,.032,.038,.2,R.metal,3); kutu(M,0,.02,-.08,.028,.028,.17,R.siyah); kutu(M,0,-.035,.012,.03,.105,.05,R.siyah,0,.2); kutu(M,0,-.085+sarj,.024,.032,.016,.054,R.koyu); kutu(M,0,-.004,-.05,.008,.006,.05,R.siyah); kutu(M,0,.076,-.17+g,.006,.014,.012,R.altin,3); kutu(M,-.009,.076,.005+g,.006,.014,.01,R.siyah); kutu(M,.009,.076,.005+g,.006,.014,.01,R.siyah); }
  else { kutu(M,0,0,0,.026,.034,.12,R.siyah); for (let i=0;i<3;i++) kutu(M,0,0,-.03+i*.03,.029,.037,.008,R.altin,3); kutu(M,0,0,-.068,.02,.066,.012,R.metal,3); kutu(M,0,.002,-.155,.006,.034,.17,[.78,.82,.86],3); kutu(M,0,.008,-.245,.005,.02,.05,[.78,.82,.86],3,.25); for (let i=0;i<5;i++) kutu(M,0,-.017,-.1-i*.022,.005,.01,.01,[.6,.64,.68],3,.7); }
  if (parla > 0 && s !== "kiymik") { const p = TUTUS[s].ag, k = s === "kivilcim" || s === "ruzgar" ? .5 : .75, a = rast(PI), F = zincir(M, yer(p[0], p[1], p[2] - .06 * k), donZ(a)); kutu(F,0,0,0,.15*k,.028*k,.07*k,[1,.86,.45],1); kutu(F,0,0,0,.028*k,.15*k,.07*k,[1,.86,.45],1); kutu(F,0,0,-.04,.05*k,.05*k,.2*k,[1,.96,.8],1,0,"top"); }
  motor.desen = 0;
}
function elCiz(M, yon) { // avuc ve kabzayi saran parmaklar
  const E = RENK.eldiven; kutu(M, yon * .026, -.012, .012, .036, .084, .08, E, 0, 0, "yumusak"); for (let i = 0; i < 4; i++) { const y = .014 - i * .018; cubuk(M, [yon * .03, y, -.012], [yon * .004, y, -.036], .021, .021, E, 0, "uzuv"); cubuk(M, [yon * .004, y, -.036], [-yon * .024, y, -.018], .02, .02, E, 0, "uzuv"); } cubuk(M, [yon * .024, .022, .014], [-yon * .018, .028, -.004], .023, .023, E, 0, "uzuv");
}
const altEl = (M, yon) => { const E = RENK.eldiven; kutu(M, 0, -.031, 0, .07, .034, .095, E, 0, 0, "yumusak"); for (let i = 0; i < 4; i++) { const z = -.032 + i * .021; cubuk(M, [-yon * .03, -.026, z], [-yon * .034, .022, z], .021, .021, E, 0, "uzuv"); } cubuk(M, [yon * .03, -.024, .01], [yon * .034, .024, -.016], .024, .024, E, 0, "uzuv"); };
function askerParca(k) {
  // Silahin ve omuzlarin yeri; hem cizim hem namlu ayni hesabi kullanir
  const hy = k.otur ? .1 : .93 - .36 * k.eg, on = k.otur ? -.14 : -.1 * k.eg, w = k.s, uz = w === "kivilcim" || w === "kiymik", P = k.pitch + k.tepme * .5;
  if (k.poz && w === "kiymik") return { hy, on: 0, G: zincir(yer(.29, hy + .2, -.3), donY(-.2), donZ(-.4), donX(PI / 2)) }; // bilek duz, bicak yukari capraz
  if (k.poz) return { hy, on: 0, G: zincir(yer(.13, hy + (uz ? .12 : .2), uz ? -.3 : -.235), donY(uz ? -.5 : -1.02), donX(uz ? -.5 : -.32)) };
  let G = zincir(yer(.08, hy + .5, -.03 + on), donX(P), yer(uz ? .02 : .03, .03, uz ? -.42 : -.21)); if (w === "kiymik") G = zincir(yer(.2, hy + .32, -.28 + on), donY(-.35), donX(1.3 + (k.sal ? Math.sin(k.sal / .32 * PI) * -1.5 : 0))); if (k.dolum) G = carp(G, donZ(-.35));
  return { hy, on, G };
}
// Bize ozel maske: acik renk plaka, koseli goz bosluklari, buz catlagi cizgileri
function maskeCiz(K) {
  const R = RENK, s = R.siyah, k = [.34,.36,.36]; kutu(K, 0, .005, -.062, .172, .16, .12, R.maske, 0, 0, "yumusak"); kutu(K, 0, -.075, -.062, .125, .1, .11, R.maske, 0, 0, "yumusak"); kutu(K, 0, -.012, -.122, .026, .06, .022, R.maske, 0, 0, "yumusak");
  for (const x of [-1, 1]) { cubuk(K, [x * .012, .002, -.116], [x * .076, .03, -.102], .054, .034, s, 0, "uzuv"); cubuk(K, [x * .014, .044, -.116], [x * .07, .058, -.103], .014, .016, R.maske, 0, "uzuv"); cubuk(K, [x * .012, -.034, -.125], [x * .006, -.05, -.122], .01, .008, s); }
  for (const [a, b] of [[[.05,-.012,-.118],[.034,-.045,-.12]],[[.034,-.045,-.12],[.045,-.078,-.114]],[[.034,-.045,-.12],[.014,-.066,-.121]],[[-.048,.05,-.116],[-.02,.034,-.121]]]) cubuk(K, a, b, .0045, .006, k);
  for (let i = -2; i < 3; i++) cubuk(K, [i * .017, -.082, -.119 + Math.abs(i) * .002], [i * .015, -.102, -.114 + Math.abs(i) * .002], .005, .007, k);
}
function kok(k) { let R = carp(yer(k.x, k.y, k.z), donY(k.yaw)); if (k.olu) R = carp(R, zincir(yer(0, .1 * Math.min(1, k.olu * 3), 0), donX(Math.min(1, k.olu * 2.6) ** 2 * 1.5))); return R; }
function namluYeri(k) { if (k === ben && durum !== "menu") { const n = k.nisan, z = kam; return [0,1,2].map(i => goz[i] + z.f[i] * .75 + z.s[i] * .13 * (1 - n) - z.u[i] * (.1 - .05 * n)); } return nokta(carp(kok(k), askerParca(k).G), TUTUS[k.s].ag); }
function askerCiz(k, tur, R0) {
  if (model.hazir) return askerYeni(k, tur, R0);
  const R = R0 || kok(k), { hy, on, G } = askerParca(k), C = RENK, kol = tur === 7 ? [.2,.5,.95] : tur === 6 ? [.92,.22,.14] : C.altin, bez = tur === 7 ? [.36,.42,.4] : tur === 6 ? [.45,.41,.3] : C.bez;
  const v = Math.min(1, Math.hypot(k.vx, k.vz) / 5), ys = Math.sin(k.yaw), yc = Math.cos(k.yaw), ile = v ? (k.vx * ys - k.vz * yc) / (Math.hypot(k.vx, k.vz) || 1) : 0, yn = v ? (k.vx * yc + k.vz * ys) / (Math.hypot(k.vx, k.vz) || 1) : 0;
  for (const y of [-1, 1]) {
    const f = k.faz + (y > 0 ? PI : 0), ad = Math.sin(f) * .36 * v, kal = Math.max(0, Math.cos(f)) * .16 * v + (k.yerde ? 0 : .12), kal0 = [y * .1, hy - .04, on * .3], ayak = [y * (.12 + .05 * k.eg) + yn * ad, .1 + kal, -ile * ad + y * .1 * (1 - v) + .04], diz = eklem(kal0, ayak, .44, .43, [y * .15, 0, -1]); if (k.otur) { kal0[1] = .07; diz.splice(0, 3, y * .17, .09, -.42); ayak.splice(0, 3, y * .15, -.35, -.4 - y * .05); }
    cubuk(R, [kal0[0], kal0[1] + .06, kal0[2]], diz, .205, .215, bez, tur, "uzuv"); kutu(R, ...diz, .145, .15, .15, bez, tur, 0, "top"); cubuk(R, [diz[0], diz[1] + .05, diz[2]], ayak, .165, .175, bez, tur, "uzuv"); kutu(R, diz[0], diz[1] - .005, diz[2] - .045, .125, .16, .085, C.yelek, 0, 0, "yumusak"); kutu(R, ayak[0], ayak[1] - .03, ayak[2] - .045, .115, .12, .28, C.bot, 0, 0, "yumusak"); kutu(R, ayak[0], ayak[1] - .083, ayak[2] - .045, .11, .03, .285, C.siyah); kutu(R, ayak[0], ayak[1] + .06, ayak[2] + .01, .125, .17, .135, C.bot, 0, 0, "yumusak");
  }
  if (!k.otur) cubuk(R, [.16, hy - .06, -.02], [.18, hy - .24, -.03], .06, .1, C.siyah); // kilif
  kutu(R, 0, hy + .01, on * .4, .37, .25, .26, bez, tur, 0, "yumusak"); kutu(R, 0, hy + .1, on * .4, .37, .065, .26, C.siyah);
  const B = zincir(yer(0, hy + .1, on * .4), donX(-.2 * k.eg - (k.otur ? .3 : .06))), gb = carp(R, B);
  kutu(gb, 0, .24, 0, .4, .5, .26, bez, tur, 0, "yumusak"); kutu(gb, 0, .24, -.012, .4, .4, .3, C.yelek, tur, 0, "yumusak"); kutu(gb, 0, .3, -.14, .24, .2, .05, C.yelek, 0, 0, "yumusak"); for (let i = 0; i < 3; i++) kutu(gb, 0, .245 + i * .045, -.166, .22, .012, .012, C.siyah); for (const x of [-.11, 0, .11]) { kutu(gb, x, .13, -.158, .092, .14, .062, C.yelek, 0, 0, "yumusak"); kutu(gb, x, .185, -.162, .094, .035, .055, C.siyah); }
  kutu(gb, 0, .27, .2, .31, .41, .19, C.yelek, tur, 0, "yumusak"); kutu(gb, 0, .19, .285, .22, .19, .08, C.bez, 0, 0, "yumusak"); kutu(gb, 0, .49, .19, .26, .09, .1, C.bez, 0, 0, "yumusak"); kutu(gb, -.1, .43, .01, .06, .05, .29, C.siyah); kutu(gb, .1, .43, .01, .06, .05, .29, C.siyah); kutu(gb, .13, .35, -.15, .05, .1, .04, C.siyah); cubuk(gb, [.145, .4, -.15], [.15, .55, -.13], .01, .01, C.siyah);
  const Kf = zincir(R, yer(0, hy + (k.otur ? .69 : .74), on - (k.otur ? .12 : .03)), donX(k.otur ? -.2 : k.pitch * .6)); kutu(Kf, 0, -.14, .015, .17, .15, .17, C.yelek, 0, 0, "yumusak"); kutu(Kf, 0, -.01, 0, .185, .26, .22, [.19,.18,.17], 0, 0, "top"); kutu(Kf, 0, -.075, -.045, .13, .12, .13, [.19,.18,.17], 0, 0, "yumusak"); maskeCiz(Kf);
  kutu(Kf, 0, .1, .02, .228, .13, .262, bez, tur, 0, "yumusak"); kutu(Kf, 0, .11, .015, .232, .205, .268, bez, tur, 0, "top"); kutu(Kf, 0, .085, -.112, .19, .022, .05, bez, tur, 0, "yumusak"); kutu(Kf, 0, .015, .085, .225, .15, .14, bez, tur, 0, "yumusak"); for (const x of [-.108, .108]) { kutu(Kf, x, -.012, .015, .042, .1, .085, C.siyah, 0, 0, "yumusak"); kutu(Kf, x * 1.08, .075, .02, .014, .025, .15, C.siyah); cubuk(Kf, [x * .9, .01, -.05], [x * .3, -.135, -.06], .012, .008, C.siyah); } kutu(Kf, 0, .14, -.112, .044, .046, .026, C.siyah, 0, 0, "yumusak"); cubuk(Kf, [-.12, -.04, -.01], [-.05, -.075, -.12], .009, .009, C.siyah);
  const T = TUTUS[k.s], sag = k.otur ? [.04, .17, -.4] : nokta(G, T.sag), sol = k.otur ? [-.035, .15, -.42] : T.sol ? nokta(G, k.dolum ? [0, -.1, -.1] : T.sol) : [-.2, hy + .28, -.3 + on];
  for (const [om, el, ku] of [[[.215, hy + .55, .01 + on], sag, [k.otur ? 1 : .6, -1, .2]], [[-.19, hy + .55, -.05 + on], sol, [-.7, -1, 0]]]) {
    const di = eklem(om, el, .3, .29, ku); kutu(R, om[0], om[1] - .01, om[2], .15, .16, .165, bez, tur, 0, "top"); cubuk(R, om, di, .13, .138, bez, tur, "uzuv"); kutu(R, ...di, .105, .105, .105, bez, tur, 0, "top"); cubuk(R, di, el, .108, .112, bez, tur, "uzuv"); const o = om.map((x, i) => x * .55 + di[i] * .45), o2 = om.map((x, i) => x * .4 + di[i] * .6); cubuk(R, o, o2, .126, .132, kol, 0, "boru");
  }
  if (k.otur) { // eller onde birlesik, silah sandikta yaninda
    elCiz(zincir(R, yer(...sag), donY(-.5), donX(.7)), 1); elCiz(zincir(R, yer(...sol), donY(.5), donX(.7)), -1); silahCiz(zincir(R, yer(.56, .035, .1), donY(-.5), donZ(-PI / 2)), k.s, 0); return;
  }
  const GR = carp(R, G); silahCiz(GR, k.s, k.parla, 0, desenNo(k)); elCiz(carp(GR, yer(...T.sag)), 1); if (T.sol && !k.dolum) (k.s === "kivilcim" ? elCiz : altEl)(carp(GR, yer(...T.sol)), k.s === "kivilcim" ? -1 : 1); else kutu(R, ...sol, .075, .085, .08, RENK.eldiven);
}
let salX = 0, salY = 0;
function eldeki() {
  if (ben.olu) return; const k = ben, w = SILAH[k.s], n = k.nisan * k.nisan * (3 - 2 * k.nisan), T = TUTUS[k.s]; if (w.durbun && n > .8) return;
  const K = [kam.s[0],kam.u[0],-kam.f[0],goz[0], kam.s[1],kam.u[1],-kam.f[1],goz[1], kam.s[2],kam.u[2],-kam.f[2],goz[2]], v = Math.min(1, Math.hypot(k.vx, k.vz) / 5) * (1 - n * .85), bx = Math.sin(k.faz) * .011 * v, by = -Math.abs(Math.cos(k.faz)) * .012 * v + Math.sin(zaman * 1.6) * .0015;
  const dol = k.dolum ? 1 - k.dolum / w.dolum : 0, de = k.dolum ? Math.sin(Math.min(1, dol * 5, (1 - dol) * 5) * PI / 2) : 0, ge = k.gec / .35, te = k.tepme, uz = k.s === "kivilcim";
  let V = zincir(yer((uz ? .11 : .125) * (1 - n) + bx + salX * .3, (uz ? -.115 : -.142) * (1 - n) - T.g * n + by + salY * .3 - de * .03 - ge * .25, (uz ? -.42 : -.33) + (uz ? .02 : -.09) * n + te * .9), donY(-.05 * (1 - n) + salX), donX(te * 1.3 - ge * .9 + salY + de * .25), donZ(-de * .5 + bx * 2));
  if (w.bicak) { const s = k.sal ? Math.sin((1 - k.sal / .32) * PI) : 0; V = zincir(yer(.16 - s * .16 + bx, -.13 + by + s * .05 - ge * .25, -.36 - s * .14), donY(-.35 - s * .5), donX(1.0 - s * 1.05), donZ(.3 + s * .8)); }
  const M = carp(K, V); silahCiz(M, k.s, k.parla, dol, desenNo(k)); if (model.hazir) return elYeni(M, V, K, k, T.sol ? de > .3 ? [0, -.1 - .1 * Math.sin(dol * PI), -.1] : T.sol : null, !uz && de <= .3); const sag = nokta(V, T.sag); elCiz(carp(M, yer(...T.sag)), 1); const kol = (el, d) => { const di = el.map((x, i) => x * .5 + d[i] * .5); cubuk(K, d, el, .115, .12, RENK.bez, 2, "uzuv"); const b = el.map((x, i) => x * .84 + d[i] * .16), c = el.map((x, i) => x * .76 + d[i] * .24); cubuk(K, b, c, .092, .096, RENK.siyah, 0, "boru"); };
  kol([sag[0] + .02, sag[1] - .012, sag[2] + .03], [.27, -.42, .12]);
  if (T.sol) { const y = de > .3 ? [0, -.1 - .1 * Math.sin(dol * PI), -.1] : T.sol, sol = nokta(V, y), S = carp(M, yer(...y)); (uz || de > .3 ? elCiz : altEl)(S, uz || de > .3 ? -1 : 1); kol([sol[0] - .012, sol[1] - .03, sol[2] + .025], [-.2, -.42, .02]); }
}
function sahneCiz() {
  for (const k of kisiler) {
    if (k === ben && durum !== "menu") continue; if (k.olu > 2.6 || (durum !== "menu" && (k.x - goz[0]) * kam.f[0] + (k.z - goz[2]) * kam.f[2] < -6)) continue; const tur = ben && k !== ben ? (dost(k, ben) ? 7 : 6) : 2; askerCiz(k, tur);
    if (!k.olu) { const g = zemin(k.x, k.z, k.y); motor.ekle("leke", carp(yer(k.x, g + .025, k.z), [1.1,0,0,0, 0,.01,0,0, 0,0,1.1,0]), [0,0,0], 4); if (tur === 7) kutu(yer(k.x, k.y + 2.15, k.z), 0, 0, 0, .1, .1, .1, [.35,.7,1], 1, 0, "top"); }
  }
  if (durum === "menu") aracCiz(zincir(yer(DURUS[0] - 2.75, 0, DURUS[1] - 3.1), donY(PI - .62))); for (const i of izler) cubuk(BIRIM, i.a, i.b, .012, .012, [1, .88, .55], 1); for (const p of parcaciklar) kutu(yer(...p.p), 0, 0, 0, p.b, p.b, p.b, p.r);
  turCiz(); for (const d of delikler) kutu(yer(d.p[0] + d.n[0]*.004, d.p[1] + d.n[1]*.004, d.p[2] + d.n[2]*.004), 0, 0, 0, d.n[0] ? .01 : .07, d.n[1] ? .01 : .07, d.n[2] ? .01 : .07, [.12,.11,.1], 0, 0, "top");
}

// ---------- ekran yazilari ----------
let hasarT = 0, isabetT = 0, haberT = 0;
const yaz = (e, t) => { if (e.textContent !== t) e.textContent = t; }, E = Object.fromEntries(["hud","menu","pano","skBiz","skOnlar","sure","akis","art","isabet","can","mermi","haber","hasar","durbun","radar","kol","envanter"].map(i => [i, $("#" + i)]));
const [canB, canI] = [E.can.querySelector("b"), E.can.querySelector("i")], [mAd, mB, mY] = E.mermi.children, artI = [...E.art.children], rc = E.radar.getContext("2d");
function isabetGoster(k) { isabetT = 1; E.isabet.className = k ? "kafa" : ""; }
function haber(t, s) { yaz(E.haber, t); haberT = s; }
function akisYaz(a, b, kafa) { const d = document.createElement("div"); d.textContent = `${a.ad}  ›  ${b.ad}${kafa ? "  (kafa)" : ""}`; if (a === ben || b === ben) d.className = "ben"; E.akis.append(d); while (E.akis.children.length > 4) E.akis.firstChild.remove(); setTimeout(() => d.remove(), 5000); }
function radarKur() { const c = radarAlt = document.createElement("canvas"); c.width = 360; c.height = 228; const g = c.getContext("2d"), B = 360 / harita.w; g.fillStyle = "rgba(4,24,38,.62)"; g.fillRect(0, 0, 360, 228); harita.boy.forEach((b, i) => { if (!b) return; g.fillStyle = b > 2.7 ? "rgba(190,215,230,.5)" : "rgba(190,215,230,.26)"; g.fillRect(i % harita.w * B, (i / harita.w | 0) * B, B, B); }); if (rek()) { g.font = "800 38px Bahnschrift,Avenir Next Condensed,sans-serif"; g.textAlign = "center"; g.fillStyle = "#ffc72e"; ["1", "2"].forEach((s, n) => { const l = harita.bos.filter(i => harita.harf[i] === s), o = l.reduce((a, i) => [a[0] + i % harita.w, a[1] + (i / harita.w | 0)], [0, 0]); g.fillText("AB"[n], (o[0] / l.length + .5) * B, (o[1] / l.length + .5) * B + 14); }); } }
const yuvalar = [...document.querySelectorAll(".yuva")], pc = $("#pusula").getContext("2d"), yuvaSilah = (k, i) => [k.ana, "kivilcim", "kiymik"][i]; let yuvaR = "";
function yuvaYaz(k) {
  if (yuvaR !== k.ana + ayar.desen + !!model.resim) { yuvaR = k.ana + ayar.desen + !!model.resim; yuvalar.forEach((y, i) => kopya(y.firstChild, resimAdi(yuvaSilah(k, i)))); }
  yuvalar.forEach((y, i) => { const s = yuvaSilah(k, i), m = k.mermi[s]; y.classList.toggle("secili", k.s === s); yaz(y.lastChild, SILAH[s].bicak ? "" : k.s === s && k.dolum ? "Dolduruyor" : `${m[0]}/${m[1]}`); });
}
function pusulaCiz() {
  pc.clearRect(0, 0, 520, 44); pc.textAlign = "center"; pc.fillStyle = "#fff"; const d = ((ben.yaw * 180 / PI) % 360 + 360) % 360, AD = { 0: "K", 45: "KD", 90: "D", 135: "GD", 180: "G", 225: "GB", 270: "B", 315: "KB" };
  for (let a = Math.ceil((d - 65) / 15) * 15; a < d + 65; a += 15) { const g = (a % 360 + 360) % 360, x = 260 + (a - d) * 4; pc.globalAlpha = Math.max(0, 1 - Math.abs(a - d) / 65) ** .6; pc.fillRect(x - 1, 0, 2, 7); pc.font = AD[g] ? "700 28px Bahnschrift,Avenir Next Condensed,sans-serif" : "600 20px Bahnschrift,Avenir Next Condensed,sans-serif"; pc.fillText(AD[g] || g, x, 34); }
  pc.globalAlpha = 1; pc.fillStyle = "#ffc72e"; pc.beginPath(); pc.moveTo(253, 0); pc.lineTo(267, 0); pc.lineTo(260, 9); pc.fill();
}
function hudYaz(dt) {
  const k = ben, w = SILAH[k.s], m = k.mermi[k.s]; yaz(canB, String(k.can)); canI.style.transform = `scaleX(${k.can / 100})`; E.can.className = k.can < 35 ? "az" : ""; yuvaYaz(k); pusulaCiz();
  yaz(E.sure, `${sure / 60 | 0}:${String(Math.floor(sure % 60)).padStart(2, "0")}`);
  turHud(); if (takimMi()) { yaz(E.skBiz, String(puan[0])); yaz(E.skOnlar, String(puan[1])); } else { yaz(E.skBiz, String(ben.skor)); yaz(E.skOnlar, String(Math.max(0, ...kisiler.filter(b => b !== ben).map(b => b.skor)))); }
  hasarT = Math.max(0, hasarT - dt * 1.8); isabetT = Math.max(0, isabetT - dt * 5); E.hasar.style.opacity = Math.max(hasarT * .8, k.can < 30 && !k.olu ? .3 : 0); E.isabet.style.opacity = isabetT; if (haberT > 0 && (haberT -= dt) <= 0) yaz(E.haber, "");
  if (k.olu && (!tur || haberT <= 0)) yaz(E.haber, tur ? (k.katil && k.olu < 3 ? k.katil.ad + " seni vurdu" : izlenen ? "İzleniyor: " + izlenen.ad : "Sonraki turda doğacaksın") : k.katil ? `${k.katil.ad} seni vurdu. ${Math.ceil(3 - k.olu)}` : "");
  const db = w.durbun && k.nisan > .8 && !k.olu; E.durbun.style.display = db ? "block" : "none"; E.art.style.display = db || k.olu || (k.nisan > .7 && !w.bicak && k.s !== "kartopu") ? "none" : "";
  if (!w.bicak) { const r = Math.max(3, Math.tan(sapma(k) * PI / 180) / kam.tanY * BOY_ / 2); artI.forEach((e, i) => { const y = i > 1, s = i % 2 ? 1 : -1; e.style.cssText = y ? `width:2px;height:8px;left:-1px;top:${s > 0 ? r : -r - 8}px` : `height:2px;width:8px;top:-1px;left:${s > 0 ? r : -r - 8}px`; }); }
  const RO = 180 / harita.w; rc.clearRect(0, 0, 360, 228); rc.drawImage(radarAlt, 0, 0);
  for (const b of kisiler) { if (b.olu || b === ben) continue; const d = dost(b, ben); if (!d && !(zaman - (b.sesli || -9) < 1.2 || b.parla > 0)) continue; rc.fillStyle = d ? "#6fc0ff" : "#ff5f4f"; rc.beginPath(); rc.arc(b.x * RO, b.z * RO, 8, 0, 7); rc.fill(); }
  if (tur && tur.kur && zaman % .6 < .4) { rc.fillStyle = "#ff3b2e"; rc.fillRect(tur.kur.x * RO - 8, tur.kur.z * RO - 8, 16, 16); } if (k.olu) return;
  rc.save(); rc.translate(k.x * RO, k.z * RO); rc.rotate(k.yaw); rc.fillStyle = "#ffd166"; rc.beginPath(); rc.moveTo(0, -16); rc.lineTo(11, 12); rc.lineTo(0, 6); rc.lineTo(-11, 12); rc.fill(); rc.restore();
}

// ---------- mac akisi ----------
function haritaAc(lobide) { tur = null; harita = new Harita(ayar.harita, lobide); motor.haritaKur(harita); radarKur(); delikler = []; izler = []; parcaciklar = []; }
const DURUS = [30, 27]; let lobiDon = 0, envGec = 0;
// Askerin yaninda duran kendi kar aracimiz
function aracCiz(M) {
  const g = ayar.harita, B = g === "zirve" ? [.62,.68,.72] : g === "kum" ? [.74,.56,.33] : [.24,.42,.46], K = [.2,.2,.21], S = [.1,.1,.1], T = [.42,.43,.45], kt = (...a) => kutu(M, ...a), cb = (a, b, r, c = K) => cubuk(M, a, b, r, r, c, 3, "boru");
  kt(0,.74,.05,1.5,.42,3.5,B,3); kt(0,.53,0,1.3,.16,3.3,S); kt(0,1.0,-1.18,1.42,.2,1.15,B,3); kt(0,1.105,-1.18,.7,.05,.9,B,3); kt(0,.99,.62,1.52,.16,2.2,B,3); kt(0,1.03,.62,1.3,.12,2.0,S);
  kt(0,.86,-1.76,1.24,.34,.08,K,3); for (let i = -4; i < 5; i++) kt(i * .075,.86,-1.8,.028,.26,.05,S); for (const x of [-1, 1]) {
    kt(x*.5,.88,-1.79,.24,.24,.1,K,3,0,"top"); kt(x*.5,.88,-1.83,.18,.18,.06,[.95,.93,.82],1,0,"top"); kt(x*.72,.74,-1.8,.08,.05,.05,[1,.62,.15],1);
    for (const z of [-1.12, 1.22]) { kt(x*.8,.9,z,.32,.1,1.02,K,3); kt(x*.8,.82,z-.5,.32,.2,.06,K,3); kt(x*.8,.82,z+.5,.32,.2,.06,K,3); const W = zincir(M, yer(x*.79,.42,z), donZ(PI/2)), te = (r, b, c, tur = 0) => motor.ekle("boru", carp(W, [r,0,0,0, 0,b,0,0, 0,0,r,0]), c, tur); te(.84,.26,S); te(.8,.3,S); te(.46,.31,T,3); te(.2,.34,K,3); for (let i = 0; i < 14; i++) { const D = zincir(M, yer(x*.79,.42,z), donX(i/14*6.2832)); kutu(D,0,.415,0,.28,.03,.07,S); } for (let i = 0; i < 6; i++) { const D = zincir(M, yer(x*.79,.42,z), donX(i/6*6.2832)); kutu(D,x*.165,.15,0,.02,.05,.05,S); } }
    cb([x*.68,1.02,-.55],[x*.62,1.72,-.22],.055); cb([x*.62,1.72,-.22],[x*.62,1.74,1.5],.055); cb([x*.62,1.74,1.5],[x*.68,1.05,1.66],.055); cb([x*.62,1.73,.62],[x*.68,1.05,.62],.055); kt(x*.36,1.16,.15,.46,.14,.46,S,0,0,"yumusak"); kt(x*.36,1.4,.38,.46,.5,.13,S,0,-.12,"yumusak"); kt(x*.86,1.18,-.5,.2,.15,.06,K,0,0,"yumusak"); cb([x*.7,1.05,-.45],[x*.82,1.16,-.48],.025); kt(x*.77,.76,.05,.03,.06,1.5,K,3); cb([x*.84,.48,-.6],[x*.84,.48,.7],.07);
  }
  for (const [y,z] of [[1.72,-.22],[1.73,.62],[1.74,1.5]]) cb([-.62,y,z],[.62,y,z],.055); cb([-.68,1.05,-.54],[.68,1.05,-.54],.05); cb([-.72,.62,-1.98],[.72,.62,-1.98],.1); for (const x of [-.5,.5]) { cb([x,.62,-1.98],[x,.6,-1.7],.07); cb([x,.62,-1.98],[x,1.02,-1.96],.05); } cb([-.5,1.02,-1.96],[.5,1.02,-1.96],.05); kt(0,.58,-2.0,.34,.15,.17,T,3);
  for (let i = 0; i < 4; i++) { kt(-.42+i*.28,1.84,-.2,.19,.17,.12,K,3,0,"yumusak"); kt(-.42+i*.28,1.84,-.27,.14,.13,.03,[.98,.95,.8],1,0,"top"); } kt(0,1.22,1.25,1.0,.3,.55,[.33,.35,.26],2,0,"yumusak"); kt(-.3,1.5,1.2,.42,.26,.5,[.4,.36,.28],2,0,"yumusak"); kt(.32,1.47,1.25,.3,.22,.46,[.55,.2,.12],3);
  if (g === "zirve") { kt(0,1.13,-1.1,1.2,.07,.85,[.95,.97,1],0,0,"yumusak"); for (const x of [-.8,.8]) kt(x,.96,1.2,.26,.06,.8,[.95,.97,1],0,0,"yumusak"); }
}
function kopya(hedef, ad) { const r = typeof ad === "string" ? resimler[ad] : ad; hedef.textContent = ""; if (!r) return; const c = el("canvas"); c.width = r.width; c.height = r.height; c.getContext("2d").drawImage(r, 0, 0); hedef.append(c); }
function ustYaz() {
  yaz($("#adYaz"), ayar.ad); const s = $("#sesAc"); yaz(s, ayar.ses ? "SES AÇIK" : "SES KAPALI"); s.classList.toggle("kapali", !ayar.ses); app.style.setProperty("--nisangah", NISANGAH[ayar.nisangah]);
  yaz($("#modKart b"), MOD[ayar.mod].ad + "  |  " + TEMA[ayar.harita].ad); yaz($("#modKart small"), MOD[ayar.mod].alt); $("#modKart").dataset.harita = ayar.harita; yaz($("#silahKart b"), SILAH[ayar.silah].ad); yaz($("#silahKart small"), desenNo(ayar, ayar.silah) ? DESEN[desenNo(ayar, ayar.silah)][0] : SILAH[ayar.silah].rol); if (model.resim) for (const s of HEPSI) silahResmi(s, desenNo(ayar, s)); kopya($("#silahKart span"), resimAdi(ayar.silah)); kopya($("#profilR"), "kask_" + ayar.kask);
}
const resimAdi = (s, i = desenNo(ayar, s)) => "silah_" + s + "_" + i;
// Envanter: kutulara dokununca asker hemen degisir
const SEKME = { giysi: ["GİYSİ", () => Object.entries(GIYSI).map(([k, v]) => [k, v[0]])], kask: ["KASK", () => Object.entries(KASK).map(([k, v]) => [k, v[0]])], silah: ["SİLAH", () => []], nisangah: ["NİŞAN", () => Object.keys(NISANGAH).map(k => [k, ""])] };
// Ustte silahlar, altta secili silahin desenleri
function silahSec(d) {
  d.textContent = ""; const kutu = (ad, resim, secili, bas) => { const b = el("button", "esya", el("span"), el("small", "", ad)); kopya(b.firstChild, resim); b.setAttribute("aria-pressed", secili); b.onclick = () => { ses.ac(); ses.tik(1700); const y = d.scrollTop; bas(); kaydet(); ustYaz(); silahSec(d); d.scrollTop = y; }; d.append(b); };
  for (const s of HEPSI) kutu(SILAH[s].ad, resimAdi(s), ben.s === s, () => { ben.s = s; if (ANA.includes(s)) ayar.silah = s; });
  d.append(el("p", "ara", SILAH[ben.s].ad + " desenleri")); const s = ben.s, y = HEPSI.indexOf(s), su = desenNo(ayar, s);
  DESEN.forEach(([ad], i) => kutu(ad, silahResmi(s, i), i === su, () => { ayar.desen = ben.desen = ayar.desen.slice(0, y) + i.toString(16) + ayar.desen.slice(y + 1); }));
}
function envanter(a) {
  E.envanter.hidden = !a; E.menu.classList.toggle("env", !!a); if (!a) { ben.s = ayar.silah; return; } for (const b of $("#sekmeler").children) b.setAttribute("aria-pressed", b.dataset.s === a); const d = $("#kutular"); d.textContent = ""; d.scrollTop = 0;
  if (a === "silah") return silahSec(d); ben.s = ayar.silah;
  for (const [k, ad] of SEKME[a][1]()) { const b = el("button", "esya", el("span"), el("small", "", ad)); if (a === "nisangah") { b.firstChild.append(el("i"), el("i"), el("i"), el("i")); b.style.setProperty("--renk", NISANGAH[k]); b.setAttribute("aria-label", "Nişangâh rengi " + k); } else kopya(b.firstChild, a + "_" + k);
    b.setAttribute("aria-pressed", ayar[a] === k); b.onclick = () => { ayar[a] = k; kaydet(); ses.ac(); ses.tik(1700); for (const x of d.children) x.setAttribute("aria-pressed", x === b); if (a !== "nisangah") ben[a] = k; ustYaz(); }; d.append(b); }
}
// Oda kodu oyunun kendi harfleriyle yazilir; bilgisayarda klavye de calisir
let kodTus = null;
function kodYaz() {
  let k = ""; const kutular = [0,1,2,3,4].map(() => el("b")), goster = () => kutular.forEach((b, i) => { yaz(b, k[i] || ""); b.classList.toggle("sira", i === k.length); }), bas = h => { ses.ac(); ses.tik(1700); if (k.length < 5) k += h; goster(); }, sil = () => { k = k.slice(0, -1); goster(); }, gir = () => { if (k.length === 5) odayaGir(k); };
  const d = el("div", "harfler"); for (const h of "ABCDEFGHIJKLMNOPQRSTUVWXYZ") { const b = el("button", "", h); b.onclick = () => bas(h); d.append(b); } const s = el("button", "", "⌫"); s.setAttribute("aria-label", "Sil"); s.onclick = sil; d.append(s);
  kodTus = e => { const h = e.key.toLocaleUpperCase("tr").replace("İ", "I"); if (/^[A-Z]$/.test(h) && !e.ctrlKey) bas(h); else if (e.key === "Backspace") sil(); else if (e.key === "Enter") gir(); else return; e.preventDefault(); };
  goster(); const kapat = () => { E.pano.hidden = true; }; pano("Oda kodunu yaz", [el("div", "kod", ...kutular), d], [["Vazgeç", kapat], ["ODAYA GİR", gir, true]]);
}
addEventListener("keydown", e => { if (kodTus && !E.pano.hidden && document.querySelector(".harfler")) kodTus(e); });
addEventListener("paste", e => { if (!kodTus || E.pano.hidden || !document.querySelector(".harfler")) return; for (const h of e.clipboardData.getData("text").toUpperCase().replace(/[^A-Z]/g, "").slice(0, 5)) kodTus({ key: h, preventDefault() {} }); });
function modSec() { // oyun modu ve harita ayni pencerede
  const grup = (a, l) => { const d = el("div", "secenek"); for (const [k, ad, alt] of l) { const b = el("button", "", ad); if (alt) b.append(el("small", "", alt)); b.setAttribute("aria-pressed", ayar[a] === k); b.onclick = () => { ayar[a] = k; kaydet(); ses.ac(); ses.tik(1700); for (const x of d.children) x.setAttribute("aria-pressed", x === b); if (a === "harita") { haritaAc(true); } ustYaz(); }; d.append(b); } return d; };
  pano("Maçını seç", [grup("mod", Object.entries(MOD).map(([k, v]) => [k, v.ad, v.alt])), grup("harita", Object.entries(TEMA).map(([k, v]) => [k, v.ad]))], [["Tamam", () => { E.pano.hidden = true; }, true]]);
}
function lobi() {
  agKapat(); durum = "menu"; haritaAc(true); ben = yeniKisi(ayar.ad, 0, false); [ben.x, ben.z] = DURUS; ben.y = 0; ben.poz = true; ben.s = ayar.silah; ben.giysi = ayar.giysi; ben.kask = ayar.kask; ben.desen = ayar.desen; lobiDon = 0; ben.yaw = PI + .3; kisiler = [ben]; ustYaz(); envanter(null); E.hud.hidden = E.pano.hidden = true; E.menu.hidden = false; E.hasar.style.opacity = 0; E.durbun.style.display = "none"; if (document.pointerLockElement) document.exitPointerLock();
}
function basla() {
  ses.ac(); haritaAc(); const m = MOD[ayar.mod], ad = [...ADLAR].sort(() => Math.random() - .5); puan = [0, 0]; zaman = 0; sure = 480; turBasla(); ben = yeniKisi(ayar.ad, 0, false); kisiler = [ben];
  for (let i = 1; i < m.kisi; i++) kisiler.push(yeniKisi(ad[i - 1], m.takim ? (i < m.kisi / 2 ? 0 : 1) : i, true)); kisiler.forEach((k, i) => { k.no = i + 1; });
  const GA = Object.keys(GIYSI), KA = Object.keys(KASK); for (const k of kisiler) { k.giysi = k === ben ? ayar.giysi : GA[Math.random() * GA.length | 0]; k.kask = k === ben ? ayar.kask : KA[Math.random() * KA.length | 0]; k.desen = k === ben ? ayar.desen : Array.from(HEPSI, () => (Math.random() * DESEN.length | 0).toString(16)).join(""); k.olu = 1; } for (const k of kisiler) dog(k); E.akis.textContent = ""; E.menu.hidden = E.pano.hidden = true; E.hud.hidden = false; hasarT = 0; durum = "oyun"; haber(takimMi() ? "Mavi takımdasın, kırmızıları vur" : "Herkes rakip, 30 skora ulaş", 3);
}
function pano(bas, ic, tuslar) { yaz($("#panoBas"), bas); const p = $("#panoIc"); p.textContent = ""; p.append(...ic); const t = $("#panoTus"); t.textContent = ""; for (const [ad, is, ana] of tuslar) { const b = document.createElement("button"); b.textContent = ad; if (ana) b.className = "ana"; b.onclick = () => { ses.ac(); is(); }; t.append(b); } E.pano.hidden = false; }
const el = (t, c, ...i) => { const e = document.createElement(t); if (c) e.className = c; e.append(...i); return e; };
function tablo() {
  const cizel = (l, ad) => { const t = el("table"), b = el("tr", "", el("th", "", ad), el("th", "", "Vurma"), el("th", "", "Ölme")); t.append(b); for (const k of l) t.append(el("tr", k === ben ? "ben" : "", el("td", "", k.ad), el("td", "", String(k.skor)), el("td", "", String(k.olum)))); return t; }, s = [...kisiler].sort((a, b) => b.skor - a.skor || a.olum - b.olum);
  return takimMi() ? el("div", "ikili", cizel(s.filter(k => !k.tk), `Mavi: ${puan[0]}`), cizel(s.filter(k => k.tk), `Kırmızı: ${puan[1]}`)) : cizel(s, "Oyuncu");
}
function birak() { giris.x = giris.z = 0; giris.ates = false; parmaklar.clear(); for (const k in klavye) klavye[k] = false; tuslariYaz(); }
function duraklat() {
  if (durum !== "oyun") return; if (ag) { if (!E.pano.hidden) return; birak(); pano("Maç sürüyor", [tablo()], [["Maçtan çık", lobi], ["Arkadaş çağır", davetEt], ["Ayarlar", () => ayarlar(() => { E.pano.hidden = true; duraklat(); })], ["Devam et", devam, true]]); if (document.pointerLockElement) document.exitPointerLock(); return; }
  durum = "dur"; birak(); if (document.pointerLockElement) document.exitPointerLock(); pano("Oyun durdu", [tablo()], [["Lobiye dön", lobi], ["Ayarlar", () => ayarlar(() => { durum = "oyun"; duraklat(); })], ["Devam et", devam, true]]); }
function devam() { E.pano.hidden = true; durum = "oyun"; son = performance.now(); kilitle(); }
function bitir() {
  if (durum !== "oyun") return; durum = "son"; birak(); if (document.pointerLockElement) document.exitPointerLock(); const s = [...kisiler].sort((a, b) => b.skor - a.skor || a.olum - b.olum), sira = s.indexOf(ben) + 1, biz = puan[ben.tk ? 1 : 0], onlar = puan[ben.tk ? 0 : 1], bas = takimMi() ? (biz === onlar ? "Berabere" : biz > onlar ? "Kazandınız!" : "Kaybettiniz") : sira === 1 ? "Kazandın!" : `${sira}. oldun`;
  for (let i = 0; i < 4; i++) ses.cal("ton", { guc: .2, sure: .4, sik: ((takimMi() ? biz > onlar : sira === 1) ? [523, 659, 784, 1047] : [440, 392, 349, 330])[i], dalga: "triangle", bas: i * .14 });
  setTimeout(() => { if (durum === "son") pano(bas, [tablo()], ag ? [["Lobiye dön", lobi], ["Yeni maç başlıyor", () => {}, true]] : [["Lobiye dön", lobi], ["Tekrar oyna", basla, true]]); }, 900); if (ag) agBitti();
}
function ayarlar(geri) {
  const sayi = (ad, a, en, cok) => { const b = el("b", "", String(ayar[a])), ek = d => { ayar[a] = kisit(ayar[a] + d, en, cok); yaz(b, String(ayar[a])); kaydet(); ses.ac(); ses.tik(1600); }, x = el("button", "", "−"), y = el("button", "", "+"); x.setAttribute("aria-label", ad + " azalt"); y.setAttribute("aria-label", ad + " artır"); x.onclick = () => ek(-1); y.onclick = () => ek(1); return el("div", "ayar", el("span", "", ad), x, b, y); };
  const y = el("button", "genis", ayar.yardim ? "Açık" : "Kapalı"); y.onclick = () => { ayar.yardim = !ayar.yardim; yaz(y, ayar.yardim ? "Açık" : "Kapalı"); kaydet(); };
  const d = el("button", "genis", ayar.donTus ? "Açık" : "Kapalı"), q = el("button", "genis", "Ayarla"); d.onclick = () => { ayar.donTus = !ayar.donTus; yaz(d, ayar.donTus ? "Açık" : "Kapalı"); kaydet(); tusYerles(); }; q.onclick = () => duzenAc(geri);
  const m = el("button", "genis", ayar.konusma ? "Açık" : "Kapalı"); m.onclick = () => { ayar.konusma = !ayar.konusma; yaz(m, ayar.konusma ? "Açık" : "Kapalı"); kaydet(); ses.ac(); };
  const hf = el("button", "genis", ayar.hafif ? "Açık" : "Kapalı"); hf.onclick = () => { ayar.hafif = !ayar.hafif; motor.kalite = enKalite(); yaz(hf, ayar.hafif ? "Açık" : "Kapalı"); kaydet(); };
  const z = el("button", "genis", ZOR[ayar.zorluk].ad); z.onclick = () => { const a = Object.keys(ZOR); ayar.zorluk = a[(a.indexOf(ayar.zorluk) + 1) % a.length]; yaz(z, ZOR[ayar.zorluk].ad); kaydet(); };
  pano("Ayarlar", [sayi("Kaydırma hızı", "hassas", 3, 25), sayi("Dönme tuşu hızı", "donus", 3, 25), el("div", "ayar", el("span", "", "Dönme tuşları"), d), el("div", "ayar", el("span", "", "Tuşların yeri ve boyu"), q), sayi("Ses", "ses", 0, 10), el("div", "ayar", el("span", "", "Oyuncuların konuşması"), m), el("div", "ayar", el("span", "", "Nişan yardımı (dokunmatikte)"), y), el("div", "ayar", el("span", "", "Hafif görüntü (telefon zorlanırsa)"), hf), el("div", "ayar", el("span", "", "Alıştırma botları"), z), el("p", "not", "iPhone'da tam ekran: Safari'de Paylaş'a bas, Ana Ekrana Ekle'yi seç, oyunu simgesinden aç.")], [["Tamam", geri || (() => { E.pano.hidden = true; ustYaz(); }), true]]);
}
function menuKur() {
  for (const a in SEKME) { const b = el("button", "", SEKME[a][0]); b.dataset.s = a; b.onclick = () => { ses.ac(); ses.tik(1600); envanter(a); }; $("#sekmeler").append(b); } for (const b of document.querySelectorAll("#altMenu [data-s]")) b.onclick = () => { ses.ac(); ses.tik(1600); envanter(b.dataset.s); };
  $("#envKapat").onclick = () => envanter(null); $("#silahKart").onclick = () => envanter("silah"); $("#profilR").onclick = () => envanter("giysi"); $("#modKart").onclick = modSec;
  // Parmakla surukleyince asker doner
  let tut = null; E.menu.addEventListener("pointerdown", e => { if (e.target === E.menu) tut = yerel(e)[0]; }); addEventListener("pointermove", e => { if (tut === null || durum !== "menu") return; const x = yerel(e)[0]; lobiDon -= (x - tut) * .011; tut = x; }); for (const o of ["pointerup", "pointercancel"]) addEventListener(o, () => { tut = null; });
  $("#oyna").onclick = () => { ses.ac(); macBul(); }; $("#alistir").onclick = () => { basla(); kilitle(); }; agMenu(); $("#ayarAc").onclick = () => ayarlar(); let eskiSes = ayar.ses || 7; $("#sesAc").onclick = () => { if (ayar.ses) { eskiSes = ayar.ses; ayar.ses = 0; } else ayar.ses = eskiSes; kaydet(); ses.ac(); ses.tik(1600); ustYaz(); }; $("#adYaz").onclick = () => { const g = el("input", "yazi"), bit = () => { ayar.ad = g.value.trim().slice(0, 12) || "Sen"; ben.ad = ayar.ad; kaydet(); ustYaz(); g.blur(); E.pano.hidden = true; }; g.maxLength = 12; g.value = ayar.ad; g.autocomplete = "off"; g.setAttribute("aria-label", "Adın"); g.onkeydown = e => { if (e.key === "Enter") bit(); }; pano("Adını yaz", [g], [["Vazgeç", () => { E.pano.hidden = true; }], ["Tamam", bit, true]]); g.focus(); g.select(); }; $("#dur").onclick = duraklat;
}

// ---------- dokunma ----------
const parmaklar = new Map(), padlar = [...document.querySelectorAll(".pad")];
function tuslariYaz() { const acik = new Set([...parmaklar.values()].map(p => p.is)); for (const p of padlar) { const k = p.dataset.k; p.classList.toggle("acik", k === "nisan" ? giris.nisan : k === "egil" ? giris.egil : acik.has(k)); } }
// ---------- tus yerlesimi ----------
let duzenAcik = false, seciliTus = null;
const tusAdi = p => p.classList[1] === "don" ? p.classList[2] : p.classList[1];
function tusYerles() {
  for (const p of padlar) { const t = ayar.tus[tusAdi(p)]; p.hidden = p.classList.contains("don") ? !ayar.donTus : p.classList.contains("bomba") && !duzenAcik; p.style.cssText = t ? `left:${kisit(t[0], .03, .97) * EN}px;top:${kisit(t[1], .06, .94) * BOY_}px;right:auto;bottom:auto;transform:translate(-50%,-50%) scale(${kisit(t[2], .6, 1.8)})` : ""; }
}
function tusYeri(p) { const a = tusAdi(p); if (!ayar.tus[a]) { const b = p.getBoundingClientRect(), y = yerel({ clientX: b.x + b.width / 2, clientY: b.y + b.height / 2 }); ayar.tus[a] = [y[0] / EN, y[1] / BOY_, 1]; } return ayar.tus[a]; }
function duzenAc(geri) {
  const h = E.hud.hidden; duzenAcik = true; birak(); app.classList.add("duzende"); E.hud.hidden = false; $("#duzen").hidden = false; kolYaz(); tusYerles(); sec(padlar[0]);
  $("#tusTamam").onclick = () => { duzenAcik = false; app.classList.remove("duzende"); sec(null); E.hud.hidden = h; $("#duzen").hidden = true; kaydet(); ayarlar(geri); };
}
function sec(p) { seciliTus = p; for (const x of padlar) x.classList.toggle("secili", x === p); }
for (const p of padlar) {
  let tut = null;
  p.addEventListener("pointerdown", e => { if (!duzenAcik) return; e.preventDefault(); sec(p); const t = tusYeri(p), y = yerel(e); tut = [t[0] - y[0] / EN, t[1] - y[1] / BOY_]; try { p.setPointerCapture(e.pointerId); } catch {} });
  p.addEventListener("pointermove", e => { if (!duzenAcik || !tut) return; const t = tusYeri(p), y = yerel(e); t[0] = kisit(y[0] / EN + tut[0], .03, .97); t[1] = kisit(y[1] / BOY_ + tut[1], .06, .94); tusYerles(); });
  for (const o of ["pointerup", "pointercancel"]) p.addEventListener(o, () => { tut = null; if (duzenAcik) kaydet(); });
}
for (const [a, k] of [["#tusKucul", -.1], ["#tusBuyut", .1]]) $(a).onclick = () => { if (!seciliTus) return; const t = tusYeri(seciliTus); t[2] = kisit(Math.round((t[2] + k) * 10) / 10, .6, 1.8); tusYerles(); kaydet(); };
$("#tusSifirla").onclick = () => { ayar.tus = {}; tusYerles(); kaydet(); };
function kolYaz(p) { const y = p ? p.bas : [Math.max(120, EN * .15), BOY_ - 92]; E.kol.style.left = y[0] + "px"; E.kol.style.top = y[1] + "px"; E.kol.firstElementChild.style.transform = p ? `translate(${giris.x * 40}px,${giris.z * 40}px)` : ""; }
app.addEventListener("touchstart", e => {
  giris.dokunma = true; document.body.classList.remove("fareli"); if (duzenAcik) return; if (durum !== "oyun" || !E.pano.hidden || e.target.closest("button")) return; e.preventDefault(); ses.ac();
  for (const t of e.changedTouches) {
    const yv = yuvalar.findIndex(v => { const b = v.getBoundingClientRect(); return t.clientX > b.left && t.clientX < b.right && t.clientY > b.top && t.clientY < b.bottom; }); if (yv >= 0) { gecir(ben, yuvaSilah(ben, yv)); parmaklar.set(t.identifier, { is: "bos", bas: yerel(t), son: yerel(t) }); continue; }
    const y = yerel(t), r = padlar.filter(p => !p.hidden).map(p => { const b = p.getBoundingClientRect(); return [p, Math.hypot(t.clientX - b.x - b.width / 2, t.clientY - b.y - b.height / 2) - b.width / 2]; }).sort((a, b) => a[1] - b[1])[0]; let is = r[1] < 7 ? r[0].dataset.k : null; if (ben.olu) is = "bos";
    if (!is) is = y[0] < EN * .42 && ![...parmaklar.values()].some(p => p.is === "kol") ? "kol" : "bak"; const p = { is, bas: y, son: y }; parmaklar.set(t.identifier, p);
    if (is === "ates") giris.ates = true; else if (is === "nisan") giris.nisan = !giris.nisan; else if (is === "egil") giris.egil = !giris.egil; else if (is === "zipla") giris.zipla = true; else if (is === "doldur") doldur(ben); else if (is === "silah") gecir(ben, ben.s === ben.ana ? "kivilcim" : ben.s === "kivilcim" ? "kiymik" : ben.ana); else if (is === "kol") kolYaz(p);
  } tuslariYaz();
}, { passive: false });
app.addEventListener("touchmove", e => {
  if (e.target.closest && e.target.closest("#panoIc,#kutular")) return; if (e.cancelable) e.preventDefault(); if (durum !== "oyun") return;
  for (const t of e.changedTouches) { const p = parmaklar.get(t.identifier); if (!p) continue; const y = yerel(t); if (p.is === "kol") { let x = (y[0] - p.bas[0]) / 46, z = (y[1] - p.bas[1]) / 46; const L = Math.hypot(x, z); if (L > 1) { x /= L; z /= L; } giris.x = L < .16 ? 0 : x; giris.z = L < .16 ? 0 : z; kolYaz(p); } else if (p.is === "bak" || p.is === "ates" || p.is === "nisan") bak(y[0] - p.son[0], y[1] - p.son[1], .0062); p.son = y; }
}, { passive: false });
const kalk = e => { for (const t of e.changedTouches) { const p = parmaklar.get(t.identifier); if (!p) continue; parmaklar.delete(t.identifier); if (p.is === "kol") { giris.x = giris.z = 0; kolYaz(); } if (p.is === "ates") giris.ates = [...parmaklar.values()].some(x => x.is === "ates"); } tuslariYaz(); };
app.addEventListener("touchend", kalk); app.addEventListener("touchcancel", kalk);
for (const o of ["gesturestart", "dblclick", "contextmenu"]) document.addEventListener(o, e => e.preventDefault());

// ---------- bilgisayar: fare ve klavye ----------
if (!matchMedia("(pointer:coarse)").matches) document.body.classList.add("fareli");
function kilitle() { if (document.body.classList.contains("fareli")) { const s = app.requestPointerLock && app.requestPointerLock(); if (s && s.catch) s.catch(() => {}); } }
addEventListener("mousemove", e => { if (document.pointerLockElement && durum === "oyun") bak(e.movementX, e.movementY, .0022); });
app.addEventListener("mousedown", e => { if (duzenAcik || durum !== "oyun" || !E.pano.hidden || giris.dokunma || e.target.closest("button")) return; if (!document.pointerLockElement) return kilitle(); if (e.button === 0) giris.ates = true; if (e.button === 2) giris.nisan = true; });
addEventListener("mouseup", e => { if (giris.dokunma) return; if (e.button === 0) giris.ates = false; if (e.button === 2) giris.nisan = false; });
document.addEventListener("pointerlockchange", () => { if (!document.pointerLockElement && durum === "oyun" && !giris.dokunma) duraklat(); });
addEventListener("keydown", e => { if (duzenAcik || durum !== "oyun" || !E.pano.hidden) return; klavye[e.code] = true; if (e.code === "KeyR") doldur(ben); if (e.code === "Digit1") gecir(ben, ben.ana); if (e.code === "Digit2") gecir(ben, "kivilcim"); if (e.code === "Digit3") gecir(ben, "kiymik"); if (e.code === "Escape") duraklat(); if (["Space", "Tab"].includes(e.code)) e.preventDefault(); });
addEventListener("keyup", e => { klavye[e.code] = false; });
document.addEventListener("visibilitychange", () => { if (document.hidden) duraklat(); });

// ---------- dongu ----------
let son = performance.now(), kareT = 0, kareN = 0;
function adimla(dt) {
  zaman += dt; if (durum === "oyun" && !tur && (!ag || ag.sahip && kisiler.length > 1)) { sure -= dt; if (sure <= 0) { sure = 0; bitir(); } } if (ag && durum !== "menu") agAdim(dt); if (durum === "menu" && ag) return; turAdim(dt);
  for (const k of kisiler) { if (k.olu) { k.olu += dt; if (k.olu > 3 && durum === "oyun" && !tur && (!ag || k === ben)) dog(k); continue; } if (durum !== "oyun") continue; if (k.bot) botDusun(k, dt); else if (k.uzak) agYurut(k, dt); else benOyna(dt); if (k.parla > 0 || (Math.hypot(k.vx, k.vz) > 4 && Math.hypot(k.x - ben.x, k.z - ben.z) < 9)) k.sesli = zaman; }
  for (let i = 0; i < kisiler.length; i++) for (let j = i + 1; j < kisiler.length; j++) { const a = kisiler[i], b = kisiler[j]; if (a.olu || b.olu) continue; const x = b.x - a.x, z = b.z - a.z, d = Math.hypot(x, z); if (d > .01 && d < .66 && Math.abs(a.y - b.y) < 1.5) { const o = (.66 - d) / d / 2; for (const [k, s] of [[a, -1], [b, 1]]) if (!carpar(k.x + x * o * s, k.z + z * o * s, k.y)) { k.x += x * o * s; k.z += z * o * s; } } }
  izler = izler.filter(i => (i.t -= dt) > 0); parcaciklar = parcaciklar.filter(p => { p.v[1] -= 9 * dt; for (let i = 0; i < 3; i++) p.p[i] += p.v[i] * dt; p.b *= 1 - dt * 1.5; return (p.t -= dt) > 0; });
}
function kamera(dt) {
  let z = 1;
  if (durum === "menu") { envGec += ((E.envanter.hidden ? 0 : 1) - envGec) * Math.min(1, dt * 7); const s = Math.sin(zaman * .3) * .05; goz[0] = DURUS[0] + .12 + s + envGec * .52; goz[1] = 1.0; goz[2] = DURUS[1] + 3.45; kam.yaw = -s * .25; kam.pitch = 0; ben.yaw = PI + .3 + lobiDon; }
  else if (ben.olu && izleKamera());
  else if (ben.olu) { goz[0] = ben.x; goz[1] = Math.max(.45, gozY(ben) - ben.olu * 2.6); goz[2] = ben.z; const k = ben.katil; if (k && k !== ben) kam.yaw += aciFark(Math.atan2(k.x - ben.x, -(k.z - ben.z)), kam.yaw) * Math.min(1, dt * 4); kam.pitch *= .95; }
  else { const e = kam.yaw, p = kam.pitch; goz[0] = ben.x; goz[1] = gozY(ben); goz[2] = ben.z; kam.yaw = ben.yaw; kam.pitch = ben.pitch + ben.tepme; z = 1 + (SILAH[ben.s].zum - 1) * ben.nisan; const o = Math.min(1, dt * 10); salX += (kisit(-aciFark(kam.yaw, e) * .5, -.05, .05) - salX) * o; salY += (kisit(-(kam.pitch - p) * .4, -.04, .04) - salY) * o; }
  kam.f = yonu(kam.yaw, kam.pitch); kam.s = [Math.cos(kam.yaw), 0, Math.sin(kam.yaw)]; const s = kam.s, f = kam.f; kam.u = [s[1]*f[2]-s[2]*f[1], s[2]*f[0]-s[0]*f[2], s[0]*f[1]-s[1]*f[0]]; kam.tanY = durum === "menu" ? .325 : Math.min(.75, 1 / (EN / BOY_)) / z;
}
function kare(simdi) {
  requestAnimationFrame(kare); olcuBak(); const gecen = simdi - son; son = simdi; if (durum === "dur" || kopuk) return; const dt = kisit(gecen / 1000, 0, .1);
  for (let k = dt; k > .0001; k -= 1 / 40) adimla(Math.min(k, 1 / 40));
  // Telefon yavaslarsa goruntu inceligi kendiliginden azalir
  if (gecen < 200) { kareT += gecen; if (++kareN >= 60) { const o = kareT / kareN; if (o > 24 && motor.kalite > .55) motor.kalite *= .87; else if (o < 17.5 && motor.kalite < enKalite()) motor.kalite = Math.min(enKalite(), motor.kalite * 1.04); kareT = kareN = 0; } }
  kamera(dt); motor.boyutla(EN, BOY_); motor.ciz(kam, sahneCiz, durum === "menu" ? null : eldeki); if (durum !== "menu") hudYaz(dt); else if (model.hazir && !model.resim) { model.resim = true; resimleriCek(); ustYaz(); }
}
let kopuk = false, kareHata = 0;
const hata = (t, ...ek) => { const h = $("#hata"), b = el("button", "", "YENİDEN DENE"); b.onclick = () => location.reload(); h.replaceChildren(el("div", "", el("p", "", t), ...ek, b)); h.hidden = false; };
// Telefon 3B cizimi ilk istekte vermeyebilir (bellek dolu, cok sekme acik): hafifleyerek birkac kez istenir
const bekleMs = ms => new Promise(r => setTimeout(r, ms));
async function cizimAl(c) {
  let neden = ""; c.addEventListener("webglcontextcreationerror", e => { neden = e.statusMessage || neden; });
  for (let i = 0; i < 5; i++) { if (i) await bekleMs(500 * i); for (const o of [{ antialias: !ayar.hafif, alpha: false, powerPreference: "high-performance" }, { antialias: false, alpha: false }, {}]) if (c.getContext("webgl2", o)) return ""; }
  return "webgl2 yok, webgl " + (el("canvas").getContext("webgl") ? "var" : "yok") + (neden ? ", " + neden.slice(0, 120) : "");
}
$("#c").addEventListener("webglcontextlost", e => { e.preventDefault(); kopuk = true; if (document.visibilityState === "visible") { ayar.hafif = true; kaydet(); } hata("Görüntü durdu. Yeniden dene, oyun daha hafif görüntüyle açılacak.", el("p", "adim", "Yine açılmazsa tarayıcıyı tamamen kapatıp aç ya da telefonu yeniden başlat.")); });
async function acilis() { if (!GIYSI[ayar.giysi]) ayar.giysi = "kar"; if (!KASK[ayar.kask]) ayar.kask = "kask"; ayar.desen = desenTemiz(ayar.desen); const c = $("#c"); if (!c.getContext("webgl2", { antialias: !ayar.hafif, alpha: false, powerPreference: "high-performance" })) {
    const n = await cizimAl(c); if (n) { hata("Tarayıcı 3B görüntüyü açamadı.", el("p", "adim", "1. Öteki sekmeleri kapat, tarayıcıyı tamamen kapatıp yeniden aç."), el("p", "adim", "2. Olmazsa linki Safari'de aç."), el("p", "adim", "3. iPhone'da Kilitleme Modu açıksa oyun açılmaz."), el("p", "neden", n)); throw new Error(n); }
  }
  try { motor = new Motor(c); motor.kalite = enKalite(); silahYukle().catch(e => console.warn("silah modeli", e)).then(modelYukle).catch(e => console.warn("asker modeli", e)); menuKur(); lobi(); kolYaz(); tusYerles(); addEventListener("resize", () => kolYaz()); requestAnimationFrame(kare); }
catch (e) { console.error(e); hata("Oyun bu telefonda açılamadı. Bu yazının ekran resmini at. Sebep: " + String(e && e.message || e).slice(0, 200)); } }
addEventListener("error", e => { if (e.message && kareHata++ === 0) hata("Oyunda hata oldu. Bu yazının ekran resmini at. Sebep: " + e.message.slice(0, 200)); });
