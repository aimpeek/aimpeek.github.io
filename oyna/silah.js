"use strict";
// Aim Peek Mobil - ayrintili silahlar: model dosyasi (silah.bin, AYAZ/Tools/build_web_silah.py uretir), metal ve plastik gorunumu
// Malzeme: 0 govde, 1 plastik, 2 celik, 3 isikli isaret, 4 cam
const VS_SILAH = `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec2 t; layout(location=2) in vec3 n; layout(location=3) in float ao;
uniform mat4 VP; uniform vec4 M[3]; out vec3 vP,vN,vL,vM; out vec3 vT;
void main(){ vec4 q=vec4(p/16000.,1.); vP=vec3(dot(M[0],q),dot(M[1],q),dot(M[2],q)); vN=vec3(dot(M[0].xyz,n),dot(M[1].xyz,n),dot(M[2].xyz,n)); vL=q.xyz; vM=n; vT=vec3(t.x,t.y/255.,ao); gl_Position=VP*vec4(vP,1.); }`;
const FS_SILAH = ORTAK + `in vec3 vP,vN,vL,vM; in vec3 vT; uniform vec4 DS[48]; uniform float ZAMAN,DESENNO; uniform vec3 RG,RP,RC,RI; uniform vec4 YAZI; uniform sampler2D YZ;
` + FS_PARCA.slice(FS_PARCA.indexOf("float hs("), FS_PARCA.indexOf("void main()")) + `
vec3 yansi(vec3 y,float pur){ float g=mix(.10,.55,pur); vec3 u=UFUK*UFUK; vec3 ust=mix(u*1.15,GOK*1.25,smoothstep(.05,.75,y.y)); vec3 alt=mix(u*.42,YER*.5,smoothstep(0.,.5,-y.y)); return mix(alt,ust,smoothstep(-g,g,y.y)); }
void main(){ float tur=floor(vT.x+.5),uz=length(vP-GOZ),yak=1.-smoothstep(1.5,6.,uz),ao=vT.z; vec3 n=normalize(vN),g=normalize(GOZ-vP),ml=abs(vM);
 vec2 q=ml.x>ml.y&&ml.x>ml.z?vL.zy:ml.y>ml.z?vL.zx:vL.xy; float lk=texture(T,vec3(q*2.3+.17,8.)).r,ince=texture(T,vec3(q*9.,8.)).r,pit=texture(T,vec3(q*34.,9.)).r,grn=texture(T,vec3(q*31.+.4,8.)).r,ciz=texture(T,vec3(q.x*9.+q.y*7.,q.y*120.-q.x*31.,9.)).r;
 if(tur==3.){ cik=vec4(son(RI*(1.1+.5*GOK),vP),1.); return; }
 vec3 a,f0; float pur; if(tur==0.){ a=RG; f0=vec3(.062,.063,.067)+RG*.4; pur=.46; } else if(tur==1.){ a=RP; f0=vec3(.034); pur=.66; } else if(tur==2.){ a=RC; f0=vec3(.20,.198,.195); pur=.36; } else { a=vec3(.004,.006,.012); f0=vec3(.10,.13,.22); pur=.04; }
 float asin=0.,h=0.; vec3 parilti=vec3(0.);
 if(tur<2.5){ float kir=lk*.35+ince*.65; float leke=smoothstep(.34,.66,kir); a*=(.80+.40*leke)*(.62+.76*grn); f0*=(.86+.28*leke)*(.55+.9*grn); pur=clamp(pur+(.5-leke)*.12+(grn-.5)*.30,.16,.92);
  if(DESENNO>.5&&tur!=1.){ int d=int(DESENNO+.5)*4; vec4 A=DS[d],B=DS[d+1],C=DS[d+2],P=DS[d+3]; vec2 m=desen(q*100.+200.,A.w,P.z,ZAMAN*P.w); vec3 r=mix(A.rgb,B.rgb,m.x)*(.84+.32*kir); a=tur==2.?mix(r,a,.45):r; f0=mix(vec3(.05),f0,.35)+r*.12; pur=mix(P.y*.8+.08,pur,.35); parilti=C.rgb*m.y*P.x*.16*(tur==2.?.5:1.); }
  else if(DESENNO>.5) a=mix(a,DS[int(DESENNO+.5)*4+1].rgb*.2,.5);
  float mt=tur==1.?.22:1.; asin=vT.y*smoothstep(.40,.64,kir+(grn-.5)*.35)*mt; float cz=smoothstep(.93,.985,ciz)*smoothstep(.50,.62,ince)*yak; asin=max(asin,cz*.6*mt); a=mix(a,tur==1.?vec3(.085):vec3(.15,.148,.143),asin*.75); f0=mix(f0,vec3(.36,.355,.345),asin*(tur==1.?.05:.7)); pur=mix(pur,.36,asin*.6);
  float toz=smoothstep(.55,.95,1.-ao)*smoothstep(.40,.62,lk); a=mix(a,vec3(.062,.056,.047),toz*.5); pur=mix(pur,.85,toz*.6);
  h=tur==1.?pit*.00034+ince*.00016:pit*.00013+ince*.00020-cz*.00012; if(tur==0.&&vM.x<-.9&&YAZI.w>0.){ vec2 k=(vL.zy-YAZI.xy)/vec2(.102,.0128); if(k.x>0.&&k.x<1.&&k.y>0.&&k.y<1.){ float w=texture(YZ,vec2(k.x,(YAZI.z+1.-k.y)/6.)).r; a=mix(a,vec3(.36,.355,.34),w*.62*(.55+.6*grn)); pur=mix(pur,.7,w); h-=w*.00025; } } vec3 x=dFdx(vP),y=dFdy(vP),r1=cross(y,n),r2=cross(n,x); float dt=dot(x,r1); n=normalize(abs(dt)*n-yak*sign(dt)*(dFdx(h)*r1+dFdy(h)*r2)); }
 float nl=max(dot(n,GUNES),0.),nv=max(dot(n,g),.02),s=nl>0.?golge(vP,n)*golge2(vP,n):0.; vec3 hh=normalize(g+GUNES); float nh=max(dot(n,hh),0.),vh=max(dot(g,hh),0.),k=max(pur*pur,.012),k2=k*k,dd=nh*nh*(k2-1.)+1.,D=k2/(3.1416*dd*dd),kk=(pur+1.)*(pur+1.)*.125,V=.25/((nl*(1.-kk)+kk)*(nv*(1.-kk)+kk));
 vec3 F=f0+(1.-f0)*pow(1.-vh,5.); float isik=ao*ao*.75+ao*.25;
 vec3 c=a*(mix(YER,GOK,n.y*.5+.5)*isik+ISIK*nl*s*mix(.7,1.,ao)); c+=F*min(D*V,6.)*ISIK*nl*s*ao*.9;
 vec3 Fe=f0+(max(vec3(1.-pur),f0)-f0)*pow(1.-nv,5.); c+=yansi(reflect(-g,n),pur)*Fe*isik*(tur==4.?1.6:mix(.95,.42,pur)); c+=parilti;
 cik=vec4(son(c,vP),1.); }`;
const VS_SGOLGE = `#version 300 es
layout(location=0) in vec3 p; uniform mat4 VP; uniform vec4 M[3]; void main(){ vec4 q=vec4(p/16000.,1.); gl_Position=VP*vec4(dot(M[0],q),dot(M[1],q),dot(M[2],q),1.); }`;

// Boya: govde, plastik, celik, isikli isaret
const SBOYA = {
  tipi: [[.021,.0215,.023], [.0125,.0125,.013], [.034,.034,.035], [.25,.70,1]], ruzgar: [[.030,.032,.036], [.0135,.0135,.014], [.040,.040,.041], [.25,.70,1]],
  buzul: [[.062,.066,.040], [.014,.014,.014], [.034,.034,.035], [.25,.70,1]], kartopu: [[.019,.019,.020], [.014,.0135,.013], [.032,.032,.033], [1,.55,.12]],
  kivilcim: [[.027,.0275,.029], [.013,.013,.0135], [.055,.055,.056], [.9,.95,1]], kiymik: [[.30,.016,.012], [.020,.020,.022], [.17,.175,.18], [.25,.70,1]]
};
const AHSAP = [.135,.058,.022], smodel = { hazir: false, sira: [], m: new Float32Array(12) };
const YAZILI = ["tipi", "ruzgar", "buzul", "kartopu", "kivilcim"];
function yaziDoku(gl) { // govdeye islenen yazilar: her silaha bir satir
  const c = document.createElement("canvas"), d = c.getContext("2d"); c.width = 1024; c.height = 768; d.fillStyle = "#000"; d.fillRect(0, 0, 1024, 768); d.fillStyle = "#fff"; d.textBaseline = "alphabetic";
  YAZILI.forEach((s, i) => { d.font = "bold 58px Arial, sans-serif"; d.fillText("AIM PEEK  " + SILAH[s].ad.toLocaleUpperCase("tr"), 8, i * 128 + 58, 1008); d.font = "34px Arial, sans-serif"; d.fillText("No. AP-" + (2701 + i * 113) + "    KIŞ ATÖLYESİ    ÖZEL SERİ", 8, i * 128 + 106, 1008); });
  const t = smodel.yazi = gl.createTexture(); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); const an = gl.getExtension("EXT_texture_filter_anisotropic"); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8); gl.activeTexture(gl.TEXTURE0);
}
async function silahYukle() {
  const c = await fetch("silah.bin?1"); if (!c.ok) throw new Error("silah " + c.status); const v = await c.arrayBuffer(), n = new DataView(v).getUint32(0, true), b = JSON.parse(new TextDecoder().decode(new Uint8Array(v, 4, n))), gl = motor.gl, bas = 4 + n, ib = bas + b.nokta * b.boy;
  smodel.p = motor.program(VS_SILAH, FS_SILAH); motor.desenYukle(smodel.p); gl.uniform1i(smodel.p.u.YZ, 3); yaziDoku(gl); smodel.g = motor.program(VS_SGOLGE, FS_GOLGE); const vb = gl.createBuffer(), eb = gl.createBuffer(); gl.bindVertexArray(null);
  gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Uint8Array(v, bas, b.nokta * b.boy), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, eb); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint8Array(v, ib), gl.STATIC_DRAW);
  smodel.bolum = {}; for (const s of b.bolum) {
    const vao = gl.createVertexArray(), o = s.taban * b.boy; gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, eb);
    for (const [i, a, tip, norm, kay] of [[0,3,gl.SHORT,false,0],[1,2,gl.UNSIGNED_BYTE,false,6],[2,3,gl.BYTE,true,8],[3,1,gl.UNSIGNED_BYTE,true,11]]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, a, tip, norm, b.boy, o + kay); }
    smodel.bolum[s.ad] = { vao, ilk: s.ilk * 2, adet: s.adet };
  }
  gl.bindVertexArray(null); smodel.hazir = true;
}
// Silahin parcalarini siraya koyar: sarjor dolumda iner, surgu ve pompa atista geri gider
function silahKoy(M, s, parla, sarj, desen) {
  const r = SBOYA[s], no = YAZILI.indexOf(s), yz = no < 0 ? [0,0,0,0] : s === "kivilcim" ? [-.098, .024, no, 1] : [-.112, .0565, no, 1], koy = (ad, m, boya = r) => { if (smodel.bolum[ad]) smodel.sira.push({ ad, M: m, r: boya, desen, yz }); };
  koy(s, M); koy(s + "_sarjor", sarj ? carp(M, yer(0, sarj, s === "kivilcim" ? -sarj * .33 : 0)) : M); if (s === "kivilcim") koy(s + "_oynar", parla > .02 ? carp(M, yer(0, 0, .03)) : M); if (s === "kartopu") koy(s + "_oynar", parla > 0 ? carp(M, yer(0, 0, Math.min(.08, parla * 1.8))) : M, [AHSAP, AHSAP, r[2], r[3]]);
  if (s === "tipi" || s === "ruzgar") kutu(M, 0, TUTUS[s].g, -.03, .0026, .0026, .001, [1,.16,.08], 1, 0, "top"); // nisangahtaki kirmizi nokta
}
Motor.prototype.silahlar = function (golge, VP, goz, bosalt) {
  if (!smodel.sira.length) return; const gl = this.gl, p = golge ? smodel.g : smodel.p, u = p.u; if (golge) { gl.useProgram(p.p); gl.uniformMatrix4fv(u.VP, false, VP); } else this.hazirla(p, VP, goz);
  for (const a of smodel.sira) { const b = smodel.bolum[a.ad]; smodel.m.set(a.M); gl.uniform4fv(u["M[0]"], smodel.m); if (!golge) { gl.uniform3fv(u.RG, a.r[0]); gl.uniform3fv(u.RP, a.r[1]); gl.uniform3fv(u.RC, a.r[2]); gl.uniform3fv(u.RI, a.r[3]); gl.uniform1f(u.DESENNO, a.desen || 0); gl.uniform4fv(u.YAZI, a.yz); }
    gl.bindVertexArray(b.vao); gl.drawElements(gl.TRIANGLES, b.adet, gl.UNSIGNED_SHORT, b.ilk); }
  gl.bindVertexArray(null); if (bosalt) smodel.sira.length = 0;
};
