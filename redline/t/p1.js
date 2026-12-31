const L=require('./lib.js'),m=process.argv[2],O='/tmp/claude-0/s/316813307410/scratchpad/';
L('/redline/t/probe.html?m='+m+'&q='+(process.argv[3]||1),960,540,async p=>{await p.waitForFunction('window.ready');
if(m=='city'){const st=await p.evaluate(()=>JSON.stringify(W.streets));require('fs').writeFileSync(O+'streets.json',st);
for(const[i,a,b]of[[0,[-200,5,900],[-300,8,1100]]]){await p.evaluate(([a,b])=>shot(a,b),[a,b]);await p.screenshot({path:O+`city${i}.png`})}}
else{const r=await p.evaluate(()=>{const r=W.road,o=[];for(let i=0;i<r.M;i++){const a=r.pos(i);o.push([a.x,a.y,a.z].map(v=>+v.toFixed(1)))}return o});require('fs').writeFileSync(O+'road.json',JSON.stringify(r));
for(const u of[100,900]){const a=[...r[u]],b=[...r[u+12]];a[1]+=2.2;b[1]+=1;await p.evaluate(([a,b])=>shot(a,b),[a,b]);await p.screenshot({path:O+`land${u}.png`})}}});
