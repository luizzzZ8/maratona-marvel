(function(){
'use strict';
var $=function(s){return document.querySelector(s)};
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function bt(x,c,f){var b=el('div',c,x);b.setAttribute('role','button');b.tabIndex=0;b.onclick=f;b.onkeydown=function(e){if(e.key==='Enter')b.click()};return b}
var dlg=$('#painel');
function tela(t){dlg.textContent='';dlg.appendChild(el('p','ptitulo',t))}
function abre(){dlg.appendChild(bt('Fechar','cbtn pfechar',function(){dlg.close()}));if(!dlg.open)dlg.showModal()}
function ref(c,id){return FB.F.doc(FB.db,c,id)}
function le(c,id){return FB.F.getDoc(ref(c,id)).then(function(s){return s.exists()?s.data():null})}
function todos(c){return FB.F.getDocs(FB.F.collection(FB.db,c)).then(function(s){return s.docs.map(function(d){var x=d.data();x.id=d.id;return x})})}
function falhou(msg){return function(){msg.textContent='Não deu certo. Confira a internet e se publicou as regras novas.'}}

window.premioDe=function(uid,box){if(window.FB)le('premios',uid).then(function(p){if(p)box.appendChild(el('p','premio','🏅 '+p.nome))}).catch(function(){})};

/* ferramentas */
function ferramentas(b){
 tela('Ferramentas do admin');
 dlg.append(bt('📢 Aviso geral','cbtn opq',aviso),bt('📊 Números do app','cbtn opq',function(){numeros(b)}),bt('🏅 Conquista especial','cbtn opq',function(){premiar(b)}));abre();
}
function aviso(){
 tela('Aviso geral');var t=el('textarea','cod');t.maxLength=300;t.rows=4;t.placeholder='Escreva o recado para todos';var msg=el('p','pdica');
 function grava(v){msg.textContent='Enviando...';FB.F.setDoc(ref('avisos','atual'),{txt:v,ts:Date.now()}).then(function(){msg.textContent=v?'Aviso publicado!':'Aviso apagado.'}).catch(falhou(msg))}
 dlg.append(t,bt('Publicar','cbtn ok',function(){if(t.value.trim())grava(t.value.trim())}),bt('Apagar aviso','cbtn',function(){grava('')}),msg);abre();
 le('avisos','atual').then(function(a){if(a&&!t.value)t.value=a.txt}).catch(function(){});
}
function numeros(b){
 tela('Números do app');var msg=el('p','pdica','Somando...');dlg.appendChild(msg);abre();
 Promise.all([b.listarUsuarios(),todos('vistos'),todos('criticas')]).then(function(r){
  msg.textContent=r[0].length+' pessoas · '+r[1].length+' já com títulos contados';
  var v={},n={};r[1].forEach(function(x){(x.t||[]).forEach(function(t){v[t]=(v[t]||0)+1})});
  r[2].forEach(function(c){if(typeof c.nota==='number'){(n[c.titulo]=n[c.titulo]||[]).push(c.nota)}});
  function bloco(tit,l){var f=dlg.querySelector('.pfechar');dlg.insertBefore(el('p','perg',tit),f);if(!l.length)l=['Ainda sem dados.'];l.forEach(function(x){dlg.insertBefore(el('p','lin',x),f)})}
  bloco('Mais assistidos',Object.keys(v).sort(function(a,c){return v[c]-v[a]}).slice(0,5).map(function(t){return t+' · '+v[t]}));
  var med=Object.keys(n).map(function(t){return [t,n[t].reduce(function(a,c){return a+c},0)/n[t].length,n[t].length]}).sort(function(a,c){return c[1]-a[1]}).slice(0,5);
  bloco('Melhores notas (críticas compartilhadas)',med.map(function(m){return m[0]+' · '+m[1].toFixed(1)+' ('+m[2]+')'}));
 }).catch(falhou(msg));
}
function premiar(b){
 tela('Conquista especial');var nome=el('input','cod');nome.maxLength=40;nome.value='Escolhido do Vigia';nome.setAttribute('aria-label','Nome da conquista');var msg=el('p','pdica','Escolha o nome da medalha e toque em uma pessoa.');
 dlg.append(nome,msg);abre();
 b.listarUsuarios().then(function(l){
  l.forEach(function(u){var f=dlg.querySelector('.pfechar'),linha=el('div','quem');linha.appendChild(el('span','',u.nome+' #'+u.uid.slice(0,6).toUpperCase()));
   linha.append(bt('Dar 🏅','chip',function(){var v=nome.value.trim();if(!v)return;FB.F.setDoc(ref('premios',u.uid),{nome:v,ts:Date.now()}).then(function(){msg.textContent=u.nome+' ganhou "'+v+'"!'}).catch(falhou(msg))}),
    bt('Tirar','chip',function(){FB.F.deleteDoc(ref('premios',u.uid)).then(function(){msg.textContent='Medalha de '+u.nome+' retirada.'}).catch(falhou(msg))}));
   dlg.insertBefore(linha,f)});
 }).catch(falhou(msg));
}

/* ao abrir o app */
var espera=setInterval(function(){
 if($('#jv-intro')||$('#intro')||!window.perfilLink)return;clearInterval(espera);
 perfilLink.conecta().then(function(b){
  if(!window.FB)return;
  function meus(){var t=Array.prototype.filter.call(document.querySelectorAll('#lista>article,#listaS>article'),function(a){return a.dataset.s==='sim'}).map(function(a){return a.querySelector('h2').textContent}).slice(0,80);FB.F.setDoc(ref('vistos',b.uid),{t:t,ts:Date.now()}).catch(function(){})}
  meus();var d;document.addEventListener('click',function(e){if(e.target.closest('.op')){clearTimeout(d);d=setTimeout(meus,3000)}},true);
  if(b.souAdmin)b.souAdmin().then(function(v){var x=$('#menuExtra');if(v&&x)x.prepend(bt('🛠️ Ferramentas do admin','mitem',function(){ferramentas(b)}))}).catch(function(){});
  var meu=el('p','premio'),cod=$('#meuCodigo');meu.hidden=true;if(cod)cod.before(meu);
  le('premios',b.uid).then(function(p){if(p){meu.textContent='🏅 '+p.nome;meu.hidden=false}}).catch(function(){});
  le('avisos','atual').then(function(a){
   if(!a||!a.txt||localStorage.getItem('mcu-aviso')==String(a.ts))return;
   var vez=setInterval(function(){if($('dialog[open]'))return;clearInterval(vez);tela('📢 Aviso');dlg.appendChild(el('p','recado',a.txt));abre();localStorage.setItem('mcu-aviso',a.ts)},700);
  }).catch(function(){});
 }).catch(function(){});
},600);
})();
