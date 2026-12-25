import {execFileSync} from 'node:child_process';
const cases=[['840x324 1x (today)',840,324,3,'default'],['840x324 2x',1680,648,6,'extend'],
['1584x396 A',1584,396,3,'extend'],['1584x396 B',1584,396,3,'layout'],['1584x396 2x (3168x792) A',3168,792,6,'extend'],['1584x396 2x (3168x792) B',3168,792,6,'layout'],
['1080x1080 A',1080,1080,3,'extend'],['1080x1080 B',1080,1080,3,'layout'],['1080x1080 B art 2x',1080,1080,6,'layout'],
['1080x1920 A',1080,1920,3,'extend'],['1080x1920 B',1080,1920,3,'layout'],['1080x1920 B art 2x',1080,1920,6,'layout'],
['840x324 all options on',840,324,3,'default','all'],['1080x1920 A all options on',1080,1920,3,'extend','all']];
const med=a=>a.sort((x,y)=>x-y)[1];
console.log('| case | time s | longest gap ms | garden() ms | GIF KB | PNG KB | peak MB |\n|---|---|---|---|---|---|---|');
for(const [n,...a] of cases){const r=[0,1,2].map(()=>JSON.parse(execFileSync('node',[new URL('one.mjs',import.meta.url).pathname,...a.map(String)])));
 const m=k=>med(r.map(x=>x[k]));console.log(`| ${n} | ${(m('ms')/1000).toFixed(2)} | ${m('gap').toFixed(0)} | ${m('g').toFixed(0)} | ${(m('gif')/1000).toFixed(0)} | ${(m('png')/1000).toFixed(0)} | ${(m('rss')/1024).toFixed(0)} |`)}
