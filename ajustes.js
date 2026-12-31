(function(){
'use strict';
var mains=Array.prototype.slice.call(document.querySelectorAll('main'));

/* ---- efeito dominó: cada coluna sobe sozinha quando um cartão abre ---- */
var pend=0;
function arruma(){
 pend=0;
 mains.forEach(function(m){
  if(m.hidden)return;
  var c=Array.prototype.filter.call(m.children,function(a){return a.offsetParent});c.sort(function(a,b){return (+a.style.order||0)-(+b.style.order||0)});
  var aberto=c.some(function(a){return a.querySelector('.ondebox:not([hidden]),.critbox:not([hidden]),.epbox:not([hidden])')});
  m.classList.toggle('domino',aberto);
  if(!aberto){Array.prototype.forEach.call(m.children,function(a){a.style.gridRow=a.style.gridColumn=''});return}
  var e=getComputedStyle(m),n=e.gridTemplateColumns.split(' ').length,vao=parseFloat(e.columnGap)||0,topo=[];
  c.forEach(function(a,i){var k=i%n,h=Math.ceil(a.offsetHeight+vao),t=topo[k]||1;a.style.gridColumn=k+1;a.style.gridRow=t+' / span '+h;topo[k]=t+h});
 });
}
function pede(){if(!pend)pend=requestAnimationFrame(arruma)}
var ro=new ResizeObserver(pede),mo=new MutationObserver(pede);
mains.forEach(function(m){Array.prototype.forEach.call(m.children,function(a){ro.observe(a)});mo.observe(m,{subtree:true,attributes:true,attributeFilter:['hidden','data-s']})});
new MutationObserver(pede).observe(document.body,{attributes:true,attributeFilter:['class']});
addEventListener('resize',pede);

/* ---- pesquisa ---- */
var campo=document.getElementById('busca'),outras=document.createElement('div');outras.className='tambem';campo.after(outras);
function limpa(t){return norm(t).replace(/[^a-z0-9]+/g,' ').trim()}
function acha(q,txt){var t=limpa(txt),j=t.replace(/ /g,'');return j.indexOf(q.replace(/ /g,''))>-1||q.split(' ').every(function(p){return t.indexOf(p)>-1})}
var antigo=filtra;
filtra=function(){
 var q=limpa(campo.value);document.body.classList.toggle('buscando',!!q);outras.textContent='';
 if(!q){antigo();pede();return}
 var abas=[['filmes',lista,'Filmes',function(i){var k=ORDEM[i];return F[k]+' '+EN[k]}],['series',listaS,'Séries',function(i){return SER[i][0]+' '+SER[i][1]}],['fora',listaX,'Fora do MCU',function(i){return FORA[i][0]+' '+FORA[i][1]+' '+FORA[i][4]}]];
 abas.forEach(function(x){x[4]=0;Array.prototype.forEach.call(x[1].children,function(a,i){a.hidden=!acha(q,x[3](i));if(!a.hidden)x[4]++})});
 var atual=abas.filter(function(x){return !x[1].hidden})[0];
 if(atual&&!atual[4]){var alvo=abas.filter(function(x){return x[4]})[0];if(alvo){aba(alvo[0]);atual=alvo}}
 abas.forEach(function(x){if(x!==atual&&x[4]){var b=document.createElement('div');b.className='chip';b.setAttribute('role','button');b.tabIndex=0;b.textContent='Também em '+x[2]+' ('+x[4]+')';b.onclick=function(){aba(x[0]);filtra()};outras.appendChild(b)}});
 semres.hidden=abas.some(function(x){return x[4]});pede();
};
campo.removeEventListener('input',antigo);campo.addEventListener('input',function(){filtra()});

/* ---- X nas janelas ---- */
Array.prototype.forEach.call(document.querySelectorAll('dialog'),function(d){
 function poe(){if(d.querySelector(':scope>.xis'))return;var w=document.createElement('div');w.className='xis';var b=document.createElement('div');b.textContent='✕';b.setAttribute('role','button');b.setAttribute('aria-label','Fechar');b.tabIndex=0;b.onclick=function(){d.close()};b.onkeydown=function(e){if(e.key==='Enter')d.close()};w.appendChild(b);d.prepend(w)}
 new MutationObserver(poe).observe(d,{childList:true});poe();
});

/* ---- link de convite: abre o perfil de quem enviou ---- */
var p=new URLSearchParams(location.search).get('perfil');
if(p&&/^[A-Za-z0-9_-]{6,128}$/.test(p)){
 var espera=setInterval(function(){
  if(document.getElementById('jv-intro')||document.getElementById('intro')||!window.perfilLink)return;
  clearInterval(espera);
  Array.prototype.forEach.call(document.querySelectorAll('dialog[open]'),function(d){d.close()});
  history.replaceState(null,'',location.pathname);perfilLink.abre(p);
 },400);
}

/* ---- fechar uma janela volta para o mesmo lugar ---- */
var menuEl=document.getElementById('menu'),botaoMenu=document.getElementById('menuBtn');
Array.prototype.forEach.call(document.querySelectorAll('dialog'),function(d){
 var y=0,peloMenu=false,rolagem=0,aberta=d.open;
 d.addEventListener('click',function(e){e.stopPropagation()});
 new MutationObserver(function(){
  if(d.open===aberta)return;aberta=d.open;
  if(aberta){y=scrollY;peloMenu=!menuEl.hidden;rolagem=menuEl.scrollTop;return}
  var volta=function(){
   if(document.querySelector('dialog[open]'))return;
   if(peloMenu){menuEl.hidden=false;botaoMenu.setAttribute('aria-expanded','true');menuEl.scrollTop=rolagem}
   scrollTo({top:y,behavior:'instant'});
  };
  volta();requestAnimationFrame(volta);
 }).observe(d,{attributes:true,attributeFilter:['open']});
});

/* ---- deslizar: para a direita abre o menu, para a esquerda fecha ---- */
var ini=null;
function rolaDeLado(e){for(;e&&e!==document.body;e=e.parentElement){if(e.scrollWidth>e.clientWidth+4&&/auto|scroll/.test(getComputedStyle(e).overflowX))return true}return false}
document.addEventListener('touchstart',function(ev){
 ini=null;var a=ev.target;
 if(ev.touches.length!==1||document.querySelector('dialog[open],#jv-intro,#intro')||a.closest('input,textarea,select')||rolaDeLado(a))return;
 ini={x:ev.touches[0].clientX,y:ev.touches[0].clientY,t:Date.now()};
},{passive:true});
document.addEventListener('touchend',function(ev){
 if(!ini)return;
 var dx=ev.changedTouches[0].clientX-ini.x,dy=ev.changedTouches[0].clientY-ini.y,rapido=Date.now()-ini.t<800;ini=null;
 if(!rapido||Math.abs(dx)<70||Math.abs(dy)>Math.abs(dx)*.6)return;
 if(dx>0&&menuEl.hidden){menuEl.hidden=false;botaoMenu.setAttribute('aria-expanded','true')}
 else if(dx<0&&!menuEl.hidden){menuEl.hidden=true;botaoMenu.setAttribute('aria-expanded','false')}
},{passive:true});
})();
