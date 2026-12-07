import {pack,safePath,excluded} from './packer.js';
const $=id=>document.getElementById(id);let selected=[],busy=false;
const fmt=n=>n.toLocaleString('en-US');
function refresh(){ $('build').disabled=busy||!selected.length||!$('consent').checked; $('folder').disabled=busy;$('files').disabled=busy;$('clear').disabled=busy; }
function select(list,folder){
  try{const included=[], skipped=[];const all=Array.from(list);let root=folder?(all[0]?.webkitRelativePath.split('/')[0]||''):'';
    for(const f of all){let n=folder?f.webkitRelativePath.slice(root.length+1):f.name;n=n.normalize('NFC');safePath(n);if(excluded(n))skipped.push(n);else included.push([n,f]);}
    if(included.length>10000||included.reduce((a,x)=>a+x[1].size,0)>50*1024*1024)throw new Error('Selection exceeds limits.');
    selected=included;$('count').textContent=fmt(included.length);$('size').textContent=fmt(included.reduce((a,x)=>a+x[1].size,0));$('manifest').textContent='—';$('paths').textContent='Included:\n'+included.map(x=>x[0]).join('\n')+'\n\nExcluded:\n'+(skipped.join('\n')||'None');$('message').textContent=selected.length?'Review your selection and confirm authorization.':'No eligible files.';$('consent').checked=false;refresh();
  }catch(e){selected=[];$('count').textContent='0';$('size').textContent='0';$('manifest').textContent='—';$('paths').textContent='Selection rejected.';$('message').textContent=e.message;refresh();}
}
$('folder').addEventListener('change',e=>select(e.target.files,true));$('files').addEventListener('change',e=>select(e.target.files,false));$('clear').onclick=()=>{$('folder').value='';$('files').value='';select([],false);};$('consent').onchange=refresh;
$('build').onclick=async()=>{busy=true;refresh();$('message').textContent='Building and hashing locally…';try{const input=[];for(const [n,f] of selected)input.push([n,new Uint8Array(await f.arrayBuffer())]);const r=await pack(input);$('manifest').textContent=fmt(r.manifestBytes);const url=URL.createObjectURL(new Blob([r.bundle],{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'}));const a=document.createElement('a');a.href=url;a.download='project.llm.docx';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);$('message').textContent=`Created ${fmt(r.bundle.length)} bytes · ${r.meta.files} files. Verify with the CLI before use.`;}catch(e){$('message').textContent=`Error: ${e.message}`;}finally{busy=false;refresh();}};
refresh();
