const F=`Capitão América: O Primeiro Vingador|Capitã Marvel|Homem de Ferro|Homem de Ferro 2|O Incrível Hulk|Thor|Os Vingadores|Thor: O Mundo Sombrio|Homem de Ferro 3|Capitão América: O Soldado Invernal|Guardiões da Galáxia|Guardiões da Galáxia Vol. 2|Vingadores: Era de Ultron|Homem-Formiga|Capitão América: Guerra Civil|Viúva Negra|Pantera Negra|Homem-Aranha: De Volta ao Lar|Doutor Estranho|Thor: Ragnarok|Homem-Formiga e a Vespa|Vingadores: Guerra Infinita|Vingadores: Ultimato|Homem-Aranha: Longe de Casa|Shang-Chi e a Lenda dos Dez Anéis|Eternos|Homem-Aranha: Sem Volta para Casa|Doutor Estranho no Multiverso da Loucura|Thor: Amor e Trovão|Pantera Negra: Wakanda para Sempre|Homem-Formiga e a Vespa: Quantumania|Guardiões da Galáxia Vol. 3|As Marvels|Deadpool & Wolverine|Capitão América: Admirável Mundo Novo|Thunderbolts*|Quarteto Fantástico: Primeiros Passos|Homem-Aranha: Um Novo Dia|Vingadores: Doutor Destino|Vingadores: Guerras Secretas (estreia em dez. 2027)`.split('|');
const CAPA='🎖️ ✈️ 🔧 ⚙️ 🧪 ⚡ 🤝 🌑 🔥 ❄️ 🚀 🎧 🤖 🐜 ⚔️ 🕵️‍♀️ 🐾 🏫 🔮 🏟️ 🐝 💎 ⏳ 🧳 🐉 🌌 🕸️ 👁️ 🐐 🌊 🔬 🦝 ✨ 🌮 🦅 🌩️ 4️⃣ 🕷️ 🎭 🪐'.split(' ');
const ANOS='1942–1945|1995|2010|2011|2011|2011|2012|2013|2012|2014|2014|2014|2015|2015|2016|2016|2016–2017|2016|2016–2017|2017|2018|2018|2018–2023|2024|2024|2024|2024|2024|2025|2025|2026|2026|2026|2024|2027|2027|1964|2028|não confirmado|não confirmado'.split('|');
const DATAS='22/07/2011 08/03/2019 02/05/2008 07/05/2010 13/06/2008 06/05/2011 04/05/2012 08/11/2013 03/05/2013 04/04/2014 01/08/2014 05/05/2017 01/05/2015 17/07/2015 06/05/2016 09/07/2021 16/02/2018 07/07/2017 04/11/2016 03/11/2017 06/07/2018 27/04/2018 26/04/2019 02/07/2019 03/09/2021 05/11/2021 17/12/2021 06/05/2022 08/07/2022 11/11/2022 17/02/2023 05/05/2023 10/11/2023 26/07/2024 14/02/2025 02/05/2025 25/07/2025 31/07/2026 18/12/2026 17/12/2027'.split(' ');
const OP=[['sim','Assisti'],['nao','Não vi'],['duv','Não sei']];
const ler=k=>{try{return JSON.parse(localStorage.getItem(k))||{}}catch(e){return{}}};
const gravar=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){alert('Não foi possível salvar. A imagem vale só até fechar a página.')}};
const st=ler('mcu-status'),img=ler('mcu-img');
function resumo(){
 const n=39,c=OP.map(([k])=>F.slice(0,n).filter((_,i)=>st[i]===k).length);
 const p=x=>Math.round(x/n*100)+'%';
 barra.innerHTML=OP.map(([k],j)=>`<div style="width:${c[j]/n*100}%;background:var(--${k})"></div>`).join('');
 placar(c,n);
}
const ORDEM=[...F.keys()];
ORDEM.splice(1,0,...ORDEM.splice(36,1));
ORDEM.forEach((i,pos)=>{
 const t=F[i],a=document.createElement('article'),fim=i===39;
 a.innerHTML=`<label><span class="capa" style="--h:${i*47%360}"><b>${pos+1}</b><i aria-hidden="true">${CAPA[i]}</i>Trocar imagem</span><input type="file" accept="image/*" aria-label="Pôster de ${t}"></label><h2>${t}</h2><p class="data">${i===39?'Estreia':'Lançamento'}: ${DATAS[i]}<br>A história se passa em: ${ANOS[i]}</p>${fim?'':'<div class="acoes"><span class="onde" role="button" tabindex="0">Onde assistir</span><span class="crit" role="button" tabindex="0">Minha crítica</span></div><div class="ondebox" hidden></div><div class="critbox" hidden></div>'}<a class="busca" target="_blank" rel="noopener" href="https://www.google.com/search?tbm=isch&q=${encodeURIComponent(t.split(' (')[0]+' pôster oficial')}">Buscar pôster</a><div class="op">${fim?'':OP.map(([k,r])=>`<button data-k="${k}" style="--c:var(--${k})">${r}</button>`).join('')}</div>`;
 const poe=src=>{const l=a.querySelector('label');let m=l.querySelector('img');if(!m){m=new Image();m.alt='Pôster de '+t;l.append(m)}m.src=src};
 const pinta=()=>{a.dataset.s=st[i]||'';a.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===st[i]))};
 a.querySelectorAll('button').forEach(b=>b.onclick=()=>{st[i]=st[i]===b.dataset.k?'':b.dataset.k;gravar('mcu-status',st);pinta();resumo();if(window.onStatusMudou)window.onStatusMudou()});
 a.querySelector('input').onchange=e=>{const f=e.target.files[0];if(!f)return;const o=new Image();o.onload=()=>{const c=document.createElement('canvas');c.width=300;c.height=Math.round(300*o.height/o.width);c.getContext('2d').drawImage(o,0,0,c.width,c.height);img[i]=c.toDataURL('image/jpeg',.75);poe(img[i]);gravar('mcu-img',img);URL.revokeObjectURL(o.src)};o.src=URL.createObjectURL(f)};
 if(img[i])poe(img[i]);
 pinta();lista.append(a);
});
resumo();
const EN='Captain America: The First Avenger|Captain Marvel|Iron Man|Iron Man 2|The Incredible Hulk|Thor|The Avengers|Thor: The Dark World|Iron Man 3|Captain America: The Winter Soldier|Guardians of the Galaxy|Guardians of the Galaxy Vol. 2|Avengers: Age of Ultron|Ant-Man|Captain America: Civil War|Black Widow|Black Panther|Spider-Man: Homecoming|Doctor Strange|Thor: Ragnarok|Ant-Man and the Wasp|Avengers: Infinity War|Avengers: Endgame|Spider-Man: Far From Home|Shang-Chi and the Legend of the Ten Rings|Eternals|Spider-Man: No Way Home|Doctor Strange in the Multiverse of Madness|Thor: Love and Thunder|Black Panther: Wakanda Forever|Ant-Man and the Wasp: Quantumania|Guardians of the Galaxy Vol. 3|The Marvels|Deadpool & Wolverine|Captain America: Brave New World|Thunderbolts*|The Fantastic Four: First Steps|Spider-Man: Brand New Day|Avengers: Doomsday|Avengers: Secret Wars'.split('|');
const ANO='2011 2019 2008 2010 2008 2011 2012 2013 2013 2014 2014 2017 2015 2015 2016 2021 2018 2017 2016 2017 2018 2018 2019 2019 2021 2021 2021 2022 2022 2022 2023 2023 2023 2024 2025 2025 2025 2026 2026 2027'.split(' ');
const MINHA_CHAVE='07a9e6ea56f2b789d61841ed572ea04f';
const FIXOS={};
const achados={};
function mostrar(pos,i,caminho){
 if(img[i])return;
 const l=lista.children[pos].querySelector('label');let m=l.querySelector('img');
 if(!m){m=new Image();l.append(m)}m.alt='Pôster de '+F[i];m.src='https://image.tmdb.org/t/p/w342'+caminho;
}
ORDEM.forEach((i,pos)=>{if(FIXOS[i])mostrar(pos,i,FIXOS[i])});
copiar.onclick=async()=>{
 const linha='const FIXOS='+JSON.stringify(achados)+';';
 try{await navigator.clipboard.writeText(linha);aviso.textContent='Lista copiada.'}catch(e){prompt('Copie esta linha:',linha)}
};
async function posters(){
 const k=chave.value.trim();
 if(!k){aviso.textContent='Cole sua chave primeiro.';return}
 aviso.textContent='Carregando...';let ok=0;
 for(const [pos,i] of ORDEM.entries()){
  try{
   const r=await fetch(`https://api.themoviedb.org/3/search/movie?api_key=${encodeURIComponent(k)}&language=pt-BR&primary_release_year=${ANO[i]}&query=${encodeURIComponent(EN[i])}`);
   if(r.status===401){aviso.textContent='Chave inválida.';return}
   const f=(await r.json()).results?.[0];
   if(f?.poster_path){
    ok++;achados[i]=f.poster_path;mostrar(pos,i,f.poster_path);
   }
  }catch(e){}
 }
 await posterSeries(k);await posterFora(k);
 try{localStorage.setItem('tmdb-chave',k)}catch(e){}
 copiar.hidden=!ok;
 aviso.textContent=`${ok} de 40 pôsteres encontrados.`;
}
carregar.onclick=posters;
try{chave.value=localStorage.getItem('tmdb-chave')||''}catch(e){}
if(MINHA_CHAVE){chave.value=MINHA_CHAVE;chave.hidden=carregar.hidden=true}
if(chave.value)posters();
let eu={};try{eu=JSON.parse(localStorage.getItem('mcu-perfil'))||{}}catch(e){}
function mostraPerfil(){
 let f;
 if(eu.foto){f=new Image();f.src=eu.foto;f.alt=''}else{f=document.createElement('i');f.textContent=(eu.nome||'?')[0].toUpperCase()}
 perfil.replaceChildren(f,document.createTextNode(eu.nome||'Entrar'));
}
let base=null,orig='';
function desenha(){
 const g=previa.getContext('2d'),l=Math.min(base.width,base.height)/zoom.value;
 g.clearRect(0,0,192,192);
 g.drawImage(base,(base.width-l)*px.value,(base.height-l)*py.value,l,l,0,0,192,192);
}
function abre(src,z=1,x=.5,y=.5){
 base=null;ajuste.hidden=true;orig=src||'';if(!src)return;
 const o=new Image();o.onload=()=>{base=o;zoom.value=z;px.value=x;py.value=y;ajuste.hidden=false;desenha()};o.src=src;
}
zoom.oninput=px.oninput=py.oninput=desenha;
perfil.onclick=()=>{nome.value=eu.nome||'';foto.value='';abre(eu.orig||eu.foto,...(eu.pos||[]));entrada.showModal()};
entrada.oncancel=e=>{if(!eu.nome)e.preventDefault()};
entrar.onclick=()=>{
 if(!nome.value.trim()){nome.focus();return}
 eu.nome=nome.value.trim();
 if(base){eu.orig=orig;eu.pos=[zoom.value,px.value,py.value];eu.foto=previa.toDataURL('image/jpeg',.85)}
 gravar('mcu-perfil',eu);mostraPerfil();entrada.close();if(window.onPerfilSalvo)window.onPerfilSalvo();
};
foto.onchange=()=>{const f=foto.files[0];if(!f)return;const o=new Image();o.onload=()=>{const k=Math.min(1,600/Math.max(o.width,o.height)),c=document.createElement('canvas');c.width=o.width*k;c.height=o.height*k;c.getContext('2d').drawImage(o,0,0,c.width,c.height);URL.revokeObjectURL(o.src);abre(c.toDataURL('image/jpeg',.85))};o.src=URL.createObjectURL(f)};
mostraPerfil();
if(!eu.nome)entrada.showModal();
const SER=[
['Olhos de Wakanda','Eyes of Wakanda',2025,'01/08/2025','Diversas épocas','🌍'],
['WandaVision','WandaVision',2021,'15/01/2021','2023','🔮'],
['Falcão e o Soldado Invernal','The Falcon and the Winter Soldier',2021,'19/03/2021','2024','🦅'],
['Loki','Loki',2021,'09/06/2021','Fora do tempo','⏳'],
['What If...? (animação)','What If...?',2021,'11/08/2021','Multiverso','❓'],
['Gavião Arqueiro','Hawkeye',2021,'24/11/2021','2024','🏹'],
['Cavaleiro da Lua','Moon Knight',2022,'30/03/2022','2025','🌙'],
['Ms. Marvel','Ms. Marvel',2022,'08/06/2022','2025','✨'],
['Mulher-Hulk: Defensora de Heróis','She-Hulk: Attorney at Law',2022,'18/08/2022','2025','⚖️'],
['Lobisomem à Noite','Werewolf by Night',2022,'07/10/2022','2025','🐺'],
['Guardiões da Galáxia: Especial de Festas','The Guardians of the Galaxy Holiday Special',2022,'25/11/2022','2025','🎄'],
['Echo','Echo',2024,'09/01/2024','2025','🔊'],
['Invasão Secreta','Secret Invasion',2023,'21/06/2023','2026','👽'],
['Agatha Desde Sempre','Agatha All Along',2024,'18/09/2024','2026','🪄'],
['Coração de Ferro','Ironheart',2025,'24/06/2025','2026','🛠️'],
['Demolidor: Renascido (1ª temporada)','Daredevil: Born Again',2025,'04/03/2025','2026–2027','🥊'],
['Wonder Man','Wonder Man',2026,'27/01/2026','2027','🎬'],
['Demolidor: Renascido (2ª temporada)','Daredevil: Born Again',2025,'03/2026','2027','🥊'],
['O Justiceiro: One Last Kill','The Punisher: One Last Kill',2026,'12/05/2026','2027','💀'],
['VisionQuest','VisionQuest',2026,'2026','Não confirmado','🤖'],
['X-Men \'97','X-Men \'97',2024,'20/03/2024','Universo à parte','🧬'],
['Seu Amigo da Vizinhança, Homem-Aranha','Your Friendly Neighborhood Spider-Man',2025,'29/01/2025','Universo à parte','🕷️'],
['Marvel Zombies','Marvel Zombies',2025,'24/09/2025','Universo alternativo','🧟'],
['I Am Groot (curtas animados)','I Am Groot',2022,'10/08/2022','Curtas à parte','🌱']];
const stS=ler('mcu-series-status'),imgS=ler('mcu-series-img');
const listaS=document.createElement('main');listaS.id='listaS';listaS.hidden=true;lista.after(listaS);
function poeS(i,caminho,src){
 const l=listaS.children[i].querySelector('label');let m=l.querySelector('img');
 if(!m){m=new Image();l.append(m)}m.alt='Pôster de '+SER[i][0];m.src=src||('https://image.tmdb.org/t/p/w342'+caminho);
}
SER.forEach((x,i)=>{
 const a=document.createElement('article');
 a.innerHTML=`<label><span class="capa" style="--h:${(i*47+120)%360}"><b>${i+1}</b><i aria-hidden="true">${x[5]}</i>Trocar imagem</span><input type="file" accept="image/*" aria-label="Pôster de ${x[0]}"></label><h2>${x[0]}</h2><p class="data">Estreia: ${x[3]}<br>A história se passa em: ${x[4]}</p><div class="acoes"><span class="onde" role="button" tabindex="0">Onde assistir</span><span class="crit" role="button" tabindex="0">Minha crítica</span></div><div class="ondebox" hidden></div><div class="critbox" hidden></div><div class="op">${OP.map(([k,r])=>`<button data-k="${k}" style="--c:var(--${k})">${r}</button>`).join('')}</div>`;
 const pinta=()=>{a.dataset.s=stS[i]||'';a.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===stS[i]))};
 a.querySelectorAll('button').forEach(b=>b.onclick=()=>{stS[i]=stS[i]===b.dataset.k?'':b.dataset.k;gravar('mcu-series-status',stS);pinta();resumoS();if(window.onStatusMudou)window.onStatusMudou()});
 a.querySelector('input').onchange=e=>{const f=e.target.files[0];if(!f)return;const o=new Image();o.onload=()=>{const c=document.createElement('canvas');c.width=300;c.height=Math.round(300*o.height/o.width);c.getContext('2d').drawImage(o,0,0,c.width,c.height);imgS[i]=c.toDataURL('image/jpeg',.75);poeS(i,'',imgS[i]);gravar('mcu-series-img',imgS);URL.revokeObjectURL(o.src)};o.src=URL.createObjectURL(f)};
 listaS.append(a);
 if(imgS[i])poeS(i,'',imgS[i]);
 pinta();
});
function resumoS(){
 const n=SER.length,c=OP.map(([k])=>SER.filter((_,i)=>stS[i]===k).length);
 const p=x=>Math.round(x/n*100)+'%';
 barra.innerHTML=OP.map(([k],j)=>`<div style="width:${c[j]/n*100}%;background:var(--${k})"></div>`).join('');
 placar(c,n);
}

/* ---- Fora do MCU: filmes e séries da Marvel de outros universos ---- */
const FORA=[
['X-Men: O Filme','X-Men',2000,'14/07/2000','X-Men (Fox)','🧬','f'],
['X-Men 2','X2',2003,'02/05/2003','X-Men (Fox)','🧬','f'],
['X-Men: O Confronto Final','X-Men: The Last Stand',2006,'26/05/2006','X-Men (Fox)','🧬','f'],
['X-Men Origens: Wolverine','X-Men Origins: Wolverine',2009,'01/05/2009','X-Men (Fox)','🐺','f'],
['X-Men: Primeira Classe','X-Men: First Class',2011,'03/06/2011','X-Men (Fox)','🧬','f'],
['Wolverine: Imortal','The Wolverine',2013,'26/07/2013','X-Men (Fox)','🐺','f'],
['X-Men: Dias de um Futuro Esquecido','X-Men: Days of Future Past',2014,'23/05/2014','X-Men (Fox)','⏳','f'],
['Deadpool','Deadpool',2016,'12/02/2016','X-Men (Fox)','🗡️','f'],
['X-Men: Apocalipse','X-Men: Apocalypse',2016,'27/05/2016','X-Men (Fox)','🏺','f'],
['Logan','Logan',2017,'03/03/2017','X-Men (Fox)','🐺','f'],
['Deadpool 2','Deadpool 2',2018,'18/05/2018','X-Men (Fox)','🗡️','f'],
['X-Men: Fênix Negra','Dark Phoenix',2019,'07/06/2019','X-Men (Fox)','🔥','f'],
['Os Novos Mutantes','The New Mutants',2020,'28/08/2020','X-Men (Fox)','👻','f'],
['Quarteto Fantástico (2005)','Fantastic Four',2005,'08/07/2005','Quarteto Fantástico','4️⃣','f'],
['Quarteto Fantástico e o Surfista Prateado','Fantastic Four: Rise of the Silver Surfer',2007,'15/06/2007','Quarteto Fantástico','🏄','f'],
['Quarteto Fantástico (2015)','Fantastic Four',2015,'07/08/2015','Quarteto Fantástico','4️⃣','f'],
['Homem-Aranha (2002)','Spider-Man',2002,'03/05/2002','Homem-Aranha','🕷️','f'],
['Homem-Aranha 2','Spider-Man 2',2004,'30/06/2004','Homem-Aranha','🕷️','f'],
['Homem-Aranha 3','Spider-Man 3',2007,'04/05/2007','Homem-Aranha','🕸️','f'],
['O Espetacular Homem-Aranha','The Amazing Spider-Man',2012,'03/07/2012','Homem-Aranha','🕷️','f'],
['O Espetacular Homem-Aranha 2','The Amazing Spider-Man 2',2014,'02/05/2014','Homem-Aranha','⚡','f'],
['Homem-Aranha no Aranhaverso','Spider-Man: Into the Spider-Verse',2018,'14/12/2018','Homem-Aranha','🌌','f'],
['Homem-Aranha: Através do Aranhaverso','Spider-Man: Across the Spider-Verse',2023,'02/06/2023','Homem-Aranha','🌌','f'],
['Venom','Venom',2018,'05/10/2018','Universo Sony','🖤','f'],
['Venom: Tempo de Carnificina','Venom: Let There Be Carnage',2021,'01/10/2021','Universo Sony','🩸','f'],
['Morbius','Morbius',2022,'01/04/2022','Universo Sony','🦇','f'],
['Madame Teia','Madame Web',2024,'14/02/2024','Universo Sony','🔭','f'],
['Venom: A Última Rodada','Venom: The Last Dance',2024,'25/10/2024','Universo Sony','👾','f'],
['Kraven, o Caçador','Kraven the Hunter',2024,'13/12/2024','Universo Sony','🦁','f'],
['Blade: O Caçador de Vampiros','Blade',1998,'21/08/1998','Outros filmes','🗡️','f'],
['Blade II: O Caçador de Vampiros','Blade II',2002,'22/03/2002','Outros filmes','🗡️','f'],
['Demolidor: O Homem Sem Medo','Daredevil',2003,'14/02/2003','Outros filmes','🥊','f'],
['Hulk (2003)','Hulk',2003,'20/06/2003','Outros filmes','💚','f'],
['O Justiceiro (2004)','The Punisher',2004,'16/04/2004','Outros filmes','💀','f'],
['Blade: Trindade','Blade: Trinity',2004,'08/12/2004','Outros filmes','🗡️','f'],
['Elektra','Elektra',2005,'14/01/2005','Outros filmes','🔱','f'],
['Motoqueiro Fantasma','Ghost Rider',2007,'16/02/2007','Outros filmes','🔥','f'],
['Justiceiro: Em Zona de Guerra','Punisher: War Zone',2008,'05/12/2008','Outros filmes','💀','f'],
['Motoqueiro Fantasma: Espírito de Vingança','Ghost Rider: Spirit of Vengeance',2012,'17/02/2012','Outros filmes','🔥','f'],
['Agents of S.H.I.E.L.D.','Marvel\'s Agents of S.H.I.E.L.D.',2013,'24/09/2013','Séries Marvel TV','🛡️','s'],
['Agente Carter','Marvel\'s Agent Carter',2015,'06/01/2015','Séries Marvel TV','🕵️','s'],
['Demolidor (Netflix)','Marvel\'s Daredevil',2015,'10/04/2015','Séries Marvel TV','🥊','s'],
['Jessica Jones','Marvel\'s Jessica Jones',2015,'20/11/2015','Séries Marvel TV','🍸','s'],
['Luke Cage','Marvel\'s Luke Cage',2016,'30/09/2016','Séries Marvel TV','💪','s'],
['Legion','Legion',2017,'08/02/2017','Séries Marvel TV','🌀','s'],
['Punho de Ferro','Marvel\'s Iron Fist',2017,'17/03/2017','Séries Marvel TV','👊','s'],
['Os Defensores','Marvel\'s The Defenders',2017,'18/08/2017','Séries Marvel TV','🤝','s'],
['Inumanos','Marvel\'s Inhumans',2017,'29/09/2017','Séries Marvel TV','🌙','s'],
['The Gifted: Os Mutantes','The Gifted',2017,'02/10/2017','Séries Marvel TV','🧬','s'],
['O Justiceiro (Netflix)','Marvel\'s The Punisher',2017,'17/11/2017','Séries Marvel TV','💀','s'],
['Fugitivos','Marvel\'s Runaways',2017,'21/11/2017','Séries Marvel TV','🦖','s'],
['Manto e Adaga','Marvel\'s Cloak & Dagger',2018,'07/06/2018','Séries Marvel TV','🌗','s'],
['Helstrom','Helstrom',2020,'16/10/2020','Séries Marvel TV','😈','s'],
['Hit-Monkey','Marvel\'s Hit-Monkey',2021,'17/11/2021','Séries Marvel TV','🐒','s']];
const GRUPOS_X=[['Todos',''],['X-Men','X-Men (Fox)'],['Quarteto Fantástico','Quarteto Fantástico'],['Homem-Aranha','Homem-Aranha'],['Universo Sony','Universo Sony'],['Outros filmes','Outros filmes'],['Séries','Séries Marvel TV']];
const stX=ler('mcu-fora-status'),imgX=ler('mcu-fora-img');
let grupoAtivo='';
const chipsX=document.createElement('div');chipsX.id='chipsX';chipsX.hidden=true;listaS.after(chipsX);
const listaX=document.createElement('main');listaX.id='listaX';listaX.hidden=true;chipsX.after(listaX);
GRUPOS_X.forEach(([rot,g])=>{
 const c=document.createElement('span');c.className='chip'+(g===''?' on':'');c.setAttribute('role','button');c.tabIndex=0;c.textContent=rot;
 const vai=()=>{grupoAtivo=g;chipsX.querySelectorAll('.chip').forEach(x=>x.classList.toggle('on',x===c));filtra()};
 c.onclick=vai;c.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();vai()}};chipsX.append(c);
});
function poeX(i,caminho,src){
 const l=listaX.children[i].querySelector('label');let m=l.querySelector('img');
 if(!m){m=new Image();l.append(m)}m.alt='Pôster de '+FORA[i][0];m.src=src||('https://image.tmdb.org/t/p/w342'+caminho);
}
FORA.forEach((x,i)=>{
 const a=document.createElement('article');
 a.innerHTML=`<label><span class="capa" style="--h:${(i*53+200)%360}"><b>${i+1}</b><i aria-hidden="true">${x[5]}</i>Trocar imagem</span><input type="file" accept="image/*" aria-label="Pôster de ${x[0]}"></label><h2>${x[0]}</h2><p class="data">${x[6]==='s'?'Estreia':'Lançamento'}: ${x[3]}<br><span class="selo">${x[4]}</span></p><div class="acoes"><span class="onde" role="button" tabindex="0">Onde assistir</span><span class="crit" role="button" tabindex="0">Minha crítica</span></div><div class="ondebox" hidden></div><div class="critbox" hidden></div><div class="op">${OP.map(([k,r])=>`<button data-k="${k}" style="--c:var(--${k})">${r}</button>`).join('')}</div>`;
 const pinta=()=>{a.dataset.s=stX[i]||'';a.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===stX[i]))};
 a.querySelectorAll('button').forEach(b=>b.onclick=()=>{stX[i]=stX[i]===b.dataset.k?'':b.dataset.k;gravar('mcu-fora-status',stX);pinta();resumoX()});
 a.querySelector('input').onchange=e=>{const f=e.target.files[0];if(!f)return;const o=new Image();o.onload=()=>{const c=document.createElement('canvas');c.width=300;c.height=Math.round(300*o.height/o.width);c.getContext('2d').drawImage(o,0,0,c.width,c.height);imgX[i]=c.toDataURL('image/jpeg',.75);poeX(i,'',imgX[i]);gravar('mcu-fora-img',imgX);URL.revokeObjectURL(o.src)};o.src=URL.createObjectURL(f)};
 listaX.append(a);
 if(imgX[i])poeX(i,'',imgX[i]);
 pinta();
});
function resumoX(){
 const n=FORA.length,c=OP.map(([k])=>FORA.filter((_,i)=>stX[i]===k).length);
 barra.innerHTML=OP.map(([k],j)=>`<div style="width:${c[j]/n*100}%;background:var(--${k})"></div>`).join('');
 placar(c,n);
}
async function posterFora(k){
 for(const [i,x] of FORA.entries()){
  try{
   const q=encodeURIComponent(x[1]),base='https://api.themoviedb.org/3/search/';
   const u=x[6]==='s'?`${base}tv?api_key=${encodeURIComponent(k)}&language=pt-BR&first_air_date_year=${x[2]}&query=${q}`:`${base}movie?api_key=${encodeURIComponent(k)}&language=pt-BR&primary_release_year=${x[2]}&query=${q}`;
   const f=(await (await fetch(u)).json()).results?.[0];
   if(f?.poster_path&&!imgX[i])poeX(i,f.poster_path);
  }catch(e){}
 }
}
async function posterSeries(k){
 for(const [i,x] of SER.entries()){
  try{
   const q=encodeURIComponent(x[1]),base='https://api.themoviedb.org/3/search/';
   let f=(await (await fetch(`${base}tv?api_key=${encodeURIComponent(k)}&language=pt-BR&first_air_date_year=${x[2]}&query=${q}`)).json()).results?.[0];
   if(!f)f=(await (await fetch(`${base}movie?api_key=${encodeURIComponent(k)}&language=pt-BR&primary_release_year=${x[2]}&query=${q}`)).json()).results?.[0];
   if(f?.poster_path&&!imgS[i])poeS(i,f.poster_path);
  }catch(e){}
 }
}
function aba(n){
 lista.hidden=n!=='filmes';listaS.hidden=n!=='series';listaX.hidden=n!=='fora';chipsX.hidden=n!=='fora';
 menu.querySelectorAll('button').forEach(b=>b.setAttribute('aria-current',b.dataset.a===n));
 menu.hidden=true;menuBtn.setAttribute('aria-expanded','false');
 (n==='series'?resumoS:n==='fora'?resumoX:resumo)();textoIntro(n);window.scrollTo(0,0);
}
menuBtn.onclick=e=>{e.stopPropagation();menu.hidden=!menu.hidden;menuBtn.setAttribute('aria-expanded',String(!menu.hidden))};
menu.onclick=e=>{const b=e.target.closest('button');if(b)aba(b.dataset.a);e.stopPropagation()};
document.addEventListener('click',()=>{menu.hidden=true;menuBtn.setAttribute('aria-expanded','false')});

/* ---- Pesquisa ---- */
const busca=document.getElementById('busca'),semres=document.getElementById('semres');
const norm=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function filtra(){
 const q=norm(busca.value.trim());let nf=0,ns=0,nx=0;
 const marca=(art,txt,ok=true)=>{art.hidden=(!!q&&!norm(txt).includes(q))||!ok;return !art.hidden};
 [...lista.children].forEach((art,pos)=>{const i=ORDEM[pos];if(marca(art,F[i]+' '+EN[i]))nf++});
 [...listaS.children].forEach((art,i)=>{if(marca(art,SER[i][0]+' '+SER[i][1]))ns++});
 [...listaX.children].forEach((art,i)=>{if(marca(art,FORA[i][0]+' '+FORA[i][1]+' '+FORA[i][4],!grupoAtivo||FORA[i][4]===grupoAtivo))nx++});
 if(q){
  const atual=!lista.hidden?'filmes':!listaS.hidden?'series':!listaX.hidden?'fora':'',cont={filmes:nf,series:ns,fora:nx};
  if(atual&&cont[atual]===0){const alvo=['filmes','series','fora'].find(x=>x!==atual&&cont[x]>0);if(alvo)aba(alvo)}
 }
 semres.hidden=(!q&&!grupoAtivo)||(nf+ns+nx)>0;
}
busca.addEventListener('input',filtra);
/* ---- Onde assistir ---- */
const SERV=[[/disney/i,'https://www.disneyplus.com'],[/netflix/i,'https://www.netflix.com'],[/prime|amazon/i,'https://www.primevideo.com'],[/apple/i,'https://tv.apple.com'],[/max/i,'https://www.max.com'],[/youtube/i,'https://www.youtube.com/movies'],[/google/i,'https://play.google.com/store/movies'],[/globoplay/i,'https://globoplay.globo.com'],[/paramount/i,'https://www.paramountplus.com'],[/claro/i,'https://www.clarovideo.com'],[/telecine/i,'https://www.telecineplay.com.br'],[/microsoft/i,'https://www.microsoft.com/store/movies-and-tv'],[/vivo/i,'https://vivoplay.com.br']];
const GRUPOS=[['flatrate','Assinatura'],['free','Grátis'],['ads','Grátis com anúncios'],['rent','Alugar'],['buy','Comprar']];
const provCache={};
async function json(u){return (await fetch(u)).json()}
async function descobre(k,nome,ano,tv){
 const b='https://api.themoviedb.org/3/search/',q=encodeURIComponent(nome);
 if(tv){const f=(await json(`${b}tv?api_key=${k}&language=pt-BR&first_air_date_year=${ano}&query=${q}`)).results?.[0];if(f)return['tv',f.id]}
 const f=(await json(`${b}movie?api_key=${k}&language=pt-BR&primary_release_year=${ano}&query=${q}`)).results?.[0];
 return f?['movie',f.id]:null;
}
function pinta_onde(caixa,br){
 caixa.textContent='';
 const grupos=GRUPOS.filter(([g])=>br&&br[g]&&br[g].length);
 if(!grupos.length){caixa.textContent='Nenhuma opção encontrada no Brasil agora.';return}
 grupos.forEach(([g,rot])=>{
  const d=document.createElement('div');d.className='grupo';
  const t=document.createElement('b');t.textContent=rot+': ';d.append(t);
  br[g].forEach((p,n)=>{
   const m=SERV.find(([re])=>re.test(p.provider_name));
   const a=document.createElement('a');a.textContent=p.provider_name;a.target='_blank';a.rel='noopener';a.href=m?m[1]:(br.link||'https://www.justwatch.com/br');
   if(n)d.append(' · ');d.append(a);
  });
  caixa.append(d);
 });
}
async function ondeAssistir(art){
 const caixa=art.querySelector('.ondebox');
 if(!caixa.hidden){caixa.hidden=true;return}
 caixa.hidden=false;caixa.textContent='Buscando...';
 const tab=art.parentElement===listaS?'s':art.parentElement===listaX?'x':'f',idx=[...art.parentElement.children].indexOf(art);
 const i=tab==='f'?ORDEM[idx]:idx,k=MINHA_CHAVE||chave.value.trim();
 const nome=tab==='s'?SER[i][1]:tab==='x'?FORA[i][1]:EN[i],ano=tab==='s'?SER[i][2]:tab==='x'?FORA[i][2]:ANO[i],chaveC=tab+i;
 const serie=tab==='s'||(tab==='x'&&FORA[i][6]==='s');
 if(!k){caixa.textContent='Não foi possível buscar agora.';return}
 try{
  if(!provCache[chaveC]){
   const r=await descobre(k,nome,ano,serie);
   if(!r){caixa.textContent='Nenhuma opção encontrada no Brasil agora.';return}
   const d=await json(`https://api.themoviedb.org/3/${r[0]}/${r[1]}/watch/providers?api_key=${k}`);
   provCache[chaveC]=d.results?.BR||{};
  }
  pinta_onde(caixa,provCache[chaveC]);
 }catch(e){caixa.textContent='Não foi possível buscar agora.'}
}
document.addEventListener('click',e=>{const b=e.target.closest('.onde');if(b)ondeAssistir(b.closest('article'))});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.classList&&e.target.classList.contains('onde')){e.preventDefault();ondeAssistir(e.target.closest('article'))}});

/* ---- Textos por aba e placar ---- */
function textoIntro(n){
 const el=document.getElementById('intro-txt');
 const c=(cls,txt)=>{const s=document.createElement('span');s.className=cls;s.textContent=txt;return s};
 const marque=un=>['Em '+un+', marque se você já assistiu (',c('c-sim','Assisti'),'), se ainda não viu (',c('c-nao','Não vi'),') ou se não sabe (',c('c-duv','Não sei'),'). Toque na capa para trocar a imagem.'];
 el.textContent='';
 if(n==='series')el.append(`${SER.length} séries da Marvel em ordem cronológica aproximada. `,...marque('cada uma'));
 else if(n==='fora')el.append(`${FORA.length} filmes e séries da Marvel que não fazem parte do MCU: X-Men, Quarteto Fantástico, Homem-Aranha, Universo Sony e séries da Marvel TV. Use os filtros abaixo. `,...marque('cada título'));
 else el.append(`${F.length} filmes da Marvel na ordem cronológica da história. `,...marque('cada um'));
}
textoIntro('filmes');
resumo();
function nivelFa(sim,total){
 const p=total?Math.round(sim/total*100):0;
 const N=[[90,'Mestre do Multiverso','👑'],[75,'Fã de carteirinha','🛡️'],[50,'Muito fã','⭐'],[25,'Fã médio','🍿'],[10,'Fã iniciante','🌱'],[0,'Larper','🎭']];
 const x=N.find(a=>p>=a[0]);return{nome:x[1],emoji:x[2],pct:p};
}
function nivelGeral(){
 const rel=F.map((_,i)=>i).filter(i=>i!==39),sim=rel.filter(i=>st[i]==='sim').length+SER.filter((_,i)=>stS[i]==='sim').length;
 return nivelFa(sim,rel.length+SER.length);
}
function placar(c,n){
 const p=n?Math.round(c[0]/n*100):0,falta=n-c[0]-c[1]-c[2];
 try{const nv=nivelGeral(),el=document.getElementById('nivel');if(el)el.textContent=`Nível de fã (filmes + séries): ${nv.emoji} ${nv.nome} (${nv.pct}%)`}catch(e){}
 document.getElementById('nSim').textContent=c[0];
 document.getElementById('nNao').textContent=c[1];
 document.getElementById('nDuv').textContent=c[2];
 document.getElementById('resumo').textContent=`${c[0]} de ${n} assistidos (${p}%)`+(falta>0?` · faltam marcar ${falta}`:'');
}
/* ---- Minha crítica (nota de 0 a 10 + comentário), salva neste aparelho ---- */
const crit=ler('mcu-criticas');
const nomeNota=v=>String(v).replace('.',',');
function chaveCrit(art){const p=art.parentElement,idx=[...p.children].indexOf(art);return p===listaS?'s'+idx:p===listaX?'x'+idx:'f'+ORDEM[idx]}
function pintaNota(art){
 const c=crit[chaveCrit(art)],ac=art.querySelector('.acoes');if(!ac)return;
 let b=ac.querySelector('.nota');
 if(c&&c.nota!=null){if(!b){b=document.createElement('span');b.className='nota';ac.append(b)}b.textContent='★ '+nomeNota(c.nota)}
 else if(b)b.remove();
}
function abreCrit(art){
 const box=art.querySelector('.critbox');
 if(!box.hidden){box.hidden=true;return}
 const k=chaveCrit(art),c=crit[k]||{};
 box.textContent='';
 const l1=document.createElement('label');l1.className='cl';l1.textContent='Sua nota (0 a 10)';
 const nota=document.createElement('input');nota.type='text';nota.inputMode='decimal';nota.maxLength=4;nota.placeholder='ex.: 8,5';nota.value=c.nota!=null?nomeNota(c.nota):'';nota.setAttribute('aria-label','Sua nota de 0 a 10');
 const l2=document.createElement('label');l2.className='cl';l2.textContent='O que você achou?';
 const txt=document.createElement('textarea');txt.maxLength=500;txt.rows=3;txt.value=c.txt||'';txt.placeholder='Escreva sua crítica...';txt.setAttribute('aria-label','Sua crítica');
 const salva=document.createElement('span');salva.className='cbtn ok';salva.setAttribute('role','button');salva.tabIndex=0;salva.textContent='Salvar';
 const apaga=document.createElement('span');apaga.className='cbtn';apaga.setAttribute('role','button');apaga.tabIndex=0;apaga.textContent='Apagar';
 const msg=document.createElement('span');msg.className='cmsg';
 const lp=document.createElement('label');lp.className='cl pub';
 const cb=document.createElement('input');cb.type='checkbox';cb.checked=(c.nota!=null||c.txt)?!!c.pub:true;cb.setAttribute('aria-label','Compartilhar com os amigos');
 lp.append(cb,document.createTextNode(' Compartilhar com os amigos'));
 const am=document.createElement('div');am.className='amigosbox';
 const faz=()=>{
  const antes=!!(crit[k]&&crit[k].pub);
  let v=parseFloat(String(nota.value).replace(',','.'));
  if(isNaN(v))v=null;else v=Math.min(10,Math.max(0,Math.round(v*2)/2));
  const t=txt.value.trim();
  let apagou=false;
  if(v==null&&!t){delete crit[k];apagou=true}else crit[k]={nota:v,txt:t,pub:cb.checked,ts:Date.now()};
  gravar('mcu-criticas',crit);pintaNota(art);
  const fim=m=>{msg.textContent=m;setTimeout(()=>{msg.textContent=''},2500)};
  const hook=apagou?window.onCriticaApagada:window.onCriticaSalva;
  if(!hook){fim('Salvo!');return}
  msg.textContent='Salvando...';
  Promise.resolve(apagou?hook(k,antes):hook(k,crit[k],antes)).then(()=>fim(!apagou&&cb.checked?'Salvo e compartilhado!':'Salvo!')).catch(()=>fim('Salvo no aparelho. Não deu para compartilhar agora.'));
 };
 const limpa=()=>{
  const antes=!!(crit[k]&&crit[k].pub);
  delete crit[k];gravar('mcu-criticas',crit);nota.value='';txt.value='';pintaNota(art);
  const fim=m=>{msg.textContent=m;setTimeout(()=>{msg.textContent=''},2500)};
  if(!window.onCriticaApagada){fim('Apagado.');return}
  Promise.resolve(window.onCriticaApagada(k,antes)).then(()=>fim('Apagado.')).catch(()=>fim('Apagado no aparelho. Não deu para apagar online agora.'));
 };
 const tecla=f=>e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();f()}};
 salva.onclick=faz;salva.onkeydown=tecla(faz);apaga.onclick=limpa;apaga.onkeydown=tecla(limpa);
 box.append(l1,nota,l2,txt,lp,salva,apaga,msg,am);box.hidden=false;
 if(window.preencheAmigos)window.preencheAmigos(k,am);
}
document.addEventListener('click',e=>{const b=e.target.closest('.crit');if(b)abreCrit(b.closest('article'))});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.classList&&e.target.classList.contains('crit')){e.preventDefault();abreCrit(e.target.closest('article'))}});
[...lista.children].forEach(pintaNota);[...listaS.children].forEach(pintaNota);

/* ---- Voltar ao topo (setinha) ---- */
(function(){
 const b=document.createElement('span');b.id='subir';b.setAttribute('role','button');b.tabIndex=0;b.setAttribute('aria-label','Voltar ao topo');
 b.innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2fd47a" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg>';
 document.body.appendChild(b);
 let anim=0;
 const mostra=()=>b.classList.toggle('on',window.scrollY>420);
 window.addEventListener('scroll',mostra,{passive:true});mostra();
 const para=()=>{anim++};
 ['wheel','touchstart','keydown'].forEach(ev=>window.addEventListener(ev,para,{passive:true}));
 function sobe(){
  const ini=window.scrollY;if(ini<=0)return;
  const id=++anim,dur=Math.min(1100,Math.max(450,ini*0.35)),t0=performance.now();
  const passo=agora=>{
   if(id!==anim)return;
   const t=Math.min(1,(agora-t0)/dur),e=t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
   window.scrollTo(0,ini*(1-e));
   if(t<1)requestAnimationFrame(passo);
  };
  requestAnimationFrame(passo);
 }
 b.addEventListener('click',sobe);
 b.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();sobe()}});
})();
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
