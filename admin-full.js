/* Admin completo SITIDY — camada funcional (design/media/textos aprovados intactos).
   Pagamento online fica para depois (decisão da dona). Edições guardam neste
   aparelho e tentam sincronizar no Supabase existente (site_settings) quando ligado. */
(function(){
"use strict";
var SLUG=(document.documentElement.getAttribute("data-slug")||location.hostname.split(".")[0]||"").toLowerCase();
if(["apice","alivia","mare","doura"].indexOf(SLUG)<0){var t=document.title.toLowerCase();SLUG=t.indexOf("pice")>0?"apice":t.indexOf("alivia")>=0?"alivia":t.indexOf("mar")>=0?"mare":"doura";}
var KEY=SLUG+"_adminfull_v1", IS_NEW=(SLUG==="mare"||SLUG==="doura");
var DEF={pass:"admin123",brand:{name:"",logoText:"",logoImg:""},contact:{cidade:"",morada:"",telefone:"",whatsapp:"",email:"",horarios:"",taxa:""},
 texts:{},media:{},links:{},cats:null,items:null,extraCats:null,catAssign:{},extra:{},orderState:{},chatLocal:[]};
function load(){try{var d=JSON.parse(localStorage.getItem(KEY));if(d)return Object.assign(JSON.parse(JSON.stringify(DEF)),d);}catch(e){}return JSON.parse(JSON.stringify(DEF));}
var S=load();
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){note("Espaço do navegador cheio: imagem/vídeo grande demais para guardar neste aparelho.");return false;}syncRemote();return true;}
function note(m){var n=document.getElementById("af-note");if(n)n.textContent=m;}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function $(s,r){return (r||document).querySelector(s);} function $$(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));}
/* --- Supabase existente (apice/alivia): tenta site_settings; falha = só local, honesto --- */
var remoteOK=null;
function syncRemote(){if(IS_NEW||typeof api!=="function")return;
 api("/rest/v1/site_settings","POST",{site:SLUG,key:"adminfull",value:S},null,"resolution=merge-duplicates,return=minimal")
 .then(function(){remoteOK=true;}).catch(function(){remoteOK=false;});}
function loadRemote(){if(IS_NEW||typeof api!=="function")return;
 api("/rest/v1/site_settings?site=eq."+SLUG+"&key=eq.adminfull&select=value","GET")
 .then(function(r){if(r&&r[0]&&r[0].value){S=Object.assign(JSON.parse(JSON.stringify(DEF)),r[0].value);localStorage.setItem(KEY,JSON.stringify(S));remoteOK=true;applyAll();}}).catch(function(){remoteOK=false;});}
/* --- caminhos estáveis para textos/media/links estáticos --- */
var SKIP=["rail","grid","grid2","chips","chips2","filters","modal","sheet","toast","adminPanel","view-admin","view-chat","view-auth","view-account","view-pay","view-detail","chatlog","accList","adminEnroll","adminUsers","suiteList","expRow","galGrid","lista","abas","cartoes","mesaItens","chatMsgs","overlay","lightbox"];
function inSkip(el){for(var n=el;n&&n!==document.body;n=n.parentElement){if(n.id&&SKIP.indexOf(n.id)>=0)return true;if(n.classList&&(n.classList.contains("af-panel")||n.classList.contains("chatbox")))return true;}return false;}
function pathOf(el){var parts=[];for(var n=el;n&&n!==document.body;n=n.parentElement){var i=1,s=n;while((s=s.previousElementSibling))if(s.tagName===n.tagName)i++;parts.unshift(n.tagName.toLowerCase()+":nth-of-type("+i+")");}return "body>"+parts.join(">");}
function byPath(p){try{return document.querySelector(p);}catch(e){return null;}}
function textEls(){return $$("h1,h2,h3,h4,p,a,button,li,small,span,div").filter(function(el){
 if(inSkip(el)||el.children.length>0)return false;var tx=(el.textContent||"").trim();return tx.length>0&&tx.length<400;});}
function mediaEls(){return $$("img,video").filter(function(el){return !inSkip(el);});}
function linkEls(){return $$("a,button").filter(function(el){return !inSkip(el)&&(el.textContent||"").trim();});}
/* --- itens apice/alivia --- */
function srcItems(){if(SLUG==="apice"&&typeof COURSES!=="undefined")return COURSES.map(function(c){return{id:c.id,cat:c.cat,name:c.title,price:c.price,img:c.img,desc:c.desc,extra:(c.hours||"")+" · "+(c.lessons||"")+" aulas",prog:(c.prog||[]).join("\n")};});
 if(SLUG==="alivia"&&typeof PROD!=="undefined")return PROD.map(function(p){return{id:p.id,cat:p.cat,name:p.nome,price:p.preco,img:p.img,desc:p.desc,extra:p.det||"",page:1};})
  .concat(PROD2.map(function(p){return{id:p.id,cat:p.cat,name:p.nome,price:p.preco,img:p.img,desc:p.desc,extra:p.det||"",page:2};}));return[];}
function items(){if(!S.items)S.items=srcItems();return S.items;}
function cats(){if(!S.cats){var seen=[];items().forEach(function(i){if(seen.indexOf(i.cat)<0)seen.push(i.cat);});S.cats=seen;}return S.cats;}
function applyItems(){if(IS_NEW||!S.items)return;
 if(SLUG==="apice"&&typeof COURSES!=="undefined"){COURSES.splice.apply(COURSES,[0,COURSES.length].concat(S.items.map(function(i){var o=COURSES.filter(function(c){return c.id===i.id;})[0]||{};
   return{id:i.id,cat:i.cat,title:i.name,img:i.img,price:+i.price||0,hours:o.hours||"",lessons:o.lessons||0,desc:i.desc,prog:(i.prog||"").split("\n").filter(Boolean)};})));
  var f=$("#filters");if(f){var cs=["Todos"].concat(cats());f.innerHTML=cs.map(function(c,j){return '<button class="'+(j===0?"on":"")+'" data-afcat="'+esc(c)+'">'+esc(c)+"</button>";}).join("");
   $$("[data-afcat]",f).forEach(function(b){b.onclick=function(){$$("button",f).forEach(function(x){x.classList.remove("on");});b.classList.add("on");if(typeof renderCourses==="function")renderCourses(b.getAttribute("data-afcat"));};});}
  if(typeof renderCourses==="function")renderCourses();}
 if(SLUG==="alivia"&&typeof PROD!=="undefined"){var m=function(i){return{id:i.id,cat:i.cat,nome:i.name,preco:+i.price||0,img:i.img,desc:i.desc,det:i.extra||""};};
  PROD.splice.apply(PROD,[0,PROD.length].concat(S.items.filter(function(i){return i.page!==2;}).map(m)));
  PROD2.splice.apply(PROD2,[0,PROD2.length].concat(S.items.filter(function(i){return i.page===2;}).map(m)));
  if(typeof renderChips==="function")renderChips();if(typeof renderGrid==="function")renderGrid();
  if(typeof renderChips2==="function")renderChips2();if(typeof renderGrid2==="function")renderGrid2();}}
/* --- aplicar no site público --- */
function applyAll(){
 Object.keys(S.texts).forEach(function(p){var el=byPath(p);if(el)el.textContent=S.texts[p];});
 Object.keys(S.media).forEach(function(p){var el=byPath(p);if(!el)return;if(el.tagName==="VIDEO"){el.src=S.media[p];el.load&&el.load();}else el.src=S.media[p];});
 Object.keys(S.links).forEach(function(p){var el=byPath(p);if(el&&el.tagName==="A")el.href=S.links[p];});
 if(S.brand.name){document.title=S.brand.name+" — "+document.title.split("—").slice(1).join("—").trim();}
 if(S.brand.logoText)$$(".logo,.flogo").forEach(function(el){if(el.children.length===0)el.textContent=S.brand.logoText;});
 if(S.brand.logoImg)$$(".logo").forEach(function(el){el.innerHTML='<img src="'+S.brand.logoImg+'" alt="'+esc(S.brand.name||"")+'" style="max-height:44px;width:auto">';});
 var c=S.contact;
 if(c.whatsapp)$$('a[href*="wa.me"]').forEach(function(a){a.href="https://wa.me/"+c.whatsapp.replace(/\D/g,"");});
 if(c.telefone)$$('a[href^="tel:"]').forEach(function(a){a.href="tel:"+c.telefone.replace(/[^\d+]/g,"");});
 if(c.email)$$('a[href^="mailto:"]').forEach(function(a){a.href="mailto:"+c.email;a.textContent=c.email;});
 applyItems();applyNew();}
function applyNew(){if(!IS_NEW)return;var e=S.extra||{};
 if(SLUG==="mare"){var loc=[e.morada,e.cidade].filter(Boolean).join(", ");
  if(loc){var f=$("#footLocal");if(f)f.textContent=loc;var m=$("#menuLocal");if(m)m.textContent=loc;}
  if(e.horarios){var ft=$("#footText");if(ft&&!ft.textContent)ft.textContent=e.horarios;}
  if(e.heroLink){var h=$("#heroCta");if(h)h.href=e.heroLink;}
  if(typeof openSuite==="function"&&!window.__afSuite){window.__afSuite=1;var _os=openSuite;window.openSuite=function(id){_os(id);var d=newData();var x=d&&(d.suites||[]).filter(function(y){return y.id===id;})[0];var k=$("#mKicker");if(k&&x&&x.cat&&k.textContent.indexOf(x.cat)<0)k.textContent=x.cat+" · "+k.textContent;};}
  if(e.email){var fw=$("#footWhats");if(fw&&fw.parentElement&&!$("#af-mail")){var a=document.createElement("a");a.id="af-mail";a.href="mailto:"+e.email;a.textContent=e.email;fw.parentElement.appendChild(document.createElement("br"));fw.parentElement.appendChild(a);}}}
 if(SLUG==="doura"){if(e.heroLink){var hb=$("#heroBtn");if(hb)hb.href=e.heroLink;}
  if(e.cidade){var cp=$("#contactosPe");if(cp&&cp.textContent.indexOf(e.cidade)<0)cp.textContent=cp.textContent.replace(/\s+$/,"")+" · "+e.cidade;}
  if(e.email){var cp2=$("#contactosPe");if(cp2&&cp2.textContent.indexOf(e.email)<0)cp2.textContent+=" · "+e.email;}}}
/* --- ficheiro -> dataURL (imagem reduzida; vídeo como está, com aviso de tamanho) --- */
function fileData(file,cb){if(!file)return;
 if(file.type.indexOf("image/")===0){var img=new Image();img.onload=function(){var sc=Math.min(1,1000/Math.max(img.width,img.height));
   var cv=document.createElement("canvas");cv.width=Math.round(img.width*sc);cv.height=Math.round(img.height*sc);
   cv.getContext("2d").drawImage(img,0,0,cv.width,cv.height);cb(cv.toDataURL("image/jpeg",.82));};img.onerror=function(){note("Não consegui ler essa imagem.");};img.src=URL.createObjectURL(file);}
 else{var r=new FileReader();r.onload=function(){cb(r.result);};r.readAsDataURL(file);}}
/* ================= PAINEL ================= */
var CSS=".af-panel{font-family:inherit;text-align:left}.af-panel h3{margin:26px 0 8px;font-size:17px}.af-panel label{display:block;font-size:12px;opacity:.75;margin:10px 0 3px}"+
".af-panel input,.af-panel textarea,.af-panel select{width:100%;padding:10px;border:1px solid #8886;border-radius:8px;background:transparent;color:inherit;font:inherit;box-sizing:border-box}"+
".af-panel button{padding:9px 14px;border-radius:999px;border:1px solid #8888;background:transparent;color:inherit;cursor:pointer;font:inherit;margin:4px 4px 4px 0}"+
".af-row{display:flex;gap:8px;align-items:center}.af-row>*{flex:1}.af-card{border:1px solid #8885;border-radius:12px;padding:12px;margin:10px 0}.af-thumb{width:72px;height:54px;object-fit:cover;border-radius:8px;flex:none}"+
"#af-note{font-size:13px;margin:10px 0}.af-small{font-size:12px;opacity:.7}";
function field(label,val,attr,type){return "<label>"+esc(label)+'</label><input type="'+(type||"text")+'" value="'+esc(val||"")+'" '+attr+">";}
function panelHTML(){
 var h='<div class="af-panel" id="af-panel"><style>'+CSS+'</style><div id="af-note"></div>';
 h+="<p class='af-small'>Pagamento online fica para depois. "+(IS_NEW?"As alterações guardam neste aparelho (localStorage); para publicar para todos, exportar/publicar como já faz neste painel.":
   "As alterações guardam neste aparelho e tentam sincronizar no Supabase do site; se o Supabase recusar (permissões), ficam só neste aparelho até isso ser ligado.")+"</p>";
 if(!IS_NEW){
  h+="<h3>Marca e contactos</h3>"+field("Nome do negócio",S.brand.name,'data-af="brand.name"')+field("Texto do logo",S.brand.logoText,'data-af="brand.logoText"')
   +'<label>Logo (ficheiro)</label><input type="file" accept="image/*" id="af-logo">'
   +field("Cidade",S.contact.cidade,'data-af="contact.cidade"')+field("Morada",S.contact.morada,'data-af="contact.morada"')
   +field("Telefone",S.contact.telefone,'data-af="contact.telefone"')+field("WhatsApp (número)",S.contact.whatsapp,'data-af="contact.whatsapp"')
   +field("Email",S.contact.email,'data-af="contact.email"')+field("Horários",S.contact.horarios,'data-af="contact.horarios"')
   +field(SLUG==="alivia"?"Taxa de entrega (MT)":"Taxa (MT ou %)",S.contact.taxa,'data-af="contact.taxa"');
  h+="<h3>Textos, botões e links</h3><p class='af-small'>Cada linha é um texto do site (hero, secções, botões). Editar e guardar reflete no site.</p><div id='af-texts'></div>";
  h+="<h3>Imagens e vídeos (por ficheiro)</h3><div id='af-media'></div>";
  h+="<h3>Categorias</h3><div id='af-cats'></div><div class='af-row'><input id='af-newcat' placeholder='Nova categoria'><button id='af-addcat' type='button'>Adicionar categoria</button></div>";
  h+="<h3>"+(SLUG==="apice"?"Cursos e preços":"Produtos e preços")+"</h3><div id='af-items'></div><button id='af-additem' type='button'>+ Adicionar</button>";
  h+="<h3>Pedidos / inscrições, reservas e clientes</h3><div id='af-orders'>A carregar…</div>";
  h+="<h3>Chat — responder</h3><div id='af-chat'>A carregar…</div><div class='af-row'><input id='af-chat-in' placeholder='Escrever resposta…'><button id='af-chat-send' type='button'>Responder</button></div>";
  h+="<h3>Senha do admin</h3>"+field("Senha (começa admin123; mude aqui)",S.pass,'id="af-pass"',"text");
 }else{
  var e=S.extra||{};
  h+="<h3>Contactos e botões (extra)</h3>"+field("Cidade",e.cidade,'data-afx="cidade"')+field("Morada",e.morada,'data-afx="morada"')
   +field("Telefone",e.telefone,'data-afx="telefone"')+field("Email",e.email,'data-afx="email"')+field("Horários",e.horarios,'data-afx="horarios"')
   +field("Link do botão principal (hero)",e.heroLink,'data-afx="heroLink"');
  h+="<h3>Categorias</h3><p class='af-small'>Criar, renomear e apagar categorias e atribuir a cada "+(SLUG==="mare"?"quarto/experiência":"prato")+".</p><div id='af-cats'></div><div class='af-row'><input id='af-newcat' placeholder='Nova categoria'><button id='af-addcat' type='button'>Adicionar categoria</button></div><div id='af-assign'></div>";
 }
 h+="<div style='margin:18px 0'><button id='af-save' type='button'><b>Guardar tudo</b></button></div></div>";
 return h;}
function renderCats(){var box=$("#af-cats");if(!box)return;var list=IS_NEW?newCats():cats();
 box.innerHTML=list.map(function(c,i){return "<div class='af-row'><input value='"+esc(c)+"' data-cat='"+i+"'><button type='button' data-delcat='"+i+"'>Apagar</button></div>";}).join("")||"<p class='af-small'>Sem categorias.</p>";
 $$("[data-cat]",box).forEach(function(inp){inp.onchange=function(){var old=list[+inp.getAttribute("data-cat")],nv=inp.value.trim();if(!nv||nv===old)return;
   if(IS_NEW)renameNewCat(old,nv);else{S.cats[S.cats.indexOf(old)]=nv;items().forEach(function(it){if(it.cat===old)it.cat=nv;});}
   save();applyAll();renderCats();renderItems();renderAssign();note("Categoria renomeada: "+nv);};});
 $$("[data-delcat]",box).forEach(function(b){b.onclick=function(){var c=list[+b.getAttribute("data-delcat")];
   if(IS_NEW)deleteNewCat(c);else{S.cats=S.cats.filter(function(x){return x!==c;});var fb=S.cats[0]||"Geral";if(!S.cats.length)S.cats=[fb];items().forEach(function(it){if(it.cat===c)it.cat=fb;});}
   save();applyAll();renderCats();renderItems();renderAssign();note("Categoria apagada: "+c);};});
 var add=$("#af-addcat");if(add)add.onclick=function(){var v=$("#af-newcat").value.trim();if(!v)return;
  if(IS_NEW){if(newCats().indexOf(v)<0){S.extraCats.push(v);}}else if(cats().indexOf(v)<0)S.cats.push(v);
  $("#af-newcat").value="";save();applyAll();renderCats();renderItems();renderAssign();note("Categoria criada: "+v);};}
function renderItems(){var box=$("#af-items");if(!box||IS_NEW)return;
 box.innerHTML=items().map(function(it,i){return "<div class='af-card'><div class='af-row'><img class='af-thumb' src='"+esc(it.img||"")+"'><div>"
  +field("Nome",it.name,"data-it='"+i+"' data-f='name'")+"</div></div>"
  +"<label>Categoria</label><select data-it='"+i+"' data-f='cat'>"+cats().map(function(c){return "<option "+(c===it.cat?"selected":"")+">"+esc(c)+"</option>";}).join("")+"</select>"
  +field("Preço (MT)",it.price,"data-it='"+i+"' data-f='price'","number")
  +"<label>Descrição</label><textarea data-it='"+i+"' data-f='desc'>"+esc(it.desc||"")+"</textarea>"
  +field("Detalhe",it.extra,"data-it='"+i+"' data-f='extra'")
  +(SLUG==="apice"?"<label>Programa (uma linha por módulo)</label><textarea data-it='"+i+"' data-f='prog'>"+esc(it.prog||"")+"</textarea>":"")
  +"<label>Foto (ficheiro)</label><input type='file' accept='image/*' data-itimg='"+i+"'>"
  +"<button type='button' data-delit='"+i+"'>Apagar</button></div>";}).join("");
 $$("[data-it]",box).forEach(function(inp){inp.onchange=function(){var it=items()[+inp.getAttribute("data-it")];it[inp.getAttribute("data-f")]=inp.getAttribute("data-f")==="price"?+inp.value||0:inp.value;save();applyAll();note("Guardado.");};});
 $$("[data-itimg]",box).forEach(function(inp){inp.onchange=function(){fileData(inp.files[0],function(d){items()[+inp.getAttribute("data-itimg")].img=d;save();applyAll();renderItems();note("Foto atualizada.");});};});
 $$("[data-delit]",box).forEach(function(b){b.onclick=function(){items().splice(+b.getAttribute("data-delit"),1);save();applyAll();renderItems();};});
 var add=$("#af-additem");if(add)add.onclick=function(){items().push({id:"n"+Date.now(),cat:cats()[0]||"Geral",name:"Novo",price:0,img:"",desc:"",extra:"",prog:"",page:1});save();applyAll();renderItems();};}
function renderTexts(){var box=$("#af-texts");if(!box)return;var els=textEls().slice(0,220);
 box.innerHTML=els.map(function(el,i){var p=pathOf(el);var cur=S.texts[p]!=null?S.texts[p]:el.textContent.trim();
  var link=el.tagName==="A"?"<input placeholder='Link (href)' value='"+esc(S.links[p]!=null?S.links[p]:(el.getAttribute("href")||""))+"' data-link='"+esc(p)+"'>":"";
  return "<div class='af-row'><input value='"+esc(cur)+"' data-text='"+esc(p)+"'>"+link+"</div>";}).join("");
 $$("[data-text]",box).forEach(function(inp){inp.onchange=function(){S.texts[inp.getAttribute("data-text")]=inp.value;save();applyAll();note("Texto guardado.");};});
 $$("[data-link]",box).forEach(function(inp){inp.onchange=function(){S.links[inp.getAttribute("data-link")]=inp.value;save();applyAll();note("Link guardado.");};});
 var mb=$("#af-media");if(mb){var ms=mediaEls().slice(0,80);
  mb.innerHTML=ms.map(function(el){var p=pathOf(el);return "<div class='af-row'>"+(el.tagName==="VIDEO"?"<span class='af-thumb'>Vídeo</span>":"<img class='af-thumb' src='"+esc(el.currentSrc||el.src||"")+"'>")
   +"<input type='file' accept='image/*,video/*' data-media='"+esc(p)+"'></div>";}).join("")||"<p class='af-small'>Sem imagens estáticas fora das listas.</p>";
  $$("[data-media]",mb).forEach(function(inp){inp.onchange=function(){fileData(inp.files[0],function(d){S.media[inp.getAttribute("data-media")]=d;if(save()){applyAll();note("Media guardada.");}});};});}}
/* --- mare/doura categorias sobre os dados existentes --- */
function newData(){try{return SLUG==="mare"?MARE_LOAD():loadDoura();}catch(e){return null;}}
function newSave(d){try{if(SLUG==="mare")MARE_SAVE(d);else saveDoura(d);}catch(e){}}
function newCats(){if(!S.extraCats){var d=newData(),seen=[];
  if(d){var arr=SLUG==="mare"?(d.suites||[]).concat(d.experiencias||[]):(d.dishes||[]);
   arr.forEach(function(x){var c=x.cat||(SLUG==="mare"?(d.suites.indexOf(x)>=0?"Quartos":"Experiências"):"");if(c&&seen.indexOf(c)<0)seen.push(c);});}
  S.extraCats=seen;}return S.extraCats;}
function renameNewCat(old,nv){S.extraCats=S.extraCats.map(function(c){return c===old?nv:c;});var d=newData();if(!d)return;
 var arr=SLUG==="mare"?(d.suites||[]).concat(d.experiencias||[]):(d.dishes||[]);
 arr.forEach(function(x){if(x.cat===old)x.cat=nv;});newSave(d);}
function deleteNewCat(c){S.extraCats=S.extraCats.filter(function(x){return x!==c;});var fb=S.extraCats[0]||"Geral";if(!S.extraCats.length)S.extraCats=[fb];
 var d=newData();if(!d)return;var arr=SLUG==="mare"?(d.suites||[]).concat(d.experiencias||[]):(d.dishes||[]);
 arr.forEach(function(x){if(x.cat===c)x.cat=fb;});newSave(d);}
function renderAssign(){var box=$("#af-assign");if(!box||!IS_NEW)return;var d=newData();if(!d){box.innerHTML="";return;}
 var groups=SLUG==="mare"?[["Quartos",d.suites||[]],["Experiências",d.experiencias||[]]]:[["Pratos",d.dishes||[]]];
 box.innerHTML=groups.map(function(g){return "<h3>"+g[0]+"</h3>"+g[1].map(function(x){var cur=x.cat||g[0];
  return "<div class='af-row'><span>"+esc(x.name)+"</span><select data-assign='"+esc(String(x.id))+"'>"+newCats().map(function(c){return "<option "+(c===cur?"selected":"")+">"+esc(c)+"</option>";}).join("")+"</select></div>";}).join("");}).join("");
 $$("[data-assign]",box).forEach(function(sel){sel.onchange=function(){var dd=newData();
  var arr=SLUG==="mare"?(dd.suites||[]).concat(dd.experiencias||[]):(dd.dishes||[]);
  arr.forEach(function(x){if(String(x.id)===sel.getAttribute("data-assign"))x.cat=sel.value;});newSave(dd);note("Categoria atribuída. Recarregue o site para ver.");};});}
/* --- pedidos/clientes/chat apice/alivia --- */
function localOrders(){var out=[];try{
 if(SLUG==="apice"){(JSON.parse(localStorage.getItem("apice_enrollments")||"[]")).forEach(function(x){out.push({ref:x.course||x.title||"Inscrição",who:(x.name||"")+" "+(x.email||""),estado:x.estado||x.status||"pendente",raw:x});});
  (JSON.parse(localStorage.getItem("apice_users")||"[]")).forEach(function(u){out.push({ref:"Cliente",who:(u.name||"")+" "+(u.email||""),estado:"conta",raw:u});});}
 else{(JSON.parse(localStorage.getItem("alivia_encomendas")||"[]")).forEach(function(x){out.push({ref:(x.produto||"Encomenda")+" × "+(x.qtd||1),who:(x.nome||"")+" "+(x.tel||"")+" "+(x.end||""),estado:x.estado||"pendente",total:x.total,raw:x});});
  (JSON.parse(localStorage.getItem("alivia_receitas")||"[]")).forEach(function(x){out.push({ref:"Receita "+(x.codigo||""),who:(x.email||"")+" "+(x.nota||""),estado:x.estado||"Em análise",foto:x.foto||"",raw:x});});
  var us=JSON.parse(localStorage.getItem("alivia_users")||"{}");Object.keys(us).forEach(function(k){out.push({ref:"Cliente",who:(us[k].nome||"")+" "+k+" "+(us[k].tel||""),estado:"conta",raw:us[k]});});}
 }catch(e){}return out;}
function renderOrders(){var box=$("#af-orders");if(!box)return;var list=localOrders();
 var draw=function(remote){var all=list.concat(remote||[]);
  box.innerHTML=all.length?all.map(function(o,i){var st=S.orderState[i]||o.estado;
   return "<div class='af-card'><b>"+esc(o.ref)+"</b><div class='af-small'>"+esc(o.who)+(o.total?" · "+esc(o.total)+" MT":"")+"</div>"
   +(o.foto?"<img src='"+o.foto+"' style='max-width:220px;border-radius:8px;margin:6px 0'>":"")
   +"<label>Estado</label><select data-ostate='"+i+"'>"+["pendente","confirmado","Em análise","pronto","entregue","cancelado"].map(function(s){return "<option "+(s===st?"selected":"")+">"+s+"</option>";}).join("")+"</select></div>";}).join("")
   :"<p class='af-small'>Sem pedidos neste aparelho"+(remoteOK===false?" e o Supabase não devolveu pedidos (permissões/RLS por ligar).":".")+"</p>";
  $$("[data-ostate]",box).forEach(function(sel){sel.onchange=function(){S.orderState[sel.getAttribute("data-ostate")]=sel.value;save();note("Estado guardado.");};});};
 draw(null);
 if(typeof api==="function")api("/rest/v1/site_orders?site=eq."+SLUG+"&select=order_number,customer_name,phone,email,total,status,notes&order=created_at.desc&limit=50","GET")
  .then(function(r){draw((r||[]).map(function(o){return{ref:o.order_number,who:(o.customer_name||"")+" "+(o.phone||"")+" "+(o.email||""),estado:o.status,total:o.total};}));})
  .catch(function(){remoteOK=false;draw(null);});}
function renderChat(){var box=$("#af-chat");if(!box)return;var msgs=[];
 try{msgs=JSON.parse(localStorage.getItem(SLUG+"_chat")||"[]");}catch(e){}
 var draw=function(remote){var all=msgs.concat(S.chatLocal||[]).concat(remote||[]);
  box.innerHTML=all.length?all.map(function(m){return "<div class='af-card'><b>"+esc(m.de==="me"?"Cliente":(m.de||"Equipa"))+":</b> "+esc(m.txt||m.message||"")+"</div>";}).join(""):"<p class='af-small'>Sem mensagens neste aparelho.</p>";};
 draw(null);
 if(typeof api==="function")api("/rest/v1/site_chat_messages?site=eq."+SLUG+"&select=sender,message,conversation_id,created_at&order=created_at.desc&limit=50","GET")
  .then(function(r){draw((r||[]).reverse().map(function(m){return{de:m.sender,txt:m.message};}));}).catch(function(){});
 var send=$("#af-chat-send");if(send)send.onclick=function(){var v=$("#af-chat-in").value.trim();if(!v)return;$("#af-chat-in").value="";
  S.chatLocal.push({de:"equipa",txt:v,at:new Date().toISOString()});save();
  try{var m=JSON.parse(localStorage.getItem(SLUG+"_chat")||"[]");m.push({de:"them",txt:v});localStorage.setItem(SLUG+"_chat",JSON.stringify(m));}catch(e){}
  if(typeof api==="function"){var conv=localStorage.getItem(SLUG+"_conv");
   if(conv)api("/rest/v1/site_chat_messages","POST",{site:SLUG,conversation_id:conv,sender:"equipa",message:v})
    .then(function(){note("Resposta enviada.");}).catch(function(){note("Resposta guardada neste aparelho; Supabase recusou (permissões por ligar).");});}
  renderChat();};}
function wirePanel(root){renderCats();renderItems();renderAssign();renderTexts();renderOrders();renderChat();
 $$("[data-af]",root).forEach(function(inp){inp.onchange=function(){var p=inp.getAttribute("data-af").split(".");S[p[0]][p[1]]=inp.value;save();applyAll();note("Guardado.");};});
 $$("[data-afx]",root).forEach(function(inp){inp.onchange=function(){S.extra[inp.getAttribute("data-afx")]=inp.value;save();applyAll();note("Guardado.");};});
 var logo=$("#af-logo");if(logo)logo.onchange=function(){fileData(logo.files[0],function(d){S.brand.logoImg=d;save();applyAll();note("Logo guardado.");});};
 var sv=$("#af-save");if(sv)sv.onclick=function(){var pw=$("#af-pass");if(pw&&pw.value.trim())S.pass=pw.value.trim();
  $$("[data-af]",root).forEach(function(inp){var p=inp.getAttribute("data-af").split(".");S[p[0]][p[1]]=inp.value;});
  $$("[data-afx]",root).forEach(function(inp){S.extra[inp.getAttribute("data-afx")]=inp.value;});
  if(save()){applyAll();note("Tudo guardado."+(remoteOK===false&&!IS_NEW?" (Supabase não aceitou ainda — fica neste aparelho.)":""));}};}
/* ================= arranque por site ================= */
function initNew(){ /* admin.html mare/doura: acrescentar secção extra ao painel existente */
 var isAdmin=/admin\.html/.test(location.pathname);
 if(isAdmin){var tries=0;var iv=setInterval(function(){tries++;
   var gate=$("#loginGate"),main=$("#tabs")||$("main")||document.body;
   if(document.getElementById("af-panel")){clearInterval(iv);return;}
   var host=$("#p-geral")||$("main")||document.body;
   if(host&&tries>2){var d=document.createElement("section");d.innerHTML="<h2>Contactos, botões e categorias</h2>"+panelHTML();host.appendChild(d);wirePanel(d);clearInterval(iv);}
   if(tries>40)clearInterval(iv);},300);}
 applyAll();}
function initApice(){ /* senha admin123 editável; sem primeiro acesso */
 window.adminGate=function(){var t=$("#adminGateTitle");if(t)t.textContent="Entrar";var b=$("#adminBtn");if(b)b.textContent="Entrar";};window.adminGate();
 var form=$("#adminForm");if(form)form.addEventListener("submit",function(e){e.preventDefault();e.stopImmediatePropagation();
  if($("#adminPass").value!==S.pass){$("#adminMsg").textContent="Senha incorrecta.";return;}
  sessionStorage.setItem("apice_admin","1");if(typeof renderAdmin==="function")renderAdmin();mountFull();},true);
 if(sessionStorage.getItem("apice_admin")==="1")setTimeout(mountFull,400);
 applyAll();loadRemote();}
function initAlivia(){
 window.openAdmin=function(){if(sessionStorage.getItem("alivia_admin")==="1")return adminPanelFull();
  if(typeof show==="function")show("<div class='pad'><button class='x' onclick='closeModal()'>×</button><div class='kicker'>Área da equipa</div><h3>Acesso protegido</h3>"
   +"<form onsubmit='return doAdmin(event)'><div class='row'><label>Palavra-passe da equipa</label><input id='admPass' type='password' required></div>"
   +"<div class='err' id='admErr'></div><button class='btn' style='width:100%;justify-content:center'>Entrar</button></form></div>");};
 window.doAdmin=function(e){e.preventDefault();if($("#admPass").value!==S.pass){$("#admErr").textContent="Palavra-passe incorrecta.";return false;}
  sessionStorage.setItem("alivia_admin","1");adminPanelFull();return false;};
 /* chat: sem resposta automática falsa; carrega respostas reais */
 window.doChat=function(e){e.preventDefault();if(typeof user==="function"&&!user()){requireLogin(openChat);return false;}
  var txt=$("#chatIn").value.trim();if(!txt)return false;
  var msgs=[];try{msgs=JSON.parse(localStorage.getItem("alivia_chat")||"[]");}catch(err){}
  msgs.push({de:"me",txt:txt});localStorage.setItem("alivia_chat",JSON.stringify(msgs));
  var p=(typeof sbChatSend==="function")?sbChatSend(txt,user()):Promise.reject();
  Promise.resolve(p).catch(function(){if(typeof sbQueue==="function")sbQueue("chat",{txt:txt,email:user()});});
  openChat();return false;};
 var origOpenChat=window.openChat;
 if(typeof origOpenChat==="function")window.openChat=function(){origOpenChat();
  if(typeof sbChatLoad==="function")sbChatLoad().then(function(rows){if(!rows||!rows.length)return;
   var msgs=[];try{msgs=JSON.parse(localStorage.getItem("alivia_chat")||"[]");}catch(e){}
   var seen={};msgs.forEach(function(m){seen[m.de+"|"+m.txt]=1;});var added=false;
   rows.forEach(function(r){var de=(r.sender==="cliente")?"me":"them";var tx=String(r.message||"").replace(/^[^:]{1,60}:\s*/,"");
    if(!seen[de+"|"+tx]){msgs.push({de:de,txt:tx});added=true;}});
   if(added){localStorage.setItem("alivia_chat",JSON.stringify(msgs));if($("#chatlog"))origOpenChat();}}).catch(function(){});};
 /* receita: foto nunca descartada em silêncio — fica guardada e visível no admin */
 window.doReceita=function(e){e.preventDefault();var codigo="REC-"+Date.now().toString().slice(-6);
  var nota=($("#rNota")?$("#rNota").value.trim():"")||"Receita";var f=$("#rFoto")?$("#rFoto").files[0]:null;
  var finish=function(foto){var rec=[];try{rec=JSON.parse(localStorage.getItem("alivia_receitas")||"[]");}catch(err){}
   rec.unshift({codigo:codigo,email:(typeof user==="function"?user():""),nota:nota,estado:"Em análise",data:new Date().toLocaleDateString("pt-MZ"),foto:foto||""});
   try{localStorage.setItem("alivia_receitas",JSON.stringify(rec));}catch(err){rec[0].foto="";try{localStorage.setItem("alivia_receitas",JSON.stringify(rec));}catch(e2){}
    if(typeof toast==="function")toast("Receita registada, mas a foto é grande demais para este aparelho — envie-a no chat.");}
   var u={};try{u=(JSON.parse(localStorage.getItem("alivia_users")||"{}")[(typeof user==="function"?user():"")]||{});}catch(err){}
   var notes="Receita ALIVIA: "+nota+(foto?"\nFoto: "+foto:"\nFoto por enviar no chat");
   var p=(typeof sbSaveOrder==="function")?sbSaveOrder({codigo:codigo,nome:u.nome||"",email:(typeof user==="function"?user():""),tel:u.tel||"",pay:"M-Pesa",total:0,items:[{title:"Receita médica para análise"}],notes:notes}):Promise.reject();
   Promise.resolve(p).catch(function(){if(typeof sbQueue==="function")sbQueue("receita",{codigo:codigo,nota:nota,foto:foto||""});});
   if(typeof toast==="function")toast(foto?"Receita enviada com foto. A farmacêutica confirma antes de pagar.":"Receita registada. Envie a foto no chat, por favor.");
   if(typeof closeModal==="function")closeModal();};
  if(f)fileData(f,finish);else finish("");return false;};
 if(location.hash==="#admin")setTimeout(function(){window.openAdmin();},500);
 applyAll();loadRemote();}
function adminPanelFull(){if(typeof show==="function")show("<div class='pad' style='max-height:92vh;overflow:auto'><button class='x' onclick='closeModal()'>×</button>"
  +"<div class='kicker'>Área da equipa</div><h3>Gestão completa</h3>"+panelHTML()+"</div>");
 setTimeout(function(){var p=$("#af-panel");if(p)wirePanel(p);},60);}
function mountFull(){var panel=$("#adminPanel");if(!panel||document.getElementById("af-panel"))return;
 var d=document.createElement("div");d.innerHTML=panelHTML();panel.appendChild(d);wirePanel(d);}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",function(){IS_NEW?initNew():(SLUG==="apice"?initApice():initAlivia());});
else IS_NEW?initNew():(SLUG==="apice"?initApice():initAlivia());
window.__af={slug:SLUG,state:function(){return S;},apply:applyAll};
})();
