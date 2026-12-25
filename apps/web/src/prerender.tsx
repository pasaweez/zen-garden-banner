import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { renderToString } from 'react-dom/server';
import { createMemoryHistory, RouterProvider } from '@tanstack/react-router';
import { makeRouter } from './router.ts';
import { LOCALES } from './i18n.ts';
const base='https://example.com',path=(l:string)=>l==='en'?'/':`/${l}/`,tpl=readFileSync('dist/index.html','utf8');
for(const l of LOCALES){const router=makeRouter(createMemoryHistory({initialEntries:[path(l)]}));await router.load();
 const body=renderToString(<RouterProvider router={router}/>);
 const head=[...LOCALES.map(x=>`<link rel="alternate" hreflang="${x}" href="${base+path(x)}">`),`<link rel="alternate" hreflang="x-default" href="${base}/">`,`<link rel="canonical" href="${base+path(l)}">`].join('');
 mkdirSync(`dist${path(l)}`,{recursive:true});writeFileSync(`dist${path(l)}index.html`,tpl.replace('lang="en"',`lang="${l}"`).replace('<!--head-->',()=>head).replace('<!--app-->',()=>body));}
