// Wie viele Gebäudeteile an der Strecke zurückgesetzt oder entfernt wurden. node weg.js kurs
const L=require('./lib.js');L(`/redline/index.html?q=0&c=${process.argv[2]}&ql=.2`,320,200,async p=>{await p.waitForFunction('window.RR&&RR.view=="home"');console.log(await p.evaluate(async c=>{await RR.start(c,'race');return ['weg',RR.W.weg,'zurück',RR.W.rueck]},process.argv[2]))});
