import fs from 'fs'; import path from 'path';
import { encodeToKTX2 } from 'ktx2-encoder';
import pngjs from 'pngjs'; const {PNG}=pngjs;
const imageDecoder=async (buf)=>{const p=PNG.sync.read(Buffer.from(buf)); return {width:p.width,height:p.height,data:new Uint8Array(p.data)};};
const [,,inDir,outDir,...names]=process.argv;
for (const n of names){
  const png=new Uint8Array(fs.readFileSync(path.join(inDir,n+'.png')));
  const t=Date.now();
  const out=await encodeToKTX2(png,{isUASTC:false,isKTX2File:true,generateMipmap:true,isSetKTX2SRGBTransferFunc:true,isPerceptual:true,qualityLevel:200,compressionLevel:2,isYFlip:false,imageType:'raster',imageDecoder});
  fs.writeFileSync(path.join(outDir,n+'.ktx2'),out); console.log(n,out.length,(Date.now()-t)+'ms');
}
