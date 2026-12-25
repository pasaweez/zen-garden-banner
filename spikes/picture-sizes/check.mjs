import * as A from './garden.orig.js';
import * as B from './garden.js';
import {EXAMPLE,FULL} from './profiles.mjs';
let ok=true,n=0;
const sets={default:{},all:{river:true,lantern:true,steps:true,checker:true,frame:true,cone:true},check:{rake:'check',season:'winter'},px2:{px:2,river:true,lantern:true},px4:{px:4,frame:true}};
for(const [name,x] of Object.entries(sets))for(const u of [EXAMPLE,FULL])for(const theme of ['light','dark'])for(const frames of name==='default'?[120,1]:[12,1]){
 const o={...A.DEF,...x},a=await A.gif(u,o,theme,null,frames),b=await B.gif(u,o,theme,null,frames);n++;
 if(Buffer.compare(a,b)){ok=false;console.log('DIFF',name,u.label,theme,frames)}}
console.log('identical',ok,'cases',n);
// A: centre of an extended canvas vs the original, no leaves, no frame
for(const [w,h] of [[1584,648],[1080,1080]]){const o={...A.DEF,leaves:0,river:true,lantern:true,steps:true,checker:true};
 const g0=A.garden(FULL,o),g1=B.garden(FULL,o,{w,h,c:3,mode:'extend'}),a=g0.frame(0,false),b=g1.frame(0,false);let d=0,xmax=0,ymax=0,inner=0;
 for(let y=0;y<g0.H;y++)for(let x=0;x<g0.W;x++)if(a[y*g0.W+x]!==b[(y+g1.ky)*g1.W+x+g1.kx]){d++;if(x>12&&y>12)inner++}
 console.log('extend centre mismatch cells',w+'x'+h,d,'of',a.length,'away from top/left edges',inner)}
