import zlib from 'node:zlib';import fs from 'node:fs';
import * as M from './garden.js';
export const img=(w,h,fill=[128,128,128])=>{const d=Buffer.alloc(w*h*3);for(let i=0;i<d.length;i+=3)d.set(fill,i);return{w,h,d}};
export function encode({w,h,d}){const crc=b=>zlib.crc32(b),chunk=(t,b)=>{const l=Buffer.alloc(4),c=Buffer.alloc(4),x=Buffer.concat([Buffer.from(t),b]);l.writeUInt32BE(b.length);c.writeUInt32BE(crc(x));return Buffer.concat([l,x,c])};
 const hd=Buffer.alloc(13);hd.writeUInt32BE(w,0);hd.writeUInt32BE(h,4);hd[8]=8;hd[9]=2;const raw=Buffer.alloc((w*3+1)*h);
 for(let y=0;y<h;y++)d.copy(raw,y*(w*3+1)+1,y*w*3,(y+1)*w*3);
 return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',hd),chunk('IDAT',zlib.deflateSync(raw)),chunk('IEND',Buffer.alloc(0))])}
export const save=(name,i)=>{const b=encode(i);fs.writeFileSync(new URL(name,import.meta.url),b);return b.length};
export function render(u,o,theme,v){const G=M.garden(u,o,v),V=M.view(o,v),a=G.frame(0,theme==='dark'),pal=M.palette(theme,o),p=img(V.outW,V.outH);
 for(let y=0;y<V.outH;y++)for(let x=0;x<V.outW;x++)p.d.set(pal[a[(y/V.c|0)*G.W+(x/V.c|0)]],(y*V.outW+x)*3);return p}
export const crop=(s,x0,y0,w,h)=>{const p=img(w,h);for(let y=0;y<h;y++)s.d.copy(p.d,y*w*3,((y0+y)*s.w+x0)*3,((y0+y)*s.w+x0+w)*3);return p};
export const nearest=(s,w,h)=>{const p=img(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=((y*s.h/h|0)*s.w+(x*s.w/w|0))*3;s.d.copy(p.d,(y*w+x)*3,i,i+3)}return p};
export const bilinear=(s,w,h)=>{const p=img(w,h),C=(v,m)=>Math.max(0,Math.min(m-1,v));for(let y=0;y<h;y++){const fy=(y+.5)*s.h/h-.5,y0=Math.floor(fy),ty=fy-y0;for(let x=0;x<w;x++){const fx=(x+.5)*s.w/w-.5,x0=Math.floor(fx),tx=fx-x0;
 for(let c=0;c<3;c++){const g=(X,Y)=>s.d[(C(Y,s.h)*s.w+C(X,s.w))*3+c];p.d[(y*w+x)*3+c]=Math.round((g(x0,y0)*(1-tx)+g(x0+1,y0)*tx)*(1-ty)+(g(x0,y0+1)*(1-tx)+g(x0+1,y0+1)*tx)*ty)}}}return p};
export const area=(s,w,h)=>{const p=img(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const x0=x*s.w/w|0,x1=Math.max(x0+1,(x+1)*s.w/w|0),y0=y*s.h/h|0,y1=Math.max(y0+1,(y+1)*s.h/h|0),t=[0,0,0];for(let Y=y0;Y<y1;Y++)for(let X=x0;X<x1;X++)for(let c=0;c<3;c++)t[c]+=s.d[(Y*s.w+X)*3+c];for(let c=0;c<3;c++)p.d[(y*w+x)*3+c]=t[c]/((x1-x0)*(y1-y0))}return p};
export const blit=(d,s,x0,y0)=>{for(let y=0;y<s.h;y++)s.d.copy(d.d,((y0+y)*d.w+x0)*3,y*s.w*3,(y+1)*s.w*3)};
const F={A:'010101111101101',B:'110101110101110',C:'011100100100011',D:'110101101101110',E:'111100110100111',F:'111100110100100',G:'011100101101011',H:'101101111101101',I:'111010010010111',J:'001001001101010',K:'101101110101101',L:'100100100100111',M:'101111111101101',N:'110101101101101',O:'010101101101010',P:'110101110100100',Q:'010101101110011',R:'110101110101101',S:'011100010001110',T:'111010010010010',U:'101101101101111',V:'101101101101010',W:'101101111111101',X:'101101010101101',Y:'101101010010010',Z:'111001010100111',0:'111101101101111',1:'010110010010111',2:'110001010100111',3:'110001010001110',4:'101101111001001',5:'111100110001110',6:'011100110101010',7:'111001010010010',8:'010101010101010',9:'010101011001110',' ':'000000000000000',',':'000000000010100','.':'000000000000010','-':'000000111000000','+':'000010111010000','=':'000111000111000',':':'000010000010000','/':'001001010100100'};
export const text=(d,s,x0,y0,k=4,col=[255,255,255])=>{[...s.toUpperCase()].forEach((ch,n)=>{const g=F[ch]||F[' '];for(let i=0;i<15;i++)if(g[i]==='1')for(let y=0;y<k;y++)for(let x=0;x<k;x++){const X=x0+n*4*k+(i%3)*k+x,Y=y0+(i/3|0)*k+y;if(X<d.w&&Y<d.h)d.d.set(col,(Y*d.w+X)*3)}})};
