import fs from 'node:fs';
const f=new URL('garden.js',import.meta.url);let t=fs.readFileSync(f,'utf8');
const rep=(a,b,tag='A')=>{if(!t.includes(a))throw Error('missing '+a);t=t.replace(a,()=>b)};
// layout box vs canvas
rep(`export function garden(u,o){
 const who=u.label,px=o.px,W=Math.floor(FW/px),H=Math.floor(FH/px),N=W*H,g=o.gap;`,
`// v: {w,h} output size, c output pixels per cell, mode 'extend'|'layout'. No v = today's picture.
export function view(o,v={}){const px=o.px,c=v.c||px,outW=v.w||Math.floor(FW/px)*c,outH=v.h||Math.floor(FH/px)*c,W=Math.ceil(outW/c),H=Math.ceil(outH/c),cw=W*px,ch=H*px,B=v.mode==='layout',LW=B?cw:FW,LH=B?ch:FH,kx=B?0:Math.max(0,Math.floor((W-Math.floor(FW/px))/2)),ky=B?0:Math.max(0,Math.floor((H-Math.floor(FH/px))/2));
 return{px,c,outW,outH,W,H,cw,ch,LW,LH,kx,ky,area:v.w?cw*ch/(FW0*FH0):1}}
export function garden(u,o,v){
 const who=u.label,{px,W,H,cw,ch,LW:FW,LH:FH,kx,ky,area}=view(o,v),N=W*H,g=o.gap,ox=kx*px,oy=ky*px,sx=FW/FW0,sy=FH/FH0;`);
rep(`export const FW=840,`,`const FW0=840,FH0=324;\nexport const FW=840,`);
// B: move absolute positions in proportion
rep(`[s.x,s.y]=SITES[k];return}`,`[s.x,s.y]=[SITES[k][0]*sx,SITES[k][1]*sy];return}`,'B');
rep(`Math.hypot(x-310,y-175)`,`Math.hypot(x-310*sx,y-175*sy)`,'B');
rep(`const rv=y=>400+24*`,`const rv=y=>400*sx+24*`,'B');
rep(`const x=196+a*s,`,`const x=Math.round(196*sx)+a*s,`,'B');
rep(`free(34,q,440,FW-40,`,`free(34,q,440*sx,FW-40,`,'B');
rep(`o.river?440:150,FW-60`,`(o.river?440:150)*sx,FW-60`,'B');
rep(`for(let k=0;k<11;k++){const x=30+k*37,`,`for(let k=0,n=Math.max(1,Math.round(11*sx));k<n;k++){const x=30+k*37,`,'B');
rep(`(o.checker&&x>180&&x<370)`,`(o.checker&&x>196*sx-16&&x<196*sx+174)`,'B');
// cells cover the canvas; x,y are layout coordinates
rep(`const cell=(fn)=>{for(let j=0,i=0;j<H;j++)for(let k=0;k<W;k++,i++)fn(i,(k+.5)*px,(j+.5)*px,k,j,(BAY[j&7][k&7]+.5)/64)};`,
`const cell=(fn)=>{for(let j=-ky,i=0;j<H-ky;j++)for(let k=-kx;k<W-kx;k++,i++)fn(i,(k+.5)*px,(j+.5)*px,k,j,(BAY[j&7][k&7]+.5)/64)};`);
rep(`case'check':return((x/36|0)+(y/36|0))%2?m(x%36+4):m(y%36+4);`,`case'check':return(Math.floor(x/36)+Math.floor(y/36))&1?m((x%36+36)%36+4):m((y%36+36)%36+4);`);
// frame belongs to the canvas edges
rep(`if(o.frame){if(y<14)put(i,24,y>14-px?P.tile:(x%12<px?P.tile:P.tile+1));if(y>FH-24){hgt[i]=0;put(i,10,y<FH-24+px?P.wood:((y-FH+24)%8<px)?P.wood:(hash('w'+(cx/9|0)+'.'+(y/8|0))%3?P.wood+1:P.wood+2))}}`,
`if(o.frame){const X=x+ox,Y=y+oy,fx=cx+kx;if(Y<14)put(i,24,Y>14-px?P.tile:(X%12<px?P.tile:P.tile+1));if(Y>ch-24){hgt[i]=0;put(i,10,Y<ch-24+px?P.wood:((Y-ch+24)%8<px)?P.wood:(hash('w'+(fx/9|0)+'.'+(Y/8|0))%3?P.wood+1:P.wood+2))}}`);
// shadows index the raw grid
rep(`const X=Math.round(cx+LX*n*1.15),Y=Math.round(cy+LY*n*1.15);`,`const X=Math.round(cx+LX*n*1.15)+kx,Y=Math.round(cy+LY*n*1.15)+ky;`);
// leaves over the whole canvas, same density
rep(`nl=o.season==='winter'?fresh*5:fresh,`,`nl=Math.round((o.season==='winter'?fresh*5:fresh)*area),`);
rep(`({x:lq()*FW,y:lq()*FH,`,`({x:lq()*cw,y:lq()*ch,`);
rep(`[...Array(o.season==='winter'?0:fresh*2)]`,`[...Array(o.season==='winter'?0:Math.round(fresh*2*area))]`);
rep(`const c=(lamp.y/px|0)*W+(lamp.x/px|0);`,`const c=((lamp.y/px|0)+ky)*W+(lamp.x/px|0)+kx;`);
rep(`return{W,H,px,S,`,`return{W,H,px,kx,ky,S,`);
// gif: exact output size, c output pixels per cell
rep(`export async function gif(u,o,theme,tick,frames=LOOP*FPS){const G=garden(u,o),s=G.px,W=G.W*s,H=G.H*s,`,`export async function gif(u,o,theme,tick,frames=LOOP*FPS,v){const G=garden(u,o,v),{c:s,outW:W,outH:H}=view(o,v),`);
rep(`const w=(x1-x0+1)*s,h=(y1-y0+1)*s,`,`const w=Math.min(W,(x1+1)*s)-x0*s,h=Math.min(H,(y1+1)*s)-y0*s,`);
fs.writeFileSync(f,t);
// B: keep moss inside the canvas too
rep(`const lo=(c,e)=>Math.min(...A.map(s=>s[c]-s.r*1.2))-e,hi=(c,e)=>Math.max(...A.map(s=>s[c]+s.r*1.2))-e;`,
`const pad=s=>v&&v.mode==='layout'?Math.max(s.r*1.2,Math.max(s.a,s.b)+s.m*1.4):s.r*1.2;const lo=(c,e)=>Math.min(...A.map(s=>s[c]-pad(s)))-e,hi=(c,e)=>Math.max(...A.map(s=>s[c]+pad(s)))-e;`,'B');
fs.writeFileSync(f,t);
