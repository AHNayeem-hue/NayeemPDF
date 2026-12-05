// Minimal PDF writer: one JPEG per page, page shaped like the image. No libraries.
const PDF={build(pages){const enc=new TextEncoder(),parts=[],off=[];let len=0;
const add=b=>{if(typeof b==='string')b=enc.encode(b);parts.push(b);len+=b.length},N=pages.length;
const obj=(i,s)=>{off[i]=len;add(i+' 0 obj\n'+s+'\nendobj\n')};
add('%PDF-1.4\n');obj(1,'<</Type/Catalog/Pages 2 0 R>>');
obj(2,'<</Type/Pages/Count '+N+'/Kids['+pages.map((_,k)=>(3+3*k)+' 0 R').join(' ')+']>>');
pages.forEach((p,k)=>{const W=595,H=Math.round(595*p.h/p.w),pg=3+3*k,c=pg+1,im=pg+2,txt='q '+W+' 0 0 '+H+' 0 0 cm /Im0 Do Q';
obj(pg,'<</Type/Page/Parent 2 0 R/MediaBox[0 0 '+W+' '+H+']/Contents '+c+' 0 R/Resources<</XObject<</Im0 '+im+' 0 R>>>>>>');
obj(c,'<</Length '+txt.length+'>>\nstream\n'+txt+'\nendstream');
off[im]=len;add(im+' 0 obj\n<</Type/XObject/Subtype/Image/Width '+p.w+'/Height '+p.h+'/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length '+p.jpeg.length+'>>\nstream\n');add(p.jpeg);add('\nendstream\nendobj\n')});
const M=3+3*N,xr=len;let x='xref\n0 '+M+'\n0000000000 65535 f \n';
for(let i=1;i<M;i++)x+=String(off[i]).padStart(10,'0')+' 00000 n \n';
add(x+'trailer\n<</Size '+M+'/Root 1 0 R>>\nstartxref\n'+xr+'\n%%EOF');
return new Blob(parts,{type:'application/pdf'})}};
if(typeof module!=='undefined')module.exports=PDF;
