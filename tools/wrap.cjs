const fs=require('fs'),path=require('path');
const [,,inDir,outDir]=process.argv;
for(const f of fs.readdirSync(inDir).filter(f=>f.endsWith('.ktx2'))){
  const ktx=fs.readFileSync(path.join(inDir,f)); const pad=(n)=>(4-n%4)%4;
  const json={asset:{version:'2.0',generator:'ktx2-wrap'},extensionsUsed:['KHR_texture_basisu'],extensionsRequired:['KHR_texture_basisu'],
    buffers:[{byteLength:ktx.length+pad(ktx.length)}],bufferViews:[{buffer:0,byteOffset:0,byteLength:ktx.length}],
    images:[{bufferView:0,mimeType:'image/ktx2',name:f}],textures:[{extensions:{KHR_texture_basisu:{source:0}}}]};
  let js=Buffer.from(JSON.stringify(json)); js=Buffer.concat([js,Buffer.alloc(pad(js.length),0x20)]);
  const bin=Buffer.concat([ktx,Buffer.alloc(pad(ktx.length))]);
  const h=Buffer.alloc(12); h.writeUInt32LE(0x46546c67,0); h.writeUInt32LE(2,4); h.writeUInt32LE(12+8+js.length+8+bin.length,8);
  const c=(len,type)=>{const b=Buffer.alloc(8);b.writeUInt32LE(len,0);b.writeUInt32LE(type,4);return b;};
  fs.writeFileSync(path.join(outDir,f.replace('.ktx2','.glb')),Buffer.concat([h,c(js.length,0x4E4F534A),js,c(bin.length,0x004E4942),bin]));
}
