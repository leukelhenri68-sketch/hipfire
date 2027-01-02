// welche Dateien lädt das Spiel? node req.js kurs [touch]
const L=require('./lib.js');const [c,t]=process.argv.slice(2),S=new Set();L(`/redline/index.html?q=1&c=${c}&ql=.3`,300,200,async p=>{await p.waitForFunction('window.RR&&RR.view=="home"');await p.waitForTimeout(2500);console.log('FILES '+[...S].join(' '))},{on:u=>S.add(u),...(t?{hasTouch:true,isMobile:true}:{})});
