// Editor de texto enriquecido compartido por Documentos y Notas
class Rich{
 constructor(node,onchange){this.el=node;this.cb=onchange;node.classList.add('rt');node.contentEditable='true';node.spellcheck=true;node.lang='es';this.hist=[];this.pos=-1;this.range=null;
  document.execCommand('defaultParagraphSeparator',false,'p');
  this.snap=debounce(()=>this.push(),350);
  this.onsel=()=>{const s=getSelection();if(s.rangeCount&&node.contains(s.anchorNode)&&node.contains(s.focusNode)){this.range=s.getRangeAt(0).cloneRange();this.onstate?.()}};
  document.addEventListener('selectionchange',this.onsel);
  node.addEventListener('input',()=>{this.snap();this.cb()});
  node.addEventListener('keydown',e=>this.key(e));
  node.addEventListener('paste',e=>this.paste(e));
  node.addEventListener('drop',async e=>{const f=[...e.dataTransfer.files].find(f=>f.type.startsWith('image/'));if(f){e.preventDefault();e.stopPropagation();this.image(await readImage(f))}});
  node.addEventListener('click',e=>{const li=e.target.closest('ul.chk li');if(li&&e.offsetX<0&&e.target===li){li.classList.toggle('on');this.touch()}
   $$('img.sel',node).forEach(i=>i.classList.remove('sel'));if(e.target.tagName==='IMG'){e.target.classList.add('sel');const r=document.createRange();r.selectNode(e.target);const s=getSelection();s.removeAllRanges();s.addRange(r);this.imgMenu(e.target)}
   const a=e.target.closest('a');if(a)menu(a,[{t:'Editar vínculo',ic:'edit',fn:()=>this.link(a)},{t:'Copiar dirección',ic:'copy',fn:()=>copyText(a.href)},{t:'Quitar vínculo',ic:'x',fn:()=>{a.replaceWith(...a.childNodes);this.touch()}}])});}
 set(html){this.el.innerHTML=cleanHtml(html||'<p><br></p>');this.hist=[];this.pos=-1;this.range=null;this.push()}
 get(){const c=this.el.cloneNode(true);$$('img.sel',c).forEach(i=>i.classList.remove('sel'));$$('mark.hit',c).forEach(m=>m.replaceWith(...m.childNodes));return c.innerHTML}
 destroy(){document.removeEventListener('selectionchange',this.onsel);this.snap.cancel()}
 // historial propio: incluye tablas, imágenes y reemplazos
 off(){this.live();const r=this.range;if(!r||!this.el.contains(r.startContainer))return null;const m=(n,o)=>{const q=document.createRange();q.selectNodeContents(this.el);q.setEnd(n,o);return q.toString().length};return[m(r.startContainer,r.startOffset),m(r.endContainer,r.endOffset)]}
 push(){this.snap.cancel();const h=this.get();if(this.hist[this.pos]?.h===h)return;this.hist.length=this.pos+1;this.hist.push({h,o:this.off()});if(this.hist.length>120)this.hist.shift();this.pos=this.hist.length-1}
 go(d){if(this.snap.pending())this.push();const n=this.hist[this.pos+d];if(!n)return;this.pos+=d;this.el.innerHTML=n.h;if(n.o)this.select(n.o);this.cb()}
 undo(){this.go(-1)} redo(){this.go(1)}
 select([a,b]){const w=document.createTreeWalker(this.el,4);let n,p=0,r=document.createRange(),A=0,last;while(n=w.nextNode()){const l=n.length;if(!A&&p+l>=a){r.setStart(n,a-p);A=1}if(p+l>=b){r.setEnd(n,b-p);last=1;break}p+=l}if(!A||!last)return;this.el.focus();const s=getSelection();s.removeAllRanges();s.addRange(r);this.range=r.cloneRange()}
 focus(){const s=getSelection();if(document.activeElement===this.el&&s.rangeCount&&this.el.contains(s.anchorNode)){this.range=s.getRangeAt(0).cloneRange();return}this.el.focus({preventScroll:true});if(this.range&&this.el.contains(this.range.startContainer)){s.removeAllRanges();s.addRange(this.range)}else{const r=document.createRange();r.selectNodeContents(this.el);r.collapse(false);s.removeAllRanges();s.addRange(r)}}
 touch(){this.push();this.cb()}
 cmd(c,v,css=true){this.focus();document.execCommand('styleWithCSS',false,css);document.execCommand(c,false,v);if(/List|dent/.test(c))this.fixLists();this.touch()}
 fixLists(){const s=getSelection(),a=[s.anchorNode,s.anchorOffset,s.focusNode,s.focusOffset];let m=0;$$('p>ul,p>ol,p>table',this.el).forEach(l=>{const p=l.parentNode;if(p?.tagName==='P'){p.replaceWith(...p.childNodes);m=1}});if(m&&a[0]?.isConnected)s.setBaseAndExtent(...a)}
 state(c){try{return document.queryCommandState(c)}catch{return false}}
 live(){const s=getSelection();if(document.activeElement===this.el&&s.rangeCount&&this.el.contains(s.anchorNode))this.range=s.getRangeAt(0).cloneRange()}
 node(){this.live();let n=this.range?.startContainer;if(n&&n.nodeType===3)n=n.parentNode;return n&&this.el.contains(n)?n:null}
 up(sel){const n=this.node()?.closest?.(sel);return n&&this.el.contains(n)&&n!==this.el?n:null}
 cs(p){const n=this.node();return n?getComputedStyle(n)[p]:''}
 size(pt){this.focus();document.execCommand('styleWithCSS',false,false);document.execCommand('fontSize',false,'7');$$('font[size="7"]',this.el).forEach(f=>{const s=document.createElement('span');s.style.fontSize=pt+'pt';if(f.face)s.style.fontFamily=f.face;if(f.color)s.style.color=f.color;s.append(...f.childNodes);$$('[style*="font-size"]',s).forEach(x=>x.style.fontSize='');f.replaceWith(s);const r=document.createRange();r.selectNodeContents(s);const g=getSelection();g.removeAllRanges();g.addRange(r)});this.touch()}
 blocks(){this.focus();const r=getSelection().getRangeAt(0),q=$$('p,h1,h2,h3,li,blockquote,pre,td>div',this.el).filter(b=>r.intersectsNode(b));return q.length?q:[this.up('p,h1,h2,h3,li,blockquote,pre,div')].filter(Boolean)}
 blockStyle(p,v){this.blocks().forEach(b=>b.style[p]=v);this.touch()}
 insert(html){this.focus();document.execCommand('insertHTML',false,cleanHtml(html));this.touch()}
 blockInsert(html){this.focus();const top=(()=>{let n=getSelection().anchorNode;while(n&&n.parentNode!==this.el)n=n.parentNode;return n})(),t=document.createElement('template');t.innerHTML=cleanHtml(html);const ns=[...t.content.childNodes];
  if(top){const emptyP=top.nodeName==='P'&&!top.textContent&&!top.querySelector?.('img');top.after(...ns);if(emptyP)top.remove()}else this.el.append(...ns);
  let l=ns.at(-1);if(!l.nextElementSibling||l.classList?.contains('pb')&&!l.nextElementSibling){l.after(el('<p><br></p>'))}const r=document.createRange(),c=ns[0].querySelector?.('td,th')||l.nextElementSibling;r.setStart(c,0);r.collapse(true);const s=getSelection();s.removeAllRanges();s.addRange(r);this.range=r;this.touch()}
 image({src,w}){this.insert(`<img src="${src}" width="${Math.min(w,560)}" alt="">`)}
 async pickImage(){const f=await pickFile('image/*');if(f)try{this.image(await readImage(f))}catch(e){toast(e.message)}}
 imgMenu(im){const W=this.el.clientWidth,s=k=>()=>{im.removeAttribute('height');im.style.width=im.style.height='';im.width=Math.round(W*k);this.touch()},fl=v=>()=>{im.style.float=v;im.style.margin=v==='none'?'':v==='left'?'4px 14px 8px 0':'4px 0 8px 14px';this.touch()};
  menu(im,[{t:'Ancho 25 %',fn:s(.25)},{t:'Ancho 50 %',fn:s(.5)},{t:'Ancho completo',fn:s(1)},'-',{t:'Texto a la derecha',ic:'left',fn:fl('left')},{t:'Texto a la izquierda',ic:'right',fn:fl('right')},{t:'En línea con el texto',ic:'center',fn:fl('none')},'-',{t:'Texto alternativo',ic:'edit',fn:async()=>{const v=await askText('Texto alternativo','Describe la imagen',im.alt);if(v!==null){im.alt=v;this.touch()}}},{t:'Eliminar imagen',ic:'trash',fn:()=>{im.remove();this.touch()}}])}
 async link(a){const sel=this.range?.toString()||'',v=await dialog({title:a?'Editar vínculo':'Insertar vínculo',html:`<label>Texto<input name="t" id="lkT" value="${esc(a?a.textContent:sel)}"></label><label>Dirección<input name="u" id="lkU" placeholder="https://" value="${esc(a?.getAttribute('href')||'')}"></label>`});if(!v||!v.u.trim())return;
  let u=v.u.trim();if(!/^(https?:|mailto:|tel:|#)/i.test(u))u=/@/.test(u)&&!/\//.test(u)?'mailto:'+u:'https://'+u;if(a){a.href=u;a.textContent=v.t||u;this.touch()}else this.insert(`<a href="${esc(u)}">${esc(v.t||u)}</a>`)}
 async table(){const v=await dialog({title:'Insertar tabla',html:`<div class="g2"><label>Filas<input type="number" id="tbR" name="r" min="1" max="100" value="3"></label><label>Columnas<input type="number" id="tbC" name="c" min="1" max="20" value="3"></label></div><label class="ck"><input type="checkbox" name="h" id="tbH" checked> Primera fila como encabezado</label>`});if(!v)return;const R=clamp(+v.r||3,1,100),C=clamp(+v.c||3,1,20);
  this.blockInsert('<table><tbody>'+[...Array(R)].map((_,i)=>'<tr>'+(v.h&&!i?'<th><br></th>':'<td><br></td>').repeat(C)+'</tr>').join('')+'</tbody></table>')}
 tableMenu(btn){const c=this.up('td,th');if(!c)return this.table();const tr=c.parentNode,t=c.closest('table'),i=c.cellIndex,cell=h=>el(`<table><tr><${h?'th':'td'}><br></${h?'th':'td'}></tr></table>`).querySelector('td,th'),T=f=>()=>{f();this.touch()};
  const row=()=>{const r=document.createElement('tr');for(let k=0;k<tr.cells.length;k++)r.append(cell());return r},col=d=>()=>{[...t.rows].forEach(r=>{const x=r.cells[Math.min(i,r.cells.length-1)];x[d](cell(x.tagName==='TH'))});this.touch()};
  menu(btn,[{t:'Fila arriba',ic:'rowp',fn:T(()=>tr.before(row()))},{t:'Fila abajo',ic:'rowp',fn:T(()=>tr.after(row()))},{t:'Columna a la izquierda',ic:'colp',fn:col('before')},{t:'Columna a la derecha',ic:'colp',fn:col('after')},'-',{t:'Color de celda',ic:'fill',fn:async()=>{const v=await dialog({title:'Color de celda',html:`<label>Color<input type="color" name="c" id="tcC" value="#fff3bf" style="width:100%;height:44px"></label>`});if(v){c.style.backgroundColor=v.c;this.touch()}}},'-',{t:'Eliminar fila',ic:'trash',fn:T(()=>{tr.remove();if(!t.rows.length)t.remove()})},{t:'Eliminar columna',ic:'trash',fn:T(()=>{[...t.rows].forEach(r=>r.cells[i]?.remove());if(!t.rows[0]?.cells.length)t.remove()})},{t:'Eliminar tabla',ic:'trash',fn:T(()=>t.remove())}])}
 checklist(){const u=this.up('ul.chk');if(u){u.classList.remove('chk');return this.touch()}if(!this.up('ul'))this.cmd('insertUnorderedList');const n=this.up('ul')||$$('ul',this.el).at(-1);n?.classList.add('chk');this.touch()}
 clear(){this.cmd('removeFormat');this.blocks().forEach(b=>b.removeAttribute('style'));this.touch()}
 key(e){const k=e.key.toLowerCase(),c=e.ctrlKey||e.metaKey;
  if(c&&!e.altKey){const go=f=>{e.preventDefault();f()};
   if(k==='z')return go(()=>e.shiftKey?this.redo():this.undo());if(k==='y')return go(()=>this.redo());if(k==='k')return go(()=>this.link());
   if(k==='b'||k==='n'&&!e.shiftKey)return go(()=>this.cmd('bold'));if(k==='i')return go(()=>this.cmd('italic'));if(k==='u'||k==='s'&&e.shiftKey)return go(()=>this.cmd('underline'));
   if(e.shiftKey&&'lerj'.includes(k)&&k)return go(()=>this.cmd({l:'justifyLeft',e:'justifyCenter',r:'justifyRight',j:'justifyFull'}[k]));
   if(k==='s')return go(()=>SO.cur?.flush())}
  if(e.key==='Tab'){e.preventDefault();const td=this.up('td,th');if(td){const cs=$$('td,th',td.closest('table')),n=cs[cs.indexOf(td)+(e.shiftKey?-1:1)];if(n){const r=document.createRange();r.selectNodeContents(n);const s=getSelection();s.removeAllRanges();s.addRange(r)}else if(!e.shiftKey){const r=document.createElement('tr');for(const _ of td.parentNode.cells)r.append(el('<table><tr><td><br></td></tr></table>').querySelector('td'));td.parentNode.after(r);const g=document.createRange();g.setStart(r.cells[0],0);getSelection().removeAllRanges();getSelection().addRange(g);this.touch()}}
   else if(this.up('li'))this.cmd(e.shiftKey?'outdent':'indent');else this.insert('&emsp;')}
  if(e.key===' '){const n=getSelection().anchorNode,b=this.up('p');if(b&&n?.nodeType===3&&!this.up('li')){const t=n.data.slice(0,getSelection().anchorOffset),m={'#':'h1','##':'h2','###':'h3','-':'ul','*':'ul','1.':'ol','[]':'chk'}[t];if(m&&b.textContent.startsWith(t)&&b.firstChild===n){e.preventDefault();n.deleteData(0,t.length);if(!b.textContent)b.innerHTML='<br>';const r=document.createRange();r.setStart(b,0);this.range=r;m==='ul'?this.cmd('insertUnorderedList'):m==='ol'?this.cmd('insertOrderedList'):m==='chk'?this.checklist():this.cmd('formatBlock',m)}}}
  if(e.key==='Enter'&&!e.shiftKey&&this.up('h1,h2,h3,blockquote')){setTimeout(()=>{if(this.up('h1,h2,h3')&&!this.up('h1,h2,h3').textContent)document.execCommand('formatBlock',false,'p')})}}
 async paste(e){const d=e.clipboardData,f=[...d.files].find(f=>f.type.startsWith('image/'));e.preventDefault();const h=d.getData('text/html');
  if(h){let x=cleanHtml(h);const t=document.createElement('div');t.innerHTML=x;$$('*',t).forEach(n=>{n.removeAttribute('class');if(n.style.length){const k={};for(const p of['fontWeight','fontStyle','textDecorationLine','color','backgroundColor','fontSize','fontFamily','textAlign'])if(n.style[p]&&!/^(initial|inherit|transparent|normal|windowtext|rgba\(0, 0, 0, 0\))$/.test(n.style[p]))k[p]=n.style[p];n.removeAttribute('style');Object.assign(n.style,k)}});this.insert(t.innerHTML);return}
  if(f)return this.image(await readImage(f));
  const t=d.getData('text/plain');if(t){this.focus();this.insert(t.split(/\r?\n/).length>1&&!this.up('li,td,pre')?t.split(/\r?\n/).map(l=>`<p>${esc(l)||'<br>'}</p>`).join(''):esc(t).replace(/\r?\n/g,'<br>'))}}
 // botones comunes de la cinta
 tools(){const c=(k,l,x)=>({ic:k,l,fn:()=>this.cmd(x),on:()=>this.state(x)});return[
  {ic:'undo',l:'Deshacer (Ctrl+Z)',fn:()=>this.undo()},{ic:'redo',l:'Rehacer (Ctrl+Y)',fn:()=>this.redo()},'|',
  {sel:[['p','Normal'],['h1','Título 1'],['h2','Título 2'],['h3','Título 3'],['blockquote','Cita'],['pre','Código']],l:'Estilo',get:()=>this.up('h1,h2,h3,blockquote,pre')?.tagName.toLowerCase()||'p',fn:v=>{if(this.up('blockquote')&&v!=='blockquote')this.cmd('outdent');this.cmd('formatBlock',v)}},
  {sel:FONTS.map(f=>[f,f]),l:'Fuente',w:140,get:()=>(this.cs('fontFamily')||'Arial').split(',')[0].replace(/["']/g,''),fn:v=>this.cmd('fontName',v)},
  {sel:[8,9,10,11,12,14,16,18,20,24,28,36,48,72].map(n=>[n,n]),l:'Tamaño',get:()=>Math.round(parseFloat(this.cs('fontSize')||'14.67')*7.5)/10,fn:v=>this.size(+v)},'|',
  c('bold','Negrita (Ctrl+B)','bold'),c('italic','Cursiva (Ctrl+I)','italic'),c('under','Subrayado (Ctrl+U)','underline'),c('strike','Tachado','strikeThrough'),c('sub','Subíndice','subscript'),c('sup','Superíndice','superscript'),
  {color:'#c0261c',ic:'color',l:'Color del texto',fn:v=>this.cmd('foreColor',v)},{color:'#ffe066',ic:'hi',l:'Resaltado',fn:v=>this.cmd('hiliteColor',v)},{ic:'clear',l:'Borrar formato',fn:()=>this.clear()},'|',
  c('left','Alinear a la izquierda','justifyLeft'),c('center','Centrar','justifyCenter'),c('right','Alinear a la derecha','justifyRight'),c('just','Justificar','justifyFull'),
  {sel:[['','Interlineado'],['1','1.0'],['1.15','1.15'],['1.5','1.5'],['2','2.0'],['3','3.0']],l:'Interlineado',get:()=>this.up('p,h1,h2,h3,li')?.style.lineHeight||'',fn:v=>this.blockStyle('lineHeight',v)},'|',
  c('ul','Viñetas','insertUnorderedList'),c('ol','Numeración','insertOrderedList'),{ic:'chk',l:'Lista de tareas',fn:()=>this.checklist(),on:()=>this.up('ul.chk')},{ic:'out',l:'Reducir sangría',fn:()=>this.cmd('outdent')},{ic:'ind',l:'Aumentar sangría',fn:()=>this.cmd('indent')}]}
}
const FONTS=['Arial','Calibri','Times New Roman','Georgia','Verdana','Tahoma','Courier New','Manrope'];
