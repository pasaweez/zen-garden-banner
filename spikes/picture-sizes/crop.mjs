import fs from 'node:fs';
import * as M from './garden.js';
import {FULL,EXAMPLE} from './profiles.mjs';
import * as P from './png.mjs';
const o={...M.DEF,river:true,lantern:true},v={w:1201,h:629,c:4,mode:'extend'};
const b=Buffer.from(await M.gif(FULL,o,'light',null,120,v));fs.writeFileSync(new URL('out/crop.gif',import.meta.url),b);
P.save('out/crop-render.png',P.render(FULL,o,'light',v));
let i=13+3*64,n=0,bad=0;while(b[i]!==0x3B){if(b[i]===0x21){i+=2;while(b[i])i+=b[i]+1;i++}else if(b[i]===0x2C){const r=k=>b.readUInt16LE(i+k);if(r(1)+r(5)>1201||r(3)+r(7)>629)bad++;n++;i+=11;while(b[i])i+=b[i]+1;i++}else throw Error('bad byte '+i)}
console.log('header',b.readUInt16LE(6),b.readUInt16LE(8),'images',n,'out of bounds',bad);
for(const [k,u] of [['cone',FULL],['empty',{...EXAMPLE,repos:[]}]])P.save(`out/b2x-${k}.png`,P.render(u,{...M.DEF,cone:true},'light',{w:1080,h:1080,c:6,mode:'layout'}));
