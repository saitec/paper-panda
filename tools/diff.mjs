import fs from 'fs'; import pngjs from 'pngjs'; const {PNG}=pngjs;
const [,,a,b]=process.argv; const A=PNG.sync.read(fs.readFileSync(a)),B=PNG.sync.read(fs.readFileSync(b));
const W=A.width,H=A.height,C=64,gw=W/C,gh=H/C; const grid=new Uint8Array(gw*gh);
for(let y=0;y<H;y++)for(let x=0;x<W;x++){const o=(y*W+x)*4;let d=Math.abs(A.data[o+3]-B.data[o+3]);for(let c=0;c<3;c++)d=Math.max(d,Math.abs(A.data[o+c]*A.data[o+3]-B.data[o+c]*B.data[o+3])/255);if(d>60)grid[(y/C|0)*gw+(x/C|0)]++;}
const seen=new Uint8Array(gw*gh),boxes=[];
for(let i=0;i<gw*gh;i++){if(grid[i]<40||seen[i])continue;let st=[i],bx=[1e9,1e9,0,0];seen[i]=1;
 while(st.length){const k=st.pop(),x=k%gw,y=k/gw|0;bx=[Math.min(bx[0],x),Math.min(bx[1],y),Math.max(bx[2],x),Math.max(bx[3],y)];
  for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=gw||ny>=gh)continue;const n=ny*gw+nx;if(!seen[n]&&grid[n]>=40){seen[n]=1;st.push(n);}}}
 boxes.push(bx.map((v,j)=>j<2?v*C:(v+1)*C));}
console.log(JSON.stringify(boxes));
