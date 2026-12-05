// NayeemPDF image engine: edge detection, perspective crop, clean-up filters (pure JS, no libraries)
const Scan=(()=>{
const gray=(d,n)=>{const g=new Uint8Array(n);for(let i=0;i<n;i++)g[i]=(d[4*i]*77+d[4*i+1]*150+d[4*i+2]*29)>>8;return g};
function blur(g,w,h,r=2){const t=new Float32Array(g.length),o=new Uint8Array(g.length);
for(let y=0;y<h;y++)for(let x=0;x<w;x++){let s=0,c=0;for(let k=-r;k<=r;k++){const xx=x+k;if(xx>=0&&xx<w){s+=g[y*w+xx];c++}}t[y*w+x]=s/c}
for(let y=0;y<h;y++)for(let x=0;x<w;x++){let s=0,c=0;for(let k=-r;k<=r;k++){const yy=y+k;if(yy>=0&&yy<h){s+=t[yy*w+x];c++}}o[y*w+x]=s/c}return o}
function otsu(g){const H=new Array(256).fill(0);for(const v of g)H[v]++;const n=g.length;let s=0;for(let i=0;i<256;i++)s+=i*H[i];
let sb=0,wb=0,best=-1,t=128;for(let i=0;i<256;i++){wb+=H[i];if(!wb)continue;const wf=n-wb;if(!wf)break;sb+=i*H[i];const mb=sb/wb,mf=(s-sb)/wf,v=wb*wf*(mb-mf)*(mb-mf);if(v>best){best=v;t=i}}return t}
// img: {data,width,height} (small copy, ~400px). Returns 4 corners TL,TR,BR,BL as fractions 0..1
function detect(img){const{data,width:w,height:h}=img,n=w*h,g=blur(gray(data,n),w,h),t=otsu(g);
let m=new Uint8Array(n);for(let i=0;i<n;i++)m[i]=g[i]>t?1:0;
let b=0,bc=0;for(let x=0;x<w;x++){b+=m[x]+m[(h-1)*w+x];bc+=2}for(let y=0;y<h;y++){b+=m[y*w]+m[y*w+w-1];bc+=2}
if(b/bc>0.5)for(let i=0;i<n;i++)m[i]^=1; // page should be the minority touching the border least
const lab=new Int32Array(n);let best=0,bestId=0,id=0;const st=new Int32Array(n);
for(let i=0;i<n;i++){if(!m[i]||lab[i])continue;id++;let sp=0,a=0;st[sp++]=i;lab[i]=id;
while(sp){const p=st[--sp];a++;const x=p%w,y=(p/w)|0;
if(x>0&&m[p-1]&&!lab[p-1]){lab[p-1]=id;st[sp++]=p-1}if(x<w-1&&m[p+1]&&!lab[p+1]){lab[p+1]=id;st[sp++]=p+1}
if(y>0&&m[p-w]&&!lab[p-w]){lab[p-w]=id;st[sp++]=p-w}if(y<h-1&&m[p+w]&&!lab[p+w]){lab[p+w]=id;st[sp++]=p+w}}
if(a>best){best=a;bestId=id}}
const fb=(k)=>[[k,k],[1-k,k],[1-k,1-k],[k,1-k]];
if(best<n*0.12||best>n*0.97)return fb(best>=n*0.97?0.02:0.06);
let tl=1e9,br=-1e9,tr=-1e9,bl=1e9,P=[[0,0],[0,0],[0,0],[0,0]];
for(let i=0;i<n;i++){if(lab[i]!==bestId)continue;const x=i%w,y=(i/w)|0,s=x+y,d=x-y;
if(s<tl){tl=s;P[0]=[x,y]}if(d>tr){tr=d;P[1]=[x,y]}if(s>br){br=s;P[2]=[x,y]}if(d<bl){bl=d;P[3]=[x,y]}}
return P.map(([x,y])=>[x/w,y/h])}
// c: corners in pixel coords of img. Returns flattened page {data,width,height}
function warp(img,c,maxDim=1800){const{data,width:W,height:H}=img,dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
let ow=Math.max(dist(c[0],c[1]),dist(c[3],c[2])),oh=Math.max(dist(c[0],c[3]),dist(c[1],c[2]));
const s=Math.min(1,maxDim/Math.max(ow,oh));ow=Math.max(2,Math.round(ow*s));oh=Math.max(2,Math.round(oh*s));
const[x0,x1,x2,x3]=c.map(p=>p[0]),[y0,y1,y2,y3]=c.map(p=>p[1]);
const dx1=x1-x2,dx2=x3-x2,dx3=x0-x1+x2-x3,dy1=y1-y2,dy2=y3-y2,dy3=y0-y1+y2-y3;let a,b,d,e,g=0,k=0;
if(Math.abs(dx3)<1e-9&&Math.abs(dy3)<1e-9){a=x1-x0;b=x3-x0;d=y1-y0;e=y3-y0}
else{const den=dx1*dy2-dx2*dy1;g=(dx3*dy2-dx2*dy3)/den;k=(dx1*dy3-dx3*dy1)/den;a=x1-x0+g*x1;b=x3-x0+k*x3;d=y1-y0+g*y1;e=y3-y0+k*y3}
const out=new Uint8ClampedArray(ow*oh*4);
for(let j=0;j<oh;j++){const v=j/(oh-1);for(let i=0;i<ow;i++){const u=i/(ow-1),q=g*u+k*v+1,sx=(a*u+b*v+x0)/q,sy=(d*u+e*v+y0)/q,o=4*(j*ow+i);
const xi=Math.floor(sx),yi=Math.floor(sy);if(xi<0||yi<0||xi>=W-1||yi>=H-1){out[o]=out[o+1]=out[o+2]=255;out[o+3]=255;continue}
const fx=sx-xi,fy=sy-yi,p=4*(yi*W+xi),r=4*W;
for(let ch=0;ch<3;ch++)out[o+ch]=data[p+ch]*(1-fx)*(1-fy)+data[p+4+ch]*fx*(1-fy)+data[p+r+ch]*(1-fx)*fy+data[p+r+4+ch]*fx*fy;out[o+3]=255}}
return{data:out,width:ow,height:oh}}
// mode: none | color | gray | bw  (modifies img in place)
function enhance(img,mode){if(mode==='none')return img;const{data:d,width:w,height:h}=img,n=w*h,g=gray(d,n);
if(mode==='bw'){const I=new Float64Array((w+1)*(h+1));for(let y=0;y<h;y++){let r=0;for(let x=0;x<w;x++){r+=g[y*w+x];I[(y+1)*(w+1)+x+1]=I[y*(w+1)+x+1]+r}}
const s=Math.max(15,w>>4),T=0.12;
for(let y=0;y<h;y++){const y1=Math.max(0,y-s),y2=Math.min(h-1,y+s);for(let x=0;x<w;x++){const x1=Math.max(0,x-s),x2=Math.min(w-1,x+s),cnt=(x2-x1+1)*(y2-y1+1),
sum=I[(y2+1)*(w+1)+x2+1]-I[y1*(w+1)+x2+1]-I[(y2+1)*(w+1)+x1]+I[y1*(w+1)+x1],v=g[y*w+x]*cnt<=sum*(1-T)?0:255,o=4*(y*w+x);d[o]=d[o+1]=d[o+2]=v}}return img}
const H=new Array(256).fill(0);for(const v of g)H[v]++;let lo=0,hi=255,c=0;while(lo<255&&(c+=H[lo])<n*0.02)lo++;c=0;while(hi>0&&(c+=H[hi])<n*0.02)hi--;
if(hi<=lo+10){lo=0;hi=255}const f=255/(hi-lo);
for(let i=0;i<n;i++){const o=4*i;if(mode==='gray'){const v=(g[i]-lo)*f;d[o]=d[o+1]=d[o+2]=v}else{d[o]=(d[o]-lo)*f;d[o+1]=(d[o+1]-lo)*f;d[o+2]=(d[o+2]-lo)*f}}return img}
return{detect,warp,enhance}})();
if(typeof module!=='undefined')module.exports=Scan;
