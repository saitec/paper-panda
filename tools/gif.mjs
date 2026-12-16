import fs from 'fs'; import path from 'path'; import pngjs from 'pngjs'; import gifenc from 'gifenc';
const {GIFEncoder,quantize,applyPalette}=gifenc; const {PNG}=pngjs;
const [,,dir,from,to,step,out,delay]=process.argv;
const files=[]; for(let i=+from;i<=+to;i+=+step) files.push(path.join(dir,`f${String(i).padStart(3,'0')}.png`));
const g=GIFEncoder(); let pal=null;
for(const f of files){ const im=PNG.sync.read(fs.readFileSync(f)); const data=new Uint8Array(im.data);
  if(!pal) { // global palette from a few frames
    const samp=[files[0],files[Math.floor(files.length/2)],files[files.length-1]].map(x=>PNG.sync.read(fs.readFileSync(x)).data);
    const all=new Uint8Array(samp.reduce((a,b)=>a+b.length,0)); let o=0; for(const s of samp){all.set(s,o);o+=s.length}
    pal=quantize(all,256); }
  const idx=applyPalette(data,pal); g.writeFrame(idx,im.width,im.height,{palette:pal,delay:+delay}); }
g.finish(); fs.writeFileSync(out,g.bytes()); console.log(out,(g.bytes().length/1e6).toFixed(2)+'MB',files.length);
