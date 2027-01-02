# Baut die Redline-Fassungen von sky.js, world.js, city.js aus den Hipfire-Dateien. Aufruf: python3 t/patch.py (im Ordner redline)
import re
def P(f,rs):
    s=open('../'+f).read()
    if f=='sky.js': # Tonkurve der neuesten Fassung von Mach Riot
        a=s.index('const tn = W.tone'); b=s.index('W.exposure = ex;'); s=s[:a]+open('t/tone.js').read()+s[b+len('W.exposure = ex;'):]
    for a,b in rs:
        assert s.count(a)==1,(f,s.count(a),a[:70]); s=s.replace(a,b)
    open(f,'w').write(s)
P('sky.js',[
 ("fetch('a/' + f","fetch((window.RR_A || '../a/') + f"),("const HS = window.MR_H || {};","const HS = {};"),
 # Nur was das Rennen braucht: keine Figuren, Waffen, Jets
 ("W.set = map => ['man', 'guns', 'props', 'w_h',","W.set = map => ['w_h',"),
 ("return n != 'n_a' && (!o || o == 'men' || o == map); })]","return n != 'n_a' && !/^(man_|w\\d+_|j\\d|q_)/.test(n) && (!o || o == map || n == 'c3_c'); })]"),
 # Alpha: 0 = Himmel, .5 bis 1 = Nässe der Straße, 1 = alles andere
 ("*(1.-clamp(c.a,0.,1.))*exp(-dot(d,d)*7.)","*(1.-clamp(c.a*2.,0.,1.))*exp(-dot(d,d)*7.)"),
 (" gl_FragColor=vec4(c.rgb*mix(vec3(1.),mix(vec3(A)",""" // Nasse Straße: Spiegelbild aus refl, senkrecht verwischt, je nasser desto schärfer
 float wt=c.a>.49&&c.a<.985?(1.-c.a)*2.:0.;if(wt>.02&&D<260.){float ca=max(-v.y,0.),F=(.05+.95*pow(1.-ca,5.))*wt,ry=.0042+.011*(1.1-wt)+.020/(1.+D*D*.012),W2=0.;vec2 q=vec2(ry*.62*px.x/px.y,ry);vec4 R=vec4(0.);for(int i=0;i<20;i++){float f=sqrt((float(i)+.5)/20.),an=float(i)*2.4;vec4 s=textureLod(rf,u+vec2(cos(an),sin(an))*f*q,0.);if(s.a<-.02)continue;float w=1.2-f;R+=max(s,vec4(0.))*w;W2+=w;}if(R.a>.001)c.rgb=mix(c.rgb,R.rgb/R.a,clamp(F*1.25,0.,.92)*R.a/W2);}
 gl_FragColor=vec4(c.rgb*mix(vec3(1.),mix(vec3(A)"""),
 ("const comb = pass(PZ + OK + `uniform sampler2D a,o,wn;","""// Spiegelbild der nassen Straße in halber Auflösung: rgb mal Treffer, a = Treffer, -1 = keine Straße. Wellen statt Zufall, dadurch kein Rauschen
const rfl = { value: null }; const refl = pass(PZ + OK + `uniform sampler2D a,wn;uniform float rain;void main(){gl_FragColor=vec4(0.,0.,0.,-1.);float d=textureLod(z,u,0.).r;vec3 P=wp(u,d),v=P-cp;float k=textureLod(a,u,0.).a,D=length(v);if(k<.5||k>.985||d>.99999||D>260.)return;v/=D;gl_FragColor=vec4(0.);
 float wt=(1.-k)*2.,lo=clamp(log2(D)-1.,0.,8.),am=(.030*(1.15-wt)+.010*rain)/(1.+D*.04);vec2 g=textureLod(wn,P.xz*.23,lo).xy*2.-1.+(textureLod(wn,P.zx*.061,lo).xy*2.-1.)*.7;vec3 r=reflect(v,normalize(vec3(g.x*am,1.,g.y*am)));r.y=abs(r.y)+.004;float s=(.16+D*.008)*(.72+.56*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))),l=0.;
 for(int i=0;i<42;i++){l+=s;s*=1.12;vec4 q=vp*vec4(P+r*l,1.);if(q.w<=0.)break;vec3 e=q.xyz/q.w*.5+.5;if(e.x<0.||e.x>1.||e.y<0.||e.y>1.)break;float y=textureLod(z,e.xy,0.).r;if(y<.99999&&e.z>y){vec3 H=wp(e.xy,y);float dz=distance(P+r*l,cp)-distance(H,cp);if(dz<s*1.5+.5&&H.y>P.y+.06){float a0=l-s/1.12,a1=l;vec2 hu=e.xy;for(int b=0;b<5;b++){float am=(a0+a1)*.5;vec4 w=vp*vec4(P+r*am,1.);vec3 x=w.xyz/w.w*.5+.5;if(x.z>textureLod(z,x.xy,0.).r)a1=am;else a0=am;hu=x.xy;}vec2 b=min(hu,1.-hu);float h=smoothstep(0.,.05,b.x)*smoothstep(0.,.05,b.y);gl_FragColor=vec4(min(ok(textureLod(a,hu,0.).rgb),vec3(6.))*h,h);break;}}}}`, { a: t0, z: tz, wn: wv, iv, vp, cp, rain: G.rn });
const comb = pass(PZ + OK + `uniform sampler2D a,o,wn,rf;"""),
 ("{ a: t0, z: tz, o: ta, wn: wv,","{ a: t0, z: tz, o: ta, wn: wv, rf: rfl,"),
 ("let C2, o1, w1,","let R1, C2, o1, w1,"),("[A, q1, q2, b1, b2, C2, o1,","R1?.dispose(); R1 = null; [A, q1, q2, b1, b2, C2, o1,"),
 ("C2 = new T3.WebGLRenderTarget(w, h, HF); o1 =","C2 = new T3.WebGLRenderTarget(w, h, HF); R1 = new T3.WebGLRenderTarget(w >> 1 || 1, h >> 1 || 1, HF); o1 ="),
 # Textur zu früh verlangt (Datei noch nicht geladen): nachholen statt für immer leer bleiben
 ("if (PK[n]) unpack(n).then(() => {","(PK[n] ? Promise.resolve() : hol1(n)).then(() => unpack(n)).then(() => {"),
 ("t.needsUpdate = true; }); else console.error('Bild fehlt: ' + n); }","t.needsUpdate = true; }).catch(() => console.error('Bild fehlt: ' + n)); }"),
 ("hq = W.q > 1; const a = w >> 2","hq = W.hq ?? W.q > 1; const a = w >> 2"),
 ("ta.value = o1.texture; run(R, comb, C2);","ta.value = o1.texture; run(R, refl, R1); rfl.value = R1.texture; run(R, comb, C2);"),
 # Bewegungsunschärfe je Bildpunkt aus Tiefe und voriger Kamera; das eigene Auto bleibt scharf
 ("const fin = pass(OK + `uniform vec4 tn;","const mbz = { value: null }, miv = { value: new T3.Matrix4() }, mpv = { value: new T3.Matrix4() }, mbk = W.mblur = { value: 0 }, mcc = W.mcar = { value: V(0, -999, 0) }, mho = { value: 0 }, mcp = { value: V(0, 0, 0) };\nconst fin = pass(OK + `uniform highp sampler2D mz;uniform mat4 miv,mpv;uniform float mk,mho;uniform vec3 mcc,mcp;uniform vec4 tn;"),
 (" if(bl>.01){vec2 d=v*bl"," if(mho>.5&&mk>.001){float d0=textureLod(mz,q0,0.).r;vec4 p=miv*vec4(vec3(q0,d0)*2.-1.,1.);p/=p.w;float cd=distance(mcc,mcp);c=ok(texture2D(a,q0).rgb);if(distance(p.xyz,mcc)>3.1){vec4 o=mpv*vec4(p.xyz,1.);vec2 V=o.w>0.?(q0-(o.xy/o.w*.5+.5))*mk:vec2(0.);float L=length(V);V*=min(1.,.09/max(L,1e-5));if(L>.0012){float j=h1(gl_FragCoord.xy)-.5,w=1.;c=min(c,vec3(30.));for(int i=0;i<10;i++){vec2 s=q0-V*((float(i)+j+.5)*.1);float e=textureLod(mz,s,0.).r;vec4 g=miv*vec4(vec3(s,e)*2.-1.,1.);if(distance(g.xyz/g.w,mcc)<3.1)continue;c+=min(ok(texture2D(a,s).rgb),vec3(30.));w+=1.;}c/=w;}}}\n else if(bl>.01){vec2 d=v*bl"),
 ("hz, hr, fs: fsu, tn,","hz, hr, fs: fsu, tn, mz: mbz, miv, mpv, mk: mbk, mho, mcc, mcp,"),
 ("W.render = (R, scene, cam) => {","const pvm = new T3.Matrix4(); W.render = (R, scene, cam) => {"),
 ("t1.value = q2.texture; t2.value = b1.texture; run(R, fin,","mho.value = hq ? 1 : 0; if (hq) { mbz.value = A.depthTexture; miv.value.copy(iv.value); mpv.value.copy(pvm); mcp.value.copy(cam.position); pvm.copy(vp.value); } t1.value = q2.texture; t2.value = b1.texture; run(R, fin,"),
 ("land: [.22, .9, 1.24, 1.05], city: [.06, .4, 1.38, 1.06]","land: [.50, 1.5, 1.28, 1.20], city: [.15, .7, 1.37, 1.30], city_n: [.05, .4, 1.32, 1.34], land_n: [.14, .7, 1.24, 1.22]"),
# Nacht: W.night schaltet Himmel, Licht und Belichtung um; Scheinwerfer des eigenen Autos (hl, hd) leuchten alles an
 ("time: { value: 0 }, haze: { value: 7000 } };","time: { value: 0 }, haze: { value: 7000 }, ni: { value: 0 }, rn: { value: 0 }, hl: { value: new T3.Vector4() }, hd: { value: V(0, 0, 1) } }; W.night = W.rain = 0;"),
 ("time: G.time, haze: G.haze, hT: G.hT }, o);","time: G.time, haze: G.haze, hT: G.hT, ni: G.ni, rain: G.rn, hl: G.hl, hd: G.hd }, o);"),
 ("W.glsl = `uniform sampler2D sky,irr,shT,shO;","W.glsl = `uniform float ni,rain;uniform vec4 hl;uniform vec3 hd;uniform sampler2D sky,irr,shT,shO;"),
 ("mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}\n`;\nW.uni","mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}\nvec3 headL(vec3 w,vec3 n){if(hl.w<.01)return vec3(0.);vec3 q=w-hl.xyz;float D=max(length(q),.01);if(D>160.)return vec3(0.);q/=D;float c=dot(q,hd);if(c<.5)return vec3(0.);float b=smoothstep(.930,.996,c)+.22*smoothstep(.62,.97,c);return vec3(1.,.94,.84)*hl.w*b*(.16+.84*max(dot(n,-q),0.))*22.*smoothstep(160.,90.,D)*mix(.30,1.,smoothstep(3.,30.,D))/(1.+D*D*.006);}\n`;\nW.uni"),
 ("const PH = `uniform sampler2D ph,at;uniform vec4 pk;","const PH = `float ph1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float pvn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ph1(i),ph1(i+vec2(1,0)),f.x),mix(ph1(i+vec2(0,1)),ph1(i+1.),f.x),f.y);}uniform float nt,rr;uniform sampler2D ph,at;uniform vec4 pk;"),
 ("t*=pk.y;t+=texture2D(at,q).rgb*pk.z;return t","t*=pk.y;if(rr>.5&&nt<.5){float e=abs(d.y),cl=clamp(dot(t,vec3(.5)),0.,1.3),z=pvn(d.xz/(e+.22)*2.3)*.6+pvn(d.xz/(e+.22)*5.9)*.28+pvn(d.xz/(e+.22)*13.)*.12;return mix(vec3(.60,.64,.68),vec3(.33,.37,.42),smoothstep(0.,.55,e))*(.52+.62*z+.10*cl)*.62;}if(nt>.5){float e=abs(d.y),cl=clamp(1.15-1.5*(t.b-t.r)/(t.b+.02),0.,1.)*clamp(dot(t,vec3(.5)),.15,1.1);if(rr>.5)cl=.55+.7*pvn(d.xz/(e+.22)*2.3);bool ci=nt<1.5;vec3 hz=ci?vec3(.115,.072,.058):vec3(.020,.034,.072),zn=ci?vec3(.007,.011,.028):vec3(.0035,.008,.025);vec3 b=mix(zn,hz,exp(-e*(ci?8.:4.)))+(ci?vec3(.016,.022,.052)*exp(-e*1.8):vec3(0.));return b+cl*(ci?vec3(.060,.044,.050)*exp(-e*2.2):vec3(.022,.030,.050));}t+=texture2D(at,q).rgb*pk.z;return t"),
 ("const PU = { ph: { value: null },","const PU = { nt: { value: 0 }, rr: G.rn, ph: { value: null },"),
 ("W.setSky = (R, scene, key, dir, I, haze) => {","W.relight = () => { if (W.sky0 && W.sky0n != (W.night ? 1 : 0) + (W.rain ? 2 : 0)) W.setSky(...W.sky0); const c = W.cur, ci = W.map == 'city'; if (c) { W.exposure.value = W.night ? ci ? 1.15 : 1.9 : W.rain ? ci ? 1.25 : 1.05 : c.ex; W.ray = W.night || W.rain ? 0 : c.ray; } const S = W.sky0?.[1]; if (S) { if (!W.nHemi) S.add(W.nHemi = new T3.HemisphereLight(0xffd0a0, 0x3a2c22, 0)); W.nHemi.intensity = W.night ? ci ? 1.3 : .35 : 0; } };\nW.setSky = (R, scene, key, dir, I, haze) => { const nt = W.night ? 1 : 0, rr = W.rain ? 1 : 0, kn = key + (nt ? '_n' : ''), ck = kn + (rr ? '_r' : ''); W.sky0 = [R, scene, key, dir, I, haze]; W.sky0n = nt + rr * 2; G.ni.value = nt; G.rn.value = rr; PU.nt.value = nt ? key == 'city' ? 1 : 2 : 0;"),
 ("tn.value.set(...(TN[key] || TN.land));","tn.value.set(...(W.abend && !W.night && TN[key + '_a'] || TN[kn] || TN[key])); W.curve(tn.value.z, 5); fin.uniforms.wb.value.set(...(nt ? [1, 1, 1.04] : rr ? [.99, 1, 1.02] : key == 'city' ? [1.03, 1, .96] : [1, 1, 1.02]));"),
 ("G.sunC.value.set(...tr).multiplyScalar(I * .34);","G.sunC.value.set(...tr).multiplyScalar(I * .34); if (nt) G.sunC.value.set(.34, .45, .72).multiplyScalar(key == 'city' ? .20 : .46); if (rr) { G.sunC.value.multiplyScalar(nt ? .35 : .07); G.haze.value = haze * (nt ? .5 : .30); }"),
 ("let c = cache[key]; if (!c)","let c = cache[ck]; if (!c)"),("c = cache[key] = {","c = cache[ck] = {"),
 ("for (const k in cache) if (k != map) {","for (const k in cache) if (k.split('_')[0] != map) {"),
 ("W.sunL.intensity = I * .3 * j; W.sunI = I * .21 * j;","{ const q = (nt ? .03 : 1) * (rr ? .16 : 1); W.sunL.intensity = I * .3 * j * q; W.sunI = I * .21 * j * q; }"),
 ("gl_FragColor=vec4(full(n)+sunC*9.*smoothstep(.99975,.99988,q),0.);}'","vec3 o=full(n);if(rr>.5){}else if(nt>.5){vec3 p=n*190.,i=floor(p);float h=fract(sin(dot(i,vec3(12.9898,78.233,37.719)))*43758.5453),s=smoothstep(.34,.0,length(fract(p)-.5-.3*(vec3(fract(h*91.),fract(h*57.),fract(h*33.))-.5)))*step(.985,h)*(.3+.7*fract(h*711.));o+=s*vec3(.75,.85,1.)*(nt<1.5?.35:1.1)*smoothstep(.06,.3,n.y)*clamp(1.-dot(o,vec3(9.)),0.,1.);float m=smoothstep(.99965,.99973,q);o+=m*vec3(1.5,1.6,1.75)*(.72+.4*vn(n.xy*260.))+vec3(.10,.13,.19)*pow(max(q,0.),700.)+vec3(.03,.04,.06)*pow(max(q,0.),60.);}else o+=sunC*9.*smoothstep(.99975,.99988,q);gl_FragColor=vec4(o,0.);}'"),
  ("s.mapSize.set(1024, 1024); Object.assign(s.camera, { left: -17, right: 17, top: 17, bottom: -17,","s.mapSize.set(2048, 2048); Object.assign(s.camera, { left: -24, right: 24, top: 24, bottom: -24,"),
])
P('world.js',[
 # Almwiese aus der Nähe: Büschel, trockene Flecken, Blütenpunkte und Relief, sonst wirkt der Hang glatt
 ("   // Schneereste in Rinnen und auf Schattenhängen der Gipfel","""   float mw=s.y*(1.-smoothstep(.15,.6,wd))*(1.-ou)*(1.-smoothstep(170.,520.,D))*smoothstep(.50,.74,n0.y);if(mw>.01){vec4 a=Z(7.3),b=Z(2.3),e=Z(17.);float r=1.-smoothstep(25.,120.,D),t=mix(a.x*.6+a.w*.4,a.x*.35+a.w*.2+b.y*.45,r),q=smoothstep(.52,.74,z3.x*.45+e.z*.55);vec3 m=col*mix(.60,1.36,smoothstep(.22,.78,t));m=mix(m,m*vec3(1.36,1.14,.70),q*.7);m=mix(m,m*vec3(.66,.86,.60),smoothstep(.56,.72,e.y*.6+z1.z*.4)*.7);
    if(D<110.){vec4 f=Z(1.13);float bl=smoothstep(.70,.80,f.x*.7+f.z*.3)*smoothstep(.45,.62,e.w*.6+a.z*.4)*(1.-smoothstep(55.,110.,D));m=mix(m,mix(vec3(.46,.33,.03),vec3(.46,.46,.42),step(.5,f.w)),bl*.62);}
    col=mix(col,m,mw);n=normalize(n+vec3(a.y-.5,0.,a.z-.5)*.5*mw+vec3(b.x-.5,0.,b.w-.5)*.6*mw*r);hs=mix(hs,t,mw*.7);}
   // Schneereste in Rinnen und auf Schattenhängen der Gipfel"""),
 # Straße doppelt so breit, der Belag selbst kommt aus track.js
 ("const l = Math.max(0, rd[k] - 7.5), y = ry[k] - .3;","const l = Math.max(0, rd[k] - 15), y = ry[k] - .45;"),
 ("p: side(u, s * 18.7), r: 27","p: side(u, s * 24), r: 27"),("if (d < rd[k] && rd[k] > 9)","if (d < rd[k] && rd[k] > 13)"),
 ("cd[k] < 34 && rd[k] > 10","cd[k] < 34 && rd[k] > 17"),
 ("m.frustumCulled = false; m.renderOrder = 1; g.add(m);\n      const K = W.props?.();","m.geometry.dispose();\n      const K = W.props?.();"),
 ("sd = -e * 7.5;","sd = -e * 11;"),
 ("for (let v = 0; v < M; v += 7) for (const e of [-1, 1]) if (!pads","for (let v = 0; v < 0; v += 7) for (const e of [-1, 1]) if (!pads"),
 ("for (let i = 0; i < 18; i++) { const c = K.car(i % 4)","for (let i = 0; i < 0; i++) { const c = K.car(i % 4)"),
 ("sm(9.5, 6, rq) * 2","sm(16, 11.5, rq) * 2"),("rd[k] < 12 ||","rd[k] < 15 ||"),("rd[k] < 13 ||","rd[k] < 15 ||"),
 ("return { ...tr, hf, grp, sun, I: 24","return { ...tr, hf, gras: (x, z) => sp[cell(x, z) * 4 + 1] / 255, wald: (x, z) => nm[cell(x, z) * 4 + 3] / 255, grp, sun, I: 24"),
 ("const M = QU.M, hM","W.tsT = tsT; const M = QU.M, hM"),
 ("irrAt(n)*2.2*ao+bo;vec3 o=col*L;","irrAt(n)*2.2*ao+bo+headL(w,n);vec3 o=col*L;"),("irrAt(n)*1.25*ed),v,D),a);}`","irrAt(n)*1.25*ed+headL(w,n)*.7),v,D),a);}`"),("+irrAt(n)*1.6*ed;gl_FragColor=vec4(air(al*L,v,D),a);}`","+irrAt(n)*1.6*ed+headL(w,n)*.7;gl_FragColor=vec4(air(al*L,v,D),a);}`"),
])
SCH=open('../city.js').read(); SCH=SCH[SCH.index("'CAFE,PIZZA,HOTEL"):]; SCH=SCH[:SCH.index("y + 35); });")+len("y + 35); });")] # alte Ladenschilder
P('city.js',[
 ("for (let s = 0; s < nS; s++) { const R = BR.slice(ri, ri += D.nr[0][s]), st",r'''/* Gebäude an der Rennstrecke: Wände rücken hinter den Gehweg zurück; nur was mitten auf der Strecke steht, fällt weg, samt allem, was darauf gebaut ist */
  const CG = new Map(), near = (x, z, m, f) => { const a = Math.floor(x / 40), b = Math.floor(z / 40); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const p of CG.get((a + i) * 4096 + b + j) || []) if (Math.abs(p[0] - x) < m && Math.abs(p[1] - z) < m) f(p); }; for (const Q of W.cityLoops) Q.forEach(([x, z], i) => { const n = Q.length, a = Q[(i + n - 1) % n], b = Q[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, k = Math.floor(x / 40) * 4096 + Math.floor(z / 40); (CG.get(k) || CG.set(k, []).get(k)).push([x, z, (b[0] - a[0]) / l, (b[1] - a[1]) / l]); });
  const inR = (r, x, z) => { let inn = false; for (let k = 0, n = r.length; k < n; k += 2) { const ax = r[k], az = r[k + 1], bx = r[(k + 2) % n], bz = r[(k + 3) % n]; if (az > z != bz > z && x < (bx - ax) * (z - az) / (bz - az) + ax) inn = !inn; } return inn; }, rand = (r, x, z) => { let d = 1e9; for (let k = 0, n = r.length; k < n; k += 2) { const ax = r[k], az = r[k + 1], ex = r[(k + 2) % n] - ax, ez = r[(k + 3) % n] - az, t = clamp(((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1), 0, 1); d = Math.min(d, Math.hypot(ax + ex * t - x, az + ez * t - z)); } return d; };
  const PT = [], WEG = []; W.weg = W.rueck = 0; { let q = 0; for (let s = 0; s < nS; s++) { const R = BR.slice(q, q += D.nr[0][s]), r0 = R[0]; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let k = 0; k < r0.length; k += 2) { x0 = Math.min(x0, r0[k]); x1 = Math.max(x1, r0[k]); z0 = Math.min(z0, r0[k + 1]); z1 = Math.max(z1, r0[k + 1]); } PT.push({ R, x: (x0 + x1) / 2, z: (z0 + z1) / 2, x0, x1, z0, z1, m: u16('m', s) / 4, h: u16('h', s) / 4 + D.rh[0][s], weg: false }); }
    const M = 10.5; for (const p of PT) { const P = []; const A = Math.floor((p.x0 - M) / 40), B = Math.floor((p.x1 + M) / 40), E = Math.floor((p.z0 - M) / 40), F = Math.floor((p.z1 + M) / 40); for (let i = A; i <= B; i++) for (let j = E; j <= F; j++) for (const c of CG.get(i * 4096 + j) || []) if (c[0] > p.x0 - M && c[0] < p.x1 + M && c[1] > p.z0 - M && c[1] < p.z1 + M) P.push(c); if (!P.length) continue;
      for (const r of p.R) for (let k = 0; k < r.length; k += 2) for (let it = 0; it < 2; it++) { let b = null, bd = M + 2; near(r[k], r[k + 1], M + 2, c => { const d = Math.hypot(r[k] - c[0], r[k + 1] - c[1]); if (d < bd) { bd = d; b = c; } }); if (!b) break; const nx = -b[3], nz = b[2], d = (r[k] - b[0]) * nx + (r[k + 1] - b[1]) * nz; if (Math.abs(d) >= M - .01) break; const g = Math.abs(d) < 6 ? Math.sign((p.x - b[0]) * nx + (p.z - b[1]) * nz) || 1 : Math.sign(d); r[k] += nx * (g * M - d); r[k + 1] += nz * (g * M - d); W.rueck++; }
      if (P.some(c => inR(p.R[0], c[0], c[1]) || rand(p.R[0], c[0], c[1]) < M - .7)) p.weg = true; }
    for (let g = 0; g < 4; g++) { const L = PT.filter(p => p.weg && !p.g); if (!L.length) break; for (const p of L) p.g = 1; for (const p of PT) if (!p.weg && p.m > 1.5) for (const o of L) if (p.x > o.x0 && p.x < o.x1 && p.z > o.z0 && p.z < o.z1 && o.h > p.m - 6 && o.m < p.m && inR(o.R[0], p.x, p.z)) { p.weg = true; break; } } for (const p of PT) if (p.weg) { W.weg++; WEG.push(p); } }
  const offen = (x, z) => WEG.some(o => x > o.x0 - 2 && x < o.x1 + 2 && z > o.z0 - 2 && z < o.z1 + 2 && rand(o.R[0], x, z) < 1.2);
  for (let s = 0; s < nS; s++) { const R = PT[s].R; ri += R.length; if (PT[s].weg) { for (const r of R) ei += r.length / 2; continue; } const st'''),
 ("const e = D.eb[0][ei++]; if (e == 255) continue; const X = r[k], Z = r[k + 1], X1 = r[(k + 2) % n], Z1 = r[(k + 3) % n], nb = (e & 127) * 4,","const X = r[k], Z = r[k + 1], X1 = r[(k + 2) % n], Z1 = r[(k + 3) % n], of = WEG.length && offen((X + X1) / 2, (Z + Z1) / 2); let e = D.eb[0][ei++]; if (of) e = 0; if (e == 255) continue; const nb = (e & 127) * 4,"),
 ("i < D.tx[0].length; i++) if (hash(i, 1) < k) tp.push(","i < D.tx[0].length; i++) if (hash(i, 1) < k && !W.onTrack(zz('tx', i) / 4, zz('tz', i) / 4, 11 + D.th[0][i] / 6 * .3)) tp.push("),
 # Stadt: helleres, goldenes Licht, kräftigere Farben, ordentliche Schaufenster mit Auslage statt Klötzchen
 # Auslagen und Schilder kommen aus laden.js: Rückwand und Vordergrund in echter Tiefe
 ("vec2 sh=g+d.xy*1.6/d.z;float it=.45+.55*h1(floor(vec2(sh.x/.7,sh.y/.8))+b+s*99.);","float ai=floor(r2*31.99);"),
 ("vec3 gs=op?lc*(.75*mix(it,.72,smoothstep(.15,.5,px)))*(.6+.4*smoothstep(0.,3.,g.y))","vec3 gs=op?auslage(g,bw,ai,d,fl,dFdx(p),dFdy(p))*mix(vec3(1.),lc,.30)"),
 ("nC: { value: nC } };","nC: { value: nC }, auT: { value: W.auslagen(SM || low) } };"),
 ("uniform sampler2D hm,adT,nA,nB,nC;","""uniform sampler2D hm,adT,nA,nB,nC,auT;
   vec3 auslage(vec2 g,float bw,float i,vec3 d,float fl,vec2 dX,vec2 dY){float k=floor(i*.25),W=bw-1.,H=3.3,Z=3.4;vec2 q=vec2(g.x-.5,g.y-.2),r=d.xy/d.z;float tx=(r.x>0.?W-q.x:q.x)/max(abs(r.x),.001),ty=(r.y>0.?H-q.y:q.y)/max(abs(r.y),.001),t=min(Z,min(tx,ty));
    vec2 h=q+r*t,z=vec2(mod(k,4.),floor(k*.25)*2.),e=vec2(.25/W,.25/H),p=vec2(h.x/W,h.y/H),s1=vec2(fl<0.?-1.:1.,1.);bool sw=t<Z-.001&&tx<ty;if(sw)p.x=r.x>0.?.97:.03;
    vec3 c=textureGrad(auT,vec2((z.x+.5+(clamp(p.x,.004,.996)-.5)*s1.x)*.25,1.-(z.y+1.-clamp(p.y,.006,.994))*.25),dX*e,dY*e).rgb;c*=c;
    if(sw)c*=.35+.4*(1.-t/Z);else if(t<Z-.001){if(r.y>0.){vec2 l=vec2(fract(h.x/1.3)-.5,fract(t/1.15)-.5);c=vec3(.20,.17,.13)+vec3(1.,.90,.72)*2.2*exp(-dot(l,l)*60.);}else c=mix(c*.5,vec3(.13,.075,.04)*(.8+.4*step(.5,fract(h.x*2.))),.7);}
    vec2 h1=vec2((q.x+r.x*1.1)/W,(q.y+r.y*1.1)/H);if(h1.x>.004&&h1.x<.996&&h1.y>.006&&h1.y<.994){vec4 f=textureGrad(auT,vec2((z.x+.5+(h1.x-.5)*s1.x)*.25,1.-(z.y+2.-h1.y)*.25),dX*e,dY*e);vec3 fr=f.rgb/max(f.a,.02);c=mix(c,fr*fr,f.a);}
    return c*1.55+.012;}"""),
 ("c.width = c.height = 1024; const g = c.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle'; const F = (s, w = 800) => `${w} ${s}px \"Arial Narrow\",Arial,sans-serif`;","c.width = c.height = SM || low ? 1024 : 2048; const g = c.getContext('2d'); g.scale(c.width / 1024, c.width / 1024); g.textAlign = 'center'; g.textBaseline = 'middle'; const F = (s, w = 800) => `${w > 600 ? 800 : 500} ${s}px \"Saira Condensed\",Arial,sans-serif`;"),
 (SCH, "W.schilder(g);"),
 ("wa=a*a*1.1*(.3+L*.5)+.01;}","wa=a*a*(.42+L*.5+ni*.45)+.01;}"),
 ("const tdist = (x, z) => { let m = 1e9; for (let i = 0; i < N; i += 4) { const p = P[i], d = (p.x - x) ** 2 + (p.z - z) ** 2;","const CP = W.cityPts, tdist = (x, z) => { let m = 1e9; for (const p of CP) { const d = (p[0] - x) ** 2 + (p[1] - z) ** 2;"),
 # Die Rennstrecke ist gesperrt: kein Stadtverkehr auf ihr und in den Einmündungen
 ("if (td > 2300) continue;","if (td > 2300) continue; const frei = (ax, az, bx, bz, r) => { const l = (bx - ax) ** 2 + (bz - az) ** 2 || 1; for (const p of CP) { const t = clamp(((p[0] - ax) * (bx - ax) + (p[1] - az) * (bz - az)) / l, 0, 1); if ((ax + (bx - ax) * t - p[0]) ** 2 + (az + (bz - az) * t - p[1]) ** 2 < r * r) return false; } return true; };"),
 ("for (const o of lanes) for (let c = 0,","if (frei(ax, az, bx, bz, 24)) for (const o of lanes) for (let c = 0,"),
 ("{ if (R() < .8) cars.push([ax + dx * u,","{ if (R() < .8 && frei(ax + dx * u, az + dz * u, ax + dx * u, az + dz * u, 21)) cars.push([ax + dx * u,"),
 ("const sd = i & 1 ? 1 : -1; lamps.push([","const sd = i & 1 ? 1 : -1; if (!frei(ax + dx * u - dz * sd * (hw + .8), az + dz * u + dx * sd * (hw + .8), ax + dx * u - dz * sd * (hw + .8), az + dz * u + dx * sd * (hw + .8), 14.2)) continue; lamps.push(["),
 ("const X = ax + dx * u - dz * sd * (hw + 1.6), Z = az + dz * u + dx * sd * (hw + 1.6);","const X = ax + dx * u - dz * sd * (hw + 1.6), Z = az + dz * u + dx * sd * (hw + 1.6); if (!frei(X, Z, X, Z, 14.5)) continue;"),
 ("ex: .46, ray: .12","ex: .88, ray: .14"),
 # Die Stadtstraße bekommt dort ein Loch, wo unsere Fahrbahn liegt (blauer Kanal der Maske)
 ("mO = mask(2048, 8400, [[WR, '#f00']]);","mO = mask(2048, 8400, [[WR, '#f00']]); W.cityHole = L => { /* nur die Straße der gerade gefahrenen Strecke ausstanzen */ const c = mT.image, g = c.getContext('2d'), k = c.width / 8400; g.globalCompositeOperation = 'multiply'; g.fillStyle = '#ff0'; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'lighter'; g.strokeStyle = '#00f'; g.lineWidth = 18.4 * k; g.lineJoin = 'round'; g.beginPath(); L.forEach(([x, , z], i) => g[i ? 'lineTo' : 'moveTo']((x + 4200) * k, (z + 4200) * k)); g.closePath(); g.stroke(); g.globalCompositeOperation = 'source-over'; mT.needsUpdate = true; };"),
 ("polygonOffsetFactor: -2, polygonOffsetUnits: -4, uniforms: W.uni(CT),","polygonOffsetFactor: -2, polygonOffsetUnits: -4, uniforms: W.uni({ ...CT, mT: { value: mT } }),"),
 ("fragmentShader: W.glsl + LIB + `varying vec4 u;varying vec3 w;","fragmentShader: W.glsl + LIB + `uniform sampler2D mT;varying vec4 u;varying vec3 w;"),
 ("void main(){vec3 v=w-cameraPosition;float D=length(v);v/=D;vec2 p=w.xz;float k=floor(u.w+.5)","void main(){if(max(abs(w.x),abs(w.z))<4190.&&textureLod(mT,w.xz/8400.+.5,0.).b>.5)discard;vec3 v=w-cameraPosition;float D=length(v);v/=D;vec2 p=w.xz;float k=floor(u.w+.5)"),
 # Das Auto bleibt am Boden: Kleinteile und Stadtverkehr nur in der Nähe zeichnen
 ("near2.push([m, cx, cz, low ? 1100 : 2000, 0])","near2.push([m, cx, cz, low || SM ? 380 : 650, 0])"),
 ("put1, at, SM || low ? 900 : 1700)","put1, at, SM || low ? 600 : 1000)"),
 ("m4.makeRotationY(t[2]).setPosition(t[0], GY, t[1]), 1300, 1)","m4.makeRotationY(t[2]).setPosition(t[0], GY, t[1]), 480, 1)"),
 ("Scale(t[3], t[3], t[3]).setPosition(t[0], t[1], t[2]), 1500)","Scale(t[3], t[3], t[3]).setPosition(t[0], t[1], t[2]), SM || low ? 600 : 1000)"),
 # Fassaden: kräftige Töne auf echte Putz-, Stein- und Ziegelfarben zurücknehmen
 ("vec3 wa=fa*(L+up);float rv","{float lf=dot(fa,vec3(.30,.59,.11)),mx=max(max(fa.r,fa.g),fa.b),sa=(mx-min(min(fa.r,fa.g),fa.b))/max(mx,.001),red=smoothstep(1.35,2.2,fa.r/max(fa.g,.001));fa=mix(fa,vec3(lf)*vec3(1.07,1.,.90),smoothstep(.25,.75,sa)*mix(.72,.30,red));}vec3 wa=fa*(L+up);float rv"),
 # Nachts kommt viel mehr Licht aus der Straße: unten bunt von den Schildern, darüber warm
 ("up=vec3(1.,.66,.40)*.10*exp(-(w.y-3.)/11.);","up=mix(vec3(1.,.66,.40)*.10,(vec3(1.,.66,.40)+.22*cos(6.28*(vn(w.xz/34.)*2.+vec3(0.,.33,.67))))*.26,ni)*exp(-(w.y-3.)/mix(11.,16.,ni));"),
 ("col=th<1.&&abs(n.y)<.5?a*a*1.9+.02:vec3(.05)*L;}","col=th<1.&&abs(n.y)<.5?a*a*mix(1.9,2.7,ni)+.02:vec3(.05)*L;}"),
 ("  // Kachelung: je 1080 m","  W.cityLib = { LIB, CT };\n  // Kachelung: je 1080 m"),
])
# Verkehr: Taxi, Lieferwagen, Stadtbus; Kennzeichen ohne Land
P('props.js',[
 ("q.fillStyle = '#123a9c'; q.fillRect(-.26, py, .045, .11); ",""),
 ("['GAP·BT 412', 'TÖL·K 83', 'RO·AM 907'][n], 2,","['HKR 4127', 'LVN 8360', 'DJB 9074'][n], 0,"),
 ("else if (k == 'sig' || k == 'car') m = new T3.MeshStandardMaterial({ ...P, map: k == 'car' ? carAtlas() : sigAtlas(), });","else if (k == 'sig' || k == 'car' || k == 'rv') m = new T3.MeshStandardMaterial({ ...P, map: k == 'car' ? carAtlas() : k == 'rv' ? rvAtlas() : sigAtlas(), });"),
 ("key: k == 'sig' || k == 'car',","key: k == 'sig' || k == 'car' || k == 'rv',"),
 ("W.props = () => ({ station,",open('t/verkehr_neu.js').read()+"W.props = () => ({ bus, laster, wagen, station,"),
])

# ---- Zweiter Durchgang: Abendrot (W.abend) und Winter (W.snow) ----
def Q(f,rs):
    s=open(f).read()
    for a,b in rs:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(f,'w').write(s)
Q('sky.js',[
 ("rn: { value: 0 }, hl: { value: new T3.Vector4() }","rn: { value: 0 }, sno: { value: 0 }, ab: { value: 0 }, hl: { value: new T3.Vector4() }"),
 ("W.night = W.rain = 0;","W.night = W.rain = W.abend = W.snow = 0;"),
 ("W.glsl = `uniform float ni,rain;","W.glsl = `uniform float ni,rain,sno;"),
 ("rain: G.rn, hl: G.hl, hd: G.hd }, o);","rain: G.rn, sno: G.sno, hl: G.hl, hd: G.hd }, o);"),
 ("\nvec3 headL(vec3 w,vec3 n){","\n// Schnee bleibt auf allem liegen, was nach oben zeigt\nvec3 schnee(vec3 a,float up,vec3 p){if(sno<.01)return a;return mix(a,vec3(.58,.62,.68)*(.86+.24*vn(p.xz*3.1+p.y)),sno*smoothstep(.42,.72,up+(vn(p.xz*.9+p.y*.5)-.5)*.34));}\nvec3 headL(vec3 w,vec3 n){"),
 ("o+=sunC*9.*smoothstep(.99975,.99988,q)","o+=(ab>.5?vec3(64.,54.,32.):sunC*9.)*smoothstep(ab>.5?.99958:.99975,ab>.5?.99978:.99988,q)"),
 ("uniform float nt,rr;uniform sampler2D ph,at;","uniform float nt,rr,ab,wi;uniform vec3 sd0;uniform sampler2D ph,at;"),
 ("t*=pk.y;if(rr>.5&&nt<.5){","""t*=pk.y;if(ab>.5){ // Abendrot: Verlauf um die Sonne herum, Wolken von unten angestrahlt
 float e=abs(d.y),c0=dot(normalize(sd0.xz),normalize(d.xz+1e-5))*.5+.5,a2=c0*c0,g0=dot(t,vec3(.5)),ma=clamp(1.25-1.6*(t.b-t.r)/(t.b+.02),0.,1.)*smoothstep(.04,.50,g0),lm=1.75*g0/(g0+.95),sw=max(dot(vec3(d.x,abs(d.y),d.z),sd0),0.);
 vec3 b=mix(vec3(.070,.125,.32),vec3(.15,.19,.38),a2);b=mix(b,mix(vec3(.37,.33,.43),vec3(.98,.53,.25),a2),exp(-e*4.4));b+=mix(vec3(.19,.135,.09),vec3(1.78,.86,.22),a2*c0)*exp(-e*12.);b+=vec3(1.7,.66,.17)*pow(max(dot(vec3(d.x,abs(d.y),d.z),sd0),0.),12.)*.7;
 vec3 cc=mix(vec3(.43,.31,.37),mix(vec3(1.62,.74,.33),vec3(1.30,.50,.40),smoothstep(.10,.55,e)),a2*exp(-e*.9));cc+=vec3(.95,.60,.22)*pow(sw,30.)+vec3(.22,.12,.03)*pow(sw,6.);float li=.10+.98*min(lm*lm,1.+.25*lm)*(pk.w>.5?.62:1.);return mix(b*(1.-.35*ma*(1.-lm)),cc*li,ma*.86);}
 if(wi>.5&&nt<.5){float e=abs(d.y),g=dot(t,vec3(.33)),z=pvn(d.xz/(e+.22)*2.1)*.6+pvn(d.xz/(e+.22)*5.3)*.4;if(wi>1.5){return mix(vec3(.72,.74,.77),vec3(.46,.50,.57),smoothstep(0.,.6,e))*(.62+.55*z);}t*=1.45;t=mix(t,vec3(g*1.45)*vec3(.95,1.,1.07),.12);t=mix(t,vec3(.72,.78,.88),exp(-e*9.)*.75);}
 if(rr>.5&&nt<.5){"""),
 ("if(rr>.5)cl=.55+.7*pvn(","if(rr>.5||wi>.5)cl=.55+.7*pvn("),
 ("const PU = { nt: { value: 0 }, rr: G.rn,","const PU = { nt: { value: 0 }, rr: G.rn, ab: G.ab, wi: { value: 0 }, sd0: G.sun,"),
 ("if(d.y<0.)c*=mix(1.,.35,min(1.,-d.y*3.));","if(d.y<0.)c*=mix(1.,wi>.5?.80:.35,min(1.,-d.y*3.));"),
 ("W.sky0n != (W.night ? 1 : 0) + (W.rain ? 2 : 0))","W.sky0n != (W.night ? 1 : 0) + (W.rain ? 2 : 0) + (W.abend ? 4 : 0) + (W.snow ? 8 : 0))"),
 ("W.exposure.value = W.night ? ci ? 1.15 : 1.9 : W.rain ? ci ? 1.25 : 1.05 : c.ex; W.ray = W.night || W.rain ? 0 : c.ray; }","W.exposure.value = W.night ? (ci ? 1.15 : 1.9) * (W.snow ? .82 : 1) : W.rain ? ci ? 1.25 : 1.05 : W.abend ? ci ? 1.15 : .84 : W.snow ? ci ? 1.12 : .34 : c.ex; W.ray = W.night || W.rain || W.snow && ci ? 0 : W.abend ? c.ray * 1.6 : c.ray; { const a = W.abend && c.abend ? c.abend() : null; G.shT.value = a ? a[0] : c.sh; G.shO.value = a ? a[1] : c.shO || W.none; } }"),
 ("const nt = W.night ? 1 : 0, rr = W.rain ? 1 : 0, kn = key + (nt ? '_n' : ''), ck = kn + (rr ? '_r' : ''); W.sky0 = [R, scene, key, dir, I, haze]; W.sky0n = nt + rr * 2; G.ni.value = nt; G.rn.value = rr;","const nt = W.night ? 1 : 0, rr = W.rain ? 1 : 0, ab = W.abend ? 1 : 0, sn = W.snow ? 1 : 0, kn = key + (nt ? '_n' : ''), ck = kn + (rr ? '_r' : '') + (ab ? '_a' : '') + (sn ? '_s' : ''); W.sky0 = [R, scene, key, dir, I, haze]; W.sky0n = nt + rr * 2 + ab * 4 + sn * 8; if (ab) dir = V(dir.x, key == 'city' ? .115 : .185, dir.z); G.ni.value = nt || (ab ? key == 'city' ? .42 : .12 : 0); G.rn.value = rr; G.ab.value = ab; G.sno.value = sn; PU.wi.value = sn ? key == 'city' ? 2 : 1 : 0;"),
 ("rr ? [.99, 1, 1.02] : key == 'city'","rr ? [.99, 1, 1.02] : ab ? key == 'city' ? [1.02, 1, .98] : key == 'isle' ? [1.06, 1.02, .90] : [.99, 1.015, .985] : sn ? [.98, 1, 1.035] : key == 'city'"),
 ("G.haze.value = haze * (nt ? .5 : .30); }","G.haze.value = haze * (nt ? .5 : .30); } if (ab) { G.sunC.value.set(.92, key == 'city' ? .53 : .475, key == 'city' ? .27 : .215).multiplyScalar(I * .34); G.haze.value = haze * .62; } if (sn && !nt) { G.sunC.value.multiplyScalar(key == 'city' ? .16 : .92); G.haze.value = haze * (key == 'city' ? .22 : .42); } if (sn && nt) G.haze.value = haze * .36;"),
 ("const q = (nt ? .03 : 1) * (rr ? .16 : 1);","if (ab) W.sunL.color.setRGB(1, .46, .17); const q = (nt ? .03 : 1) * (rr ? .16 : 1) * (sn && !nt && key == 'city' ? .25 : 1);"),
])
Q('world.js',[
 # Winterdecke: liegt auf flachem Boden, Fels und steile Hänge schauen heraus, ferner Wald wird weiß gepudert
 ("   float wet=smoothstep(4.,.3,w.y)*(1.-ou);","   if(sno>.01){float cw=cn,sw=sno*smoothstep(.44,.66,n.y+(z1.w-.5)*.22+(z3.x-.5)*.14)*mix(1.,.62,max(cw,smoothstep(.2,.7,wd)*(1.-far)*.5));vec4 c=G(q1*.8,6.,x1*.8,y1*.8);float sh0=(z3.y-.5)*.10+(z1.x-.5)*.08;col=mix(col,vec3(.60,.64,.71)*(.88+.22*c.g+sh0),sw);n=normalize(mix(n,normalize(vec3(n0.x*1.05,n0.y+.25,n0.z*1.05)+vec3(c.r-.5,0.,c.g-.5)*.10),sw*.72));hs=mix(hs,.75,sw);}\n   float wet=smoothstep(4.,.3,w.y)*(1.-ou);"),
 # Bäume: Schnee auf den Zweigen
 (r"""fract(rn*5.7)*fract(rn*3.3))*(.55+.45*fract(rn*13.1));float S=lit(w+vec3(0.,2.,0.))""",r"""fract(rn*5.7)*fract(rn*3.3))*(.55+.45*fract(rn*13.1));if(sno>.01)al=mix(al*.85,vec3(.58,.62,.69),sno*smoothstep(.12,.72,m.y+(hy-.5)*.34+(c.g-.35)*1.1+(fract(rn*7.7)-.5)*.40)*.80);float S=lit(w+vec3(0.,2.,0.))"""),
 (r"""*(.6+.5*fract(rn*13.1));float S=lit(w+vec3(0.,1.,0.))""",r"""*(.6+.5*fract(rn*13.1));if(sno>.01)al=mix(al*.85,vec3(.58,.62,.69),sno*smoothstep(.10,.70,m.y+(c.g-.35)*1.1+(hy-.5)*.35)*.80);float S=lit(w+vec3(0.,1.,0.))"""),
 # Schattenkarte für die tiefe Abendsonne, erst bei Bedarf gerechnet
 ("return { ...tr, hf, gras:","let abK = null; const abend = () => { if (!GL || !cg) return null; const s = V(sun.x, .245, sun.z).normalize(); return abK ||= [shadeG(GL, ht, nn, S, s, QU.sh, 3000), shadeG(GL, hO2, mO, SO, s, 1024, 6000)]; }; return { ...tr, abend, hf, gras:"),
])
Q('city.js',[
 ("     vec3 L=sunC*max(dot(m,sun),0.)*lit(w+vec3(0.,1.2,0.)+m*2.)+irrAt(m)*1.2*ao;vec3 o=a*L;","     a=schnee(a,m.y-.08,w);ref*=1.-sno;vec3 L=sunC*max(dot(m,sun),0.)*lit(w+vec3(0.,1.2,0.)+m*2.)+irrAt(m)*1.2*ao;vec3 o=a*L;"),
 ("L=sunC*max(dot(m,sun),0.)*S+irrAt(m)*1.35,a=c.rgb*1.5;","L=sunC*max(dot(m,sun),0.)*S+irrAt(m)*1.35,a=schnee(c.rgb*1.5,m.y-.1,w);"),
 ("vec3 al=c.rgb*c.rgb*tc.rgb;float S=","vec3 al=c.rgb*c.rgb*tc.rgb;if(sno>.01)al=mix(al*vec3(1.1,.75,.55)*.7,vec3(.58,.62,.69),sno*smoothstep(0.,.65,m.y+(c.g-.35)*.9+(hy-.5)*.4)*.8);float S="),
 ("al*=mix(vec3(1.),mix(pv,gs,gn),nr*.85);","al*=mix(vec3(1.),mix(pv,gs,gn),nr*.85);if(sno>.01)al=mix(al,vec3(.56,.60,.66)*(.82+.28*vn(p*1.9)),sno*smoothstep(.20,.52,vn(p*.31)*.6+vn(p*1.3)*.25+gn*.35+.12));"),
 ("smoothstep(hw-.35-a2,hw-.3,ay)*in0*fd);}","smoothstep(hw-.35-a2,hw-.3,ay)*in0*fd);}if(sno>.01&&k<4.5){float sw=smoothstep(.34,.66,vn(vec2(u.x*1.1,u.y*.05))*.5+vn(p*.7)*.25+.42*smoothstep(hw-3.2,hw-.5,ay));al=mix(al*.8,mix(vec3(.50,.53,.58),vec3(.34,.46,.70),ni)*(.8+.3*gr),sw*sno*.9);}"),
 ("if(gl)c=vec3(.012,.015,.018);float S=","c=schnee(c,m.y-.12,w);if(gl)c=vec3(.012,.015,.018);float S="),
 ("    if(any(isnan(col))||any(isinf(col)))col=C.rgb*.2;","    if(sno>.01&&n.y>.5)col=mix(col,vec3(.56,.60,.67)*(.86+.24*vn(w.xz*1.7))*(sunC*max(sun.y,0.)*S+irrAt(vec3(0.,1.,0.))*1.15),sno*.95);\n    if(any(isnan(col))||any(isinf(col)))col=C.rgb*.2;"),
])
# Autos am Straßenrand: in Streckennähe ein rundes Kleinmodell (t/parkautos.js), weiter weg bleiben die einfachen Kästen
Q('city.js',[
 ("    const cm = new T3.ShaderMaterial({ uniforms: W.uni({ hm: CT.hm }), vertexShader: `attribute vec4 ca,cb;",open('t/parkautos.js').read()+"    const cm = new T3.ShaderMaterial({ side: T3.DoubleSide, uniforms: W.uni({ hm: CT.hm }), vertexShader: `attribute float pt;varying float mt;attribute vec4 ca,cb;"),
 ("vec3 q=position;l=q;if(s>.965&&cb.y!=0.)","vec3 q=position;l=q;mt=pt;if(pt>6.5&&s>=.24)q=vec3(0.,.8,0.);if(s>.965&&cb.y!=0.)"),
 ("fragmentShader: W.glsl + `uniform sampler2D hm;varying vec3 w,n,l;flat varying float s;void main(){","fragmentShader: W.glsl + `uniform sampler2D hm;varying float mt;varying vec3 w,n,l;flat varying float s;void main(){"),
 ("if(abs(m.y)<.5&&abs(abs(l.x)-1.45)<.36&&l.y<.66)c=vec3(.012);","if(abs(m.y)<.5&&abs(abs(l.x)-1.45)<.36&&l.y<.66)c=vec3(.012);float gz=1.;vec3 em=vec3(0.);if(mt>.5){if(dot(m,v)>0.)m=-m;float k=floor(mt+.5),px=max(fwidth(l.x),.004);gl=false;c=s<.24?vec3(.72,.40,.015):s<.46?vec3(.010,.011,.013):s<.62?vec3(.58,.59,.60):s<.74?vec3(.16,.17,.18):s<.82?vec3(.26,.016,.014):s<.90?vec3(.018,.05,.17):vec3(.33,.31,.27);\n        if(k<1.5){vec2 a=vec2(abs(l.x)-1.45,l.y-.335);float z=abs(l.z);c*=1.-.97*smoothstep(.40+px,.40-px,length(a))*step(.66,z)*step(l.y,.80);c=mix(c,vec3(.014),step(l.y,.34));if(z>.78&&l.y<.95){float d=min(min(abs(l.x-.86),abs(l.x+.30)),abs(l.x+1.36));c*=1.-.6*smoothstep(.014+px,.006,d)*step(.36,l.y)*smoothstep(.25,.05,px);c=mix(c,vec3(.03),smoothstep(.012,.006,abs(l.y-.80))*step(abs(abs(l.x+.10)-.20),.07)*.8);}\n         if(l.x>2.0){if(z<.44&&l.y<.60&&l.y>.44)c=vec3(.012);if(z>.42&&l.y>.585&&l.y<.73){c=vec3(.5);em=vec3(1.,.95,.86)*(.25+2.2*ni);}}if(l.x<-2.15){if(z>.40&&l.y>.66&&l.y<.84){c=vec3(.25,.004,.004);em=vec3(1.,.02,.01)*(.10+.9*ni);}else if(z<.26&&l.y>.52&&l.y<.64)c=vec3(.62,.60,.50);}}\n        else if(k<2.5||k>4.5&&k<5.5){float h=clamp((l.y-.90)/.5,0.,1.),side=step(k,2.5);float x0=mix(-1.86,-1.14,h),x1=mix(1.06,.24,h),e=min(l.x-x0,x1-l.x);bool pil=side>.5?(e<.075||abs(l.x+.36)<.045):abs(l.z)>mix(.76,.61,h)-.05;if(!pil){gl=true;gz=1.;}}\n        else if(k<3.5){c=vec3(.012);gz=.1;}else if(k<4.5){float r=length(vec2(abs(l.x)-1.45,l.y-.335)),an=atan(l.y-.335,abs(l.x)-1.45);c=vec3(.42)*smoothstep(-.2,.35,cos(an*5.)+.9-r*3.2);}else{c=vec3(.75,.72,.60);em=vec3(1.,.82,.45)*(.15+1.6*ni);gz=.2;}}"),
 ("float F=.05+.95*pow(1.-max(dot(-v,m),0.),5.);vec3 o=c*L+(skyAt","float F=(.05+.95*pow(1.-max(dot(-v,m),0.),5.))*gz;vec3 o=c*L+em+(skyAt"),
 ("       if(abs(l.x)>2.3&&l.y>.62","       if(mt<.5&&abs(l.x)>2.3&&l.y>.62"),
 ("if (c[8] > lim) continue; const k = Math.floor(c[0] / CS) + '_' + Math.floor(c[1] / CS);","if (c[8] > lim) continue; if (!c[5]) c[7] = Math.min(c[7], .96); let nah = 0; if (c[8] < 420 && !(c[5] && c[7] > .965)) { const n = c[5] ? 4 : 0, r = low || SM ? 48 : 85; for (let i = 0; i <= n && !nah; i++) { const f = n ? i / n : 0; if (tdist(c[0] + (c[2] - c[0]) * f, c[1] + (c[3] - c[1]) * f) < r) nah = 1; } } const Z = nah ? 175 : CS, k = Math.floor(c[0] / Z) + '_' + Math.floor(c[1] / Z) + (nah ? '_1' : '');"),
 ("for (const [k, L] of M) { const [cx, cz] = k.split('_').map(v => (+v + .5) * CS), g = new T3.InstancedBufferGeometry(),","for (const [k, L] of M) for (const g0 of k.split('_')[2] ? [g1, gK] : [gK]) { const fein = !!k.split('_')[2], Z = fein ? 175 : CS, ab = low || SM ? 90 : 150, [cx, cz] = k.split('_').map(v => (+v + .5) * Z), g = new T3.InstancedBufferGeometry(),"),
 ("g.setAttribute('normal', g0.attributes.normal); g.setAttribute('ca',","g.setAttribute('normal', g0.attributes.normal); if (g0 == g1) g.setAttribute('pt', g1.attributes.pt); g.setAttribute('ca',"),
 ("g.instanceCount = L.length; g.boundingSphere = new T3.Sphere(V(0, 5, 0), CS * .95);","g.instanceCount = L.length; g.boundingSphere = new T3.Sphere(V(0, 5, 0), fein ? L.reduce((a, c) => Math.max(a, Math.hypot(c[0] - cx, c[1] - cz), Math.hypot(c[2] - cx, c[3] - cz)), 0) + 9 : CS * .95);"),
 ("near2.push([m, cx, cz, low || SM ? 380 : 650, 0]); } }","near2.push([m, cx, cz, g0 == g1 ? ab : low || SM ? 380 : 650, fein && g0 == gK ? ab : 0, Z / 2]); } }"),
 ("for (const [m, x, z, f, e] of near2) { const d = Math.hypot(Math.max(Math.abs(c.x - x) - CS / 2, 0), Math.max(Math.abs(c.z - z) - CS / 2, 0));","for (const [m, x, z, f, e, H = CS / 2] of near2) { const d = Math.hypot(Math.max(Math.abs(c.x - x) - H, 0), Math.max(Math.abs(c.z - z) - H, 0));"),
 ("    const M = new Map(), lim = SM || low ? 900 : 1e9; for (const c of cars)","    const gK = g0, M = new Map(), lim = SM || low ? 900 : 1e9; for (const c of cars)"),
 ("s<.24?vec3(.62,.36,.015):s<.46?vec3(.012):s<.62?vec3(.55):s<.78?vec3(.12,.125,.13):s<.86?vec3(.25,.02,.02):s<.92?vec3(.03,.06,.16):vec3(.30,.29,.26);","s<.24?vec3(.72,.40,.015):s<.46?vec3(.010,.011,.013):s<.62?vec3(.58,.59,.60):s<.74?vec3(.16,.17,.18):s<.82?vec3(.26,.016,.014):s<.90?vec3(.018,.05,.17):vec3(.33,.31,.27);"),
 # Geschlossene Läden: Rolltor mit Lamellen und Graffiti
 ("wa=mix(pi,gs,gm);","if(!op){vec2 q=g-vec2(bw*.5,1.75);float rr=h1(vec2(b+3.,s*91.));gs=mix(vec3(.26,.27,.29),rr<.3?vec3(.06,.17,.13):rr<.6?vec3(.30,.09,.06):vec3(.10,.15,.27),.65)*mix(.72+.40*sin(g.y*40.),.78,smoothstep(.03,.12,px))*(.7+.3*smoothstep(.2,1.6,g.y));\n       if(r2>.25){float y=q.y+.20*sin(q.x*1.9+rr*9.)+.07*sin(q.x*6.3+rr*31.),en=smoothstep(bw*.44,bw*.44-.3,abs(q.x)),d=abs(y)-.60-.20*sin(q.x*2.7+rr*17.),cu=abs(fract(q.x*.95+.16*sin(y*5.+rr*20.)+rr)-.5);vec3 k1=.5+.5*cos(6.28*(rr*3.+vec3(0.,.33,.67))),k2=.5+.5*cos(6.28*(rr*3.+.32+vec3(0.,.33,.67)));float fi=smoothstep(.03+px,-.03-px,d)*en,ol=smoothstep(.16+px,.10,d)*en;vec3 kk=mix(k1,k2,smoothstep(-.7,.7,y+.25*sin(q.x*3.)));kk*=kk*.75;kk=mix(kk,vec3(.72),smoothstep(.10,.06,abs(d+.24))*step(0.,y)*.55);kk=mix(kk,vec3(.01),smoothstep(.055+px*.5,.025,cu)*.9);gs=mix(gs,vec3(.008),ol*.9);gs=mix(gs,kk*(.86+.14*sin(g.y*40.)),fi);}gs*=L+up*1.5;}wa=mix(pi,gs,gm);"),
 # Nachtlicht an den Fassaden: Bernstein, Rosa, kühles Blau, kein Oliv mehr
 ("(vec3(1.,.66,.40)+.22*cos(6.28*(vn(w.xz/34.)*2.+vec3(0.,.33,.67))))*.26","mix(mix(vec3(.58,.66,1.),vec3(1.,.67,.41),smoothstep(.20,.42,vn(w.xz/34.))),vec3(1.,.48,.62),smoothstep(.60,.85,vn(w.xz/34.)))*.26"),
])

# ---- Dritter Durchgang: Tropeninsel (insel.js) als dritte Karte "isle" ----
Q('sky.js',[
 ("sky_city sky_land t0_c", "sky_city sky_isle i0_c i0_n i1_c i1_n i2_c i2_n i3_c i3_n i4_c i4_n sky_land t0_c"),
 ("FILES.push('wolk.webp',","for (let i = 0; i < 5; i++) FILES.push(`i${i}_c.jpg`, `i${i}_n.jpg`); FILES.push('sky_isle.jpg', 'wolk.webp',"),
 ("RAW = /^([tc]\\d_|","RAW = /^([tci]\\d_|"),
 (": /^(t\\d|g_|o_|tree|sky_land)/.test(n) ? 'land'",": /^(i\\d_|sky_isle)/.test(n) ? 'isle' : /^(t\\d|g_|o_|tree|sky_land)/.test(n) ? 'land'"),
 ("willReadFrequently: /^([tc]\\d|","willReadFrequently: /^([tci]\\d|"),
 ("...(map == 'city' ? ['nyc'] : ['g_h', 'o_h'])","...(map == 'city' ? ['nyc'] : map == 'isle' ? [] : ['g_h', 'o_h'])"),
 ("if ((o == 'city' || o == 'land') && o != map)","if ((o == 'city' || o == 'land' || o == 'isle') && o != map)"),
 ("key == 'city' ? .53 : .475, key == 'city' ? .27 : .215)","key == 'city' ? .53 : key == 'isle' ? .50 : .42, key == 'city' ? .27 : key == 'isle' ? .24 : .165)"),
 ("W.night ? (ci ? 1.15 : 1.9)","W.night ? (ci ? 1.15 : W.map == 'isle' ? 1.30 : 1.9)"),
 ("const PHO = {","const PHO = { isle: [.5952, .85, .10],"),
 ("city_n: [.05, .4, 1.32, 1.34],","city_n: [.05, .4, 1.32, 1.34], isle: [.20, .8, 1.34, 1.20], isle_n: [.10, .55, 1.26, 1.26], isle_a: [.42, 1.3, 1.28, 1.14],"),
])
Q('world.js',[
 ("(name == 'city' ? W.city : land)(R)","(name == 'city' ? W.city : name == 'isle' ? W.isle : land)(R)"),
 ("W.exposure.value = m.ex; W.ray = m.ray;","W.exposure.value = m.ex; W.ray = m.ray; W.sea.visible = name != 'isle';"),
 ("W.K = { T3, N, S, HG, noise, rng, track, half, shade, shadeG, trees };","W.K = { T3, N, S, HG, noise, rng, track, half, shade, shadeG, trees, carve, nz4 };"),
])

# ---- Vierter Durchgang: Mittag in New York. Hohe Sonne scheint die Avenues entlang (vorher stand sie bei 13 Grad quer dazu, alle Straßen lagen im Schatten), eigener Himmel, eigene Schattenkarte ----
Q('sky.js',[
 ("sky_city sky_isle i0_c","sky_city sky_noon sky_isle i0_c"),
 ("FILES.push('sky_isle.jpg',","FILES.push('sky_noon.jpg', 'sky_isle.jpg',"),
 ("n_[abc]|sky_city)","n_[abc]|sky_city|sky_noon)"),
 ("const PHO = {","const PHO = { noon: [.6005, .85, .08],"),
 ("const nt = W.night ? 1 : 0, rr = W.rain ? 1 : 0, ab = W.abend ? 1 : 0, sn = W.snow ? 1 : 0,","const nt = W.night ? 1 : 0, rr = W.rain ? 1 : 0, ab = W.abend ? 1 : 0, sn = W.snow ? 1 : 0, mi = W.cur?.mittag && !nt && !rr && !ab && !sn,"),
 ("if (ab) dir = V(","if (mi) dir = W.cur.mittag[0]; if (ab) dir = V("),
 ("pp = PHO[key],","pp = PHO[mi ? 'noon' : key],"),
 ("W.tex('sky_' + key,","W.tex('sky_' + (mi ? 'noon' : key),"),
 ("G.shT.value = a ? a[0] : c.sh;","G.shT.value = a ? a[0] : c.mittag && !W.night && !W.rain && !W.abend && !W.snow ? c.mittag[1] : c.sh;"),
])
Q('city.js',[
 ("2000); a.dispose(); rt.dispose(); }","2000); mit = [V(-.27, .74, .62).normalize(), null]; mit[1] = shadeG(GL, rt.texture, HN, S, mit[0], SM || low ? 1024 : W.q > 1 ? 4096 : 2048, 700); a.dispose(); rt.dispose(); }"),
 ("let sh, hm; const sun =","let sh, hm, mit = null; const sun ="),
 ("sh, shO: null, hT: null, cp:","sh, shO: null, mittag: mit, hT: null, cp:"),
 # mittags brennt nur in wenigen Zimmern Licht
 ("float pr=C.w*mix(1.1,.7,smoothstep(20.,190.,w.y))","float pr=C.w*mix(1.1,.7,smoothstep(20.,190.,w.y))*mix(1.,.34,step(.5,sun.y))"),
 # Erdgeschosse: Quader, Granit oder Gusseisen mit Pfeilern, Sockel und Gesims statt glattem Putz
 ("vec3 pi=cx(p/5.,6.)*vec3(.55,.52,.5)*(L+up*1.4);","""float gt=fract(s*57.3),tl=.50+1.05*dot(cx(p/5.,6.),vec3(.33)),pj=1.-smoothstep(.03,.14,px);vec3 gc=gt<.24?vec3(.045,.047,.053):gt<.52?vec3(.40,.37,.315):gt<.66?vec3(.050,.105,.085):gt<.80?vec3(.20,.060,.040):gt<.90?vec3(.050,.075,.13):vec3(.27,.27,.28);gc*=tl;
      {bool ei=gt>=.52&&gt<.90;vec2 jb=vec2(p.x/1.3+.5*mod(floor(p.y/.64),2.),p.y/.64),jf=.5-abs(fract(jb)-.5);float jo=max(1.-smoothstep(.006,.016+px*.6,jf.x),1.-smoothstep(.014,.034+px*1.2,jf.y))*pj;float xe=min(g.x,bw-g.x),pl=1.-smoothstep(.40,.44+px,xe),pk=pl*(1.-smoothstep(.0,.05+px,abs(xe-.40)));
       if(ei){float fe=smoothstep(.02,.05+px,abs(xe-.20)-.10);gc*=mix(1.,mix(1.55,.80,fe),pl*pj);gc*=mix(.72,1.,pl);}else{gc*=1.-.50*jo;gc*=.88+.24*h1(floor(jb)+floor(s*91.));gc*=mix(.86,1.12,pl);}
       gc*=1.-.55*pk*pj;float co=p.y-(base-.62);gc*=co>0.?mix(1.30,.72,step(.5,fract(co/.31+.1)))*(1.+.35*step(.50,co)):mix(.42,1.,smoothstep(0.,-.55,co));gc*=mix(.55,1.,smoothstep(.34,.40+px,p.y));}
      vec3 pi=gc*(L*1.1+up*1.4);"""),
])
# Wände am Boden merken: daran hängt fassade.js Feuerleitern, Fensterbänke und Gesimse
Q('city.js',[("C.w.push(X - C.x, Z - C.z, X1 - C.x, Z1 - C.z); C.wb.push(y0, Y1, m, sd);","C.w.push(X - C.x, Z - C.z, X1 - C.x, Z1 - C.z); C.wb.push(y0, Y1, m, sd); if (m < GY + 1) W.hausw.push(X, Z, X1, Z1, y0, Y1, m, sd, st, shop, blank);"),("const BR = rings('nv'","W.hausw = []; const BR = rings('nv'")])
# trockener Asphalt mit einzelnen Pfützen, kräftigere Sonne
Q('sky.js',[("G.sunC.value.set(...tr).multiplyScalar(I * .34);","G.sunC.value.set(...tr).multiplyScalar(I * (mi ? .42 : .34));")])
# Wird ein Haus an der Strecke entfernt, zeigten die Nachbarn ihre offenen Rückseiten: verdeckte Wände dort neu prüfen
Q('city.js',[
 ("  const offen = (x, z) =>","""  const nachbar = (p, X, Z, X1, Z1, e, h) => { const g = WEG.find(o => X > o.x0 - 30 && X < o.x1 + 30 && Z > o.z0 - 30 && Z < o.z1 + 30); if (!g) return false; const N = g.N ||= PT.filter(o => !o.weg && o.x1 > g.x0 - 110 && o.x0 < g.x1 + 110 && o.z1 > g.z0 - 110 && o.z0 < g.z1 + 110), L = Math.hypot(X1 - X, Z1 - Z) || 1, nx = (Z1 - Z) / L * .9, nz = (X - X1) / L * .9, top = e == 255 ? h - 4 : GY + (e & 127) * 4 - 6; let c = 0; for (const f of [.1, .3, .5, .7, .9]) { const x = X + (X1 - X) * f, z = Z + (Z1 - Z) * f; if (N.some(o => o != p && o.h > top && o.m < p.m + 5 && x > o.x0 - 1 && x < o.x1 + 1 && z > o.z0 - 1 && z < o.z1 + 1 && (inR(o.R[0], x + nx, z + nz) || inR(o.R[0], x - nx, z - nz)))) c++; } return c < 4; };
  const offen = (x, z) =>"""),
 ("let e = D.eb[0][ei++]; if (of) e = 0;","let e = D.eb[0][ei++]; if (of || e && WEG.length && nachbar(PT[s], X, Z, X1, Z1, e, h)) e = 0;"),
])
# Regentropfen auf der Linse: jede Zelle trägt einen Tropfen, der das Bild umgekehrt zeigt und vom Fahrtwind nach außen gedrückt wird. W.linse.value = Menge 0..1
Q('sky.js',[
 ("uniform float k,ex,bl,t,bw,lo,r,fs;","uniform float k,ex,bl,t,bw,lo,r,fs,rl;"),
 (" // Hitzeflimmern hinter den Düsen\n"," // Hitzeflimmern hinter den Düsen\n float dr=0.,dg=0.;vec2 dq=u;if(rl>.01){vec2 x=v*vec2(r,1.);float R=length(x);vec2 rd=x/(R+1e-4),bd=vec2(-rd.y,rd.x),of=vec2(0.);for(int i=0;i<3;i++){float fi=float(i),sc=i==0?5.5:i==1?9.:15.;vec2 g=x*sc+fi*7.31,id=floor(g),f=g-id-.5;float h=h1(id+fi*17.),h2=h1(id*1.7+3.1+fi*9.),ph=fract(t*(.16+.30*h)+h2),ep=floor(t*(.16+.30*h)+h2),h3=h1(id+ep*3.7+fi);if(h3>rl*(i==0?.22:.50)*(.35+1.3*smoothstep(.0,.55,R)))continue;vec2 c=(vec2(h1(id+ep*1.3),h1(id*2.3+ep))-.5)*.5+rd*ph*ph*.28;float sz=(.07+.17*h1(id+ep*5.1))*smoothstep(0.,.04,ph)*smoothstep(1.,.5,ph)+1e-4;vec2 d=f-c;float a=dot(d,rd),b=dot(d,bd),l=length(vec2(a*(a<0.?mix(1.,.38,ph):1.),b)),wi=dot(d,vec2(cos(h*6.28),sin(h*6.28)))/(length(d)+1e-4);l*=1.+.34*(wi*wi-.5)*h2+.15*wi*(4.*wi*wi-3.)*h;/* kein Tropfen ist rund */float m=smoothstep(sz,sz*.58,l);if(m>dr){dr=m;of=-d/sc*6.5;dg=.55*smoothstep(.5,.95,l/sz)*(1.-.6*d.y/sz)-.9*smoothstep(.40,.10,length(d/sz-vec2(-.28,.40)));}}dq=clamp(u+of*vec2(1./r,1.),.012,.988);}\n"),
 (" c+=texture2D(b,u).rgb*.4+texture2D(g,u).rgb*k;"," if(dr>.01){vec3 e=vec3(0.);for(int i=0;i<8;i++){float w=float(i)*2.4,q=.004+.0026*float(i);e+=min(ok(texture2D(a,dq+vec2(cos(w)/r,sin(w))*q).rgb),vec3(12.));}c=mix(c,e*.125,dr*.92);} // unscharf, die Linse stellt auf die Ferne scharf\n c*=1.-dr*dg*.45;c+=texture2D(b,u).rgb*.4+texture2D(g,u).rgb*k;"),
 ("tn, mz: mbz,","tn, rl: W.linse = { value: 0 }, mz: mbz,"),
])

# ---- Neuer Alpenhimmel: selbes Foto frisch aus dem HDR, kräftiges Blau, ohne Klötzchen an der Sonne ----
Q('sky.js',[
 ("'water.jpg', 'sky_land.jpg',","'water.jpg', 'sky_alp.jpg',"),
 ("i4_n sky_land t0_c","i4_n sky_alp t0_c"),
 ("o_|tree|sky_land)","o_|tree|sky_alp)"),
 ("(mi ? 'noon' : key),","(mi ? 'noon' : key == 'land' ? 'alp' : key),"),
 ("vec3(1.12,1.17,1.42),pk.w*smoothstep","vec3(1.04,1.05,1.10),pk.w*smoothstep"),
 ("land: [.50, 1.5, 1.28, 1.20]","land: [.36, 1.15, 1.35, 1.22]"),
 ("W.abend ? c.ray * 1.6 : c.ray","W.abend ? Math.max(c.ray * 1.6, .065) : c.ray"), # weniger Schleier im Gegenlicht
])
Q('world.js',[("ray: .05","ray: .018")])

# ---- Streifen auf der Straße: Verdeckung und Spiegelbild laufen in halber Auflösung, u lag genau zwischen zwei Tiefenpixeln und kippte je nach Rundung ----
Q('sky.js',[
 ("void main(){float d=textureLod(z,u,0.).r;vec3 P=wp(u,d),n=normalize(cross(dFdx(P),dFdy(P)));","void main(){vec2 ts=vec2(textureSize(z,0)),u0=(floor(u*ts+.01)+.5)/ts;float d=textureLod(z,u0,0.).r;vec3 P=wp(u0,d),n=normalize(cross(dFdx(P),dFdy(P)));"),
 ("vec2 t=u+vec2(cos(a)/r,sin(a))*q*f;","vec2 t=(floor((u0+vec2(cos(a)/r,sin(a))*q*f)*ts)+.5)/ts;"),
 ("gl_FragColor=vec4(0.,0.,0.,-1.);float d=textureLod(z,u,0.).r;vec3 P=wp(u,d),v=P-cp;","gl_FragColor=vec4(0.,0.,0.,-1.);vec2 ts=vec2(textureSize(z,0)),u0=(floor(u*ts+.01)+.5)/ts;float d=textureLod(z,u0,0.).r;vec3 P=wp(u0,d),v=P-cp;"),
 ("W.snow ? ci ? 1.12 : .34","W.snow ? ci ? 1.12 : .41"),
 ("vec4 s=textureLod(rf,u+vec2(cos(an),sin(an))*f*q,0.);","vec2 hp=px*2.;vec4 s=textureLod(rf,floor((u+vec2(cos(an),sin(an))*f*q)/hp+.5)*hp,0.);"), # jede Probe mittelt vier Spiegelpixel, das nimmt das Webmuster
])

# ---- Wasserfälle an den Alpenwänden (wasserfall.js) ----
Q('world.js',[("scene.add(maps[name].grp);","if (name != 'city' && name != 'isle') W.alpFaelle?.(maps[name]); scene.add(maps[name].grp);")])
# Nahe Bäume zeichnet baeume.js als echte Modelle; die Tafeln lassen dort den Kreis W.bn frei
Q('sky.js',[("FILES.push('sky_noon.jpg',","FILES.push('tree_z.webp', 'sky_noon.jpg',"),("tree_c tree_n ","tree_c tree_n tree_z "),("n == 'c3_c')","n == 'c3_c' || n == 'tree_z' && map == 'city')")])
Q('world.js',[
 ("tsT: { value: ts || W.none } }),\n    vertexShader: `uniform sampler2D tsT;","tsT: { value: ts || W.none }, bn: W.bn }),\n    vertexShader: `uniform vec3 bn;uniform sampler2D tsT;"),
 ("s=ip.w*step(D,6500.)","s=ip.w*step(D,6500.)*step(bn.z,distance(ip.xz,bn.xy))"),
 ("tsT: { value: tsT } }),\n    vertexShader: `uniform sampler2D tsT;uniform vec3 sun;attribute vec4 ip;attribute vec2 ir;varying vec2 u;varying vec3 w,rt,fw;varying float hy,rn,sw;void main(){sw=textureLod","tsT: { value: tsT }, bn: W.bn }),\n    vertexShader: `uniform vec3 bn;uniform sampler2D tsT;uniform vec3 sun;attribute vec4 ip;attribute vec2 ir;varying vec2 u;varying vec3 w,rt,fw;varying float hy,rn,sw;void main(){sw=textureLod"),
 ("${baum ? '3500.,4500.' : '1700.,2300.'},D))","${baum ? '3500.,4500.' : '1700.,2300.'},D))${baum ? '*step(bn.z,distance(ip.xz,bn.xy))' : ''}"),
 ("grp.add(trees(tp, { ts: tsT }),","W.nahB.push([tp, 0, .93, .01], [mp, 1, .97, .01]); grp.add(trees(tp, { ts: tsT }),"),
 ("W.alpFaelle?.(maps[name]);","W.alpFaelle?.(maps[name]); W.bn.value.set(0, 0, 0); W.baeume?.(maps[name]);"),
 ("W.load = (name, R, scene) => { if (W.map == name) return;","W.load = (name, R, scene) => { if (W.map == name) return; W.bn.value.set(0, 0, 0);"),
])
Q('city.js',[
 ("nB: CT.nB }),\n      vertexShader: `","nB: CT.nB, bn: W.bn }),\n      vertexShader: `uniform vec3 bn;"),
 ("(sp>.5?vec3(.47,.60,.80):vec3(.84,.66,.60))","(sp>.5?vec3(.46,.55,.74):vec3(.68,.53,.56))"),
 ("s=ip.w/16.4*step(D,7000.)","s=ip.w/16.4*step(D,7000.)*step(bn.z,distance(ip.xz,bn.xy))"),
 ("grp.add(trees(tp, { mat: tm }));","W.nahB.push([tp, 1, 1.02, 0]); grp.add(trees(tp, { mat: tm }));"),
])

# ---- Offene Welt (wild.js): eigene Karte mit eigener Dateiliste; Stoffe der Hauswände und Laubbäume als eigene Bausteine (stoffe.js, erzeugt) ----
WL="['w_h', 'f_h', 'tree_c', 'tree_n', 'tree_z', 'n_t', 'n_u', 'sky_isle', 'wolk', 'water', ...[0, 1, 2, 4, 5, 6, 7, 8].flatMap(i => [`t${i}_c`, `t${i}_n`]), ...[0, 2, 4].flatMap(i => [`i${i}_c`, `i${i}_n`]), ...[0, 1, 2, 3, 4, 5, 6].flatMap(i => [`c${i}_c`, `c${i}_n`])]"
Q('sky.js',[
 ("for (const n of ['g_h', 'o_h', 'nyc', 'w_h']) JOB[n]","for (const n of ['g_h', 'o_h', 'nyc', 'w_h', 'f_h']) JOB[n]"),
 ("W.set = map => ['w_h',","const WL = new Set("+WL+"); W.set = map => map == 'wild' ? [...WL, ...Object.keys(ext()).filter(n => !of(n) && n != 'n_a' && !WL.has(n))] : ['w_h',"),
 ("if ((RAW.test(n) || of(n) == map) && !wait[n]) shrink(n);","if ((RAW.test(n) || of(n) == map || map == 'wild' && WL.has(n)) && !wait[n]) shrink(n);"),
 ("(o == 'city' || o == 'land' || o == 'isle') && o != map)","(o == 'city' || o == 'land' || o == 'isle') && o != map && !(map == 'wild' && WL.has(n)))"),
 ("await W.hol(['g_h', 'o_h', 'nyc', ...Object.keys(ext())]","await W.hol(['g_h', 'o_h', 'nyc', 'f_h', ...Object.keys(ext())]"),
 ("q.drawImage(I2[`${pre}${l}_c`]","const nam = pre.map ? pre[l] : pre + l; q.drawImage(I2[nam + '_c']"),
 ("q.drawImage(I2[`${pre}${l}_n`]","q.drawImage(I2[nam + '_n']"),
 # Wolkenschatten ziehen über die offene Welt
 ("float lit(vec3 p){vec2 t=","float lit0(vec3 p){vec2 t="),
 ("// Schnee bleibt auf allem liegen","uniform float wok;float wos(vec3 p){if(wok<.01)return 1.;vec2 q=(p.xz-p.y*sun.xz/max(sun.y,.2))/540.+vec2(time*.011,time*.005);float c=vn(q)*.52+vn(q*2.3+7.)*.31+vn(q*5.3)*.17;return 1.-wok*smoothstep(.47,.66,c);}float lit(vec3 p){return lit0(p)*wos(p);}\n// Schnee bleibt auf allem liegen"),
 ("W.uni = o => Object.assign({ sky: G.sky,","W.uni = o => Object.assign({ wok: G.wok, sky: G.sky,"),
 ("const G = W.G = { hT:","const G = W.G = { wok: { value: 0 }, hT:"),
 ("G.sno.value = sn; PU.wi","G.sno.value = sn; G.wok.value = key == 'wild' && !nt && !rr && !sn ? ab ? .45 : .66 : 0; PU.wi"),
 ("const PHO = { noon:","const PHO = { wild: [.5952, .85, .10], noon:"),
 ("TN = { land:","TN = { wild: [.30, 1.0, 1.30, 1.10], wild_n: [.12, .6, 1.26, 1.26], wild_a: [.40, 1.25, 1.30, 1.16], land:"),
 ("'sky_' + (mi ? 'noon' :","'sky_' + (key == 'wild' ? 'isle' : mi ? 'noon' :"),
])
Q('world.js',[
 ("name == 'isle' ? W.isle : land)","name == 'isle' ? W.isle : name == 'wild' ? W.wild : land)"),
 ("if (name != 'city' && name != 'isle') W.alpFaelle","if (name == 'land') W.alpFaelle"),
 ("W.sea.visible = name != 'isle';","W.sea.visible = name != 'isle' && name != 'wild';"),
 ("trees, carve, nz4 };","trees, carve, nz4, unpack };"),
])
ws=open('world.js').read(); a=ws.index("const laub = baum => ")+len("const laub = baum => "); b=ws.index("\n",ws.index("gl_FragColor",a)); laub=ws[a:b].strip().rstrip(';')
cs=open('city.js').read(); a=cs.index("const LIB = (low"); b=cs.index("W.cityLib = ",a); lib=cs[a:b].strip()
k=lib.index("vec3 oP(vec2 p){"); e=lib.index("vec3 cx(vec2 p,float l)",k); lib=lib[:k]+"vec3 oP(vec2 p){return vec3(.20,.195,.185)*(.55+.5*vn(p*.21)+.35*vn(p*1.9));}"+lib[e:]
a=cs.index("const FL = 'flat varying"); b=cs.index("// Echte Hauswände",a); fl=cs[a:b].strip()
a=cs.index("const SA = [["); b=cs.index("// Dächer: Teerpappe",a); wand=cs[a:b].strip()
a=cs.index("const adT = (() =>"); b=cs.index("return t; })();",a)+len("return t; })();"); tafel=cs[a:b]
pk=open('t/parkautos.js').read(); pk=pk[pk.index('const g1 = (() =>'):pk.index('return g; })();')+len('return g; })();')]
open('stoffe.js','w').write("""// ERZEUGT von t/patch.py aus world.js und city.js: Laubbaum-Stoff und Fassaden mit Zimmern hinter den Fenstern, für die offene Welt (wild.js)
{ const T3 = THREE;
W.laubMat = (baum, tsT) => """+laub+""";
W.hausMat = hm => { const { clamp, mix, V } = W, low = W.q == 0, SM = W.small, [cC, cN] = W.stack('c', SM || low ? 512 : 1024, 7);
  """+tafel+"""
  const CT = { cC: { value: cC }, cN: { value: cN }, hm: { value: hm }, adT: { value: adT }, auT: { value: W.auslagen(SM || low) } };
  """+lib+"""
  """+fl+"""
  """+wand+"""
  return { wand: wm, kasten: bm, CT, LIB }; };
// Kleines Parkauto, Front nach +X, pt = 1 Lack, 2 Glas, 3 Reifen, 4 Felge, 5 Scheiben vorn und hinten, 7 Taxischild
W.kleinwagen = () => { const { V } = W; """+pk+""" return g1; };
}
""")
Q('stoffe.js',[('irrAt(n)*1.35*ao','irS(n)*2.0*ao'), # Straßenschluchten der offenen Welt heller, mit warmem Licht von Straße und Gegenseite
  ('am=(irrAt(vec3(bn.x,.2,bn.z))*1.1+sunC*max(dot(bn,sun),0.)*.55)','am=(irrAt(vec3(bn.x,.2,bn.z))*2.0+sunC*(max(dot(bn,sun),0.)*.55+.05))'),
  ("(low ? '#define LOWQ\\n' : W.q > 1 ? '#define HIQ\\n' : '') + `","(low ? '#define LOWQ\\n' : W.q > 1 ? '#define HIQ\\n' : '') + W.irS + `"),
  ('irrAt(nw)*1.35*ao','irS(nw)*2.0*ao'),
  ('vec3 fa=cr(tp,B.y)*C.rgb*C.rgb*(kd<.5?.16:.58);','vec3 fa=cr(tp,B.y)*C.rgb*C.rgb*(kd<.5?.16:.58)+(kd>4.5?vec3(.105,.110,.118):vec3(0.));'), # Türme mit Werbung nicht pechschwarz
  ("{ const T3 = THREE;","{ const T3 = THREE;\nW.irS = 'vec3 irS(vec3 n){vec3 i=irrAt(n);return mix(i,vec3(dot(i,vec3(.3,.6,.1)))*vec3(1.08,1.,.90),.40*(1.-ni))+sunC*vec3(.30,.27,.22)*.055*(1.-ni);}';")])
