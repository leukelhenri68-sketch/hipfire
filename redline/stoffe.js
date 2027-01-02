// ERZEUGT von t/patch.py aus world.js und city.js: Laubbaum-Stoff und Fassaden mit Zimmern hinter den Fenstern, für die offene Welt (wild.js)
{ const T3 = THREE;
W.irS = 'vec3 irS(vec3 n){vec3 i=irrAt(n);return mix(i,vec3(dot(i,vec3(.3,.6,.1)))*vec3(1.08,1.,.90),.40*(1.-ni))+sunC*vec3(.30,.27,.22)*.055*(1.-ni);}';
W.laubMat = (baum, tsT) => new T3.ShaderMaterial({ side: T3.DoubleSide, alphaToCoverage: true, uniforms: W.uni({ cT: { value: W.tex('n_t') }, nT: { value: W.tex('n_u') }, tsT: { value: tsT }, bn: W.bn }),
    vertexShader: `uniform vec3 bn;uniform sampler2D tsT;uniform vec3 sun;attribute vec4 ip;attribute vec2 ir;varying vec2 u;varying vec3 w,rt,fw;varying float hy,rn,sw;void main(){sw=textureLod(tsT,(ip.xz+sun.xz*ip.w*.9)/8400.+.5,0.).r;vec3 c=cameraPosition-ip.xyz;float D=length(c);vec2 h=normalize(c.xz);vec3 f=c/D;float v=mod(floor(atan(h.x,h.y)*1.2732395+.5+ir.x*8.),8.),s=ip.w*(1.-smoothstep(${baum ? '3500.,4500.' : '1700.,2300.'},D))${baum ? '*step(bn.z,distance(ip.xz,bn.xy))' : ''};rt=vec3(h.y,0.,-h.x);fw=vec3(h.x,0.,h.y);rn=ir.x;hy=position.y+.5;vec3 up=normalize(vec3(0,1,0)-f*f.y*.8);
     w=ip.xyz+rt*position.x*s*(ir.y<.5?-1.:1.)+up*${baum ? '(hy*1.04-.03)' : '(hy*(.62+.34*fract(ir.y*7.3))-.12)'}*s;u=vec2((v+.01+.98*(position.x+.5))/8.,1.-(${baum ? 'step(.35,ir.y)*2.' : '2.'}+step(.4,f.y)+1.-.998*hy)/4.);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
    fragmentShader: W.glsl + `uniform sampler2D cT,nT;varying vec2 u;varying vec3 w,rt,fw;varying float hy,rn,sw;void main(){vec2 d=fwidth(u)*vec2(2048.,1024.);float lod=max(0.,log2(max(d.x,d.y)));vec4 c=texture2D(cT,u,-.5);float a=c.a*(1.+.3*lod);a=clamp((a-.42)/max(fwidth(a),.1)+.5,0.,1.);if(a<.06)discard;vec3 m=texture2D(nT,u).xyz*2.-1.,n=normalize(rt*m.x+vec3(0,1,0)*(m.y+.35)+fw*m.z),v=w-cameraPosition;float D=length(v);v/=D;
     vec3 al=c.rgb*c.rgb*${baum ? 'mix(vec3(.36,.43,.42),vec3(.56,.55,.40),fract(rn*5.7)*fract(rn*3.3))' : 'mix(vec3(.20,.31,.38),vec3(.40,.46,.48),fract(rn*5.7)*fract(rn*3.3))'}*(.6+.5*fract(rn*13.1));if(sno>.01)al=mix(al*.85,vec3(.58,.62,.69),sno*smoothstep(.10,.70,m.y+(c.g-.35)*1.1+(hy-.5)*.35)*.80);float S=lit(w+vec3(0.,1.,0.))*(1.-.72*sw),k=max(0.,(dot(n,sun)+.25)/1.25)${baum ? '+pow(max(dot(v,sun),0.),5.)*.35' : ''},ed=mix(.3,1.,smoothstep(.1,.7,hy));gl_FragColor=vec4(air(al*(sunC*S*k*ed+irrAt(n)*1.25*ed+headL(w,n)*.7),v,D),a);}` });
W.hausMat = hm => { const { clamp, mix, V } = W, low = W.q == 0, SM = W.small, [cC, cN] = W.stack('c', SM || low ? 512 : 1024, 7);
  const adT = (() => { const c = document.createElement('canvas'); c.width = c.height = SM || low ? 1024 : 2048; const g = c.getContext('2d'); g.scale(c.width / 1024, c.width / 1024); g.textAlign = 'center'; g.textBaseline = 'middle'; const F = (s, w = 800) => `${w > 600 ? 800 : 500} ${s}px "Saira Condensed",Arial,sans-serif`;
    [['NOVA', 'the new light', '#1b2a6b', '#e0457b', 0], ['AURORA', 'Zero Sugar Cola', '#8a0f1c', '#ff5a36', 1], ['SKYLINE', 'Rooftop Bar', '#0c1a26', '#d9a441', 2], ['MAMMOTH', 'The Musical', '#2a0a3a', '#ff3f8e', 3], ['VOLT', 'drive electric', '#04363c', '#2fe0c0', 4], ['ORBIT', 'Mobile 5G', '#0a2f7a', '#39b6ff', 5], ['MODA', 'Fall / Winter', '#d8cfc4', '#a87f63', 6], ['ESPRESSO', 'fresh roasted', '#3a1c0c', '#e08a3a', 7]].forEach(([a, b, p, q, i]) => { const x = i % 4 * 256, y = (i >> 2) * 256; g.save(); g.beginPath(); g.rect(x, y, 256, 256); g.clip(); const G1 = g.createLinearGradient(x, y, x + 256, y + 256); G1.addColorStop(0, p); G1.addColorStop(.55, p); G1.addColorStop(1, q); g.fillStyle = G1; g.fillRect(x, y, 256, 256);
      const R1 = g.createRadialGradient(x + 170, y + 90, 4, x + 170, y + 90, 120); R1.addColorStop(0, q); R1.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = R1; g.fillRect(x, y, 256, 256); g.globalAlpha = .55; g.fillStyle = '#fff'; g.strokeStyle = '#fff'; g.lineWidth = 5; if (i % 3 == 0) { g.beginPath(); g.arc(x + 170, y + 88, 46, 0, 7); g.stroke(); g.beginPath(); g.arc(x + 170, y + 88, 26, 0, 7); g.fill(); } else if (i % 3 == 1) { g.beginPath(); for (let k = 0; k < 40; k++) g.lineTo(x + k * 7, y + 96 + Math.sin(k * .35) * 30); g.stroke(); } else for (let k = 0; k < 6; k++) g.fillRect(x + 40 + k * 32, y + 130 - k * 14, 20, 14 + k * 14);
      g.globalAlpha = 1; g.fillStyle = i == 6 ? '#2a211c' : '#fff'; g.font = F(a.length > 7 ? 50 : 66); g.fillText(a, x + 128, y + 180); g.font = F(25, 400); g.fillText(b, x + 128, y + 226); g.restore(); });
    W.schilder(g);
    const t = new T3.CanvasTexture(c); t.anisotropy = 4; return t; })();
  const CT = { cC: { value: cC }, cN: { value: cN }, hm: { value: hm }, adT: { value: adT }, auT: { value: W.auslagen(SM || low) } };
  const LIB = (low ? '#define LOWQ\n' : W.q > 1 ? '#define HIQ\n' : '') + W.irS + `uniform mediump sampler2DArray cC,cN;uniform sampler2D hm,adT,nA,nB,nC,auT;
   vec3 auslage(vec2 g,float bw,float i,vec3 d,float fl,vec2 dX,vec2 dY){float k=floor(i*.25),W=bw-1.,H=3.3,Z=3.4;vec2 q=vec2(g.x-.5,g.y-.2),r=d.xy/d.z;float tx=(r.x>0.?W-q.x:q.x)/max(abs(r.x),.001),ty=(r.y>0.?H-q.y:q.y)/max(abs(r.y),.001),t=min(Z,min(tx,ty));
    vec2 h=q+r*t,z=vec2(mod(k,4.),floor(k*.25)*2.),e=vec2(.25/W,.25/H),p=vec2(h.x/W,h.y/H),s1=vec2(fl<0.?-1.:1.,1.);bool sw=t<Z-.001&&tx<ty;if(sw)p.x=r.x>0.?.97:.03;
    vec3 c=textureGrad(auT,vec2((z.x+.5+(clamp(p.x,.004,.996)-.5)*s1.x)*.25,1.-(z.y+1.-clamp(p.y,.006,.994))*.25),dX*e,dY*e).rgb;c*=c;
    if(sw)c*=.35+.4*(1.-t/Z);else if(t<Z-.001){if(r.y>0.){vec2 l=vec2(fract(h.x/1.3)-.5,fract(t/1.15)-.5);c=vec3(.20,.17,.13)+vec3(1.,.90,.72)*2.2*exp(-dot(l,l)*60.);}else c=mix(c*.5,vec3(.13,.075,.04)*(.8+.4*step(.5,fract(h.x*2.))),.7);}
    vec2 h1=vec2((q.x+r.x*1.1)/W,(q.y+r.y*1.1)/H);if(h1.x>.004&&h1.x<.996&&h1.y>.006&&h1.y<.994){vec4 f=textureGrad(auT,vec2((z.x+.5+(h1.x-.5)*s1.x)*.25,1.-(z.y+2.-h1.y)*.25),dX*e,dY*e);vec3 fr=f.rgb/max(f.a,.02);c=mix(c,fr*fr,f.a);}
    return c*1.55+.012;}
   // Luftbild: Korridor 1 m fein, Innenstadt 3 m, Umland 5 m, weich überblendet
   vec3 oP(vec2 p){return vec3(.20,.195,.185)*(.55+.5*vn(p*.21)+.35*vn(p*1.9));}vec3 cx(vec2 p,float l){vec3 c=texture(cC,vec3(p,l)).rgb;return c*c;}vec3 cr(vec2 p,float l){vec3 c=cx(p,l),m=textureLod(cC,vec3(.5,.5,l),10.).rgb;m*=m;c=clamp(c/m,0.,3.);return mix(vec3(dot(c,vec3(.333))),c,.55);}vec2 nx(vec2 p,float l){return texture(cN,vec3(p,l)).xy*2.-1.;}vec2 hq(vec2 p){return textureLod(hm,p/8400.+.5,0.).rg;}
   // Spiegelung: Himmel oder die gegenüberliegenden Häuser aus der Höhenkarte
   vec3 refl(vec3 w,vec3 r,float fr){vec3 sk=skyAt(vec3(r.x,abs(r.y)+.02,r.z));
   #ifdef LOWQ
    return sk;
   #else
    vec3 bn=normalize(vec3(-r.x,0.,-r.z)),am=(irrAt(vec3(bn.x,.2,bn.z))*2.0+sunC*(max(dot(bn,sun),0.)*.55+.05))*vec3(.40,.36,.32);float k=1./max(length(r.xz),.2),fd=smoothstep(90.,420.,distance(w,cameraPosition));
    #ifdef HIQ
    float t=7.,s=7.;for(int i=0;i<15;i++){vec3 q=w+r*k*t;float h=hq(q.xz).r;if(h>q.y){float a=t-s,b=t;for(int j=0;j<4;j++){float m=(a+b)*.5;vec3 z=w+r*k*m;if(hq(z.xz).r>z.y)b=m;else a=m;}q=w+r*k*b;vec2 g=vec2(dot(q.xz,vec2(bn.z,-bn.x))/2.4,q.y/3.7),f=fract(g);float cu=h1(floor(q.xz/38.)),wi=mix(step(.28,f.x)*step(f.x,.78)*step(.25,f.y)*step(f.y,.82),.35,fd);cu=mix(cu,.62,fd*.55);vec3 c=am*mix(vec3(1.),cu<.35?vec3(1.05,.62,.48):cu<.7?vec3(1.15,1.05,.9):vec3(.7,.8,.9),.8)*(.7+.5*fract(cu*7.))*mix(1.,.3,wi*exp(-b/160.));return mix(c,sk,max(smoothstep(500.,900.,b),fd*.22));}s*=1.28;t+=s;if(q.y>330.)break;}return sk;
    #else
    vec3 a=w+r*k*42.,b=w+r*k*125.;float ma=smoothstep(-5.,5.,hq(a.xz).r-a.y),mb=smoothstep(-8.,8.,hq(b.xz).r-b.y);vec3 c=mix(sk,am*(.55+.6*mix(step(.45,fract(b.y/3.6))*h1(floor(b.xz/6.)),.3,fd)),mb);return mix(c,am*(.4+.6*mix(step(.4,fract(a.y/3.6))*h1(floor(a.xz/5.)),.3,fd)),ma);
    #endif
   #endif
   }`;
  const FL = 'flat varying vec4 id,A,B,C;flat varying vec3 dim;varying vec3 w,nn,l;';
  const FS = `
    void main(){vec3 v=w-cameraPosition;float D=length(v);v/=D;
    #ifdef WALL
    vec3 n=nn,T=tt;bool fx=false;float S=lit(w+n*5.+vec3(0.,1.,0.));if(!gl_FrontFacing){vec3 L=sunC*max(dot(-n,sun),0.)*lit(w-n*2.+vec3(0.,3.,0.))+irrAt(-n);gl_FragColor=vec4(air(C.rgb*C.rgb*.35*L,v,D),1.);return;}
    #else
    vec3 n=floor(nn+.5);bool fx=abs(n.x)>.5;vec3 T=fx?vec3(0,0,1):vec3(1,0,0);float S=lit(w+n*5.);
    #endif
    float s=id.y;vec3 col;
    #ifdef WALL
    if(id.x>8.5){ // Schiffe: Rumpf mit Wasserpass und Bullaugen, Balkondecks, Rettungsboote, Schornstein
     float y=w.y,x=pp.x,px=max(fwidth(pp.x),fwidth(w.y)),nr=smoothstep(.9,.25,px),e2=0.;vec3 a=C.rgb;float sa=max(a.r,max(a.g,a.b))-min(a.r,min(a.g,a.b));
     if(sa>.1){a*=a*.75;a=mix(a,vec3(.75),step(abs(y-40.),1.3));a=mix(a,vec3(.03),step(45.4,y));}
     else if(a.r-a.b>.02){a=vec3(.70,.69,.65)*(.86+.14*smoothstep(.0,.35,abs(fract(x/4.2)-.5)*2.));}
     else if(a.r<.7){ // Museumsträger: Hangartore, Galeriedeck, Bullaugen, Plattenstöße, Rostfahnen; Insel mit Brücke und Nummer
      a*=a*.80*(.84+.32*vn(vec2(x*.11,y*.5)))*(.95+.1*h1(floor(vec2(x/9.,y/2.4))));vec2 pl=abs(fract(vec2(x/9.,y/2.4))-.5)*vec2(9.,2.4);a*=1.-.22*nr*max(smoothstep(4.36,4.46,pl.x),smoothstep(1.10,1.17,pl.y));
      if(y<17.01){float bx=x/24.,bi=floor(bx),tx=(fract(bx)-.5)*24.,r=h1(vec2(bi,3.)),in1=smoothstep(7.6+px,7.6-px,abs(tx))*smoothstep(2.6+px,2.6-px,abs(y-11.6));
       vec3 to=r<.45?a*.62*(.8+.35*step(.5,fract(y*1.6))*nr+.17*(1.-nr)):mix(vec3(.012,.014,.017),vec3(.05,.045,.035),smoothstep(12.,9.4,y));a=mix(a,to,in1*step(24.,dim.x));
       float g=smoothstep(14.55-px,14.55,y);a=mix(a,a*.42,g*smoothstep(15.0+px,15.,y));float dx=(fract(x/4.6)-.5)*4.6;a=mix(a,vec3(.02,.022,.025),g*smoothstep(.62+px,.62,abs(dx))*smoothstep(.62+px,.62,abs(y-15.75))*nr);a*=1.+.5*smoothstep(16.45,16.5,y);
       float qx=(fract(x/2.9)-.5)*2.9,po=min(length(vec2(qx,y-4.7)),length(vec2(qx,y-7.1)));a=mix(a,vec3(.018,.02,.024),smoothstep(.27+px,.27,po)*nr);
       float rs=vn(vec2(x*1.7,1.))*vn(vec2(x*.23,5.));a=mix(a,a*vec3(1.05,.62,.42),smoothstep(.42,.62,rs)*smoothstep(9.,3.,y)*.8);a=mix(a,vec3(.012),smoothstep(2.5+px,2.5,y));a=mix(a,vec3(.10,.018,.014),smoothstep(1.5+px,1.5,y));}
      else{float h=(y-17.)/2.75,f=fract(h);a*=1.-.55*smoothstep(.90,.93,f);a=mix(a,a*1.25,smoothstep(.40,.44,f)*smoothstep(.48,.44,f)*nr*.6);float cx=(fract(x/3.4)-.5)*3.4;a=mix(a,vec3(.02,.023,.027),smoothstep(.26+px,.26,length(vec2(cx,(f-.62)*2.75)))*nr*step(.35,h1(vec2(floor(x/3.4),floor(h)))));
       float wb2=dim.y>12.?28.4:37.2,ww=smoothstep(.75+px,.75,abs(y-wb2));vec3 rf=skyAt(reflect(v,n));a=mix(a,mix(vec3(.02,.025,.03)+rf*.12,a,step(.86,fract(x/1.5))*nr),ww);
       if(dim.x>30.&&dim.y>12.){vec2 c=vec2(abs(x-dim.x*.5),y-22.6);float o1=smoothstep(.75+px,.75,abs(c.x-1.9))*smoothstep(2.9+px,2.9,abs(c.y));a=mix(a,vec3(.62),o1);}}}
     else if(y<12.9){a=vec3(.74,.75,.76)*(.93+.1*vn(vec2(x*.5,y*.1)));a=mix(a,vec3(.03,.05,.12),max(smoothstep(1.9+px,1.9,y),smoothstep(.5+px,.5,abs(y-10.8))));float qx=(fract(x/3.2)-.5)*3.2,r=min(length(vec2(qx,y-5.2)),length(vec2(qx,y-8.)));a=mix(a,vec3(.03,.035,.045),smoothstep(.45+px,.45,r)*nr);}
     else{float h=(y-13.)/2.9,f=fract(h),fl=floor(h),c=x/3.1,g=fract(c),r=h1(vec2(floor(c),fl+s*57.)),B=smoothstep(.05,.05+px*.3+.01,g)*smoothstep(.95,.95-px*.3-.01,g)*smoothstep(.08,.09+px*.3,f)*smoothstep(.84,.83-px*.3,f);vec3 q=mix(vec3(.05,.055,.065),vec3(.26,.22,.17),step(.62,r)*.8);vec3 rf=skyAt(reflect(v,n));q=mix(q,rf*.05+vec3(.05,.07,.08),step(f,.42)*.65);a=mix(vec3(.76),q,mix(.62,B,nr));e2=step(.90,r)*B*step(.42,f)*.5;
      if(fl<1.&&dim.x>90.){float t=fract(x/15.)*15.;vec2 b=abs(vec2(t-7.,(y-14.4)))-vec2(4.6,.85);float m=smoothstep(.35+px,.35,length(max(b,0.)));a=mix(vec3(.10,.11,.12),y>14.4?vec3(.62,.20,.03):vec3(.70),m);e2=0.;}}
     float ao2=mix(.55,1.,smoothstep(-2.,14.,y));gl_FragColor=vec4(air(a*(sunC*max(dot(n,sun),0.)*S+irrAt(n)*1.25*ao2)+vec3(1.,.72,.42)*e2,v,D),1.);return;}
    #endif
    float ao=mix(.34,1.,smoothstep(-55.,30.,w.y-hq(w.xz+n.xz*34.).g));vec3 L=sunC*max(dot(n,sun),0.)*S+irS(n)*2.0*ao,up=mix(vec3(1.,.66,.40)*.10,mix(mix(vec3(.58,.66,1.),vec3(1.,.67,.41),smoothstep(.20,.42,vn(w.xz/34.))),vec3(1.,.48,.62),smoothstep(.60,.85,vn(w.xz/34.)))*.26,ni)*exp(-(w.y-3.)/mix(11.,16.,ni)); // Licht aus der Straße
    
    #ifdef WALL
    float fl=-1.;vec2 p=pp;
    #else
    float fl=n.z-n.x;vec2 p=vec2(dot(l,T)+(fx?dim.z:dim.x)*.5,l.y);
    #endif
    float px=max(fwidth(p.x),fwidth(p.y));
    if(id.x>5.5&&id.x<6.5){float th=fx?dim.x:dim.z;vec2 u=p/vec2(fx?dim.z:dim.x,dim.y);if(fl<0.)u.x=1.-u.x;float i=floor(s*7.999);u=(u*.985+.0075+vec2(mod(i,4.),3.-floor(i/4.)))*.25;vec3 a=textureGrad(adT,u,dFdx(p)/dim.y*.25,dFdy(p)/dim.y*.25).rgb;col=th<1.&&abs(n.y)<.5?a*a*mix(1.9,2.7,ni)+.02:vec3(.05)*L;}
    else if(id.x>1.5&&id.x<2.5)col=vec3(7.,.3,.15)*(.25+.75*smoothstep(-.2,.6,sin(time*2.6+s*40.)));
    else if(id.x>3.5&&id.x<4.5)col=mix(vec3(.4,.06,.04),vec3(.5),step(.5,fract(l.y/14.)))*L;
    else if(id.x>4.5&&id.x<5.5){vec3 q=normalize(n*dim.y+vec3(0,dim.x*.5*(1.-id.z),0));L=sunC*max(dot(q,sun),0.)*S+irrAt(q)*1.2;col=C.rgb*(.75+.35*step(.12,fract(p.x/1.1)))*L+skyAt(reflect(v,q))*.06;}
    else if(n.y>.5){ // Dächer: Bahnen, Pfützen, Kiesrand, Attika
     float g=vn(w.xz*.35)*.5+vn(w.xz*.06)*.5,fs=fract(s*13.7);vec2 u=fs<.5?w.xz:w.zx;vec3 a=fs<.62?cx(u/11.,4.)*mix(1.1,2.4,fract(s*5.1)):fs<.82?vec3(.34,.34,.33)*(.7+cx(u/9.,6.)):cx(u/7.,3.)*vec3(1.35,1.2,1.05);
     float e=min(dim.x*.5-abs(l.x),dim.z*.5-abs(l.z));a*=.55+.75*g;
     if(id.x>7.5){a=oP(w.xz);float nr=smoothstep(.9,.12,px),lu=dot(a,vec3(.33));a*=mix(1.,.72+.5*g,nr)*(1.-.45*smoothstep(.45,.15,e)*nr);if(lu<.3&&fract(s*9.)<.45&&dim.y<5.){vec2 q=vec2(mod(l.x+dim.x*.5,2.4)-1.2,mod(l.z+dim.z*.5,2.4)-1.2);float r=length(q);a=mix(a,vec3(.03)+.09*step(.5,fract(atan(q.y,q.x)*1.6)),smoothstep(.95,.88,r)*nr*step(2.2,min(dim.x,dim.z)));}col=a*L;}
     else if(id.x<.5||id.x>2.5&&id.x<3.5){a=mix(C.rgb*.42,a,smoothstep(.55,.55+px,e));a*=1.-.5*smoothstep(2.4,.6,e)*step(.55,e);float pu=smoothstep(.60,.72,g);L*=ao;col=a*L*(1.-.35*pu)+skyAt(vec3(reflect(v,vec3(0,1,0)).x,abs(v.y),v.z))*pu*.12*smoothstep(1.,3.,e);}
     else if(id.x>6.5){float r=length(l.xz);a=vec3(.055,.062,.066)*(.7+.6*g);float m=smoothstep(.45,.3,abs(r-8.))+step(abs(l.z),.55)*step(abs(l.x),2.4)+step(abs(abs(l.x)-2.4),.5)*step(abs(l.z),3.4);a=mix(a,vec3(.75,.72,.62),min(m,1.)*(.6+.4*g));vec2 q=abs(abs(l.xz)-vec2(9.8));col=a*L+vec3(.3,3.,.7)*step(max(q.x,q.y),.3);if(e<.25)col=vec3(.5,.42,.08)*L;}
     else{vec2 q=vec2(mod(l.x+dim.x*.5,2.2)-1.1,l.z);float r=length(q);a=C.rgb*(.5+.5*g);if(min(dim.x,dim.z)>2.&&dim.y<4.&&px<.6){a=mix(a,vec3(.02)+.1*step(.5,fract(atan(q.y,q.x)*1.6)),smoothstep(.85,.8,r));}col=a*L;}}
    else if(n.y<-.5)col=vec3(.03)*L;
    else if(id.x>7.5){vec3 a=oP(w.xz-l.xz);float t=fract(s*13.7),lu=dot(a,vec3(.33)),nr=smoothstep(.5,.08,px);a=t<.42?cr(p/4.,6.)*(t<.2?vec3(.36,.24,.17):vec3(.40,.35,.28)):t<.72?mix(vec3(lu),a,.6)*.9+.03:vec3(.30,.31,.32)*(.8+.4*fract(s*31.));
     if(t>.42)a*=mix(1.,.55+.6*smoothstep(.15,.45,abs(fract(l.y/.36)-.5)),nr*step(fract(s*5.),.6));a*=(.8+.25*vn(p*vec2(1.4,.25)+s*9.))*mix(.62,1.,smoothstep(0.,1.4,l.y));if(dim.y>2.6&&max(dim.x,dim.z)>3.&&nr>0.){vec2 d=abs(vec2(p.x-(fx?dim.z:dim.x)*(.3+.4*fract(s*7.)),l.y-1.25));a=mix(a,vec3(.09,.10,.11),step(d.x,.55)*step(d.y,1.05)*nr);}col=a*(L+up*.4);}
    else if(id.x>.5){vec3 a=C.rgb*.8;if(id.x>2.5&&id.x<3.5){vec3 t=cx(p/5.,C.w);a*=t*1.05;a*=.7+.3*smoothstep(0.,.35,l.y);}else{a*=C.w>.5?cx(p/4.,C.w):vec3(.42);if(dim.y<4.||fract(s*9.)<.5)a*=mix(.45+.75*smoothstep(.2,.5,abs(fract(l.y/.32)-.5)),.8,smoothstep(.08,.25,px));a*=.75+.3*vn(p*vec2(1.4,.2)+s*9.);}col=a*(L+up);}
    else{float kd=B.w,W0=fx?dim.z:dim.x,base=abs(id.w-1.)<.5?(dim.y>70.?6.4:5.2):0.,ME=kd<.5?0.:kd<1.5?1.7:kd<4.5?1.1:.5;
     float H0=max(dim.y-base-(kd<.5?.2:1.3),1.),nr=max(1.,floor((W0-2.*ME)/A.x)),nf=max(1.,floor(H0/A.y)),gr=kd<.5||kd>4.5?3.:kd<2.5?2.:1.;vec3 R=vec3((W0-2.*ME)/nr,H0/nf,7.);vec3 d=vec3(dot(v,T),v.y,max(dot(v,-n),.02));
     vec2 q=vec2(p.x-ME,p.y-base),c=floor(q/R.xy),f=q-c*R.xy;float far=smoothstep(.22,.8,px/min(R.x*gr,R.y)),fw=smoothstep(.16,.6,px/R.x),inB=step(0.,q.x)*step(q.x,W0-2.*ME)*step(0.,q.y)*step(q.y,H0);
    #ifdef WALL
     inB*=id.z*step(2.6,W0);
    #endif
     // Wand
     vec2 tp=(p+floor(s*61.)*3.7+(fx?17.:0.))/B.z;
    #ifdef WALL
     vec3 fa=cr(tp,B.y)*C.rgb*C.rgb*(kd<.5?.16:.58)+(kd>4.5?vec3(.105,.110,.118):vec3(0.));
    #else
     vec3 fa=cx(tp,B.y)*C.rgb*(kd<.5?.25:1.05);
    #endif
     vec2 bt=nx(tp,B.y)*(1.-far);float dirt=vn(vec2(p.x*.8,p.y*.045)+s*30.),big=vn(p*.07+s*11.);fa*=(.72+.45*big)*(1.-.4*smoothstep(.45,.85,dirt));
     // Öffnung und Leibung: die Scheibe liegt zurückgesetzt, der Strahl trifft sie versetzt
     vec2 lo=vec2(A.z,A.w),hi=R.xy-vec2(A.z,B.x);float dep=kd<.5?.07:kd<1.5?.5:kd<2.5?.3:kd<3.5?.95:kd<4.5?.25:.22;bool bal=kd>3.5&&kd<4.5&&mod(c.x+floor(s*3.),3.)<1.;if(bal){lo=vec2(.12,.22);hi=R.xy-vec2(.12,.3);dep=1.5;}
     vec2 e0=min(f-lo,hi-f);float aw=px*1.1+.015,m0=smoothstep(-aw*.5,aw*.5,min(e0.x,e0.y))*inB,cv=(hi.x-lo.x)*(hi.y-lo.y)/(R.x*R.y);dep*=1.-fw;
     vec2 f1=f+d.xy*dep/d.z,e1=min(f1-lo,hi-f1);float m1=smoothstep(-aw*.5,aw*.5,min(e1.x,e1.y));m0=mix(m0,cv*inB,fw);m1=mix(m1,.85,fw);float win=m0*m1;
     vec3 stC=vec3(.40,.37,.32)*(.7+.45*big); // Steinteile an Ziegelhäusern
     float ix=smoothstep(-aw,aw,e0.x+(kd<2.5&&kd>1.5?.16:0.))*inB;
     if(kd<.5){fa=mix(C.rgb*C.rgb*.10,fa,.25);}
     else if(kd<1.5){fa=mix(fa,fa*vec3(.40,.44,.44)+.004,ix*(1.-m0)*.85*(1.-fw*.5));if(q.y>H0)fa*=.75+.35*mix(step(.45,fract(p.x/1.35)),.5,fw);if(mod(c.x,4.)<.5&&f.x<lo.x)fa*=1.15;}
     else if(kd<2.5){float ld=smoothstep(.42,.36,abs(f.y-hi.y-.2)*2.)*ix+smoothstep(.12,.08,abs(f.y-lo.y+.1))*ix;ld=max(ld*(1.-fw),step(f.y,.32)*step(mod(c.y,4.),.5)*inB);fa=mix(fa,stC,min(ld,1.)*(1.-m0));if(q.y>H0)fa=mix(fa,stC,step(.5,l.y-dim.y+1.3));}
     else if(kd>2.5&&kd<3.5){fa*=1.-.28*smoothstep(.09,.03,abs(f.y-.35))*(1.-fw);fa*=.86+.14*step(.5,h1(c+s));}
     else if(kd<4.5){fa=mix(fa,stC*1.15,smoothstep(.24,.2,f.y)*inB*.8*(1.-fw));}
     vec3 nw=normalize(n+T*bt.x*.8+vec3(0,1,0)*bt.y*.8);L=(sunC*max(dot(nw,sun),0.)*S+irS(nw)*2.0*ao);
     {float lf=dot(fa,vec3(.30,.59,.11)),mx=max(max(fa.r,fa.g),fa.b),sa=(mx-min(min(fa.r,fa.g),fa.b))/max(mx,.001),red=smoothstep(1.35,2.2,fa.r/max(fa.g,.001));fa=mix(fa,vec3(lf)*vec3(1.07,1.,.90),smoothstep(.25,.75,sa)*mix(.72,.30,red));}vec3 wa=fa*(L+up);float rv=m0*(1.-m1);wa=mix(wa,fa*(L*(f1.y<lo.y?.75:f1.y>hi.y?.16:.34)+up*.7),rv);
     // Scheibe: Raster, Zimmer, Spiegelung
     if(win>.003||kd<.5){float gx=mod(c.x,gr),rx=floor(c.x/gr);vec2 cr=vec2(rx,c.y);float se=s*517.+(fx?40.:0.)+n.x*9.+n.z*17.,r=h1(cr+se),r2=h1(cr*1.7+s*91.+3.),rf1=h1(vec2(c.y*1.31,se)),rg=h1(vec2(floor(rx/(2.+floor(s*3.)))+3.,c.y*2.3+se)),rw=h1(c*2.1+se);bool off=kd<1.5||kd>4.5||(kd>2.5&&kd<3.5);
      float pr=C.w*mix(1.1,.7,smoothstep(20.,190.,w.y))*mix(1.,.34,step(.5,sun.y)),on=off?(rf1>1.-pr*.42?step(.10,r):rf1<.28?step(.95,r):step(1.-pr,mix(rg,r,.22))):step(1.-pr,r);
      float ct=off?rf1*.75+rg*.25:r2;vec3 lamp=off?(ct<.5?vec3(1.,.66,.34):ct<.86?vec3(1.,.80,.55):vec3(.82,.92,1.)):(ct<.75?mix(vec3(1.,.55,.24),vec3(1.,.70,.40),r):ct<.93?vec3(1.,.86,.66):vec3(.45,.62,1.));float br=off?.35+.5*rg:.2+.85*h1(cr+s*7.);
      vec3 room=lamp*on*br*mix(.55,.8,ff(px));
      
    #ifndef LOWQ
     if(far<.97){float RW=R.x*gr;vec3 h=vec3(f1.x+gx*R.x,f1.y,0.);vec3 t=vec3(((d.x>0.?RW:0.)-h.x)/d.x,((d.y>0.?R.y:0.)-h.y)/d.y,R.z/d.z);float m=min(t.x,min(t.y,t.z));vec3 h0=h;h+=d*m;
       vec3 wall=mix(vec3(.66,.58,.48),vec3(.50,.54,.56),r2),al=wall;if(m==t.y)al=d.y>0.?vec3(.8):mix(vec3(.3,.2,.13),vec3(.24),r2);else if(m==t.z){vec2 q=abs(h.xy-vec2(RW*.5,1.9));if(q.x<.8&&q.y<.5)al*=.45+.4*cos(vec3(0.,1.,2.)+r*30.);}
       if(m==t.y&&d.y>0.){if(off)al=mix(vec3(.75),vec3(5.),step(.72,fract(h.z/2.3))*step(.25,fract(h.x/1.6)));else if(length(h.xz-vec2(RW*.5,3.))<.5)al=vec3(5.);}
       vec3 g=h-vec3(RW*.5,R.y,3.);float lg=1./(1.+.09*dot(g,g));
       float tm=(1.6+r2*4.)/d.z;if(tm<m){vec2 q=h0.xy+d.xy*tm;float bx=RW*(.25+.5*r);bool ds=abs(q.x-bx)<1.1&&q.y<1.05;bool hd=length((q-vec2(bx+.4,1.75))*vec2(1.,.85))<.22||(abs(q.x-bx-.4)<.36&&q.y<1.5);if(ds||(r2>.5&&hd)){al=ds?vec3(.16,.1,.07):vec3(.07,.08,.14);lg=.5;}}
       vec3 ro=al*lamp*(on*br*3.4*lg+.015);float bd=h1(c+7.7+s);if(rw<(kd<.5?.14:.42)&&f1.y>hi.y-(hi.y-lo.y)*bd*.9)ro=mix(ro,vec3(.62,.54,.44)*lamp*(on*br*.55+.05)*(.8+.2*step(.5,fract(f1.y/.12+px*0.))),.9);
       else if(!off&&rw>.6&&abs(f1.x-R.x*.5)>(R.x*.5-lo.x)*(.35+.5*bd))ro=mix(ro,lamp*vec3(.6,.42,.3)*(on*br*.5+.03),.85);room=mix(ro,room,far);}
    #endif
    
      vec3 rf=reflect(v,n);float cs=max(dot(-v,n),0.),F=kd<.5?mix(.16+.16*fract(s*3.7),1.,pow(1.-cs,4.)):.05+.95*pow(1.-cs,5.);vec2 wb=(vec2(h1(c+s*9.),h1(c+s*3.+5.))-.5)*.03*(1.-fw);rf=normalize(rf+T*wb.x+vec3(0,wb.y,0));vec3 sk=far>.97&&kd>.5?skyAt(vec3(rf.x,abs(rf.y)+.05,rf.z))*.75:refl(w,rf,far);if(kd<.5)sk*=mix(vec3(1.),C.rgb*1.25,.75);sk+=sunC*(7.*pow(max(dot(rf,sun),0.),900.)+.5*pow(max(dot(rf,sun),0.),40.))*S;
      // Rahmen und Sprossen
      float wd=hi.x-lo.x,fr=1.-smoothstep(.05,.05+aw,min(e1.x,e1.y));if(kd>.5&&kd<4.5){fr=max(fr,1.-smoothstep(.03,.03+aw,abs(f1.x-R.x*.5)));fr=max(fr,1.-smoothstep(.03,.03+aw,abs(f1.y-mix(lo.y,hi.y,kd<2.5?.5:.72))));}fr*=1.-smoothstep(.5,1.,fw);room*=1.-.35*smoothstep(.35,0.,hi.y-f1.y)*(1.-fw);
      vec3 gl=mix(room,sk*(kd<.5?1.:mix(.55,1.,ao)),F);if(kd>.5)gl=mix(gl,(kd<2.5&&fract(s*17.)<.5?vec3(.42,.40,.36):vec3(.05,.05,.055))*L,fr*.9);
      if(bal&&f.y<lo.y+1.05&&fw<1.){float ra=mix(step(.8,fract(f.x/.14)),.25,smoothstep(.02,.08,px))+step(lo.y+.98,f.y);gl=mix(gl,vec3(.03,.032,.035)*(L+up),min(ra,1.)*(1.-fw));}
      if(kd<.5){vec3 sp=mix(fa*(L+up),sk,F*.9);float my=1.-smoothstep(.05,.05+aw,abs(e0.y)),mx=1.-smoothstep(.04,.04+aw,min(f.x,R.x-f.x)),mu=max(mx,my*.8)*(1.-fw);wa=mix(sp,gl,win);wa=mix(wa,vec3(.17,.175,.18)*(L+up)*(fract(s*23.)<.4?1.8:.6),mu);}else wa=mix(wa,gl,win);}
     // Erdgeschoss: Läden mit Schildern und Markisen
     if(p.y<base){float nb=max(1.,floor(W0/7.)),bw=W0/nb,b=floor(p.x/bw);vec2 g=vec2(p.x-b*bw,p.y);float r=h1(vec2(b,s*733.)+n.xz*3.+n.x),r2=h1(vec2(b+9.,s*331.)+n.xz);bool op=r>.18;vec3 lc=r2<.45?vec3(1.,.72,.40):r2<.8?vec3(1.,.90,.72):vec3(.72,.90,1.);
      float gt=fract(s*57.3),tl=.50+1.05*dot(cx(p/5.,6.),vec3(.33)),pj=1.-smoothstep(.03,.14,px);vec3 gc=gt<.24?vec3(.045,.047,.053):gt<.52?vec3(.40,.37,.315):gt<.66?vec3(.050,.105,.085):gt<.80?vec3(.20,.060,.040):gt<.90?vec3(.050,.075,.13):vec3(.27,.27,.28);gc*=tl;
      {bool ei=gt>=.52&&gt<.90;vec2 jb=vec2(p.x/1.3+.5*mod(floor(p.y/.64),2.),p.y/.64),jf=.5-abs(fract(jb)-.5);float jo=max(1.-smoothstep(.006,.016+px*.6,jf.x),1.-smoothstep(.014,.034+px*1.2,jf.y))*pj;float xe=min(g.x,bw-g.x),pl=1.-smoothstep(.40,.44+px,xe),pk=pl*(1.-smoothstep(.0,.05+px,abs(xe-.40)));
       if(ei){float fe=smoothstep(.02,.05+px,abs(xe-.20)-.10);gc*=mix(1.,mix(1.55,.80,fe),pl*pj);gc*=mix(.72,1.,pl);}else{gc*=1.-.50*jo;gc*=.88+.24*h1(floor(jb)+floor(s*91.));gc*=mix(.86,1.12,pl);}
       gc*=1.-.55*pk*pj;float co=p.y-(base-.62);gc*=co>0.?mix(1.30,.72,step(.5,fract(co/.31+.1)))*(1.+.35*step(.50,co)):mix(.42,1.,smoothstep(0.,-.55,co));gc*=mix(.55,1.,smoothstep(.34,.40+px,p.y));}
      vec3 pi=gc*(L*1.1+up*1.4);float gm=smoothstep(0.,.08+px,min(min(g.x-.5,bw-.5-g.x),min(g.y-.35,3.5-g.y)));float ai=floor(r2*31.99);vec3 gs=op?auslage(g,bw,ai,d,fl,dFdx(p),dFdy(p))*mix(vec3(1.),lc,.30):vec3(.03)+sunC*0.;gs*=1.-.7*(1.-smoothstep(.04,.04+px,abs(mod(g.x,1.6)-.8)))*(1.-smoothstep(.1,.4,px));if(!op){vec2 q=g-vec2(bw*.5,1.75);float rr=h1(vec2(b+3.,s*91.));gs=mix(vec3(.26,.27,.29),rr<.3?vec3(.06,.17,.13):rr<.6?vec3(.30,.09,.06):vec3(.10,.15,.27),.65)*mix(.72+.40*sin(g.y*40.),.78,smoothstep(.03,.12,px))*(.7+.3*smoothstep(.2,1.6,g.y));
       if(r2>.25){float y=q.y+.20*sin(q.x*1.9+rr*9.)+.07*sin(q.x*6.3+rr*31.),en=smoothstep(bw*.44,bw*.44-.3,abs(q.x)),d=abs(y)-.60-.20*sin(q.x*2.7+rr*17.),cu=abs(fract(q.x*.95+.16*sin(y*5.+rr*20.)+rr)-.5);vec3 k1=.5+.5*cos(6.28*(rr*3.+vec3(0.,.33,.67))),k2=.5+.5*cos(6.28*(rr*3.+.32+vec3(0.,.33,.67)));float fi=smoothstep(.03+px,-.03-px,d)*en,ol=smoothstep(.16+px,.10,d)*en;vec3 kk=mix(k1,k2,smoothstep(-.7,.7,y+.25*sin(q.x*3.)));kk*=kk*.75;kk=mix(kk,vec3(.72),smoothstep(.10,.06,abs(d+.24))*step(0.,y)*.55);kk=mix(kk,vec3(.01),smoothstep(.055+px*.5,.025,cu)*.9);gs=mix(gs,vec3(.008),ol*.9);gs=mix(gs,kk*(.86+.14*sin(g.y*40.)),fi);}gs*=L+up*1.5;}wa=mix(pi,gs,gm);
      if(g.y>3.7&&g.y<4.9&&op&&g.x>.6&&g.x<bw-.6){float i=floor(r2*31.99);vec2 u=vec2((g.x-.6)/(bw-1.2),(g.y-3.7)/1.2);if(fl<0.)u.x=1.-u.x;vec3 a=textureGrad(adT,vec2((mod(i,4.)+.01+u.x*.98)*.25,.5-(floor(i/4.)+.98-u.y*.96)/16.),dFdx(p)*vec2(.04,.05),dFdy(p)*vec2(.04,.05)).rgb;wa=a*a*(.42+L*.5+ni*.45)+.01;}
      else if(op&&r2>.35&&r2<.75&&g.y>3.&&g.y<3.75&&g.x>.35&&g.x<bw-.35){vec3 k=fract(r2*37.)<.5?vec3(.42,.05,.04):fract(r2*37.)<.75?vec3(.05,.20,.12):vec3(.08,.12,.28);wa=mix(k,vec3(.75,.7,.6),mix(step(.5,fract(g.x/.9)),.5,smoothstep(.2,.6,px)))*(L+up*1.6+lc*.08)*mix(1.,.6,step(g.y,3.15));}}
     // Angestrahlte Kronen: Deko-Stufen von unten, Glastürme mit Lichtband oben
     if(id.w>1.5){float hu=fract(s*41.);vec3 k=hu<.6?vec3(1.,.62,.28):hu<.85?vec3(1.,.88,.70):hu<.93?vec3(.35,.75,1.):vec3(1.,.30,.45);wa+=kd<.5||kd>4.5?k*.12*smoothstep(4.6,3.4,dim.y-l.y)*(.35+.65*min(fa.g*8.,1.)):fa*k*.2*exp(-l.y/12.)*(1.-m0*.8);}
    #ifdef WALL
     // Feuerleitern an Altbauten: Podeste, Geländer, Treppen im Zickzack
     if(kd>1.5&&kd<2.5&&dim.y<36.&&dim.y>11.&&W0>6.&&id.z>.5&&fract(s*71.+tt.x*3.3)<.5){float wd2=min(2.*R.x,5.4),xl=ME+floor(nr*.5)*R.x-.3*R.x;vec2 g=vec2(p.x-xl,mod(p.y-base,R.y));float k0=floor((p.y-base)/R.y),t=g.y/R.y,aa=px*1.3+.02,fd=min(1.,.09/px);
      if(g.x>0.&&g.x<wd2&&k0>.5&&p.y<dim.y-2.){float xs=mix(.7,wd2-.7,mod(k0,2.)<.5?t:1.-t),m=smoothstep(aa,0.,abs(g.y-.1)-.08);m=max(m,smoothstep(aa,0.,abs(g.y-1.05)-.03)*fd);m=max(m,smoothstep(aa,0.,abs(fract(g.x/.4)-.5)*.4-.015)*step(g.y,1.05)*.7*fd);m=max(m,smoothstep(aa,0.,abs(g.x-xs)-.17)*.85);m=max(m,smoothstep(aa,0.,min(g.x,wd2-g.x)-.03)*step(g.y,1.05)*fd);wa*=1.-.35*step(g.y,.9)*fd;wa=mix(wa,vec3(.030,.028,.028)*(L+.05),clamp(m,0.,1.)*.92);}}
    #endif
     col=wa;}
    if(sno>.01&&n.y>.5)col=mix(col,vec3(.56,.60,.67)*(.86+.24*vn(w.xz*1.7))*(sunC*max(sun.y,0.)*S+irrAt(vec3(0.,1.,0.))*1.15),sno*.95);
    if(any(isnan(col))||any(isinf(col)))col=C.rgb*.2;gl_FragColor=vec4(air(clamp(col,0.,200.),v,D),1.);}`.replace('ff(px)', 'smoothstep(.2,2.5,px)'), bm = new T3.ShaderMaterial({ uniforms: W.uni(CT), vertexShader: `attribute vec4 inf,sA,sB,sC;${FL}void main(){dim=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));vec3 q=position;q.xz*=mix(1.,inf.z,q.y);if(inf.x>1.5&&inf.x<2.5)q=(q-vec3(0,.5,0))*max(1.,distance(cameraPosition,(modelMatrix*instanceMatrix[3]).xyz)*.0021)+vec3(0,.5,0);
     l=q*dim;nn=normal;id=inf;A=sA;B=sB;C=sC;w=(modelMatrix*instanceMatrix*vec4(q,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
    fragmentShader: W.glsl + LIB + FL + FS });
  const SA = [[1.5, 4.0, .05, .95], [2.7, 3.9, .78, .95], [2.9, 3.5, .84, .92], [5.2, 3.9, .55, 1.1], [3.6, 3.1, .72, .80], [1.8, 3.8, .03, 1.35], [2.1, 3.7, .60, .90], [3.3, 2.9, .74, .80]].map(a => new T3.Vector4(...a)), SB = [[.14, 6, 8, 0], [.55, 2, 5, 1], [.62, 1, 2.6, 2], [.45, 0, 6, 3], [.50, 6, 7, 4], [.35, 6, 5, 5], [.55, 2, 3.2, 2], [.50, 6, 7, 4]].map(a => new T3.Vector4(...a));
  const wm = new T3.ShaderMaterial({ side: T3.DoubleSide, uniforms: W.uni({ ...CT, SA: { value: SA }, SB: { value: SB } }), vertexShader: `attribute vec4 wa,wb,wc;uniform vec4 SA[8],SB[8];flat varying vec3 tt;varying vec2 pp;${FL}
    void main(){vec2 e=wa.zw-wa.xy;float L=max(length(e),.01),s=wb.w;vec2 T=e/L;vec3 q=vec3(mix(wa.x,wa.z,position.x),mix(wb.x,wb.y,position.y),mix(wa.y,wa.w,position.x));w=(modelMatrix*vec4(q,1.)).xyz;nn=vec3(T.y,0.,-T.x);tt=vec3(T.x,0.,T.y);pp=vec2(position.x*L,q.y-wb.z);l=vec3(0.,pp.y,0.);dim=vec3(L,wb.y-wb.z,L);
     int f=int(wc.w+.5),k=f&7;A=SA[k];B=SB[k];A.x*=.88+.36*fract(s*7.3);A.y*=.95+.14*fract(s*13.1);A.zw*=vec2(.85+.3*fract(s*17.7),.85+.3*fract(s*23.9));if(k==2&&fract(s*31.)<.35)B.y=6.;if(k==6&&fract(s*31.)<.35){B.y=1.;B.z=2.6;}
     vec3 cw=wc.rgb/200.;cw=mix(vec3(dot(cw,vec3(.33))),cw,k==0||k==5?.45:.74);C=vec4(cw*(.90+.2*fract(s*41.)),(k==0||k==5?.26:k==4?.24:.16)*(.4+fract(s*53.)));id=vec4(k==7?9.:0.,s,(f>>4&1)==1?0.:1.,float(f>>3&1));if(k==7)C.rgb=wc.rgb/200.;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
    fragmentShader: '#define WALL\nflat varying vec3 tt;varying vec2 pp;' + W.glsl + LIB + FL + FS });
  return { wand: wm, kasten: bm, CT, LIB }; };
// Kleines Parkauto, Front nach +X, pt = 1 Lack, 2 Glas, 3 Reifen, 4 Felge, 5 Scheiben vorn und hinten, 7 Taxischild
W.kleinwagen = () => { const { V } = W; const g1 = (() => { const P = [], N = [], K = [], I = [], T = (p, n, k) => { P.push(...p); N.push(...n); K.push(k); return K.length - 1; };
      const X = [-2.33, -2.26, -1.95, -1.1, 0, .95, 1.6, 2.05, 2.24, 2.33], Y = [.74, .90, .96, .95, .93, .90, .84, .76, .68, .56], H = [.74, .83, .89, .91, .92, .92, .90, .85, .78, .68], U = [.44, .34, .28, .24, .24, .24, .27, .31, .36, .42];
      const ring = i => { const h = H[i], a = [[h * .90, U[i]], [h, U[i] + .13], [h, Y[i] - .17], [h * .955, Y[i] - .035], [h * .80, Y[i]], [0, Y[i] + .02]]; return [...a, ...a.slice(0, 5).reverse().map(([z, y]) => [-z, y])]; };
      const gb = new T3.BufferGeometry(), bp = [], bi = []; X.forEach((x, i) => ring(i).forEach(([z, y]) => bp.push(x, y, z))); for (let i = 0; i + 1 < X.length; i++) for (let j = 0; j < 10; j++) { const a = i * 11 + j, b = a + 11; bi.push(a, a + 1, b, b, a + 1, b + 1); }
      for (const [o, f] of [[0, 1], [(X.length - 1) * 11, 0]]) for (let j = 1; j < 10; j++) f ? bi.push(o, o + j + 1, o + j) : bi.push(o, o + j, o + j + 1);
      gb.setAttribute('position', new T3.Float32BufferAttribute(bp, 3)); gb.setIndex(bi); gb.computeVertexNormals(); { const n = gb.attributes.normal; for (let i = 0; i < n.count; i++) T(bp.slice(i * 3, i * 3 + 3), [n.getX(i), n.getY(i), n.getZ(i)], 1); I.push(...bi); }
      const quad = (q, k) => { const a = V(...q[0]), n = V(...q[1]).sub(a).cross(V(...q[2]).sub(a)).normalize(), c = V(-.35, 1.1, 0); if (n.dot(a.clone().sub(c)) < 0) { n.negate(); q = [q[0], q[3], q[2], q[1]]; } const o = K.length; q.forEach(p => T(p, [n.x, n.y, n.z], k)); I.push(o, o + 1, o + 2, o, o + 2, o + 3); };
      const b = (s, e) => [e ? 1.06 : -1.86, .90, s * .76], t = (s, e) => [e ? .24 : -1.14, 1.40, s * .61], m = (s, e) => [e ? .16 : -1.04, 1.46, s * .50];
      for (const s of [-1, 1]) { quad([b(s, 0), b(s, 1), t(s, 1), t(s, 0)], 2); quad([t(s, 0), t(s, 1), m(s, 1), m(s, 0)], 1); } for (const e of [0, 1]) { quad([b(-1, e), b(1, e), t(1, e), t(-1, e)], 5); quad([t(-1, e), t(1, e), m(1, e), m(-1, e)], 1); } quad([m(-1, 0), m(1, 0), m(1, 1), m(-1, 1)], 1);
      for (const x of [-1.45, 1.45]) for (const s of [-1, 1]) { const M = 12, r = .335, c = T([x, r, s * .90], [0, 0, s], 4), o = K.length; for (let i = 0; i < M; i++) { const a = i / M * 6.2832, q = [Math.cos(a), Math.sin(a)]; T([x + q[0] * r * .66, r + q[1] * r * .66, s * .93], [0, 0, s], 4); T([x + q[0] * r * .68, r + q[1] * r * .68, s * .945], [0, 0, s], 3); T([x + q[0] * r, r + q[1] * r, s * .92], [q[0], q[1], 0], 3); T([x + q[0] * r, r + q[1] * r, s * .70], [q[0], q[1], 0], 3); }
        for (let i = 0; i < M; i++) { const a = o + i * 4, d = o + (i + 1) % M * 4; const f = (p, q, w) => s > 0 ? I.push(p, q, w) : I.push(p, w, q); f(c, a, d); f(a + 1, a + 2, d + 2); f(a + 1, d + 2, d + 1); f(a + 2, a + 3, d + 3); f(a + 2, d + 3, d + 2); } }
      { const o = K.length, z = .30, y0 = 1.46, y1 = 1.60; for (const [p, q, u, w, n] of [[[-.55, y0, -z], [-.55, y0, z], [-.50, y1, z], [-.50, y1, -z], [-1, 0, 0]], [[-.25, y0, z], [-.25, y0, -z], [-.30, y1, -z], [-.30, y1, z], [1, 0, 0]], [[-.55, y0, z], [-.25, y0, z], [-.30, y1, z], [-.50, y1, z], [0, 0, 1]], [[-.25, y0, -z], [-.55, y0, -z], [-.50, y1, -z], [-.30, y1, -z], [0, 0, -1]], [[-.50, y1, z], [-.30, y1, z], [-.30, y1, -z], [-.50, y1, -z], [0, 1, 0]]]) { const a = K.length; [p, q, u, w].forEach(v => T(v, n, 7)); I.push(a, a + 1, a + 2, a, a + 2, a + 3); } }
      const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T3.Float32BufferAttribute(N, 3)); g.setAttribute('pt', new T3.Float32BufferAttribute(K, 1)); g.setIndex(I); return g; })(); return g1; };
}
