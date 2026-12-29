"use strict";
// Aim Peek Mobil - internetten mac. Odayi kuran telefon hakemdir; digerleri ona dogrudan baglanir.
// Telefonlar birbirini herkese acik ucretsiz MQTT sunucularinda bulur; baglanti bilgisi sifreli gider, oyun bilgisi oradan gecmez.
const AG = {
  sunucular: ["wss://broker.emqx.io:8084/mqtt", "wss://broker.hivemq.com:8884/mqtt", "wss://mqtt.eclipseprojects.io/mqtt"], on: "aimpeek-k2/", sus: 9,
  buz: { iceServers: [{ urls: ["stun:stun.l.google.com:19302", "stun:stun.cloudflare.com:3478"] }] }
};
const SILAHLAR = Object.keys(SILAH), rastKod = n => Array.from({ length: n }, () => "ABCDEFGHJKLMNPRSTUVYZ"[Math.random() * 21 | 0]).join("");
const temizAd = a => String(a).replace(/[^\p{L}\p{N} _-]/gu, "").trim().slice(0, 12) || "Oyuncu";
const yuvarla = v => Math.round(v * 100) / 100, say = (v, a, b) => Number.isFinite(v) ? kisit(v, a, b) : a;
const bul = no => kisiler.find(k => k.no === no);

// ---------- bulusma sunucusu ----------
const metinB = new TextEncoder(), metinO = new TextDecoder(), b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))), b64c = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
function mqtt(url, konular, al) { // kucuk MQTT: baglan, dinle, yolla
  const yz = s => { const b = metinB.encode(s); return [b.length >> 8, b.length & 255, ...b]; }, pk = (h, g) => { const o = [h]; let n = g.length; do { const d = n % 128; n >>= 7; o.push(n ? d | 128 : d); } while (n); return new Uint8Array([...o, ...g]); };
  const m = { acik: false, kapat() { clearInterval(m.nabiz); m.acik = false; try { w.close(); } catch {} }, yolla(k, s) { if (m.acik && w.readyState === 1) w.send(pk(0x30, [...yz(k), ...metinB.encode(s)])); } }; let kalan = new Uint8Array(0), w;
  m.hazir = new Promise(bitti => {
    setTimeout(() => bitti(false), 6000); try { w = new WebSocket(url, "mqtt"); } catch { return bitti(false); } w.binaryType = "arraybuffer";
    w.onopen = () => w.send(pk(0x10, [...yz("MQTT"), 4, 2, 0, 50, ...yz("ap" + Math.random().toString(36).slice(2, 14))])); w.onerror = w.onclose = () => { m.acik = false; clearInterval(m.nabiz); bitti(false); };
    w.onmessage = e => {
      const y = new Uint8Array(e.data), d = new Uint8Array(kalan.length + y.length); d.set(kalan); d.set(y, kalan.length); let i = 0;
      while (i + 1 < d.length) { let n = 0, c = 1, j = i + 1, b; do { if (j >= d.length) { n = -1; break; } b = d[j++]; n += (b & 127) * c; c *= 128; } while (b & 128); if (n < 0 || j + n > d.length) break; const tur = d[i] >> 4, g = d.subarray(j, j + n); i = j + n;
        if (tur === 2) { if (g[1]) return m.kapat(); w.send(pk(0x82, [0, 1, ...konular.flatMap(k => [...yz(k), 0])])); } else if (tur === 9) { m.acik = true; m.nabiz = setInterval(() => w.readyState === 1 && w.send(new Uint8Array([0xC0, 0])), 25000); bitti(true); } else if (tur === 3) { const u = g[0] << 8 | g[1]; if (n < 20000) al(metinO.decode(g.subarray(2 + u))); } }
      kalan = d.slice(i);
    };
  }); return m;
}
// Posta kutusu: ac(konu) herkese acik soru, yolla() tek kisiye sifreli mektup
async function sinyal(konular, dinle, soru) {
  const es = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, false, ["deriveKey"]), acikA = b64(await crypto.subtle.exportKey("raw", es.publicKey)), id = Math.random().toString(36).slice(2, 14) + Math.random().toString(36).slice(2, 8), gorulen = new Set(), anahtar = new Map(); let sira = Promise.resolve();
  const anahtarAl = (kim, p) => { if (!anahtar.has(kim) && p && anahtar.size < 60) anahtar.set(kim, crypto.subtle.importKey("raw", b64c(p), { name: "ECDH", namedCurve: "P-256" }, false, []).then(k => crypto.subtle.deriveKey({ name: "ECDH", public: k }, es.privateKey, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]))); return anahtar.get(kim); };
  const gelen = s => { let m; try { m = JSON.parse(s); } catch { return; } if (!m || typeof m.f !== "string" || m.f === id || gorulen.has(m.i)) return; gorulen.add(m.i); if (gorulen.size > 600) gorulen.clear();
    sira = sira.then(async () => { if (m.t === "ARA" || m.t === "VAR") return soru(m); const k = await anahtarAl(m.f, m.p); if (!k) return; const v = await crypto.subtle.decrypt({ name: "AES-GCM", iv: b64c(m.v) }, k, b64c(m.d)); dinle(m.t, m.f, JSON.parse(metinO.decode(v))); }).catch(() => {}); };
  const hatlar = AG.sunucular.map(u => mqtt(u, [AG.on + "k/" + id, ...konular], gelen)), at = (konu, m) => { const s = JSON.stringify({ ...m, f: id, i: Math.random().toString(36).slice(2) }); for (const h of hatlar) h.yolla(konu, s); }; let gidis = Promise.resolve();
  const s = { id, acikA, tanit: anahtarAl, at, kapat() { for (const h of hatlar) h.kapat(); }, yolla(t, kim, d) { gidis = gidis.then(async () => { const k = await anahtarAl(kim); if (!k) return; const iv = crypto.getRandomValues(new Uint8Array(12)); at(AG.on + "k/" + kim, { t, p: acikA, v: b64(iv), d: b64(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, k, metinB.encode(JSON.stringify(d)))) }); }).catch(() => {}); } };
  s.acik = await new Promise(b => { let n = 0; for (const h of hatlar) h.hazir.then(o => { if (o) setTimeout(() => b(true), 250); else if (++n === hatlar.length) b(false); }); }); if (!s.acik) s.kapat(); return s;
}
// Iki telefon arasindaki hat: k onemli isler (sirali), h hizli konum bilgisi
function hatKur(s, karsi) {
  const pc = new RTCPeerConnection(AG.buz), c = { pc, karsi, kuyruk: [], no: 0, son: performance.now(), yolla(m, hizli) { const k = hizli ? c.h : c.k; if (k && k.readyState === "open" && (!hizli || k.bufferedAmount < 30000)) try { k.send(JSON.stringify(m)); } catch {} }, kapat() { c.bitti = true; konusBirak(c); try { pc.close(); } catch {} } }; konusHat(c);
  pc.onicecandidate = e => { if (e.candidate) s.yolla("CANDIDATE", karsi, { aday: e.candidate.toJSON() }); };
  c.tarif = async t => { await pc.setRemoteDescription(t); for (const a of c.kuyruk.splice(0)) pc.addIceCandidate(a).catch(() => {}); };
  c.aday = a => { if (pc.remoteDescription) pc.addIceCandidate(a).catch(() => {}); else if (c.kuyruk.length < 40) c.kuyruk.push(a); };
  c.kanal = (d, al) => { c[d.label === "h" ? "h" : "k"] = d; d.onmessage = e => { if (typeof e.data !== "string" || e.data.length > 9000) return; let m; try { m = JSON.parse(e.data); } catch { return; } c.son = performance.now(); if (m && typeof m === "object") al(m); }; };
  return c;
}

// ---------- oda sahibi ----------
function sahipDinle(tur, src, p) {
  if (!ag || !ag.sahip) return; let c = ag.hatlar.get(src);
  if (tur === "CANDIDATE" && c) return c.aday(p.aday); if (tur !== "OFFER" || c) return;
  if (doluMu()) return ag.s.yolla("ANSWER", src, { dolu: true });
  c = hatKur(ag.s, src); ag.hatlar.set(src, c);
  c.pc.ondatachannel = e => c.kanal(e.channel, m => sahipAl(c, m));
  c.pc.onconnectionstatechange = () => { if (["failed", "closed"].includes(c.pc.connectionState)) ayrildi(c); };
  c.tarif(p.tarif).then(() => { c.sv = c.pc.getTransceivers().find(t => t.receiver.track.kind === "audio"); if (c.sv) c.sv.direction = "sendrecv"; return c.pc.createAnswer(); }).then(a => c.pc.setLocalDescription(a)).then(() => ag && ag.s.yolla("ANSWER", src, { tarif: c.pc.localDescription })).catch(() => ayrildi(c));
}
const yay = (m, haric, hizli) => { for (const c of ag.hatlar.values()) if (c.no && c !== haric) c.yolla(m, hizli); };
const liste = () => kisiler.map(k => [k.no, k.ad, k.tk, k.skor, k.olum, k.olu ? 0 : 1, k.can, k.giysi, k.kask, k.desen]);
const macBilgi = c => ({ t: "mac", no: c.no, harita: ayar.harita, mod: ayar.mod, sure, puan, l: liste(), r: turPaket() });
function sahipAl(c, m) {
  if (!ag || c.bitti) return; const k = c.no && bul(c.no);
  if (m.t === "gir" && !c.no) {
    c.no = ++ag.sayac; const a = kisiler.filter(b => !b.tk).length, y = uzakKisi(c.no, temizAd(m.ad), takimMi() ? (a > kisiler.length - a ? 1 : 0) : c.no); giydir(y, m.g, m.b, m.d); kisiler.push(y); c.yolla(macBilgi(c)); yay({ t: "l", l: liste() }, c); konusKur(); if (durum === "oyun") haber(y.ad + " geldi", 2); return;
  }
  if (!k) return;
  if (m.t === "d") durumAl(k, m.d);
  else if (m.t === "m") { k.mik = !!m.a; konusKur(); }
  else if (m.t === "g") { if (tur && turVurulur() && TS[tur.evre] - tur.t > 2) return; canlan(k); yay({ t: "g", no: k.no }, c); }
  else if (m.t === "a") { const n = { t: "a", no: k.no, s: m.s | 0, u: m.u }; atisGoster(n); yay(n, c); }
  else if (m.t === "v") { // gelen hasar silahin verebileceginden cok olamaz
    const w = SILAH[SILAHLAR[m.s | 0]]; if (!w || !(m.g > 0) || zaman - (k.sonVur || -9) < .7 / w.hiz && k.vurKim === m.no) return; k.sonVur = zaman; k.vurKim = m.no; hasarVer(k, bul(m.no), Math.min(Math.round(m.g), w.kafa * (w.sacma || 1)), !!m.kf); }
}
function ayrildi(c) {
  if (!ag || !ag.hatlar.has(c.karsi)) return; ag.hatlar.delete(c.karsi); c.kapat(); const k = c.no && bul(c.no); if (!k) return;
  kisiler = kisiler.filter(b => b !== k); yay({ t: "l", l: liste() }); konusKur(); if (durum === "oyun") haber(k.ad + " çıktı", 2);
}
function hasarVer(kim, k, g, kf) {
  if (durum !== "oyun" || !k || k.olu || kim.olu > .4 || kim === k || !turVurulur() || dost(kim, k) || zaman - k.dogum < 1.2) return; k.can -= g; const m = { t: k.can > 0 ? "c" : "o", no: k.no, kim: kim.no, can: Math.max(0, k.can), kf }; yay(m); hasarGoster(m);
}

// ---------- herkes ----------
const giydir = (k, g, b, d) => { k.desen = desenTemiz(d); k.giysi = Object.hasOwn(GIYSI, g) ? g : "kar"; k.kask = Object.hasOwn(KASK, b) ? b : "kask"; };
function uzakKisi(no, ad, tk) { const k = yeniKisi(ad, tk, false); k.no = no; k.uzak = true; k.olu = 9; k.h = null; return k; }
function durumAl(k, d) {
  if (!Array.isArray(d) || d.length < 9 || k === ben) return; const b = d[5] | 0; k.h = { x: say(d[0], 0, harita.w * HUCRE), y: say(d[1], 0, 9), z: say(d[2], 0, harita.h * HUCRE), yaw: say(d[3], -1e4, 1e4), pitch: say(d[4], -1.5, 1.5), vx: say(d[7], -9, 9), vz: say(d[8], -9, 9) };
  k.egil = !!(b & 1); k.nisanli = !!(b & 2); k.dolum = b & 4 ? .5 : 0; k.yerde = !!(b & 8); k.isle = !!(b & 16); k.s = SILAHLAR[d[6] | 0] || "tipi";
}
const durumum = () => [ben.x, ben.y, ben.z, ben.yaw, ben.pitch].map(yuvarla).concat((ben.egil ? 1 : 0) + (ben.nisanli ? 2 : 0) + (ben.dolum ? 4 : 0) + (ben.yerde ? 8 : 0) + (ben.isle ? 16 : 0), SILAHLAR.indexOf(ben.s), yuvarla(ben.vx), yuvarla(ben.vz));
function canlan(k) { k.olu = 0; k.can = 100; k.dogum = zaman; if (k.h) { k.x = k.h.x; k.y = k.h.y; k.z = k.h.z; } }
function agYurut(k, dt) {
  const h = k.h; if (!h) return; const o = Math.min(1, dt * 14), hx = h.x + h.vx * .06, hz = h.z + h.vz * .06; if (Math.hypot(hx - k.x, hz - k.z) > 3) { k.x = h.x; k.z = h.z; k.y = h.y; }
  k.x += (hx - k.x) * o; k.y += (h.y - k.y) * o; k.z += (hz - k.z) * o; k.yaw += aciFark(h.yaw, k.yaw) * o; k.pitch += (h.pitch - k.pitch) * o; k.vx = h.vx; k.vz = h.vz;
  k.eg += ((k.egil ? 1 : 0) - k.eg) * Math.min(1, dt * 11); k.nisan += ((k.nisanli ? 1 : 0) - k.nisan) * Math.min(1, dt * 13); k.parla = Math.max(0, k.parla - dt); k.sal = Math.max(0, k.sal - dt); k.tepme *= 1 - Math.min(1, dt * 7);
  const v = Math.hypot(k.vx, k.vz); if (k.yerde && v > .4) { k.faz += v * dt * 2.1; k.adimY += v * dt; if (k.adimY > 2.1) { k.adimY = 0; ses.adim(k); } }
}
function atisGoster(m) {
  const k = bul(m.no), s = SILAHLAR[m.s]; if (!k || k === ben || !s || k.olu) return; k.s = s;
  if (SILAH[s].bicak) { k.sal = .32; ses.cal("gur", { guc: .2 * ses.nerede(k.x, k.z).guc, sure: .16, sik: 900, son: 3000, q: 2 }); return; }
  k.parla = .05; k.tepme = .02; ses.atis(k); const a = namluYeri(k); if (Array.isArray(m.u)) for (const u of m.u.slice(0, 3)) if (Array.isArray(u) && u.length === 3 && u.every(Number.isFinite) && izler.length < 60) izler.push({ a, b: u, t: .06 });
}
function hasarGoster(m) {
  const k = bul(m.no), kim = bul(m.kim); if (!k || !kim) return; k.can = say(m.can, 0, 100); if (k === ben) { hasarT = 1; ses.cal("gur", { guc: .3, sure: .12, sik: 500, son: 120 }); } if (m.t === "o" && !k.olu) oldu(k, kim, !!m.kf);
}
function agVur(k, g, kim, kf) { if (kim !== ben || k.olu) return; isabetGoster(kf); ses.vurus(kf); if (ag.sahip) hasarVer(ben, k, g, kf); else ag.hat.yolla({ t: "v", no: k.no, g, kf: kf ? 1 : 0, s: SILAHLAR.indexOf(ben.s) }); }
function agAtis(uclar) { const m = { t: "a", no: ben.no, s: SILAHLAR.indexOf(ben.s), u: uclar.slice(0, 3).map(u => u.map(yuvarla)) }; ag.sahip ? yay(m) : ag.hat.yolla(m); }
function agDogdum() { agDurum(); const m = { t: "g", no: ben.no }; ag.sahip ? yay(m) : ag.hat.yolla(m); }
function agDurum() {
  if (!ag.sahip) return ag.hat.yolla({ t: "d", d: durumum() }, true);
  yay({ t: "d", sure: Math.round(sure), puan, r: turPaket(), d: kisiler.filter(k => !k.olu).map(k => [k.no, ...(k === ben ? durumum() : k.h ? [k.h.x, k.h.y, k.h.z, k.h.yaw, k.h.pitch, (k.egil ? 1 : 0) + (k.nisanli ? 2 : 0) + (k.dolum ? 4 : 0) + (k.yerde ? 8 : 0) + (k.isle ? 16 : 0), SILAHLAR.indexOf(k.s), k.h.vx, k.h.vz] : durumum())]) }, null, true);
}
function agAdim(dt) {
  if ((ag.t -= dt) <= 0) { ag.t = .05; if (!ben.olu) agDurum(); else if (ag.sahip) agDurum(); else ag.hat.yolla({ t: "n" }, true); }
  const s = performance.now() - AG.sus * 1000; if (ag.sahip) { for (const c of ag.hatlar.values()) if (c.son < s) ayrildi(c); } else if (ag.hat.son < s) koptu();
  if (ag.sahip && !ag.kod && kisiler.length < 2 && (ag.ara -= dt) <= 0) { ag.ara = 6; ag.s.at(ag.konu, { t: "ARA", p: ag.s.acikA }); }
  const yalniz = kisiler.length < 2; $("#davet").hidden = !yalniz; if (yalniz) yaz($("#davet b"), ag.kod ? "Arkadaşın bekleniyor. Oda kodu: " + ag.kod : "Oyuncu bekleniyor");
}

// ---------- odaya giren ----------
function uyeAl(m) {
  if (!ag || ag.sahip) return;
  if (m.t === "mac") { if (!TEMA[m.harita] || !MOD[m.mod]) return; ag.no = m.no; macAc(m); }
  else if (!ag.no) return;
  else if (m.t === "l") listeAl(m.l);
  else if (m.t === "d") { sure = say(m.sure, 0, 999); if (Array.isArray(m.puan)) puan = m.puan.map(p => say(p, 0, 99)); for (const d of m.d || []) { const k = bul(d[0]); if (k && k !== ben) { durumAl(k, d.slice(1)); if (k.olu >= 9) canlan(k); } } turAl(m.r); }
  else if (m.t === "g") { const k = bul(m.no); if (k && k !== ben) canlan(k); }
  else if (m.t === "a") atisGoster(m);
  else if (m.t === "c" || m.t === "o") hasarGoster(m);
  else if (m.t === "b") { listeAl(m.l); puan = m.puan; bitir(); }
}
function listeAl(l) {
  if (!Array.isArray(l)) return; const yeni = [];
  for (const [no, ad, tk, skor, olum, canli, can, gi, ka, de] of l.slice(0, 12)) { let k = bul(no); if (!k) { k = uzakKisi(no, temizAd(ad), tk | 0); giydir(k, gi, ka, de); if (durum === "oyun" && ben && ben.no) haber(k.ad + " geldi", 2); if (canli) k.olu = 9; } k.tk = tk | 0; k.skor = skor | 0; k.olum = olum | 0; if (k !== ben && canli) k.can = say(can, 0, 100); yeni.push(k); }
  if (ben && yeni.includes(ben)) kisiler = yeni;
}
function macAc(m) {
  if (m) { ayar.harita = m.harita; ayar.mod = m.mod; } haritaAc(); turBasla(); if (m) turAl(m.r, true); zaman = 0; E.akis.textContent = ""; E.menu.hidden = E.pano.hidden = true; E.hud.hidden = false; hasarT = 0;
  if (m) { const b = m.l.find(k => k[0] === ag.no); ben = yeniKisi(ayar.ad, b[2] | 0, false); giydir(ben, ayar.giysi, ayar.kask, ayar.desen); ben.no = ag.no; kisiler = [ben]; sure = say(m.sure, 0, 999); puan = m.puan; durum = "oyun"; listeAl(m.l); }
  else { sure = 480; puan = [0, 0]; if (!ben || !ben.no) { ben = yeniKisi(ayar.ad, takimMi() ? 0 : 1, false); giydir(ben, ayar.giysi, ayar.kask, ayar.desen); ben.no = 1; kisiler = [ben]; } for (const k of kisiler) { k.skor = k.olum = 0; k.olu = 9; k.dogum = 0; } durum = "oyun"; }
  if (tur && !["bekle", "hazir"].includes(tur.evre)) { ben.olu = 9; ben.can = 0; return haber("Sonraki turda doğacaksın", 4); }
  dog(ben); haber(takimMi() ? (ben.tk ? "Kırmızı" : "Mavi") + " takımdasın" : "Herkes rakip, 30 skora ulaş", 3);
}
function agBitti() { // hakem sonucu duyurur, biraz sonra yeni mac acar
  if (!ag.sahip) return; yay({ t: "b", puan, l: liste() }); const a = ag; setTimeout(() => { if (ag !== a) return; const s = Object.keys(TEMA); if (!ag.kod) ayar.harita = s[(s.indexOf(ayar.harita) + 1) % s.length]; macAc(); for (const c of ag.hatlar.values()) if (c.no) c.yolla(macBilgi(c)); }, 9000);
}
function agKapat() { if (!ag) return; const a = ag; ag = null; mikKapat(); ayar.harita = a.eski.harita; ayar.mod = a.eski.mod; a.s && a.s.kapat(); if (a.hat) a.hat.kapat(); for (const c of a.hatlar.values()) c.kapat(); $("#davet").hidden = true; }
function koptu() { if (!ag) return; lobi(); pano("Bağlantı bitti", [el("p", "not", "Odayı kuran oyuncu çıktı ya da internet koptu.")], [["Lobiye dön", () => { E.pano.hidden = true; }], ["Yeni maç bul", () => macBul(), true]]); }

// ---------- arama ve odalar ----------
let arama = 0;
const yeniAg = f => ({ sahip: false, hatlar: new Map(), t: 0, sayac: 1, no: 0, kod: "", eski: { harita: ayar.harita, mod: ayar.mod }, ...f });
const doluMu = () => kisiler.length + [...ag.hatlar.values()].filter(h => !h.no).length >= MOD[ayar.mod].kisi;
// Odadaki telefon "oda var mi" sorusuna cevap verir; bos bekleyen iki oda birbirini bulursa birlesir
function sahipSoru(m) {
  if (!ag || !ag.sahip || typeof m.p !== "string") return; if (m.t === "ARA") { if (ag.kod || !doluMu()) { ag.s.tanit(m.f, m.p); ag.s.at(AG.on + "k/" + m.f, { t: "VAR", p: ag.s.acikA, n: kisiler.length }); } return; }
  if (!ag.kod && kisiler.length < 2 && !ag.hatlar.size && durum === "oyun" && (m.n > 1 || m.f < ag.s.id)) { const a = ++arama; katil([{ kim: m.f, p: m.p }]).then(d => { if (d !== "ok" && a === arama && ag && ag.sahip) ag.ara = 8; }); }
}
function katil(odalar, s0) { // sirayla dener: "ok" | "dolu" | "yok"
  return (async () => {
    const a = arama, dinle = (tur, src, p) => { if (!c || src !== c.karsi) return; if (tur === "CANDIDATE") c.aday(p.aday); else if (tur === "ANSWER") p.dolu ? son("dolu") : c.tarif(p.tarif).catch(() => son("yok")); }; let c = null, son = () => {}, sonuc = "yok"; const s = s0 || await sinyal([], dinle, () => {}); if (!s.acik) return "yok"; s.dinle = dinle;
    for (const o of odalar.slice(0, 4)) {
      s.tanit(o.kim, o.p); const d = await new Promise(async bitti => {
        const z = setTimeout(() => son("yok"), 10000); son = x => { son = () => {}; clearTimeout(z); if (x !== "ok") c.kapat(); bitti(x); }; const h = c = hatKur(s, o.kim); for (const [ad, op] of [["k", {}], ["h", { ordered: false, maxRetransmits: 0 }]]) h.kanal(h.pc.createDataChannel(ad, op), m => { if (ag && ag.hat === h) uyeAl(m); });
        h.k.onopen = () => { if (a !== arama) return son("yok"); h.son = performance.now(); agKapat(); ag = yeniAg({ hat: h, s }); h.yolla({ t: "gir", ad: ayar.ad, g: ayar.giysi, b: ayar.kask, d: ayar.desen }); son("ok"); };
        h.k.onclose = () => { if (ag && ag.hat === h) koptu(); }; h.pc.onconnectionstatechange = () => { if (h.pc.connectionState === "failed") { son("yok"); if (ag && ag.hat === h) koptu(); } };
        try { h.sv = h.pc.addTransceiver("audio", { direction: "sendrecv" }); await h.pc.setLocalDescription(await h.pc.createOffer()); s.yolla("OFFER", o.kim, { tarif: h.pc.localDescription }); } catch { son("yok"); }
      }); if (d === "ok") return d; if (a !== arama) break; sonuc = d;
    }
    s.kapat(); return sonuc;
  })();
}
// Soruyu sorar, cevap veren odalari toplar
async function odaAra(konu, sureMs, ilk) {
  const bulunan = []; let s = null, geldi = () => {}; s = await sinyal([], (...m) => s && s.dinle && s.dinle(...m), m => { if (m.t === "VAR" && typeof m.p === "string" && !bulunan.some(b => b.kim === m.f)) { bulunan.push({ kim: m.f, p: m.p, n: m.n | 0 }); if (ilk) geldi(); } });
  if (!s.acik) return { s, bulunan, yok: true }; const sor = () => s.at(konu, { t: "ARA", p: s.acikA }); sor(); const z = setInterval(sor, 1200); await new Promise(b => { geldi = b; setTimeout(b, sureMs); }); clearInterval(z); return { s, bulunan: bulunan.sort((a, b) => b.n - a.n) };
}
async function sahipOl(konu, kod, a) {
  const s = await sinyal([konu], sahipDinle, sahipSoru); if (a !== arama) return s.kapat(); if (!s.acik) return olmadi("İnternete bağlanılamadı. Bağlantını kontrol edip yeniden dene.");
  ag = yeniAg({ sahip: true, s, kod, konu, ara: 6 }); ben = null; macAc(); kilitle();
}
const vazgec = () => { arama++; E.pano.hidden = true; };
const bekletme = t => pano(t, [el("p", "not", "Bu birkaç saniye sürebilir.")], [["Vazgeç", vazgec]]);
const olmadi = t => pano("Olmadı", [el("p", "not", t)], [["Tamam", () => { E.pano.hidden = true; }, true]]);
async function macBul() {
  const a = ++arama, konu = AG.on + "m/" + ayar.mod; agKapat(); bekletme("Maç aranıyor"); const { s, bulunan, yok } = await odaAra(konu, 2200); if (a !== arama) return s.kapat(); if (yok) return olmadi("İnternete bağlanılamadı. Bağlantını kontrol edip yeniden dene.");
  if (bulunan.length) { const d = await katil(bulunan, s); if (a !== arama || d === "ok") return; } else s.kapat(); await sahipOl(konu, "", a);
}
async function odaKur() { const a = ++arama, kod = rastKod(5); agKapat(); bekletme("Oda kuruluyor"); await sahipOl(AG.on + "o/" + kod, kod, a); }
async function odayaGir(kod) {
  kod = String(kod || "").toLocaleUpperCase("tr").replace(/İ/g, "I").replace(/[^A-Z]/g, ""); if (kod.length !== 5) return olmadi("Oda kodu 5 harf olmalı.");
  const a = ++arama; agKapat(); bekletme("Odaya giriliyor"); const { s, bulunan } = await odaAra(AG.on + "o/" + kod, 6000, true); if (a !== arama) return s.kapat(); const d = bulunan.length ? await katil(bulunan, s) : (s.kapat(), "yok"); if (a !== arama) return; if (d === "ok") { ag.kod = kod; return; }
  olmadi(d === "dolu" ? "Bu oda dolu." : bulunan.length ? "Oda bulundu ama iki telefon bağlanamadı. İkiniz de Wi-Fi ile deneyin." : "Oda bulunamadı. Kodu kontrol et, arkadaşının oyunu açık olsun.");
}async function davetEt() {
  if (!ag) return; const url = location.origin + location.pathname + (ag.kod ? "?oda=" + ag.kod : "");
  try { if (navigator.share && giris.dokunma) await navigator.share({ title: "Aim Peek", text: ag.kod ? "Aim Peek odama gel. Kod: " + ag.kod : "Gel Aim Peek oynayalım", url }); else { await navigator.clipboard.writeText(url); haber("Link kopyalandı, arkadaşına gönder", 2.5); } } catch {}
}
function agMenu() {
  $("#odaKur").onclick = () => { ses.ac(); odaKur(); }; $("#kodGir").onclick = () => { ses.ac(); kodYaz(); }; $("#davet button").onclick = davetEt;
}
function agCagri() {
  const k = new URLSearchParams(location.search).get("oda"); if (k && /^[A-Za-z]{5}$/.test(k)) pano("Arkadaşın seni çağırıyor", [el("p", "not", "Oda kodu: " + k.toUpperCase())], [["Kapat", () => { E.pano.hidden = true; }], ["ODAYA GİR", () => odayaGir(k), true]]);
}
addEventListener("pagehide", () => agKapat());
acilis().then(agCagri).catch(e => console.warn(e));
