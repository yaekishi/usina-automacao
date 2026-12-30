'use strict';
const $=id=>document.getElementById(id);
const GERADORES=[
 {id:'rele',nome:'Relé',icone:'🔌',custo:10,prod:0.2,desc:'O começo de tudo. Clica sozinho, quase.'},
 {id:'sensor',nome:'Sensor fotoelétrico',icone:'👁️',custo:100,prod:1,desc:'Enxerga a peça e conta pra todo mundo.'},
 {id:'contator',nome:'Contator',icone:'🧲',custo:600,prod:6,desc:'Liga motor grande sem suar.'},
 {id:'inversor',nome:'Inversor de frequência',icone:'🎛️',custo:3000,prod:30,desc:'Velocidade sob controle, rampa suave.'},
 {id:'plc',nome:'PLC S7-1200',icone:'🧠',custo:15000,prod:150,desc:'O cérebro da máquina. TIA Portal nele!'},
 {id:'ihm',nome:'IHM WinCC Unified',icone:'🖥️',custo:80000,prod:800,desc:'Tela bonita, operador feliz.'},
 {id:'servo',nome:'Servo motor',icone:'🎯',custo:400000,prod:4000,desc:'Precisão de décimo de milímetro.'},
 {id:'robo',nome:'Robô industrial',icone:'🦾',custo:2500000,prod:25000,desc:'Soldando 24h sem café.'},
 {id:'esteira',nome:'Esteira inteligente',icone:'🛤️',custo:15000000,prod:150000,desc:'Sabe onde cada peça está.'},
 {id:'linha',nome:'Linha de montagem',icone:'🏗️',custo:100000000,prod:1000000,desc:'Um caminhão atrás do outro.'},
 {id:'scania',nome:'Fábrica Scania',icone:'🚛',custo:800000000,prod:8000000,desc:'A planta inteira trabalhando pra você.'},
 {id:'ia',nome:'IA de manutenção preditiva',icone:'🤖',custo:6000000000,prod:60000000,desc:'Prevê a falha antes dela existir.'},
 {id:'autonoma',nome:'Fábrica autônoma',icone:'🌌',custo:50000000000,prod:500000000,desc:'Lights-out: produz no escuro, sozinha.'},
];
const UPGRADES=[
 {id:'chave',nome:'Chave de fenda boa',icone:'🪛',custo:200,tipo:'clique',mult:2,desc:'Clique x2'},
 {id:'multimetro',nome:'Multímetro Fluke',icone:'📟',custo:5000,tipo:'clique',mult:2,desc:'Clique x2'},
 {id:'tia',nome:'TIA Portal V20',icone:'💻',custo:50000,tipo:'tudo',mult:2,desc:'Produção total x2'},
 {id:'profinet',nome:'Rede Profinet',icone:'🌐',custo:1000000,tipo:'tudo',mult:2,desc:'Produção total x2'},
 {id:'wincc',nome:'WinCC Unified',icone:'📱',custo:20000000,tipo:'clique',mult:3,desc:'Clique x3'},
 {id:'gemeo',nome:'Gêmeo digital',icone:'👯',custo:500000000,tipo:'tudo',mult:2,desc:'Produção total x2'},
 {id:'clique-auto',nome:'Clique vira automação',icone:'⚡',custo:2000000000,tipo:'clique-taxa',mult:0.05,desc:'Clique ganha +5% da produção/s'},
];
const CONQUISTAS=[
 {id:'c1',nome:'Primeiro clique',icone:'👆',teste:e=>e.cliques>=1},
 {id:'c2',nome:'100 cliques',icone:'💪',teste:e=>e.cliques>=100},
 {id:'c3',nome:'Primeiro gerador',icone:'⚙️',teste:e=>totalGeradores()>=1},
 {id:'c4',nome:'10 geradores',icone:'🏭',teste:e=>totalGeradores()>=10},
 {id:'c5',nome:'50 geradores',icone:'🌆',teste:e=>totalGeradores()>=50},
 {id:'c6',nome:'1.000 ⚡ produzidos',icone:'⚡',teste:e=>e.totalProduzido>=1e3},
 {id:'c7',nome:'1 milhão de ⚡',icone:'🔥',teste:e=>e.totalProduzido>=1e6},
 {id:'c8',nome:'1 bilhão de ⚡',icone:'🌌',teste:e=>e.totalProduzido>=1e9},
 {id:'c9',nome:'Primeiro PLC',icone:'🧠',teste:e=>(e.geradores.plc||0)>=1},
 {id:'c10',nome:'Nova planta inaugurada',icone:'🌱',teste:e=>e.prestigios>=1},
];
function padrao(){return{energia:0,totalProduzido:0,cliques:0,geradores:{},upgrades:{},conquistas:{},chips:0,prestigios:0,som:true,ultimo:Date.now(),inicio:Date.now()};}
let E=padrao();
try{const s=localStorage.getItem('usina-automacao-v1');if(s)E=Object.assign(padrao(),JSON.parse(s));}catch(e){}
function salvar(){E.ultimo=Date.now();try{localStorage.setItem('usina-automacao-v1',JSON.stringify(E));}catch(e){}}
function fmt(n){if(n<1000)return Math.floor(n).toString();const u=['mil','mi','bi','tri','quat','quin','sext'];let i=-1;while(n>=1000&&i<u.length-1){n/=1000;i++;}return n.toFixed(n>=100?0:n>=10?1:2).replace('.',',')+' '+u[i];}
function totalGeradores(){return Object.values(E.geradores).reduce((a,b)=>a+b,0);}
function multTudo(){let m=1+ E.chips*0.1;UPGRADES.forEach(u=>{if(u.tipo==='tudo'&&E.upgrades[u.id])m*=u.mult;});return m;}
function taxa(){let t=0;GERADORES.forEach(g=>t+=(E.geradores[g.id]||0)*g.prod);return t*multTudo();}
function porClique(){let c=1;UPGRADES.forEach(u=>{if(u.tipo==='clique'&&E.upgrades[u.id])c*=u.mult;if(u.tipo==='clique-taxa'&&E.upgrades[u.id])c+=taxa()*u.mult;});return c*(1+E.chips*0.1);}
function custoGerador(g){return Math.ceil(g.custo*Math.pow(1.15,E.geradores[g.id]||0));}
function chipsGanhos(){return Math.max(0,Math.floor(Math.sqrt(E.totalProduzido/1e6))-E.chips);}
let audio=null;
function bip(f){if(!E.som)return;try{audio=audio||new(window.AudioContext||window.webkitAudioContext)();const o=audio.createOscillator(),g=audio.createGain();o.frequency.value=f||880;g.gain.setValueAtTime(.08,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.15);o.connect(g).connect(audio.destination);o.start();o.stop(audio.currentTime+.15);}catch(e){}}
function toast(t){const el=$('toast');el.textContent=t;el.hidden=false;clearTimeout(el._t);el._t=setTimeout(()=>el.hidden=true,3500);}
function modal(titulo,texto){$('modal-titulo').textContent=titulo;$('modal-texto').textContent=texto;$('modal').hidden=false;}
$('modal-ok').onclick=()=>$('modal').hidden=true;

function render(){
 if(window.Cena3D)Cena3D.sincronizar(E.geradores,taxa());
 $('energia').textContent='⚡ '+fmt(E.energia);
 $('taxa').textContent=fmt(taxa())+' /s · clique +'+fmt(porClique());
 $('prestigio-info').textContent=E.chips?('🌱 '+E.chips+' chips de planta (+'+Math.round(E.chips*10)+'% produção)'):'';
 // geradores
 $('lista-geradores').innerHTML=GERADORES.map(g=>{
   const n=E.geradores[g.id]||0,c=custoGerador(g);
   const visivel=n>0||E.totalProduzido>=g.custo*0.3||E.energia>=c*0.5;
   if(!visivel)return '<div class="item"><div class="icone">❓</div><div class="info"><div class="nome">???</div><div class="desc">Produza mais pra revelar</div></div></div>';
   return `<div class="item"><div class="icone">${g.icone}</div><div class="info"><div class="nome">${g.nome} <span class="nivel">${n?'Nv '+n:''}</span></div><div class="desc">${g.desc}<br>+${fmt(g.prod*multTudo())} ⚡/s cada${n?' · total '+fmt(n*g.prod*multTudo())+'/s':''}</div></div><button class="comprar" data-gerador="${g.id}" ${E.energia<c?'disabled':''}>⚡ ${fmt(c)}</button></div>`;
 }).join('');
 document.querySelectorAll('[data-gerador]').forEach(b=>b.onclick=()=>comprarGerador(b.dataset.gerador));
 // upgrades
 $('lista-upgrades').innerHTML=UPGRADES.map(u=>{
   const tem=E.upgrades[u.id];
   return `<div class="item"><div class="icone">${u.icone}</div><div class="info"><div class="nome">${u.nome}</div><div class="desc">${u.desc}</div></div>${tem?'<span class="nivel">✓ ativo</span>':`<button class="comprar" data-upgrade="${u.id}" ${E.energia<u.custo?'disabled':''}>⚡ ${fmt(u.custo)}</button>`}</div>`;
 }).join('');
 document.querySelectorAll('[data-upgrade]').forEach(b=>b.onclick=()=>comprarUpgrade(b.dataset.upgrade));
 // conquistas
 $('lista-conquistas').innerHTML=CONQUISTAS.map(c=>`<div class="item conquista ${E.conquistas[c.id]?'feita':''}"><div class="icone">${c.icone}</div><div class="info"><div class="nome">${c.nome}</div><div class="desc">${E.conquistas[c.id]?'Conquistada ✓':'Ainda não'}</div></div></div>`).join('');
 // stats
 const horas=((Date.now()-E.inicio)/3600000);
 $('stats').innerHTML=`<div class="card"><h3>📊 Sua planta</h3>
 <p>⚡ Total produzido: <b>${fmt(E.totalProduzido)}</b><br>
 👆 Cliques: <b>${fmt(E.cliques)}</b><br>
 ⚙️ Geradores: <b>${totalGeradores()}</b><br>
 🏭 Produção: <b>${fmt(taxa())} ⚡/s</b><br>
 🌱 Plantas inauguradas: <b>${E.prestigios}</b> · chips: <b>${E.chips}</b><br>
 ⏱️ Tempo de planta: <b>${horas<1?Math.round(horas*60)+' min':horas.toFixed(1).replace('.',',')+' h'}</b></p></div>`;
 const cg=chipsGanhos();
 $('prestigio-texto').textContent=cg>0?`Resetar a planta agora rende ${cg} chip(s) (+${cg*10}% de produção pra sempre). Geradores e upgrades resetam.`:'Produza 1 milhão de ⚡ no total pra inaugurar uma nova planta e ganhar chips (+10% cada, pra sempre).';
 $('btn-prestigio').disabled=cg<=0;
 $('btn-som').textContent=E.som?'🔊 Som: ligado':'🔇 Som: desligado';
}
function checarConquistas(){CONQUISTAS.forEach(c=>{if(!E.conquistas[c.id]&&c.teste(E)){E.conquistas[c.id]=true;toast('🏆 Conquista: '+c.nome);bip(1320);}});}
function comprarGerador(id){const g=GERADORES.find(x=>x.id===id),c=custoGerador(g);if(E.energia<c)return;E.energia-=c;E.geradores[id]=(E.geradores[id]||0)+1;bip(660);checarConquistas();render();salvar();}
function comprarUpgrade(id){const u=UPGRADES.find(x=>x.id===id);if(E.energia<u.custo||E.upgrades[id])return;E.energia-=u.custo;E.upgrades[id]=true;bip(990);toast('🚀 '+u.nome+' ativo!');render();salvar();}
$('rele').addEventListener('pointerdown',ev=>{
 const critico=Math.random()<0.05;
 const ganho=porClique()*(critico?10:1);
 E.energia+=ganho;E.totalProduzido+=ganho;E.cliques++;
 if(window.Cena3D)Cena3D.clique(critico);
 if(navigator.vibrate)navigator.vibrate(critico?60:15);
 bip(critico?1560:880);
 const f=document.createElement('div');f.className='flutuante'+(critico?' critico':'');
 f.textContent=(critico?'💥 CRÍTICO +':'+')+fmt(ganho)+' ⚡';
 const r=$('painel').getBoundingClientRect();
 f.style.left=(ev.clientX-r.left-30+Math.random()*40-20)+'px';f.style.top=(ev.clientY-r.top-10)+'px';
 $('painel').appendChild(f);setTimeout(()=>f.remove(),1000);
 checarConquistas();render();
});
document.querySelectorAll('#abas button').forEach(b=>b.onclick=()=>{
 document.querySelectorAll('#abas button').forEach(x=>x.classList.toggle('ativa',x===b));
 document.querySelectorAll('.aba').forEach(a=>a.classList.toggle('ativa',a.id==='aba-'+b.dataset.aba));
 render();
});
$('btn-som').onclick=()=>{E.som=!E.som;render();salvar();};
$('btn-reset').onclick=()=>{if(confirm('Resetar TUDO mesmo? Planta, chips e conquistas somem.')){localStorage.removeItem('usina-automacao-v1');E=padrao();render();salvar();toast('Planta demolida. Começando do relé.');}};
$('btn-prestigio').onclick=()=>{const cg=chipsGanhos();if(cg<=0)return;if(!confirm('Inaugurar nova planta? Você ganha '+cg+' chip(s) e reseta geradores/upgrades.'))return;
 const chips=E.chips+cg,prest=E.prestigios+1,conq=E.conquistas,som=E.som,total=E.totalProduzido,inicio=E.inicio;
 E=padrao();E.chips=chips;E.prestigios=prest;E.conquistas=conq;E.som=som;E.totalProduzido=total;E.inicio=inicio;
 checarConquistas();render();salvar();modal('🌱 Nova planta inaugurada!','+'+cg+' chip(s). Produção permanente +'+(chips*10)+'%. Bora automatizar de novo, mais rápido!');};
// offline
(function(){const seg=Math.min(8*3600,(Date.now()-E.ultimo)/1000);const ganho=taxa()*seg;
 if(seg>120&&ganho>=1){E.energia+=ganho;E.totalProduzido+=ganho;
  setTimeout(()=>modal('🏭 Enquanto você estava fora...','Sua fábrica produziu ⚡ '+fmt(ganho)+' sozinha. Automação é isso!'),400);}})();
// loop
let ultimoTick=Date.now();
setInterval(()=>{const agora=Date.now(),dt=(agora-ultimoTick)/1000;ultimoTick=agora;
 const ganho=taxa()*dt;if(ganho>0){E.energia+=ganho;E.totalProduzido+=ganho;}
 render();},250);
setInterval(salvar,5000);
document.addEventListener('visibilitychange',()=>{if(document.hidden)salvar();});
window.addEventListener('beforeunload',salvar);
render();salvar();
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
