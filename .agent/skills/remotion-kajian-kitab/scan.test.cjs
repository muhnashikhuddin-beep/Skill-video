const test=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs/promises')
const os=require('node:os')
const path=require('node:path')
const sharp=require('sharp')
const prepare=require('./scan.cjs')
const input=path.resolve(__dirname,'../../../public/images/mukjizat-part2/kitab-hushun-hlm91-full.png')
const cfg=require('./hlm91.json')
async function tmp(t){
  const dir=await fs.mkdtemp(path.join(os.tmpdir(),'kitab-'))
  t.after(()=>fs.rm(dir,{recursive:true,force:true}))
  return dir
}
test('Halaman 91: nomor keluar, baris rapat ditandai, berkas asli tetap',async t=>{
  const dir=await tmp(t),before=await fs.readFile(input)
  const r=await prepare(input,dir)
  assert.ok(r.lines[0].header && r.crop.top>=r.lines[0].b)
  assert.ok(r.lines[3].review)
  assert.deepEqual(await fs.readFile(input),before)
  await assert.rejects(prepare(input,dir),{code:'EEXIST'})
})
test('Tiga frasa, dua baris, koordinat cocok untuk Remotion dan gambar tanpa filter',async t=>{
  const dir=await tmp(t), r=await prepare(input,dir,cfg)
  assert.equal(r.mode,'original')
  assert.equal(r.highlights.length,3)
  const [a,b,c]=r.highlights
  assert.ok(a.left>=b.left+b.width && a.top===b.top && c.top>b.top)
  for(const m of r.highlights) assert.ok(m.left>=0&&m.top>=0&&m.left+m.width<=100.001&&m.top+m.height<=100.001)
  const expected=await sharp(input).extract(r.crop).resize(932).raw().toBuffer()
  assert.deepEqual(await sharp(path.join(dir,'scan.png')).raw().toBuffer(),expected)
  const {width}=await sharp(path.join(dir,'phone.png')).metadata()
  assert.equal(width,311)
})
test('Tolak nomor halaman, area kosong, waktu negatif dan rentang keliru',async t=>{
  const dir=await tmp(t)
  for(const bad of [{line:1},{x1:0,x2:12},{delaySec:-1},{x1:900,x2:200}]){
    await assert.rejects(prepare(input,dir,{...cfg,cues:[{...cfg.cues[0],...bad}]}),/Baris|kosong|Waktu|Batas/)
  }
})
test('Kontras rendah: bandingkan dahulu dan biarkan sumber tetap alami',async t=>{
  const dir=await tmp(t),src=path.join(dir,'pucat.png')
  await sharp(input).linear(.45,135).png().toFile(src)
  const r=await prepare(src,dir)
  assert.equal(r.mode,'original')
  assert.ok(r.darkPixels)
  assert.deepEqual(await fs.readFile(path.join(dir,'original.png')),await fs.readFile(path.join(dir,'scan.png')))
})
