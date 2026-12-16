// Usage: CHROME_PATH=/path/to/chrome node sweep.mjs http://localhost:5173/ out/ 120 1280 720
// Needs the dev server (window.__jump is a dev-only hook).
import { chromium } from 'playwright-core';
const CH=process.env.CHROME_PATH;
const [,,url,dir,n,w,h]=process.argv;
const b=await chromium.launch({...(CH?{executablePath:CH}:{channel:'chrome'}),headless:true,args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:+w,height:+h},deviceScaleFactor:1});
await p.goto(url); await p.waitForTimeout(9000);
await p.screenshot({path:`${dir}/intro.png`});
await p.evaluate(()=>document.querySelectorAll('[class*=introScreen]').forEach(e=>e.style.display='none'));
const N=+n;
for(let i=0;i<=N;i++){ const v=i/N; await p.evaluate(v=>window.__jump(v),v); await p.waitForTimeout(i==0?2500:450); await p.screenshot({path:`${dir}/f${String(i).padStart(3,'0')}.png`}); }
await b.close(); console.log('done');
