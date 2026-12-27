// Gráficos SVG para hojas y diapositivas. d={type,title,labels:[],series:[{name,values:[]}]}
const PAL=['#257de0','#f47230','#00b894','#f2a600','#ee7fac','#008a17','#6a4ce2','#ec4647'];
const CHC=PAL,CHT={column:'Columnas',bar:'Barras',stack:'Columnas apiladas',line:'Líneas',area:'Área',pie:'Circular'};
const nf0=(v,d=2)=>v==null||isNaN(v)?'':v.toLocaleString('es-MX',{maximumFractionDigits:d});
const nfAx=(v,mx)=>mx>=10000?v.toLocaleString('es-MX',{notation:'compact',maximumFractionDigits:1}):nf0(v);
function niceTicks(lo,hi,n=5){if(lo===hi)hi=lo+1;const r=(hi-lo)/n,p=10**Math.floor(Math.log10(r)),s=[1,2,2.5,5,10].find(m=>m*p>=r)*p,a=Math.floor(lo/s)*s,o=[];for(let v=a;v<hi+s*.999;v+=s)o.push(+v.toPrecision(12));return o}
function chartSvg(d,W,H,o={}){const CHC=o.cols||PAL;const ink=o.ink||'#191919',mut=o.mut||'#666',grid=o.grid||'#e3e6e9',bg=o.bg||'#fff',F=o.font||'Arial,sans-serif',fs=o.fs||12;
 const S=d.series.slice(0,8),L=d.labels,T=(x,y,t,a='start',c=mut,s=fs,w=400)=>`<text x="${x}" y="${y}" text-anchor="${a}" fill="${c}" font-size="${s}" font-weight="${w}" font-family="${F}">${esc(t)}</text>`,cut=(t,w,s=fs)=>{t=String(t??'');const m=Math.max(1,Math.floor(w/(s*.55)));return t.length>m?t.slice(0,Math.max(1,m-1))+'…':t};
 let out='',top=10;if(d.title){out+=T(14,top+fs*1.35,cut(d.title,W-60,fs*1.35),'start',ink,fs*1.35,700);top+=fs*2}
 const pie=d.type==='pie',vals=S.flatMap(s=>s.values).filter(v=>typeof v==='number'&&isFinite(v));
 if(!vals.length||!L.length)return`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${out}${T(W/2,H/2,'El rango no tiene números','middle')}</svg>`;
 if(pie){let it=L.map((l,i)=>({l,v:Math.max(0,+S[0].values[i]||0)})).filter(x=>x.v>0);if(it.length>8){const r=it.slice(7);it=[...it.slice(0,7),{l:'Otros',v:r.reduce((a,b)=>a+b.v,0)}]}
  const tot=it.reduce((a,b)=>a+b.v,0),lw=Math.min(W*.46,fs*18),R=Math.max(10,Math.min((H-top-16)/2,(W-lw-24)/2)),cx=12+R,cy=top+(H-top)/2;let a=-Math.PI/2;
  it.forEach((x,i)=>{const b=a+x.v/tot*2*Math.PI,p=(r,t)=>`${cx+r*Math.cos(t)} ${cy+r*Math.sin(t)}`,big=b-a>Math.PI?1:0,r=R*.56,e=it.length===1?b-.0001:b;
   out+=`<path d="M${p(R,a)}A${R} ${R} 0 ${big} 1 ${p(R,e)}L${p(r,e)}A${r} ${r} 0 ${big} 0 ${p(r,a)}Z" fill="${CHC[i]}" stroke="${bg}" stroke-width="2" data-tip="${esc(x.l+': '+nf0(x.v)+' ('+nf0(x.v/tot*100,1)+' %)')}"/>`;a=b;
   const ly=cy-(it.length-1)*fs*.9+i*fs*1.8,lx=cx+R+20;out+=`<rect x="${lx}" y="${ly-fs*.6}" width="${fs*.85}" height="${fs*.85}" rx="2" fill="${CHC[i]}"/>`+T(lx+fs*1.3,ly+fs*.2,cut(x.l,W-lx-fs*5.4)+'  '+nf0(x.v/tot*100,0)+' %','start',ink)});
  return`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${out}</svg>`}
 if(S.length>1){let x=14;S.forEach((s,i)=>{const t=cut(s.name,140);if(x+t.length*fs*.55+30>W&&x>14){x=14;top+=fs*1.5}out+=`<rect x="${x}" y="${top+2}" width="${fs*.8}" height="${fs*.8}" rx="2" fill="${CHC[i]}"/>`+T(x+fs*1.2,top+fs*.8+1,t,'start',ink);x+=t.length*fs*.58+fs*2.6});top+=fs*1.8}
 const hz=d.type==='bar',st=d.type==='stack',n=L.length,get=(s,i)=>{const v=s.values[i];return typeof v==='number'&&isFinite(v)?v:null};
 let lo=Math.min(0,...vals),hi=Math.max(0,...vals);if(st){hi=Math.max(0,...L.map((_,i)=>S.reduce((a,s)=>a+Math.max(0,get(s,i)||0),0)));lo=Math.min(0,...L.map((_,i)=>S.reduce((a,s)=>a+Math.min(0,get(s,i)||0),0)))}
 if((d.type==='line')&&Math.min(...vals)>0&&Math.min(...vals)>hi*.6)lo=Math.min(...vals);
 const tk=niceTicks(lo,hi,hz?Math.max(2,W/110|0):Math.max(2,H/55|0)),a0=tk[0],a1=tk.at(-1),mx=Math.max(Math.abs(a0),Math.abs(a1));
 const tl=tk.map(v=>nfAx(v,mx)),lW=hz?Math.min(W*.32,Math.max(...L.map(l=>String(l??'').length))*fs*.56+12):Math.max(...tl.map(t=>t.length))*fs*.56+12,x0=10+lW,x1=W-16,y0=top+(S.length===1?fs*1.4:6),y1=H-(fs*2.1),pw=x1-x0,ph=y1-y0;
 const Y=v=>y1-(v-a0)/(a1-a0)*ph,X=v=>x0+(v-a0)/(a1-a0)*pw,base=Math.max(a0,0);
 tk.forEach((v,i)=>{out+=hz?`<path d="M${X(v)} ${y0}V${y1}" stroke="${grid}"/>`+T(X(v),H-fs*.7,tl[i],'middle'):`<path d="M${x0} ${Y(v)}H${x1}" stroke="${grid}"/>`+T(x0-7,Y(v)+fs*.35,tl[i],'end')});
 const band=(hz?ph:pw)/n,step=Math.ceil(n/Math.max(1,(hz?ph/(fs*1.5):pw/Math.max(fs*3,Math.min(90,Math.max(...L.map(l=>String(l??'').length))*fs*.6)))));
 const bar=(x,y,w,h,c,dir,tip)=>{const r=Math.min(4,(dir==='x'||dir==='-x'?h:w)/2,dir==='x'||dir==='-x'?w:h);const p=dir==='u'?`M${x} ${y+h}V${y+r}q0 ${-r} ${r} ${-r}h${w-2*r}q${r} 0 ${r} ${r}V${y+h}Z`:dir==='d'?`M${x} ${y}V${y+h-r}q0 ${r} ${r} ${r}h${w-2*r}q${r} 0 ${r} ${-r}V${y}Z`:dir==='x'?`M${x} ${y}H${x+w-r}q${r} 0 ${r} ${r}v${h-2*r}q0 ${r} ${-r} ${r}H${x}Z`:dir==='-x'?`M${x+w} ${y}H${x+r}q${-r} 0 ${-r} ${r}v${h-2*r}q0 ${r} ${r} ${r}H${x+w}Z`:`M${x} ${y}h${w}v${h}h${-w}Z`;return`<path d="${p}" fill="${c}" data-tip="${esc(tip)}"/>`};
 const tip=(s,i)=>`${L[i]??''}\n${s.name?s.name+': ':''}${nf0(get(s,i))}`;
 L.forEach((l,i)=>{if(i%step)return;out+=hz?T(x0-7,y0+band*(i+.5)+fs*.35,cut(l,lW-6),'end'):T(d.type==='line'||d.type==='area'?x0+(n>1?i*pw/(n-1):pw/2):x0+band*(i+.5),H-fs*.7,cut(l,Math.max(band*step,20)),(d.type==='line'||d.type==='area')&&n>1?(i===0?'start':i===n-1?'end':'middle'):'middle')});
 if(d.type==='line'||d.type==='area'){const PX=i=>x0+(n>1?i*pw/(n-1):pw/2);S.forEach((s,k)=>{let p='',on=0,seg=[];L.forEach((_,i)=>{const v=get(s,i);if(v==null){on=0;return}p+=(on?'L':'M')+PX(i)+' '+Y(v);on=1;seg.push(i)});
   if(d.type==='area'&&seg.length)out+=`<path d="${p}L${PX(seg.at(-1))} ${Y(base)}L${PX(seg[0])} ${Y(base)}Z" fill="${CHC[k]}" opacity=".12"/>`;
   out+=`<path d="${p}" fill="none" stroke="${CHC[k]}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;seg.forEach(i=>out+=(n<=24||i===seg.at(-1)?`<circle cx="${PX(i)}" cy="${Y(get(s,i))}" r="4" fill="${CHC[k]}" stroke="${bg}" stroke-width="2"/>`:'')+`<circle cx="${PX(i)}" cy="${Y(get(s,i))}" r="12" fill="transparent" data-tip="${esc(tip(s,i))}"/>`)})}
 else L.forEach((_,i)=>{if(st){let p=0,m=0;const w=Math.min(28,band*.65),x=x0+band*(i+.5)-w/2;S.forEach((s,k)=>{const v=get(s,i);if(!v)return;const a=v>0?p:m,b=a+v;v>0?p=b:m=b;const t=Math.min(Y(a),Y(b)),h=Math.max(.5,Math.abs(Y(a)-Y(b))-2);out+=bar(x,t+(v>0?0:2),w,h,CHC[k],k===S.length-1?(v>0?'u':'d'):'',tip(s,i))})}
  else{const m=S.length,w=Math.max(1,Math.min(24,band*.76/m-(m>1?2:0))),g=m>1?2:0,tot=m*w+(m-1)*g,b0=(hz?y0:x0)+band*(i+.5)-tot/2;S.forEach((s,k)=>{const v=get(s,i);if(v==null)return;const p=b0+k*(w+g);
   if(hz){const a=X(base),b=X(v);out+=bar(Math.min(a,b),p,Math.max(.5,Math.abs(b-a)),w,CHC[k],v>=0?'x':'-x',tip(s,i))}else{const a=Y(base),b=Y(v);out+=bar(p,Math.min(a,b),w,Math.max(.5,Math.abs(b-a)),CHC[k],v>=0?'u':'d',tip(s,i));if(m===1&&n<=8&&v>=0&&b>top+fs)out+=T(p+w/2,b-5,nfAx(v,mx),'middle',ink)}})}});
 out+=hz?`<path d="M${X(base)} ${y0}V${y1}" stroke="#9aa3ab"/>`:`<path d="M${x0} ${Y(base)}H${x1}" stroke="#9aa3ab"/>`;
 return`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${out}</svg>`}
{let tp;document.addEventListener('pointermove',e=>{const t=e.target.closest?.('[data-tip]');if(!t){tp?.remove();tp=null;return}tp??=document.body.appendChild(el('<div class="tip"></div>'));tp.textContent=t.dataset.tip;tp.style.left=Math.min(e.clientX+14,innerWidth-tp.offsetWidth-6)+'px';tp.style.top=Math.max(4,e.clientY-tp.offsetHeight-10)+'px'})}
const svgImg=(svg,k=2)=>new Promise((r,j)=>{const i=new Image;i.onload=()=>{const c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;const x=c.getContext('2d');x.scale(k,k);x.drawImage(i,0,0);r(c.toDataURL('image/png'))};i.onerror=()=>j(Error('gráfico'));i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)});
