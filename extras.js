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
var instalar=item('📲 Instalar app',function(){
 if(pedido){pedido.prompt();pedido=null;return}
 aviso.textContent=/iphone|ipad|ipod/i.test(navigator.userAgent)
  ?'No iPhone: abra no Safari, toque em Compartilhar e em "Adicionar à Tela de Início".'
  :'No Chrome: toque nos três pontinhos ⋮ e em "Instalar app" ou "Adicionar à tela inicial".';
});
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
})();
