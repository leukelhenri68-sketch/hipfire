// Haubenkamera mit allen Autos: node haube.js datei [q] [kurs] [wetter] [nr,nr,…]
const L=require('./lib.js'),{execSync}=require('child_process'),O=process.env.O;const [o='hau',q=1,c='ocean',n=0,nur='0,1,2,3,4,5,6,7,8,9,10,11']=process.argv.slice(2);L(`/redline/index.html?q=${q}&hq=1&c=${c}&ql=1`,800,450,async p=>{await p.waitForFunction('window.RR&&RR.view=="home"');await p.evaluate(()=>{window.requestAnimationFrame=()=>0});
for(const k of nur.split(',').map(Number)){await p.evaluate(async([k,c,n])=>{RR.S.own=[0,1,2,3,4,5,6,7,8,9,10,11];RR.S.car=k;await RR.start(c,'race',0,+n);const G=RR.G,t=RR.t;G.skip=1;G.auto=1;RR.nodraw=1;G.cam=1;for(let i=0;i<4;i++)RR.step(.016);document.getElementById('hud').hidden=document.getElementById('load').hidden=true;G.me.s=t.L*.3;G.me.v=70;for(let i=0;i<12;i++){G.cam=1;RR.step(.016)}RR.nodraw=0;G.cam=1;RR.step(.002);G.cam=1;RR.step(.002)},[k,c,n]);await p.screenshot({path:`${O}/${o}_${k}.png`})}
execSync(`python3 -c "
from PIL import Image
W=Image.new('RGB',(2100,4*394))
for i in [${nur}]: W.paste(Image.open('${O}/${o}_%d.png'%i).convert('RGB').resize((700,394)),((i%3)*700,i//3*394))
W.save('${O}/${o}.png')"`)});
