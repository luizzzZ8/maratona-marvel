(function(){
'use strict';
var $=function(s){return document.querySelector(s)},todos=function(s){return Array.prototype.slice.call(document.querySelectorAll(s))};
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x;return e}
function bt(x,c,f){var b=el('div',c,x);b.setAttribute('role','button');b.tabIndex=0;b.onclick=f;b.onkeydown=function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();f()}};return b}
function copia(t,ok,falha){if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(ok,falha);else falha()}
function lista(){return todos('main').filter(function(m){return !m.hidden})[0]}
var dlg=el('dialog');dlg.id='painel';document.body.appendChild(dlg);
function abre(titulo,dica){dlg.textContent='';dlg.appendChild(el('p','ptitulo',titulo));dlg.appendChild(el('p','pdica',dica))}
function fecha(){dlg.appendChild(bt('Fechar','cbtn pfechar',function(){dlg.close()}));dlg.showModal()}

/* contagem para Guerras Secretas */
if(typeof DATAS!=='undefined'){
 var p=String(DATAS[39]).split('/'),dias=Math.ceil((new Date(p[2],p[1]-1,p[0])-new Date())/864e5);
 if(dias>0)$('header h1').after(el('p','conta','⏳ Faltam '+dias+(dias>1?' dias':' dia')+' para Guerras Secretas'));
}

/* barra: só o que falta + sortear */
var barra=el('div','ferr'),aviso=el('p','pdica');
var filtro=bt('👁 Só o que falta','chip',function(){liga(!document.body.classList.contains('sofalta'))});
function liga(v){document.body.classList.toggle('sofalta',v);filtro.classList.toggle('on',v);filtro.setAttribute('aria-pressed',v);localStorage.setItem('mcu-sofalta',v?'1':'')}
var sorteio=bt('🎲 Sortear um título','chip',function(){
 var m=lista();if(!m)return;
 var c=Array.prototype.filter.call(m.children,function(a){return a.offsetParent&&a.dataset.s!=='sim'&&a.querySelector('.op button')});
 if(!c.length){aviso.textContent='Nada para sortear aqui. 🎉';return}
 var a=c[Math.floor(Math.random()*c.length)];aviso.textContent='Sorteado: '+a.querySelector('h2').textContent;
 a.scrollIntoView({behavior:'smooth',block:'center'});a.classList.add('pulsa');setTimeout(function(){a.classList.remove('pulsa')},2600);
});
barra.append(filtro,sorteio,aviso);$('header').appendChild(barra);
liga(!!localStorage.getItem('mcu-sofalta'));
function mostra(){barra.hidden=!lista();aviso.textContent=''}
var o=new MutationObserver(mostra);todos('main').forEach(function(m){o.observe(m,{attributes:true,attributeFilter:['hidden']})});

/* guardar o progresso */
var CHAVES=['mcu-status','mcu-series-status','mcu-fora-status','mcu-criticas','mcu-eps','mcu-quero','mcu-datas'];
function gera(){var d={};CHAVES.forEach(function(k){var v=localStorage.getItem(k);if(v)d[k]=JSON.parse(v)});return 'CM1.'+btoa(unescape(encodeURIComponent(JSON.stringify(d))))}
function restaura(txt){
 var t=txt.replace(/\s/g,'');if(t.indexOf('CM1.')!==0)throw 0;
 var d=JSON.parse(decodeURIComponent(escape(atob(t.slice(4)))));
 var novos=CHAVES.filter(function(k){return d[k]&&typeof d[k]==='object'});if(!novos.length)throw 0;
 novos.forEach(function(k){var a=JSON.parse(localStorage.getItem(k)||'null')||(Array.isArray(d[k])?[]:{});Object.keys(d[k]).forEach(function(i){if(d[k][i])a[i]=k==='mcu-eps'?Object.assign({},a[i],d[k][i]):d[k][i]});localStorage.setItem(k,JSON.stringify(a))});
}
function guardar(){
 abre('Guardar meu progresso','1. Copie o código e mande para você mesmo no WhatsApp. 2. No outro celular, cole aqui e toque em Restaurar. Vale para marcações e críticas, não para a conta de amigos.');
 var sai=el('textarea','cod');sai.readOnly=true;sai.value=gera();sai.rows=3;
 var msg=el('p','pdica'),entra=el('textarea','cod');entra.rows=3;entra.placeholder='Cole aqui o código guardado';
 dlg.append(sai,bt('📋 Copiar código','cbtn ok',function(){copia(sai.value,function(){msg.textContent='Código copiado!'},function(){sai.select();msg.textContent='Segure no código e toque em Copiar.'})}),entra,
  bt('Restaurar','cbtn',function(){try{restaura(entra.value);location.reload()}catch(e){msg.textContent='Esse código não é válido. Copie ele inteiro.'}}),msg);
 fecha();
}

/* cartão para compartilhar */
function cartao(){
 var c=document.createElement('canvas');c.width=c.height=1080;var g=c.getContext('2d');
 g.fillStyle='#06100b';g.fillRect(0,0,1080,1080);g.strokeStyle='#2fd47a';g.lineWidth=12;g.strokeRect(30,30,1020,1020);g.textAlign='center';
 function t(x,y,tam,cor){g.fillStyle=cor;var s=tam;do{g.font='900 '+s+'px sans-serif';s-=2}while(g.measureText(x).width>960);g.fillText(x,540,y)}
 var nome=(JSON.parse(localStorage.getItem('mcu-perfil')||'{}')||{}).nome||'Minha maratona';
 t('MARATONA MARVEL',180,88,'#e3222f');t(nome,320,70,'#fff');
 t($('#resumo').textContent,520,56,'#5ee6a4');t($('#nivel').textContent.replace(/^.*?:\s*/,''),660,72,'#f2c14e');t('luizzzz8.github.io/maratona-marvel',960,40,'#8fae9c');
 abre('Meu cartão','Seu nível de fã numa imagem para mandar aos amigos.');
 var img=new Image();img.src=c.toDataURL('image/png');img.alt='Cartão com seu nível de fã';img.className='cartao';
 var arq=null;c.toBlob(function(b){arq=new File([b],'meu-cartao.png',{type:'image/png'})});
 dlg.append(img,bt('🔗 Compartilhar','cbtn ok',function(){
  if(arq&&navigator.canShare&&navigator.canShare({files:[arq]})){navigator.share({files:[arq]}).catch(function(){});return}
  var a=el('a');a.href=img.src;a.download='meu-cartao.png';a.click();
 }),el('p','pdica','Se não abrir, segure na imagem para salvar.'));
 fecha();
}
var extra=$('#menuExtra');if(extra)extra.prepend(bt('💾 Guardar meu progresso','mitem',guardar),bt('🖼️ Meu cartão de fã','mitem',cartao));

/* copiar e compartilhar o código de amizade no perfil */
var cod=$('#meuCodigo');
if(cod){
 var box=el('div','pbotoes'),ret=el('p','pdica'),codigo=function(){return (cod.textContent.split(':')[1]||'').trim()};
 var falha=function(){ret.textContent='Seu código: '+codigo()};
 var copiar=function(){copia(codigo(),function(){ret.textContent='Código copiado!'},falha)};
 box.append(bt('📋 Copiar código','cbtn',copiar),bt('🔗 Enviar código','cbtn',function(){
  var x='Me adiciona na Maratona Marvel! Meu código: '+codigo()+' https://luizzzz8.github.io/maratona-marvel/'+(window.perfilLink&&perfilLink.uid()?'?perfil='+encodeURIComponent(perfilLink.uid()):'');
  if(navigator.share)navigator.share({text:x}).catch(function(){});else copia(x,function(){ret.textContent='Convite copiado!'},falha);
 }));
 cod.after(box,ret);
 var vê=function(){box.hidden=ret.hidden=cod.hidden||!codigo()};
 new MutationObserver(vê).observe(cod,{attributes:true,childList:true,characterData:true,subtree:true});vê();
}
})();
