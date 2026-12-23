(function(){
'use strict';
var CFG={apiKey:"AIzaSyCaBNxGKZrSUTm-dZTz4BdIMbkPZTdgLg8",authDomain:"cronomarvel-578bb.firebaseapp.com",projectId:"cronomarvel-578bb",storageBucket:"cronomarvel-578bb.firebasestorage.app",messagingSenderId:"46974280443",appId:"1:46974280443:web:98243e706fe5462590465e"};
var BASE=window.AMIGOS_FB_BASE||'https://www.gstatic.com/firebasejs/10.14.1/';
var sec=document.getElementById('amigos');
var back=null,conectando=null,criticas=[],chatMsgs=[],montado=false,abertos=[];
var $=function(i){return document.getElementById(i)};
function nomeAtual(){return (typeof eu!=='undefined'&&eu&&eu.nome)||'Anônimo'}
function fmtNota(v){return v==null?'':String(v).replace('.',',')}
function tituloDe(k){var n=+k.slice(1);return k[0]==='f'?F[n]:SER[n][0]}
function quando(ts){var d=new Date(ts);return d.toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'})+' '+d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}

/* ---------- ligação com o Firebase (carrega só quando precisa) ---------- */
async function criaFirebase(){
 var m=await Promise.all([import(BASE+'firebase-app.js'),import(BASE+'firebase-auth.js'),import(BASE+'firebase-firestore.js')]);
 var A=m[0],Au=m[1],F=m[2];
 var app=A.initializeApp(CFG),auth=Au.getAuth(app),db=F.getFirestore(app);
 var o={uid:'',
  init:async function(){
   var u=await new Promise(function(res){var off=Au.onAuthStateChanged(auth,function(x){off();res(x)})});
   if(!u)u=(await Au.signInAnonymously(auth)).user;
   o.uid=u.uid;
  },
  setNome:function(nome){return F.setDoc(F.doc(db,'usuarios',o.uid),{nome:nome},{merge:true})},
  assinarCriticas:function(cb){
   return F.onSnapshot(F.query(F.collection(db,'criticas'),F.orderBy('ts','desc'),F.limit(300)),function(s){
    cb(s.docs.map(function(d){var x=d.data();return{id:d.id,uid:x.uid,nome:x.nome,chave:x.chave,titulo:x.titulo,nota:x.nota==null?null:x.nota,txt:x.txt||'',ts:x.ts&&x.ts.toMillis?x.ts.toMillis():Date.now()}}));
   },function(e){setStatus('Sem permissão ou sem conexão para ler as críticas.')});
  },
  salvarCritica:function(c){return F.setDoc(F.doc(db,'criticas',o.uid+'_'+c.chave),{uid:o.uid,nome:c.nome,chave:c.chave,titulo:c.titulo,nota:c.nota,txt:c.txt,ts:F.serverTimestamp()})},
  apagarCritica:function(chave){return F.deleteDoc(F.doc(db,'criticas',o.uid+'_'+chave))},
  assinarChat:function(cb){
   return F.onSnapshot(F.query(F.collection(db,'chat'),F.orderBy('ts','desc'),F.limit(60)),function(s){
    cb(s.docs.map(function(d){var x=d.data();return{id:d.id,uid:x.uid,nome:x.nome,txt:x.txt||'',ts:x.ts&&x.ts.toMillis?x.ts.toMillis():Date.now()}}));
   },function(e){setStatus('Sem permissão ou sem conexão para ler o chat.')});
  },
  enviarMsg:function(nome,txt){return F.addDoc(F.collection(db,'chat'),{uid:o.uid,nome:nome,txt:txt,ts:F.serverTimestamp()})}
 };
 return o;
}
function conecta(){
 if(back)return Promise.resolve(back);
 if(conectando)return conectando;
 conectando=(async function(){
  var b=window.AMIGOS_BACKEND||await criaFirebase();
  await b.init();
  try{await b.setNome(nomeAtual())}catch(e){}
  b.assinarCriticas(function(l){criticas=l;atualizaCriticas()});
  b.assinarChat(function(l){chatMsgs=l.slice().reverse();atualizaChat()});
  back=b;return b;
 })();
 conectando.catch(function(){conectando=null});
 return conectando;
}

/* ---------- tela da aba Amigos ---------- */
function setStatus(t){var s=$('amStatus');if(s)s.textContent=t}
function monta(){
 if(montado)return;montado=true;
 sec.innerHTML='<p class="atit">Amigos</p><p id="amStatus" class="amsub"></p><p class="asub">Críticas dos amigos</p><div id="amFeed" class="amlista"></div><p class="asub">Chat</p><div id="amChat" class="amlista amchat"></div><div class="amEnvio"><input id="amTxt" maxlength="300" placeholder="Escreva uma mensagem" aria-label="Mensagem do chat"><span id="amEnviar" class="cbtn ok" role="button" tabindex="0">Enviar</span></div>';
 var envia=async function(){
  var t=$('amTxt').value.trim();if(!t)return;
  try{var b=await conecta();$('amTxt').value='';await b.enviarMsg(nomeAtual(),t)}catch(e){setStatus('Não foi possível enviar agora.')}
 };
 $('amEnviar').onclick=envia;
 $('amEnviar').onkeydown=function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();envia()}};
 $('amTxt').onkeydown=function(e){if(e.key==='Enter'){e.preventDefault();envia()}};
}
function linha(cls,partes){var d=document.createElement('div');d.className=cls;partes.forEach(function(p){d.append(p)});return d}
function span(cls,t){var s=document.createElement('span');s.className=cls;s.textContent=t;return s}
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
function abrirAmigos(){
 monta();setStatus('Conectando...');
 conecta().then(function(){setStatus('Conectado como '+nomeAtual()+'.');atualizaCriticas();atualizaChat();var c=$('amChat');if(c)c.scrollTop=c.scrollHeight})
  .catch(function(){setStatus('Não foi possível conectar. Verifique a internet e abra a aba de novo.')});
}

/* ---------- amigos dentro de cada filme/série ---------- */
function desenhaAmigos(div,chave){
 div.textContent='';
 if(!back){div.textContent='Carregando amigos...';return}
 var outros=criticas.filter(function(c){return c.chave===chave&&c.uid!==back.uid});
 if(!outros.length){div.textContent='Nenhum amigo compartilhou crítica deste título ainda.';return}
 var notas=outros.filter(function(c){return c.nota!=null}).map(function(c){return c.nota});
 if(notas.length){var md=notas.reduce(function(a,b){return a+b},0)/notas.length;div.append(linha('amediaa',['Média dos amigos: ★ '+fmtNota(Math.round(md*10)/10)+' ('+notas.length+(notas.length>1?' notas':' nota')+')']))}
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
 if(n!=='amigos'){sec.hidden=true;ESCONDE.forEach(function(i){$(i).hidden=false});return abaOrig(n)}
 lista.hidden=true;listaS.hidden=true;sec.hidden=false;
 ESCONDE.forEach(function(i){$(i).hidden=true});
 menu.querySelectorAll('button').forEach(function(b){b.setAttribute('aria-current',b.dataset.a===n)});
 menu.hidden=true;menuBtn.setAttribute('aria-expanded','false');
 window.scrollTo(0,0);abrirAmigos();
};
})();
