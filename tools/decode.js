const fs=require('fs'),path=require('path'),{PNG}=require('pngjs');
const [,,basisDir,inDir,outDir]=process.argv;
const BASIS=require(path.join(basisDir,'basis_transcoder.js'));
BASIS({wasmBinary:fs.readFileSync(path.join(basisDir,'basis_transcoder.wasm'))}).then(M=>{
  M.initializeBasis();
  for(const f of fs.readdirSync(inDir).filter(f=>f.endsWith('.ktx2'))){
    const k=new M.KTX2File(new Uint8Array(fs.readFileSync(path.join(inDir,f))));
    if(!k.isValid()){console.log('bad',f);continue;}
    const w=k.getWidth(),h=k.getHeight(); k.startTranscoding();
    const fmt=13; // RGBA32
    const size=k.getImageTranscodedSizeInBytes(0,0,0,fmt);
    const dst=new Uint8Array(size);
    const ok=k.transcodeImage(dst,0,0,0,fmt,0,-1,-1);
    const png=new PNG({width:w,height:h}); png.data=Buffer.from(dst);
    fs.writeFileSync(path.join(outDir,f.replace('.ktx2','.png')),PNG.sync.write(png));
    console.log(f,w,h,ok, 'mips',k.getLevels(), 'hasAlpha',k.getHasAlpha());
    k.close();k.delete();
  }
});
