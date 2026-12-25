import fs from 'node:fs';
import {DEF} from './garden.js';
import {EXAMPLE as S,FULL} from './profiles.mjs';
import * as P from './png.mjs';
fs.mkdirSync(new URL('out/',import.meta.url),{recursive:true});
const all={...DEF,river:true,frame:true,lantern:true,steps:true,checker:true};
const canv=[['linkedin',1584,396,3],['square',1080,1080,3],['tall',1080,1920,3],['card',1200,630,3]];
const cases=[['full',FULL,DEF,'light'],['sparse',S,DEF,'light'],['all-on',FULL,all,'light'],['dark',FULL,all,'dark']];
const R={},sizes=[];
const run=(key,u,o,th,v)=>{const p=P.render(u,o,th,v),n=P.save(`out/${key}.png`,p);sizes.push([key,p.w+'x'+p.h,n]);R[key]=p};
for(const [cn,w,h,c] of canv)for(const m of['extend','layout'])for(const [k,u,o,th] of cases)run(`${cn}-${k}-${m}`,u,o,th,{w,h,c,mode:m});
for(const [cn,w,h] of canv.slice(1,3))for(const [k,u,o,th] of cases)run(`${cn}-${k}-layout2`,u,o,th,{w,h,c:6,mode:'layout'});
run('card-full-extend-c4',FULL,DEF,'light',{w:1200,h:630,c:4,mode:'extend'});
fs.writeFileSync(new URL('out/png-sizes.json',import.meta.url),JSON.stringify(sizes));
// layout sheet: one row per canvas and case
const BW=640,BH=520,rows=[];
for(const [cn,w,h] of canv)for(const k of['full','sparse','all-on',...(cn==='linkedin'?['dark']:[])]){
 const cols=[[`${cn}-${k}-extend`,'A EXTEND 1X'],[`${cn}-${k}-layout`,'B LAYOUT 1X']];if(cn==='square'||cn==='tall')cols.push([`${cn}-${k}-layout2`,'B LAYOUT 2X']);
 const f=Math.min(BW/w,BH/h),tw=Math.round(w*f),th=Math.round(h*f);rows.push({label:`${cn} ${w}x${h} ${k}`,cols,tw,th})}
function sheet(name,rs){const W=3*(BW+16)+16,H=rs.reduce((t,r)=>t+r.th+40,16),s=P.img(W,H,[90,40,90]);let y=16;
 for(const r of rs){r.cols.forEach(([key,l],n)=>{const x=16+n*(BW+16);P.text(s,`${l} - ${r.label}`,x,y,3);P.blit(s,P.area(R[key],r.tw,r.th),x,y+22)});y+=r.th+40}P.save(name,s)}
sheet('sheet-layout.png',rows);
sheet('out/s-banner.png',rows.filter(r=>/linkedin|card/.test(r.label)));sheet('out/s-sq.png',rows.filter(r=>/square/.test(r.label)));sheet('out/s-tall.png',rows.filter(r=>/tall/.test(r.label)));
// sharpness: same composition covering 1584x396 (centre crop), then the same art region from each
const cover=p=>P.crop(p,(p.w-1584)>>1,(p.h-396)>>1,1584,396);
const today=P.render(FULL,DEF,'light');
const up=Math.max(1584/840,396/324);
const V=[['1 today 840x324 stretched smooth 1.89x',cover(P.bilinear(today,1584,Math.round(324*up))),up],
 ['2 whole 2x, px=3',cover(P.render(FULL,DEF,'light',{c:6})),2],
 ['3 px=2, 2x',cover(P.render(FULL,{...DEF,px:2},'light',{c:4})),2],
 ['4 px=1, 2x',cover(P.render(FULL,{...DEF,px:1},'light',{c:2})),2]];
V.forEach(([,p],i)=>P.save(`out/sharp-${i+1}.png`,p));
// art region around the stone at (494,120)
const AW=130,AH=80,AX=430,AY=80,CW=780,CH=480,s=P.img(2*(CW+16)+16,2*(CH+40)+16+4*(396/2+40),[90,40,90]);
V.forEach(([l,p,z],i)=>{const x0=Math.round(AX*z-((840*z-1584)/2)),y0=Math.round(AY*z-((324*z-396)/2)),c=P.crop(p,x0,y0,Math.round(AW*z),Math.round(AH*z));
 const x=16+(i%2)*(CW+16),y=16+(i>>1)*(CH+40);P.text(s,l,x,y,4);P.blit(s,P.nearest(c,CW,CH),x,y+24)});
let y=16+2*(CH+40);V.forEach(([l,p])=>{P.text(s,l+' - whole cover, shown at half size',16,y,4);P.blit(s,P.area(p,792,198),16,y+24);y+=238});
P.save('sheet-sharpness.png',s);
console.log('ok',sizes.length);
