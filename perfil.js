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
 return{nF:nF,nS:nS,nX:nX,tot:nF+nS+nX,totF:rel.length,totS:SER.length,totX:FORA.length,
  infinito:infinito.every(viu(st)),aranha:[17,23,26,37].every(viu(st)),mutante:xmen.every(viu(stX)),
  criticas:Object.keys(typeof crit!=='undefined'?crit:{}).length,
  amigos:amigos!=null?amigos:leJson('mcu-namigos',0)};
}
var RARIDADES={comum:'Comum',rara:'Rara',epica:'Épica',lendaria:'Lendária',mitica:'Mítica'};
var LISTA=[
 ['primeira','🎬','Primeira cena','Marque 1 título como assistido',function(d){return d.tot>=1},'comum'],
 ['pipoca','🍿','Pipoca na mão','Assista 10 títulos',function(d){return d.tot>=10},'comum'],
 ['turma','🤝','Turma reunida','Tenha 3 amigos',function(d){return d.amigos>=3},'comum'],
 ['aranha','🕷️','Teia completa','Os 4 Homem-Aranha do MCU',function(d){return d.aranha},'rara'],
 ['critico','✍️','Crítico','Escreva 5 críticas',function(d){return d.criticas>=5},'rara'],
 ['series','📺','Maratonista','Assista 10 séries do MCU',function(d){return d.nS>=10},'rara'],
 ['multiverso','🌌','Multiverso','10 títulos fora do MCU',function(d){return d.nX>=10},'rara'],
 ['mutante','🧬','Escola de mutantes','Todos os filmes X-Men',function(d){return d.mutante},'epica'],
 ['meio','⭐','Meio caminho','Metade dos filmes do MCU',function(d){return d.nF>=Math.ceil(d.totF/2)},'epica'],
 ['infinito','💎','Saga do Infinito','Todos os filmes das fases 1 a 3',function(d){return d.infinito},'lendaria'],
 ['mcu','👑','Mestre do MCU','Todos os filmes do MCU já lançados',function(d){return d.nF>=d.totF},'lendaria'],
 ['vigia','👁️','O Vigia','Tudo: MCU, séries e fora do MCU',function(d){return d.nF>=d.totF&&d.nS>=d.totS&&d.nX>=d.totX},'mitica']];
function ganhas(amigos){var d=dados(amigos);return LISTA.filter(function(c){return c[4](d)}).map(function(c){return c[0]})}
function destaque(amigos){var g=ganhas(amigos);return leJson('mcu-destaque',[]).filter(function(id){return g.indexOf(id)>=0}).slice(0,3)}
function info(id){return LISTA.filter(function(c){return c[0]===id})[0]||null}
window.Conquistas={lista:LISTA,ganhas:ganhas,destaque:destaque,info:info,dados:dados,raridades:RARIDADES};

/* ---------- tela "Meu perfil" ---------- */
var d=$('entrada');
var titulo=el('p','ptitulo','Meu perfil');titulo.tabIndex=-1;titulo.setAttribute('autofocus','');
var capaBox=el('div','pcapa'),avatar=el('div','pav');capaBox.append(avatar);
var editor=el('div','peditor');editor.hidden=true;
var escolher=d.querySelector('label.escolher');
editor.append(escolher,$('foto'),$('ajuste'));
var capaInput=el('input');capaInput.type='file';capaInput.accept='image/*';capaInput.id='capaInput';capaInput.className='poculto';capaInput.setAttribute('aria-label','Imagem de fundo do perfil');
var capa='',capaMudou=false,capaBase=null,capaOrig='';
var botoes=el('div','pbotoes');
botoes.append(botao('Editar foto','ok',function(){editor.hidden=!editor.hidden;avatar.hidden=!editor.hidden&&!$('ajuste').hidden;if(!editor.hidden&&!capaBase&&capa)abreCapa(leJson('mcu-capa-orig','')||capa,leJson('mcu-capa-pos',null),true)}));
/* parte do fundo, dentro do editor */
var previa=el('div','pprev'),ajusteCapa=el('div','pajuste'),controles={};
[['z','Zoom',1,3,1],['x','Lados',0,1,.5],['y','Altura',0,1,.5]].forEach(function(c){
 var l=el('span','pslide',c[1]),i=el('input');i.type='range';i.min=c[2];i.max=c[3];i.step=.01;i.value=c[4];i.id='capa-'+c[0];i.setAttribute('aria-label',c[1]+' do fundo');
 i.oninput=function(){desenhaCapa();capaMudou=true};controles[c[0]]=i;l.append(i);ajusteCapa.append(l);
});
var semCapa=botao('Remover fundo','',function(){capa='';capaBase=null;capaOrig='';capaMudou=true;pintaCapa()});
var escolheCapa=botao('Escolher fundo','ok pescolhe',function(){capaInput.click()});
var fotoTit=el('p','prot','Foto de perfil'),capaTit=el('p','prot','Foto de fundo');
editor.insertBefore(fotoTit,editor.firstChild);
editor.append(capaTit,escolheCapa,capaInput,previa,ajusteCapa,semCapa);
function desenhaCapa(){
 if(!capaBase)return;
 var c=document.createElement('canvas');c.width=640;c.height=240;
 var k=Math.max(640/capaBase.width,240/capaBase.height)*controles.z.value,w=capaBase.width*k,h=capaBase.height*k;
 c.getContext('2d').drawImage(capaBase,(640-w)*controles.x.value,(240-h)*controles.y.value,w,h);
 capa=c.toDataURL('image/jpeg',.72);pintaCapa();
}
function abreCapa(src,pos,soCarrega){
 var o=new Image();o.onload=function(){
  capaBase=o;capaOrig=src;controles.z.value=pos?pos[0]:1;controles.x.value=pos?pos[1]:.5;controles.y.value=pos?pos[2]:.5;
  if(!soCarrega){desenhaCapa();capaMudou=true}else pintaCapa();
 };o.src=src;
}
var rotNome=el('p','prot','Seu nome');
var extra=el('div','pextra');
var fechar=botao('Fechar','pfechar',function(){d.close()});
var nomeInput=$('nome'),codigo=$('meuCodigo'),salvar=$('entrar');
d.textContent='';
d.append(titulo,capaBox,botoes,editor,rotNome,nomeInput);
if(codigo)d.append(codigo);
d.append(extra,salvar,fechar);

function pintaCapa(){var u=capa?'url("'+capa+'")':'';capaBox.style.backgroundImage=u;previa.style.backgroundImage=u;previa.hidden=ajusteCapa.hidden=semCapa.hidden=!capa;if(capa&&!capaBase)ajusteCapa.hidden=true;else if(capa)ajusteCapa.hidden=false}
function pintaAvatar(){
 avatar.textContent='';
 if(typeof eu!=='undefined'&&eu.foto){var i=new Image();i.src=eu.foto;i.alt='Sua foto de perfil';avatar.append(i)}else avatar.textContent=((typeof eu!=='undefined'&&eu.nome)||'?').charAt(0).toUpperCase();
}
$('foto').addEventListener('change',function(){avatar.hidden=true});
capaInput.addEventListener('change',function(){
 var f=capaInput.files[0];if(!f)return;
 var o=new Image();o.onload=function(){
  var k=Math.min(1,900/Math.max(o.width,o.height)),c=document.createElement('canvas');c.width=Math.round(o.width*k);c.height=Math.round(o.height*k);
  c.getContext('2d').drawImage(o,0,0,c.width,c.height);URL.revokeObjectURL(o.src);abreCapa(c.toDataURL('image/jpeg',.75),null,false);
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
  var q=el('div','conq r-'+c[5]+(tem?' tem':'')+(on?' on':''));q.append(el('b','',tem?c[1]:'🔒'),el('span','',c[2]),el('em','rar',RARIDADES[c[5]]),el('small','',c[3]));
  if(tem){q.setAttribute('role','button');q.tabIndex=0;q.setAttribute('aria-pressed',on);
   var troca=function(){var s=destaque(),p=s.indexOf(c[0]);if(p>=0)s.splice(p,1);else{if(s.length>=3)s.shift();s.push(c[0])}grava('mcu-destaque',s);pintaExtra();if(window.onStatusMudou)window.onStatusMudou()};
   q.onclick=troca;q.onkeydown=function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();troca()}};
  }
  grade.append(q);
 });
 extra.append(grade);
 var leg=el('div','rleg');Object.keys(RARIDADES).forEach(function(r){var tot=LISTA.filter(function(c){return c[5]===r}),tem=tot.filter(function(c){return g.indexOf(c[0])>=0}).length;leg.append(el('span','r-'+r,RARIDADES[r]+' '+tem+'/'+tot.length))});
 extra.insertBefore(leg,grade);
}
function prepara(){
 editor.hidden=true;avatar.hidden=false;capa=leJson('mcu-capa','');capaMudou=false;capaBase=null;capaOrig='';
 fechar.hidden=!(typeof eu!=='undefined'&&eu.nome);
 pintaCapa();pintaAvatar();pintaExtra();
 titulo.focus();d.scrollTop=0;
}
$('perfil').addEventListener('click',prepara);
salvar.addEventListener('click',function(){
 if(!nomeInput.value.trim())return;
 if(capaMudou){if(!grava('mcu-capa',capa)){alert('Não deu para salvar o fundo neste aparelho.');return}capaMudou=false;grava('mcu-capa-orig',capaOrig);grava('mcu-capa-pos',[controles.z.value,controles.x.value,controles.y.value]);if(window.salvaCapa)window.salvaCapa(capa)}
});
if(d.open)prepara();
})();
