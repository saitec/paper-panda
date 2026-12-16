const {PNG}=require('pngjs'),fs=require('fs'),path=require('path');
const [,,dir,out,cols]=process.argv; const fl=fs.readdirSync(dir).filter(f=>f.endsWith('.png')).sort();
const ims=fl.map(f=>PNG.sync.read(fs.readFileSync(path.join(dir,f))));const W=ims[0].width,H=ims[0].height,C=+cols,R=Math.ceil(ims.length/C);
const o=new PNG({width:W*C,height:(H+0)*R});
ims.forEach((im,k)=>{const ox=(k%C)*W,oy=Math.floor(k/C)*H;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const s=(y*im.width+x)*4,d=((oy+y)*o.width+ox+x)*4;for(let c=0;c<4;c++)o.data[d+c]=im.data[s+c];}
 // label: darken top-left 3px bar k
});
fs.writeFileSync(out,PNG.sync.write(o));console.log(fl.length,C,R);
