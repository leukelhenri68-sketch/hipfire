const tn = W.tone = { value: new T3.Vector4(.42, 1.35, 1, 1.05) }, TN = { land: [.22, .9, 1.24, 1.05], city: [.06, .4, 1.38, 1.06] }; // je Karte: Schatten anheben (Anteil, höchstens Blenden), Kontrast um Mittelgrau, Farbkraft
const fin = pass(OK + `uniform vec4 tn;uniform sampler2D a,g,b,wd,gf,av;uniform float k,ex,bl,t,bw,lo,r,fs;uniform vec2 px,s;uniform vec4 hz[3];uniform vec3 hr;uniform vec4 cu;uniform vec3 wb;vec3 film(vec3 c){float m=max(c.r,max(c.g,c.b))+1e-6;vec3 r=c/m;m=min(m,cu.y);float a=pow(m,cu.x);m=a/(pow(a,.977)*cu.z+cu.w);r=pow(r,vec3(cu.x*.80));r=mix(r,vec3(1.),pow(m,5.5));return clamp(pow(max(r,1e-6),vec3(1.25))*m,0.,1.);}
float h1(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float n1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
void main(){vec2 v=u-.5,q0=u;float rr=dot(v,v);vec3 c;
 for(int i=0;i<3;i++)if(hr[i]>0.){vec2 A=hz[i].xy,B=hz[i].zw-A,p=u-A;p.x*=r;B.x*=r;float R=hr[i],h=clamp(dot(p,B)/max(dot(B,B),1e-7),0.,1.),m=smoothstep(R*(.7+h),0.,length(p-B*h))*smoothstep(1.,.45,h);if(m>0.){vec2 n=p/R*2.2;q0+=(vec2(n1(n+vec2(t*9.,t*13.)),n1(n*1.3-vec2(t*11.,t*8.)))-.5)*m*R*vec2(.16/r,.16);}} // Hitzeflimmern hinter den Düsen
 if(bl>.01){vec2 d=v*bl*smoothstep(.06,.5,rr)*.055;c=vec3(0.);float j=h1(gl_FragCoord.xy);for(int i=0;i<8;i++)c+=min(ok(texture2D(a,q0-d*(float(i)+j)*.125).rgb),vec3(30.));c*=.125;}else c=ok(texture2D(a,q0).rgb);
 if(fs<.5){vec3 q=(min(ok(texture2D(a,u+vec2(px.x,0.)).rgb),vec3(4.))+min(ok(texture2D(a,u-vec2(px.x,0.)).rgb),vec3(4.))+min(ok(texture2D(a,u+vec2(0.,px.y)).rgb),vec3(4.))+min(ok(texture2D(a,u-vec2(0.,px.y)).rgb),vec3(4.)))*.25;c=max(c+clamp(min(c,vec3(4.))-q,-.25*q,.25*q+.02)*.55*(1.-bl),0.);}
 c+=texture2D(b,u).rgb*.4+texture2D(g,u).rgb*k;if(bw>0.)c+=texture2D(wd,u).rgb*bw;
 if(k>0.&&s.x>-.05&&s.x<1.05&&s.y>-.05&&s.y<1.05){vec3 e=min(texture2D(b,clamp(s,.01,.99)).rgb,vec3(8.));if(e.r>.5){vec2 x=vec2(r,1.),z=.5-s;for(int i=0;i<5;i++){float f=float(i),o=f<1.?.55:f<2.?.9:f<3.?1.35:f<4.?1.62:2.05,w=f<1.?.018:f<2.?.045:f<3.?.028:f<4.?.075:.12,l=length((u-(s+z*o))*x);c+=e*(f<1.?vec3(1.,.8,.5):f<2.?vec3(.5,.9,.7):f<3.?vec3(1.,.55,.4):f<4.?vec3(.4,.6,1.):vec3(.7,.6,1.))*(smoothstep(w,w*.86,l)*(.35+.65*smoothstep(w*.4,w,l)))*.0065;}}} // dezente Linsenreflexe
 float Y=max(dot(c,vec3(.2126,.7152,.0722))*ex,1e-5),L=log2(Y)-(${KEY}),E=clamp(-texture2D(av,vec2(.5)).r*.18-.12,-.45,.5);
 if(lo>.5){vec2 q=texture2D(gf,u).xy;float B=q.x*L+q.y;E+=B<0.?min(-B*tn.x,tn.y):-min(B*.05,.3);}else E+=L<0.?min(-L*tn.x*.48,tn.y*.6):0.; // Schatten anheben
 c=ok(c)*wb*ex*1.2*exp2(E)*(1.-rr*.32);c=film(c);
 float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,tn.w);c+=vec3(-.003,.0,.007)*(1.-smoothstep(0.,.3,l))+vec3(.010,.004,-.006)*smoothstep(.4,.95,l);c=clamp(c,0.,1.);
 c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));float gr=h1(gl_FragCoord.xy+fract(t*7.)*61.)-.5;gl_FragColor=vec4(c+gr*.016*(1.-l*.6),1.);}`, { a: t0, g: t1, b: t2, wd: tw_, bw: bw_, k: st, ex, bl: blu, px: pxs, t: tme, gf: gT, av: aT_, lo: loc, r: asp, s: sp, hz, hr, fs: fsu, tn, cu: { value: new T3.Vector4() }, wb: { value: V(1, 1, 1) } });
// Lottes-Kurve: a Kontrast, d Schulter, w hellster Wert, m Mittelgrau
W.curve = (a, w, mi = .18, mo = .18, d = .977) => { const p = Math.pow, k = p(w, a * d) - p(mi, a * d); fin.uniforms.cu.value.set(a, w, (p(w, a) * mo - p(mi, a)) / (k * mo) , (p(w, a * d) * p(mi, a) - p(w, a) * p(mi, a * d) * mo) / (k * mo)); }; W.fin = fin;
// ---- Kantenglättung (FXAA) auf dem fertigen Bild, sonst nachschärfen ----
const lda = { value: null }, shp = { value: .3 }, fxaa = pass(`uniform sampler2D a;uniform vec2 px;uniform float sh;const vec3 Y=vec3(.299,.587,.114);vec3 T(vec2 o){return texture2D(a,u+o*px).rgb;}
void main(){vec3 c=T(vec2(0.)),n=T(vec2(0,1)),s=T(vec2(0,-1)),e=T(vec2(1,0)),w=T(vec2(-1,0));float C=dot(c,Y),N=dot(n,Y),S=dot(s,Y),E=dot(e,Y),W=dot(w,Y),lo=min(C,min(min(N,S),min(E,W))),hi=max(C,max(max(N,S),max(E,W))),rg=hi-lo;
 if(rg>max(.05,hi*.125)){float a0=dot(T(vec2(-1,1)),Y),a1=dot(T(vec2(1,1)),Y),a2=dot(T(vec2(-1,-1)),Y),a3=dot(T(vec2(1,-1)),Y);vec2 d=vec2((a0+a1)-(a2+a3),(a0+a2)-(a1+a3));float q=1./(min(abs(d.x),abs(d.y))+max((a0+a1+a2+a3)*.03125,.0078));d=clamp(d*q,-6.,6.);
  vec3 A=.5*(T(d*-.1667)+T(d*.1667)),B=A*.5+.25*(T(d*-.5)+T(d*.5));float b=dot(B,Y);vec3 f=b<lo||b>hi?A:B;float sb=clamp(abs((N+S+E+W)*.25-C)/rg-.2,0.,.6);c=mix(f,(c*2.+n+s+e+w)/6.,sb*.5);}
 else{vec3 m=(n+s+e+w)*.25;float k=sh*(1.-smoothstep(.0,.12,rg)*.4);c=clamp(c+(c-m)*k,min(c,min(min(n,s),min(e,w)))-.02,max(c,max(max(n,s),max(e,w)))+.02);}
 gl_FragColor=vec4(c,1.);}`, { a: lda, px: pxs, sh: shp });
W.exposure = ex;
