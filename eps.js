(function(){
'use strict';
var API='https://api.themoviedb.org/3/',K=function(){return MINHA_CHAVE||localStorage.getItem('tmdb-chave')};
function le(k){try{return JSON.parse(localStorage.getItem(k))||{}}catch(e){return {}}}
function poe(k,v){localStorage.setItem(k,JSON.stringify(v))}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x;return e}
function api(p){return fetch(API+p+(p.indexOf('?')<0?'?':'&')+'language=pt-BR&api_key='+K()).then(function(r){if(!r.ok)throw r.status;return r.json()})}
var mem={};
/* temporadas com episódios; null quando é especial (filme) */
function serie(i){
 if(mem[i])return mem[i];
 var n=SER[i][0].match(/(\d)ª temporada/);
 var p=descobre(K(),SER[i][1],SER[i][2],true).then(function(r){
  if(!r)throw 0;
  if(r[0]!=='tv')return api('movie/'+r[1]).then(function(f){return {min:f.runtime||0}});
  return api('tv/'+r[1]).then(function(t){
   var nums=n?[+n[1]]:t.seasons.map(function(s){return s.season_number}).filter(function(x){return x>0});
   return Promise.all(nums.map(function(x){return api('tv/'+r[1]+'/season/'+x)})).then(function(s){return {temps:s}});
  });
 });
 mem[i]=p;p.catch(function(){delete mem[i]});return p;
}
var lista=document.getElementById('listaS');
Array.prototype.forEach.call(lista.children,function(art,i){
 var op=art.querySelector('.op');if(!op||!op.querySelector('button'))return;
 var b=el('div','chip eps-b','📺 Episódios'),cx=el('div','epbox');cx.hidden=true;
 b.setAttribute('role','button');b.tabIndex=0;op.before(b,cx);
 b.onkeydown=function(e){if(e.key==='Enter')b.click()};
 b.onclick=function(){
  cx.hidden=!cx.hidden;if(cx.hidden)return;
  cx.textContent='Buscando...';
  serie(i).then(function(d){
   cx.textContent='';
   if(!d.temps){cx.textContent='É um especial, sem episódios. Use o botão "Assisti".';return}
   var nome=SER[i][0],conta=el('b','epconta'),total=0,caixas=[];
   cx.appendChild(conta);
   function atualiza(){var v=caixas.filter(function(c){return c.checked}).length;conta.textContent=v+' de '+total+' vistos'}
   d.temps.forEach(function(t){
    if(d.temps.length>1)cx.appendChild(el('p','eptemp','Temporada '+t.season_number));
    t.episodes.forEach(function(ep){
     var l=el('div','ep'),c=el('input'),id=t.season_number+'-'+ep.episode_number,r=el('span','',ep.episode_number+'. '+ep.name);
     c.type='checkbox';c.checked=!!(le('mcu-eps')[nome]||{})[id];c.setAttribute('aria-label',r.textContent);
     c.onchange=function(){var a=le('mcu-eps');a[nome]=a[nome]||{};if(c.checked)a[nome][id]=1;else delete a[nome][id];poe('mcu-eps',a);atualiza()};
     l.onclick=function(e){if(e.target!==c)c.click()};
     l.append(c,r);cx.appendChild(l);caixas.push(c);total++;
    });
   });
   atualiza();
  }).catch(function(){cx.textContent='Não consegui buscar agora. Toque de novo mais tarde.'});
 };
});

/* horas de maratona */
function horas(){
 var d=document.getElementById('painel');d.textContent='';
 var res=el('p','horas','Somando...');d.append(el('p','ptitulo','Horas de maratona'),el('p','pdica','Filmes e séries do MCU. A primeira vez demora um pouco.'),res);
 var f=el('div','cbtn pfechar','Fechar');f.setAttribute('role','button');f.tabIndex=0;f.onclick=function(){d.close()};d.appendChild(f);d.showModal();
 var cache=le('mcu-min'),itens=[];
 ['lista','listaS'].forEach(function(id){Array.prototype.forEach.call(document.getElementById(id).children,function(a,idx){
  if(a.querySelector('.op button'))itens.push({a:a,f:id==='lista',i:id==='lista'?ORDEM[idx]:idx});
 })});
 function min(x){
  var c=(x.f?'f':'s')+x.i;if(cache[c])return Promise.resolve(cache[c]);
  var p=x.f?descobre(K(),EN[x.i],ANO[x.i],false).then(function(r){return r?api(r[0]+'/'+r[1]).then(function(m){return m.runtime||0}):0})
   :serie(x.i).then(function(s){return s.temps?s.temps.reduce(function(t,a){return t+a.episodes.reduce(function(u,e){return u+(e.runtime||0)},0)},0):s.min});
  return p.then(function(m){if(m)cache[c]=m;return m});
 }
 var visto=0,falta=0,sem=0,n=0;
 (function segue(){
  if(n>=itens.length){
   poe('mcu-min',cache);
   var h=function(m){return Math.floor(m/60)+'h '+(m%60)+'min'};
   res.textContent='✅ Você já viu: '+h(visto)+'\n⏳ Falta ver: '+h(falta)+(sem?'\n('+sem+' sem duração informada)':'');return;
  }
  var x=itens[n++];res.textContent='Somando... '+n+' de '+itens.length;
  min(x).catch(function(){return 0}).then(function(m){if(!m)sem++;else if(x.a.dataset.s==='sim')visto+=m;else falta+=m;segue()});
 })();
}
var menu=document.getElementById('menuExtra');
if(menu){var h=el('div','mitem','⏱️ Horas de maratona');h.setAttribute('role','button');h.tabIndex=0;h.onclick=horas;h.onkeydown=function(e){if(e.key==='Enter')h.click()};menu.prepend(h)}
})();
