(function(){
'use strict';
var $=function(i){return document.getElementById(i)};
function el(t,cls,txt){var e=document.createElement(t);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
function botao(txt,cls,fn){var b=el('span','cbtn '+(cls||''),txt);b.setAttribute('role','button');b.tabIndex=0;b.onclick=fn;b.onkeydown=function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();fn()}};return b}
function leJson(k,p){try{return JSON.parse(localStorage.getItem(k))||p}catch(e){return p}}
function grava(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}}

/* ---------- conquistas ---------- */
function dados(amigos){
 var rel=F.map(function(_,i){return i}).filter(function(i){return i!==39});
 var viu=function(mapa){return function(i){return mapa[i]==='sim'}};
 var nF=rel.filter(viu(st)).length,nS=SER.map(function(_,i){return i}).filter(viu(stS)).length,nX=FORA.map(function(_,i){return i}).filter(viu(stX)).length;
 var xmen=[],i;for(i=0;i<FORA.length;i++)if(FORA[i][4]==='X-Men (Fox)')xmen.push(i);
 var infinito=[];for(i=0;i<=23;i++)if(i!==15)infinito.push(i);
 return{nF:nF,nS:nS,nX:nX,tot:nF+nS+nX,totF:rel.length,totS:SER.length,
  infinito:infinito.every(viu(st)),aranha:[17,23,26,37].every(viu(st)),mutante:xmen.every(viu(stX)),
  criticas:Object.keys(typeof crit!=='undefined'?crit:{}).length,
  amigos:amigos!=null?amigos:leJson('mcu-namigos',0)};
}
var LISTA=[
 ['primeira','🎬','Primeira cena','Marque 1 título como assistido',function(d){return d.tot>=1}],
 ['pipoca','🍿','Pipoca na mão','Assista 10 títulos',function(d){return d.tot>=10}],
 ['meio','⭐','Meio caminho','Metade dos filmes do MCU',function(d){return d.nF>=Math.ceil(d.totF/2)}],
 ['mcu','👑','Mestre do MCU','Todos os filmes do MCU já lançados',function(d){return d.nF>=d.totF}],
 ['series','📺','Maratonista','Assista 10 séries do MCU',function(d){return d.nS>=10}],
 ['infinito','💎','Saga do Infinito','Todos os filmes das fases 1 a 3',function(d){return d.infinito}],
 ['aranha','🕷️','Teia completa','Os 4 Homem-Aranha do MCU',function(d){return d.aranha}],
 ['mutante','🧬','Escola de mutantes','Todos os filmes X-Men',function(d){return d.mutante}],
 ['multiverso','🌌','Multiverso','10 títulos fora do MCU',function(d){return d.nX>=10}],
 ['critico','✍️','Crítico','Escreva 5 críticas',function(d){return d.criticas>=5}],
 ['turma','🤝','Turma reunida','Tenha 3 amigos',function(d){return d.amigos>=3}]];
function ganhas(amigos){var d=dados(amigos);return LISTA.filter(function(c){return c[4](d)}).map(function(c){return c[0]})}
function destaque(amigos){var g=ganhas(amigos);return leJson('mcu-destaque',[]).filter(function(id){return g.indexOf(id)>=0}).slice(0,3)}
function info(id){return LISTA.filter(function(c){return c[0]===id})[0]||null}
window.Conquistas={lista:LISTA,ganhas:ganhas,destaque:destaque,info:info,dados:dados};

/* ---------- tela "Meu perfil" ---------- */
var d=$('entrada');
var titulo=el('p','ptitulo','Meu perfil');titulo.tabIndex=-1;titulo.setAttribute('autofocus','');
var capaBox=el('div','pcapa'),avatar=el('div','pav');capaBox.append(avatar);
var editor=el('div','peditor');editor.hidden=true;
var escolher=d.querySelector('label.escolher');
editor.append(escolher,$('foto'),$('ajuste'));
var capaInput=el('input');capaInput.type='file';capaInput.accept='image/*';capaInput.id='capaInput';capaInput.className='poculto';capaInput.setAttribute('aria-label','Imagem de fundo do perfil');
var capa='',capaMudou=false;
var semCapa=botao('Remover fundo','',function(){capa='';capaMudou=true;pintaCapa()});
var botoes=el('div','pbotoes');
botoes.append(botao('Editar foto','ok',function(){editor.hidden=!editor.hidden;avatar.hidden=!editor.hidden&&!$('ajuste').hidden}),botao('Trocar fundo','',function(){capaInput.click()}),semCapa);
var rotNome=el('p','prot','Seu nome');
var extra=el('div','pextra');
var fechar=botao('Fechar','pfechar',function(){d.close()});
var nomeInput=$('nome'),codigo=$('meuCodigo'),salvar=$('entrar');
d.textContent='';
d.append(titulo,capaBox,botoes,capaInput,editor,rotNome,nomeInput);
if(codigo)d.append(codigo);
d.append(extra,salvar,fechar);

function pintaCapa(){capaBox.style.backgroundImage=capa?'url("'+capa+'")':'';semCapa.hidden=!capa}
function pintaAvatar(){
 avatar.textContent='';
 if(typeof eu!=='undefined'&&eu.foto){var i=new Image();i.src=eu.foto;i.alt='Sua foto de perfil';avatar.append(i)}else avatar.textContent=((typeof eu!=='undefined'&&eu.nome)||'?').charAt(0).toUpperCase();
}
$('foto').addEventListener('change',function(){avatar.hidden=true});
capaInput.addEventListener('change',function(){
 var f=capaInput.files[0];if(!f)return;
 var o=new Image();o.onload=function(){
  var c=document.createElement('canvas');c.width=640;c.height=240;
  var k=Math.max(640/o.width,240/o.height),w=o.width*k,h=o.height*k;
  c.getContext('2d').drawImage(o,(640-w)/2,(240-h)/2,w,h);
  capa=c.toDataURL('image/jpeg',.72);capaMudou=true;pintaCapa();URL.revokeObjectURL(o.src);
 };o.src=URL.createObjectURL(f);capaInput.value='';
});
function pintaExtra(){
 extra.textContent='';
 var x=dados(),n=nivelFa(x.nF+x.nS,x.totF+x.totS),g=ganhas(),sel=destaque();
 extra.append(el('p','pnivel',n.emoji+' '+n.nome+' · '+n.pct+'% do MCU'));
 var nums=el('div','pnums');
 [[x.nF,'Filmes'],[x.nS,'Séries'],[x.nX,'Fora do MCU'],[x.amigos,'Amigos']].forEach(function(v){var q=el('div');q.append(el('b','',v[0]),el('span','',v[1]));nums.append(q)});
 extra.append(nums,el('p','prot','Conquistas '+g.length+'/'+LISTA.length),el('p','pdica','Toque em até 3 conquistas ganhas para mostrar no seu perfil.'));
 var grade=el('div','pconq');
 LISTA.forEach(function(c){
  var tem=g.indexOf(c[0])>=0,on=sel.indexOf(c[0])>=0;
  var q=el('div','conq'+(tem?' tem':'')+(on?' on':''));q.append(el('b','',tem?c[1]:'🔒'),el('span','',c[2]),el('small','',c[3]));
  if(tem){q.setAttribute('role','button');q.tabIndex=0;q.setAttribute('aria-pressed',on);
   var troca=function(){var s=destaque(),p=s.indexOf(c[0]);if(p>=0)s.splice(p,1);else{if(s.length>=3)s.shift();s.push(c[0])}grava('mcu-destaque',s);pintaExtra();if(window.onStatusMudou)window.onStatusMudou()};
   q.onclick=troca;q.onkeydown=function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();troca()}};
  }
  grade.append(q);
 });
 extra.append(grade);
}
function prepara(){
 editor.hidden=true;avatar.hidden=false;capa=leJson('mcu-capa','');capaMudou=false;
 fechar.hidden=!(typeof eu!=='undefined'&&eu.nome);
 pintaCapa();pintaAvatar();pintaExtra();
 titulo.focus();d.scrollTop=0;
}
$('perfil').addEventListener('click',prepara);
salvar.addEventListener('click',function(){
 if(!nomeInput.value.trim())return;
 if(capaMudou){if(!grava('mcu-capa',capa)){alert('Não deu para salvar o fundo neste aparelho.');return}capaMudou=false;if(window.salvaCapa)window.salvaCapa(capa)}
});
if(d.open)prepara();
})();
