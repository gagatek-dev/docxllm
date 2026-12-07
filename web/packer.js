import {profile as p} from './profile.js';
const enc = new TextEncoder();
const text = s => enc.encode(s);
const decode = b => new TextDecoder('utf-8', {fatal:true}).decode(b);
const need = (v, msg) => {if (!v) throw new Error(msg);};
const esc = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const fold = s => Array.from(s, c => p.casefold[c] ?? c.toLowerCase()).join('');
export function safePath(n) {
  need(typeof n==='string' && text(n).length>0 && text(n).length<=1024 && n===n.normalize('NFC'), 'Invalid path');
  for(const c of n.split('/')) {
    need(c && c!=='.' && c!=='..' && text(c).length<=255 && !/[\\:<>"|?*\x00-\x1f\x7f]/u.test(c) && !/[ .]$/u.test(c), `Unsafe path: ${n}`);
    need(!/^(CON|PRN|AUX|NUL|COM[1-9¹²³]|LPT[1-9¹²³])$/iu.test(c.split('.')[0]), `Reserved path: ${n}`);
  }
  return n;
}
function validatePaths(names) {
  const seen=new Map();
  for (const n of names) {
    const parts=safePath(n).split('/');
    for(let i=1;i<=parts.length;i++) {
      const prefix=parts.slice(0,i).join('/'), key=fold(prefix), file=i===parts.length;
      if(seen.has(key)) {const old=seen.get(key); need(old.prefix===prefix && !old.file && !file,`Path collision: ${n}`);}
      else seen.set(key,{prefix,file});
    }
  }
}
export function excluded(n) {
  const parts=n.split('/'), base=parts.at(-1).toLowerCase();
  return parts.slice(0,-1).some(x=>p.ignoreDirs.includes(x)) || ['.env','.netrc','.npmrc','credentials.json','id_rsa','id_ed25519'].includes(base) || base.startsWith('.env.') || base.endsWith('.llm.docx') || p.ignoreExts.some(x=>base.endsWith(x));
}
const table=Uint32Array.from({length:256},(_,i)=>{let c=i;for(let j=0;j<8;j++)c=(c&1)?0xedb88320^(c>>>1):c>>>1;return c>>>0;});
function crc32(data){let c=0xffffffff;for(const b of data)c=table[(c^b)&255]^(c>>>8);return (c^0xffffffff)>>>0;}
function header(size){const a=new Uint8Array(size), v=new DataView(a.buffer);return {a,u16:(o,x)=>v.setUint16(o,x,true),u32:(o,x)=>v.setUint32(o,x,true)};}
function concat(parts){const a=new Uint8Array(parts.reduce((s,b)=>s+b.length,0));let o=0;for(const b of parts){a.set(b,o);o+=b.length;}return a;}
async function zip(entries, compress=false) {
  const locals=[], centrals=[];let offset=0,centralSize=0;
  for(const [name,data] of entries){
    const n=text(name), crc=crc32(data);let raw=data, method=0;
    if(compress && typeof CompressionStream!=='undefined' && data.length>128){
      try{const b=new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer());if(b.length<data.length){raw=b;method=8;}}catch{/* Stored ZIP is the portable fallback. */}
    }
    const l=header(30);l.u32(0,0x04034b50);l.u16(4,20);l.u16(6,0x800);l.u16(8,method);l.u16(12,33);l.u32(14,crc);l.u32(18,raw.length);l.u32(22,data.length);l.u16(26,n.length);
    locals.push(l.a,n,raw);
    const c=header(46);c.u32(0,0x02014b50);c.u16(4,0x0314);c.u16(6,20);c.u16(8,0x800);c.u16(10,method);c.u16(14,33);c.u32(16,crc);c.u32(20,raw.length);c.u32(24,data.length);c.u16(28,n.length);c.u32(38,0x81a40000);c.u32(42,offset);
    centrals.push(c.a,n);offset+=30+n.length+raw.length;centralSize+=46+n.length;
  }
  const e=header(22);e.u32(0,0x06054b50);e.u16(8,entries.length);e.u16(10,entries.length);e.u32(12,centralSize);e.u32(16,offset);
  return concat([...locals,...centrals,e.a]);
}
export function manifestLines(m) {return [p.notice[0],`Spec: ${m.spec} | Scope: ${m.scope} | Files: ${m.files} | Payload: ${m.payload_size} bytes`,p.notice[1],p.notice[2],`Entry point: ${m.entry_point}`,...p.notice.slice(3)];}
function documentXML(m){return '<?xml version="1.0" encoding="UTF-8"?>'+'<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+manifestLines(m).map((s,i)=>'<w:p><w:pPr><w:spacing w:after="180"/></w:pPr><w:r>'+(i===0?'<w:rPr><w:b/><w:color w:val="173B61"/><w:sz w:val="32"/></w:rPr>':'<w:rPr><w:sz w:val="22"/></w:rPr>')+`<w:t xml:space="preserve">${esc(s)}</w:t></w:r></w:p>`).join('')+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440"/></w:sectPr></w:body></w:document>';}
export async function pack(input, {scope='full', entry='00_START_HERE.md'}={}) {
  need(globalThis.crypto?.subtle,'Web Crypto unavailable; use HTTPS or localhost.');
  need(/^[A-Za-z0-9._-]{1,64}$/.test(scope) && entry.endsWith('.md'),'Invalid scope or entry');safePath(entry);
  const entries=input.map(([name,data])=>[safePath(name),data]);
  need(entries.length>0 && entries.length<=10000,'Select 1–10,000 files.');
  validatePaths(entries.map(x=>x[0]));
  let total=entries.reduce((s,x)=>s+x[1].length,0);need(total<=p.limit,'Selection exceeds 50 MiB.');
  entries.sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0);
  if(!entries.some(x=>x[0]===entry))entries.push([entry,text('# Project index\n\nRead only files relevant to the user request.\n\n'+entries.map(([n,d])=>`- ${n} (${d.length} bytes)`).join('\n')+'\n')]);
  validatePaths(entries.map(x=>x[0]));need(entries.length<=10000,'Too many files including index');decode(entries.find(x=>x[0]===entry)[1]);
  total=entries.reduce((s,x)=>s+x[1].length,0);need(total>0&&total<=p.limit,'Payload exceeds size limits.');
  const raw=await zip(entries,true);need(raw.length<=p.maxBundle,'Archive too large.');
  const sha=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',raw)),b=>b.toString(16).padStart(2,'0')).join('');
  const meta={spec:'docxllm/1.0',created_at:new Date().toISOString().replace(/\.\d{3}Z$/,'Z'),scope,files:entries.length,payload_size:raw.length,uncompressed_size:total,sha256:sha,entry_point:entry};
  const bundle=await zip([['[Content_Types].xml',text(p.ct)],['_rels/.rels',text(p.rels)],['word/document.xml',text(documentXML(meta))],['docxllm/meta.json',text(JSON.stringify(meta,null,2))],['docxllm/payload.zip',raw]]);
  need(bundle.length<=p.maxBundle,'Bundle too large.');
  return {bundle,meta,manifestBytes:text(manifestLines(meta).join('\n')).length};
}
