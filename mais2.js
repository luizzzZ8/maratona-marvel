(function(){
'use strict';
var $=function(s){return document.querySelector(s)},tds=function(s){return Array.prototype.slice.call(document.querySelectorAll(s))};
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function bt(x,c,f){var b=el('div',c,x);b.setAttribute('role','button');b.tabIndex=0;b.onclick=f;b.onkeydown=function(e){if(e.key==='Enter')b.click()};return b}
var dlg=$('#painel');
function tela(t){dlg.textContent='';dlg.appendChild(el('p','ptitulo',t))}
function abre(){dlg.appendChild(bt('Fechar','cbtn pfechar',function(){dlg.close()}));if(!dlg.open)dlg.showModal()}
function antes(n){dlg.insertBefore(n,dlg.querySelector('.pfechar'))}
function nome(){try{return (JSON.parse(localStorage.getItem('mcu-perfil')).nome||'').slice(0,30)||'Fã'}catch(e){return 'Fã'}}
function liga(){return window.perfilLink?perfilLink.conecta().then(function(b){if(!window.FB)throw 0;return b}):Promise.reject()}
var ERRO='Não deu certo. Confira a internet. Se continuar, o administrador precisa publicar as regras novas.';

/* ---- cronômetros ao vivo ---- */
var velho=$('header .conta');if(velho)velho.remove();
var caixa=el('div','timers'),lista=[['Homem-Aranha: Além do Aranhaverso',new Date(2027,5,18),'aranha'],['Vingadores: Guerras Secretas',new Date(2027,11,17),'guerra']].map(function(x){
 var c=el('div','timer '+x[2]),g=el('div','nums'),n=['dias','horas','min','seg'].map(function(r){var q=el('div'),v=el('b');q.append(v,el('small','',r));g.appendChild(q);return v});
 c.append(el('p','',x[0]),g);caixa.appendChild(c);return {c:c,g:g,n:n,d:x[1]};
});
$('header h1').after(caixa);
function tique(){lista.forEach(function(t){
 var s=Math.floor((t.d-Date.now())/1000);
 if(s<=0){t.g.textContent='🎉 Já estreou!';return}
 [Math.floor(s/86400),Math.floor(s/3600)%24,Math.floor(s/60)%60,s%60].forEach(function(v,i){
  var x=String(v).padStart(2,'0'),e=t.n[i];if(e.textContent===x)return;e.textContent=x;e.classList.remove('gira');void e.offsetWidth;e.classList.add('gira');
 });
})}
tique();setInterval(tique,1000);

/* ---- ranking do quiz ---- */
window.quizFim=function(rec){liga().then(function(b){return FB.F.setDoc(FB.F.doc(FB.db,'quiz',b.uid),{nome:nome(),pts:rec,ts:Date.now()})}).catch(function(){})};
window.quizRanking=function(){
 tela('🏆 Ranking do quiz');var m=el('p','pdica','Carregando...');dlg.appendChild(m);abre();
 var rec=+localStorage.getItem('mcu-quiz')||0;
 liga().then(function(b){
  return (localStorage.getItem('mcu-quiz')!==null?FB.F.setDoc(FB.F.doc(FB.db,'quiz',b.uid),{nome:nome(),pts:rec,ts:Date.now()}).catch(function(){}):Promise.resolve()).then(function(){return FB.F.getDocs(FB.F.collection(FB.db,'quiz'))}).then(function(s){
   var l=s.docs.map(function(d){var x=d.data();x.eu=d.id===b.uid;return x}).sort(function(a,c){return c.pts-a.pts||a.ts-c.ts}).slice(0,30);
   m.textContent=l.length?'Melhor resultado de cada pessoa, de 10 perguntas.':'Ninguém jogou ainda.';
   l.forEach(function(x,i){antes(el('p','lin'+(x.eu?' eu':''),(i+1)+'º  '+x.nome+' · '+x.pts+'/10'))});
  });
 }).catch(function(){m.textContent=ERRO});
};

/* ---- aba Melhorias: chat de ideias e enquetes ---- */
var parar=null;
dlg.addEventListener('close',function(){if(parar){parar();parar=null}dlg.classList.remove('cheio')});
function melhorias(){
 if(parar){parar();parar=null}
 tela('💡 Melhorias do app');dlg.classList.add('cheio');
 var msg=el('p','pdica','Conte o que você quer no app. Todos veem.'),feed=el('div','feed'),t=el('textarea','cod'),ops=el('textarea','cod'),enq=false;
 t.maxLength=300;t.rows=2;t.placeholder='Escreva sua ideia...';ops.rows=3;ops.placeholder='Opções da enquete, uma por linha (2 a 4)';ops.hidden=true;
 var modo=bt('📊 Fazer enquete','chip',function(){enq=!enq;ops.hidden=!enq;modo.classList.toggle('on',enq);t.placeholder=enq?'Qual é a pergunta?':'Escreva sua ideia...'});
 var eu=null,adm=false;
 var env=bt('Enviar','cbtn ok',function(){
  var x=t.value.trim(),o=enq?ops.value.split('\n').map(function(v){return v.trim().slice(0,60)}).filter(Boolean).slice(0,4):[];
  if(!eu){msg.textContent='Ainda conectando...';return}if(!x||(enq&&o.length<2)){msg.textContent=enq?'Escreva a pergunta e pelo menos 2 opções.':'Escreva algo antes de enviar.';return}
  FB.F.addDoc(FB.F.collection(FB.db,'mural'),{uid:eu,nome:nome(),txt:x,ops:o,votos:{},ts:Date.now()}).then(function(){t.value=ops.value='';msg.textContent='Enviado. Obrigado!'}).catch(function(){msg.textContent=ERRO});
 });
 dlg.append(msg,feed,t,ops,modo,env);abre();
 liga().then(function(b){
  eu=b.uid;if(b.souAdmin)b.souAdmin().then(function(v){adm=v}).catch(function(){});
  if(!dlg.open||!dlg.contains(feed))return;
  parar=FB.F.onSnapshot(FB.F.collection(FB.db,'mural'),function(s){
   feed.textContent='';
   var l=s.docs.map(function(d){var x=d.data();x.id=d.id;return x}).sort(function(a,c){return a.ts-c.ts}).slice(-60);
   if(!l.length)feed.appendChild(el('p','pdica','Nenhuma ideia ainda. Seja o primeiro!'));
   l.forEach(function(x){
    var c=el('div','bolha'+(x.uid===eu?' minha':'')),ref=FB.F.doc(FB.db,'mural',x.id),v=x.votos||{};
    c.append(el('b','',x.nome),el('p','',x.txt));
    (x.ops||[]).forEach(function(o,i){var n=Object.keys(v).filter(function(k){return v[k]===i}).length;
     c.appendChild(bt(o+' · '+n,'opv'+(v[eu]===i?' on':''),function(){var u={};u['votos.'+eu]=i;FB.F.updateDoc(ref,u).catch(function(){msg.textContent=ERRO})}))});
    if(x.uid===eu||adm)c.appendChild(bt('Apagar','apaga',function(){FB.F.deleteDoc(ref).catch(function(){msg.textContent=ERRO})}));
    feed.appendChild(c);
   });
   feed.scrollTop=feed.scrollHeight;
  },function(){msg.textContent=ERRO});
 }).catch(function(){msg.textContent=ERRO});
}
var amigos=tds('#menu button').filter(function(x){return x.textContent.trim()==='Amigos'})[0];
if(amigos){var m=el('button',amigos.className.replace(/\b(on|ativo|atual)\b/g,''),'Melhorias');m.type='button';m.onclick=function(e){e.stopPropagation();melhorias()};amigos.after(m)}

/* ---- ordem do menu: admin, quiz, comparar, maratona, horas, cartão, progresso, notificações, compartilhar ---- */
var extra=$('#menuExtra'),ORDEM=['Ferramentas do admin','Quiz','Comparar','Minha maratona','Horas','cartão','Guardar','Notificações','Compartilhar','Instalar'];
function ordena(){Array.prototype.forEach.call(extra.children,function(c){for(var i=0;i<ORDEM.length;i++)if(c.textContent.indexOf(ORDEM[i])>-1){c.style.order=i+1;return}})}
if(extra){extra.classList.add('ordenado');new MutationObserver(ordena).observe(extra,{childList:true});ordena()}
})();
