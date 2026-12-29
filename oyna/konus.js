"use strict";
// Aim Peek Mobil - sesli konusma. Mikrofon hep kapali baslar, yalnizca oyuncu tusa basinca acilir; kapatinca birakilir.
// Oyuncular yalnizca odayi kurana bagli oldugu icin sesleri o dagitir. Takim macinda ses takimda kalir.
const konus = { acik: false, bekle: false, akis: null, kaynak: null, cik: null };
const konusSes = () => { if (konus.cik) konus.cik.gain.value = ayar.konusma && ayar.ses ? 1.2 : 0; };
const duyar = (a, b) => a && b && (ayar.mod !== "takim" || a.tk === b.tk);

// Yeni hat: karsidan gelen ses hazir olunca baglanir
function konusHat(c) {
  c.pc.ontrack = e => {
    if (e.track.kind !== "audio" || c.ses) return; if (!ses.k) ses.ac(); if (!ses.k) return; const a = new MediaStream([e.track]);
    c.oynat = new Audio(); c.oynat.muted = true; c.oynat.srcObject = a; c.oynat.play().catch(() => {}); // Chrome sesi ancak bir oynaticiya bagliyken cozer
    c.ses = ses.k.createMediaStreamSource(a); konusKur();
  };
}
function konusBirak(c) { if (c.ses) c.ses.disconnect(); if (c.oynat) c.oynat.srcObject = null; c.ses = c.oynat = null; }
const parca = (c, iz) => { if (c.sv && c.sv.sender.track !== iz) c.sv.sender.replaceTrack(iz).catch(() => {}); };
// Kim kimi duyacak: biri girince, cikinca ya da mikrofon degisince yeniden kurulur
function konusKur() {
  if (!ag || !ses.k) return; if (!konus.cik) { konus.cik = ses.k.createGain(); konus.cik.connect(ses.k.destination); } konusSes();
  if (!ag.sahip) { const c = ag.hat; parca(c, konus.acik ? konus.akis.getAudioTracks()[0] : null); if (c.ses) { c.ses.disconnect(); c.ses.connect(konus.cik); } return; }
  const l = [...ag.hatlar.values()].map(c => ({ c, k: c.no && bul(c.no) })).filter(x => x.k); for (const { c } of l) if (c.ses) c.ses.disconnect(); if (konus.kaynak) konus.kaynak.disconnect();
  for (const { c, k } of l) {
    if (c.ses && k.mik && duyar(k, ben)) c.ses.connect(konus.cik); if (!c.sv) continue;
    const g = l.filter(d => d.c !== c && d.c.ses && d.k.mik && duyar(d.k, k)).map(d => d.c.ses); if (konus.acik && konus.kaynak && duyar(ben, k)) g.push(konus.kaynak);
    if (g.length) { c.hedef = c.hedef || ses.k.createMediaStreamDestination(); for (const s of g) s.connect(c.hedef); parca(c, c.hedef.stream.getAudioTracks()[0]); } else parca(c, null); // konusan yoksa ses de yollanmaz
  }
}
function mikYaz() { const b = $("#mik"); b.classList.toggle("acik", konus.acik); b.setAttribute("aria-pressed", konus.acik); b.setAttribute("aria-label", konus.acik ? "Mikrofonu kapat" : "Mikrofonu aç"); }
function mikKapat() {
  if (konus.akis) for (const t of konus.akis.getTracks()) { t.onended = null; t.stop(); } if (konus.kaynak) konus.kaynak.disconnect(); const a = konus.acik; konus.akis = konus.kaynak = null; konus.acik = false; mikYaz();
  if (navigator.audioSession) try { navigator.audioSession.type = "auto"; } catch {} if (a && ag) { konusKur(); if (!ag.sahip) ag.hat.yolla({ t: "m", a: 0 }); }
}
async function mikTus() {
  if (konus.bekle) return; ses.ac(); if (konus.acik) { mikKapat(); return haber("Mikrofon kapalı", 1.2); } if (!ag) return haber("Alıştırmada konuşacak oyuncu yok", 2);
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return haber("Bu tarayıcı mikrofonu açamıyor", 2.5); konus.bekle = true; const a = ag;
  try {
    if (navigator.audioSession) try { navigator.audioSession.type = "play-and-record"; } catch {}
    const s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); konus.akis = s;
    if (ag !== a) return mikKapat(); // izin beklerken mactan cikilmis
    konus.acik = true; s.getAudioTracks()[0].onended = () => { mikKapat(); haber("Mikrofon kapandı", 2); }; ses.ac(); if (ag.sahip && ses.k) konus.kaynak = ses.k.createMediaStreamSource(s);
    mikYaz(); konusKur(); if (!ag.sahip) ag.hat.yolla({ t: "m", a: 1 }); haber(ayar.mod === "takim" ? "Mikrofon açık, takımın seni duyar" : "Mikrofon açık, maçtakiler seni duyar", 2);
  } catch (e) { mikKapat(); haber(e.name === "NotAllowedError" ? "Mikrofona izin verilmedi" : "Mikrofon açılamadı", 2.5); } finally { konus.bekle = false; }
}
{ const b = $("#mik"); b.addEventListener("touchend", e => { e.preventDefault(); mikTus(); }); b.onclick = mikTus; } // touchend: baska parmak ekrandayken de calisir
addEventListener("keydown", e => { if (e.code === "KeyM" && !e.repeat && durum === "oyun" && E.pano.hidden && !duzenAcik) mikTus(); });
