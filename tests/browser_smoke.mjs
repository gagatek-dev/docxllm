import {pack} from '../web/packer.js';
import {writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const out=process.argv[2];if(!out)throw new Error('Output path required');
const enc=new TextEncoder();
const entries=[['src/żółć.txt',enc.encode('Hello world. '.repeat(300))],['binary.dat',new Uint8Array([0,1,255])]];
const result=await pack(entries);assert.equal(result.meta.files,3);await writeFile(out,result.bundle,{flag:'wx'});
await assert.rejects(()=>pack([['../escape',enc.encode('x')]]));await assert.rejects(()=>pack([['A/x',enc.encode('x')],['a/y',enc.encode('y')]]));
console.log('Browser core passed; verify output with Python.');
