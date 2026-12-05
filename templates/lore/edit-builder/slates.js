const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const S=JSON.parse(fs.readFileSync(__dirname+'/slates.json'));const b=await chromium.launch();const p=await b.newPage({viewport:{width:1920,height:1080}});
await p.goto('file://'+__dirname+'/slate.html');await p.evaluate(()=>document.fonts.ready);
const out=process.argv[2];fs.mkdirSync(out,{recursive:true});
for(const s of S){await p.evaluate(s=>{t.textContent=s.top;v.textContent=s.vis;o.textContent=s.vo},s);await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:out+'/'+s.fn});}
await b.close();})();
