const $=s=>document.querySelector(s);let pages=[],queue=[],src,cor,drag=-1,sc=1;const ed=$('#ed'),ex=ed.getContext('2d');
const show=v=>{$('#home').classList.toggle('hide',v!=='home');$('#edit').classList.toggle('hide',v!=='edit')};
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
function fit(img,max){const s=Math.min(1,max/Math.max(img.width,img.height)),c=cv(Math.round(img.width*s),Math.round(img.height*s));c.getContext('2d').drawImage(img,0,0,c.width,c.height);return c}
function filtered(raw,max){const c=max?fit(raw,max):cv(raw.width,raw.height);if(!max)c.getContext('2d').drawImage(raw,0,0);const x=c.getContext('2d');
x.putImageData(new ImageData(Scan.enhance(x.getImageData(0,0,c.width,c.height),$('#flt').value).data,c.width,c.height),0,0);return c}
async function loadImg(f){
try{return await createImageBitmap(f,{resizeWidth:2200,resizeQuality:'medium'})}catch(e){}
try{return await createImageBitmap(f)}catch(e){}
return await new Promise((ok,no)=>{const u=URL.createObjectURL(f),i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=u;setTimeout(()=>URL.revokeObjectURL(u),3e4)})}
function free(c){if(c)c.width=c.height=0}
async function next(){free(src);src=null;if(!queue.length){show('home');render();return}
const f=queue.shift();try{const b=await loadImg(f);src=fit(b,2200);if(b.close)b.close()}catch(e){alert('Could not open '+(f.name||'image')+' ('+(f.type||'unknown type')+').');return next()}
auto();show('edit');draw()}
function auto(){const s=fit(src,400),c=Scan.detect(s.getContext('2d').getImageData(0,0,s.width,s.height));cor=c.map(([x,y])=>[x*src.width,y*src.height]);draw()}
function draw(){if(!src)return;const W=Math.min(innerWidth-28,720);sc=W/src.width;ed.width=W;ed.height=Math.round(src.height*sc);
ex.drawImage(src,0,0,ed.width,ed.height);ex.lineWidth=3;ex.strokeStyle='#2ec4b6';ex.fillStyle='rgba(46,196,182,.15)';ex.beginPath();
cor.forEach(([x,y],i)=>i?ex.lineTo(x*sc,y*sc):ex.moveTo(x*sc,y*sc));ex.closePath();ex.fill();ex.stroke();
ex.fillStyle='#2ec4b6';cor.forEach(([x,y])=>{ex.beginPath();ex.arc(x*sc,y*sc,13,0,7);ex.fill()})}
const pt=e=>{const r=ed.getBoundingClientRect();return[(e.clientX-r.left)*ed.width/r.width/sc,(e.clientY-r.top)*ed.height/r.height/sc]};
ed.onpointerdown=e=>{const p=pt(e);let b=1e9;cor.forEach((c,i)=>{const d=Math.hypot(c[0]-p[0],c[1]-p[1])*sc;if(d<b){b=d;drag=i}});if(b>50)drag=-1;else ed.setPointerCapture(e.pointerId)};
ed.onpointermove=e=>{if(drag<0)return;const p=pt(e);cor[drag]=[Math.max(0,Math.min(src.width,p[0])),Math.max(0,Math.min(src.height,p[1]))];draw()};
ed.onpointerup=()=>drag=-1;
$('#auto').onclick=auto;$('#skip').onclick=next;
$('#done').onclick=async()=>{const o=Scan.warp(src.getContext('2d').getImageData(0,0,src.width,src.height),cor,1800),c=cv(o.width,o.height);
c.getContext('2d').putImageData(new ImageData(o.data,o.width,o.height),0,0);const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.92));
pages.push({blob,thumb:fit(c,300)});free(c);next()};
function render(){const L=$('#list');L.innerHTML='';pages.forEach((p,i)=>{const d=document.createElement('div');d.className='pg';d.append(filtered(p.thumb));
const b=document.createElement('div');[['◀',-1],['▶',1],['✕',0]].forEach(([t,m])=>{const k=document.createElement('button');k.textContent=t;
k.onclick=()=>{if(!m)pages.splice(i,1);else if(pages[i+m])[pages[i],pages[i+m]]=[pages[i+m],pages[i]];render()};b.append(k)});d.append(b);L.append(d)});
$('#empty').classList.toggle('hide',!!pages.length);$('#exp').classList.toggle('hide',!pages.length)}
async function makePdf(){const out=[];for(const p of pages){const b=await createImageBitmap(p.blob),c=cv(b.width,b.height),x=c.getContext('2d');x.drawImage(b,0,0);b.close&&b.close();
x.putImageData(new ImageData(Scan.enhance(x.getImageData(0,0,c.width,c.height),$('#flt').value).data,c.width,c.height),0,0);
const bl=await new Promise(r=>c.toBlob(r,'image/jpeg',.85));out.push({jpeg:new Uint8Array(await bl.arrayBuffer()),w:c.width,h:c.height});free(c)}return PDF.build(out)}
const fname=()=>($('#name').value.trim()||'NayeemPDF-'+new Date().toISOString().slice(0,10))+'.pdf';
$('#save').onclick=async()=>{const b=await makePdf(),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=fname();a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9e3)};
$('#share').onclick=async()=>{const f=new File([await makePdf()],fname(),{type:'application/pdf'});try{await navigator.share({files:[f]})}catch(e){}};
if(navigator.canShare&&navigator.canShare({files:[new File([''],'a.pdf',{type:'application/pdf'})]}))$('#share').classList.remove('hide');
$('#clear').onclick=()=>{if(confirm('Remove all pages?')){pages=[];render()}};
$('#flt').onchange=render;
$('#cam').onclick=()=>$('#fc').click();$('#gal').onclick=()=>$('#fg').click();
for(const i of['#fc','#fg'])$(i).onchange=e=>{queue.push(...e.target.files);e.target.value='';next()};
addEventListener('resize',draw);
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
render();
