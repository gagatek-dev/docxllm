import hashlib
import io
import json
from pathlib import Path
import stat
import subprocess
import sys
import tempfile
import unittest
import warnings
import zipfile

sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'reference'))
import docxllm_pack as d

class FormatTests(unittest.TestCase):
    def setUp(self):
        self.temp=tempfile.TemporaryDirectory(); self.addCleanup(self.temp.cleanup)
        self.root=Path(self.temp.name); self.src=self.root/'src'; self.src.mkdir()
        (self.src/'a.txt').write_bytes(b'hello\x00world')
        (self.src/'folder').mkdir(); (self.src/'folder'/'żółć.txt').write_text('tekst',encoding='utf-8')
        (self.src/'.env').write_text('dummy')
        self.bundle=self.root/'bundle.llm.docx'; self.m=d.pack(self.src,self.bundle)

    def malformed(self, entries=None, change=None, outer_extra=None):
        with zipfile.ZipFile(self.bundle) as z: outer={i.filename:z.read(i) for i in z.infolist()}
        m=json.loads(outer[d.META]); raw=outer[d.PAYLOAD]
        if entries is not None:
            buf=io.BytesIO()
            with warnings.catch_warnings():
                warnings.simplefilter('ignore',UserWarning)
                with zipfile.ZipFile(buf,'w',zipfile.ZIP_DEFLATED) as z:
                    for n,v in entries: z.writestr(n,v)
            raw=buf.getvalue(); m.update(files=len(entries),uncompressed_size=sum(len(v) for _,v in entries),payload_size=len(raw),sha256=hashlib.sha256(raw).hexdigest())
        if change: m.update(change)
        outer[d.META]=json.dumps(m); outer[d.PAYLOAD]=raw; outer['word/document.xml']=d.document_xml(m)
        if outer_extra: outer.update(outer_extra)
        target=self.root/'bad.llm.docx'
        with zipfile.ZipFile(target,'w') as z:
            for k,v in outer.items(): z.writestr(k,v)
        return target

    def reject(self, bundle):
        with self.assertRaises((ValueError,TypeError,zipfile.BadZipFile,RuntimeError,NotImplementedError)):
            d.verify(bundle)
        dest=self.root/'rejected'
        with self.assertRaises((ValueError,TypeError,zipfile.BadZipFile,RuntimeError,NotImplementedError)):
            d.extract(bundle,dest)
        self.assertFalse(dest.exists())

    def test_roundtrip(self):
        m,files=d.verify(self.bundle); self.assertEqual(m,self.m); self.assertNotIn('.env',files)
        self.assertEqual(files['a.txt'],b'hello\x00world')
        dest=self.root/'out'; entry=d.extract(self.bundle,dest)
        self.assertEqual(entry,dest/d.ENTRY)
        self.assertEqual({p.relative_to(dest).as_posix():p.read_bytes() for p in dest.rglob('*') if p.is_file()},files)
        with self.assertRaises(d.BundleError): d.extract(self.bundle,dest)

    def test_bad_digest(self): self.reject(self.malformed(change={'sha256':'0'*64}))
    def test_bad_count(self): self.reject(self.malformed(change={'files':self.m['files']+1}))
    def test_bad_size(self): self.reject(self.malformed(change={'uncompressed_size':1}))
    def test_size_ceiling(self): self.reject(self.malformed(change={'uncompressed_size':d.LIMIT+1}))
    def test_payload_size(self): self.reject(self.malformed(change={'payload_size':1}))
    def test_bad_version(self): self.reject(self.malformed(change={'spec':'docxllm/2.0'}))
    def test_bad_timestamp(self): self.reject(self.malformed(change={'created_at':'2026-99-99T00:00:00Z'}))
    def test_missing_entry(self): self.reject(self.malformed(change={'entry_point':'missing.md'}))
    def test_unsafe_entry(self): self.reject(self.malformed(change={'entry_point':'../x.md'}))
    def test_unexpected_outer_part(self): self.reject(self.malformed(outer_extra={'word/vbaProject.bin':b'dummy'}))
    def test_external_relationship(self): self.reject(self.malformed(outer_extra={'_rels/.rels':d.RELS.replace('Target="docxllm/meta.json"','TargetMode="External" Target="https://example.invalid"')}))
    def test_changed_notice(self): self.reject(self.malformed(outer_extra={'word/document.xml':'not the canonical notice'}))
    def test_unsafe_paths(self):
        for name in ['../escape','/absolute','C:/drive','a\\b','a//b','a/./b','NUL.txt','a.','x\x01']:
            with self.subTest(name=name): self.reject(self.malformed([(d.ENTRY,b'index'),(name,b'x')]))
    def test_duplicate(self): self.reject(self.malformed([(d.ENTRY,b'x'),(d.ENTRY,b'y')]))
    def test_case_collision(self): self.reject(self.malformed([(d.ENTRY,b'x'),('A/a.txt',b'x'),('a/b.txt',b'x')]))
    def test_file_directory_conflict(self): self.reject(self.malformed([(d.ENTRY,b'x'),('a',b'x'),('a/b',b'x')]))
    def test_symlink(self):
        i=zipfile.ZipInfo('link'); i.create_system=3; i.external_attr=(stat.S_IFLNK|0o777)<<16
        self.reject(self.malformed([(d.ENTRY,b'x'),(i,b'outside')]))
    def test_explicit_dir(self): self.reject(self.malformed([(d.ENTRY,b'x'),('directory/',b'')]))
    def test_non_utf8_entry(self): self.reject(self.malformed([(d.ENTRY,b'\xff')]))
    def test_optimized_cli_rejects_bad_bundle(self):
        p=self.malformed(change={'sha256':'0'*64})
        r=subprocess.run([sys.executable,'-O',str(Path(d.__file__)),'verify',str(p)],capture_output=True)
        self.assertNotEqual(r.returncode,0)
    def test_output_inside_source(self):
        with self.assertRaises(d.BundleError): d.pack(self.src,self.src/'output.llm.docx')

if __name__=='__main__': unittest.main()
