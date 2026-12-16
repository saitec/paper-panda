import fs from 'fs'; import pngjs from 'pngjs'; import gifenc from 'gifenc'; const {PNG}=pngjs; const {GIFEncoder,quantize,applyPalette}=gifenc;
const [,,a,b,box,maxw,outBase]=process.argv; const [x0,y0,x1,y1]=box.split(',').map(Number);
const A=PNG.sync.read(fs.readFileSync(a)),B=PNG.sync.read(fs.readFileSync(b));
const pad=24, X0=Math.max(0,x0-pad),Y0=Math.max(0,y0-pad),X1=Math.min(A.width,x1+pad),Y1=Math.min(A.height,y1+pad);
const sw=X1-X0, sh=Y1-Y0, sc=Math.min(1,+maxw/sw), w=Math.round(sw*sc), h=Math.round(sh*sc);
const bg=[244,241,234];
const crop=(I)=>{const o=new Uint8Array(w*h*4);for(let y=0;y<h;y++)for(let x=0;x<w;x++){let r=0,g=0,bb=0,n=0;const sx0=X0+Math.floor(x/sc),sy0=Y0+Math.floor(y/sc),sx1=X0+Math.max(Math.floor((x+1)/sc),Math.floor(x/sc)+1),sy1=Y0+Math.max(Math.floor((y+1)/sc),Math.floor(y/sc)+1);
 for(let yy=sy0;yy<sy1;yy++)for(let xx=sx0;xx<sx1;xx++){const k=(yy*I.width+xx)*4,al=I.data[k+3]/255;r+=I.data[k]*al+bg[0]*(1-al);g+=I.data[k+1]*al+bg[1]*(1-al);bb+=I.data[k+2]*al+bg[2]*(1-al);n++;}
 const d=(y*w+x)*4;o[d]=r/n;o[d+1]=g/n;o[d+2]=bb/n;o[d+3]=255;}return o;};
const ca=crop(A),cb=crop(B);
// side by side
const gap=16, sbs=new PNG({width:w*2+gap,height:h}); sbs.data.fill(255);
for(let y=0;y<h;y++)for(let x=0;x<w;x++){for(let c=0;c<4;c++){sbs.data[(y*sbs.width+x)*4+c]=ca[(y*w+x)*4+c];sbs.data[(y*sbs.width+x+w+gap)*4+c]=cb[(y*w+x)*4+c];}}
const one=(d,f)=>{const q=new PNG({width:w,height:h});q.data.set(d);fs.writeFileSync(f,PNG.sync.write(q));};one(ca,outBase+'-a.png');one(cb,outBase+'-b.png');
fs.writeFileSync(outBase+'-sbs.png',PNG.sync.write(sbs));
// wipe gif
const frames=[]; const hold=(arr,n)=>{for(let i=0;i<n;i++)frames.push(arr)};
hold(ca,8); const steps=16;
for(let s=1;s<=steps;s++){const t=s/steps, e=t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2, px=Math.round(e*w); const f=new Uint8Array(ca);
 for(let y=0;y<h;y++)for(let x=0;x<px;x++){const k=(y*w+x)*4;f[k]=cb[k];f[k+1]=cb[k+1];f[k+2]=cb[k+2];}
 for(let y=0;y<h;y++)for(let x=Math.max(0,px-2);x<Math.min(w,px+1);x++){const k=(y*w+x)*4;f[k]=232;f[k+1]=93;f[k+2]=58;}
 frames.push(f);}
hold(cb,18);
const all=new Uint8Array(ca.length*2);all.set(ca);all.set(cb,ca.length);const pal=quantize(all,255);pal.push([232,93,58]);
if(process.env.NOGIF){console.log('pngs');process.exit(0)}
const g=GIFEncoder(); for(const f of frames){g.writeFrame(applyPalette(f,pal),w,h,{palette:pal,delay:70});} g.finish();
fs.writeFileSync(outBase+'-wipe.gif',g.bytes()); console.log(outBase,w,h,(g.bytes().length/1e3|0)+'KB');
