import { createRequire } from 'node:module'; import http from 'node:http'; import {readFileSync,existsSync,statSync} from 'node:fs'; import {createHash} from 'node:crypto';
import * as G from '../../../garden.js';
const {chromium,webkit}=createRequire(import.meta.url)('@playwright/test');
const U={label:'demo',age:4,active:120,repos:[{name:'a',stars:5,commits:200,born:700,push:3,lang:'TypeScript'},{name:'b',stars:1,commits:40,born:300,push:50,lang:'Go'}]};
let t=performance.now(); const n=await G.gif(U,{...G.DEF},'light',null,120); console.log('node',n.length,createHash('sha256').update(n).digest('hex').slice(0,12),Math.round(performance.now()-t)+'ms');
const csp="default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' blob:; connect-src 'self'; font-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'";
const s=http.createServer((q,r)=>{let p=import.meta.dirname+'/dist'+new URL(q.url,'http://x').pathname;if(existsSync(p)&&statSync(p).isDirectory())p+='/index.html';if(!existsSync(p))return r.writeHead(404).end();r.writeHead(200,{'content-type':p.endsWith('.js')?'text/javascript':p.endsWith('.css')?'text/css':'text/html','content-security-policy':csp}).end(readFileSync(p))}).listen(4823,'127.0.0.1');
for(const [name,b] of [['chromium',chromium],['webkit',webkit]]){let br;try{br=await b.launch()}catch(e){console.log(name,'not available:',e.message.split('\n')[0]);continue}
 const p=await br.newPage();const errs=[];p.on('console',m=>['error','warning'].includes(m.type())&&errs.push(m.text().slice(0,200)));p.on('pageerror',e=>errs.push(e.message.slice(0,300)));
 for(const l of ['/','/th/','/ja/']){let js=0;const f=async r=>{if(r.url().endsWith('.js'))js++};p.on('response',f);await p.goto('http://127.0.0.1:4823'+l+'?u=pasaweez&o=season%3Dautumn',{waitUntil:'networkidle'});p.off('response',f);console.log(name,l,await p.locator('h1').textContent(),'|',await p.locator('#count').textContent(),'| js files',js)}
 await p.goto('http://127.0.0.1:4823/?u=pasaweez&o=season%3Dautumn',{waitUntil:'networkidle'});await p.getByText('ไทย',{exact:false}).first().click();await p.waitForFunction(()=>document.querySelector('h1').textContent.includes('สวนเซน'),null,{timeout:5000});console.log(name,'switch ->',p.url(),'html lang',await p.locator('html').getAttribute('lang'));
 await p.click('#go');await p.waitForFunction(()=>document.querySelector('#out').textContent,null,{timeout:30000});console.log(name,'gif',await p.locator('#out').textContent());
 console.log(name,'errors',errs);await br.close()}
s.close();
