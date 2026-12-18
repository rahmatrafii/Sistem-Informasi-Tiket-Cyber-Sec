import {expect,it,vi} from 'vitest';
import sharp from 'sharp';
import {validateEvidence} from '../../src/lib/image-validation';
it('limits Vercel uploads to 4 MiB while local uploads still allow 5 MiB',async()=>{
  const image=await sharp({create:{width:2,height:2,channels:3,background:'white'}}).png().toBuffer();
  const file=(size:number)=>new File([new Uint8Array(image),new Uint8Array(size-image.length)],'proof.png',{type:'image/png'});
  try {
    vi.stubEnv('VERCEL','1');
    await expect(validateEvidence(file(4194305))).rejects.toThrow('4 MiB');
    await expect(validateEvidence(file(4194304))).resolves.toMatchObject({width:2});
    vi.stubEnv('VERCEL',undefined);
    await expect(validateEvidence(file(5242880))).resolves.toMatchObject({width:2});
  }finally{vi.unstubAllEnvs();}
});
it('fully decodes static JPEG PNG WebP and rejects misleading extensions',async()=>{
  for(const format of ['jpeg','png','webp'] as const) {
    const bytes=await sharp({create:{width:8,height:8,channels:3,background:'#009966'}}).toFormat(format).toBuffer();
    const result=await validateEvidence(new File([new Uint8Array(bytes)],'test.'+format,{type:'image/'+format}));
    expect(result.width*result.height).toBe(64);
    await expect(validateEvidence(new File([new Uint8Array(bytes)],'fake.exe',{type:'image/'+format}))).rejects.toThrow();
  }
});
it('rejects fakes, corrupt files, oversize and pixel bombs',async()=>{
  await expect(validateEvidence(new File(['<svg/>'],'test.png',{type:'image/png'}))).rejects.toThrow();
  await expect(validateEvidence(new File([new Uint8Array(5242881)],'test.png',{type:'image/png'}))).rejects.toThrow();
  const bytes=await sharp({create:{width:5100,height:5000,channels:3,background:'white'}}).png().toBuffer();
  await expect(validateEvidence(new File([new Uint8Array(bytes)],'large.png',{type:'image/png'}))).rejects.toThrow();
  await expect(validateEvidence(new File([new Uint8Array(bytes.subarray(0,40))],'broken.png',{type:'image/png'}))).rejects.toThrow();
});
