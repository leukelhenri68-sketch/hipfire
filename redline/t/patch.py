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
 (" gl_FragColor=vec4(c.rgb*mix(vec3(1.),mix(vec3(A)",""" // Nasse Straße: Autos, Lichter und Häuser spiegeln sich aus dem Bild (SSR), je nasser desto schärfer
 float wt=c.a>.49&&c.a<.985?(1.-c.a)*2.:0.;if(wt>.02&&D<260.){vec3 N=normalize(cross(dFdx(P),dFdy(P)));if(abs(N.y)>.86){float ca=max(-v.y,0.),F=(.05+.95*pow(1.-ca,5.))*wt;vec2 rn=vec2(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453),fract(sin(dot(gl_FragCoord.xy,vec2(39.346,11.135)))*24634.63))-.5;
  vec3 m=normalize(vec3(rn.x*.05*(1.15-wt),1.,rn.y*.05*(1.15-wt))),r=reflect(v,m);r.y=abs(r.y)+.004;float s=.16+D*.008,l=0.,h=0.;s*=.8+.5*rn.x;vec2 hu=u;
  for(int i=0;i<36;i++){l+=s;s*=1.145;vec4 q=vp*vec4(P+r*l,1.);if(q.w<=0.)break;vec3 e=q.xyz/q.w*.5+.5;if(e.x<0.||e.x>1.||e.y<0.||e.y>1.)break;float y=textureLod(z,e.xy,0.).r;if(y<.99999&&e.z>y){vec3 H=wp(e.xy,y);float dz=distance(P+r*l,cp)-distance(H,cp);if(dz<s*1.5+.5&&H.y>P.y+.06){float a0=l-s/1.145,a1=l;for(int b=0;b<5;b++){float am=(a0+a1)*.5;vec4 w=vp*vec4(P+r*am,1.);vec3 x=w.xyz/w.w*.5+.5;if(x.z>textureLod(z,x.xy,0.).r)a1=am;else a0=am;hu=x.xy;}h=1.;break;}}}
  if(h>.5){vec2 b=min(hu,1.-hu);c.rgb=mix(c.rgb,min(ok(textureLod(a,hu,0.).rgb),vec3(9.)),clamp(F*1.25,0.,.92)*smoothstep(0.,.05,b.x)*smoothstep(0.,.05,b.y));}}}
 gl_FragColor=vec4(c.rgb*mix(vec3(1.),mix(vec3(A)"""),
 # Bewegungsunschärfe je Bildpunkt aus Tiefe und voriger Kamera; das eigene Auto bleibt scharf
 ("const fin = pass(OK + `uniform vec4 tn;","const mbz = { value: null }, miv = { value: new T3.Matrix4() }, mpv = { value: new T3.Matrix4() }, mbk = W.mblur = { value: 0 }, mcc = W.mcar = { value: V(0, -999, 0) }, mho = { value: 0 }, mcp = { value: V(0, 0, 0) };\nconst fin = pass(OK + `uniform highp sampler2D mz;uniform mat4 miv,mpv;uniform float mk,mho;uniform vec3 mcc,mcp;uniform vec4 tn;"),
 (" if(bl>.01){vec2 d=v*bl"," if(mho>.5&&mk>.001){float d0=textureLod(mz,q0,0.).r;vec4 p=miv*vec4(vec3(q0,d0)*2.-1.,1.);p/=p.w;float cd=distance(mcc,mcp);c=ok(texture2D(a,q0).rgb);if(distance(p.xyz,mcc)>3.1){vec4 o=mpv*vec4(p.xyz,1.);vec2 V=o.w>0.?(q0-(o.xy/o.w*.5+.5))*mk:vec2(0.);float L=length(V);V*=min(1.,.09/max(L,1e-5));if(L>.0012){float j=h1(gl_FragCoord.xy)-.5,w=1.;c=min(c,vec3(30.));for(int i=0;i<10;i++){vec2 s=q0-V*((float(i)+j+.5)*.1);float e=textureLod(mz,s,0.).r;vec4 g=miv*vec4(vec3(s,e)*2.-1.,1.);if(distance(g.xyz/g.w,mcc)<3.1)continue;c+=min(ok(texture2D(a,s).rgb),vec3(30.));w+=1.;}c/=w;}}}\n else if(bl>.01){vec2 d=v*bl"),
 ("hz, hr, fs: fsu, tn,","hz, hr, fs: fsu, tn, mz: mbz, miv, mpv, mk: mbk, mho, mcc, mcp,"),
 ("tn.value.set(...(TN[key] || TN.land));","tn.value.set(...(TN[key] || TN.land)); W.curve(tn.value.z, 5); fin.uniforms.wb.value.set(...(key == 'city' ? [1.03, 1, .96] : [1, 1, 1.02]));"),
 ("W.render = (R, scene, cam) => {","const pvm = new T3.Matrix4(); W.render = (R, scene, cam) => {"),
 ("t1.value = q2.texture; t2.value = b1.texture; run(R, fin,","mho.value = hq ? 1 : 0; if (hq) { mbz.value = A.depthTexture; miv.value.copy(iv.value); mpv.value.copy(pvm); mcp.value.copy(cam.position); pvm.copy(vp.value); } t1.value = q2.texture; t2.value = b1.texture; run(R, fin,"),
 ("land: [.22, .9, 1.24, 1.05], city: [.06, .4, 1.38, 1.06]","land: [.22, .95, 1.30, 1.24], city: [.24, 1.0, 1.32, 1.28]"),
 ("s.mapSize.set(1024, 1024); Object.assign(s.camera, { left: -17, right: 17, top: 17, bottom: -17,","s.mapSize.set(2048, 2048); Object.assign(s.camera, { left: -24, right: 24, top: 24, bottom: -24,"),
])
P('world.js',[
 # Straße doppelt so breit, der Belag selbst kommt aus track.js
 ("const l = Math.max(0, rd[k] - 7.5), y = ry[k] - .3;","const l = Math.max(0, rd[k] - 15), y = ry[k] - .45;"),
 ("p: side(u, s * 18.7), r: 27","p: side(u, s * 24), r: 27"),("if (d < rd[k] && rd[k] > 9)","if (d < rd[k] && rd[k] > 13)"),
 ("cd[k] < 34 && rd[k] > 10","cd[k] < 34 && rd[k] > 17"),
 ("m.frustumCulled = false; m.renderOrder = 1; g.add(m);\n      const K = W.props?.();","m.geometry.dispose();\n      const K = W.props?.();"),
 ("for (let v = 0; v < M; v += 7) for (const e of [-1, 1]) if (!pads","for (let v = 0; v < 0; v += 7) for (const e of [-1, 1]) if (!pads"),
 ("for (let i = 0; i < 18; i++) { const c = K.car(i % 4)","for (let i = 0; i < 0; i++) { const c = K.car(i % 4)"),
 ("sm(9.5, 6, rq) * 2","sm(16, 11.5, rq) * 2"),("rd[k] < 12 ||","rd[k] < 15 ||"),("rd[k] < 13 ||","rd[k] < 15 ||"),
 ("const M = QU.M, hM","W.tsT = tsT; const M = QU.M, hM"),
])
P('city.js',[
 ("for (let s = 0; s < nS; s++) { const R = BR.slice(ri, ri += D.nr[0][s]), st","const SL = W.citySegs, CG = new Map(); for (const [x, z] of SL) { const k = Math.floor(x / 40) * 4096 + Math.floor(z / 40); (CG.get(k) || CG.set(k, []).get(k)).push([x, z]); } /* Gebäude, die in die Rennstrecke ragen, fallen weg */ const imWeg = r => { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let k = 0; k < r.length; k += 2) { x0 = Math.min(x0, r[k]); x1 = Math.max(x1, r[k]); z0 = Math.min(z0, r[k + 1]); z1 = Math.max(z1, r[k + 1]); } const m = 10.4; for (let i = Math.floor((x0 - m) / 40); i <= Math.floor((x1 + m) / 40); i++) for (let j = Math.floor((z0 - m) / 40); j <= Math.floor((z1 + m) / 40); j++) for (const [x, z] of CG.get(i * 4096 + j) || []) { if (x < x0 - m || x > x1 + m || z < z0 - m || z > z1 + m) continue; let inn = false; for (let k = 0, n = r.length; k < n; k += 2) { const ax = r[k], az = r[k + 1], bx = r[(k + 2) % n], bz = r[(k + 3) % n], l = (bx - ax) ** 2 + (bz - az) ** 2 || 1, t = clamp(((x - ax) * (bx - ax) + (z - az) * (bz - az)) / l, 0, 1); if ((ax + (bx - ax) * t - x) ** 2 + (az + (bz - az) * t - z) ** 2 < m * m) return true; if (az > z != bz > z && x < (bx - ax) * (z - az) / (bz - az) + ax) inn = !inn; } if (inn) return true; } return false; }; W.weg = 0;\n  for (let s = 0; s < nS; s++) { const R = BR.slice(ri, ri += D.nr[0][s]); if (imWeg(R[0])) { W.weg++; for (const r of R) ei += r.length / 2; continue; } const st"),
 ("i < D.tx[0].length; i++) if (hash(i, 1) < k) tp.push(","i < D.tx[0].length; i++) if (hash(i, 1) < k && !W.onTrack(zz('tx', i) / 4, zz('tz', i) / 4, 11 + D.th[0][i] / 6 * .3)) tp.push("),
 # Stadt: helleres, goldenes Licht, kräftigere Farben, ordentliche Schaufenster mit Auslage statt Klötzchen
 ("float it=.45+.55*h1(floor(vec2(sh.x/.7,sh.y/.8))+b+s*99.);","float bk=.62+.38*smoothstep(3.6,.4,sh.y),dx=sh.x/1.15,di=floor(dx),hh=.55+.75*h1(vec2(di,b+s*99.)),dw=smoothstep(.40,.34,abs(fract(dx)-.5))*smoothstep(hh+.45,hh+.38,g.y)*step(h1(vec2(di,7.+b)),.72);vec3 ware=.35+.65*vec3(h1(vec2(di,1.+b)),h1(vec2(di,2.+b)),h1(vec2(di,3.+b)));float lp=exp(-dot(vec2(fract(sh.x/1.6)-.5,(g.y-3.1)*.8),vec2(fract(sh.x/1.6)-.5,(g.y-3.1)*.8))*14.),it=bk*(1.-.45*dw)+lp*1.1;"),
 ("vec3 gs=op?lc*(.75*mix(it,.72,smoothstep(.15,.5,px)))*(.6+.4*smoothstep(0.,3.,g.y))","vec3 gs=op?lc*mix(vec3(1.),ware,dw*.8*(1.-smoothstep(.15,.5,px)))*(.95*mix(it,.72,smoothstep(.15,.5,px)))"),
 ("const tdist = (x, z) => { let m = 1e9; for (let i = 0; i < N; i += 4) { const p = P[i], d = (p.x - x) ** 2 + (p.z - z) ** 2;","const CP = W.cityPts, tdist = (x, z) => { let m = 1e9; for (const p of CP) { const d = (p[0] - x) ** 2 + (p[1] - z) ** 2;"),
 # Die Rennstrecke ist gesperrt: kein Stadtverkehr auf ihr und in den Einmündungen
 ("if (td > 2300) continue;","if (td > 2300) continue; const frei = (ax, az, bx, bz, r) => { const l = (bx - ax) ** 2 + (bz - az) ** 2 || 1; for (const p of CP) { const t = clamp(((p[0] - ax) * (bx - ax) + (p[1] - az) * (bz - az)) / l, 0, 1); if ((ax + (bx - ax) * t - p[0]) ** 2 + (az + (bz - az) * t - p[1]) ** 2 < r * r) return false; } return true; };"),
 ("for (const o of lanes) for (let c = 0,","if (frei(ax, az, bx, bz, 24)) for (const o of lanes) for (let c = 0,"),
 ("{ if (R() < .8) cars.push([ax + dx * u,","{ if (R() < .8 && frei(ax + dx * u, az + dz * u, ax + dx * u, az + dz * u, 21)) cars.push([ax + dx * u,"),
 ("const sd = i & 1 ? 1 : -1; lamps.push([","const sd = i & 1 ? 1 : -1; if (!frei(ax + dx * u - dz * sd * (hw + .8), az + dz * u + dx * sd * (hw + .8), ax + dx * u - dz * sd * (hw + .8), az + dz * u + dx * sd * (hw + .8), 14.2)) continue; lamps.push(["),
 ("const X = ax + dx * u - dz * sd * (hw + 1.6), Z = az + dz * u + dx * sd * (hw + 1.6);","const X = ax + dx * u - dz * sd * (hw + 1.6), Z = az + dz * u + dx * sd * (hw + 1.6); if (!frei(X, Z, X, Z, 14.5)) continue;"),
 ("ex: .46, ray: .12","ex: .88, ray: .14"),
 ("  // Kachelung: je 1080 m","  W.cityLib = { LIB, CT };\n  // Kachelung: je 1080 m"),
])
