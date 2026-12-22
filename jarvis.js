(function(){
var FRASE='Olá, eu sou o Jarvis. O que deseja assistir hoje, fã da Marvel? Estou à disposição para filmes em ordem cronológica e as séries. As séries não estão em ordem cronológica, mas tenho à sua disposição! E aí, qual vai ser a sua escolha hoje, meu fã?';
var NOME_CENTRO='NEVEX';
var velho=document.getElementById('intro');if(velho)velho.remove();
var el=document.createElement('div');el.id='jv-intro';
el.innerHTML='<canvas id="jv-hud"></canvas><p id="jv-txt" aria-live="polite"></p><button id="jv-start" hidden>Toque para ativar o Jarvis</button><div id="jv-esc" hidden><button data-a="filmes">Filmes</button><button data-a="series">Séries</button></div><button id="jv-pular">Pular</button><p id="jv-ver">versão 8</p><p id="jv-erro"></p><audio id="jv-voz" preload="auto"><source src="jarvis.mp3"><source src="jarvis.m4a"><source src="jarvis.ogg"><source src="jarvis.wav"></audio>';
document.body.appendChild(el);
var $=function(i){return document.getElementById(i)};
var cv=$('jv-hud'),g=cv.getContext('2d'),txt=$('jv-txt'),start=$('jv-start'),esc=$('jv-esc'),pular=$('jv-pular'),erro=$('jv-erro'),voz=$('jv-voz');
var dpr=Math.min(window.devicePixelRatio||1,2),S=300,NB=64;
function tamanho(){S=Math.max(180,Math.min(innerWidth*.9,innerHeight*.42,380));cv.style.width=cv.style.height=S+'px';cv.width=cv.height=Math.round(S*dpr)}
tamanho();addEventListener('resize',tamanho);
window.addEventListener('error',function(e){erro.textContent='Erro: '+e.message+' (linha '+e.lineno+')'});
var fala=false,feito=false,modo='',nivel=0,bandas=[],zeros=0,pico=30,picoB=60,ctxA=null,analyser=null,dados=null,raf=0,idx=0,t0=performance.now(),tFala=0;
for(var i=0;i<NB;i++)bandas.push(0);
window.__jv={};
/* ---- áudio ---- */
function liga(){if(ctxA)return;try{var AC=window.AudioContext||window.webkitAudioContext;ctxA=new AC();var s=ctxA.createMediaElementSource(voz);analyser=ctxA.createAnalyser();analyser.fftSize=256;analyser.smoothingTimeConstant=.55;s.connect(analyser);analyser.connect(ctxA.destination);dados=new Uint8Array(analyser.frequencyBinCount)}catch(e){analyser=null}}
function iniciar(){
 if(fala||feito)return;start.hidden=true;liga();
 var p;try{if(ctxA&&ctxA.resume)ctxA.resume();p=voz.play()}catch(e){p=Promise.reject(e)}
 if(!p||!p.then){modo='audio';fala=true;return}
 p.then(function(){modo='audio';fala=true;tFala=performance.now()}).catch(function(e){
  if(e&&e.name==='NotAllowedError'){start.hidden=false;return}
  reserva();
 });
}
function reserva(){
 if(fala||feito)return;modo='texto';fala=true;tFala=performance.now();
 try{if('speechSynthesis' in window){var u=new SpeechSynthesisUtterance(FRASE);u.lang='pt-BR';speechSynthesis.speak(u)}}catch(e){}
}
function parar(){try{voz.pause()}catch(e){}try{speechSynthesis.cancel()}catch(e){}}
function terminar(){if(feito)return;feito=true;fala=false;txt.textContent=FRASE;txt.className='fim';esc.hidden=false;pular.hidden=true;start.hidden=true}
voz.addEventListener('ended',terminar);
var ultima=voz.querySelector('source:last-child');if(ultima)ultima.addEventListener('error',function(){reserva()});
setTimeout(function(){iniciar()},300);
setTimeout(function(){if(!fala&&!feito&&start.hidden)reserva()},4000);
setTimeout(terminar,90000);
/* ---- eventos ---- */
el.addEventListener('click',function(e){
 var b=e.target.closest?e.target.closest('button'):null;if(!b)return;
 if(b.id==='jv-start'){iniciar();return}
 if(b.id==='jv-pular'){parar();terminar();return}
 var a=b.getAttribute('data-a');if(!a)return;
 parar();try{if(typeof aba==='function')aba(a)}catch(x){erro.textContent='Erro: '+x.message}
 el.classList.add('sai');setTimeout(function(){cancelAnimationFrame(raf);el.remove()},500);
});
/* ---- nível da voz ---- */
function sonda(t){
 var alvo=0,b,real=false;
 if(fala){
  if(modo==='audio'&&analyser&&!voz.paused){analyser.getByteFrequencyData(dados);var s=0;for(b=1;b<48;b++)s+=dados[b];if(s>0){real=true;zeros=0;var m=s/47;pico=Math.max(m,pico*.997,25);alvo=Math.pow(Math.min(1,m/pico),1.6)}else zeros++}
  if(real){var mx=0;for(b=1;b<48;b++)if(dados[b]>mx)mx=dados[b];picoB=Math.max(mx,picoB*.997,50);for(b=0;b<NB;b++){var k=1+Math.floor(b*.7);bandas[b]+=(Math.pow(Math.min(1,dados[k]/picoB),1.5)-bandas[b])*.45}}
  else if(modo==='texto'||zeros>20||modo==='audio'&&!analyser){
   var env=Math.max(0,Math.sin(t*7.3)*Math.sin(t*2.3+1)+.3);alvo=env*.8;
   for(b=0;b<NB;b++){var v=env*(.4+.6*Math.abs(Math.sin(t*5+b*.7)));bandas[b]+=(v-bandas[b])*.3}
  }
 }else{for(b=0;b<NB;b++)bandas[b]=bandas[b]*.9+.02*(.5+.5*Math.sin(t*1.5+b*.4))*.2}
 nivel+=(alvo-nivel)*.25;
}
function digita(){
 if(feito||!fala)return;var n=idx;
 if(modo==='audio'&&voz.duration>0&&isFinite(voz.duration))n=Math.ceil(FRASE.length*voz.currentTime/voz.duration);
 else if(modo==='texto')n=Math.floor((performance.now()-tFala)/70);
 if(n>idx){idx=Math.min(n,FRASE.length);txt.textContent=FRASE.slice(0,idx)}
 if(modo==='texto'&&idx>=FRASE.length)terminar();
}
/* ---- desenho ---- */
var MINT='61,255,176',VIO='155,140,255';
function quadro(agora){
 raf=requestAnimationFrame(quadro);
 var t=(agora-t0)/1000;sonda(t);digita();
 window.__jv.nivel=nivel;window.__jv.modo=modo;window.__jv.idx=idx;
 var W=cv.width,c=W/2,R=c*.96,L=dpr;
 g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,W);g.translate(c,c);
 var gl=g.createRadialGradient(0,0,R*.1,0,0,R);gl.addColorStop(0,'rgba('+MINT+','+(.1+nivel*.4)+')');gl.addColorStop(1,'rgba('+MINT+',0)');
 g.fillStyle=gl;g.beginPath();g.arc(0,0,R,0,6.2832);g.fill();
 g.lineCap='round';
 // anel externo tracejado (horário)
 g.save();g.rotate(t*.25);g.strokeStyle='rgba('+VIO+',.85)';g.lineWidth=2*L;g.setLineDash([R*.07,R*.035]);g.beginPath();g.arc(0,0,R*.98,0,6.2832);g.stroke();g.restore();
 // régua de marcas (anti-horário)
 g.save();g.rotate(-t*.35);g.strokeStyle='rgba('+MINT+',.75)';g.lineWidth=1.5*L;
 for(var i=0;i<120;i++){var a=i*6.2832/120,l=i%10===0?R*.075:R*.035;g.beginPath();g.moveTo(Math.cos(a)*R*.92,Math.sin(a)*R*.92);g.lineTo(Math.cos(a)*(R*.92-l),Math.sin(a)*(R*.92-l));g.stroke()}
 g.restore();
 // arcos grossos violeta (giram e engordam com a voz)
 g.save();g.rotate(t*(.7+nivel*2.5));g.strokeStyle='rgba('+VIO+',.9)';g.lineWidth=(6+nivel*10)*L;g.setLineDash([]);
 for(i=0;i<3;i++){g.beginPath();g.arc(0,0,R*.8,i*2.0944,i*2.0944+1.2);g.stroke()}g.restore();
 // anel mint fino interno (anti-horário)
 g.save();g.rotate(-t*.9);g.strokeStyle='rgba('+MINT+',.9)';g.lineWidth=2*L;g.setLineDash([R*.2,R*.06,R*.03,R*.06]);g.beginPath();g.arc(0,0,R*.66,0,6.2832);g.stroke();g.restore();
 // ponteirinhos: barras que acompanham a voz
 g.save();g.rotate(t*.15);g.lineWidth=3*L;
 for(i=0;i<NB;i++){var an=i*6.2832/NB,h=R*(.03+bandas[i]*.2);g.strokeStyle='rgba('+(i%2?MINT:VIO)+','+(.55+bandas[i]*.45)+')';g.beginPath();g.moveTo(Math.cos(an)*R*.5,Math.sin(an)*R*.5);g.lineTo(Math.cos(an)*(R*.5+h),Math.sin(an)*(R*.5+h));g.stroke()}
 g.restore();
 // ponteiro de relógio (mais rápido quando a voz é forte)
 g.save();g.rotate(t*(1.2+nivel*5));g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=2.5*L;g.shadowColor='rgb('+MINT+')';g.shadowBlur=12*L;g.beginPath();g.moveTo(0,0);g.lineTo(R*.46,0);g.stroke();g.restore();
 // centro com o nome
 g.beginPath();g.arc(0,0,R*.36+nivel*R*.03,0,6.2832);g.fillStyle='rgba(2,10,14,.92)';g.fill();g.strokeStyle='rgba('+MINT+','+(.5+nivel*.5)+')';g.lineWidth=2*L;g.stroke();
 g.fillStyle='#e9fff6';g.textAlign='center';g.textBaseline='middle';g.shadowColor='rgb('+MINT+')';g.shadowBlur=(6+nivel*18)*L;
 g.font='700 '+Math.round(R*.12)+'px system-ui,sans-serif';if('letterSpacing' in g)g.letterSpacing=Math.round(R*.02)+'px';
 g.fillText(NOME_CENTRO,0,0);
}
raf=requestAnimationFrame(quadro);
})();
