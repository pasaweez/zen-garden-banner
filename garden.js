// Draws the garden. Runs the same in the browser and in Node.
export const FW=840,FH=324,LOOP=12,FPS=10,TAU=Math.PI*2,T_CLEAR=63;
export const DEF={rake:'auto',gap:12,rings:'auto',max:15,size:100,shape:'rock',moss:100,shrub:true,cone:false,river:false,lantern:false,steps:false,checker:false,frame:false,season:'summer',leaves:100,bg:'sand',px:3,salt:0};
const hash=s=>{let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}h^=h>>>13;h=Math.imul(h,0x5bd1e995);return(h^h>>>15)>>>0};
const rng=s=>{let a=hash(s);return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
let BAY=[[0]];while(BAY.length<8){const n=BAY.length;BAY=[...Array(2*n)].map((_,y)=>[...Array(2*n)].map((_,x)=>4*BAY[y%n][x%n]+[[0,2],[3,1]][y/n|0][x/n|0]))}
// palette slots
const P={sand:0,groove:1,st:2,moss:7,shrub:10,flower:13,wood:14,tile:17,river:19,riverL:20,leafA:21,leafB:22,shSand:23,shGroove:24,shMoss:25,glow:26,glowG:27,lamp:28,riverH:29,cone:30};
const PAL={
light:{base:['#ebe5d8','#cdc4b1','#46484a','#66686a','#87898a','#a9aba9','#c9cac5','#55703a','#6f8c4a','#8da862','#35542f','#4f7440','#719659','#4f7440','#6b4a33','#8c6546','#a67c57','#4d5359','#747b81','#d9d5cc','#b3b0a8','#c0562f','#d98a3d','#c9c1b0','#aea48f','#46602f'],glow:'#ebe5d8',glowG:'#cdc4b1',lamp:'#f7e3a6',riverH:'#f4f2ec',cone:['#bfb5a0','#d8d0bf','#f3eee3']},
dark:{base:['#1a2029','#303a48','#262b33','#3d444e','#59626d','#7d8791','#a7b0b6','#24382b','#335040','#4a6b52','#16271f','#24402f','#385c43','#24402f','#2c221c','#43342a','#5a473a','#20262e','#38414c','#161c26','#2d3a4c','#8c4a35','#a87442','#12161d','#222934','#1a2a20'],glow:'#4b3f2c',glowG:'#7a6338',lamp:'#ffd98a',riverH:'#5d7893',cone:['#252c37','#3d4756','#697585']}};
const SEAS={spring:{light:{flower:'#e58fae',leafA:'#eeb3c6',leafB:'#d97f9f'},dark:{flower:'#a86280',leafA:'#c78fa5',leafB:'#94596f'}},summer:{light:{leafA:'#7c9a4d',leafB:'#5b7a38'},dark:{leafA:'#5c7f5a',leafB:'#41603f'}},
autumn:{light:{shrub:['#8a3f22','#b8602e','#d58c42'],flower:'#c9482b'},dark:{shrub:['#3d2219','#653a26','#8c5a36'],flower:'#8a3b2a'}},
winter:{light:{shrub:['#5a7566','#b9c6c6','#fbfbf8'],flower:'#fbfbf8',leafA:'#ffffff',leafB:'#ffffff',moss:['#8b9c86','#c2ccc0','#f2f3ee']},dark:{shrub:['#22333a','#66788a','#b9c6d2'],flower:'#b9c6d2',leafA:'#cfd9e2',leafB:'#9fb0bf',moss:['#33443f','#5f7277','#93a3ad']}}};
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
export function palette(theme,o){
 const q=PAL[theme],c=q.base.slice(),s=SEAS[o.season][theme]||{};
 if(o.bg==='github'){const g=theme==='light'?['#ffffff','#dde1e6','#e9ecef','#c3c9d0']:['#0d1117','#2b3645','#080b10','#1b2330'];c[0]=g[0];c[1]=g[1];c[P.shSand]=g[2];c[P.shGroove]=g[3]}
 for(const k of['shrub','moss'])if(s[k])s[k].forEach((v,i)=>c[P[k]+i]=v);for(const k of['flower','leafA','leafB'])if(s[k])c[P[k]]=s[k];
 const out=c.map(rgb);
 out.push(rgb(theme==='light'?c[0]:q.glow),rgb(theme==='light'?c[1]:q.glowG),rgb(q.lamp),rgb(q.riverH),...q.cone.map(rgb));while(out.length<64)out.push([0,0,0]);return out}
const SITES=[[95,157],[649,231],[295,50],[494,120],[604,93]];
export const BANNER={w:FW,h:FH};
// A picture of w x h output pixels, with the whole garden in the middle. c: output pixels for one garden pixel. W, H: garden pixels,
// where the last one may be cut. ox, oy: garden pixels of plain sand before the garden.
export function view(o,{w,h}=BANNER){const px=o.px,c=Math.floor(Math.min(w/FW,h/FH)*px),W=Math.ceil(w/c),H=Math.ceil(h/c);
 return{c,W,H,ox:Math.floor((W-FW/px)/2),oy:Math.floor((H-FH/px)/2)}}
export function garden(u,o,size){
 const who=u.label,px=o.px,{W,H,ox,oy}=view(o,size),N=W*H,g=o.gap,CW=W*px,CH=H*px,area=CW*CH/(FW*FH);
 let S=u.repos.slice(0,o.max).map(r=>({...r,r:Math.min(30,10+4.3*Math.log10(r.commits))*o.size/100}));
 // each language gets one of the five Ryoan-ji places
 const L=Object.create(null);S.forEach(s=>(L[s.lang]=L[s.lang]||[]).push(s));let G=Object.values(L).sort((a,b)=>b.length-a.length||b.reduce((t,s)=>t+s.r,0)-a.reduce((t,s)=>t+s.r,0));
 if(G.length>5)G=[...G.slice(0,4),G.slice(4).flat()];
 const top=o.frame?26:10,bot=o.frame?34:10;
 G.forEach((A,k)=>{A.sort((a,b)=>b.r-a.r);const R=rng(A[0].name+o.salt),turn=R()*360;
  A.forEach((s,i)=>{const q=rng(s.name+o.salt);s.th=(q()-.5)*1.3;s.a=s.r*(1.1+q()*.25);s.b=s.r*(.78+q()*.17);s.g=k;s.m=Math.min(20,s.born/365*2.4)*o.moss/100;
   if(!i){[s.x,s.y]=SITES[k];return}
   const an=(turn+[0,137,222,60,290,180,330,20,100,250,310,160,200,45][(i-1)%14])*Math.PI/180;let d=A[0].r+s.r;
   for(;;d+=3){s.x=A[0].x+d*Math.cos(an)*1.12;s.y=A[0].y+d*Math.sin(an)*.92;if(A.slice(0,i).every(p=>Math.hypot(p.x-s.x,p.y-s.y)>1.12*(p.r+s.r)))break}});
  const wide=c=>Math.max(...A.map(s=>s[c]+s.r*1.2))-Math.min(...A.map(s=>s[c]-s.r*1.2)),fit=Math.min(1,(FW-20)/wide('x'),(FH-top-bot)/wide('y'));if(fit<1)A.forEach(s=>{s.x*=fit;s.y*=fit;s.r*=fit;s.a*=fit;s.b*=fit});
  const lo=(c,e)=>Math.min(...A.map(s=>s[c]-s.r*1.2))-e,hi=(c,e)=>Math.max(...A.map(s=>s[c]+s.r*1.2))-e;
  const mx=Math.max(0,-lo('x',10))-Math.max(0,hi('x',FW-10)),my=Math.max(0,-lo('y',top))-Math.max(0,hi('y',FH-bot));A.forEach(s=>{s.x+=mx;s.y+=my})});
 S.forEach(s=>{const q=rng(s.name+'f'+o.salt);s.pl=[];const n=o.shape==='round'?16:6+(q()*3|0);for(let i=0;i<n;i++){const t=(i+q()*(o.shape==='round'?.2:.75))/n*TAU;s.pl.push([Math.cos(t),Math.sin(t),o.shape==='round'?.95:.78+q()*.22,o.shape==='round'?1.1:1+q()*2])}
  s.tp=[[q()*.5-.25,q()*.5-.25,.75+q()*.15],[q()*.9-.45,q()*.9-.45,.85+q()*.15]]});
 const empty=!S.length,ng=empty?1:G.length;
 const rings=o.rings==='auto'?(empty?7:2+Math.round(5*u.active/365)):+o.rings;
 const rake=o.rake!=='auto'?o.rake:u.age<1?'line':u.age<5?'wave':u.age<10?'katao':u.age<16?'ajiro':'seigaiha';
 const base=new Uint8Array(N),hgt=new Float32Array(N),kind=new Uint8Array(N),hit=new Int8Array(N).fill(-1),flow=new Float32Array(N).fill(-1);
 // kind: 0 sand 1 groove 2 moss 3 solid object 4 river
 const D=(x,y)=>{let best=1e9,bk=0;const gd=new Float64Array(ng).fill(1e9);
  if(empty){return[Math.hypot(x-310,y-175),0]}
  for(const s of S){const dx=x-s.x,dy=y-s.y,c=Math.cos(s.th),n=Math.sin(s.th),p=dx*c+dy*n,q=dy*c-dx*n,k=Math.hypot(p/s.a,q/s.b)||1e-6,l=Math.hypot(p/s.a/s.a,q/s.b/s.b)||1e-6;
   const far=k<1?(k-1)*s.b:k*(k-1)/l,e=gd[s.g];if(far-s.m*1.35>e+10)continue;// too far to change this group
   const an=Math.atan2(q,p),d=far-s.m*(1+.22*Math.sin(3*an+s.x)+.13*Math.sin(5*an+s.y)),h=Math.max(10-Math.abs(d-e),0)/10;gd[s.g]=Math.min(d,e)-h*h*2.5}
  gd.forEach((d,k)=>{if(d<best){best=d;bk=k}});return[best,bk]};
 const tri=x=>Math.abs((x%1+1)%1*2-1);
 const line=(x,y)=>{const m=v=>((v%g)+g)%g<px;
  switch(rake){case'wave':return m(y+6*Math.sin(x/70*TAU/1.2));case'katao':return m(y+9*Math.abs(Math.sin(x/84*Math.PI)));case'ajiro':return m(y+12*tri(x/48));
  case'check':return Math.floor(x/36)+Math.floor(y/36)&1?m(x-36*Math.floor(x/36)+4):m(y-36*Math.floor(y/36)+4);
  case'seigaiha':{const R=g*2.5;for(let j=Math.ceil((y+R)/(R/2));;j--){const cy=j*R/2,cx=Math.round((x-(j&1)*R)/(2*R))*2*R+(j&1)*R,d=Math.hypot(x-cx,y-cy);if(d<R)return(R-d)%(R/3)<px;if(cy<y-R)return false}}
  default:return m(y)}};
 const rv=y=>400+24*Math.sin(y/FH*TAU*.85+.6);
 const mossIn=(x,y,d,k)=>d<0&&S.some(s=>s.g===k&&s.m>1.5&&Math.hypot(x-s.x,y-s.y)<s.a+s.m*1.6);
 const cell=(fn)=>{for(let j=-oy,i=0;j<H-oy;j++)for(let k=-ox;k<W-ox;k++,i++)fn(i,(k+.5)*px,(j+.5)*px,k,j,(BAY[j&7][k&7]+.5)/64)};
 cell((i,x,y,cx,cy,b)=>{const[d,k]=D(x,y);
  if(mossIn(x,y,d,k)){kind[i]=2;base[i]=P.moss+(d>-px*1.2?0:b>.72?2:b>.2?1:0);return}
  
  if(d<g*rings+px&&rings>0){if(d>=g-px&&(d+px)%g<px||empty&&d<px*1.5)kind[i]=1}else if(line(x,y))kind[i]=1;
  base[i]=kind[i]?P.groove:P.sand;
  if(o.river){const e=x-rv(y);if(Math.abs(e)<27){kind[i]=4;const l=((e%9)+9)%9<px;base[i]=Math.abs(e)>27-px*1.5?(b>.5?P.st+2:P.st+3):l?P.riverL:P.river;if(l&&Math.abs(e)<=27-px*1.5)flow[i]=y/FH+Math.floor(e/9)*.37}}});
 const LX=-.52,LY=-.6,LZ=.61;
 const put=(i,h,c)=>{if(h>=hgt[i]){hgt[i]=h;base[i]=c;kind[i]=3;flow[i]=-1}};
 const ton=(nx,ny,nz,b,n,amp=.9)=>{const l=Math.hypot(nx,ny,nz),v=Math.max(0,(nx*LX+ny*LY+nz*LZ)/l);return Math.max(0,Math.min(n-1,Math.floor(v*n+(b-.5)*amp)))};
 const near=(x,y,r)=>S.every(s=>Math.hypot(s.x-x,s.y-y)>s.r*1.25+s.m+r);
 const spots=[];const free=(r,q,x0,x1,y0,y1)=>{let best=null,bd=-1e9;for(let n=0;n<70;n++){const x=x0+q()*(x1-x0),y=y0+q()*(y1-y0);let d=Math.min(200,...S.map(s=>Math.hypot(s.x-x,s.y-y)-s.r*1.25-s.m),...spots.map(p=>Math.hypot(p.x-x,p.y-y)-p.r));if(o.river)d=Math.min(d,Math.abs(x-rv(y))-27);if(d>bd){bd=d;best={x,y,r}}}if(bd<r+3)return null;spots.push(best);return best};
 const q=rng(who+'deco'+o.salt),yb=FH-(o.frame?30:0),yt=o.frame?18:0;
 if(o.checker){const s=18;for(let a=0;a<9;a++)for(let c=0;c<5;c++){const x=196+a*s,y=yb-8-(c+1)*s;if((a+c)%2||q()<(a+c*1.6)/15||!near(x+9,y+9,10)||(o.river&&Math.abs(x+9-rv(y))<40))continue;cell((i,X,Y,cx,cy,b)=>{if(X>x&&X<x+s-px&&Y>y&&Y<y+s-px){put(i,1.5,b>.55?P.st+4:P.st+3)}})}}
 const cone=o.cone&&free(34,q,440,FW-40,yt+36,yb-36);
 const lamp=o.lantern&&free(17,q,o.river?440:150,FW-60,yt+24,yb-24);
 const shr=[];if(o.shrub){const n=3;for(let k=0;k<n;k++){const r=17+q()*8,edge=k%2?[yt+r*.5,yt+r*.9]:[yb-r*.9,yb-r*.5];const s=free(r,q,k===0?FW*.7:k===1?FW*.35:20,k===0?FW-20:k===1?FW*.9:FW*.6,...edge);if(s){shr.push(s,{x:s.x+r*1.05,y:s.y+(q()-.5)*8,r:r*.72});if(q()>.4)shr.push({x:s.x-r*.95,y:s.y+(q()-.5)*8,r:r*.6})}}}
 if(o.steps){for(let k=0;k<11;k++){const x=30+k*37,y=yb-26+9*Math.sin(k*1.4);if(!near(x,y,10)||(o.river&&Math.abs(x-rv(y))<34)||(o.checker&&x>180&&x<370)||shr.some(s=>Math.hypot(s.x-x,s.y-y)<s.r+12))continue;const a=11+q()*3,b2=8+q()*2,t=q()*3;cell((i,X,Y,cx,cy,b)=>{const p=(X-x)*Math.cos(t)+(Y-y)*Math.sin(t),z=(Y-y)*Math.cos(t)-(X-x)*Math.sin(t),e=Math.hypot(p/a,z/b2);if(e<1)put(i,2,e>.78?P.st+1:b>.7?P.st+2:P.st+3)})}}
 cell((i,x,y,cx,cy,b)=>{
  S.forEach((s,n)=>{const dx=x-s.x,dy=y-s.y;if(dx*dx+dy*dy>s.r*s.r*2.2)return;const c=Math.cos(s.th),z=Math.sin(s.th),p=(dx*c+dy*z)/s.a,v=(dy*c-dx*z)/s.b;let h=1e9,nx=0,ny=0;
   for(const[a,e,o2,sl]of s.pl){const t=(o2-p*a-v*e)*sl;if(t<h){h=t;nx=a*sl;ny=e*sl}}if(h<=0)return;for(const[a,e,o2]of s.tp){const t=o2-p*a-v*e;if(t<h){h=t;nx=a;ny=e}}
   const X=nx*c-ny*z,Y=nx*z+ny*c,crack=((hash(s.name+(Math.floor((p*3+v*7)*2)))&7)===0&&s.r>13)?-.16:0;
   if(h*s.r*.95>=hgt[i])hit[i]=n;put(i,h*s.r*.95,P.st+ton(X,Y,.85+crack*3,b,5))});
  for(const s of shr){const dx=(x-s.x)/s.r,dy=(y-s.y)/s.r,e=dx*dx+dy*dy;if(e<1){const z=Math.sqrt(1-e);put(i,z*s.r*.8,(hash(cx+'.'+cy)%(o.season==='spring'?5:23)===0&&z>.35)?P.flower:P.shrub+ton(dx,dy,z,b,3,1.3))}}
  if(cone){const dx=x-cone.x,dy=y-cone.y,d=Math.hypot(dx,dy);if(d<30)put(i,Math.min(20,(30-d)*1.1),d<11?P.cone+2:P.cone+ton(dx/d,dy/d,.8,b,3,.8))}
  if(lamp){const dx=x-lamp.x,dy=y-lamp.y,a=Math.atan2(dy,dx),sec=Math.round(a/(TAU/6))*TAU/6,d=Math.hypot(dx,dy)*Math.cos(a-sec);if(d<16)put(i,26-d*.6,d<4?P.st+4:Math.abs(d-14.5)<px*.5?P.st:P.st+ton(Math.cos(sec),Math.sin(sec),.8,b,5,.5))}
  if(o.river&&Math.abs(y-FH*.56)<13&&Math.abs(x-rv(FH*.56))<46)put(i,7,Math.abs(y-FH*.56)>13-px?P.st+1:(hash('b'+cx+'.'+cy)%9===0)?P.st+2:P.st+3);
  if(o.frame){const X=x+ox*px,Y=y+oy*px;if(Y<14)put(i,24,Y>14-px?P.tile:(X%12<px?P.tile:P.tile+1));if(Y>CH-24){hgt[i]=0;put(i,10,Y<CH-24+px?P.wood:((Y-CH+24)%8<px)?P.wood:(hash('w'+((cx+ox)/9|0)+'.'+(Y/8|0))%3?P.wood+1:P.wood+2))}}
 });
 // shadows: walk toward the light
 cell((i,x,y,cx,cy)=>{if(kind[i]===3&&hgt[i]>2.5)return;for(let n=1;n<=Math.ceil(30/px);n++){const X=Math.round(cx+LX*n*1.15)+ox,Y=Math.round(cy+LY*n*1.15)+oy;if(X<0||Y<0||X>=W||Y>=H)return;if(hgt[Y*W+X]>n*px*1.25+hgt[i]){if(kind[i]===2)base[i]=P.shMoss;else if(kind[i]===1)base[i]=P.shGroove;else if(kind[i]===0)base[i]=P.shSand;else if(kind[i]===4){base[i]=P.shSand;flow[i]=-1}return}}});
 const glow=new Float32Array(N).fill(9);if(lamp)cell((i,x,y)=>{if(kind[i]<2)glow[i]=Math.hypot(x-lamp.x,y-lamp.y)/52});
 const lq=rng(who+'leaf'+o.salt),// each repo sheds leaves: 2 if pushed this week, 1 if this quarter
  fresh=Math.round(Math.max(1,S.reduce((t,s)=>t+(s.push<=7?2:s.push<=90?1:0),0))*o.leaves/100),nl=Math.round((o.season==='winter'?fresh*5:fresh)*area),leaf=[...Array(nl)].map(()=>({x:lq()*CW,y:lq()*CH,vx:60+lq()*110,vy:40+lq()*70,off:lq(),w:lq()*6,c:lq()>.5?P.leafA:P.leafB}));
 const rest=[...Array(o.season==='winter'?0:Math.round(fresh*2*area))].map(()=>[lq()*W|0,lq()*H|0,lq()>.5?P.leafA:P.leafB]);
 for(const[x,y,c]of rest){const i=y*W+x;if(kind[i]!==3){base[i]=c;if(x+1<W&&kind[i+1]!==3)base[i+1]=c}}
 return{W,H,px,S,hit,rings,rake,leaves:fresh,frame(t,dark,out){out=out||new Uint8Array(N);out.set(base);
  for(let i=0;i<N;i++){
   if(flow[i]>=0){const f=((flow[i]*3-t/LOOP*6)%1+1)%1;if(f<.16)out[i]=P.riverH}
   if(dark&&glow[i]<1.1&&(out[i]===P.sand||out[i]===P.groove)){const b=(BAY[(i/W|0)-oy&7][i%W-ox&7]+.5)/64;if(glow[i]+.06*Math.sin(t*TAU/3)+(b-.5)*.7<.6)out[i]=out[i]===P.sand?P.glow:P.glowG}}
  if(lamp){const c=((lamp.y/px|0)+oy)*W+(lamp.x/px|0)+ox;if(dark)out[c]=out[c+1]=out[c-1]=out[c+W]=out[c-W]=P.lamp}
  for(const l of leaf){const f=(t/LOOP+l.off)%1,x=Math.floor((l.x+l.vx*f+7*Math.sin(f*TAU*2+l.w))/px),y=Math.floor((l.y+l.vy*f)/px);const set=(a,b)=>{if(a>=0&&b>=0&&a<W&&b<H)out[b*W+a]=l.c};set(x,y);if(o.season!=='winter'&&f>.06&&f<.94){Math.sin(f*TAU*4+l.w)>0?set(x+1,y):set(x,y+1);set(x+1,y+1)}}
  return out}}}
function lzw(px,out){ // GIF LZW, 6-bit
 const M=6,C=64,E=65;let dict=new Int16Array(4096*64).fill(-1),next=66,size=7,acc=0,bits=0,blk=[];
 const emit=c=>{acc|=c<<bits;bits+=size;while(bits>=8){blk.push(acc&255);acc>>>=8;bits-=8;if(blk.length===255){out.push(255);for(const b of blk)out.push(b);blk=[]}}};
 out.push(M);emit(C);let p=px[0];
 for(let i=1;i<px.length;i++){const k=p*64+px[i],d=dict[k];if(d>=0){p=d;continue}emit(p);if(next<4096){dict[k]=next++;if(next-1===1<<size&&size<12)size++}else{emit(C);dict.fill(-1);next=66;size=7}p=px[i]}
 emit(p);emit(E);if(bits)blk.push(acc&255);if(blk.length){out.push(blk.length);for(const b of blk)out.push(b)}out.push(0)}
// scale: more output pixels for the same picture.
export async function gif(u,o,theme,tick,frames=LOOP*FPS,size=BANNER,scale=1){const G=garden(u,o,size),s=view(o,size).c*scale,W=size.w*scale,H=size.h*scale,out=[],w16=v=>out.push(v&255,v>>8);
 out.push(...[...'GIF89a'].map(c=>c.charCodeAt(0)));w16(W);w16(H);out.push(0xF5,0,0);palette(theme,o).forEach(c=>out.push(...c));out.push(0x21,0xFF,11,...[...'NETSCAPE2.0'].map(c=>c.charCodeAt(0)),3,1,0,0,0);
 if(tick)await tick(0);
 let prev=null;for(let f=0;f<frames;f++){const a=G.frame(f/FPS,theme==='dark');let x0=0,y0=0,x1=G.W-1,y1=G.H-1;
  if(prev){x0=G.W;y0=G.H;x1=y1=-1;for(let i=0;i<a.length;i++)if(a[i]!==prev[i]){const x=i%G.W,y=i/G.W|0;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}if(x1<0)x0=y0=x1=y1=0}
  const w=Math.min(W,(x1+1)*s)-x0*s,h=Math.min(H,(y1+1)*s)-y0*s,b=new Uint8Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y0+(y/s|0))*G.W+x0+(x/s|0);b[y*w+x]=prev&&prev[i]===a[i]?T_CLEAR:a[i]}
  out.push(0x21,0xF9,4,prev?5:4);w16(100/FPS);out.push(T_CLEAR,0,0x2C);w16(x0*s);w16(y0*s);w16(w);w16(h);out.push(0);lzw(b,out);prev=a;if(tick&&f%2===0)await tick(f/frames)}
 out.push(0x3B);return new Uint8Array(out)}

const PICK={rake:['auto','line','wave','katao','ajiro','seigaiha','check'],rings:['auto',...'0123456789'],shape:['rock','round'],season:['spring','summer','autumn','winter'],bg:['sand','github']};
const RANGE={gap:[9,21],max:[1,15],size:[60,150],moss:[0,250],leaves:[0,300],px:[2,4],salt:[0,1e6]};
// "season=autumn&river=true" -> full options. Throws on a name or value it does not know.
export function parseOptions(text=''){const o={...DEF};for(const[k,v]of new URLSearchParams(text.trim())){
 if(!Object.hasOwn(DEF,k))throw Error(`Unknown option "${k}". Use one of: ${Object.keys(DEF).join(', ')}`);
 if(PICK[k]){if(!PICK[k].includes(v))throw Error(`"${k}" must be one of: ${PICK[k].join(', ')}`);o[k]=v}
 else if(RANGE[k]){const n=Number(v),[a,b]=RANGE[k];if(!v||!Number.isInteger(n)||n<a||n>b)throw Error(`"${k}" must be a whole number from ${a} to ${b}`);o[k]=n}
 else{if(v!=='true'&&v!=='false')throw Error(`"${k}" must be true or false`);o[k]=v==='true'}}return o}
export const formatOptions=o=>new URLSearchParams(Object.keys(DEF).filter(k=>String(o[k])!==String(DEF[k])).map(k=>[k,String(o[k])])).toString();
