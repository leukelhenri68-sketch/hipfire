const L=require('./lib.js'),m=process.argv[2],O='/tmp/claude-0/s/316813307410/scratchpad/',S=JSON.parse(process.argv[3]),q=process.argv[4]||2;
L('/redline/t/car.html?m='+m+'&q='+q,900,500,async p=>{await p.waitForFunction('window.ready');for(const[i,s0,a]of S){await p.evaluate(([s0,a])=>{put(s0);shot(...a)},[s0,a]);await p.screenshot({path:O+`k_${m}${i}.png`})}});
