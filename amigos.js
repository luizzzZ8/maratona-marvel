(function(){
'use strict';
var CFG={apiKey:"AIzaSyCaBNxGKZrSUTm-dZTz4BdIMbkPZTdgLg8",authDomain:"cronomarvel-578bb.firebaseapp.com",projectId:"cronomarvel-578bb",storageBucket:"cronomarvel-578bb.firebasestorage.app",messagingSenderId:"46974280443",appId:"1:46974280443:web:98243e706fe5462590465e"};
var BASE=window.AMIGOS_FB_BASE||'https://www.gstatic.com/firebasejs/10.14.1/';
var sec=document.getElementById('amigos');
var back=null,conectando=null,criticas=[],chatMsgs=[],montado=false,abertos=[];
var amizades=[],perfis={},pedidos={},resultados=null,buscaN=0,dmAtual=null,dmUnsub=null,painel='geral',confirmaRem='';
var $=function(i){return document.getElementById(i)};
function nomeAtual(){return (typeof eu!=='undefined'&&eu&&eu.nome)||'Anônimo'}
function fotoAtual(){var f=typeof eu!=='undefined'&&eu&&eu.foto;return f&&f.length<38000?f:''}
function fmtNota(v){return v==null?'':String(v).replace('.',',')}
function tituloDe(k){var n=+k.slice(1);return k[0]==='f'?F[n]:SER[n][0]}
function quando(ts){var d=new Date(ts);return d.toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'})+' '+d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}
function nome2(s){return norm(String(s)).replace(/\s+/g,' ').trim()}
function par(a,b){return a<b?a+'_'+b:b+'_'+a}
function tag(uid){return '#'+String(uid).slice(-4)}

/* ---------- ligação com o Firebase (carrega só quando precisa) ---------- */
async function criaFirebase(){
 var m=await Promise.all([import(BASE+'firebase-app.js'),import(BASE+'firebase-auth.js'),import(BASE+'firebase-firestore.js')]);
 var A=m[0],Au=m[1],F=m[2];
 var app=A.initializeApp(CFG),auth=Au.getAuth(app),db=F.getFirestore(app);
 var ms=function(x){return x&&x.toMillis?x.toMillis():Date.now()};
 var o={uid:'',
  init:async function(){
   var u=await new Promise(function(res){var off=Au.onAuthStateChanged(auth,function(x){off();res(x)})});
   if(!u)u=(await Au.signInAnonymously(auth)).user;
   o.uid=u.uid;
  },
  setPerfil:function(nome,foto){var d={nome:nome,busca:nome2(nome)};if(foto)d.foto=foto;return F.setDoc(F.doc(db,'usuarios',o.uid),d,{merge:true})},
  buscarUsuarios:async function(q){
   var s=await F.getDocs(F.query(F.collection(db,'usuarios'),F.where('busca','>=',q),F.where('busca','<=',q+'\uf8ff'),F.limit(20)));
   return s.docs.map(function(d){var x=d.data();return{uid:d.id,nome:x.nome,foto:x.foto||''}});
  },
  usuario:async function(uid){var s=await F.getDoc(F.doc(db,'usuarios',uid));if(!s.exists())return null;var x=s.data();return{uid:uid,nome:x.nome,foto:x.foto||''}},
  assinarCriticas:function(cb){
   return F.onSnapshot(F.query(F.collection(db,'criticas'),F.orderBy('ts','desc'),F.limit(300)),function(s){
    cb(s.docs.map(function(d){var x=d.data();return{id:d.id,uid:x.uid,nome:x.nome,chave:x.chave,titulo:x.titulo,nota:x.nota==null?null:x.nota,txt:x.txt||'',ts:ms(x.ts)}}));
   },function(){setStatus('Sem permissão ou sem conexão para ler as críticas.')});
  },
  salvarCritica:function(c){return F.setDoc(F.doc(db,'criticas',o.uid+'_'+c.chave),{uid:o.uid,nome:c.nome,chave:c.chave,titulo:c.titulo,nota:c.nota,txt:c.txt,ts:F.serverTimestamp()})},
  apagarCritica:function(chave){return F.deleteDoc(F.doc(db,'criticas',o.uid+'_'+chave))},
  assinarChat:function(cb){
   return F.onSnapshot(F.query(F.collection(db,'chat'),F.orderBy('ts','desc'),F.limit(60)),function(s){
    cb(s.docs.map(function(d){var x=d.data();return{id:d.id,uid:x.uid,nome:x.nome,txt:x.txt||'',ts:ms(x.ts)}}));
   },function(){setStatus('Sem permissão ou sem conexão para ler o chat.')});
  },
  enviarMsg:function(nome,txt){return F.addDoc(F.collection(db,'chat'),{uid:o.uid,nome:nome,txt:txt,ts:F.serverTimestamp()})},
  assinarAmizades:function(cb){
   return F.onSnapshot(F.query(F.collection(db,'amizades'),F.where('membros','array-contains',o.uid)),function(s){
    cb(s.docs.map(function(d){var x=d.data();return{id:d.id,membros:x.membros,de:x.de,para:x.para,status:x.status}}));
   },function(){setStatus('Sem permissão ou sem conexão para ler os amigos.')});
  },
  pedirAmizade:function(outro){return F.setDoc(F.doc(db,'amizades',par(o.uid,outro)),{membros:[o.uid,outro].sort(),de:o.uid,para:outro,status:'pendente',ts:F.serverTimestamp()})},
  aceitarAmizade:function(id){return F.updateDoc(F.doc(db,'amizades',id),{status:'aceito'})},
  removerAmizade:function(id){return F.deleteDoc(F.doc(db,'amizades',id))},
  assinarDM:function(outro,cb){
   return F.onSnapshot(F.query(F.collection(db,'dm',par(o.uid,outro),'msgs'),F.orderBy('ts','asc'),F.limit(100)),function(s){
    cb(s.docs.map(function(d){var x=d.data();return{id:d.id,uid:x.uid,txt:x.txt||'',ts:ms(x.ts)}}));
   },function(){setStatus('Sem permissão para abrir esta conversa. Vocês precisam ser amigos.')});
  },
  enviarDM:function(outro,txt){return F.addDoc(F.collection(db,'dm',par(o.uid,outro),'msgs'),{uid:o.uid,txt:txt,ts:F.serverTimestamp()})}
 };
 return o;
}
function conecta(){
 if(back)return Promise.resolve(back);
 if(conectando)return conectando;
 conectando=(async function(){
  var b=window.AMIGOS_BACKEND||await criaFirebase();
  await b.init();back=b;
  try{await b.setPerfil(nomeAtual(),fotoAtual())}catch(e){}
  b.assinarCriticas(function(l){criticas=l;atualizaCriticas()});
  b.assinarChat(function(l){chatMsgs=l.slice().reverse();atualizaChat()});
  b.assinarAmizades(function(l){amizades=l;resolvePerfis();desenhaPessoas()});
  return b;
 })();
 conectando.catch(function(){conectando=null});
 return conectando;
}
function resolvePerfis(){
 amizades.forEach(function(a){
  var u=a.membros.filter(function(x){return x!==back.uid})[0];
  if(u&&!perfis[u]&&!pedidos[u]){pedidos[u]=1;back.usuario(u).then(function(p){perfis[u]=p||{uid:u,nome:'(usuário)',foto:''};desenhaPessoas();if(dmAtual===u)cabecalhoDM()}).catch(function(){delete pedidos[u]})}
 });
}

/* ---------- peças de tela ---------- */
function setStatus(t){var s=$('amStatus');if(s)s.textContent=t}
function linha(cls,partes){var d=document.createElement('div');d.className=cls;partes.forEach(function(p){d.append(p)});return d}
function span(cls,t){var s=document.createElement('span');s.className=cls;s.textContent=t;return s}
function botao(t,cls,fn){var b=document.createElement('span');b.className='cbtn '+(cls||'');b.setAttribute('role','button');b.tabIndex=0;b.textContent=t;b.onclick=fn;b.onkeydown=function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();fn()}};return b}
function avatar(u){
 var d=document.createElement('div');d.className='av';
 if(u&&u.foto){var i=new Image();i.src=u.foto;i.alt='';d.append(i)}else d.textContent=((u&&u.nome)||'?').charAt(0).toUpperCase();
 return d;
}
function pessoa(u,acoes){
 var info=linha('aminfo',[span('amnome',u.nome),span('amtag',' '+tag(u.uid))]);
 return linha('amrow',[avatar(u),info,linha('amacoes',acoes)]);
}
function relacao(uid){return amizades.filter(function(a){return a.membros.indexOf(uid)>=0})[0]||null}

/* ---------- estrutura da aba ---------- */
function monta(){
 if(montado)return;montado=true;
 sec.innerHTML='<p class="atit">Amigos</p><p id="amStatus" class="amsub"></p>'
 +'<div class="amtabs"><span class="amtab on" data-p="geral" role="button" tabindex="0">Geral</span><span class="amtab" data-p="pessoas" role="button" tabindex="0">Pessoas<b id="amBadge" class="ambadge" hidden></b></span></div>'
 +'<div id="amGeral"><p class="asub">Críticas dos amigos</p><div id="amFeed" class="amlista"></div><p class="asub">Chat geral</p><div id="amChat" class="amlista amchat"></div><div class="amEnvio"><input id="amTxt" maxlength="300" placeholder="Escreva uma mensagem" aria-label="Mensagem do chat"><span id="amEnviar" class="cbtn ok" role="button" tabindex="0">Enviar</span></div></div>'
 +'<div id="amPessoas" hidden><div class="amEnvio"><input id="amBusca" maxlength="30" placeholder="Buscar pessoa pelo nome" aria-label="Buscar pessoa pelo nome" autocomplete="off"><span id="amIr" class="cbtn ok" role="button" tabindex="0">Buscar</span></div><div id="amRes" class="amlista"></div><div id="amLista"></div></div>'
 +'<div id="amDM" hidden></div>';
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
 $('amBusca').addEventListener('input',function(){clearTimeout(timer);timer=setTimeout(busca,450)});
 $('amBusca').onkeydown=function(e){if(e.key==='Enter'){e.preventDefault();clearTimeout(timer);busca()}};
 $('amIr').onclick=busca;
}
function mostraPainel(p){
 painel=p;fechaDM(true);
 $('amGeral').hidden=p!=='geral';$('amPessoas').hidden=p!=='pessoas';$('amDM').hidden=true;
 sec.querySelectorAll('.amtab').forEach(function(t){t.classList.toggle('on',t.getAttribute('data-p')===p)});
 if(p==='pessoas')desenhaPessoas();
}

/* ---------- Geral: críticas e chat ---------- */
function atualizaCriticas(){
 var f=$('amFeed');
 if(f){
  f.textContent='';
  if(!criticas.length)f.textContent='Ainda não há críticas compartilhadas. Abra "Minha crítica" em um filme ou série e marque "Compartilhar com os amigos".';
  criticas.slice(0,50).forEach(function(c){
   var meu=back&&c.uid===back.uid;
   f.append(linha('amcard',[span('amnome',(meu?'Você':c.nome)+' · '+c.titulo),c.nota!=null?span('amnota',' ★ '+fmtNota(c.nota)):'',span('amdata',' · '+quando(c.ts)),c.txt?linha('amtxt',[c.txt]):'']));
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
  c.append(linha('amsg'+(meu?' meu':''),[span('amnome',(meu?'Você':m.nome)),span('amdata',' · '+quando(m.ts)),linha('amtxt',[m.txt])]));
 });
 if(fundo)c.scrollTop=c.scrollHeight;
}

/* ---------- Pessoas: buscar, pedidos, amigos ---------- */
async function busca(){
 var q=nome2($('amBusca').value),res=$('amRes'),n=++buscaN;
 if(q.length<2){resultados=null;res.textContent=q.length?'Digite pelo menos 2 letras.':'';return}
 res.textContent='Buscando...';
 try{
  var b=await conecta(),l=await b.buscarUsuarios(q);
  if(n!==buscaN)return;
  l=l.filter(function(u){return u.uid!==b.uid});
  l.sort(function(a,c){var ea=nome2(a.nome)===q?0:1,ec=nome2(c.nome)===q?0:1;return ea-ec||nome2(a.nome).localeCompare(nome2(c.nome))});
  resultados=l;desenhaResultados();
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
 if(!resultados.length){res.textContent='Ninguém encontrado com esse nome.';return}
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
  recebidos.forEach(function(a){var u=perfilDe(outroDe(a));u.uid=outroDe(a);box.append(pessoa(u,[botao('Aceitar','ok',function(){agir(function(b){return b.aceitarAmizade(a.id)})}),botao('Recusar','',function(){agir(function(b){return b.removerAmizade(a.id)})})]))});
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
 $('amGeral').hidden=true;$('amPessoas').hidden=true;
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
  setStatus('Conectado como '+nomeAtual()+'.');
  try{b.setPerfil(nomeAtual(),fotoAtual())}catch(e){}
  atualizaCriticas();atualizaChat();desenhaPessoas();var c=$('amChat');if(c)c.scrollTop=c.scrollHeight;
 }).catch(function(){setStatus('Não foi possível conectar. Verifique a internet e abra a aba de novo.')});
}

/* ---------- amigos dentro de cada filme/série ---------- */
function desenhaAmigos(div,chave){
 div.textContent='';
 if(!back){div.textContent='Carregando amigos...';return}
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

/* ---------- troca de aba ---------- */
var abaOrig=window.aba;
var ESCONDE=['topo','buscaBox','intro-txt'];
window.aba=function(n){
 if(n!=='amigos'){fechaDM(true);sec.hidden=true;ESCONDE.forEach(function(i){$(i).hidden=false});return abaOrig(n)}
 lista.hidden=true;listaS.hidden=true;sec.hidden=false;
 ESCONDE.forEach(function(i){$(i).hidden=true});
 menu.querySelectorAll('button').forEach(function(b){b.setAttribute('aria-current',b.dataset.a===n)});
 menu.hidden=true;menuBtn.setAttribute('aria-expanded','false');
 window.scrollTo(0,0);abrirAmigos();
 if(montado)mostraPainel(painel==='pessoas'?'pessoas':'geral');
};
})();
