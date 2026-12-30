(function(){
'use strict';
var CFG={apiKey:"AIzaSyCaBNxGKZrSUTm-dZTz4BdIMbkPZTdgLg8",authDomain:"cronomarvel-578bb.firebaseapp.com",projectId:"cronomarvel-578bb",storageBucket:"cronomarvel-578bb.firebasestorage.app",messagingSenderId:"46974280443",appId:"1:46974280443:web:98243e706fe5462590465e"};
var BASE=window.AMIGOS_FB_BASE||'https://www.gstatic.com/firebasejs/10.14.1/';
var P='';
var sec=document.getElementById('amigos');
var back=null,baseP=null,compP=null,ligado=false,admin=false,bloqueado=false;
var criticas=[],chatMsgs=[],montado=false,abertos=[];
var amizades=[],perfis={},pedidos={},resultados=null,buscaN=0,dmAtual=null,dmUnsub=null,painel='geral',confirmaRem='',confirmaBan='';
var todos=[],todosTs=0,banidos={},voltarPara='pessoas';
var $=function(i){return document.getElementById(i)};
function nomeAtual(){return (typeof eu!=='undefined'&&eu&&eu.nome)||'Anônimo'}
function fotoAtual(){var f=typeof eu!=='undefined'&&eu&&eu.foto;return f&&f.length<38000?f:''}
function fmtNota(v){return v==null?'':String(v).replace('.',',')}
function tituloDe(k){var n=+k.slice(1);return k[0]==='f'?F[n]:k[0]==='x'?FORA[n][0]:SER[n][0]}
function quando(ts){var d=new Date(ts);return d.toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'})+' '+d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}
function nome2(s){return norm(String(s)).replace(/\s+/g,' ').trim()}
function par(a,b){return a<b?a+'_'+b:b+'_'+a}
function codigo(uid){return String(uid).slice(0,6).toUpperCase()}
function tag(uid){return '#'+codigo(uid)}
function hoje(ts){var d=Date.now()-ts;if(d<0)d=0;var m=Math.floor(d/60000);if(m<2)return 'agora';if(m<60)return 'há '+m+' min';var h=Math.floor(m/60);if(h<24)return 'há '+h+' h';var dd=Math.floor(h/24);return 'há '+dd+(dd>1?' dias':' dia')}
function perto(a,b){ // diferença de no máximo 1 letra
 if(a===b)return true;if(Math.abs(a.length-b.length)>1||a.length<4)return false;
 var i=0;while(i<a.length&&i<b.length&&a[i]===b[i])i++;
 if(a.length===b.length)return a.slice(i+1)===b.slice(i+1);
 return a.length>b.length?a.slice(i+1)===b.slice(i):b.slice(i+1)===a.slice(i);
}
/* ---- números que aparecem no perfil público ---- */
function contar(ids,mapa){var c={sim:0,nao:0,duv:0};ids.forEach(function(i){var s=mapa[i];if(c[s]!==undefined)c[s]++});c.total=ids.length;return c}
function stats(){
 var idsF=[],i;for(i=0;i<F.length;i++)if(i!==39)idsF.push(i);
 return{filmes:contar(idsF,st),series:contar(SER.map(function(_,k){return k}),stS)};
}

function extras(){
 var idsX=FORA.map(function(_,k){return k}),n=ligado?amizades.filter(function(a){return a.status==='aceito'}).length:null;
 if(n!=null){try{localStorage.setItem('mcu-namigos',JSON.stringify(n))}catch(e){}}
 var x={fora:contar(idsX,stX),adm:admin};
 if(window.Conquistas){var d=Conquistas.dados(n);x.conq=Conquistas.ganhas(n);x.destaque=Conquistas.destaque(n);x.amigos=d.amigos}
 return x;
}
function enviaExtras(b){return b.setExtras?b.setExtras(extras()).catch(function(){}):Promise.resolve()}
function fundoLocal(){try{return JSON.parse(localStorage.getItem('mcu-capa'))}catch(e){return null}}

/* ---------- ligação com o Firebase (carrega só quando precisa) ---------- */
async function criaFirebase(){
 var m=await Promise.all([import(BASE+'firebase-app.js'),import(BASE+'firebase-auth.js'),import(BASE+'firebase-firestore.js')]);
 var A=m[0],Au=m[1],F=m[2];
 var app=A.initializeApp(CFG),auth=Au.getAuth(app),db=F.getFirestore(app);
 window.FB={F:F,db:db};
 var ms=function(x){return x&&x.toMillis?x.toMillis():Date.now()};
 var perfil=function(id,x){return{uid:id,nome:x.nome,foto:x.foto||'',filmes:x.filmes||null,series:x.series||null,fora:x.fora||null,conq:x.conq||[],destaque:x.destaque||[],amigos:x.amigos||0,adm:x.adm===true,visto:x.visto&&x.visto.toMillis?x.visto.toMillis():0}};
 var o={uid:'',
  init:async function(){
   var u=await new Promise(function(res){var off=Au.onAuthStateChanged(auth,function(x){off();res(x)})});
   if(!u)u=(await Au.signInAnonymously(auth)).user;
   o.uid=u.uid;
  },
  setPerfil:function(nome,foto,st){var d={nome:nome,busca:nome2(nome),visto:F.serverTimestamp()};if(foto)d.foto=foto;if(st){d.filmes=st.filmes;d.series=st.series}return F.setDoc(F.doc(db,P+'usuarios',o.uid),d,{merge:true})},
  setStats:function(nome,st){return F.setDoc(F.doc(db,P+'usuarios',o.uid),{nome:nome,busca:nome2(nome),visto:F.serverTimestamp(),filmes:st.filmes,series:st.series},{merge:true})},
  setExtras:function(x){return F.setDoc(F.doc(db,P+'usuarios',o.uid),x,{merge:true})},
  capa:async function(uid){var s=await F.getDoc(F.doc(db,P+'capas',uid));return s.exists()?s.data().img||'':''},
  setCapa:function(img){return img?F.setDoc(F.doc(db,P+'capas',o.uid),{img:img}):F.deleteDoc(F.doc(db,P+'capas',o.uid))},
  apagarCapa:function(uid){return F.deleteDoc(F.doc(db,P+'capas',uid))},
  usuario:async function(uid){var s=await F.getDoc(F.doc(db,P+'usuarios',uid));if(!s.exists())return null;return perfil(uid,s.data())},
  listarUsuarios:async function(){var s=await F.getDocs(F.query(F.collection(db,P+'usuarios'),F.limit(300)));return s.docs.map(function(d){return perfil(d.id,d.data())})},
  souAdmin:async function(){var s=await F.getDoc(F.doc(db,'admins',o.uid));return s.exists()},
  banido:async function(){var s=await F.getDoc(F.doc(db,'banidos',o.uid));return s.exists()},
  listarBanidos:async function(){var s=await F.getDocs(F.collection(db,'banidos'));return s.docs.map(function(d){return d.id})},
  banir:function(uid){return F.setDoc(F.doc(db,'banidos',uid),{ts:F.serverTimestamp()})},
  desbanir:function(uid){return F.deleteDoc(F.doc(db,'banidos',uid))},
  apagarItem:function(col,id){return F.deleteDoc(F.doc(db,P+col,id))},
  assinarCriticas:function(cb){
   return F.onSnapshot(F.query(F.collection(db,P+'criticas'),F.orderBy('ts','desc'),F.limit(300)),function(s){
    cb(s.docs.map(function(d){var x=d.data();return{id:d.id,uid:x.uid,nome:x.nome,chave:x.chave,titulo:x.titulo,nota:x.nota==null?null:x.nota,txt:x.txt||'',ts:ms(x.ts)}}));
   },function(){setStatus('Sem permissão ou sem conexão para ler as críticas.')});
  },
  salvarCritica:function(c){return F.setDoc(F.doc(db,P+'criticas',o.uid+'_'+c.chave),{uid:o.uid,nome:c.nome,chave:c.chave,titulo:c.titulo,nota:c.nota,txt:c.txt,ts:F.serverTimestamp()})},
  apagarCritica:function(chave){return F.deleteDoc(F.doc(db,P+'criticas',o.uid+'_'+chave))},
  assinarChat:function(cb){
   return F.onSnapshot(F.query(F.collection(db,P+'chat'),F.orderBy('ts','desc'),F.limit(60)),function(s){
    cb(s.docs.map(function(d){var x=d.data();return{id:d.id,uid:x.uid,nome:x.nome,txt:x.txt||'',ts:ms(x.ts)}}));
   },function(){setStatus('Sem permissão ou sem conexão para ler o chat.')});
  },
  enviarMsg:function(nome,txt){return F.addDoc(F.collection(db,P+'chat'),{uid:o.uid,nome:nome,txt:txt,ts:F.serverTimestamp()})},
  assinarAmizades:function(cb){
   return F.onSnapshot(F.query(F.collection(db,P+'amizades'),F.where('membros','array-contains',o.uid)),function(s){
    cb(s.docs.map(function(d){var x=d.data();return{id:d.id,membros:x.membros,de:x.de,para:x.para,status:x.status}}));
   },function(){setStatus('Sem permissão ou sem conexão para ler os amigos.')});
  },
  pedirAmizade:function(outro){return F.setDoc(F.doc(db,P+'amizades',par(o.uid,outro)),{membros:[o.uid,outro].sort(),de:o.uid,para:outro,status:'pendente',ts:F.serverTimestamp()})},
  aceitarAmizade:function(id){return F.updateDoc(F.doc(db,P+'amizades',id),{status:'aceito'})},
  removerAmizade:function(id){return F.deleteDoc(F.doc(db,P+'amizades',id))},
  assinarDM:function(outro,cb){
   return F.onSnapshot(F.query(F.collection(db,P+'dm',par(o.uid,outro),'msgs'),F.orderBy('ts','asc'),F.limit(100)),function(s){
    cb(s.docs.map(function(d){var x=d.data();return{id:d.id,uid:x.uid,txt:x.txt||'',ts:ms(x.ts)}}));
   },function(){setStatus('Sem permissão para abrir esta conversa. Vocês precisam ser amigos.')});
  },
  enviarDM:function(outro,txt){return F.addDoc(F.collection(db,P+'dm',par(o.uid,outro),'msgs'),{uid:o.uid,txt:txt,ts:F.serverTimestamp()})}
 };
 return o;
}
/* conexão leve: só entra e atualiza o próprio perfil (código, nome, foto, números) */
function base(){
 if(baseP)return baseP;
 baseP=(async function(){
  var b=window.AMIGOS_BACKEND||await criaFirebase();
  await b.init();back=b;
  try{if(b.banido&&await b.banido()){bloqueado=true;setStatus('Seu acesso foi bloqueado pelo administrador.');throw new Error('bloqueado')}}catch(e){if(bloqueado)throw e}
  try{await b.setPerfil(nomeAtual(),fotoAtual(),stats())}catch(e){}
  try{admin=!!(b.souAdmin&&await b.souAdmin())}catch(e){admin=false}
  atualizaCodigo();atualizaAbaAdmin();
  await enviaExtras(b);
  var cp=fundoLocal();if(cp&&b.setCapa)b.setCapa(cp).catch(function(){});
  return b;
 })();
 baseP.catch(function(){baseP=null});
 return baseP;
}
/* conexão completa: também acompanha críticas, chat e amigos */
function conecta(){
 if(ligado)return Promise.resolve(back);
 if(compP)return compP;
 compP=(async function(){
  var b=await base();
  b.assinarCriticas(function(l){criticas=l;atualizaCriticas()});
  b.assinarChat(function(l){chatMsgs=l.slice().reverse();atualizaChat()});
  b.assinarAmizades(function(l){var antes=amizades.length;amizades=l;resolvePerfis();desenhaPessoas();setTimeout(function(){enviaExtras(b)},antes===l.length?3000:800)});
  ligado=true;return b;
 })();
 compP.catch(function(){compP=null});
 return compP;
}
function resolvePerfis(){
 amizades.forEach(function(a){
  var u=a.membros.filter(function(x){return x!==back.uid})[0];
  if(u&&!perfis[u]&&!pedidos[u]){pedidos[u]=1;back.usuario(u).then(function(p){perfis[u]=p||{uid:u,nome:'(usuário)',foto:''};desenhaPessoas();if(dmAtual===u)cabecalhoDM()}).catch(function(){delete pedidos[u]})}
 });
}
function atualizaCodigo(){
 if(!back)return;
 var c=codigo(back.uid),el=$('meuCodigo');
 if(el){el.hidden=false;el.textContent='Seu código de amizade: '+c}
 var m=$('amMeuCod');if(m)m.textContent=c;
}
function atualizaAbaAdmin(){
 var t=sec.querySelector('.amtab[data-p=admin]');if(t)t.hidden=!admin;
 var m=menu.querySelector('button[data-a=admin]');
 if(admin&&!m){m=document.createElement('button');m.setAttribute('data-a','admin');m.textContent='Admin';menu.insertBefore(m,menu.querySelector('button[data-a=ranking]'))}
 if(m)m.hidden=!admin;
}
/* explica por que o Admin aparece ou não neste aparelho */
async function verificaAdmin(){
 var out=$('amAdmMsg');if(!out)return;out.textContent='Verificando...';
 try{
  var b=await base();
  admin=!!(await b.souAdmin());atualizaAbaAdmin();
  out.textContent='';
  if(admin){out.textContent='Você é o administrador. A opção Admin está no menu e nesta aba.';return}
  out.append(linha('',['O Firebase respondeu, mas não existe um documento com o seu ID dentro da coleção admins. O ID do documento tem que ser exatamente este:']),
   linha('amuid',[b.uid]),botao('Copiar ID','ok',function(){copiar(b.uid,'ID copiado.')}));
 }catch(e){
  var cod=e&&e.code?e.code:'';
  out.textContent=String(cod).indexOf('permission-denied')>=0?'O Firebase bloqueou a leitura. As regras novas (regras-firestore.txt) ainda não foram publicadas.':'Não consegui verificar agora'+(cod?' ('+cod+')':'')+'. Confira a internet e tente de novo.';
 }
}

/* ---------- peças de tela ---------- */
function setStatus(t){var s=$('amStatus');if(s)s.textContent=t}
function linha(cls,partes){var d=document.createElement('div');d.className=cls;partes.forEach(function(p){d.append(p)});return d}
function span(cls,t){var s=document.createElement('span');s.className=cls;s.textContent=t;return s}
function botao(t,cls,fn){var b=document.createElement('span');b.className='cbtn '+(cls||'');b.setAttribute('role','button');b.tabIndex=0;b.textContent=t;b.onclick=fn;b.onkeydown=function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();fn()}};return b}
function avatar(u,grande){
 var d=document.createElement('div');d.className='av'+(grande?' grande':'');
 if(u&&u.foto){var i=new Image();i.src=u.foto;i.alt='';d.append(i)}else d.textContent=((u&&u.nome)||'?').charAt(0).toUpperCase();
 return d;
}
function pessoa(u,acoes){
 var nm=span('amnome amlink',u.nome);nm.setAttribute('role','button');nm.tabIndex=0;nm.onclick=function(){abrirPerfil(u.uid)};
 var info=linha('aminfo',[nm,span('amtag',' '+tag(u.uid))]);
 var av=avatar(u);av.style.cursor='pointer';av.onclick=function(){abrirPerfil(u.uid)};
 return linha('amrow',[av,info,linha('amacoes',[botao('Perfil','',function(){abrirPerfil(u.uid)})].concat(acoes))]);
}
function relacao(uid){return amizades.filter(function(a){return a.membros.indexOf(uid)>=0})[0]||null}
function copiar(txt,msg){
 var ok=function(){setStatus(msg)};
 if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(txt).then(ok).catch(function(){window.prompt('Copie:',txt)});
 else window.prompt('Copie:',txt);
}

/* ---------- estrutura da aba ---------- */
function monta(){
 if(montado)return;montado=true;
 sec.innerHTML='<p class="atit">Amigos</p><p id="amStatus" class="amsub"></p>'
 +'<div class="amtabs"><span class="amtab on" data-p="geral" role="button" tabindex="0">Geral</span><span class="amtab" data-p="pessoas" role="button" tabindex="0">Pessoas<b id="amBadge" class="ambadge" hidden></b></span><span class="amtab" data-p="admin" role="button" tabindex="0" hidden>Admin</span><span class="amtab" data-p="ranking" role="button" tabindex="0">Ranking</span></div>'
 +'<div id="amGeral"><p class="asub">Críticas dos amigos</p><div id="amFeed" class="amlista"></div><p class="asub">Chat geral</p><div id="amChat" class="amlista amchat"></div><div class="amEnvio"><input id="amTxt" maxlength="300" placeholder="Escreva uma mensagem" aria-label="Mensagem do chat"><span id="amEnviar" class="cbtn ok" role="button" tabindex="0">Enviar</span></div></div>'
 +'<div id="amPessoas" hidden><div class="ammeu">Seu código: <b id="amMeuCod">...</b> <span id="amCopiaCod" class="cbtn" role="button" tabindex="0">Copiar</span></div><p class="amsub">Passe o seu código para um amigo, ou digite o nome ou o código dele abaixo.</p><div class="amEnvio"><input id="amBusca" maxlength="30" placeholder="Nome ou código do amigo" aria-label="Nome ou código do amigo" autocomplete="off"><span id="amIr" class="cbtn ok" role="button" tabindex="0">Buscar</span></div><div id="amRes" class="amlista"></div><div id="amLista"></div><p class="amsub amadm"><span id="amSouAdm" class="amlink" role="button" tabindex="0">Sou o administrador?</span></p><div id="amAdmMsg" class="amsub"></div></div>'
 +'<div id="amDM" hidden></div><div id="amPerfil" hidden></div><div id="amAdmin" hidden></div><div id="amRanking" hidden></div>';
 var envia=async function(){
  var t=$('amTxt').value.trim();if(!t)return;
  try{var b=await conecta();$('amTxt').value='';await b.enviarMsg(nomeAtual(),t)}catch(e){setStatus('Não foi possível enviar agora.')}
 };
 $('amEnviar').onclick=envia;
 $('amEnviar').onkeydown=function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();envia()}};
 $('amTxt').onkeydown=function(e){if(e.key==='Enter'){e.preventDefault();envia()}};
 sec.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('.amtab');if(t)mostraPainel(t.getAttribute('data-p'))});
 sec.addEventListener('keydown',function(e){if((e.key==='Enter'||e.key===' ')&&e.target.classList&&e.target.classList.contains('amtab')){e.preventDefault();mostraPainel(e.target.getAttribute('data-p'))}});
 var timer=0;
 $('amBusca').addEventListener('input',function(){clearTimeout(timer);timer=setTimeout(function(){busca(false)},450)});
 $('amBusca').onkeydown=function(e){if(e.key==='Enter'){e.preventDefault();clearTimeout(timer);busca(true)}};
 $('amIr').onclick=function(){busca(true)};
 $('amSouAdm').onclick=verificaAdmin;
 $('amSouAdm').onkeydown=function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();verificaAdmin()}};
 $('amCopiaCod').onclick=function(){if(back)copiar(codigo(back.uid),'Código copiado: '+codigo(back.uid))};
 atualizaAbaAdmin();atualizaCodigo();
}
var PAINEIS=['amGeral','amPessoas','amDM','amPerfil','amAdmin','amRanking'];
function mostraPainel(p){
 painel=p;fechaDM(true);
 PAINEIS.forEach(function(id){var el=$(id);if(el)el.hidden=true});
 var alvo={geral:'amGeral',pessoas:'amPessoas',admin:'amAdmin',ranking:'amRanking'}[p];if(alvo)$(alvo).hidden=false;
 sec.querySelectorAll('.amtab').forEach(function(t){t.classList.toggle('on',t.getAttribute('data-p')===p)});
 if(p==='pessoas')desenhaPessoas();
 if(p==='admin')desenhaAdmin(true);
 if(p==='ranking')desenhaRanking();
}

/* ---------- Geral: críticas e chat ---------- */
function lixeira(col,id){return botao('Apagar','perigo',function(){agir(function(b){return b.apagarItem(col,id)})})}
function atualizaCriticas(){
 var f=$('amFeed');
 if(f){
  f.textContent='';
  if(!criticas.length)f.textContent='Ainda não há críticas compartilhadas. Abra "Minha crítica" em um filme ou série e marque "Compartilhar com os amigos".';
  criticas.slice(0,50).forEach(function(c){
   var meu=back&&c.uid===back.uid;
   var nm=span('amnome amlink',(meu?'Você':c.nome)+' · '+c.titulo);nm.onclick=function(){abrirPerfil(c.uid)};
   f.append(linha('amcard',[nm,c.nota!=null?span('amnota',' ★ '+fmtNota(c.nota)):'',span('amdata',' · '+quando(c.ts)),c.txt?linha('amtxt',[c.txt]):'',admin?lixeira('criticas',c.id):'']));
  });
 }
 abertos=abertos.filter(function(x){return x.div.isConnected});
 abertos.forEach(function(x){desenhaAmigos(x.div,x.chave)});
}
function atualizaChat(){
 var c=$('amChat');if(!c)return;
 var fundo=c.scrollTop+c.clientHeight>=c.scrollHeight-40;
 c.textContent='';
 if(!chatMsgs.length)c.textContent='Nenhuma mensagem ainda. Diga um oi!';
 chatMsgs.forEach(function(m){
  var meu=back&&m.uid===back.uid;
  c.append(linha('amsg'+(meu?' meu':''),[span('amnome',(meu?'Você':m.nome)),span('amdata',' · '+quando(m.ts)),linha('amtxt',[m.txt]),admin?lixeira('chat',m.id):'']));
 });
 if(fundo)c.scrollTop=c.scrollHeight;
}

/* ---------- Pessoas: buscar, pedidos, amigos ---------- */
async function listaTodos(forca){
 if(!forca&&todos.length&&Date.now()-todosTs<60000)return todos;
 todos=await back.listarUsuarios();todosTs=Date.now();return todos;
}
async function busca(forca){
 var raw=$('amBusca').value.trim(),q=nome2(raw),res=$('amRes'),n=++buscaN;
 if(q.length<2){resultados=null;res.textContent=q.length?'Digite pelo menos 2 letras.':'';return}
 res.textContent='Buscando...';
 try{
  var b=await conecta(),l=await listaTodos(forca);
  if(n!==buscaN)return;
  var qc=raw.replace(/[^A-Za-z0-9]/g,'').toUpperCase(),out=[];
  l.forEach(function(u){
   if(u.uid===b.uid||!u.nome)return;
   var nm=nome2(u.nome),r=-1;
   if(qc.length>=4&&codigo(u.uid).replace(/[^A-Z0-9]/g,'').indexOf(qc)===0)r=0;
   else if(nm===q)r=1;else if(nm.indexOf(q)===0)r=2;else if(nm.indexOf(q)>=0)r=3;else if(perto(nm,q))r=4;
   if(r>=0)out.push({u:u,r:r});
  });
  out.sort(function(a,c){return a.r-c.r||nome2(a.u.nome).localeCompare(nome2(c.u.nome))});
  resultados=out.map(function(x){return x.u});desenhaResultados();
 }catch(e){res.textContent='Não foi possível buscar agora.'}
}
function acoesPara(u){
 var a=relacao(u.uid);
 if(!a)return [botao('Adicionar','ok',function(){agir(function(b){return b.pedirAmizade(u.uid)})})];
 if(a.status==='aceito')return [span('amok','Amigo ✓'),botao('Conversar','ok',function(){abrirDM(u.uid)})];
 if(a.de===back.uid)return [span('amok','Pedido enviado'),botao('Cancelar','',function(){agir(function(b){return b.removerAmizade(a.id)})})];
 return [botao('Aceitar','ok',function(){agir(function(b){return b.aceitarAmizade(a.id)})}),botao('Recusar','',function(){agir(function(b){return b.removerAmizade(a.id)})})];
}
async function agir(fn){try{var b=await conecta();await fn(b)}catch(e){setStatus('Não foi possível concluir agora.')}}
function desenhaResultados(){
 var res=$('amRes');if(!res||resultados==null)return;
 res.textContent='';
 if(!resultados.length){res.textContent='Ninguém encontrado. Confira o nome ou peça o código para a pessoa (ele aparece no perfil dela).';return}
 resultados.forEach(function(u){res.append(pessoa(u,acoesPara(u)))});
}
function perfilDe(uid){return perfis[uid]||{uid:uid,nome:'Carregando...',foto:''}}
function desenhaPessoas(){
 desenhaResultados();
 var box=$('amLista');if(!box||!back)return;
 box.textContent='';
 var recebidos=amizades.filter(function(a){return a.status==='pendente'&&a.para===back.uid});
 var enviados=amizades.filter(function(a){return a.status==='pendente'&&a.de===back.uid});
 var amigos=amizades.filter(function(a){return a.status==='aceito'});
 var badge=$('amBadge');if(badge){badge.hidden=!recebidos.length;badge.textContent=recebidos.length}
 var outroDe=function(a){return a.membros.filter(function(x){return x!==back.uid})[0]};
 if(recebidos.length){
  box.append(linha('asub',['Pedidos recebidos']));
  recebidos.forEach(function(a){var id=outroDe(a),u=perfilDe(id);u.uid=id;box.append(pessoa(u,[botao('Aceitar','ok',function(){agir(function(b){return b.aceitarAmizade(a.id)})}),botao('Recusar','',function(){agir(function(b){return b.removerAmizade(a.id)})})]))});
 }
 box.append(linha('asub',['Meus amigos']));
 if(!amigos.length)box.append(linha('amlista',['Você ainda não tem amigos adicionados. Use a busca acima.']));
 amigos.forEach(function(a){
  var id=outroDe(a),u=perfilDe(id);u.uid=id;
  var rem=botao(confirmaRem===a.id?'Confirmar?':'Remover',confirmaRem===a.id?'perigo':'',function(){
   if(confirmaRem===a.id){confirmaRem='';agir(function(b){return b.removerAmizade(a.id)})}else{confirmaRem=a.id;desenhaPessoas()}
  });
  box.append(pessoa(u,[botao('Conversar','ok',function(){abrirDM(id)}),rem]));
 });
 if(enviados.length){
  box.append(linha('asub',['Pedidos enviados']));
  enviados.forEach(function(a){var id=outroDe(a),u=perfilDe(id);u.uid=id;box.append(pessoa(u,[span('amok','Aguardando'),botao('Cancelar','',function(){agir(function(b){return b.removerAmizade(a.id)})})]))});
 }
}

/* ---------- Ranking geral ---------- */
var rankSoAmigos=false;
function totalVisto(u){return (u.filmes?u.filmes.sim:0)+(u.series?u.series.sim:0)+(u.fora?u.fora.sim:0)}
function selos(u){var t=span('amselos','');(u.destaque||[]).forEach(function(id){var c=window.Conquistas&&Conquistas.info(id);if(c){var x=span('selinho r-'+c[5],c[1]);x.title=c[2]+' ('+Conquistas.raridades[c[5]]+')';t.append(x)}});return t}
async function desenhaRanking(){
 var box=$('amRanking');if(!box)return;
 if(!box.firstChild)box.textContent='Carregando ranking...';
 try{
  var b=await conecta(),l=await listaTodos(true);
  if(rankSoAmigos)l=l.filter(function(u){var a=relacao(u.uid);return u.uid===b.uid||(a&&a.status==='aceito')});
  l=l.filter(function(u){return u.filmes&&u.nome}).sort(function(a,c){return totalVisto(c)-totalVisto(a)||a.nome.localeCompare(c.nome)});
  box.textContent='';
  box.append(linha('asub',['Ranking de fãs']));
  box.append(linha('amsub',['Conta tudo o que a pessoa marcou como assistido: filmes, séries e fora do MCU.']));
  box.append(linha('amEnvio',[botao('Geral',rankSoAmigos?'':'ok',function(){rankSoAmigos=false;desenhaRanking()}),botao('Só amigos',rankSoAmigos?'ok':'',function(){rankSoAmigos=true;desenhaRanking()})]));
  if(!l.length)box.append(linha('amlista',['Ainda não há ninguém no ranking.']));
  l.slice(0,100).forEach(function(u,i){
   var n=totalVisto(u),nv=u.series?nivelFa(u.filmes.sim+u.series.sim,u.filmes.total+u.series.total):null;
   var nm=span('amnome amlink',u.uid===b.uid?u.nome+' (você)':u.nome);nm.onclick=function(){abrirPerfil(u.uid)};
   var av=avatar(u);av.onclick=function(){abrirPerfil(u.uid)};
   box.append(linha('amrow rank'+(u.uid===b.uid?' eu':''),[span('pos',['🥇','🥈','🥉'][i]||(i+1)+'º'),av,linha('aminfo',[nm,u.adm?span('selo',' Admin'):'',linha('amsub',[(nv?nv.emoji+' '+nv.nome+' · ':'')+n+(n===1?' título':' títulos')]),selos(u)])]));
  });
 }catch(e){box.textContent='Não foi possível carregar o ranking agora.'}
}

/* ---------- Perfil público ---------- */
function nivelTxt(u){if(!u.filmes||!u.series)return 'Nível de fã: ainda sem números';var n=nivelFa(u.filmes.sim+u.series.sim,u.filmes.total+u.series.total);return 'Nível de fã do MCU: '+n.emoji+' '+n.nome+' ('+n.pct+'%)'}
function blocoStats(titulo,s){
 var d=document.createElement('div');d.className='perfstat';
 d.append(linha('asub',[titulo]));
 if(!s){d.append(linha('amlista',['Ainda sem números. A pessoa precisa abrir o app atualizado.']));return d}
 var pct=s.total?Math.round(s.sim/s.total*100):0;
 var t=document.createElement('div');t.className='placar';
 [['sim',s.sim,'Assisti'],['nao',s.nao,'Não vi'],['duv',s.duv,'Não sei']].forEach(function(x){var b=document.createElement('div');b.className='blk '+x[0];var n=document.createElement('b');n.textContent=x[1];var l=document.createElement('span');l.textContent=x[2];b.append(n,l);t.append(b)});
 d.append(t,linha('amsub',[s.sim+' de '+s.total+' assistidos ('+pct+'%)']));
 return d;
}
async function abrirPerfil(uid){
 fechaDM(true);
 voltarPara=painel||'pessoas';
 PAINEIS.forEach(function(id){$(id).hidden=true});
 var box=$('amPerfil');box.hidden=false;box.textContent='Carregando perfil...';
 try{
  var b=await conecta(),u=await b.usuario(uid);
  if(!u){box.textContent='Perfil não encontrado.';box.prepend(botao('‹ Voltar','',function(){mostraPainel(voltarPara)}));return}
  box.textContent='';
  box.append(linha('amdmtopo',[botao('‹ Voltar','',function(){mostraPainel(voltarPara)})]));
  var faixa=linha('pcapa',[]);box.append(faixa);
  if(window.premioDe)premioDe(uid,box);
  if(b.capa)b.capa(uid).then(function(img){if(img){faixa.style.backgroundImage='url("'+img.replace(/["\\]/g,'')+'")';
   if(admin&&uid!==b.uid)box.append(linha('amacoes perfacoes',[botao('Apagar fundo','perigo',function(){agir(function(bb){return bb.apagarCapa(uid)}).then(function(){abrirPerfil(uid)})})]))}}).catch(function(){});
  box.append(linha('amperfilhead comcapa',[avatar(u,true),linha('aminfo',[span('amnome',u.nome),span('amtag',' '+tag(uid)),linha('amsub',[nivelTxt(u)]),linha('amsub',[u.visto?'Última vez no app: '+hoje(u.visto):'Ainda não registrou acesso'])])]));
  var tags=linha('ptags',[]);if(u.adm)tags.append(span('selo','Admin do app'));
  tags.append(span('selo',u.amigos+(u.amigos===1?' amigo':' amigos')));box.append(tags);
  if((u.destaque||[]).length){var vit=linha('pvitrine',[]);u.destaque.forEach(function(id){var c=window.Conquistas&&Conquistas.info(id);if(c)vit.append(linha('conq tem r-'+c[5],[span('ic',c[1]),span('',c[2]),span('rar',Conquistas.raridades[c[5]])]))});box.append(vit)}
  box.append(blocoStats('Filmes',u.filmes),blocoStats('Séries',u.series),blocoStats('Fora do MCU',u.fora));
  if((u.conq||[]).length){box.append(linha('asub',['Conquistas ('+u.conq.length+')']));var todas=linha('ptags',[]);u.conq.forEach(function(id){var c=window.Conquistas&&Conquistas.info(id);if(c)todas.append(span('selo r-'+c[5],c[1]+' '+c[2]+' · '+Conquistas.raridades[c[5]]))});box.append(todas)}
  var rel=uid===b.uid?[]:acoesPara(u);
  if(rel.length)box.append(linha('amacoes perfacoes',rel));
  var cs=criticas.filter(function(c){return c.uid===uid}).slice(0,10);
  box.append(linha('asub',['Críticas compartilhadas']));
  if(!cs.length)box.append(linha('amlista',['Nenhuma crítica compartilhada ainda.']));
  cs.forEach(function(c){box.append(linha('amcard',[span('amnome',c.titulo),c.nota!=null?span('amnota',' ★ '+fmtNota(c.nota)):'',c.txt?linha('amtxt',[c.txt]):'']))});
 }catch(e){box.textContent='Não foi possível abrir o perfil agora.';box.prepend(botao('‹ Voltar','',function(){mostraPainel(voltarPara)}))}
}

/* ---------- Admin ---------- */
async function desenhaAdmin(recarrega){
 var box=$('amAdmin');if(!box||!admin)return;
 if(recarrega)box.textContent='Carregando painel...';
 try{
  var b=await conecta(),l=await b.listarUsuarios(),bn=await b.listarBanidos();
  todos=l;todosTs=Date.now();banidos={};bn.forEach(function(x){banidos[x]=1});
  l.sort(function(a,c){return (c.visto||0)-(a.visto||0)});
  var sete=Date.now()-7*86400000,ativos=l.filter(function(u){return u.visto>sete}).length;
  box.textContent='';
  box.append(linha('asub',['Painel do administrador']));
  box.append(linha('amsub',[l.length+' pessoas cadastradas · '+ativos+' ativas nos últimos 7 dias · '+bn.length+' bloqueadas']));
  box.append(linha('amEnvio',[botao('Atualizar','ok',function(){desenhaAdmin(true)})]));
  box.append(linha('amsub',['Só aparecem aqui quem abriu o app atualizado e entrou. O número de downloads não dá para saber.']));
  l.forEach(function(u){
   var ban=!!banidos[u.uid],eu_=u.uid===b.uid;
   var nm=span('amnome amlink',u.nome);nm.onclick=function(){abrirPerfil(u.uid)};
   var rs=function(s,t){return s?s.sim+'/'+s.total:'–'};
   var info=linha('aminfo',[nm,span('amtag',' '+tag(u.uid)),ban?span('amban',' · bloqueado'):'',linha('amsub',[(u.visto?hoje(u.visto):'sem acesso registrado')+' · Filmes '+rs(u.filmes)+' · Séries '+rs(u.series)]),linha('amsub',[nivelTxt(u)])]);
   var acoes=[botao('Perfil','',function(){abrirPerfil(u.uid)})];
   if(!eu_){
    var rot=confirmaBan===u.uid?'Confirmar?':(ban?'Desbloquear':'Bloquear');
    acoes.push(botao(rot,confirmaBan===u.uid||!ban?'perigo':'ok',function(){
     if(confirmaBan===u.uid){confirmaBan='';agir(function(bb){return ban?bb.desbanir(u.uid):bb.banir(u.uid)}).then(function(){desenhaAdmin(false)})}
     else{confirmaBan=u.uid;desenhaAdmin(false)}
    }));
   }
   box.append(linha('amrow',[avatar(u),info,linha('amacoes',acoes)]));
  });
 }catch(e){box.textContent='Não foi possível carregar o painel agora.'}
}

/* ---------- Conversa particular ---------- */
function fechaDM(silencioso){
 if(dmUnsub){try{dmUnsub()}catch(e){}dmUnsub=null}
 dmAtual=null;
 var d=$('amDM');if(d){d.hidden=true;d.textContent=''}
 if(!silencioso)mostraPainel('pessoas');
}
function cabecalhoDM(){
 var h=$('amDMtopo');if(!h||!dmAtual)return;
 var u=perfilDe(dmAtual);u.uid=dmAtual;
 h.textContent='';h.append(botao('‹ Voltar','',function(){fechaDM(false)}),avatar(u),linha('aminfo',[span('amnome',u.nome),span('amtag',' '+tag(dmAtual))]));
}
function abrirDM(uid){
 fechaDM(true);dmAtual=uid;
 PAINEIS.forEach(function(id){$(id).hidden=true});
 var d=$('amDM');d.hidden=false;d.textContent='';
 var topo=linha('amdmtopo',[]);topo.id='amDMtopo';
 var msgs=linha('amlista amchat',[]);msgs.id='amDMmsgs';
 var txt=document.createElement('input');txt.maxLength=300;txt.placeholder='Escreva uma mensagem';txt.setAttribute('aria-label','Mensagem particular');
 var enviar=async function(){
  var t=txt.value.trim();if(!t)return;
  try{var b=await conecta();txt.value='';await b.enviarDM(uid,t)}catch(e){setStatus('Não foi possível enviar agora.')}
 };
 txt.onkeydown=function(e){if(e.key==='Enter'){e.preventDefault();enviar()}};
 var sel=document.createElement('select');sel.setAttribute('aria-label','Escolher crítica para enviar');
 var op0=document.createElement('option');op0.value='';op0.textContent='Enviar uma das minhas críticas...';sel.append(op0);
 Object.keys(typeof crit!=='undefined'?crit:{}).forEach(function(k){
  var c=crit[k];if(!c||(c.nota==null&&!c.txt))return;
  var o=document.createElement('option');o.value=k;o.textContent=tituloDe(k)+(c.nota!=null?' ★ '+fmtNota(c.nota):'');sel.append(o);
 });
 sel.onchange=async function(){
  var k=sel.value;if(!k)return;sel.value='';var c=crit[k];
  var t=('Minha crítica de '+tituloDe(k)+(c.nota!=null?': ★ '+fmtNota(c.nota):'')+(c.txt?' — '+c.txt:'')).slice(0,300);
  try{var b=await conecta();await b.enviarDM(uid,t)}catch(e){setStatus('Não foi possível enviar agora.')}
 };
 d.append(topo,msgs,linha('amEnvio',[txt,botao('Enviar','ok',enviar)]),sel);
 cabecalhoDM();
 conecta().then(function(b){
  if(dmAtual!==uid)return;
  dmUnsub=b.assinarDM(uid,function(l){
   if(dmAtual!==uid)return;
   var m=$('amDMmsgs');if(!m)return;
   var fundo=m.scrollTop+m.clientHeight>=m.scrollHeight-40;m.textContent='';
   if(!l.length)m.textContent='Nenhuma mensagem ainda. Diga um oi!';
   l.forEach(function(x){var meu=x.uid===b.uid;m.append(linha('amsg'+(meu?' meu':''),[span('amnome',meu?'Você':perfilDe(uid).nome),span('amdata',' · '+quando(x.ts)),linha('amtxt',[x.txt])]))});
   if(fundo)m.scrollTop=m.scrollHeight;
  });
 }).catch(function(){setStatus('Não foi possível abrir a conversa agora.')});
}

function abrirAmigos(){
 monta();setStatus('Conectando...');
 conecta().then(function(b){
  setStatus('Conectado como '+nomeAtual()+' · seu código: '+codigo(b.uid));
  atualizaCodigo();atualizaCriticas();atualizaChat();desenhaPessoas();
  if(b.souAdmin)b.souAdmin().then(function(v){admin=!!v;atualizaAbaAdmin()}).catch(function(){});var c=$('amChat');if(c)c.scrollTop=c.scrollHeight;
 }).catch(function(){setStatus(bloqueado?'Seu acesso foi bloqueado pelo administrador.':'Não foi possível conectar. Verifique a internet e abra a aba de novo.')});
}

/* ---------- amigos dentro de cada filme/série ---------- */
function desenhaAmigos(div,chave){
 div.textContent='';
 if(!ligado||!back){div.textContent='Carregando amigos...';return}
 var outros=criticas.filter(function(c){return c.chave===chave&&c.uid!==back.uid});
 if(!outros.length){div.textContent='Ninguém compartilhou crítica deste título ainda.';return}
 var notas=outros.filter(function(c){return c.nota!=null}).map(function(c){return c.nota});
 if(notas.length){var md=notas.reduce(function(a,b){return a+b},0)/notas.length;div.append(linha('amediaa',['Média do pessoal: ★ '+fmtNota(Math.round(md*10)/10)+' ('+notas.length+(notas.length>1?' notas':' nota')+')']))}
 outros.forEach(function(c){div.append(linha('amcard',[span('amnome',c.nome),c.nota!=null?span('amnota',' ★ '+fmtNota(c.nota)):'',c.txt?linha('amtxt',[c.txt]):'']))});
}
window.preencheAmigos=function(chave,div){
 abertos.push({chave:chave,div:div});desenhaAmigos(div,chave);
 conecta().then(function(){desenhaAmigos(div,chave)}).catch(function(){div.textContent='Amigos: sem conexão agora.'});
};
window.onCriticaSalva=async function(k,d,antesPub){
 if(d&&d.pub){
  var b=await conecta();
  await b.salvarCritica({chave:k,nome:nomeAtual(),titulo:tituloDe(k),nota:d.nota==null?null:d.nota,txt:d.txt||''});
 }else if(antesPub){var b2=await conecta();await b2.apagarCritica(k)}
 return true;
};
window.onCriticaApagada=async function(k,antesPub){
 if(antesPub){var b=await conecta();await b.apagarCritica(k)}
 return true;
};
/* ---------- números do perfil e código: sincronizam sozinhos ---------- */
var tStats=0;
window.onStatusMudou=function(){clearTimeout(tStats);tStats=setTimeout(function(){base().then(function(b){return b.setStats(nomeAtual(),stats()).then(function(){return enviaExtras(b)})}).catch(function(){})},4000)};
window.onPerfilSalvo=function(){base().then(function(b){return b.setPerfil(nomeAtual(),fotoAtual(),stats()).then(function(){return enviaExtras(b)})}).then(atualizaCodigo).catch(function(){})};
window.salvaCapa=function(img){base().then(function(b){return b.setCapa(img)}).catch(function(){alert('O fundo ficou salvo só neste aparelho. Não deu para enviar agora.')})};
setTimeout(function(){if(typeof eu!=='undefined'&&eu&&eu.nome)base().catch(function(){})},1500);

/* ---------- troca de aba ---------- */
(function(){var am=menu.querySelector('button[data-a=amigos]');if(!am||menu.querySelector('button[data-a=ranking]'))return;var m=document.createElement('button');m.setAttribute('data-a','ranking');m.textContent='Ranking';menu.insertBefore(m,am.nextSibling)})();
var abaOrig=window.aba;
var ESCONDE=['topo','buscaBox','intro-txt','continuar'];
window.aba=function(n){
 var item=n;if(n==='admin'||n==='ranking'){painel=n;n='amigos'}else if(n==='amigos'&&(painel==='admin'||painel==='ranking'))painel='geral';
 if(n!=='amigos'){fechaDM(true);sec.hidden=true;ESCONDE.forEach(function(i){$(i).hidden=false});return abaOrig(n)}
 lista.hidden=true;listaS.hidden=true;listaX.hidden=true;chipsX.hidden=true;sec.hidden=false;
 ESCONDE.forEach(function(i){$(i).hidden=true});
 menu.querySelectorAll('button').forEach(function(b){b.setAttribute('aria-current',b.dataset.a===item)});
 menu.hidden=true;menuBtn.setAttribute('aria-expanded','false');
 window.scrollTo(0,0);abrirAmigos();
 if(montado)mostraPainel(painel==='pessoas'||painel==='admin'||painel==='ranking'?painel:'geral');
};
window.perfilLink={
 conecta:function(){return conecta()},
 uid:function(){return back&&back.uid},
 abre:function(uid){var m=Array.prototype.filter.call(document.querySelectorAll('#menu button'),function(x){return x.textContent.trim()==='Amigos'})[0];if(m)m.click();abrirPerfil(uid)}
};
})();
