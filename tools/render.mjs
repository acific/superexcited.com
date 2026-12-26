// node tools/render.mjs  → rewrites public/img/*.webp from tools/render.html (needs Google Chrome)
import {execFileSync} from 'node:child_process';import {writeFileSync,mkdtempSync} from 'node:fs';import {tmpdir} from 'node:os';import {join,dirname} from 'node:path';import {fileURLToPath} from 'node:url';
const here=dirname(fileURLToPath(import.meta.url));
const chrome=process.env.CHROME||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const html=execFileSync(chrome,['--headless=new','--disable-gpu','--user-data-dir='+mkdtempSync(join(tmpdir(),'se-')),'--dump-dom','file://'+join(here,'render.html')],{maxBuffer:1e9,stdio:['ignore','pipe','ignore'],timeout:90000}).toString();
const m=html.match(/<pre id="out">@@(.*?)@@/s);if(!m)throw Error('render failed');
for(const[k,v]of Object.entries(JSON.parse(m[1])))writeFileSync(join(here,'../public/img',k+'.webp'),Buffer.from(v.split(',')[1],'base64'));
console.log('ok');
