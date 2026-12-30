(function(){
'use strict';
/* ---------- "Próximo que falta ver": leva direto ao primeiro título não assistido ---------- */
var cabecalho=document.querySelector('header'),vai=document.createElement('span');
vai.id='continuar';vai.setAttribute('role','button');vai.tabIndex=0;
var ROTULO='▶ Próximo que falta ver',tempo=0;vai.textContent=ROTULO;
cabecalho.appendChild(vai);
function leva(){
 var l=Array.prototype.filter.call(document.querySelectorAll('main'),function(m){return !m.hidden})[0];if(!l)return;
 var alvo=Array.prototype.filter.call(l.children,function(c){return !c.hidden&&c.dataset.s!=='sim'&&c.querySelector('.op button')})[0];
 if(!alvo){vai.textContent='Você já viu tudo daqui! 🎉';clearTimeout(tempo);tempo=setTimeout(function(){vai.textContent=ROTULO},2500);return}
 window.scrollTo({top:alvo.getBoundingClientRect().top+window.pageYOffset-12,behavior:'smooth'});
 alvo.classList.add('pulsa');setTimeout(function(){alvo.classList.remove('pulsa')},2600);
}
vai.onclick=leva;vai.onkeydown=function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();leva()}};

/* ---------- Instalar app e compartilhar (no fim do menu) ---------- */
var menu=document.getElementById('menu');
var rodape=document.createElement('div');rodape.id='menuExtra';
var aviso=document.createElement('p');aviso.id='menuAviso';
function item(txt,fn){var d=document.createElement('div');d.className='mitem';d.setAttribute('role','button');d.tabIndex=0;d.textContent=txt;d.onclick=fn;d.onkeydown=function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();fn()}};return d}
var instalado=window.matchMedia&&window.matchMedia('(display-mode: standalone)').matches||window.navigator.standalone===true;
var pedido=null;
window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();pedido=e});
var instalar=item('📲 Instalar app',function(){tutorial()});
var enviar=item('🔗 Compartilhar',function(){
 var url=location.href.split('#')[0].replace(/index\.html$/,'');
 if(navigator.share){navigator.share({title:document.title,url:url}).catch(function(){});return}
 if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(url).then(function(){aviso.textContent='Link copiado.'}).catch(function(){aviso.textContent=url});
 else aviso.textContent=url;
});
if(!instalado)rodape.appendChild(instalar);
rodape.appendChild(enviar);rodape.appendChild(aviso);
menu.appendChild(rodape);
window.addEventListener('appinstalled',function(){instalar.remove();aviso.textContent='App instalado!'});

/* ---------- Número da ordem nas capas (Filmes e Séries) ---------- */
['lista','listaS'].forEach(function(id){var m=document.getElementById(id);if(m)Array.prototype.forEach.call(m.children,function(a,i){a.dataset.n=i+1})});

/* ---------- Abrir "Onde assistir"/"Minha crítica" sem esticar o cartão do lado ---------- */
function ajusta(){
 Array.prototype.forEach.call(document.querySelectorAll('main'),function(m){
  var c=Array.prototype.slice.call(m.children);
  c.forEach(function(a){a.classList.remove('solto')});
  var linhas=c.filter(function(a){return a.querySelector('.ondebox:not([hidden]),.critbox:not([hidden]),.epbox:not([hidden])')}).map(function(a){return a.offsetTop});
  c.forEach(function(a){if(linhas.indexOf(a.offsetTop)>-1)a.classList.add('solto')});
 });
}
var obs=new MutationObserver(ajusta);
Array.prototype.forEach.call(document.querySelectorAll('main'),function(m){obs.observe(m,{subtree:true,attributes:true,attributeFilter:['hidden']})});
window.addEventListener('resize',ajusta);

/* ---------- Tutorial de instalação ---------- */
function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e}
function botao(txt,cls,fn){var d=el('div',cls,txt);d.setAttribute('role','button');d.tabIndex=0;d.onclick=fn;d.onkeydown=function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();fn()}};return d}
var tut=el('dialog');tut.id='tutorial';document.body.appendChild(tut);
function passo(n,texto,desenho){
 var p=el('div','passo'),t=el('p');t.appendChild(el('b','',n));t.appendChild(document.createTextNode(texto));
 p.appendChild(t);var d=el('div','tela');d.setAttribute('aria-hidden','true');d.innerHTML=desenho;p.appendChild(d);return p;
}
var ICO='<img src="logo-192.png" alt="">';
function tutorial(){
 var iphone=/iphone|ipad|ipod/i.test(navigator.userAgent);
 tut.textContent='';
 var t=el('p','ptitulo','Como instalar o app');t.tabIndex=-1;tut.appendChild(t);
 if(pedido)tut.appendChild(botao('📲 Instalar agora','cbtn ok agora',function(){pedido.prompt();pedido=null;tut.close()}));
 if(pedido)tut.appendChild(el('p','pdica','Se o botão não funcionar, siga os passos:'));
 if(iphone){
  tut.appendChild(passo(1,'No Safari, toque em Compartilhar.','<div class="barra"><i>‹</i><i>›</i><i class="alvo">⬆️</i><i>📖</i><i>⧉</i></div>'));
  tut.appendChild(passo(2,'Toque em "Adicionar à Tela de Início".','<div class="linha"></div><div class="linha alvo">➕ Adicionar à Tela de Início</div><div class="linha"></div>'));
  tut.appendChild(passo(3,'Toque em "Adicionar". Pronto!','<div class="linha app">'+ICO+'<span>Cronomarvel</span><em class="alvo">Adicionar</em></div>'));
 }else{
  tut.appendChild(passo(1,'No Chrome, toque nos três pontinhos ⋮ (embaixo ou em cima da tela).','<div class="barra"><i>⌂</i><i>＋</i><i>▢</i><i class="alvo">⋮</i></div>'));
  tut.appendChild(passo(2,'Toque em "Instalar e criar atalho" ou "Adicionar à tela inicial".','<div class="linha"></div><div class="linha alvo">📥 Instalar e criar atalho</div><div class="linha"></div>'));
  tut.appendChild(passo(3,'Escolha "Instalar" (não "Criar atalho"). Pronto!','<div class="linha app alvo">'+ICO+'<span>Instalar</span></div><div class="linha app nao">'+ICO+'<span>Criar atalho</span><em>✕</em></div>'));
  tut.appendChild(el('p','pdica','Se aparecer "Esse app já está instalado", é só tocar para abrir.'));
 }
 tut.appendChild(botao('Fechar','cbtn pfechar',function(){tut.close()}));
 tut.showModal();tut.scrollTop=0;t.focus();
}
})();
