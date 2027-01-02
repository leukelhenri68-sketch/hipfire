// Cockpitsicht: Armaturenbrett, Lenkrad mit Händen, Digitalanzeige. Hängt an der Karosserie, Ursprung an der Haubenkante vor der Scheibe; das eigene Blech dahinter blendet der Lackshader aus.
// Nummern: 0 Alcantara, 1 Karbon, 2 Wagenfarbe, 3 Metall, 4 Lichtband, 5 Anzeige, 6 Handschuh, 7 Overall, 8 Schaltlampen, 9 Lenkradleder, 10 Düse, 11 Tasten, 12 Klavierlack
{
const T3 = THREE, { V, clamp, mix, sm } = W;
const ACC = () => ({ p: [], n: [], a: [], id: [], i: [] });
const geo = A => { const g = new T3.BufferGeometry(), x = new Float32Array(A.a.length * 2); A.a.forEach((v, i) => { x[i * 2] = v; x[i * 2 + 1] = A.id[i]; }); g.setAttribute('position', new T3.Float32BufferAttribute(A.p, 3)); g.setAttribute('normal', new T3.Float32BufferAttribute(A.n, 3)); g.setAttribute('ai', new T3.BufferAttribute(x, 2)); g.setIndex(A.i); return g; };
const F = (...a) => W.flaeche(...a), X = V(0, 0, 0), Y = V(0, 0, 0), T = V(0, 0, 0);
const rohr = (A, P, r, id, n = 10, zu = 0, ao = 1) => { const m = P.length - 1, R = typeof r == 'function' ? r : () => r; F(A, (u, v) => { const k = Math.round(v * m), p = P[k]; T.copy(P[zu ? (k + 1) % m : Math.min(m, k + 1)]).sub(P[zu ? (k - 1 + m) % m : Math.max(0, k - 1)]).normalize(); X.set(0, 0, 1); if (Math.abs(T.z) > .9) X.set(0, 1, 0); Y.crossVectors(T, X).normalize(); X.crossVectors(Y, T); const a = u * 6.28319; return p.clone().addScaledVector(X, Math.cos(a) * R(v, 0)).addScaledVector(Y, Math.sin(a) * R(v, 1)); }, n, m, id, ao, 1); };
const ei = (A, c, r, id, n = 14, m = 10, f) => F(A, (u, v) => { const a = u * 6.28319, b = (v - .5) * 3.14159, q = V(Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)); f?.(q); return V(c[0] + q.x * r[0], c[1] + q.y * r[1], c[2] + q.z * r[2]); }, n, m, id, 1, 1);
const kurve = (P, n) => new T3.CatmullRomCurve3(P).getPoints(n);
const prof = (P, v) => { const q = v * (P.length - 1), k = Math.min(P.length - 2, q | 0), f = q - k; return [mix(P[k][0], P[k + 1][0], f), mix(P[k][1], P[k + 1][1], f), mix(P[k][2] ?? 1, P[k + 1][2] ?? 1, f)]; };
// Scheibe: Säulen von der Haubenkante zum Dachrahmen
const S0 = V(.70, -.03, -.02), S1 = V(.52, .355, -.46), RAD = .152, WM = V(0, -.196, -.318), WN = -.34;

const kabine = offen => { const A = ACC();
  // Armaturenbrett: Querschnitt von der Scheibe bis unter die Kante, in der Mitte ein Buckel über der Anzeige
  const D = [[.16, -.085, .25], [.06, -.060, .6], [-.04, -.040, 1], [-.13, -.030, 1], [-.185, -.034, 1], [-.222, -.050, 1], [-.236, -.078, .9], [-.225, -.120, .75], [-.20, -.200, .5], [-.16, -.330, .3], [-.10, -.48, .2]], hu = x => Math.exp(-((x / .175) ** 4));
  const dash = (x, v) => { const [z, y] = prof(D, v), a = Math.abs(x) / .74, b = hu(x), kn = sm(.15, .42, v) * (1 - sm(.62, .8, v)); return V(x, y + .012 * a * a + b * kn * .046, z - .15 * Math.pow(a, 2.4) - b * .012 * kn + (1 - a) * 0); };
  F(A, (u, v) => dash(mix(-.74, .74, u), v), 72, 40, 0, (u, v) => prof(D, v)[2], 1);
  // Karbonblende mit Zierlinie in Wagenfarbe und Lichtband unter der Kante
  for (const e of [-1, 1]) { const at = (u, y0, dz) => { const x = e * mix(.20, .735, u), a = Math.abs(x) / .74; return V(x, y0 + .012 * a * a, -.246 - .15 * Math.pow(a, 2.4) - dz); };
    F(A, (u, v) => at(u, mix(-.096, -.178, v), .006 + .006 * Math.sin(v * 3.14)), 30, 6, 1, 1, e > 0); F(A, (u, v) => at(u, mix(-.0905, -.0955, v), .008), 30, 1, 4, 1, e > 0); F(A, (u, v) => at(u, mix(-.179, -.187, v), .010), 30, 1, 2, 1, e > 0);
    // Runde Lüftungsdüsen
    for (const x0 of [.315, .575]) { const a = x0 / .74, c = V(e * x0, -.137 + .012 * a * a, -.258 - .15 * Math.pow(a, 2.4)); F(A, (u, v) => { const w = u * 6.28319, [r, d] = prof([[.043, .004], [.041, -.012], [.036, -.014], [.033, -.008], [.031, .008]], v); return V(c.x + Math.cos(w) * r, c.y + Math.sin(w) * r, c.z + d); }, 30, 8, 3, 1, 0); F(A, (u, v) => { const w = u * 6.28319; return V(c.x + Math.cos(w) * .032 * v, c.y + Math.sin(w) * .032 * v, c.z + .004 + .006 * v); }, 24, 2, 10, 1, 1); for (const q of [-1, 0, 1]) F(A, (u, v) => V(c.x + mix(-.029, .029, u) * Math.sqrt(1 - (q * .42) ** 2), c.y + q * .0135 + (v - .5) * .005, c.z - .003 - v * .003), 2, 1, 12, 1); } }
  // Anzeige: Gehäuse und Glas, leicht zum Fahrer geneigt
  const gl = (x, y, d = 0) => V(x, -.0500 + y * .965, -.243 - d - y * .20); F(A, (u, v) => { const w = u * 6.28319, n = 9, c = Math.cos(w), s = Math.sin(w), k = Math.pow(Math.pow(Math.abs(c), n) + Math.pow(Math.abs(s), n), -1 / n), [r, d] = prof([[1.10, -.03], [1.10, .008], [1.07, .012], [1.0, .010], [.99, .004]], v); return gl(c * k * (.150 + (r - 1) * .09), s * k * (.0505 + (r - 1) * .09), d); }, 48, 8, 12, 1, 1);
  F(A, (u, v) => gl(mix(.150, -.150, u), mix(-.0505, .0505, v), .004), 1, 1, 5, 1, 0);
  // Scheibenrahmen: Säulen und Dachkante (beim Roadster nur ein schmaler Rahmen)
  const dick = offen ? .6 : 1; for (const e of [-1, 1]) { const P = kurve([V(e * .735, -.16, .05), V(e * S0.x, S0.y, S0.z), V(e * .625, .145, -.215), V(e * S1.x, S1.y - .012, S1.z), V(e * .46, S1.y + .05, S1.z - .22)], 18); rohr(A, P, (v, q) => (q ? .030 : .022) * dick * mix(1.25, 1, v), offen ? 1 : 0, 12);
    // Türbrüstung mit Karbonleiste, seitliche Scheibe offen
    F(A, (u, v) => { const [x, y] = prof([[.755, -.022], [.735, -.012], [.700, -.016], [.680, -.040], [.672, -.11], [.690, -.20], [.68, -.50]], v); return V(e * x, y + u * .018, mix(-.02, -1.30, u)); }, 10, 12, 0, 1, e < 0); F(A, (u, v) => V(e * (.671 + .004 * Math.sin(v * 3.14)), mix(-.080, -.125, v) + u * .018, mix(-.28, -1.2, u)), 8, 3, 1, 1, e < 0);
    if (!offen) rohr(A, kurve([V(e * .50, .345, -.55), V(e * .535, .325, -.9), V(e * .60, .24, -1.3)], 8), .030, 0, 8); }
  rohr(A, kurve([-1, -.5, 0, .5, 1].map(q => V(q * S1.x, S1.y + .020 * (1 - q * q), S1.z + .030 * (1 - q * q))), 16), (v, q) => (q ? .020 : .030) * (offen ? .6 : 1), offen ? 1 : 0, 10);
  if (!offen) F(A, (u, v) => { const x = mix(-.53, .53, u), q = x / .53; return V(x, S1.y + .020 * (1 - q * q) + .012 * v, S1.z + .030 * (1 - q * q) - v * .9); }, 12, 4, 0, .55, 0);
  // Mittelkonsole mit Startknopf unter dem Brett
  for (const e of [-1, 1]) F(A, (u, v) => V(e * mix(.20, .30, v), mix(-.30, -.52, v) - u * .05, mix(-.17, -.75, u)), 6, 4, 1, .5, e < 0);
  return geo(A); };
// Lenkrad in eigener Ebene, Ursprung = Nabe, +z weg vom Fahrer
const rad = () => { const A = ACC(), kr = w => { const s = Math.sin(w), c = Math.cos(w), un = sm(-.62, -.80, s); return [RAD * c * (1 + .02 * s), mix(RAD * s, -RAD * .80, un)]; }, P = []; for (let i = 0; i <= 64; i++) { const [x, y] = kr(i / 64 * 6.28319); P.push(V(x, y, 0)); } rohr(A, P, (v, q) => { const s = Math.sin(v * 6.28319), c = Math.abs(Math.cos(v * 6.28319)); return (q ? .0150 : .0175) * (1 + .16 * sm(.80, 1, c)); }, 9, 12, 1);
  // Farbmarke oben auf zwölf Uhr
  rohr(A, Array.from({ length: 7 }, (_, i) => { const [x, y] = kr(1.5708 + mix(-.075, .075, i / 6)); return V(x, y, 0); }), (v, q) => q ? .0157 : .0182, 2, 12);
  // Speichen und Prallplatte
  for (const e of [-1, 1]) { F(A, (u, v) => { const t = mix(.040, RAD - .004, u), b = mix(.030, .020, u) + .010 * sm(.7, 1, u); return V(e * t, mix(-b, b, v) + .006 - .010 * (1 - u), -.006 + .018 * (1 - u) * 0 - .010 * Math.sin(v * 3.14) + .012 * (1 - u)); }, 10, 6, 1, 1, e > 0); F(A, (u, v) => V(e * mix(.060, .134, u), mix(-.006, .006, v) + .030 - .004 * u, -.0165 + .012 * (1 - u) * .4), 4, 1, 2, 1, e > 0); for (const [x, y] of [[.082, .012], [.108, .014], [.082, -.010], [.108, -.008]]) ei(A, [e * x, y, -.018 + .012 * (1 - (x - .04) / .114)], [.0078, .0078, .005], 11, 12, 6); }
  F(A, (u, v) => { const t = mix(-.040, -RAD * .80, u), b = mix(.022, .036, u); return V(mix(-b, b, v), t, .002 - .008 * Math.sin(v * 3.14)); }, 6, 5, 1, 1, 1);
  F(A, (u, v) => { const w = u * 6.28319, n = 3.2, c = Math.cos(w), s = Math.sin(w), k = Math.pow(Math.pow(Math.abs(c), n) + Math.pow(Math.abs(s), n), -1 / n), [r, d] = prof([[.060, .020], [.060, -.004], [.054, -.013], [.036, -.018], [0.0001, -.019]], v); return V(c * k * r, s * k * r * .82, d); }, 36, 12, 0, 1, 1); F(A, (u, v) => { const w = u * 6.28319, r = mix(.0125, .0165, v); return V(Math.cos(w) * r, Math.sin(w) * r, -.0205); }, 24, 1, 2, 1, 0);
  // Schaltlampen im oberen Kranz
  for (let i = 0; i < 11; i++) { const w = 1.5708 + (i - 5) * -.082, x = Math.cos(w) * (RAD - .024), y = Math.sin(w) * (RAD - .024); ei(A, [x, y, -.004], [.0042, .0042, .004], 8, 8, 5); } F(A, (u, v) => { const w = 1.5708 + mix(-.50, .50, u), r = RAD - mix(.033, .012, v); return V(Math.cos(w) * r, Math.sin(w) * r, .0 - .002 * Math.sin(v * 3.14)); }, 20, 3, 12, 1, 0);
  // Schaltwippen
  for (const e of [-1, 1]) F(A, (u, v) => V(e * mix(.075, .128, u), mix(-.016, .040, v) + .016 * u, .030 - .008 * u), 3, 3, 3, 1, e > 0);
  // Hände: Handrücken außen, vier Finger hinter dem Kranz, Daumen auf der Speiche
  for (const e of [-1, 1]) { const R0 = RAD * 1.0; ei(A, [e * (R0 + .020), .004, -.016], [.027, .047, .027], 6, 18, 12, q => { q.y *= 1 - .10 * e * q.x; }); for (let k = 0; k < 4; k++) { const y = .034 - k * .0225, P = kurve([V(e * (R0 + .030), y + .002, -.014), V(e * (R0 + .034), y, .014), V(e * (R0 + .012), y - .001, .030), V(e * (R0 - .014), y - .003, .022), V(e * (R0 - .022), y - .004, .004)], 12); rohr(A, P, v => mix(.0125, .0098, v) * (v > .99 ? .5 : 1), 6, 8); ei(A, [e * (R0 + .033), y + .001, -.004], [.0135, .0115, .0145], 2, 10, 6); }
    rohr(A, kurve([V(e * (R0 + .014), .030, -.030), V(e * (R0 + .000), .048, -.032), V(e * (R0 - .018), .056, -.022), V(e * (R0 - .034), .050, -.014)], 10), v => mix(.0150, .0095, v) * (v > .99 ? .55 : 1), 6, 9);
    rohr(A, kurve([V(e * (R0 + .022), -.030, -.020), V(e * (R0 + .028), -.055, -.036), V(e * (R0 + .034), -.075, -.052)], 6), v => mix(.027, .032, v), 6, 12); }
  return geo(A); };
const arm = () => { const A = ACC(); rohr(A, Array.from({ length: 9 }, (_, i) => V(0, 0, i / 8)), (v, q) => mix(.035, .058, v) * (1 + .05 * Math.sin(v * 23) * (1 - v)) * (q ? 1 : .92), 7, 14); return geo(A); };

const VS = 'attribute vec2 ai;varying vec3 o,w,n;varying float ao;flat varying int id;void main(){o=position;ao=ai.x;id=int(ai.y+.5);vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;n=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*p;}';
const FS = () => W.glsl + W.shG + `uniform samplerCube cube;uniform float cubeOn,rpm,offen,tnl;uniform vec3 c1,nL;uniform vec4 lm;uniform mat4 cab;uniform sampler2D dsp;varying vec3 o,w,n;varying float ao;flat varying int id;
 float h3(vec3 p){return fract(sin(dot(p,vec3(41.3,289.1,97.7)))*43758.5);}
 // Sonnenfleck: trifft der Strahl die Front- oder Seitenscheibe, oder Dach, Säule, Brett?
 float fleck(vec3 q,vec3 s){if(s.y<.02)return 0.;vec3 a=vec3(0.,-.03,-.02),m=normalize(vec3(0.,.44,.365));float k=dot(s,m),t=dot(a-q,m)/(abs(k)<1e-3?1e-3:k);float L=0.;if(t>-.02){vec3 h=q+s*max(t,0.);float f=(h.y+.03)/.385,b=mix(.70,.52,f)-.035;L=smoothstep(-.02,.02,h.y+.02)*smoothstep(.355,.320,h.y)*smoothstep(b+.012,b-.012,abs(h.x));}
  float ts=((s.x>0.?.68:-.68)-q.x)/(abs(s.x)<1e-3?1e-3:s.x);if(ts>0.){vec3 h=q+s*ts;L=max(L,smoothstep(-.01,.02,h.y)*smoothstep(.27,.24,h.y)*smoothstep(-.20,-.26,h.z)*smoothstep(-1.1,-1.05,h.z));}return max(L,offen*smoothstep(-.47,-.52,(q+s*((.335-q.y)/s.y)).z));}
 void main(){vec3 v=normalize(w-cameraPosition),N=normalize(n);if(dot(N,v)>.15)N=-N;vec3 q=(cab*vec4(w,1.)).xyz,s=mat3(cab)*sun,Nl=mat3(cab)*N;
  vec3 al=vec3(.020,.020,.022),em=vec3(0.),F0=vec3(.04);float ro=.85,co=0.,me=0.;
  if(id==0){float g=h3(floor(o*900.));al=vec3(.021,.0212,.0235)*(.75+.5*g);ro=.95;float st=smoothstep(.0016,.0004,abs(abs(q.x)-.205))*step(-.20,q.z)*step(.3,Nl.y)*step(.35,fract(q.z*90.));al=mix(al,c1*.8+.02,st);}
  else if(id==1){vec2 k=floor(vec2(o.x+o.z,o.y+o.z)*190.);al=vec3(mix(.008,.030,mod(k.x+k.y,2.)));co=.9;ro=.4;}
  else if(id==2){al=c1;co=1.;ro=.35;}
  else if(id==3){al=vec3(.5);F0=vec3(.58,.59,.62);me=1.;ro=.28;}
  else if(id==4){al=vec3(.02);em=mix(c1/max(max(c1.r,max(c1.g,c1.b)),.05),vec3(.75,.9,1.),.06)*mix(.85,.95,max(ni,tnl));}
  else if(id==5){vec2 u=vec2(.5-o.x/.300,(o.y+.0500)/(.101*.965)+.5);vec3 d=texture2D(dsp,clamp(u,.002,.998)).rgb;em=d*d*mix(2.3,1.25,max(ni,tnl));al=vec3(.004);co=.7;}
  else if(id==6){float g=h3(floor(o*700.));al=vec3(.016)*(.8+.4*g);ro=.8;}
  else if(id==7){float z=fract(o.z*3.),b=step(.62,z)*step(z,.72);al=mix(vec3(.050,.052,.060),c1*.85,step(.5,sin(atan(o.y,o.x)*1.))*.0+b);al*=.85+.15*sin(o.z*160.+sin(atan(o.y,o.x)*3.)*2.);ro=.95;}
  else if(id==8){float i=floor((-o.x/.134+.5)*11.+.0),f=(i+.5)/11.,on=step(f*.52+.46,rpm);vec3 c=f<.45?vec3(.05,1.,.15):f<.8?vec3(1.,.25,.02):vec3(.1,.25,1.);if(rpm>.985)c=vec3(1.,.02,.02);em=c*mix(.03,4.5,on);al=vec3(.02);co=.6;}
  else if(id==9){float a=abs(o.x)/.158,g=h3(floor(o*800.));al=vec3(.019)*(.8+.4*g);ro=mix(.7,.95,smoothstep(.75,.9,a));float w0=atan(o.y,o.x),st=smoothstep(.0017,.0005,abs(length(o.xy)-.1435))*step(.4,fract(w0*52.));al=mix(al,c1*.7+.03,st*step(-.1,-o.z+.02));}
  else if(id==10){al=vec3(.004);}
  else if(id==11){vec3 c=o.y>.0?(o.x>0.?vec3(.9,.05,.04):vec3(.1,.75,.25)):(o.x>0.?vec3(1.,.72,.05):vec3(.1,.35,1.));al=c*.5;em=c*.10*(1.+2.*ni);co=.5;ro=.4;}
  else{al=vec3(.006);co=1.;ro=.3;}
  float S=lit(w)*shd(w+sun*1.9,vec3(0.))*fleck(q,s)*(1.-tnl),nl=max(dot(N,sun),0.),nv=max(dot(-v,N),.001);
  // Innenraum bekommt Himmel nur durch die Scheiben: oben hell, unten dunkel
  float off=mix(.16,.62,smoothstep(-.30,.02,q.y))*mix(.55,1.,clamp(Nl.y*.5+.5+Nl.z*.25,0.,1.))*ao;off=mix(off,min(1.,off*1.7),offen);
  vec3 ir=irrAt(N)*1.15*off*mix(1.,.35,tnl);ir+=sunC*.05*ao*(1.-tnl)*step(.02,sun.y);ir+=vec3(.22,.30,.42)*.10*exp(-dot((q-vec3(0.,-.07,-.27))*vec3(3.,6.,6.),(q-vec3(0.,-.07,-.27))*vec3(3.,6.,6.)))*(1.+7.*ni);ir+=c1/max(max(c1.r,max(c1.g,c1.b)),.05)*.16*ni*exp(-abs(q.y+.095)*9.);
  float pl=0.;if(lm.w>.01)for(int k=-1;k<2;k++){float d=lm.z+float(k)*34.-q.z-2.;pl+=exp(-d*d/26.);}ir+=vec3(1.,.72,.42)*pl*1.1*off*(.3+.7*max(Nl.y,0.))+nL*.20*off*lm.w+tnl*vec3(1.,.66,.34)*.5*off;
  vec3 R=reflect(v,N),h=normalize(sun-v);float nh=max(dot(N,h),0.),a=ro*ro,a2=a*a,dd=nh*nh*(a2-1.)+1.,G=min(a2/(3.1416*dd*dd)*.25,12.);vec3 F=F0+(1.-F0)*pow(1.-nv,5.)*(1.-ro);
  vec3 e=cubeOn>.5?min(textureLod(cube,R,1.+ro*5.).rgb,vec3(4.)):skyAt(vec3(R.x,abs(R.y)+.01,R.z));float du=mix(.15,.9,smoothstep(-.1,.5,R.y+.35*(mat3(cab)*R).z))*off*mix(1.,.3,tnl);
  vec3 c=al*(1.-me)*(sunC*nl*S+ir)+sunC*nl*S*F*G*.7+e*F*du;if(co>0.){float f=(.045+.5*pow(1.-nv,4.5))*co;vec3 e2=cubeOn>.5?min(textureLod(cube,R,id==5?2.5:1.).rgb,vec3(4.)):e;c=c*(1.-f)+e2*f*du*(id==5?.5:1.)+sunC*S*nl*pow(nh,900.)*4.*co;}
  gl_FragColor=vec4(c+em,1.);}`;

let GK = null; const M = () => GK ??= { k: [], r: rad(), a: arm() };
W.cockpit = c => { const m = M(), of = c.spec.offen ? 1 : 0, hk = c.S.hk || [.86, 1.3], kg = m.k[of] ??= kabine(of);
  const cv = document.createElement('canvas'); cv.width = 768; cv.height = 256; const g = cv.getContext('2d'), tx = new T3.CanvasTexture(cv); tx.encoding = T3.LinearEncoding; tx.minFilter = T3.LinearFilter; tx.generateMipmaps = false;
  const U = { cube: W.cube, cubeOn: W.cubeOn, c1: c.U.c1, lm: c.U.lm, nL: W.nC, rpm: { value: 0 }, offen: { value: of }, tnl: { value: 0 }, cab: { value: new T3.Matrix4() }, dsp: { value: tx } }, mt = new T3.ShaderMaterial({ side: T3.DoubleSide, uniforms: W.uni({ ...W.shU, ...U }), vertexShader: VS, fragmentShader: FS() });
  const G = new T3.Group(), kb = new T3.Mesh(kg, mt), rd = new T3.Group(), rk = new T3.Mesh(m.r, mt), ar = [0, 1].map(() => new T3.Mesh(m.a, mt)); G.position.set(0, hk[0] - .012, hk[1] - .06); rd.position.copy(WM); rd.rotation.x = WN; rd.add(rk); G.add(kb, rd, ...ar); G.visible = false; G.traverse(o => { o.frustumCulled = false; }); c.body.add(G);
  const aug = V(0, .180, -.80), h = V(0, 0, 0), el = V(0, 0, 0), q = new T3.Quaternion(), zv = V(0, 0, 1); let lw = 0, t0 = 0, gx = 0, gz = 0, ld = '';
  const bild = (r, z) => { const k = Math.round(r.v * 3.6 * 1.02), rp = Math.round(clamp(r.rpm, 0, 1) * 44), s = [k, rp, r.gear, Math.round(r.nit / 2), r.pos, r.lv, z.ix, z.ra.join()].join('|'); if (s == ld) return; ld = s; g.fillStyle = '#05070b'; g.fillRect(0, 0, 768, 256); // Drehzahlband
    for (let i = 0; i < 44; i++) { const x = 26 + i * 16.4; g.fillStyle = i < rp ? i > 36 ? '#ff2a1c' : i > 29 ? '#ffc21c' : '#e9f1ff' : '#1a212c'; g.beginPath(); g.moveTo(x + 7, 16); g.lineTo(x + 19, 16); g.lineTo(x + 12, 16 + 30 + (i > 29 ? 6 : 0)); g.lineTo(x, 16 + 30 + (i > 29 ? 6 : 0)); g.fill(); }
    g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = r.rpm > .93 ? '#ff3a26' : '#fff'; g.font = 'italic 800 190px "Saira Condensed",sans-serif'; g.fillText(r.el ? 'E' : r.gear, 384, 216); g.fillStyle = '#fff'; g.font = '700 104px "Saira Condensed",sans-serif'; g.textAlign = 'right'; g.fillText(k, 268, 158); g.font = '500 30px "Saira Condensed",sans-serif'; g.fillStyle = '#8ea0b8'; g.fillText('KM/H', 268, 194);
    g.textAlign = 'left'; g.font = '700 64px "Saira Condensed",sans-serif'; g.fillStyle = '#ffd94a'; if (r.pos) g.fillText('P' + r.pos, 494, 130); g.font = '500 30px "Saira Condensed",sans-serif'; g.fillStyle = '#8ea0b8'; g.fillText(z.ix, 494, 170);
    // Radar: wer ist direkt hinter oder neben dir?
    g.strokeStyle = '#2b3646'; g.lineWidth = 3; g.strokeRect(646, 66, 92, 122); g.fillStyle = '#fff'; g.fillRect(686, 84, 12, 22); for (let i = 0; i < z.ra.length; i += 2) { g.fillStyle = z.ra[i + 1] < 12 ? '#ff3a26' : '#ffc21c'; g.fillRect(686 - z.ra[i] * 5.2, 84 + z.ra[i + 1] * 3.1, 12, 20); }
    g.fillStyle = '#1a212c'; g.fillRect(28, 214, 240, 18); g.fillRect(494, 214, 244, 18); g.fillStyle = r.lv ? '#ff8a1c' : '#35b6ff'; g.fillRect(28, 214, 2.4 * r.nit, 18); g.fillStyle = '#35e08a'; g.fillRect(494, 214, 244 * clamp(z.an, 0, 1), 18); tx.needsUpdate = true; };
  return { g: G, aug, U, an(on) { G.visible = on; c.U.ck.value = on ? G.position.z - .035 : 0; },
    // dt echt, r = eigener Wagen, z = { ix Anzeigetext, an Streckenanteil, ra Radarpunkte }
    step(dt, r, z, tunnel) { U.rpm.value = r.rpm; U.tnl.value = tunnel; lw = clamp(r.stv * .95 - r.slip * .55, -1.35, 1.35); rk.rotation.z += (lw - rk.rotation.z) * (1 - Math.exp(-11 * dt)); rk.position.set((Math.random() - .5) * .0006 * r.v / 50, (Math.random() - .5) * .0008 * r.v / 50, 0);
      G.updateWorldMatrix(true, false); U.cab.value.copy(G.matrixWorld).invert(); for (const i of [0, 1]) { const e = i ? 1 : -1; h.set(e * (RAD + .034), -.078, -.055).applyAxisAngle(zv, rk.rotation.z); h.applyEuler(rd.rotation).add(rd.position); el.set(e * .33, -.47, -.80); el.sub(h); const l = el.length(); ar[i].position.copy(h); ar[i].quaternion.copy(q.setFromUnitVectors(zv, el.normalize())); ar[i].scale.set(1, 1, l); }
      t0 -= dt; if (t0 <= 0) { t0 = .07; bild(r, z); }
      // Kopf: lehnt sich in die Kurve, nickt beim Bremsen und Nitro
      gx += (clamp(r.stv * .020 + r.slip * .05, -.05, .05) - gx) * (1 - Math.exp(-5 * dt)); gz += ((r.brk ? .045 : 0) - (r.lv ? .035 : 0) - gz) * (1 - Math.exp(-5 * dt)); aug.set(-gx, .180, -.80 + gz); return aug; },
    free() { tx.dispose(); mt.dispose(); } }; };
}
