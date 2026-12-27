// Núcleo: utilidades, almacenamiento (local + nube privada), ventanas y marco de los editores
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const el=html=>{const t=document.createElement('template');t.innerHTML=html.trim();return t.content.firstElementChild};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const clone=o=>o===undefined?undefined:JSON.parse(JSON.stringify(o));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const debounce=(f,ms)=>{let t;const g=(...a)=>{clearTimeout(t);t=setTimeout(()=>{t=0;f(...a)},ms)};g.cancel=()=>{clearTimeout(t);t=0};g.pending=()=>!!t;return g};
const pad=n=>String(n).padStart(2,'0');
const isoDay=(d=new Date)=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const fromIso=s=>{const[a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c)};
const fmtDay=(d,o={day:'numeric',month:'long',year:'numeric'})=>d.toLocaleDateString('es-MX',o);
const ago=t=>{const s=(Date.now()-t)/1000;if(s<60)return'Ahora mismo';if(s<3600)return`Hace ${s/60|0} min`;if(s<86400&&isoDay(new Date(t))===isoDay())return`Hoy, ${new Date(t).toLocaleTimeString('es-MX',{hour:'numeric',minute:'2-digit'})}`;return fmtDay(new Date(t),{day:'numeric',month:'short',year:'numeric'})};
const cleanHtml=h=>DOMPurify.sanitize(h,{FORBID_TAGS:['style','form','input','button','textarea','select','iframe','video','audio','svg','math'],FORBID_ATTR:['id','name'],ADD_ATTR:['target'],ADD_URI_SAFE_ATTR:['colspan','rowspan','width','height','start','value','align','valign','dir','lang'],ALLOWED_URI_REGEXP:/^(?:https?:|mailto:|tel:|#|data:image\/(?:png|jpe?g|gif|webp);)/i});

const KINDS={};          // cada editor se registra aquí
const SO={cur:null};

/* ---------- avisos, menús y diálogos ---------- */
function toast(msg,ms=3200){$('.toast')?.remove();const t=el('<div class="toast" role="status"></div>');t.textContent=msg;document.body.append(t);setTimeout(()=>t.remove(),ms)}
function menu(at,items){closeMenu();const m=el('<div class="menu" role="menu"></div>');
 for(const it of items){if(!it)continue;if(it==='-'){m.append(document.createElement('hr'));continue}
  const b=el(`<button role="menuitem">${it.ic?ic(it.ic):''}${it.dot?`<i class="dot" style="background:${it.dot}"></i>`:''}<span></span>${it.k?`<kbd>${esc(it.k)}</kbd>`:''}</button>`);$('span',b).textContent=it.t;
  b.onmousedown=e=>e.preventDefault();b.onclick=()=>{closeMenu();it.fn()};m.append(b)}
 document.body.append(m);const r=at.getBoundingClientRect?at.getBoundingClientRect():{left:at.x,right:at.x,bottom:at.y,top:at.y};
 let x=r.left,y=r.bottom+4;if(x+m.offsetWidth>innerWidth-8)x=innerWidth-8-m.offsetWidth;if(y+m.offsetHeight>innerHeight-8)y=Math.max(8,innerHeight-8-m.offsetHeight);
 m.style.left=Math.max(8,x)+'px';m.style.top=y+'px';
 m.onkeydown=e=>{const bs=$$('button',m),i=bs.indexOf(document.activeElement);if(e.key==='ArrowDown'){bs[(i+1)%bs.length].focus();e.preventDefault()}if(e.key==='ArrowUp'){bs[(i-1+bs.length)%bs.length].focus();e.preventDefault()}};
 setTimeout(()=>addEventListener('pointerdown',menuOut,true))}
const menuOut=e=>{if(!e.target.closest?.('.menu'))closeMenu()};
function closeMenu(){$$('.menu').forEach(m=>m.remove());removeEventListener('pointerdown',menuOut,true)}
addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()},true);
// dialog: devuelve los valores del formulario o null si se cancela
function dialog({title,html='',ok='Aceptar',cancel='Cancelar',danger,wide,extra,init}){return new Promise(res=>{
 const prev=document.activeElement,sl=getSelection(),rg=prev?.isContentEditable&&sl.rangeCount?sl.getRangeAt(0).cloneRange():null,o=el(`<div class="ov"><form class="dlg ${wide?'wide':''}" role="dialog" aria-modal="true" aria-labelledby="dlgT"><h2 id="dlgT"></h2><div class="dbody" style="display:grid;gap:14px">${html}</div><div class="ft"></div></form></div>`),f=$('form',o);
 $('h2',f).textContent=title;const ft=$('.ft',f);let done=false;
 const end=v=>{if(done)return;done=true;o.remove();removeEventListener('keydown',key,true);prev?.focus?.();if(rg){sl.removeAllRanges();sl.addRange(rg)}res(v)};
 const key=e=>{if(e.key==='Escape'){e.stopPropagation();e.preventDefault();end(null)}
  if(e.key==='Tab'){const q=$$('button,input,select,textarea,[contenteditable]',f).filter(x=>!x.disabled&&x.offsetParent);if(!q.length)return;if(e.shiftKey&&document.activeElement===q[0]){q.at(-1).focus();e.preventDefault()}else if(!e.shiftKey&&document.activeElement===q.at(-1)){q[0].focus();e.preventDefault()}}};
 if(extra){const b=el('<button type="button" class="btn danger"></button>');b.textContent=extra.t;b.onclick=()=>{end(null);extra.fn()};ft.append(b,el('<span style="flex:1"></span>'))}
 if(cancel){const b=el('<button type="button" class="btn"></button>');b.textContent=cancel;b.onclick=()=>end(null);ft.append(b)}
 if(ok){const b=el(`<button class="btn ${danger?'danger':'pri'}"></button>`);b.textContent=ok;ft.append(b)}
 f.onsubmit=e=>{e.preventDefault();const v={};$$('[name]',f).forEach(i=>{if(i.type==='radio'){if(i.checked)v[i.name]=i.value}else v[i.name]=i.type==='checkbox'?i.checked:i.value});end(v)};
 o.onpointerdown=e=>{if(e.target===o)end(null)};addEventListener('keydown',key,true);document.body.append(o);init?.(f,end);
 const first=$('.dbody input,.dbody select,.dbody textarea',f)||$('.ft .btn:last-child',f);first?.focus();first?.select?.()})}
const askText=async(title,label,val='')=>{const v=await dialog({title,html:`<label>${esc(label)}<input name="v" id="askV" value="${esc(val)}" autocomplete="off"></label>`});return v?v.v.trim():null};
const confirmBox=(title,text,ok='Eliminar')=>dialog({title,html:`<p>${esc(text)}</p>`,ok,danger:true});
const pickFile=(accept,multi)=>new Promise(r=>{const i=document.createElement('input');i.type='file';i.accept=accept;i.multiple=!!multi;i.hidden=true;i.oncancel=()=>i.remove();i.onchange=()=>{const f=[...i.files];i.remove();r(multi?f:f[0])};document.body.append(i);i.click()});
// Imágenes: se reducen para que los archivos sigan siendo ligeros
async function readImage(file,max=1400){const url=URL.createObjectURL(file);try{const im=await new Promise((r,j)=>{const i=new Image;i.onload=()=>r(i);i.onerror=()=>j(Error('No se pudo leer la imagen.'));i.src=url});
 const k=Math.min(1,max/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.max(1,im.naturalWidth*k|0);c.height=Math.max(1,im.naturalHeight*k|0);const x=c.getContext('2d');x.drawImage(im,0,0,c.width,c.height);
 const png=/png|gif|webp|svg/.test(file.type);let src=c.toDataURL(png?'image/png':'image/jpeg',.86);if(png&&src.length>700000){const d=document.createElement('canvas');d.width=c.width;d.height=c.height;const y=d.getContext('2d');y.fillStyle='#fff';y.fillRect(0,0,d.width,d.height);y.drawImage(c,0,0);src=d.toDataURL('image/jpeg',.86)}
 return{src,w:c.width,h:c.height}}finally{URL.revokeObjectURL(url)}}
async function copyText(t){try{await navigator.clipboard.writeText(t);toast('Copiado')}catch{toast('El navegador no permitió copiar')}}

/* ---------- bibliotecas y descargas ---------- */
// Copias locales de: jszip 3.10.1, xlsx-js-style 1.2.0, docx 9.5.1, mammoth 1.9.1, pptxgenjs 3.12.0, pdfmake 0.2.20, html-to-pdfmake 2.5.28
const LIBS={zip:['lib/jszip'],xlsx:['lib/xlsx'],docx:['lib/docx'],mammoth:['lib/mammoth'],pptx:['lib/pptxgen'],pdf:['lib/pdfmake','lib/html-to-pdfmake','pdf-fonts']},libP={};
const lib=k=>libP[k]??=(async()=>{for(const u of LIBS[k])await new Promise((r,j)=>{const s=document.createElement('script');s.src='js/'+u+'.js';s.onload=r;s.onerror=()=>j(Error('No se pudo cargar un componente. Revisa tu conexión e inténtalo de nuevo.'));document.head.append(s)})})().catch(e=>{delete libP[k];throw e});
const useCap=n=>{try{return Promise.resolve(window.claude?.use?.(n)).then(x=>x||null,()=>null)}catch{return Promise.resolve(null)}};
const dlP=useCap('downloads');
async function download(filename,data){filename=filename.replace(/[\\/:*?"<>|]+/g,'-');
 const d=await dlP;
 if(d){try{await d.save({filename,data});toast('Archivo descargado: '+filename)}catch(e){if(e.code==='declined')return;toast(e.code==='rate_limited'?'Ya hay una descarga pendiente. Espera un momento.':'No se pudo descargar aquí. Abre la app en un navegador de escritorio.')}return}
 const a=document.createElement('a');a.href=URL.createObjectURL(data instanceof Blob?data:new Blob([data]));a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9000)}

/* ---------- almacenamiento ---------- */
// Cada archivo: meta {id,kind,name,created,updated,trash,dirty} + body (JSON). Local en IndexedDB; copia privada en la nube si está disponible.
const Store={metas:new Map,db:null,mem:new Map,cloud:null,uid:null,cloudState:'wait',subs:new Set,
 async open(){try{this.db=await new Promise((r,j)=>{const q=indexedDB.open('smartoffice',1);q.onupgradeneeded=()=>{q.result.createObjectStore('meta',{keyPath:'id'});q.result.createObjectStore('body')};q.onsuccess=()=>r(q.result);q.onerror=()=>j(q.error)});for(const m of await this.rq('meta','getAll'))this.metas.set(m.id,m)}catch(e){this.db=null}},
 rq(s,op,...a){return new Promise((r,j)=>{const t=this.db.transaction(s,/get/.test(op)?'readonly':'readwrite'),q=t.objectStore(s)[op](...a);if(/get/.test(op))q.onsuccess=()=>r(q.result);else t.oncomplete=()=>r();q.onerror=t.onabort=()=>j(q.error||t.error)})},
 emit(){this.subs.forEach(f=>f())},
 list(trash=false){return[...this.metas.values()].filter(m=>!m.gone&&!!m.trash===trash&&m.kind!=='agenda').sort((a,b)=>b.updated-a.updated)},
 async putMeta(m){this.metas.set(m.id,m);if(this.db)await this.rq('meta','put',m)},
 async getBody(id){let s=this.db?await this.rq('body','get',id):this.mem.get(id);const m=this.metas.get(id);
  if(m?.remote&&(!s||m.remote>m.updated||m.stale)){const c=await this.pull(id);if(c)return JSON.parse(c)}
  if(!s)throw Error('El contenido de este archivo todavía no está en este equipo. Comprueba la conexión.');return JSON.parse(s)},
 async save(m,body){const s=typeof body==='string'?body:JSON.stringify(body);m={...m,updated:Date.now(),dirty:1,size:s.length};delete m.stale;
  if(this.db){await this.rq('body','put',s,m.id)}else this.mem.set(m.id,s);await this.putMeta(m);this.push(m.id);this.emit();return m},
 async touch(id,ch,bump=true){const m={...this.metas.get(id),...ch,dirty:1};if(bump)m.updated=Date.now();await this.putMeta(m);this.push(id);this.emit();return m},
 async create(kind,name,body){return this.save({id:uid(),kind,name,created:Date.now()},body)},
 async purge(id){if(this.db)for(const k of['v:','h:'])await this.rq('body','delete',k+id).catch(()=>{});const m={...this.metas.get(id),gone:1,dirty:1,updated:Date.now()};await this.putMeta(m);if(this.db)await this.rq('body','delete',id);this.mem.delete(id);this.push(id);this.emit()},
 // nube: data/users/<yo>/<archivo> con el contenido en partes de hasta 60 000 caracteres
 col(){return this.cloud.collection('data/users/'+this.uid)},
 async connect(){const[db,user]=await Promise.all([useCap('db'),useCap('user')]);this.uid=db&&user?await user.id().catch(()=>null):null;if(!db||!this.uid){this.cloudState='off';this.emit();return}
  this.cloud=db;const tm=setTimeout(()=>{if(this.cloudState==='wait'){this.cloudState='slow';this.emit()}},10000);
  this.col().onSnapshot(async q=>{if(!q.metadata.fromCache){clearTimeout(tm);if(this.cloudState!=='on'){this.cloudState='on';for(const m of this.metas.values())if(m.dirty)this.push(m.id)}}
   for(const d of q.docs){const r=d.data(),l=this.metas.get(d.id);if(!r||!r.kind||d.metadata.hasPendingWrites)continue;
    if(!l){if(!r.gone)await this.putMeta({id:d.id,kind:r.kind,name:r.name,created:r.created,updated:r.updated,trash:r.trash||0,size:r.size,remote:r.updated,stale:1})}
    else if(r.updated>(l.remote||0)){if(l.dirty&&r.updated!==l.updated){
       if(l.updated<=r.updated&&!l.gone&&!l.stale&&!r.gone&&l.remote){const b=this.db?await this.rq('body','get',l.id):this.mem.get(l.id);if(b)await this.create(l.kind,l.name+' (copia de este equipo)',b)}
       if(l.updated>r.updated){await this.putMeta({...l,remote:r.updated});continue}}
      if(r.updated!==l.updated)await this.putMeta({...l,name:r.name,updated:r.updated,trash:r.trash||0,gone:r.gone||0,size:r.size,remote:r.updated,stale:1,dirty:0});
      if(SO.cur?.meta.id===d.id&&r.updated!==l.updated)SO.cur.remoteChange()}}
   this.emit()},()=>{clearTimeout(tm);this.cloudState='err';this.emit()})},
 q:new Map,run:new Set,
 push(id){if(this.cloudState!=='on')return;clearTimeout(this.q.get(id));this.q.set(id,setTimeout(()=>this.send(id),2500))},
 async send(id){if(this.run.has(id))return this.push(id);this.run.add(id);
  try{const m=this.metas.get(id);if(!m?.dirty)return;const d=this.col().doc(id);let n=0;
   if(m.stale&&!m.gone){const o=(await d.get()).data();if(!o)return;await d.set({...o,name:m.name,trash:m.trash||0,updated:m.updated})}
   else{const s=m.gone?'':this.db?await this.rq('body','get',id):this.mem.get(id);
   if(s&&s.length>6e6){await this.putMeta({...m,dirty:0,local:1});return}
   const old=(await d.get()).data();
   for(let i=0;s&&i<s.length;i+=60000)await d.collection('parts').doc('p'+n++).set({v:m.updated,s:s.slice(i,i+60000)});
   await d.set({kind:m.kind,name:m.name,created:m.created||0,updated:m.updated,trash:m.trash||0,gone:m.gone||0,size:m.size||0,n});
   for(let i=n;i<(old?.n||0);i++)await d.collection('parts').doc('p'+i).delete()}
   const now=this.metas.get(id);if(now.updated===m.updated)await this.putMeta({...now,dirty:0,local:0,remote:m.updated});else{await this.putMeta({...now,remote:m.updated});this.push(id)}
  }catch(e){this.fail=e.code;if(e.code==='quota_exceeded')toast('La nube está llena: este archivo queda guardado solo en este equipo.');else if(e.code==='unavailable'||e.code==='resource_exhausted')setTimeout(()=>this.push(id),15000)}
  finally{this.run.delete(id);this.emit()}},
 async pull(id){if(!this.cloud)return null;const d=this.col().doc(id),r=(await d.get()).data();if(!r)return null;
  const ps=await Promise.all([...Array(r.n)].map((_,i)=>d.collection('parts').doc('p'+i).get()));
  if(ps.some(p=>!p.exists||p.data().v!==r.updated&&p.data().v!==ps[0].data()?.v))return null;
  const s=ps.map(p=>p.data().s).join('');try{JSON.parse(s)}catch{return null}
  if(this.db)await this.rq('body','put',s,id);else this.mem.set(id,s);const m={...this.metas.get(id),updated:r.updated,remote:r.updated,dirty:0};delete m.stale;await this.putMeta(m);return s},
 status(id){const m=this.metas.get(id);if(!this.db&&this.cloudState!=='on')return'Sin espacio de guardado: descarga una copia';if(this.cloudState==='on'){if(m?.local)return'Guardado en este equipo (muy grande para la nube)';return m?.dirty?'Guardando en la nube…':'Guardado en tu nube privada'}return'Guardado en este equipo'}};

/* ---------- cinta de opciones ---------- */
// items: '|' | {ic|t,l(abel),fn,on()} | {sel:[[v,t]],get,fn,l} | {color,l,ic,fn} | {node}
function ribbon(tabs,color){const r=el(`<div class="rib" style="--c:${color}"><div class="tabs" role="tablist"></div><div class="tools" role="toolbar" aria-label="Herramientas"></div></div>`),tb=$('.tabs',r),tl=$('.tools',r);let cur=0,ref=[];
 const show=i=>{cur=i;$$('button',tb).forEach((b,j)=>b.setAttribute('aria-selected',i===j));tl.replaceChildren();ref=[];
  for(const it of tabs[i].items){if(!it)continue;if(it==='|'){tl.append(document.createElement('hr'));continue}if(it.node){tl.append(it.node);continue}
   if(it.sel){const s=el(`<select aria-label="${esc(it.l)}" title="${esc(it.l)}">${it.sel.map(([v,t])=>`<option value="${esc(v)}">${esc(t)}</option>`).join('')}</select>`);if(it.w)s.style.width=it.w+'px';s.onchange=()=>{it.fn(s.value);refresh()};tl.append(s);
    if(it.get)ref.push(()=>{const v=String(it.get()??'');if(document.activeElement===s)return;let o=[...s.options].find(o=>o.value===v);if(!o&&v){s.querySelector('[data-x]')?.remove();o=new Option(v,v);o.dataset.x=1;s.append(o)}s.value=v});continue}
   if(it.color!==undefined){const c=el(`<label class="col" title="${esc(it.l)}">${ic(it.ic)}<u style="background:${it.color}"></u><input type="color" aria-label="${esc(it.l)}" value="${it.color}"></label>`),inp=$('input',c);inp.onpointerdown=()=>it.pre?.();
    inp.onclick=()=>{};inp.oninput=()=>{it.color=inp.value;$('u',c).style.background=inp.value};inp.onchange=()=>it.fn(inp.value);tl.append(c);continue}
   const b=el(`<button class="${it.t?'tb':'ib'}" aria-label="${esc(it.l||it.t)}" title="${esc(it.l||it.t)}">${it.ic?ic(it.ic):''}${it.t?`<span>${esc(it.t)}</span>`:''}</button>`);b.onmousedown=e=>e.preventDefault();b.onclick=()=>{it.fn(b);refresh()};tl.append(b);
   if(it.on)ref.push(()=>b.setAttribute('aria-pressed',!!it.on()))}refresh()};
 const refresh=()=>ref.forEach(f=>f());
 tabs.forEach((t,i)=>{const b=el('<button role="tab"></button>');b.textContent=t.name;b.onmousedown=e=>e.preventDefault();b.onclick=()=>show(i);tb.append(b)});show(0);r.refresh=refresh;return r}

/* ---------- marco del editor ---------- */
async function openFile(id){if(SO.opening)return;SO.opening=true;try{await openFile1(id)}finally{SO.opening=false}}
async function openFile1(id){await closeCur();const meta=Store.metas.get(id);if(!meta||meta.gone){location.hash='';return showHome()}
 const K=KINDS[meta.kind];let body,first;try{body=await Store.getBody(id);first=JSON.stringify(body)}catch(e){toast(e.message);location.hash='';return showHome()}
 const hash='f-'+id;if(location.hash!=='#'+hash){SO.skip=1;location.hash=hash}
 const root=el(`<div class="ed"><header class="bar" style="background:${K.color}"><button class="ib" aria-label="Volver al inicio" title="Inicio">${ic('back')}</button><button class="fm" aria-haspopup="menu" title="Archivo">${ic('folder')}<span>Archivo</span></button><input class="nm" id="fileName" aria-label="Nombre del archivo" autocomplete="off"><span class="st" role="status"></span><button class="ib sv" aria-label="Guardar" title="Guardar (Ctrl+S)">${ic('disk')}</button><button class="ib pr" aria-label="Imprimir" title="Imprimir (Ctrl+P)">${ic('print')}</button><button class="btn dl">${ic('down')}<span>Descargar</span></button><claude-share></claude-share></header><div class="host" style="flex:1;display:flex;flex-direction:column;min-height:0"></div></div>`);
 $('#app').replaceChildren(root);document.title=meta.name+' · Smart Office';const nm=$('.nm',root),st=$('.st',root);nm.value=meta.name;
 const cur=SO.cur={meta,ed:null,edited:false,root,link:null,name:()=>nm.value.trim()||meta.name,
  setStatus(){st.textContent=Store.status(meta.id)},
  save:debounce(()=>cur.flush(),900),
  async flush(){cur.save.cancel();if(!cur.edited)return;cur.edited=false;try{const s=JSON.stringify(cur.ed.getBody());Object.assign(cur.meta,await Store.save(Store.metas.get(meta.id),s));FileMenu.autosnap(id,s)}catch(e){cur.edited=true;st.textContent='No se pudo guardar: descarga una copia';return}cur.setStatus()},
  changed(){cur.edited=true;st.textContent='Guardando…';cur.save()},
  async remoteChange(){if(cur.edited){return}toast('Se actualizó desde otro equipo');cur.ed?.destroy?.();SO.cur=null;openFile(id)}};
 nm.onchange=()=>cur.renaming=(async()=>{const v=nm.value.trim()||meta.name;nm.value=v;await cur.flush();await Store.touch(id,{name:v});document.title=v+' · Smart Office'})();nm.onkeydown=e=>{if(e.key==='Enter')nm.blur()};
 $('.ib',root).onclick=()=>goHome();
 $('.dl',root).onclick=e=>{nm.blur();menu(e.currentTarget,cur.ed.exports.map(x=>({t:x.t,ic:x.ic||K.icon,fn:()=>runExport(x)})))};
 $('.fm',root).onclick=e=>{nm.blur();FileMenu.open(e.currentTarget)};$('.sv',root).onclick=()=>FileMenu.save();$('.pr',root).onclick=()=>FileMenu.print();
 cur.ed=K.mount($('.host',root),body,{changed:cur.changed,name:()=>nm.value||'Sin título',meta});cur.setStatus();FileMenu.loadLink(cur);FileMenu.snapshot(id,first)}
async function runExport(x){toast('Preparando el archivo…',20000);try{const r=await x.fn();$('.toast')?.remove();if(r)await download(r.name,r.data)}catch(e){console.error(e);toast(e.message?.startsWith('No se')?e.message:'No se pudo crear el archivo: '+(e.message||e))}}
async function closeCur(){const c=SO.cur;if(!c)return;await c.flush();c.ed?.destroy?.();SO.cur=null}
async function goHome(){await closeCur();if(location.hash){SO.skip=1;history.replaceState(null,'',location.pathname+location.search+'#inicio')}showHome()}
addEventListener('hashchange',()=>{if(SO.skip){SO.skip=0;return}route()});
async function route(){const h=location.hash.slice(1);if(h.startsWith('f-')&&Store.metas.has(h.slice(2)))return openFile(h.slice(2));await closeCur();showHome()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)SO.cur?.flush()});addEventListener('pagehide',()=>SO.cur?.flush());
Store.subs.add(()=>{if(SO.cur&&!SO.cur.edited)SO.cur.setStatus()});
