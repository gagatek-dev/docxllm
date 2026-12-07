#!/usr/bin/env python3
"""Reproducible content-only baseline; no provider API calls or credentials."""
import argparse
import json
from pathlib import Path
import sys
import tempfile
import xml.etree.ElementTree as ET
import zipfile
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'reference'))
import docxllm_pack as d


def measure(source, encoding=None):
    with tempfile.TemporaryDirectory() as tmp:
        bundle=Path(tmp)/'project.llm.docx'
        d.pack(source,bundle); m,files=d.verify(bundle)
        with zipfile.ZipFile(bundle) as z:
            root=ET.fromstring(z.read('word/document.xml'))
        ns={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
        l0='\n'.join(t.text or '' for t in root.findall('.//w:t',ns))
        l1=files[m['entry_point']].decode('utf-8')
        baseline='\n'.join(f'--- {n} ---\n{v.decode("utf-8")}' for n,v in sorted(files.items()))
        chosen=next((v.decode('utf-8') for n,v in sorted(files.items()) if n.endswith('.py')), '')
        texts={'flat_all_text':baseline,'l0':l0,'l0_l1':l0+'\n'+l1,'l0_l1_one_source':l0+'\n'+l1+'\n'+chosen}
        metrics={k:len(v.encode('utf-8')) for k,v in texts.items()}
        result={'files':m['files'],'payload_zip_bytes':m['payload_size'],'uncompressed_bytes':m['uncompressed_size'],'bundle_bytes':bundle.stat().st_size,'utf8_bytes':metrics,
                'l0_byte_reduction_percent':round(100*(1-metrics['l0']/metrics['flat_all_text']),3)}
        if encoding:
            import tiktoken
            enc=tiktoken.get_encoding(encoding); tokens={k:len(enc.encode_ordinary(v)) for k,v in texts.items()}
            result.update(tokenizer=encoding,tokens=tokens,l0_token_reduction_percent=round(100*(1-tokens['l0']/tokens['flat_all_text']),3))
        return result


def main():
    p=argparse.ArgumentParser(description=__doc__); p.add_argument('--encoding',help='Optional tiktoken encoding (e.g. o200k_base)'); p.add_argument('--source',type=Path,help='Optional UTF-8-only project directory'); args=p.parse_args()
    if args.source: print(json.dumps(measure(args.source,args.encoding),indent=2)); return
    with tempfile.TemporaryDirectory() as t:
        s=Path(t); (s/'00_START_HERE.md').write_text('# Synthetic benchmark\nInspect module_000.py only for the sample task.\n',encoding='utf-8')
        # Deterministic generated Python corpus. Not a real-world performance benchmark.
        for module in range(80):
            lines=[f'"""Synthetic module {module}."""','']
            for fn in range(30):
                lines += [f'def compute_{module}_{fn}(value: int) -> int:',f'    """Apply transform {module}:{fn}."""',f'    return (value * {module+fn+1} + {fn}) % {997+module}','']
            (s/f'module_{module:03d}.py').write_bytes('\n'.join(lines).encode('utf-8'))
        print(json.dumps(measure(s,args.encoding),indent=2))

if __name__=='__main__': main()
