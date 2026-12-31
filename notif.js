(function(){
'use strict';
var APP='cd83c36b-a220-4883-adde-5b5ed7bd9efd',dlg=document.getElementById('painel'),menu=document.getElementById('menuExtra'),os=null,falhou=false;
if(!dlg||!menu)return;
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function bt(x,c,f){var b=el('div',c,x);b.setAttribute('role','button');b.tabIndex=0;b.onclick=f;b.onkeydown=function(e){if(e.key==='Enter')b.click()};return b}
window.OneSignalDeferred=window.OneSignalDeferred||[];
OneSignalDeferred.push(function(O){
 return O.init({appId:APP,serviceWorkerPath:'maratona-marvel/OneSignalSDKWorker.js',serviceWorkerParam:{scope:'/maratona-marvel/push/'},welcomeNotification:{title:'Cronomarvel',message:'Pronto! Você vai receber as novidades da maratona. 🍿'}}).then(function(){os=O}).catch(function(){falhou=true});
});
var s=el('script');s.src='https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js';s.defer=true;s.onerror=function(){falhou=true};document.head.appendChild(s);

function ligada(){return !!(os&&os.Notifications.permission&&os.User.PushSubscription.optedIn)}
function tela(){
 dlg.textContent='';dlg.appendChild(el('p','ptitulo','Notificações'));
 var msg=el('p','recado');dlg.appendChild(msg);
 function fim(){dlg.appendChild(bt('Fechar','cbtn pfechar',function(){dlg.close()}));if(!dlg.open)dlg.showModal()}
 if(!os){msg.textContent=falhou?'Não consegui ligar as notificações neste aparelho ou navegador. Confira a internet e abra o app de novo.':'Ainda carregando. Feche e toque de novo em alguns segundos.';return fim()}
 if(!os.Notifications.isPushSupported()){msg.textContent='Este navegador não aceita notificações. No iPhone, primeiro adicione o app à Tela de Início.';return fim()}
 if(ligada()){
  msg.textContent='✅ As notificações estão ativadas neste aparelho.';
  dlg.appendChild(bt('Desativar','cbtn',function(){Promise.resolve(os.User.PushSubscription.optOut()).then(tela)}));
 }else{
  msg.textContent='Receba estreias e avisos importantes, mesmo com o app fechado.\n\n🤝 Pode ficar tranquilo: não vamos incomodar. Só o administrador envia, poucas vezes, quando for importante. Você pode desativar quando quiser.\n\nToque em "Ativar" e depois em "Permitir".';
  dlg.appendChild(bt('🔔 Ativar','cbtn ok',function(){
   msg.textContent='Aguardando sua resposta...';
   Promise.resolve(os.User.PushSubscription.optIn()).then(function(){
    if(!os.Notifications.permission){msg.textContent='A permissão não foi liberada. No Chrome, abra as configurações do site e libere "Notificações".';return}
    tela();
   }).catch(function(){msg.textContent='Não deu certo. Tente de novo.'});
  }));
 }
 fim();
}
menu.prepend(bt('🔔 Notificações','mitem',tela));

/* convite: depois da abertura, só para quem não ativou; "Agora não" volta em 7 dias */
var calmo=0,espera=setInterval(function(){
 if(falhou){clearInterval(espera);return}
 var livre=os&&!document.getElementById('jv-intro')&&!document.getElementById('intro')&&!document.querySelector('dialog[open]')&&document.getElementById('menu').hidden;
 calmo=livre?calmo+1:0;if(calmo<3)return;
 clearInterval(espera);
 if(!os.Notifications.isPushSupported()||ligada()||(window.Notification&&Notification.permission==='denied'))return;
 if(Date.now()-(+localStorage.getItem('mcu-convite')||0)<7*864e5)return;
 localStorage.setItem('mcu-convite',Date.now());
 tela();
 dlg.querySelector('.ptitulo').textContent='🔔 Ative as notificações';
 dlg.querySelector('.recado').textContent='Receba estreias e avisos importantes, mesmo com o app fechado.\n\n🤝 Pode ficar tranquilo: não vamos incomodar. Só o administrador envia, poucas vezes, quando for importante. Você pode desativar quando quiser.';
 dlg.querySelector('.pfechar').textContent='Agora não';
},600);
})();
