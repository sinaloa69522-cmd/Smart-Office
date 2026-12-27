// Menú Archivo: guardar, guardar como, versiones anteriores, imprimir, compartir y propiedades
const FileMenu=(()=>{
 const MIME={docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',xlsx:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',pptx:'application/vnd.openxmlformats-officedocument.presentationml.presentation',pdf:'application/pdf',csv:'text/csv',txt:'text/plain',html:'text/html',png:'image/png',ics:'text/calendar'};
 const extOf=x=>x.t.match(/\.(\w+)\)/)?.[1]||'';
 const canPick=()=>!window.claude&&!!window.showSaveFilePicker&&self===top;
 const blobOf=(r,ext)=>r.data instanceof Blob?r.data:new Blob([r.data],{type:MIME[ext]||''});
 const size=n=>n<1024?`${n} bytes`:n<1048576?`${(n/1024).toFixed(0)} KB`:`${(n/1048576).toFixed(1)} MB`;
 // Datos propios de este equipo: 'v:'+id guarda versiones y 'h:'+id el archivo del disco vinculado
 const local={get:k=>Store.db?Store.rq('body','get',k).catch(()=>null):Promise.resolve(null),put:(k,v)=>Store.db?Store.rq('body','put',v,k).catch(()=>{}):Promise.resolve()};

 /* versiones */
 const MAXN=20,MAXC=8e6;let chain=Promise.resolve();const last={};
 const snapshot=(id,s)=>chain=chain.then(async()=>{if(Store.metas.get(id)?.kind==='pdf'||!Store.db||!s||s.length>MAXC)return;const L=await local.get('v:'+id)||[];if(L[0]?.s===s){last[id]=Date.now();return}
  L.unshift({t:Date.now(),s});while(L.length>MAXN||L.length>1&&L.reduce((a,v)=>a+v.s.length,0)>MAXC)L.pop();await local.put('v:'+id,L);last[id]=Date.now()}).catch(e=>console.warn(e));
 const autosnap=(id,s)=>{if(Date.now()-(last[id]||0)>6e5)snapshot(id,s)};
 async function versions(){const c=SO.cur;await c.flush();await chain;const id=c.meta.id,now=JSON.stringify(c.ed.getBody()),L=(await local.get('v:'+id)||[]).filter(v=>v.s!==now);let pick=null;
  await dialog({title:'Versiones anteriores',ok:null,cancel:'Cerrar',html:L.length?'<p>Se guarda una versión al abrir el archivo, al pulsar Guardar y cada 10 minutos de trabajo. Solo están en este equipo.</p><ul class="vers"></ul>':'<p>Todavía no hay versiones distintas de la actual. Se guarda una al abrir el archivo, al pulsar Guardar y cada 10 minutos de trabajo.</p>',
   init:(f,end)=>L.forEach(v=>{const li=el('<li><span></span><button type="button" class="btn">Abrir copia</button><button type="button" class="btn pri">Restaurar</button></li>');$('span',li).textContent=new Date(v.t).toLocaleString('es-MX',{dateStyle:'medium',timeStyle:'short'});const[a,b]=$$('button',li);a.onclick=()=>{pick=['copy',v];end(null)};b.onclick=()=>{pick=['back',v];end(null)};$('.vers',f).append(li)})});
  if(!pick||SO.cur!==c)return;const[k,v]=pick;
  if(k==='copy'){const m=await Store.create(c.meta.kind,c.name()+' (versión anterior)',v.s);return openFile(m.id)}
  await c.flush();await snapshot(id,JSON.stringify(c.ed.getBody()));c.ed.destroy?.();SO.cur=null;await Store.save(Store.metas.get(id),v.s);await openFile(id);toast('Versión restaurada. La anterior sigue en la lista.')}

 /* guardar */
 async function writeTo(h,x){const ext=extOf(x),r=await x.fn();if(!r)return false;const w=await h.createWritable();try{await w.write(blobOf(r,ext));await w.close()}catch(e){await w.abort?.().catch(()=>{});throw e}return true}
 let saving=false;
 async function save(){const c=SO.cur;if(!c||saving)return;saving=true;
  try{if(document.activeElement===$('.nm',c.root))document.activeElement.blur();
   await c.renaming;
   const body=c.ed.getBody();
   const lk=c.link;let ok=!lk;
   if(lk)try{if(await lk.h.queryPermission({mode:'readwrite'})!=='granted'&&await lk.h.requestPermission({mode:'readwrite'})!=='granted')toast('No diste permiso para escribir en «'+lk.h.name+'». Se guardó solo en Smart Office.',6000);
    else{toast('Guardando…',20000);ok=await writeTo(lk.h,c.ed.exports[lk.i])}}
    catch(e){console.warn(e);toast(e.name==='NotFoundError'?'El archivo «'+lk.h.name+'» ya no está en su carpeta. Usa Guardar como.':'No se pudo escribir en «'+lk.h.name+'». Si está abierto en otro programa, ciérralo e inténtalo de nuevo.',7000)}
   c.edited=true;await c.flush();if(c.edited)return toast('No se pudo guardar. Descarga una copia para no perder los cambios.',7000);
   await snapshot(c.meta.id,JSON.stringify(body));
   if(ok)toast(lk?'Guardado en «'+lk.h.name+'»':c.meta.kind==='agenda'?'Agenda guardada':'Guardado en Smart Office. Para tenerlo en una carpeta, usa Archivo, Guardar como.',lk?3200:5000)}
  finally{saving=false}}
 async function saveAs(){const c=SO.cur;if(!c)return;const X=c.ed.exports;
  const v=await dialog({title:'Guardar como',ok:'Guardar',html:`<label>Nombre<input name="n" id="saN" required value="${esc(c.name())}" autocomplete="off"></label><label>Tipo de archivo<select name="i" id="saI">${X.map((x,i)=>`<option value="${i}">${esc(x.t)}</option>`).join('')}</select></label><p style="color:var(--mut)">${canPick()?'Después eliges la carpeta.':'El archivo queda en tu carpeta de descargas.'}</p>`});
  if(!v||SO.cur!==c)return;const x=X[+v.i],ext=extOf(x),n=(v.n.trim()||c.name()).replace(/[\\/:*?"<>|]+/g,'-').replace(new RegExp('\\.'+ext+'$','i'),'')+'.'+ext;
  if(!canPick())return runExport({fn:async()=>{const r=await x.fn();return r&&{...r,name:n}}});
  let h;try{h=await showSaveFilePicker({suggestedName:n,types:[{description:x.t.replace(/ *\(.*/,''),accept:{[MIME[ext]||'application/octet-stream']:['.'+ext]}}]})}catch(e){if(e.name==='AbortError')return;return runExport({fn:async()=>{const r=await x.fn();return r&&{...r,name:n}}})}
  toast('Guardando…',20000);
  try{if(!await writeTo(h,x))return;await c.flush();
   if(x.main){c.link={h,i:+v.i};await local.put('h:'+c.meta.id,c.link);toast('Guardado en «'+h.name+'». Desde ahora, Guardar actualiza ese archivo.',6000)}else toast('Guardado en «'+h.name+'»')}
  catch(e){console.error(e);toast(e.message?.startsWith('No se')?e.message:'No se pudo guardar en esa carpeta. Prueba con otra o usa Descargar.',7000)}}

 /* imprimir: se imprime el PDF que genera cada editor, para que salga igual que en el archivo */
 async function print(){const c=SO.cur;if(!c||$('.ov'))return;if(document.activeElement===$('.nm',c.root))document.activeElement.blur();const P=c.ed.print||{make:c.ed.exports.find(x=>extOf(x)==='pdf').fn};let v={};
  if(P.html){v=await dialog({title:'Imprimir',ok:'Imprimir',html:P.html()});if(!v)return}
  toast('Preparando la impresión…',20000);let r;try{r=await P.make(v)}catch(e){console.error(e);return toast(e.message?.startsWith('No se')?e.message:'No se pudo preparar la impresión: '+(e.message||e),6000)}
  $('.toast')?.remove();if(!r)return;
  const viaFile=async()=>{await download(r.name,r.data);toast('Se descargó un PDF. Ábrelo y pulsa Imprimir.',7000)};
  if(window.claude||navigator.pdfViewerEnabled!==true)return viaFile();
  $('#printFrame')?.remove();const url=URL.createObjectURL(blobOf(r,'pdf')),f=document.createElement('iframe');f.id='printFrame';f.title='Impresión';f.setAttribute('aria-hidden','true');f.tabIndex=-1;
  f.onload=()=>setTimeout(()=>{try{f.contentWindow.focus();f.contentWindow.print()}catch(e){console.warn(e);f.remove();viaFile()}},150);
  f.src=url;document.body.append(f);setTimeout(()=>{URL.revokeObjectURL(url);f.remove()},6e5)}

 /* compartir y propiedades */
 const canShare=()=>{try{return !window.claude&&!!navigator.canShare?.({files:[new File(['x'],'a.pdf',{type:MIME.pdf})]})}catch{return false}};
 async function share(){const c=SO.cur,x=c.ed.exports.find(x=>extOf(x)==='pdf')||c.ed.exports[0];toast('Preparando el archivo…',20000);
  try{const r=await x.fn();$('.toast')?.remove();if(!r)return;const file=new File([blobOf(r,extOf(x))],r.name,{type:MIME[extOf(x)]});
   try{await navigator.share({files:[file],title:c.name()})}catch(e){if(e.name==='AbortError')return;if(e.name!=='NotAllowedError')throw e;
    if(await dialog({title:'El archivo está listo',html:'<p>Pulsa Compartir para elegir a dónde enviarlo.</p>',ok:'Compartir'}))await navigator.share({files:[file],title:c.name()}).catch(()=>{})}}
  catch(e){console.error(e);toast('No se pudo compartir. Descarga el archivo y envíalo desde tu correo.',6000)}}
 async function props(){const c=SO.cur;await c.flush();const m=Store.metas.get(c.meta.id),d=t=>t?new Date(t).toLocaleString('es-MX',{dateStyle:'long',timeStyle:'short'}):'Sin dato';
  const R=[['Tipo',KINDS[m.kind].name],['Creado',d(m.created)],['Modificado',d(m.updated)],['Tamaño',size(m.size||0)],...(c.ed.stats?.()||[]),['Guardado en',Store.status(m.id).replace(/^Guardado en /,'')],c.link&&['Archivo del equipo',c.link.h.name]].filter(Boolean);
  dialog({title:c.name(),ok:null,cancel:'Cerrar',html:`<table class="tbl props">${R.map(([a,b])=>`<tr><th>${esc(a)}</th><td>${esc(b)}</td></tr>`).join('')}</table>`})}

 function open(at){const c=SO.cur,k=c.meta.kind,ag=k==='agenda',mac=/Mac|iPhone|iPad/.test(navigator.platform),K=s=>mac?s.replace('Ctrl','Cmd'):s;
  menu(at,[!ag&&KINDS[k].templates.length>0&&{t:'Nuevo',ic:'fnew',fn:async()=>{const T=KINDS[k];const m=await Store.create(k,T.untitled,T.templates[0].make());openFile(m.id)}},!ag&&{t:'Abrir…',ic:'open',k:K('Ctrl+O'),fn:()=>openFromDisk()},!ag&&'-',
   {t:'Guardar',ic:'disk',k:K('Ctrl+S'),fn:save},{t:'Guardar como…',ic:'down',k:K('Ctrl+Mayús+S'),fn:saveAs},!ag&&{t:'Crear una copia',ic:'copy',fn:async()=>{await c.flush();const m=await Store.create(k,c.name()+' (copia)',c.ed.getBody());openFile(m.id)}},k!=='pdf'&&{t:'Versiones anteriores',ic:'history',fn:versions},'-',
   {t:'Imprimir…',ic:'print',k:K('Ctrl+P'),fn:print},canShare()&&{t:'Compartir…',ic:'share',fn:share},'-',
   !ag&&{t:'Cambiar nombre',ic:'edit',fn:()=>{const n=$('.nm',c.root);n.focus();n.select()}},{t:'Propiedades',ic:'info',fn:props},!ag&&{t:'Mover a la papelera',ic:'trash',fn:async()=>{await c.flush();await Store.touch(c.meta.id,{trash:1});goHome();toast('Está en la papelera')}},{t:'Cerrar',ic:'x',fn:()=>goHome()}])}

 addEventListener('keydown',e=>{if(!(e.ctrlKey||e.metaKey)||e.altKey||e.isComposing)return;const k=e.key.toLowerCase(),run=f=>{e.preventDefault();e.stopPropagation();if(!$('.ov')&&!$('.pres')&&!e.repeat){closeMenu();f()}};
  if(k==='o'&&!e.shiftKey)return run(openFromDisk);if(!SO.cur)return;
  if(k==='s'||k==='g'&&!e.shiftKey)return run(e.shiftKey?saveAs:save);if(k==='p'&&!e.shiftKey)return run(print)},true);
 const loadLink=async c=>{const l=canPick()?await local.get('h:'+c.meta.id):null;if(l?.h&&c.ed.exports[l.i])c.link=l};
 return{open,save,saveAs,print,snapshot,autosnap,loadLink}
})();
