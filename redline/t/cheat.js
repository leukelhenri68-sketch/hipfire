// Cheat-Codes, Verkehrsschalter und Schutz im echten Ablauf prüfen
const L=require('./lib.js');L('/redline/index.html?q=0&c=cliff',800,450,async p=>{await p.waitForFunction('window.RR&&RR.view=="home"',null,{timeout:90000});const ok=(n,b)=>console.log(b?'ok  ':'FAIL',n);
 await p.evaluate(()=>{RR.nodraw=1});
 await p.click('[data-a=cheats]');const use=async c=>{await p.fill('#ci',c);await p.press('#ci','Enter');return p.textContent('#ui [role=status]')};
 ok('falscher Code',/not exist/.test(await use('foo')));const c0=await p.evaluate('RR.S.cash');for(let i=0;i<5;i++)await use('big money');ok('5x Geld',await p.evaluate('RR.S.cash')-c0==1250000);ok('6. Mal gesperrt',/used up/.test(await use('BIGMONEY'))&&await p.evaluate('RR.S.cash')-c0==1250000);
 ok('Schutz',/on/.test(await use('riotshield')));ok('Nitro',/on/.test(await use('FULLBOOST')));ok('gespeichert',await p.evaluate(()=>{const s=JSON.parse(localStorage.redline);return s.cheat.safe==2&&s.cheat.nitro==2&&s.cheat.cash==5}));
 await p.keyboard.press('Escape');ok('Escape zurück',await p.evaluate('RR.view')=='home');
 const run=async()=>p.evaluate(async()=>{RR.nodraw=1;await RR.start('cliff','race',0);RR.hold(1);RR.nodraw=1;const G=RR.G;G.skip=1;let w=0,tmin=100,on=0,bo=0,nan=0;RR.bot=G=>({st:Math.sin(G.t*.7)*.5,br:false});for(let i=0;i<60*55&&!G.over;i++){RR.step(1/60);if(G.ph!='race')continue;if(i%50==0)G.boost();w+=G.me.wr>0;tmin=Math.min(tmin,G.me.nit);on=Math.max(on,G.TF.filter(q=>q.on).length);bo=Math.max(bo,G.me.lv);nan+=!isFinite(G.me.s+G.me.d+G.me.v)}const r={w,tmin,on,bo,nan,s:G.me.s|0,near:G.near};RR.bot=null;RR.hold(0);return r});
 let r=await run();console.log(JSON.stringify(r));ok('nie gecrasht',r.w==0);ok('Nitro voll',r.tmin>90||r.tmin>=35);ok('Stufe 3',r.bo>=3);ok('Verkehr da',r.on>3);ok('kein NaN',!r.nan);
 await p.keyboard.press('Escape');if(await p.evaluate('RR.view')=='pause'){await p.click('[data-a=tr]');ok('Pause: Verkehr aus',await p.evaluate('RR.G.TF.every(q=>!q.on)&&!RR.S.set.tr'));}
 r=await run();console.log(JSON.stringify(r));ok('ohne Verkehr',r.on==0);
 await p.evaluate(()=>{RR.S.cheat.safe=1;RR.S.cheat.nitro=1;RR.S.set.tr=1});r=await run();console.log(JSON.stringify(r));ok('ohne Schutz crasht es',r.w>0);
});
