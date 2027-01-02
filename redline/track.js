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
// Werbebanner: acht erfundene Marken, je eine Zeile mit Zeichen, Schriftzug und eigener Grafik rechts. Der Schriftzug bleibt in den linken zwei Dritteln, die Videotafeln zeigen nur diese
const ads = () => { const c = document.createElement('canvas'), S = W.small || !W.q ? 1 : 2; c.width = c.height = 1024 * S; const g = c.getContext('2d'); g.scale(S, S); g.textBaseline = 'middle'; g.lineJoin = 'round';
  const poly = (f, ...p) => { g.fillStyle = f; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.fill(); }, kreis = (x, y, r, f, w) => { g.beginPath(); g.ellipse(x, y, r, r, 0, 0, 7); if (w) { g.lineWidth = w; g.strokeStyle = f; g.stroke(); } else { g.fillStyle = f; g.fill(); } }, lauf = (a, b, x0 = 560, x1 = 1024) => { const l = g.createLinearGradient(x0, 0, x1, 0); l.addColorStop(0, a); l.addColorStop(1, b); return l; }, schraeg = (f, x, w, n = 1, d = 0) => { for (let k = 0; k < n; k++) poly(f, x + k * d, 128, x + 62 + k * d, 0, x + 62 + w + k * d, 0, x + w + k * d, 128); };
  [['REDLINE RIOT', '#c80f1a', '#fff', 36, () => { g.fillStyle = lauf('#c80f1a', '#5d0409', 300); g.fillRect(0, 0, 1024, 128); for (let y = 0; y < 5; y++) for (let x = 0; x < 15; x++) if (x + y & 1) { g.globalAlpha = Math.min(1, x / 9) * .95; const X = 640 + x * 27 - y * 11; poly('#fff', X, y * 26, X + 27, y * 26, X + 16, y * 26 + 26, X - 11, y * 26 + 26); } g.globalAlpha = 1; }],
   ['MACH FUEL', '#ffc70f', '#17110a', 124, () => { schraeg('#17110a', 720, 400); schraeg('#e8450c', 676, 34); schraeg('#fff3c8', 654, 12); schraeg('#ffc70f', 800, 20, 3, 62); g.fillStyle = '#e8340c'; g.beginPath(); g.moveTo(66, 12); g.bezierCurveTo(70, 44, 108, 56, 104, 86); g.bezierCurveTo(100, 122, 36, 124, 30, 88); g.bezierCurveTo(28, 66, 44, 62, 46, 44); g.bezierCurveTo(56, 52, 60, 60, 58, 68); g.bezierCurveTo(70, 54, 70, 32, 66, 12); g.fill(); g.fillStyle = '#ffe98a'; g.beginPath(); g.moveTo(70, 62); g.bezierCurveTo(74, 80, 90, 82, 84, 98); g.bezierCurveTo(78, 112, 54, 110, 54, 94); g.bezierCurveTo(56, 82, 68, 78, 70, 62); g.fill(); }],
   ['HIPFIRE', '#0f1218', '#ffd94a', 136, () => { kreis(70, 64, 34, '#ffd94a', 7); kreis(70, 64, 7, '#ff4a2a'); for (const [x, y, w, h] of [[66, 12, 8, 30], [66, 86, 8, 30], [18, 60, 30, 8], [92, 60, 30, 8]]) { g.fillStyle = '#ffd94a'; g.fillRect(x, y, w, h); } schraeg('#ffd94a', 560, 16, 9, 44); g.fillStyle = lauf('rgba(15,18,24,1)', 'rgba(15,18,24,0)', 560, 980); g.fillRect(560, 0, 464, 128); }],
   ['VOLT TYRES', '#08463f', '#3df5cf', 136, () => { kreis(70, 64, 44, '#020d0b', 18); kreis(70, 64, 32, '#3df5cf', 4); poly('#3df5cf', 78, 34, 50, 70, 67, 70, 60, 96, 91, 58, 73, 58); for (let k = 0; k < 11; k++) { const x = 690 + k * 34; g.globalAlpha = .25 + k * .06; poly('#3df5cf', x, 0, x + 15, 0, x + 1, 64, x + 15, 128, x, 128, x - 14, 64); } g.globalAlpha = 1; }],
   ['ORBIT 5G', '#0b2b80', '#fff', 146, () => { g.fillStyle = lauf('#0b2b80', '#1a8ae8', 420); g.fillRect(0, 0, 1024, 128); kreis(74, 64, 28, '#ffb52e'); g.save(); g.translate(74, 64); g.rotate(-.42); g.scale(1, .34); g.beginPath(); g.arc(0, 0, 54, -.35, 3.5); g.lineWidth = 11; g.strokeStyle = '#fff'; g.stroke(); g.restore(); for (let k = 1; k < 8; k++) { g.beginPath(); g.arc(1024, 128, k * 46, 3.14, 4.72); g.lineWidth = 9; g.strokeStyle = `rgba(255,255,255,${.62 - k * .07})`; g.stroke(); } }],
   ['NOVA AUDIO', '#d9256c', '#fff', 36, () => { g.fillStyle = lauf('#d9256c', '#6a1fb8', 360); g.fillRect(0, 0, 1024, 128); for (let k = 0; k < 22; k++) { const h = 14 + 92 * Math.abs(Math.sin(k * 1.17) * Math.cos(k * .41 + .4)); g.fillStyle = k & 1 ? '#ffe04a' : '#fff'; g.fillRect(620 + k * 18, 64 - h / 2, 10, h); } }],
   ['HOTLAP OIL', '#f1f1ec', '#c4161c', 146, () => { poly('#c4161c', 20, 108, 72, 16, 124, 108, 98, 108, 72, 62, 46, 108); poly('#17110a', 58, 108, 72, 84, 86, 108); schraeg('#c4161c', 560, 70); schraeg('#e87a12', 648, 46); schraeg('#ffc70f', 712, 26); schraeg('#17110a', 800, 400); g.fillStyle = '#fff'; g.font = 'italic 800 46px "Saira Condensed",sans-serif'; g.fillText('RACING', 880, 68); }],
   ['TORQUE COLA', '#8d0d18', '#fff', 36, () => { g.fillStyle = lauf('#8d0d18', '#d01826', 300); g.fillRect(0, 0, 1024, 128); for (const [o, f, w] of [[0, '#fff', 20], [30, '#ffb52e', 9]]) { g.beginPath(); g.moveTo(570, 140 - o); g.bezierCurveTo(700, 120 - o, 760, -20 + o, 1040, 30 + o); g.lineWidth = w; g.strokeStyle = f; g.stroke(); } for (const [x, y, r] of [[640, 30, 9], [668, 52, 6], [620, 62, 5], [900, 96, 10], [940, 78, 6], [872, 110, 5]]) kreis(x, y, r, 'rgba(255,255,255,.75)', 3); }]
  ].forEach(([t, b, f, x, m], i) => { g.save(); g.translate(0, i * 128); g.beginPath(); g.rect(0, 0, 1024, 128); g.clip(); g.fillStyle = b; g.fillRect(0, 0, 1024, 128); m(); g.fillStyle = f; g.font = 'italic 800 104px "Saira Condensed",sans-serif'; const br = g.measureText(t).width, mx = 640 - x; g.translate(x, 70); if (br > mx) g.scale(mx / br, 1); if (i == 7 || i == 0) { g.strokeStyle = 'rgba(60,0,6,.55)'; g.lineWidth = 7; g.strokeText(t, 2, 3); } g.fillText(t, 0, 0); g.restore(); });
  const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 8; return t; };
let AD = null, NE = null;
// Neonschilder: 16 hochkant stehende Ausleger, Röhren auf dunklem Grund
const NEO = [['HOTEL', '#ff3b30'], ['JAZZ', '#37b8ff'], ['PIZZA', '#ffb52e'], ['CLUB', '#ff3fb4'], ['DINER', '#3dffc0'], ['SUSHI', '#ff5a4a'], ['BAR', '#8f6bff'], ['CINEMA', '#ffd94a'], ['CAFE', '#ff8a3a'], ['BOWL', '#4af07a'], ['RAMEN', '#ff4060'], ['ARCADE', '#35e0ff'], ['GRILL', '#ff6a2a'], ['MOTEL', '#ff4fd0'], ['DISCO', '#b06bff'], ['TACOS', '#a8ff3a']];
const neon = () => { const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d'); g.fillStyle = '#06070a'; g.fillRect(0, 0, 1024, 1024); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; NEO.forEach(([t, f], i) => { const x = i % 8 * 128, y = (i >> 3) * 512, h = 440 / t.length; for (const [w, b, col] of [[9, 26, f], [5, 10, f], [2, 0, '#fff']]) { g.strokeStyle = g.shadowColor = col; g.shadowBlur = b; g.lineWidth = w; g.strokeRect(x + 15, y + 15, 98, 482); } for (const [q, b, col] of [[0, 30, f], [0, 12, f], [1, 0, '#fff']]) { g.shadowColor = f; g.shadowBlur = b; g.font = `italic 800 ${Math.min(104, h * 1.12)}px "Saira Condensed",sans-serif`; [...t].forEach((l, k) => { const X = x + 64, Y = y + 40 + (k + .5) * h * .985; if (q) { g.fillStyle = 'rgba(255,255,255,.62)'; g.fillText(l, X, Y); } else { g.fillStyle = f; g.fillText(l, X, Y); } }); } g.shadowBlur = 0; }); const t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 8; return t; };

// ---- Bausatz: ein Material für alles Gebaute. mt = [Rauheit, Metall, Leuchten, Muster] ; Muster 1 = Werbung, 2 = Pfeile, 3 = Beton, 4 = Karo, 5 = Warnstreifen ----
const KV = `attribute vec4 mt;attribute vec3 col;varying vec4 m;varying vec3 c,n,w;varying vec2 q;${W.liftG}void main(){m=mt;c=col;q=uv;mat4 M=modelMatrix;
#ifdef USE_INSTANCING
 M=M*instanceMatrix;
#endif
 vec4 p=M*vec4(position,1.);n=normalize(mat3(M)*normal);w=p.xyz;p.y+=lift(p.xyz);gl_Position=projectionMatrix*viewMatrix*p;}`;
W.nL = { value: V(0, 0, 0) }; W.nC = { value: V(0, 0, 0) }; /* mittleres Laternenlicht der Strecke */ let KM = null; W.kitMat = () => KM ||= new T3.ShaderMaterial({ side: T3.DoubleSide, uniforms: uni({ ghw: { value: 7.6 }, ga: W.GA, nL: W.nL, ne: { value: NE ||= neon() }, ad: { value: AD ||= ads() }, cT: { value: W.tex('c3_c', { rep: 1 }) } }), vertexShader: KV,
  fragmentShader: W.glsl + W.shG + `uniform float ghw;uniform vec4 ga[4];float galS(float s,float y,float la,vec3 tg){if(la<.02)return 0.;float x=(ghw*2.+2.95)/la,h=y+x*sun.y,so=s+x*dot(sun,tg);return smoothstep(.95,1.15,h)*(1.-smoothstep(6.05,6.25,h))*smoothstep(.067,.095,abs(fract(so/6.+.5)-.5));}uniform sampler2D ad,cT,ne;uniform vec3 nL;varying vec4 m;varying vec3 c,n,w;varying vec2 q;
   // Sichtbeton: Schaltafeln 2,5 × 1,25 m mit Fugen, Ankerlöchern, Wolken und Wasserläufen
   vec3 beton(vec2 p,float sc){vec2 g=vec2(p.x/2.5,p.y/1.25),i=floor(g),f=fract(g),d=min(f,1.-f)*vec2(2.5,1.25),px=fwidth(p)+.0005;float h=h1(i),fg=max(smoothstep(.014+px.x,.006,d.x),smoothstep(.014+px.y,.006,d.y))*min(1.,.03/max(px.x,px.y));
    vec2 k=vec2(abs(f.x-.5)*2.5-.72,(f.y-.5)*1.25);float an=smoothstep(.040+px.x,.026,length(k))*min(1.,.05/px.x),lf=smoothstep(.10,.0,abs(k.x))*smoothstep(.0,-.05,k.y)*smoothstep(-.55,-.05,k.y),st=smoothstep(.50,.86,vn(vec2(p.x*1.5,p.y*.10+3.)))*smoothstep(.2,.75,vn(vec2(p.x*6.,p.y*.25)));
    float w0=vn(p*.9+h*17.)*.5+vn(p*3.7)*.3+vn(p*11.)*.2;vec3 o=vec3(.80+.13*h)*(.80+.42*w0)*(1.-.55*fg)*(1.-.75*an)*(1.-.16*lf);return o*mix(vec3(1.),vec3(.58,.55,.50),st*sc);}
   void main(){vec3 v=w-cameraPosition;float D=length(v);v/=D;vec3 N=normalize(n);if(dot(N,v)>0.)N=-N;vec3 a=c,e=vec3(0.);float ro=m.x,k=floor(m.w+.5);if(k==8.&&dot(n,w-cameraPosition)>0.){k=0.;a=vec3(.035,.037,.042)*(.8+.4*step(.08,fract(q.x*6.)));} /* Rückseite der Videotafel */
   if(k==1.){a=texture2D(ad,q).rgb;e=a*m.z;}else if(k==2.){float f=fract(q.x+abs(q.y-.5)*.9),on=step(.5,f),fl=.55+.45*step(.5,fract(time*1.6-floor(q.x)*.25));a=mix(vec3(.75,.02,.015),vec3(.92),on);e=a*m.z*fl;}
   else if(k==3.){float g=vn(w.xz*3.+w.y*2.)*.5+vn(w.xz*.4+w.y)*.5;a*=.72+.5*g;a*=.7+.3*smoothstep(0.,.35,q.y);a=mix(a,a*.35,smoothstep(.62,.9,vn(vec2(q.x*.35,q.y*3.)))*.6);}
   else if(k==11.)a*=beton(q,.7);else if(k==12.){bool fl=abs(N.y)>.6;a*=beton(fl?w.xz:vec2(q.x,w.y),fl?.2:1.);if(!fl){float mo=smoothstep(.35,.75,vn(vec2(q.x*.8,w.y*.5))*.6+vn(vec2(q.x*4.,w.y*3.))*.4+.3*(smoothstep(1.,2.,q.y)+smoothstep(.1,-.9,q.y))*step(.5,m.z)-.12);a=mix(a,vec3(.075,.095,.035)*(.6+.8*vn(w.xz*9.+w.y*7.)),mo*step(.5,m.z)*.85);a*=.72+.28*smoothstep(-1.,.3,q.y);}}else if(k==10.){float g1=vn(w.xz*.23),g2=vn(w.xz*1.7),g3=vn(w.xz*7.3);a=mix(vec3(.056,.076,.028),vec3(.090,.098,.041),smoothstep(.25,.75,g1*.6+g2*.4))*(.62+.5*g3+.25*g2);a=mix(a,vec3(.20,.193,.181)*(.6+.6*g3),smoothstep(.66,.74,g1*.45+g2*.35+g3*.2+.35*(1.-N.y)));}
   else if(k==4.){vec2 f=floor(q);a=vec3(mod(f.x+f.y,2.)<.5?.02:.85);e=a*m.z;}else if(k==5.){a=mix(vec3(.02),vec3(.92,.55,.02),step(.5,fract(q.x+q.y)));e=a*m.z;}else if(k==6.)e=a*m.z*(.03+ni);else if(k==9.)e=a*(m.z*ni*(.75+.25*sin(time*7.+w.x))+sunC*.055*lit(w));else if(k==7.){a=texture2D(ne,q).rgb;float fl=1.-.75*step(.93,h1(vec2(floor(time*9.),floor(q.x*8.)+floor(q.y*2.)*8.)))*step(.8,h1(vec2(floor(q.x*8.),floor(q.y*2.)+3.)));e=a*a*m.z*(.55+2.4*ni)*fl;a*=.25;}
   else if(k==8.){float b=floor(q.x),T=time*.22+b*.37,br=floor(mod(b+floor(T),8.)),ph=fract(T);vec2 u=vec2(fract(q.x),q.y);vec3 k0=.5+.5*cos(6.28*(h1(vec2(br,2.))+vec3(0.,.33,.67))+u.x*1.6+time*.7),bg=mix(vec3(.02,.02,.05),k0*k0,smoothstep(0.,1.,u.y+.25*sin(u.x*7.+time*1.3)));vec2 au=vec2(u.x*1.04-.02,(u.y-.5)*2.3+.5);float in0=step(0.,au.y)*step(au.y,1.)*step(0.,au.x)*step(au.x,1.);vec3 t0=texture2D(ad,vec2(clamp(au.x,0.,1.)*.66,1.-(br+1.)/8.+.004+clamp(au.y,0.,1.)*.117)).rgb;a=mix(bg,t0,in0*smoothstep(.0,.06,ph)*smoothstep(1.,.95,ph));
    vec2 dt=abs(fract(u*vec2(96.,54.))-.5);float pf=max(fwidth(u.x)*96.,.001);a*=mix(1.-.55*smoothstep(.30,.46,max(dt.x,dt.y)),.80,smoothstep(.25,.8,pf));e=a*m.z*(.75+1.1*ni);a*=.1;}else e=a*m.z;if(k==1.)e*=1.+ni*.6;if((k==0.&&ro>.34&&m.z<.01)||k==3.||k==12.||k==10.)a=schnee(a,N.y-.1,w);
   float S=lit(w+vec3(0.,.6,0.))*shd(w,N),nl=max(dot(N,sun),0.);vec3 r=reflect(v,N),h=normalize(sun-v);float F=mix(.04,.7,m.y)+.5*pow(1.-max(dot(-v,N),0.),5.)*(1.-ro);
   vec3 L=sunC*nl*S+irrAt(N)*1.1*(.45+.55*smoothstep(-.2,1.2,q.y+step(.5,k)*0.+.6))+headL(w,N)+ni*nL*(.3+.7*max(N.y,0.));if(k==11.){vec3 B=abs(N.y)<.5?N:vec3(1.,0.,0.),tg=vec3(B.z,0.,-B.x);float la=dot(sun,B),qz=(fract(q.x/12.)-.5)*12.,lp=1./(1.+qz*qz*.10);S=abs(N.y)<.5?galS(q.x,q.y,la,tg):0.;L=sunC*nl*S+irrAt(vec3(0.,1.,0.))*1.1*m.z+sunC*.035*m.z*step(.3,sun.y)+headL(w,N)*.45+vec3(1.,.62,.28)*lp*(.35+.65*smoothstep(-.5,5.,q.y))*(.16+.44*ni);}else if(k==0.&&q.x>50.){for(int i=0;i<4;i++)if(ga[i].w>.5&&q.x>ga[i].x&&q.x<ga[i].y){float z=(fract((q.x-ga[i].x)/12.)-.5)*12.;L=L*vec3(.62)+vec3(1.,.62,.28)/(1.+z*z*.10)*(.10+.34*ni)*(.55+.45*N.y);}}vec3 o=a*(1.-m.y*.8)*L+mix(vec3(1.),a,m.y)*F*skyAt(vec3(r.x,abs(r.y)+.02,r.z))*(1.-ro*.75)*.8+sunC*S*nl*pow(max(dot(N,h),0.),mix(180.,8.,ro))*(1.-ro)*mix(vec3(1.),a,m.y);gl_FragColor=vec4(air(o+e,v,D),1.);}` });
const Kit = W.Kit = () => { const P = [], N = [], U = [], C = [], M = [], I = []; const k = { quad(a, b, c, d, col, mt, uv = [0, 0, 1, 1]) { const e = b.clone().sub(a), f = d.clone().sub(a), n = e.cross(f).normalize(), o = P.length / 3; for (const p of [a, b, c, d]) { P.push(p.x, p.y, p.z); N.push(n.x, n.y, n.z); C.push(...col); M.push(...mt); } U.push(uv[0], uv[1], uv[2], uv[1], uv[2], uv[3], uv[0], uv[3]); I.push(o, o + 1, o + 2, o, o + 2, o + 3); },
  box(w, h, l, m4, col, mt) { const a = w / 2, b = h / 2, c = l / 2, q = (...p) => k.quad(...p.map(p => V(...p).applyMatrix4(m4)), col, mt); q([-a, -b, c], [a, -b, c], [a, b, c], [-a, b, c]); q([a, -b, -c], [-a, -b, -c], [-a, b, -c], [a, b, -c]); q([a, -b, c], [a, -b, -c], [a, b, -c], [a, b, c]); q([-a, -b, -c], [-a, -b, c], [-a, b, c], [-a, b, -c]); q([-a, b, c], [a, b, c], [a, b, -c], [-a, b, -c]); q([-a, -b, -c], [a, -b, -c], [a, -b, c], [-a, -b, c]); },
  beam(a, b, w, col, mt) { const d = b.clone().sub(a), l = d.length(), m = new T3.Matrix4().makeRotationFromQuaternion(new T3.Quaternion().setFromUnitVectors(V(0, 0, 1), d.divideScalar(l))).setPosition(a.clone().add(b).multiplyScalar(.5)); k.box(w, w, l, m, col, mt); },
  geo() { const g = new T3.BufferGeometry(); for (const [n, a, s] of [['position', P, 3], ['normal', N, 3], ['uv', U, 2], ['col', C, 3], ['mt', M, 4]]) g.setAttribute(n, new T3.Float32BufferAttribute(a, s)); g.setIndex(I); g.computeBoundingSphere(); g.computeBoundingBox(); return g; }, n: () => P.length }; return k; };

// ---- Fahrbahn ----
const LSP = 34; // Abstand der Laternen
const roadMat = (t, sg) => { const city = t.city, X = city ? W.cityLib : { LIB: '', CT: {} }, un = uni({ ...X.CT, aT: { value: W.tex('c3_c', { rep: 1 }) }, aN: { value: W.tex('p_asph_n', { rep: 1 }) }, hw: { value: t.hw }, ln: { value: new T3.Vector2(t.start, t.fin) }, len: { value: t.L }, cs: W.CS, cg: W.CG, lsp: { value: t.L / Math.round(t.L / LSP) }, ga: W.GA, ...W.bodenTex(t) }); if (city) { un.sgT = { value: sg }; un.kzT = { value: t.kzT = W.kreuzTex(t) }; } else { if (t.isle) un.lr = { value: Array.from({ length: 8 }, (_, i) => new T3.Vector2(...(t.lampen[i] || [-9, -9]))) }; un.kT = { value: W.tex(t.isle ? 'i4_c' : 't0_c', { rep: 1 }) }; un.tsT = { value: t.isle ? W.tsI : W.tsT }; }
  return new T3.ShaderMaterial({ side: T3.DoubleSide, extensions: { derivatives: true }, uniforms: un, vertexShader: `attribute vec3 rk;varying vec3 r;varying vec2 u;varying vec3 w,tg;attribute vec2 td;${W.liftG}void main(){u=uv;r=rk;w=position;tg=vec3(td.x,0.,td.y);vec3 q=w;q.y+=lift(w);gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`,
    fragmentShader: (city ? '#define CITY\n' : t.isle ? '#define ISLE\nuniform vec2 lr[8];\n' : '') + W.glsl + W.shG + X.LIB + `uniform sampler2D aT,aN,bmA;uniform highp sampler2D bmT;
    #define BML ${W.small ? '1.' : '0.'}
    #ifdef CITY
    uniform sampler2D sgT;uniform highp sampler2D kzT;
    #endif
    #ifndef CITY
    uniform sampler2D kT,tsT;
    ${W.galG}
    #define rain (rain*(1.-gq.x*.85))
    #define sno (sno*(1.-gq.x*.9))
    #endif
    uniform float hw,len,lsp;uniform vec2 ln;uniform vec4 cs[10];uniform vec3 cg[10];varying vec3 r;varying vec2 u;varying vec3 w,tg;
    float ln1(float x,float b,float p){return smoothstep(b+p,b,abs(x))*min(1.,b*2./p+.2);}
    #ifdef CITY
    // Was sich in der nassen Straße spiegelt: Häuserschlucht mit echten Höhen, Bande, nachts Schaufenster, Schilder und Fenster. Alles weich, der Belag ist rau
    vec3 street(float d,float s,vec3 R,vec3 B){float rl=dot(R,B),rs=dot(R,tg),ry=max(R.y,.004),sd=rl<0.?-1.:1.,al=max(abs(rl),.004);float t=min((17.-d*sd)/al,640.),y=ry*t,q=s+rs*t,far=smoothstep(140.,560.,t);vec2 P=w.xz+R.xz*t+B.xz*sd*9.;
     vec3 sk=skyAt(vec3(R.x,ry+.02,R.z));vec2 Pw=tg.xz*(2.5+.05*t);float Hb=(hq(P-Pw).r+hq(P).r+hq(P+Pw).r)/3.-w.y,b=smoothstep(-.06*t-2.,.06*t+2.,Hb-y)*(1.-far*.5),h=vn(vec2(q/21.,sd*7.+3.));
     vec3 fc=mix(vec3(.42,.33,.26),vec3(.30,.34,.39),smoothstep(.35,.65,vn(vec2(q/33.,sd*5.+40.))))*(.5+.7*h),o=fc*(irrAt(vec3(-sd*B.x,.25,-sd*B.z))*1.05+sunC*.10);
     float sh=smoothstep(.4,1.6,y)*smoothstep(5.4,3.2,y),i=q/8.,h2=vn(vec2(i,sd*3.+11.)),ed=.35+.9*smoothstep(.2,.75,vn(vec2(i*1.3,sd*9.+21.)));
     vec3 lc=mix(vec3(1.,.70,.40),vec3(.80,.92,1.),smoothstep(.55,.75,h2));o+=lc*sh*mix(.35,1.5,ni)*ed;
     float sq=(.10*t+.6)*.5;vec4 g1=texture2D(sgT,vec2((q-sq)/len,sd<0.?.25:.75)),g2=texture2D(sgT,vec2((q+sq)/len,sd<0.?.25:.75)),gs=(g1+g2)*.5;float yc=gs.a*40.,yh=4.2+.05*t;o+=gs.rgb*(.35+2.3*ni)*smoothstep(yh*1.5,yh*.35,abs(y-yc));
     if(ni>.01){vec3 k=.5+.5*cos(6.28*(vn(vec2(i*.8,sd*4.+31.))*2.+vec3(0.,.33,.67)));o+=mix(vec3(.5),k,.6)*.32*ed*smoothstep(3.,4.3,y)*smoothstep(7.,5.,y);o+=vec3(1.,.70,.42)*.26*smoothstep(8.,14.,y)*(.5+.5*vn(vec2(q/11.,y/8.)));}
     vec3 c=mix(sk,o,b);float yb=ry*max(hw+.3-d*sd,0.)/al;return mix(c,vec3(.30)*(irrAt(vec3(0.,1.,0.))+ni*vec3(.30,.24,.17)),smoothstep(1.25,.85,yb));}
    #endif
    // Regentropfen schlagen Ringe in den Wasserfilm
    vec2 rip(vec2 p){vec2 o=vec2(0.);for(int k=0;k<2;k++){vec2 q=p*(k==0?2.1:3.7)+float(k)*7.3,i=floor(q);float h=h1(i+float(k)*31.),T=time*1.9+h*7.,t=fract(T),n=floor(T);vec2 f=fract(q)-.5-(vec2(h1(i+n*1.3),h1(i+n*2.7+9.))-.5)*.5;float r=length(f),e=r-t*.42;o+=f/max(r,.02)*sin(e*44.)*exp(-e*e*170.)*(1.-t);}return o;}
    // Nachts: Scheinwerfer und Rücklichter aller Autos auf dem Belag, dazu Laternen. di = Licht auf der Fläche, sp = Spiegelstreifen
    void nacht(float d,float s,vec3 R,float wet,inout vec3 di,inout vec3 sp){float rh=max(length(R.xz),.02),re=R.y/rh;vec2 ra=R.xz/rh;
     for(int i=0;i<10;i++){if(cs[i].w<.02)continue;vec2 q=w.xz-cs[i].xy;float dq=dot(q,q);if(dq>8100.)continue;vec2 f=vec2(sin(cs[i].z),cos(cs[i].z));float l=q.x*f.y-q.y*f.x,g=dot(q,f),fw=g-2.1,bw=-g-2.1,on=min(cs[i].w*1.1,1.)*(i==0?1.:.5);
      if(fw>0.){float wd=.62+fw*.16;vec2 e=vec2(abs(l)-.55-fw*.02)/wd;di+=vec3(1.,.95,.86)*on*4.4*exp(-e.x*e.x)*smoothstep(0.,i==0?4.:11.,fw)*smoothstep(85.,45.,fw)/(1.+fw*fw*.0035);}
      di+=vec3(1.,.035,.02)*on*.75*smoothstep(-1.6,1.2,bw)*exp(-max(bw,0.)*.42-l*l*.55);
      // Spiegelstreifen: Lichtpunkt am Heck oder an der Front, schmal quer, lang in der Höhe
      vec2 T=-q-f*2.15;float tl=length(T);bool bk=dot(T,f)>0.;if(!bk){T=-q+f*2.15;tl=length(T);}float az=(ra.x*T.y-ra.y*T.x)/max(tl,.5),nr=dot(ra,T)>0.?1.:0.,wz=.55/max(tl,1.)+.012,el=re-.72/max(tl,.5);
      sp+=(bk?vec3(1.,.04,.02)*3.2:vec3(1.,.95,.88)*7.)*on*nr*(bk?1.:smoothstep(1.7,2.7,g))*exp(-pow(az/wz,2.)-pow(el/(.10+.5/max(tl,1.)),2.));}
    #if defined(CITY) || defined(ISLE)
     float la=1.;
    #ifdef ISLE
     la=0.;for(int i=0;i<8;i++)la=max(la,smoothstep(-14.,2.,s-lr[i].x)*smoothstep(-14.,2.,lr[i].y-s));if(la>.01)
    #endif
     {float k0=floor(s/lsp+.5);for(int j=-1;j<5;j++){float ds=(k0+float(j)*(dot(ra,tg.xz)>0.?1.:-1.))*lsp-s;for(int e=0;e<2;e++){float dd=(e==0?-1.:1.)*(hw-1.)-d,r2=ds*ds+dd*dd;if(j<2)di+=la*vec3(1.,.74,.46)*330./pow(72.+r2,1.5)*8.5*.22;
      vec2 T=vec2(-tg.z,tg.x)*dd+tg.xz*ds;float tl=max(sqrt(r2),.5),az=(ra.x*T.y-ra.y*T.x)/tl,el=re-8.4/tl;if(dot(ra,T)>0.)sp+=la*vec3(1.,.76,.48)*9.*exp(-pow(az/(.35/tl+.014),2.)-pow(el/(.05+1.6/tl),2.))*smoothstep(200.,120.,tl);}}}
    #endif
    }
    float hj(float x){return fract(sin(x*12.9898+4.1)*43758.5453);}
    void main(){vec3 v=w-cameraPosition;float D=length(v);v/=D;float d=u.x,s=u.y,a=abs(d),px=max(fwidth(u.x),.012),ps=max(fwidth(u.y),.012),fd=exp(-D/900.);
     #ifndef CITY
     gq=galerie(s,d,hw,tg,vec3(-tg.z,0.,tg.x));
     #endif
     vec3 t0=texture2D(aT,u/3.1).rgb,tm=textureLod(aT,vec2(.5),10.).rgb;t0*=t0;tm*=tm;float g=dot(t0,vec3(1.))/max(dot(tm,vec3(1.)),.002),g2=dot(texture2D(aT,u.yx/11.3+.3).rgb,vec3(.58));
     float n1=vn(vec2(d*.55,s*.09)),n2=vn(vec2(d*1.7,s*.6)+9.),n3=vn(vec2(d*.23,s*.037)+31.);
     vec3 c=vec3(mix(.050,.088,n1*.6+g2*.5))*mix(1.,g,.85)*vec3(1.02,1.,.98);
     float pat=step(.80,vn(vec2(floor(s/19.),floor(d/3.2+.5))*7.3));c*=mix(1.,.86,pat*.8); // Flicken
     float cr=abs(vn(vec2(d*.8,s*.35)+3.)-.5);c*=1.-.22*smoothstep(.012,.0,cr)*smoothstep(.55,.7,n3)*exp(-D/40.); // Risse
     float rb=exp(-pow((d-r.x)*.62,2.));rb*=.55+.45*smoothstep(.3,.7,vn(vec2(d*4.,s*.02)));c*=1.-.52*rb; // Gummi auf der Ideallinie
     ${W.q ? `
     // Ölspur in der Mitte jeder Fahrbahn, daneben blank gefahrene Radspuren
     {float l=a-hw*.48;c*=1.-.13*exp(-l*l*3.2)+.10*(exp(-pow((l-.82)*2.6,2.))+exp(-pow((l+.82)*2.6,2.)));}
     // Vergossene Teernähte: eine schlängelt sich längs, andere queren
     float te=0.;{float f=exp(-D/55.),x=abs(d-hw*.07-.5*(vn(vec2(s*.11,3.))-.5)-.12*(vn(vec2(s*.9,8.))-.5)),on=smoothstep(.42,.55,vn(vec2(s*.012,41.)));te=on*smoothstep(.035+px,.035,x);float j=floor(s/31.),q=abs(s-(j+.5)*31.-4.*(hj(j*3.7)-.5)-1.1*(vn(vec2(d*.7,j))-.5)-.25*(vn(vec2(d*3.1,j+5.))-.5));te=max(te,step(.45,hj(j*1.3+2.))*smoothstep(.04+ps,.04,q));te*=f*step(a,hw-.3);c*=1.-.55*te;}
     // Bremsspuren: schwarze Reifenstriche, paarweise, mal gerade, mal ausbrechend
     {float j=floor(s/52.),h=hj(j*2.3+1.),q=(s-(j+.5)*52.)/(9.+13.*hj(j+7.));if(h>.38&&abs(q)<1.){float dc=(hj(j*5.1)-.5)*hw*1.15+(hj(j*9.7)-.5)*3.4*q*q*sign(q+.3),x=abs(abs(d-dc)-.80);c*=1.-.62*smoothstep(.15+px,.09,x)*smoothstep(1.,.55,abs(q))*(.55+.45*vn(vec2(d*9.,s*.5)))*step(a,hw-.3);}}` : ''}
     float wear=(.62+.5*vn(u*vec2(5.,1.3)))*(1.-.45*rb),mk=0.;
     // Bodenmalerei: Kurvenpfeile und Schriftzüge
     vec4 bm=texture2D(bmT,vec2(fract(s/len),.5));vec3 bc=vec3(0.);float bi=0.;if(bm.y>-.5){float q=s-bm.x;q-=floor(q/len+.5)*len;vec2 m=bm.y<.5?vec2(9.6,11.):vec2(9.6,13.),b=vec2(d/m.x*bm.z+.5,q/m.y+.5);bi=step(abs(b.x-.5),.5)*step(abs(b.y-.5),.5);if(bi>.5){float lo=max(0.,log2(max(px*1024./m.x,ps*64./m.y)+1e-4)-BML);for(int i=0;i<4;i++)bc+=textureLod(bmA,vec2(b.x,1.-(bm.y+1.-clamp(b.y+(float(i)-1.5)*.25*ps/m.y,.01,.99))/8.),lo).rgb*.25;}}
     mk+=ln1(a-(hw-.72),.085,px);
     #ifdef CITY
     mk+=ln1(mod(a,hw*.62)-hw*.31,.06,px)*step(fract(s/9.),.38)*step(a,hw-1.5);
     {vec2 kz=texture2D(kzT,vec2(fract(s/len),.5)).xy;float ks=s-kz.x;ks-=floor(ks/len+.5)*len;float kp=max(px*.5,.03),kd=abs(abs(ks)-kz.y);mk*=smoothstep(-.1,.1,abs(ks)-kz.y-2.2); /* Zebrastreifen und Haltelinie an der Kreuzung */
      mk+=(1.-smoothstep(1.55,1.55+px+.05,kd))*mix(smoothstep(.31+kp,.31-kp,abs(fract(d/1.24)-.5)*1.24),.5,smoothstep(.25,.8,px))*step(a,hw-.45);mk+=(1.-smoothstep(.22,.22+px+.03,abs(ks+kz.y+2.9)))*step(a,hw-.45);}
     #else
     mk+=ln1(d,.075,px)*step(fract(s/12.),.5);
     #endif
     mk*=1.-bi;c=mix(c,vec3(.72,.71,.67),clamp(mk,0.,1.)*wear*fd);{float m=max(bc.r,max(bc.g,bc.b));c=mix(c,pow(bc/max(m,.01),vec3(2.2))*.70,smoothstep(.08,.75,m)*min(wear*1.08,1.)*fd);}
     // Randsteine rot-weiß in den Kurven
     float kb=smoothstep(.15,.3,r.y*sign(d))*smoothstep(hw-1.15-px,hw-1.15,a)*step(a,hw+.05);vec3 kc=mix(vec3(.62,.018,.014),vec3(.74),step(.5,fract(s/2.4)));kc=mix(kc,vec3(.42,.27,.25),smoothstep(.4,1.6,ps));c=mix(c,kc*(.7+.4*g*.6),kb*(1.-.3*n2));
     // Start und Ziel
     float z=0.;for(int i=0;i<2;i++){float q=s-(i==0?ln.x:ln.y);q-=floor(q/len+.5)*len;z=max(z,step(abs(q),1.3)*step(a,hw-.5));float ck=mod(floor((q+1.3)/.65)+floor((d+40.)/.65),2.);if(abs(q)<1.3&&a<hw-.5)c=mix(vec3(.02),vec3(.8),ck);if(i==0&&q<-3.&&q>-52.){float b=floor((-q-3.)/8.),sd=mod(b,2.)<.5?-1.:1.,f=mod(-q-3.,8.);if(abs(d-sd*3.)<1.5&&f<.16||abs(abs(d-sd*3.)-1.5)<.08&&f<2.6)c=vec3(.75)*wear;}}
     vec3 N=vec3(0.,1.,0.),B=vec3(-tg.z,0.,tg.x);vec2 nt=(texture2D(aN,u/2.3).xy*2.-1.)*exp(-D/45.);float wet=0.;
     #ifdef CITY
     // Nach dem Regen: Pfützen in den Senken, feuchter Film dazwischen
     float pd=vn(vec2(d*.21,s*.055))*.6+vn(vec2(d*.62,s*.17)+5.)*.3+.16*smoothstep(hw-4.,hw-.6,a)+(g2-.5)*.25;wet=mix(mix(mix(.30,.06,step(.5,sun.y)),mix(1.,.88,step(.5,sun.y)),smoothstep(.50,.60,pd-.085*step(.5,sun.y))),mix(.62,1.,smoothstep(.40,.54,pd)),rain);wet*=1.-.5*kb;c*=mix(1.,.50,wet);nt*=1.-.96*smoothstep(.45,.9,wet);
     #else
     vec3 kg=texture2D(kT,u/2.4).rgb;kg*=kg;vec3 km=textureLod(kT,vec2(.5),10.).rgb;km*=km;float kl=dot(kg,vec3(1.))/dot(km,vec3(1.)),e=a+(vn(u*vec2(1.,.6))-.5)*.5+(kl-1.)*.12,gv=smoothstep(hw-.35,hw+.05,e);c=mix(c,vec3(.175,.163,.142)*mix(1.,kl,.9),gv);if(rain>.01){float pd=vn(vec2(d*.21,s*.055))*.6+vn(vec2(d*.62,s*.17)+5.)*.3+.14*smoothstep(hw-4.,hw-.6,a)+(g2-.5)*.25;wet=mix(.58,1.,smoothstep(.42,.56,pd))*(1.-.5*kb)*(1.-gv)*rain;c*=mix(1.,.50,max(wet,gv*.7));nt*=1.-.96*smoothstep(.45,.9,wet);}
     #endif
     if(sno>.01){ // Winter: Ideallinie und Fahrspuren frei, dazwischen und am Rand festgefahrener Schnee
      float ln=1.-.85*exp(-pow((d-r.x)*.55,2.)),sp=.5+.5*cos((d-r.x)*3.1),sx=vn(vec2(d*1.9,s*.045))*.55+vn(vec2(d*.5,s*.021)+17.)*.35+vn(u*vec2(3.1,1.2))*.20;
      float sc=smoothstep(.46,.78,sx*(.62+.38*ln)+.10*sp*ln+.62*smoothstep(hw-3.4,hw-.5,a)),sr=.82+.30*g2*.6+.16*vn(u*vec2(5.,1.9));sc=max(sc*.94,smoothstep(hw-.5,hw+.2,a+(vn(u*vec2(1.,.5))-.5)*.5));
      c=mix(c*.72,mix(vec3(.50,.54,.60),vec3(.33,.47,.74),ni)*sr,sc*sno);wet=mix(max(wet,.45),.06,sc);nt=mix(nt*.5,nt+(vec2(vn(u*vec2(4.,1.3)),vn(u*vec2(4.,1.3)+7.))-.5)*.9,sc);}
     N=normalize(vec3(0.,1.,0.)+(B*nt.x+tg*nt.y)*.55);
     float S=lit(w+vec3(0.,.8,0.))*shd(w,vec3(0.,1.,0.)),ao=1.;
     #ifndef CITY
     S*=gq.y;
     S*=1.-.80*texture2D(tsT,w.xz/8400.+.5).r;
     #endif
     vec3 ug=vec3(0.);
     // Kontaktschatten unter den Autos
     for(int i=0;i<10;i++){vec2 q=w.xz-cs[i].xy;if(dot(q,q)<30.){vec2 f=vec2(sin(cs[i].z),cos(cs[i].z));vec2 l=vec2(abs(q.x*f.y-q.y*f.x),abs(dot(q,f)))-vec2(.90,2.12);float b=length(max(l,0.))+min(max(l.x,l.y),0.);ao*=1.-cs[i].w*.93*(1.-smoothstep(-.35,.70,b));ug+=cg[i]*min(cs[i].w,1.)*(.10+.90*smoothstep(-.55,-.02,b))*exp(-max(b,0.)*1.55);/* Neon unter dem Auto */}}
     #ifdef CITY
     ao*=mix(.6,1.,1./(1.+max(hq(w.xz).g-3.,0.)/55.));
     #endif
     float nl=max(dot(N,sun),0.);vec3 o=c*(sunC*nl*S*mix(.35,1.,ao)+irrAt(vec3(0.,1.,0.))*1.15*ao);
     #ifndef CITY
     o=c*(sunC*nl*S*mix(.35,1.,ao)+irrAt(vec3(0.,1.,0.))*1.15*ao*gq.z+vec3(1.,.62,.28)*gq.w*(.35+.9*ni)*mix(.3,1.,ao));
     #endif
     
     vec3 R=reflect(v,normalize(mix(N,vec3(0.,1.,0.),wet)));R.y=abs(R.y)+.004;float F=.03+.97*pow(1.-max(-v.y,0.),5.),gl=mix(.10,1.,wet);vec3 h=normalize(sun-v);float rpx=max(fwidth(u.x),fwidth(u.y));vec2 rp=rain>.01&&D<34.?rip(u)*exp(-D/14.)*(1.-smoothstep(.025,.085,rpx))*rain*wet:vec2(0.);/* feinere Ringe als ein Pixel würden flimmern */
     #ifdef CITY
     R=normalize(R+(B*nt.x+tg*nt.y)*.10*(1.-wet));R.y=abs(R.y)+.003;R=normalize(R+(B*rp.x+tg*rp.y)*.30);R.y=abs(R.y)+.003;vec3 rf=street(d,s,R,B);{float lm=max(rf.r,max(rf.g,rf.b)),sa=(lm-min(rf.r,min(rf.g,rf.b)))/(lm+.01);rf*=1./(1.+sa*max(lm-.6,0.)*mix(mix(.40,1.15,ni),1.6,sno));rf*=1.-.72*sa*ni*smoothstep(.10,.34,-v.y);} /* bunte Neonschilder laufen auf nasser Straße nicht über */
     #else
     R=normalize(R+(B*rp.x+tg*rp.y)*.30);R.y=abs(R.y)+.003;vec3 rf=skyAt(R)*.5;if(rain>.01){float az=dot(R.xz,vec2(tg.x,tg.z)),q=(s+az*60.)/9.;rf=mix(vec3(.045,.060,.032)*(irrAt(vec3(0.,1.,0.))+ni*.2),skyAt(R)*.9,smoothstep(-.05,.07,R.y-.10-.16*vn(vec2(q,d*.02))-.05*vn(vec2(q*3.7,2.))));}gl*=1.-smoothstep(hw-.6,hw,a);if(gq.x>.01){float gt=6.2/max(R.y,.012),gs=s+dot(R,tg)*gt,gd=d+dot(R,B)*gt,gi=gq.x*step(gg.x,gs)*step(gs,gg.y);rf=mix(rf,vec3(.022,.020,.018)*(1.-.6*ni)+vec3(1.,.66,.32)*2.6*exp(-pow(abs(gd+gg.z*1.6)*.55,2.))*smoothstep(3.2,1.,abs(fract(gs/12.-gg.x/12.)-.5)*12.),gi);}
     #endif
     if(ni>.01){vec3 di=vec3(0.),sp=vec3(0.);nacht(d,s,normalize(R),wet,di,sp);o+=(c*min(1.,.19/max(c.b,.01))*di+sp*max(F,.05)*mix(.06,1.,wet)*.55)*mix(.25,1.,ao)*ni;}o+=rf*F*gl*mix(.5,1.,ao);o+=sunC*S*nl*(pow(max(dot(N,h),0.),mix(28.,700.,wet))*mix(.10,5.,wet))*(.3+F)*(1.-.94*rain); /* bei Regen spiegelt sich keine Sonne */
     o+=ug*(c*min(1.,.13/max(c.b,.01))*9.+.045+.10*wet)*mix(.30,1.,ni);
     gl_FragColor=vec4(air(o,v,D),1.-.5*wet*step(a,hw+.2));}` }); };
W.CS = { value: Array.from({ length: 10 }, () => new T3.Vector4(0, 1e6, 0, 0)) }; W.CG = { value: Array.from({ length: 10 }, () => V(0, 0, 0)) };

W.buildTrack = t => { const G = new T3.Group(), { n, P, T, K, step, hw, city } = t, cl = t.closed, w = i => cl ? (i % n + n) % n : clamp(i, 0, n - 1), M = cl ? n : n - 1; t.fin = cl ? t.start : t.L - 130; if (city && W.cityHole) W.cityHole(P);
  // Ideallinie: gegen die Kurve außen, im Scheitel innen, stark geglättet
  let RL = new Float32Array(n); for (let i = 0; i < n; i++) RL[i] = clamp(K[i] * (city ? 260 : 900), -1, 1) * (hw - 2.6); for (let q = 0; q < 3; q++) { const o = RL.slice(); for (let i = 0; i < n; i++) { let s = 0; for (let k = -12; k <= 12; k++) s += o[w(i + k)]; RL[i] = s / 25; } } t.line = s => RL[w(Math.floor(s / step))];
  // Leuchtreklame in der Stadt: Wandabstand aus dem Höhenraster, Neonausleger und schraeg gestellte LED-Wände. Die Farben landen auch in einer Tabelle für die Spiegelung
  let sg = null; if (city) { const NS = 2048, dt = new Uint8Array(NS * 2 * 4); const R = (a => () => (a = a * 16807 % 2147483647) / 2147483647)(4711 + t.id.length), sp = V(0, 0, 0), wall = (s, e) => { for (let o = hw + 3; o < hw + 20; o += 1) { t.at(s, e * o, 0, sp); if (W.height(sp.x, sp.z) > 15) return o; } return 0; }; let kb = Kit(), cnt = 0; const flush = () => { if (kb.n()) { const m = new T3.Mesh(kb.geo(), W.kitMat()); G.add(m); } kb = Kit(); cnt = 0; };
    const mark = (s, e, col, y, w) => { const c = new T3.Color(col); for (let x = Math.floor((s - w) / t.L * NS); x <= Math.ceil((s + w) / t.L * NS); x++) { const q = ((x % NS) + NS) % NS, o = ((e > 0 ? NS : 0) + q) * 4; dt[o] = Math.max(dt[o], c.r * 255); dt[o + 1] = Math.max(dt[o + 1], c.g * 255); dt[o + 2] = Math.max(dt[o + 2], c.b * 255); dt[o + 3] = y / 40 * 255; } };
    for (let s = 6; s < t.L - 6; s += 13) for (const e of [-1, 1]) { if (R() > .62) continue; const o = wall(s, e); if (!o || Math.abs(wall(s + 5, e) - o) > 1.5) continue; const p = (ds, d, y) => t.at(s + ds, e * d, y), dk = [.03, .032, .038], mt = [.5, .4, 0, 0]; if (R() < .68) { const i = R() * 16 | 0, y = 6.2 + R() * 4, h = 5.5 + R() * 3.5, w = h * .25, u0 = (i % 8) / 8, v1 = 1 - (i >> 3) * .5, u = [u0 + .121, v1 - .496, u0 + .004, v1 - .004]; const A = o - .35, B = o - .35 - w; for (const f of [-1, 1]) { const q = -f * .12, a = f * e > 0 ? A : B, b = f * e > 0 ? B : A; kb.quad(p(q, a, y), p(q, b, y), p(q, b, y + h), p(q, a, y + h), [1, 1, 1], [.4, 0, 1, 7], u); } kb.quad(p(-.12, B, y), p(.12, B, y), p(.12, B, y + h), p(-.12, B, y + h), dk, mt); for (const k of [.15, .85]) kb.beam(p(0, o + .1, y + h * k), p(0, A, y + h * k), .09, dk, mt); mark(s, e, NEO[i][1], y + h / 2, .9); }
      else if (R() < .6) { const y = 7.5 + R() * 5, w = 9 + R() * 4, h = w * .56, b = R() * 8 | 0, a0 = [-w * .46, o - .2], a1 = [w * .34, o - w * .40]; /* zur Fahrtrichtung gedreht */ const P0 = p(a0[0], a1[1], y), P1 = p(a1[0], a0[1], y), up = V(0, h, 0), F = e > 0 ? [P0, P1] : [P1, P0]; kb.quad(F[0], F[1], F[1].clone().add(up), F[0].clone().add(up), [1, 1, 1], [.35, 0, 1, 8], [b + .001, 0, b + .999, 1]); for (const q of [0, 1]) kb.beam(p(q ? a1[0] : a0[0], o + .2, y + .4 + q * (h - .8)), (q ? P1 : P0).clone().setY(P0.y + .4 + q * (h - .8)), .18, dk, mt); const c = new T3.Color().setHSL(((b * .37) % 1 + 1) % 1, .75, .55); mark(s, e, '#' + c.getHexString(), y + h / 2, w * .5); s += 4; } else continue; if (++cnt > 26) flush(); } flush(); sg = new T3.DataTexture(dt, NS, 2, T3.RGBAFormat); sg.magFilter = sg.minFilter = T3.LinearFilter; sg.wrapS = T3.RepeatWrapping; sg.needsUpdate = true; }
  if (t.isle) t.lampen = W.insel.licht(t); const rm = roadMat(t, sg), CX = city ? [-hw - .35, -hw * .5, 0, hw * .5, hw + .35] : [-hw - 6, -hw - 1.7, -hw * .5, 0, hw * .5, hw + 1.7, hw + 6], nx = CX.length, CH = 60;
  const side = (i, d, y) => t.at(i * step, d, y);
  for (let c = 0; c < M; c += CH) { const p = [], u = [], rk = [], td = [], ix = [], m = Math.min(CH, M - c); for (let i = 0; i <= m; i++) { const j = c + i, a = T[w(j)], k = clamp(K[w(j)] * (city ? 60 : 260), -1, 1); const bru = t.isle && W.insel.auf(t, j * step); CX.forEach((d, q) => { if (bru) d = clamp(d, -hw - .4, hw + .4); const v = side(j, d, city ? 0 : Math.abs(d) > hw + 2 ? -1.5 : -.05 * (Math.abs(d) / hw) ** 2); p.push(v.x, v.y, v.z); u.push(d, j * step); rk.push(RL[w(j)], k, 0); td.push(a[0], a[2]); if (i < m && q < nx - 1) { const o = i * nx + q; ix.push(o, o + nx, o + 1, o + 1, o + nx, o + nx + 1); } }); }
    const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T3.Float32BufferAttribute(u, 2)); g.setAttribute('rk', new T3.Float32BufferAttribute(rk, 3)); g.setAttribute('td', new T3.Float32BufferAttribute(td, 2)); g.setIndex(ix); g.computeBoundingSphere(); g.boundingSphere.radius += 4; const mm = new T3.Mesh(g, rm); mm.matrixAutoUpdate = false; G.add(mm);
    // Banden links und rechts
    const kb = Kit(); for (const e of [-1, 1]) for (let i = 0; i < m; i++) { const j = c + i, s0 = j * step, pr = city ? [[0, 0], [.04, .10], [.22, .34], [.30, 1.02], [.52, 1.02], [.52, 0]] : [[0, .32], [.03, .33], [.09, .44], [.03, .54], [.03, .58], [.09, .68], [.03, .78], [0, .80]], o0 = hw + (city ? .02 : .28);
        for (let q = 0; q + 1 < pr.length; q++) { const [a0, y0] = pr[q], [a1, y1] = pr[q + 1]; const A = side(j, e * (o0 + a0), y0), B = side(j + 1, e * (o0 + a0), y0), C = side(j + 1, e * (o0 + a1), y1), D = side(j, e * (o0 + a1), y1);
          if (city) { const pan = Math.floor(s0 / 14), adv = q == 2 && hash(pan, e + 5) < .62; if (adv) { const r = Math.floor(hash(pan, e + 9) * 8), f0 = s0 / 14 - pan, f1 = Math.min(1, f0 + step / 14), fl = e > 0; kb.quad(A, B, C, D, [1, 1, 1], [.35, 0, .28, 1], [fl ? 1 - f0 : f0, 1 - (r + 1) / 8 + .004, fl ? 1 - f1 : f1, 1 - r / 8 - .004]); } else kb.quad(A, B, C, D, q == 3 ? [.5, .49, .47] : [.40, .39, .37], [.8, 0, 0, 3], [s0, y0, s0 + step, y1]); }
          else kb.quad(A, B, C, D, [.50, .52, .54], [.34, .85, 0, 0], [s0, y0, s0 + step, y1]); }
        if (!city && j % 2 == 0) { const a = side(j, e * (o0 + .16), -.5), b = side(j, e * (o0 + .16), .76); kb.beam(a, b, .11, [.42, .43, .44], [.5, .7, 0, 0]); if (j % 12 == 0) kb.beam(side(j, e * (o0 + .1), .82), side(j, e * (o0 + .1), .93), .1, e > 0 ? [1, .25, .05] : [1, 1, 1], [.3, 0, 1.6, 0]); } }
    const bm = new T3.Mesh(kb.geo(), W.kitMat()); bm.matrixAutoUpdate = false; bm.castShadow = true; G.add(bm); }
  // Peitschenlaternen links und rechts
  if (city || t.isle) { const q = Math.round(t.L / LSP), D = t.L / q; for (let c = 0; c < q; c += 12) { const kb = Kit(); for (let i = c; i < Math.min(q, c + 12); i++) for (const e of [-1, 1]) { const s = i * D; if (t.isle && !t.lampen.some(l => s >= l[0] && s <= l[1])) continue; const p = (d, y, o = 0) => t.at(s + o, d * e, y), dk = [.055, .06, .068], mt = [.45, .5, 0, 0]; kb.beam(p(hw + 1.1, 0), p(hw + 1.1, 8.3), .15, dk, mt); kb.beam(p(hw + 1.1, 8.3), p(hw - .2, 8.75), .10, dk, mt); kb.beam(p(hw - .1, 8.74), p(hw - 1.5, 8.74), .24, dk, mt); kb.beam(p(hw - .3, 8.60), p(hw - 1.4, 8.60), .17, [1, .80, .55], [1, 0, 16, 6]); } if (!kb.n()) continue; const m = new T3.Mesh(kb.geo(), W.kitMat()); m.castShadow = false; G.add(m); } }
  // Kurventafeln außen, laufende Pfeile
  { const kb = Kit(), th = city ? .012 : .0032; for (let i = 0, last = -99; i < M; i++) { const k = K[i]; if (Math.abs(k) < th || i - last < (city ? 4 : 9)) continue; last = i; const e = -Math.sign(k), o = e * (hw + (city ? 1.1 : 1.3)), y = city ? 1.3 : 1.0, h = city ? 1.5 : .95, a = side(i - 1.2, o, y), b = side(i + 1.2, o, y), A = a.clone().setY(a.y + h), B = b.clone().setY(b.y + h); kb.quad(a, b, B, A, [1, 1, 1], [.4, 0, .75, 2], k > 0 ? [3 + i * .3, 0, i * .3, 1] : [i * .3, 0, i * .3 + 3, 1]); for (const p of [a, b]) kb.beam(p.clone().setY(p.y - y - .3), p.clone().setY(p.y + h), .09, [.12, .12, .13], [.5, .6, 0, 0]); } if (kb.n()) { const m = new T3.Mesh(kb.geo(), W.kitMat()); m.castShadow = true; G.add(m); } }
  // Tore über der Straße: Start/Ziel im Karomuster, dazwischen Leuchtbanner
  t.gates = []; const gate = (s, kind) => { t.gates.push(s); const kb = Kit(), i = s / step | 0, H = 7.2, X = hw + 1.3, dk = [.05, .055, .065], mt = [.42, .7, 0, 0], q = (d, y, o = 0) => side(i + o, d, y); for (const e of [-1, 1]) { for (const o of [-.4, .4]) for (const f of [0, .7]) kb.beam(q(e * (X + f), -.6, o), q(e * (X + f), H + 1.5, o), .13, dk, mt); for (let y = 0; y < H; y += 1.1) { kb.beam(q(e * X, y, -.4), q(e * (X + .7), y + 1.1, -.4), .06, dk, mt); kb.beam(q(e * X, y, .4), q(e * (X + .7), y + 1.1, .4), .06, dk, mt); kb.beam(q(e * X, y, -.4), q(e * X, y + 1.1, .4), .06, dk, mt); } kb.beam(q(e * (X - .15), .2, -.42), q(e * (X - .15), H, -.42), .10, kind ? [.1, .75, 1] : [1, .16, .08], [.3, 0, 5, 0]); }
    for (const o of [-.4, .4]) for (const y of [H, H + 1.5]) kb.beam(q(-X, y, o), q(X, y, o), .13, dk, mt); for (let d = -X; d < X; d += 1.5) { kb.beam(q(d, H, -.4), q(d + .75, H + 1.5, -.4), .06, dk, mt); kb.beam(q(d + .75, H + 1.5, -.4), q(d + 1.5, H, -.4), .06, dk, mt); }
    const r = kind == 2 ? 1 + (i % 7) : 0; kb.quad(q(X - 1, H + .12, -.55), q(-X + 1, H + .12, -.55), q(-X + 1, H + 1.42, -.55), q(X - 1, H + 1.42, -.55), [1, 1, 1], kind ? [.4, 0, .8, 1] : [.4, 0, .5, 4], kind ? [1, 1 - (r + 1) / 8 + .004, 0, 1 - r / 8 - .004] : [0, 0, 26, 2]); if (!kind) kb.quad(q(5.5, H - 1.05, -.5), q(-5.5, H - 1.05, -.5), q(-5.5, H - .05, -.5), q(5.5, H - .05, -.5), [1, 1, 1], [.4, 0, .9, 1], [0.62, .879, 0, .996]);
    kb.quad(q(-X + 1, H + .115, -.55), q(X - 1, H + .115, -.55), q(X - 1, H + .115, .55), q(-X + 1, H + .115, .55), [.03, .032, .036], [.8, 0, 0, 0]); /* Boden zwischen den Tafeln, sonst lugt die Rückseite unten hervor */ { const u0 = kind ? 1 - (r + 1) / 8 + .004 : 0, u1 = kind ? 1 - r / 8 - .004 : 2; kb.quad(q(-X + 1, H + .12, .55), q(X - 1, H + .12, .55), q(X - 1, H + 1.42, .55), q(-X + 1, H + 1.42, .55), [1, 1, 1], kind ? [.4, 0, .8, 1] : [.4, 0, .5, 4], [kind ? 1 : 26, u0, 0, u1]); if (!kind) kb.quad(q(-5.5, H - 1.05, -.42), q(5.5, H - 1.05, -.42), q(5.5, H - .05, -.42), q(-5.5, H - .05, -.42), [1, 1, 1], [.4, 0, .9, 1], [.62, .879, 0, .996]); }
    const m = new T3.Mesh(kb.geo(), W.kitMat()); m.castShadow = true; G.add(m); };
  gate(t.start, 0); if (!cl) gate(t.fin, 0); for (let s = t.start + 620; s < (cl ? t.L + t.start - 300 : t.fin - 300); s += 740) { let q = s; while (Math.abs(t.k(q)) > .004 && q < s + 200) q += 8; gate(q % t.L, 2); }
  // Rampen und Sammelsachen nur auf geraden Stücken, für alle Rennen gleich
  t.ramps = []; t.items = []; const R = (a => () => (a = a * 16807 % 2147483647) / 2147483647)(t.id.length * 7919 + 13); let nxt = t.start + 420; for (let s = t.start + 150; s < (cl ? t.L + t.start - 120 : t.fin - 80); s += 8) { const kk = t.kmax(s, 90); if (s > nxt && kk < .0035) { t.ramps.push({ s: s % t.L, d: (R() - .5) * (hw * .9), w: 2.2, l: 14, h: 1.45 }); nxt = s + 950 + R() * 500; s += 110; continue; } if (R() < .085 && s < nxt - 40) { const gold = R() < .5, d0 = (R() - .5) * (hw * 1.3), c = gold ? 4 : 1; for (let q = 0; q < c; q++) t.items.push({ s: (s + q * 9) % t.L, d: d0, k: gold ? 1 : 0, off: 0 }); s += 60; } }
  { const kb = Kit(); for (const r of t.ramps) { const q = (ds, d, y) => t.at(r.s + ds, r.d + d, y); const N = 8; for (let i = 0; i < N; i++) { const f = i / N, g = (i + 1) / N, h0 = r.h * f * f * .5 + r.h * f * .5, h1 = r.h * g * g * .5 + r.h * g * .5, a = q(f * r.l, -r.w, h0 + .02), b = q(f * r.l, r.w, h0 + .02), c = q(g * r.l, r.w, h1 + .02), d = q(g * r.l, -r.w, h1 + .02); kb.quad(a, b, c, d, [1, 1, 1], [.45, .2, .25, 5], [0, f * 5, 2.5, g * 5]); for (const e of [-1, 1]) { const w0 = r.w * e, w1 = w0 + 1.7 * e; kb.quad(q(f * r.l, w1, .02), q(g * r.l, w1, .02), q(g * r.l, w0, h1 + .02), q(f * r.l, w0, h0 + .02), [.34, .35, .37], [.5, .3, 0, 0]); kb.beam(q(f * r.l, w0, h0 + .05), q(g * r.l, w0, h1 + .05), .08, [1, .45, .05], [.4, 0, 3.5, 0]); } } } if (kb.n()) { const m = new T3.Mesh(kb.geo(), W.kitMat()); m.castShadow = true; G.add(m); } t.rampY = (s, d) => { for (const r of t.ramps) { let q = s - r.s; if (cl) q -= Math.round(q / t.L) * t.L; if (q >= 0 && q <= r.l && Math.abs(d - r.d) < r.w + 1.7) { const f = q / r.l, e = Math.min(1, (r.w + 1.7 - Math.abs(d - r.d)) / 1.7); return r.h * (f * f + f) * .5 * e; } } return 0; }; }
  W.gal?.(t, G);
  // Flaschen und Münzen
  t.tick = W.sammeln(t, G);
  for (const k of ['rand', 'leben', 'meer']) { const f = W[k]?.(t, G), tk = t.tick; if (f) t.tick = (T, cs) => { tk(T, cs); f(T, cs); }; }
  if (W.crowd) { W.crowd(t, G); const tk = t.tick; t.tick = (T, cs) => { tk(T, cs); t.crowd.tick(cs); }; } W.strasse?.(t, G); W.fassade?.(t, G); /* nach den Zuschauern, damit Stände nicht im Publikum stehen */ W.boden(t);
  t.grp = G; t.free = () => { G.traverse(o => { o.geometry?.dispose(); o.dispose?.(); }); rm.dispose(); sg?.dispose(); t.kzT?.dispose(); t.bmT?.dispose(); t.freiStr?.(); t.freiFas?.(); }; return t; };
}
