(function(){
'use strict';
var $=function(s){return document.querySelector(s)},tds=function(s){return Array.prototype.slice.call(document.querySelectorAll(s))};
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function bt(x,c,f){var b=el('div',c,x);b.setAttribute('role','button');b.tabIndex=0;b.onclick=f;b.onkeydown=function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();b.click()}};return b}
function le(k){try{return JSON.parse(localStorage.getItem(k))||{}}catch(e){return {}}}
function poe(k,v){localStorage.setItem(k,JSON.stringify(v))}
var dlg=$('#painel'),menu=$('#menu');
function tela(t,dica){dlg.textContent='';dlg.appendChild(el('p','ptitulo',t));if(dica)dlg.appendChild(el('p','pdica',dica))}
function abre(){dlg.appendChild(bt('Fechar','cbtn pfechar',function(){dlg.close()}));if(!dlg.open)dlg.showModal()}
function titulo(a){return a.querySelector('h2').textContent}
var cartoes=tds('main>article');

/* quero ver + data em que assistiu */
cartoes.forEach(function(a){
 if(!a.querySelector('h2'))return;
 var t=titulo(a),e=bt('','estrela',function(ev){ev.preventDefault();ev.stopPropagation();var q=le('mcu-quero');if(q[t])delete q[t];else q[t]=1;poe('mcu-quero',q);pinta()});
 function pinta(){var on=!!le('mcu-quero')[t];e.textContent=on?'★':'☆';e.setAttribute('aria-label',(on?'Tirar de':'Pôr em')+' Quero ver');a.classList.toggle('quero',on)}
 a.appendChild(e);pinta();
 a.addEventListener('click',function(ev){if(!ev.target.closest('.op'))return;setTimeout(function(){var d=le('mcu-datas');if(a.dataset.s==='sim'){if(!d[t])d[t]=Date.now()}else delete d[t];poe('mcu-datas',d)},0)});
});

/* botões: quero ver e ordem de lançamento */
var barra=$('.ferr'),aviso=barra.querySelector('.pdica');
var fq=bt('⭐ Quero ver','chip',function(){var v=document.body.classList.toggle('soquero');fq.classList.toggle('on',v);aviso.textContent=v?'Mostrando só o que tem ★. Toque de novo para ver tudo.':''});
function data(a){var m=a.textContent.match(/(?:Lançamento|Estreia):\s*([\d\/]+)/);if(!m)return 1e9;var p=m[1].split('/').map(Number),y=p.pop(),mm=p.pop()||12;return y*10000+mm*100+(p.pop()||28)}
var lanc=false,fo=bt('📅 Ordem de lançamento','chip',function(){
 lanc=!lanc;fo.classList.toggle('on',lanc);
 ['#lista','#listaS'].forEach(function(s){var c=tds(s+'>article'),o=c.slice();if(lanc)o.sort(function(a,b){return data(a)-data(b)});o.forEach(function(a,i){a.style.order=lanc?i:'';a.dataset.n=i+1})});
 aviso.textContent=lanc?'Ordem de lançamento. Os números seguem essa ordem.':'Ordem cronológica da história.';
 dispatchEvent(new Event('resize'));
});
barra.insertBefore(fq,aviso);barra.insertBefore(fo,aviso);

/* minha maratona */
function historia(){
 tela('Minha maratona','Datas em que você marcou "Assisti" (a partir de hoje).');
 var d=le('mcu-datas'),k=Object.keys(d).sort(function(a,b){return d[b]-d[a]});
 if(!k.length)dlg.appendChild(el('p','','Nada ainda. Marque um título como "Assisti".'));
 k.forEach(function(t){dlg.appendChild(el('p','lin',new Date(d[t]).toLocaleDateString('pt-BR')+' · '+t))});abre();
}

/* quiz: a 1ª resposta é a certa */
var Q=['Como se chama o martelo do Thor?|Mjolnir|Gungnir|Rompe-Tormentas','Qual é o principal metal do escudo do Capitão América?|Vibranium|Adamantium|Titânio','Qual é a primeira IA assistente de Tony Stark nos filmes?|JARVIS|FRIDAY|EDITH','De que país é o Pantera Negra?|Wakanda|Sokovia|Latvéria','Quantas são as Joias do Infinito?|6|5|7','Qual é o planeta natal de Thanos?|Titã|Xandar|Sakaar','Como se chama o guaxinim dos Guardiões?|Rocket|Groot|Kraglin','Qual cidade é destruída em Era de Ultron?|Sokovia|Westview|Asgard','Quem criou o soro que transformou Steve Rogers?|Dr. Erskine|Howard Stark|Dr. Banner','Quem é o Soldado Invernal?|Bucky Barnes|Sam Wilson|Brock Rumlow','Qual joia fica no Olho de Agamotto?|Tempo|Mente|Espaço','Em que cidade se passa WandaVision?|Westview|Sokovia|Madripoor','Como se chama a gata da Capitã Marvel?|Goose|Lucky|Alpine','Quem é o pai de Peter Quill?|Ego|Yondu|Ronan','Como se chama a tia de Peter Parker?|May|Pepper|Maria','Qual é o sobrenome de Natasha, a Viúva Negra?|Romanoff|Belova|Maximoff'];
Q=Q.concat(["Qual é o nome verdadeiro do Homem-Formiga interpretado por Paul Rudd?|Scott Lang|Hank Pym|Luis", "Quem é a filha de Hank Pym?|Hope|Cassie|Janet", "Como se chama a filha de Tony Stark?|Morgan|Maria|Pepper", "Quem é o rei de Asgard no primeiro filme do Thor?|Odin|Loki|Bor", "Qual é o nome da irmã de Thor em Ragnarok?|Hela|Sif|Frigga", "Em que planeta Thor luta como gladiador?|Sakaar|Titã|Vormir", "Onde fica a Joia da Alma?|Vormir|Xandar|Knowhere", "Quem morre para conseguir a Joia da Alma em Ultimato?|Natasha|Clint|Nebulosa", "Como se chama o irmão adotivo de Thor?|Loki|Balder|Heimdall", "Quem guarda a ponte Bifrost?|Heimdall|Volstagg|Fandral", "Quem é o vilão do primeiro Homem de Ferro?|Obadiah Stane|Ivan Vanko|Aldrich Killian", "Qual vilão aparece em Homem de Ferro 2?|Ivan Vanko|Mandarim|Ultron", "Quem é o melhor amigo militar de Tony Stark?|James Rhodes|Happy Hogan|Sam Wilson", "Como se chama a empresa de Tony?|Stark Industries|Hammer Tech|Oscorp", "Qual organização é liderada por Nick Fury?|SHIELD|Hidra|SWORD", "Qual organização tem o lema Salve Hidra?|Hidra|IMA|Dez Anéis", "Quem é o vilão principal de Pantera Negra (2018)?|Killmonger|Ulysses Klaue|M'Baku", "Como se chama a irmã de T'Challa?|Shuri|Okoye|Nakia", "Quem comanda as Dora Milaje?|Okoye|Ramonda|Nakia", "Quem é o Mestre das Artes Místicas amigo de Stephen Strange?|Wong|Mordo|Kaecilius", "Qual era a profissão de Stephen Strange?|Neurocirurgião|Advogado|Físico", "Quem ensina magia a Stephen Strange?|A Anciã|Mordo|Dormammu", "Como se chama o vilão de Homem-Aranha: De Volta ao Lar?|Abutre|Mysterio|Electro", "Qual vilão engana Peter em Longe de Casa?|Mysterio|Abutre|Kraven", "Quem é o melhor amigo de Peter no MCU?|Ned|Flash|Harry", "Qual é o sobrenome de Wanda?|Maximoff|Romanoff|Lewis", "Como se chama o irmão de Wanda?|Pietro|Billy|Tommy", "Quem é o pai adotivo de Gamora e Nebulosa?|Thanos|Ronan|Ego", "Qual Guardião tem antenas e sente emoções?|Mantis|Gamora|Nebulosa", "Quem diz não entender metáforas?|Drax|Rocket|Yondu", "Como se chama a nave de Peter Quill no primeiro filme?|Milano|Benatar|Falcão", "Que apelido Peter Quill usa?|Senhor das Estrelas|Homem das Estrelas|Capitão Cosmos", "Quem é Carol Danvers?|Capitã Marvel|Vespa|Valquíria", "De que raça é Talos?|Skrull|Kree|Chitauri", "Qual exército invade Nova York em Os Vingadores?|Chitauri|Skrulls|Outriders", "Quem é o agente que Loki mata em Os Vingadores?|Phil Coulson|Maria Hill|Jasper Sitwell", "Quem assume o escudo do Capitão América após Ultimato?|Sam Wilson|Bucky Barnes|John Walker", "Como se chama o grande amor de Steve Rogers?|Peggy Carter|Sharon Carter|Jane Foster", "Quem é a astrofísica namorada do Thor?|Jane Foster|Darcy Lewis|Betty Ross", "Qual é o nome do Hulk sem ser verde?|Bruce Banner|Robert Ross|Samuel Sterns", "Quem é o Gavião Arqueiro?|Clint Barton|Scott Lang|Kate Lang", "Quem treina com Clint na série Gavião Arqueiro?|Kate Bishop|Yelena|Maya Lopez", "Quem é a irmã de criação de Natasha?|Yelena Belova|Melina|Sonya", "Qual é o nome do herói dos Dez Anéis?|Shang-Chi|Wenwu|Katy", "Qual série mostra Kamala Khan?|Ms. Marvel|Echo|She-Hulk", "Qual agência vigia as linhas do tempo em Loki?|TVA|SHIELD|SWORD", "Quem é a variante feminina de Loki na série?|Sylvie|Ravonna|Verity", "Qual é a cor do Visão recriado pela SWORD?|Branco|Preto|Dourado", "Quem é o vilão de Doutor Estranho (2016) da Dimensão Negra?|Dormammu|Shuma-Gorath|Mephisto", "Em que filme os heróis voltam no tempo para recuperar as Joias?|Ultimato|Guerra Infinita|Era de Ultron"]);
function mistura(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),x=a[i];a[i]=a[j];a[j]=x}return a}
function quiz(){
 var fila=mistura(Q).slice(0,10),n=0,pts=0;
 (function vez(){
  if(n===fila.length){var r=Math.max(pts,+localStorage.getItem('mcu-quiz')||0);localStorage.setItem('mcu-quiz',r);tela('Fim do quiz!','Você acertou '+pts+' de 10. Seu recorde: '+r+'.');dlg.appendChild(bt('Jogar de novo','cbtn ok',quiz));if(window.quizFim){quizFim(r);dlg.appendChild(bt('🏆 Ver ranking','cbtn',quizRanking))}abre();return}
  var p=fila[n].split('|'),certa=p[1],feito=false;tela('Quiz Marvel','Pergunta '+(n+1)+' de 10 · acertos: '+pts);dlg.appendChild(el('p','perg',p[0]));
  var ops=mistura(p.slice(1)).map(function(o){var b=bt(o,'cbtn opq',function(){
   if(feito)return;feito=true;if(o===certa){pts++;b.classList.add('certa')}else{b.classList.add('errada');ops.forEach(function(x){if(x.textContent===certa)x.classList.add('certa')})}
   b.after();var s=bt('Próxima ›','cbtn ok',function(){n++;vez()});dlg.insertBefore(s,dlg.querySelector('.pfechar'));s.scrollIntoView({block:'nearest'})});return b});
  ops.forEach(function(b){dlg.appendChild(b)});if(!n&&window.quizRanking)dlg.appendChild(bt('🏆 Ver ranking','chip',quizRanking));abre();
 })();
}

/* comparar com um amigo, por link */
function bits(s){return tds(s+'>article').map(function(a){return a.dataset.s==='sim'?1:0}).join('')}
function comparar(){
 tela('Comparar com um amigo','Envie o seu link. Quem tocar vê o que cada um já assistiu (filmes e séries). Para ver aí, peça o link dele.');
 var msg=el('p','pdica');
 dlg.append(bt('🔗 Enviar meu link','cbtn ok',function(){
  var x=location.origin+location.pathname+'?vs='+bits('#lista')+'.'+bits('#listaS');
  if(navigator.share)navigator.share({text:'Compare sua maratona Marvel com a minha: '+x}).catch(function(){});
  else navigator.clipboard.writeText(x).then(function(){msg.textContent='Link copiado!'},function(){msg.textContent=x});
 }),msg);abre();
}
function resultado(v){
 var p=v.split('.'),ele=[],eu=[];
 ['#lista','#listaS'].forEach(function(s,k){tds(s+'>article').forEach(function(a,i){var o=(p[k]||'')[i]==='1',m=a.dataset.s==='sim';if(o&&!m)ele.push(titulo(a));if(m&&!o)eu.push(titulo(a))})});
 tela('Comparação');
 [['Seu amigo viu e você não',ele],['Você viu e seu amigo não',eu]].forEach(function(g){dlg.appendChild(el('p','perg',g[0]+' ('+g[1].length+')'));g[1].forEach(function(t){dlg.appendChild(el('p','lin',t))})});abre();
}
var extra=$('#menuExtra');
if(extra)extra.prepend(bt('🧠 Quiz Marvel','mitem',quiz),bt('🤝 Comparar com amigo','mitem',comparar),bt('🗓️ Minha maratona','mitem',historia));

/* botão voltar do celular fecha a janela ou o menu */
var marcado=false,ignora=false;
function sync(){setTimeout(function(){
 var aberto=!!$('dialog[open]')||!menu.hidden;
 if(aberto&&!marcado){marcado=true;history.pushState({janela:1},'')}
 else if(!aberto&&marcado){marcado=false;ignora=true;history.back()}
},0)}
var mo=new MutationObserver(sync);tds('dialog').concat(menu).forEach(function(x){mo.observe(x,{attributes:true,attributeFilter:['open','hidden']})});
addEventListener('popstate',function(){
 if(ignora){ignora=false;return}
 marcado=false;var d=tds('dialog[open]').pop();if(d)d.close();else menu.hidden=true;sync();
});

/* depois da abertura: comparação recebida ou "continuar onde parou?" */
var antes=le('mcu-onde'),vs=new URLSearchParams(location.search).get('vs'),livre=false;
var nomes={lista:'filmes',listaS:'series',listaX:'fora'},rot={lista:'Filmes',listaS:'Séries',listaX:'Fora do MCU'};
var espera=setInterval(function(){
 if($('#jv-intro')||$('#intro')||$('dialog[open]'))return;clearInterval(espera);
 if(vs&&/^[01.]{1,200}$/.test(vs)){history.replaceState(null,'',location.pathname);livre=true;resultado(vs);return}
 if(!rot[antes.id]||(antes.id==='lista'&&antes.y<900)){livre=true;return}
 tela('Continuar onde parou?','Você estava em '+rot[antes.id]+'.');
 dlg.append(bt('Sim, continuar','cbtn ok',function(){dlg.close();aba(nomes[antes.id]);setTimeout(function(){scrollTo(0,antes.y);livre=true},250)}),bt('Não, obrigado','cbtn',function(){dlg.close();livre=true}));
 if(!dlg.open)dlg.showModal();
 dlg.addEventListener('close',function(){setTimeout(function(){livre=true},600)},{once:true});
},500);
var t;addEventListener('scroll',function(){clearTimeout(t);t=setTimeout(function(){
 if(!livre||$('dialog[open]')||document.body.classList.contains('buscando'))return;
 var m=tds('main').filter(function(m){return !m.hidden})[0];if(m&&rot[m.id])poe('mcu-onde',{id:m.id,y:scrollY});
},300)});
})();
