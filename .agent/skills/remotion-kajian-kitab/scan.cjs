// Coordinates are pixels in the oriented source. Rectangles use exclusive ends.
const sharp = require('sharp')
const fs = require('node:fs/promises')
const path = require('node:path')
const { createHash } = require('node:crypto')
const check = (ok, msg) => { if (!ok) throw Error(msg) }
const median = xs => [...xs].sort((a,b)=>a-b)[Math.floor(xs.length/2)]

async function prepare(input, out, cfg = {}) {
  const bytes = await fs.readFile(input)
  const source = () => sharp(bytes, {limitInputPixels: 40000000}).rotate().flatten({background:'white'}).removeAlpha().toColourspace('srgb')
  const {data, info:{width:w,height:h}} = await source().greyscale().raw().toBuffer({resolveWithObject:true})
  const hist = new Uint32Array(256)
  for (const v of data) hist[v]++
  function quantile(p) {
    let n = p*data.length
    for(let i=0;i<256;i++) if ((n-=hist[i])<=0) return i
    return 255
  }
  const paper=quantile(.90), ink=quantile(.015), range=paper-ink
  check(range>12 && paper>120,'Tinta tidak terdeteksi atau latar gelap. Periksa sumber.')
  const threshold=paper-range*.36
  const columns=(a,b)=>{
    const counts=new Uint32Array(w)
    for(let y=a;y<b;y++) for(let x=0;x<w;x++) if(data[y*w+x]<threshold) counts[x]++
    return counts
  }
  const density=Array.from({length:h},(_,y)=>{
    let n=0
    for(let x=0;x<w;x++) if(data[y*w+x]<threshold) n++
    return n
  })
  // Use dense strokes as anchors, then put boundaries at the lightest gap.
  const runs=[]
  for(let y=0;y<h;y++){
    if(density[y]<Math.max(2,w*.018)) continue
    if(!runs.length || y-runs.at(-1).end>Math.max(2,w*.005)) runs.push({start:y,end:y})
    else runs.at(-1).end=y
  }
  const anchors=runs.filter(r=>r.end-r.start>=Math.max(2,w*.009))
  check(anchors.length,'Tidak ditemukan baris. Periksa gambar.')
  const lines=anchors.map(({start,end})=>{
    let a=start,b=end+1
    while(a>0 && density[a-1]>0 && start-a<w*.015) a--
    while(b<h && density[b]>0 && b-end<w*.015) b++
    return {a,b}
  })
  for(let i=1;i<lines.length;i++){
    const prev=lines[i-1],cur=lines[i]
    if(cur.a<=prev.b){
      let y=anchors[i-1].end+1
      for(let j=y;j<anchors[i].start;j++) if(density[j]<density[y]) y=j
      prev.b=cur.a=y
    }
  }
  const typical=median(lines.map(l=>l.b-l.a))
  for(const [i,l] of lines.entries()){
    const cols=columns(l.a,l.b)
    l.left=cols.findIndex(Boolean)
    l.right=cols.findLastIndex(Boolean)+1
    l.id=i+1
    const center=(l.left+l.right)/2
    l.header=(l.right-l.left<w*.23 && Math.abs(center-w/2)<w*.1 &&
      (i===0 || l.a-lines[i-1].b>typical) && (i+1<lines.length && lines[i+1].a-l.b>typical*.25))
    l.review=l.header||l.a===0||l.b===h||l.b-l.a>1.55*typical||l.b-l.a<.52*typical||
      density[l.a-1]>0||density[l.b]>0||l.left===0||l.right===w
  }
  const report={sourceSHA256:createHash('sha256').update(bytes).digest('hex'),width:w,height:h,ink,paper,lines}
  const header=lines.find(l=>l.header)
  const start=cfg.first??(header?header.id+1:1)
  const next=lines.find(l=>l.id>start&&l.header)
  const end=cfg.last??(next?next.id-1:lines.length)
  check(Number.isInteger(start)&&Number.isInteger(end)&&start>=1&&end>=start&&end<=lines.length,'Rentang baris tidak valid')
  const selected=lines.slice(start-1,end)
  const warnings=[]
  if(header && cfg.first==null) warnings.push('Halaman dipilih otomatis. Konfirmasi nomor baris pada lines.png.')
  if(selected.some(l=>l.header)) warnings.push('Beberapa halaman atau judul terdeteksi. Pilih satu rentang isi.')
  if(selected.some(l=>l.review)) warnings.push('Periksa baris bertanda review pada sumber asli.')
  const pad=Math.max(3,Math.round(typical*.22))
  const left=Math.max(0,Math.min(...selected.map(l=>l.left))-pad)
  const right=Math.min(w,Math.max(...selected.map(l=>l.right))+pad)
  const top=Math.max(lines[start-2]?.b??0,selected[0].a-pad)
  const bottom=Math.min(lines[end]?.a??h,selected.at(-1).b+pad)
  const rect={left,top,width:right-left,height:bottom-top}
  report.crop=rect
  const target=cfg.width??932
  check(Number.isInteger(target)&&target>=100&&target<=2160,'Lebar tidak valid')
  if(target>2*rect.width) warnings.push('Pembesaran melebihi 2×. Utamakan sumber lebih besar.')
  const highlights=[], overlays=[]
  let prev=-1
  for(const cue of cfg.cues??[]){
    const {line,x1,x2,delaySec,phrase}=cue
    const l=lines[line-1]
    check(Number.isInteger(line)&&selected.includes(l)&&!l.header,'Baris stabilo di luar isi')
    check(typeof phrase==='string' && /[\u0621-\u064a]/.test(phrase),'Isi frasa Arab untuk pemeriksaan')
    check(Number.isFinite(delaySec)&&delaySec>=0&&delaySec>=prev,'Waktu harus berurutan')
    prev=delaySec
    check(Number.isInteger(x1)&&Number.isInteger(x2)&&x1>=0&&x2<=w&&x1<x2,'Batas frasa tidak valid')
    const cols=columns(l.a,l.b)
    function snap(x,dir){
      if(!cols[x]||!cols[x-1]) return x
      for(let k=1;k<=Math.ceil(typical*.26);k++){
        for(const p of [x+dir*k,x-dir*k]) if(p>=0&&p<=w&&(!cols[p]||!cols[p-1])) return p
      }
      throw Error('Batas menyentuh huruf pada baris '+line+'. Pilih celah antarkata.')
    }
    let a=snap(x1,-1),b=snap(x2,1)
    while(a<b&&!cols[a]) a++
    while(b>a&&!cols[b-1]) b--
    check(b>a,'Frasa kosong pada baris '+line)
    const margin=Math.ceil(typical*.08)
    for(let j=0;j<margin&&a>left&&!cols[a-1];j++) a--
    for(let j=0;j<margin&&b<right&&!cols[b];j++) b++
    const y=l.a-top, height=l.b-l.a
    highlights.push({left:100*(a-left)/rect.width,top:100*y/rect.height,width:100*(b-a)/rect.width,height:100*height/rect.height,delaySec})
    overlays.push(`<rect x="${a-left}" y="${y}" width="${b-a}" height="${height}" fill="#ffdc36"/>`)
  }
  // Never increase contrast on normal scans. A low-contrast candidate is optional.
  const resize=img=>img.extract(rect).resize({width:target,kernel:'lanczos3'}).png().toBuffer()
  const original=await resize(source())
  let chosen=original, candidate
  report.mode='original'
  if(range<150){
    const gain=Math.min(1.12,180/range)
    candidate=await resize(source().linear(gain,paper*(1-gain)))
    async function dark(buf){
      const values=await sharp(buf).greyscale().raw().toBuffer()
      let n=0
      for(const x of values) if(x<Math.max(40,ink+range*.25)) n++
      return n
    }
    const before=await dark(original),after=await dark(candidate)
    report.darkPixels={before,after}
    if(before && after<=before*1.12 && cfg.useCandidate===true){
      chosen=candidate
      report.mode='mild'
    }else warnings.push('Kontras rendah. Hasil asli dipertahankan. Bandingkan candidate.png.')
  }
  const {height:oh}=await sharp(chosen).metadata()
  const svg=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${target}" height="${oh}" viewBox="0 0 ${rect.width} ${rect.height}" preserveAspectRatio="none">${overlays.join('')}</svg>`)
  const labels=lines.map(l=>`<rect x="0" y="${l.a}" width="${w}" height="${l.b-l.a}" fill="none" stroke="${l.review?'red':'teal'}"/><text x="3" y="${l.b-2}" font-size="${Math.max(10,typical*.58)}" fill="blue">${l.id}</text>`).join('')
  const grid=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${labels}</svg>`)
  Object.assign(report,{warnings,highlights,cues:cfg.cues??[],requiresVisualReview:true})
  await fs.mkdir(out,{recursive:true})
  const save=(name,buf)=>fs.writeFile(path.join(out,name),buf,{flag:'wx'})
  await save('report.json',JSON.stringify(report,null,2))
  await save('lines.png',await source().composite([{input:grid}]).png().toBuffer())
  await save('scan.png',chosen)
  const preview=await sharp(chosen).composite([{input:svg,blend:'multiply'}]).png().toBuffer()
  await save('preview.png',preview)
  await save('phone.png',await sharp(preview).resize({width:Math.round(target/3)}).png().toBuffer())
  if(candidate){await save('original.png',original);await save('candidate.png',candidate)}
  return report
}
module.exports=prepare
if(require.main===module){
  const [input,out,config]=process.argv.slice(2)
  ;(async()=>{
    check(input&&out,'node scan.cjs sumber folder-baru [pilihan.json]')
    const r=await prepare(input,out,config?JSON.parse(await fs.readFile(config,'utf8')):{})
    console.log(r.lines.length,'baris',r.mode,r.warnings)
  })().catch(e=>{console.error(e.message);process.exitCode=1})
}
