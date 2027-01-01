// Fahrbahn, Leitplanken, Werbebanden, Kurventafeln, Rampen, Tore und Sammelsachen. Alles entsteht aus der Streckenlinie.
{
const T3 = THREE, { V, clamp, mix, sm, hash } = W;
// ---- Gemeinsam: Schatten der Sonne (Schattenkarte von three.js), Fernhebung gegen Flimmern ----
const SU = W.shU = { smap: { value: W.none }, smat: { value: new T3.Matrix4() }, son: { value: 0 } };
W.shSync = () => { const s = W.sunL.shadow; if (s.map) { SU.smap.value = s.map.texture; SU.smat.value.copy(s.matrix); SU.son.value = 1; } };
W.shG = `uniform sampler2D smap;uniform mat4 smat;uniform float son;
float updp(vec4 v){return dot(v,vec4(.0000000593718141,.0000151991844177,.0038909912109375,.99609375));}
float shd(vec3 p,vec3 n){if(son<.5)return 1.;vec4 q=smat*vec4(p+n*.05,1.);vec3 c=q.xyz/q.w;if(c.x<.01||c.x>.99||c.y<.01||c.y>.99||c.z>1.)return 1.;c.z-=.0007;float s=0.,a=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)*6.2832;
 for(int i=0;i<9;i++){float f=sqrt((float(i)+.5)/9.)*.0016,g=a+float(i)*2.4;s+=step(c.z,updp(texture2D(smap,c.xy+vec2(cos(g),sin(g))*f)));}vec2 e=abs(c.xy-.5);return mix(s/9.,1.,smoothstep(.42,.49,max(e.x,e.y)));}
`;
W.liftG = 'float lift(vec3 w){return min(2.5,max(0.,distance(w,cameraPosition)-40.)*.0019);}'; W.lift = D => Math.min(2.5, Math.max(0, D - 40) * .0019);
const uni = o => W.uni({ ...SU, ...o });

// ---- Werbetafeln: eigene, erfundene Marken ----
const ads = () => { const c = document.createElement('canvas'); c.width = 1024; c.height = 1024; const g = c.getContext('2d'); g.textBaseline = 'middle';
  [['REDLINE RIOT', '#d5121e', '#fff'], ['MACH FUEL', '#ffcf1a', '#17110a'], ['HIPFIRE', '#101319', '#ffd94a'], ['VOLT TYRES', '#0a4d46', '#3df5cf'], ['ORBIT 5G', '#0c2f86', '#fff'], ['NOVA AUDIO', '#e2447a', '#fff'], ['APEX OIL', '#f4f4f0', '#c4161c'], ['TORQUE COLA', '#7c0f18', '#fff']].forEach(([t, b, f], i) => { const y = i * 128; g.fillStyle = b; g.fillRect(0, y, 1024, 128); g.fillStyle = f; g.globalAlpha = .14; for (let k = 0; k < 9; k++) { g.beginPath(); g.moveTo(640 + k * 48, y + 128); g.lineTo(700 + k * 48, y); g.lineTo(724 + k * 48, y); g.lineTo(664 + k * 48, y + 128); g.fill(); } g.globalAlpha = 1; g.font = 'italic 800 104px "Saira Condensed",sans-serif'; g.fillText(t, 36, y + 70); });
  const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 8; return t; };
let AD = null;

// ---- Bausatz: ein Material für alles Gebaute. mt = [Rauheit, Metall, Leuchten, Muster] ; Muster 1 = Werbung, 2 = Pfeile, 3 = Beton, 4 = Karo, 5 = Warnstreifen ----
const KV = `attribute vec4 mt;attribute vec3 col;varying vec4 m;varying vec3 c,n,w;varying vec2 q;${W.liftG}void main(){m=mt;c=col;q=uv;mat4 M=modelMatrix;
#ifdef USE_INSTANCING
 M=M*instanceMatrix;
#endif
 vec4 p=M*vec4(position,1.);n=normalize(mat3(M)*normal);w=p.xyz;p.y+=lift(p.xyz);gl_Position=projectionMatrix*viewMatrix*p;}`;
let KM = null; W.kitMat = () => KM ||= new T3.ShaderMaterial({ side: T3.DoubleSide, uniforms: uni({ ad: { value: AD ||= ads() }, cT: { value: W.tex('c3_c', { rep: 1 }) } }), vertexShader: KV,
  fragmentShader: W.glsl + W.shG + `uniform sampler2D ad,cT;varying vec4 m;varying vec3 c,n,w;varying vec2 q;void main(){vec3 v=w-cameraPosition;float D=length(v);v/=D;vec3 N=normalize(n);if(dot(N,v)>0.)N=-N;vec3 a=c,e=vec3(0.);float ro=m.x,k=floor(m.w+.5);
   if(k==1.){a=texture2D(ad,q).rgb;e=a*m.z;}else if(k==2.){float f=fract(q.x+abs(q.y-.5)*.9),on=step(.5,f),fl=.55+.45*step(.5,fract(time*1.6-floor(q.x)*.25));a=mix(vec3(.75,.02,.015),vec3(.92),on);e=a*m.z*fl;}
   else if(k==3.){float g=vn(w.xz*3.+w.y*2.)*.5+vn(w.xz*.4+w.y)*.5;a*=.72+.5*g;a*=.7+.3*smoothstep(0.,.35,q.y);a=mix(a,a*.35,smoothstep(.62,.9,vn(vec2(q.x*.35,q.y*3.)))*.6);}
   else if(k==4.){vec2 f=floor(q);a=vec3(mod(f.x+f.y,2.)<.5?.02:.85);e=a*m.z;}else if(k==5.){a=mix(vec3(.02),vec3(.92,.55,.02),step(.5,fract(q.x+q.y)));e=a*m.z;}else e=a*m.z;
   float S=lit(w+vec3(0.,.6,0.))*shd(w,N),nl=max(dot(N,sun),0.);vec3 r=reflect(v,N),h=normalize(sun-v);float F=mix(.04,.7,m.y)+.5*pow(1.-max(dot(-v,N),0.),5.)*(1.-ro);
   vec3 L=sunC*nl*S+irrAt(N)*1.1*(.45+.55*smoothstep(-.2,1.2,q.y+step(.5,k)*0.+.6)),o=a*(1.-m.y*.8)*L+mix(vec3(1.),a,m.y)*F*skyAt(vec3(r.x,abs(r.y)+.02,r.z))*(1.-ro*.75)*.8+sunC*S*nl*pow(max(dot(N,h),0.),mix(180.,8.,ro))*(1.-ro)*mix(vec3(1.),a,m.y);gl_FragColor=vec4(air(o+e,v,D),1.);}` });
const Kit = W.Kit = () => { const P = [], N = [], U = [], C = [], M = [], I = []; const k = { quad(a, b, c, d, col, mt, uv = [0, 0, 1, 1]) { const e = b.clone().sub(a), f = d.clone().sub(a), n = e.cross(f).normalize(), o = P.length / 3; for (const p of [a, b, c, d]) { P.push(p.x, p.y, p.z); N.push(n.x, n.y, n.z); C.push(...col); M.push(...mt); } U.push(uv[0], uv[1], uv[2], uv[1], uv[2], uv[3], uv[0], uv[3]); I.push(o, o + 1, o + 2, o, o + 2, o + 3); },
  box(w, h, l, m4, col, mt) { const a = w / 2, b = h / 2, c = l / 2, q = (...p) => k.quad(...p.map(p => V(...p).applyMatrix4(m4)), col, mt); q([-a, -b, c], [a, -b, c], [a, b, c], [-a, b, c]); q([a, -b, -c], [-a, -b, -c], [-a, b, -c], [a, b, -c]); q([a, -b, c], [a, -b, -c], [a, b, -c], [a, b, c]); q([-a, -b, -c], [-a, -b, c], [-a, b, c], [-a, b, -c]); q([-a, b, c], [a, b, c], [a, b, -c], [-a, b, -c]); q([-a, -b, -c], [a, -b, -c], [a, -b, c], [-a, -b, c]); },
  beam(a, b, w, col, mt) { const d = b.clone().sub(a), l = d.length(), m = new T3.Matrix4().makeRotationFromQuaternion(new T3.Quaternion().setFromUnitVectors(V(0, 0, 1), d.divideScalar(l))).setPosition(a.clone().add(b).multiplyScalar(.5)); k.box(w, w, l, m, col, mt); },
  geo() { const g = new T3.BufferGeometry(); for (const [n, a, s] of [['position', P, 3], ['normal', N, 3], ['uv', U, 2], ['col', C, 3], ['mt', M, 4]]) g.setAttribute(n, new T3.Float32BufferAttribute(a, s)); g.setIndex(I); g.computeBoundingSphere(); g.computeBoundingBox(); return g; }, n: () => P.length }; return k; };

// ---- Fahrbahn ----
const roadMat = t => { const city = t.city, X = city ? W.cityLib : { LIB: '', CT: {} }, un = uni({ ...X.CT, aT: { value: W.tex('c3_c', { rep: 1 }) }, aN: { value: W.tex('p_asph_n', { rep: 1 }) }, hw: { value: t.hw }, ln: { value: new T3.Vector2(t.start, t.fin) }, len: { value: t.L }, cs: W.CS }); if (!city) { un.kT = { value: W.tex('t0_c', { rep: 1 }) }; un.tsT = { value: W.tsT }; }
  return new T3.ShaderMaterial({ side: T3.DoubleSide, extensions: { derivatives: true }, uniforms: un, vertexShader: `attribute vec3 rk;varying vec3 r;varying vec2 u;varying vec3 w,tg;attribute vec2 td;${W.liftG}void main(){u=uv;r=rk;w=position;tg=vec3(td.x,0.,td.y);vec3 q=w;q.y+=lift(w);gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`,
    fragmentShader: (city ? '#define CITY\n' : '') + W.glsl + W.shG + X.LIB + `uniform sampler2D aT,aN;
    #ifndef CITY
    uniform sampler2D kT,tsT;
    #endif
    uniform float hw,len;uniform vec2 ln;uniform vec4 cs[10];varying vec3 r;varying vec2 u;varying vec3 w,tg;
    float ln1(float x,float b,float p){return smoothstep(b+p,b,abs(x))*min(1.,b*2./p+.2);}
    void main(){vec3 v=w-cameraPosition;float D=length(v);v/=D;float d=u.x,s=u.y,a=abs(d),px=max(fwidth(u.x),.012),ps=max(fwidth(u.y),.012),fd=exp(-D/900.);
     vec3 t0=texture2D(aT,u/3.1).rgb,tm=textureLod(aT,vec2(.5),10.).rgb;t0*=t0;tm*=tm;float g=dot(t0,vec3(1.))/max(dot(tm,vec3(1.)),.002),g2=dot(texture2D(aT,u.yx/11.3+.3).rgb,vec3(.58));
     float n1=vn(vec2(d*.55,s*.09)),n2=vn(vec2(d*1.7,s*.6)+9.),n3=vn(vec2(d*.23,s*.037)+31.);
     vec3 c=vec3(mix(.050,.088,n1*.6+g2*.5))*mix(1.,g,.85)*vec3(1.02,1.,.98);
     float pat=step(.80,vn(vec2(floor(s/19.),floor(d/3.2+.5))*7.3));c*=mix(1.,.86,pat*.8); // Flicken
     float cr=abs(vn(vec2(d*.8,s*.35)+3.)-.5);c*=1.-.22*smoothstep(.012,.0,cr)*smoothstep(.55,.7,n3)*exp(-D/40.); // Risse
     float rb=exp(-pow((d-r.x)*.62,2.));rb*=.55+.45*smoothstep(.3,.7,vn(vec2(d*4.,s*.02)));c*=1.-.52*rb; // Gummi auf der Ideallinie
     float wear=(.62+.5*vn(u*vec2(5.,1.3)))*(1.-.45*rb),mk=0.;
     mk+=ln1(a-(hw-.72),.085,px);
     #ifdef CITY
     mk+=ln1(mod(a,hw*.62)-hw*.31,.06,px)*step(fract(s/9.),.38)*step(a,hw-1.5);
     #else
     mk+=ln1(d,.075,px)*step(fract(s/12.),.5);
     #endif
     c=mix(c,vec3(.72,.71,.67),clamp(mk,0.,1.)*wear*fd);
     // Randsteine rot-weiß in den Kurven
     float kb=smoothstep(.15,.3,r.y*sign(d))*smoothstep(hw-1.15-px,hw-1.15,a)*step(a,hw+.05);vec3 kc=mix(vec3(.62,.018,.014),vec3(.74),step(.5,fract(s/2.4)));kc=mix(kc,vec3(.42,.27,.25),smoothstep(.4,1.6,ps));c=mix(c,kc*(.7+.4*g*.6),kb*(1.-.3*n2));
     // Start und Ziel
     float z=0.;for(int i=0;i<2;i++){float q=s-(i==0?ln.x:ln.y);q-=floor(q/len+.5)*len;z=max(z,step(abs(q),1.3)*step(a,hw-.5));float ck=mod(floor((q+1.3)/.65)+floor((d+40.)/.65),2.);if(abs(q)<1.3&&a<hw-.5)c=mix(vec3(.02),vec3(.8),ck);if(i==0&&q<-3.&&q>-52.){float b=floor((-q-3.)/8.),sd=mod(b,2.)<.5?-1.:1.,f=mod(-q-3.,8.);if(abs(d-sd*3.)<1.5&&f<.16||abs(abs(d-sd*3.)-1.5)<.08&&f<2.6)c=vec3(.75)*wear;}}
     vec3 N=vec3(0.,1.,0.),B=vec3(-tg.z,0.,tg.x);vec2 nt=(texture2D(aN,u/2.3).xy*2.-1.)*exp(-D/45.);float wet=0.;
     #ifdef CITY
     // Nach dem Regen: Pfützen in den Senken, feuchter Film dazwischen
     float pd=vn(vec2(d*.21,s*.055))*.6+vn(vec2(d*.62,s*.17)+5.)*.3+.16*smoothstep(hw-4.,hw-.6,a)+(g2-.5)*.25;wet=mix(.30,1.,smoothstep(.50,.60,pd));wet*=1.-.5*kb;c*=mix(1.,.50,wet);nt*=1.-.96*smoothstep(.45,.9,wet);
     #else
     vec3 kg=texture2D(kT,u/2.4).rgb;kg*=kg;vec3 km=textureLod(kT,vec2(.5),10.).rgb;km*=km;float kl=dot(kg,vec3(1.))/dot(km,vec3(1.)),e=a+(vn(u*vec2(1.,.6))-.5)*.5+(kl-1.)*.12,gv=smoothstep(hw-.35,hw+.05,e);c=mix(c,vec3(.175,.163,.142)*mix(1.,kl,.9),gv);
     #endif
     N=normalize(vec3(0.,1.,0.)+(B*nt.x+tg*nt.y)*.55);
     float S=lit(w+vec3(0.,.8,0.))*shd(w,vec3(0.,1.,0.)),ao=1.;
     #ifndef CITY
     S*=1.-.80*texture2D(tsT,w.xz/8400.+.5).r;
     #endif
     // Kontaktschatten unter den Autos
     for(int i=0;i<10;i++){vec2 q=w.xz-cs[i].xy;if(dot(q,q)<30.){vec2 f=vec2(sin(cs[i].z),cos(cs[i].z));vec2 l=vec2(abs(q.x*f.y-q.y*f.x),abs(dot(q,f)))-vec2(.90,2.12);float b=length(max(l,0.))+min(max(l.x,l.y),0.);ao*=1.-cs[i].w*.93*(1.-smoothstep(-.35,.70,b));}}
     #ifdef CITY
     ao*=mix(.6,1.,1./(1.+max(hq(w.xz).g-3.,0.)/55.));
     #endif
     float nl=max(dot(N,sun),0.);vec3 o=c*(sunC*nl*S*mix(.35,1.,ao)+irrAt(vec3(0.,1.,0.))*1.15*ao);
     vec3 R=reflect(v,normalize(mix(N,vec3(0.,1.,0.),wet)));R.y=abs(R.y)+.004;float F=.03+.97*pow(1.-max(-v.y,0.),5.),gl=mix(.10,1.,wet);vec3 h=normalize(sun-v);
     #ifdef CITY
     vec3 rf=refl(w,normalize(R),F);
     #else
     vec3 rf=skyAt(R)*.5;gl*=1.-smoothstep(hw-.6,hw,a);
     #endif
     o+=rf*F*gl*mix(.5,1.,ao);o+=sunC*S*nl*(pow(max(dot(N,h),0.),mix(28.,700.,wet))*mix(.10,5.,wet))*(.3+F);
     gl_FragColor=vec4(air(o,v,D),1.-.5*wet*step(a,hw+.2));}` }); };
W.CS = { value: Array.from({ length: 10 }, () => new T3.Vector4(0, 1e6, 0, 0)) };

W.buildTrack = t => { const G = new T3.Group(), { n, P, T, K, step, hw, city } = t, cl = t.closed, w = i => cl ? (i % n + n) % n : clamp(i, 0, n - 1), M = cl ? n : n - 1; t.fin = cl ? t.start : t.L - 130;
  // Ideallinie: gegen die Kurve außen, im Scheitel innen, stark geglättet
  let RL = new Float32Array(n); for (let i = 0; i < n; i++) RL[i] = clamp(K[i] * (city ? 260 : 900), -1, 1) * (hw - 2.6); for (let q = 0; q < 3; q++) { const o = RL.slice(); for (let i = 0; i < n; i++) { let s = 0; for (let k = -12; k <= 12; k++) s += o[w(i + k)]; RL[i] = s / 25; } } t.line = s => RL[w(Math.floor(s / step))];
  const rm = roadMat(t), CX = city ? [-hw - .35, -hw * .5, 0, hw * .5, hw + .35] : [-hw - 6, -hw - 1.7, -hw * .5, 0, hw * .5, hw + 1.7, hw + 6], nx = CX.length, CH = 60;
  const side = (i, d, y) => t.at(i * step, d, y);
  for (let c = 0; c < M; c += CH) { const p = [], u = [], rk = [], td = [], ix = [], m = Math.min(CH, M - c); for (let i = 0; i <= m; i++) { const j = c + i, a = T[w(j)], k = clamp(K[w(j)] * (city ? 60 : 260), -1, 1); CX.forEach((d, q) => { const v = side(j, d, city ? 0 : Math.abs(d) > hw + 2 ? -1.5 : -.05 * (Math.abs(d) / hw) ** 2); p.push(v.x, v.y, v.z); u.push(d, j * step); rk.push(RL[w(j)], k, 0); td.push(a[0], a[2]); if (i < m && q < nx - 1) { const o = i * nx + q; ix.push(o, o + nx, o + 1, o + 1, o + nx, o + nx + 1); } }); }
    const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T3.Float32BufferAttribute(u, 2)); g.setAttribute('rk', new T3.Float32BufferAttribute(rk, 3)); g.setAttribute('td', new T3.Float32BufferAttribute(td, 2)); g.setIndex(ix); g.computeBoundingSphere(); g.boundingSphere.radius += 4; const mm = new T3.Mesh(g, rm); mm.matrixAutoUpdate = false; G.add(mm);
    // Banden links und rechts
    const kb = Kit(); for (const e of [-1, 1]) for (let i = 0; i < m; i++) { const j = c + i, s0 = j * step, pr = city ? [[0, 0], [.04, .10], [.22, .34], [.30, 1.02], [.52, 1.02], [.52, 0]] : [[0, .32], [.03, .33], [.09, .44], [.03, .54], [.03, .58], [.09, .68], [.03, .78], [0, .80]], o0 = hw + (city ? .02 : .28);
        for (let q = 0; q + 1 < pr.length; q++) { const [a0, y0] = pr[q], [a1, y1] = pr[q + 1]; const A = side(j, e * (o0 + a0), y0), B = side(j + 1, e * (o0 + a0), y0), C = side(j + 1, e * (o0 + a1), y1), D = side(j, e * (o0 + a1), y1);
          if (city) { const pan = Math.floor(s0 / 14), adv = q == 2 && hash(pan, e + 5) < .62; if (adv) { const r = Math.floor(hash(pan, e + 9) * 8), f0 = s0 / 14 - pan, f1 = Math.min(1, f0 + step / 14), fl = e > 0; kb.quad(A, B, C, D, [1, 1, 1], [.35, 0, .28, 1], [fl ? 1 - f0 : f0, 1 - (r + 1) / 8 + .004, fl ? 1 - f1 : f1, 1 - r / 8 - .004]); } else kb.quad(A, B, C, D, q == 3 ? [.5, .49, .47] : [.40, .39, .37], [.8, 0, 0, 3], [s0, y0, s0 + step, y1]); }
          else kb.quad(A, B, C, D, [.50, .52, .54], [.34, .85, 0, 0], [0, y0, 1, y1]); }
        if (!city && j % 2 == 0) { const a = side(j, e * (o0 + .16), -.5), b = side(j, e * (o0 + .16), .76); kb.beam(a, b, .11, [.42, .43, .44], [.5, .7, 0, 0]); if (j % 12 == 0) kb.beam(side(j, e * (o0 + .1), .82), side(j, e * (o0 + .1), .93), .1, e > 0 ? [1, .25, .05] : [1, 1, 1], [.3, 0, 1.6, 0]); } }
    const bm = new T3.Mesh(kb.geo(), W.kitMat()); bm.matrixAutoUpdate = false; bm.castShadow = true; G.add(bm); }
  // Kurventafeln außen, laufende Pfeile
  { const kb = Kit(), th = city ? .012 : .0032; for (let i = 0, last = -99; i < M; i++) { const k = K[i]; if (Math.abs(k) < th || i - last < (city ? 4 : 9)) continue; last = i; const e = -Math.sign(k), o = e * (hw + (city ? 1.1 : 1.3)), y = city ? 1.3 : 1.0, h = city ? 1.5 : .95, a = side(i - 1.2, o, y), b = side(i + 1.2, o, y), A = a.clone().setY(a.y + h), B = b.clone().setY(b.y + h); kb.quad(a, b, B, A, [1, 1, 1], [.4, 0, .75, 2], k > 0 ? [3 + i * .3, 0, i * .3, 1] : [i * .3, 0, i * .3 + 3, 1]); for (const p of [a, b]) kb.beam(p.clone().setY(p.y - y - .3), p.clone().setY(p.y + h), .09, [.12, .12, .13], [.5, .6, 0, 0]); } if (kb.n()) { const m = new T3.Mesh(kb.geo(), W.kitMat()); m.castShadow = true; G.add(m); } }
  // Tore über der Straße: Start/Ziel im Karomuster, dazwischen Leuchtbanner
  const gate = (s, kind) => { const kb = Kit(), i = s / step | 0, H = 7.2, X = hw + 1.3, dk = [.05, .055, .065], mt = [.42, .7, 0, 0], q = (d, y, o = 0) => side(i + o, d, y); for (const e of [-1, 1]) { for (const o of [-.4, .4]) for (const f of [0, .7]) kb.beam(q(e * (X + f), -.6, o), q(e * (X + f), H + 1.5, o), .13, dk, mt); for (let y = 0; y < H; y += 1.1) { kb.beam(q(e * X, y, -.4), q(e * (X + .7), y + 1.1, -.4), .06, dk, mt); kb.beam(q(e * X, y, .4), q(e * (X + .7), y + 1.1, .4), .06, dk, mt); kb.beam(q(e * X, y, -.4), q(e * X, y + 1.1, .4), .06, dk, mt); } kb.beam(q(e * (X - .15), .2, -.42), q(e * (X - .15), H, -.42), .10, kind ? [.1, .75, 1] : [1, .16, .08], [.3, 0, 5, 0]); }
    for (const o of [-.4, .4]) for (const y of [H, H + 1.5]) kb.beam(q(-X, y, o), q(X, y, o), .13, dk, mt); for (let d = -X; d < X; d += 1.5) { kb.beam(q(d, H, -.4), q(d + .75, H + 1.5, -.4), .06, dk, mt); kb.beam(q(d + .75, H + 1.5, -.4), q(d + 1.5, H, -.4), .06, dk, mt); }
    const r = kind == 2 ? 1 + (i % 7) : 0; kb.quad(q(X - 1, H + .12, -.55), q(-X + 1, H + .12, -.55), q(-X + 1, H + 1.42, -.55), q(X - 1, H + 1.42, -.55), [1, 1, 1], kind ? [.4, 0, .8, 1] : [.4, 0, .5, 4], kind ? [1, 1 - (r + 1) / 8 + .004, 0, 1 - r / 8 - .004] : [0, 0, 26, 2]); if (!kind) kb.quad(q(5.5, H - 1.05, -.5), q(-5.5, H - 1.05, -.5), q(-5.5, H - .05, -.5), q(5.5, H - .05, -.5), [1, 1, 1], [.4, 0, .9, 1], [0.62, .879, 0, .996]);
    { const u0 = kind ? 1 - (r + 1) / 8 + .004 : 0, u1 = kind ? 1 - r / 8 - .004 : 2; kb.quad(q(-X + 1, H + .12, .55), q(X - 1, H + .12, .55), q(X - 1, H + 1.42, .55), q(-X + 1, H + 1.42, .55), [1, 1, 1], kind ? [.4, 0, .8, 1] : [.4, 0, .5, 4], [kind ? 1 : 26, u0, 0, u1]); if (!kind) kb.quad(q(-5.5, H - 1.05, -.42), q(5.5, H - 1.05, -.42), q(5.5, H - .05, -.42), q(-5.5, H - .05, -.42), [1, 1, 1], [.4, 0, .9, 1], [.62, .879, 0, .996]); }
    const m = new T3.Mesh(kb.geo(), W.kitMat()); m.castShadow = true; G.add(m); };
  gate(t.start, 0); if (!cl) gate(t.fin, 0); for (let s = t.start + 620; s < (cl ? t.L + t.start - 300 : t.fin - 300); s += 740) { let q = s; while (Math.abs(t.k(q)) > .004 && q < s + 200) q += 8; gate(q % t.L, 2); }
  // Rampen und Sammelsachen nur auf geraden Stücken, für alle Rennen gleich
  t.ramps = []; t.items = []; const R = (a => () => (a = a * 16807 % 2147483647) / 2147483647)(t.id.length * 7919 + 13); let nxt = t.start + 420; for (let s = t.start + 150; s < (cl ? t.L + t.start - 120 : t.fin - 80); s += 8) { const kk = t.kmax(s, 90); if (s > nxt && kk < .0035) { t.ramps.push({ s: s % t.L, d: (R() - .5) * (hw * .9), w: 2.2, l: 14, h: 1.45 }); nxt = s + 950 + R() * 500; s += 110; continue; } if (R() < .085 && s < nxt - 40) { const gold = R() < .5, d0 = (R() - .5) * (hw * 1.3), c = gold ? 4 : 1; for (let q = 0; q < c; q++) t.items.push({ s: (s + q * 9) % t.L, d: d0, k: gold ? 1 : 0, off: 0 }); s += 60; } }
  { const kb = Kit(); for (const r of t.ramps) { const q = (ds, d, y) => t.at(r.s + ds, r.d + d, y); const N = 8; for (let i = 0; i < N; i++) { const f = i / N, g = (i + 1) / N, h0 = r.h * f * f * .5 + r.h * f * .5, h1 = r.h * g * g * .5 + r.h * g * .5, a = q(f * r.l, -r.w, h0 + .02), b = q(f * r.l, r.w, h0 + .02), c = q(g * r.l, r.w, h1 + .02), d = q(g * r.l, -r.w, h1 + .02); kb.quad(a, b, c, d, [1, 1, 1], [.45, .2, .25, 5], [0, f * 5, 2.5, g * 5]); for (const e of [-1, 1]) { const w0 = r.w * e, w1 = w0 + 1.7 * e; kb.quad(q(f * r.l, w1, .02), q(g * r.l, w1, .02), q(g * r.l, w0, h1 + .02), q(f * r.l, w0, h0 + .02), [.34, .35, .37], [.5, .3, 0, 0]); kb.beam(q(f * r.l, w0, h0 + .05), q(g * r.l, w0, h1 + .05), .08, [1, .45, .05], [.4, 0, 3.5, 0]); } } } if (kb.n()) { const m = new T3.Mesh(kb.geo(), W.kitMat()); m.castShadow = true; G.add(m); } t.rampY = (s, d) => { for (const r of t.ramps) { let q = s - r.s; if (cl) q -= Math.round(q / t.L) * t.L; if (q >= 0 && q <= r.l && Math.abs(d - r.d) < r.w + 1.7) { const f = q / r.l, e = Math.min(1, (r.w + 1.7 - Math.abs(d - r.d)) / 1.7); return r.h * (f * f + f) * .5 * e; } } return 0; }; }
  // Flaschen und Münzen
  { const kb = Kit(), I4 = new T3.Matrix4(), cyl = (r0, r1, y0, y1, col, mt) => { for (let i = 0; i < 14; i++) { const a = i / 14 * 6.2832, b = (i + 1) / 14 * 6.2832; kb.quad(V(Math.cos(b) * r0, y0, Math.sin(b) * r0), V(Math.cos(a) * r0, y0, Math.sin(a) * r0), V(Math.cos(a) * r1, y1, Math.sin(a) * r1), V(Math.cos(b) * r1, y1, Math.sin(b) * r1), col, mt); } }, bl = [.02, .22, 1]; cyl(.001, .26, -.5, -.5, bl, [.15, .5, .7, 0]); cyl(.26, .26, -.5, .28, bl, [.15, .5, .7, 0]); cyl(.262, .262, -.25, .05, [.9, .95, 1], [.3, 0, 1.6, 0]); cyl(.26, .09, .28, .46, bl, [.15, .5, .7, 0]); cyl(.07, .07, .46, .62, [.7, .7, .72], [.2, 1, 0, 0]); cyl(.11, .001, .62, .66, [.8, .1, .05], [.3, 0, 1, 0]);
    const kc = Kit(); { const N = 20, au = [1, .60, .08], mt = [.2, .9, .35, 0], r = .42; for (let i = 0; i < N; i++) { const a = i / N * 6.2832, b = (i + 1) / N * 6.2832, p = (t, z, q = r) => V(Math.cos(t) * q, Math.sin(t) * q, z); kc.quad(p(a, -.05), p(b, -.05), p(b, .05), p(a, .05), au, mt); for (const z of [-.05, .05]) { kc.quad(p(a, z), p(b, z), p(b, z, .32), p(a, z, .32), au, mt); kc.quad(p(a, z * .6, .32), p(b, z * .6, .32), p(b, z * .6, .001), p(a, z * .6, .001), [.95, .48, .05], [.35, .9, .25, 0]); } } }
    const mk = (g, k) => { const L = t.items.filter(i => i.k == k), m = new T3.InstancedMesh(g, W.kitMat(), Math.max(1, L.length)); m.count = L.length; m.frustumCulled = false; m.userData.L = L; G.add(m); return m; }; const IM = [mk(kb.geo(), 0), mk(kc.geo(), 1)], m4 = new T3.Matrix4(), v = V(0, 0, 0); t.tick = (T, cs) => { for (const m of IM) { m.userData.L.forEach((it, i) => { let q = it.s - cs; if (cl) q -= Math.round(q / t.L) * t.L; if (it.off > T || q < -30 || q > 420) m4.makeScale(0, 0, 0); else { t.at(it.s, it.d, .95 + Math.sin(T * 2.4 + i) * .10, v); m4.makeRotationY(T * 2.6 + i); m4.setPosition(v); } m.setMatrixAt(i, m4); }); m.instanceMatrix.needsUpdate = true; } }; }
  t.grp = G; t.free = () => { G.traverse(o => { o.geometry?.dispose(); o.dispose?.(); }); rm.dispose(); }; return t; };
}
