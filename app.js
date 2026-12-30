/* Usina de Automação 3D — economia, loja, controles e save.
   Gameplay: andar pela fábrica, pegar peças, vender no balcão,
   comprar evoluções que automatizam tudo (esteira, robôs, caminhão…). */
'use strict';

const $ = id => document.getElementById(id);
const SAVE_KEY = 'usina-automacao-v3';

const EVOLUCOES = [
  { id: 'mochila', nome: 'Mochila maior', icone: '🎒', custo: 40, crescimento: 2.1, max: 10,
    desc: n => `Carrega ${capacidade(n)} peças de uma vez (agora ${capacidade(n - 1 < 0 ? 0 : n - 1)}).` },
  { id: 'botas', nome: 'Botas rápidas', icone: '🥾', custo: 35, crescimento: 2.0, max: 8,
    desc: () => 'Anda 18% mais rápido pela fábrica.' },
  { id: 'ferramentas', nome: 'Ferramentas boas', icone: '🔧', custo: 60, crescimento: 2.3, max: 12,
    desc: () => 'Cada peça vale 60% mais na venda.' },
  { id: 'esteira', nome: 'Esteira transportadora', icone: '🎢', custo: 150, crescimento: 2.4, max: 10,
    desc: () => 'Liga a esteira: caixas andam sozinhas da Estação 1 até a venda.' },
  { id: 'roboColetor', nome: 'Robô coletor', icone: '🤖', custo: 400, crescimento: 2.6, max: 10,
    desc: n => n <= 3 ? 'Um robô pega peças e vende sozinho, sem parar.' : 'Robôs coletores 13% mais rápidos.' },
  { id: 'soldador', nome: 'Robô soldador', icone: '🦾', custo: 900, crescimento: 2.6, max: 10,
    desc: () => 'Soldando sem parar: renda automática e peças nascem mais rápido.' },
  { id: 'estacao2', nome: 'Segunda estação', icone: '🏭', custo: 1500, crescimento: 3.0, max: 1,
    desc: () => 'Abre a Estação 2 do outro lado da fábrica: o dobro de peças no chão.' },
  { id: 'caminhao', nome: 'Caminhão de entregas', icone: '🚚', custo: 4000, crescimento: 2.7, max: 8,
    desc: () => 'Entrega um lote de 10 peças a cada viagem pela estrada.' },
  { id: 'plc', nome: 'PLC coordenando tudo', icone: '🧠', custo: 10000, crescimento: 2.8, max: 8,
    desc: () => 'O cérebro da fábrica: toda automação rende 50% mais.' },
  { id: 'scania', nome: 'Fábrica Scania', icone: '🏢', custo: 30000, crescimento: 3.0, max: 6,
    desc: () => 'A planta inteira trabalhando: renda automática pesada.' }
];

function capacidade(nivelMochila) {
  return 3 + 3 * (nivelMochila || 0);
}

let E = estadoNovo();
function estadoNovo() {
  return {
    grana: 0, carregando: 0,
    niveis: {}, totalGanho: 0, totalPecas: 0, totalCompras: 0,
    som: true, tutorial: 0, ultimo: Date.now()
  };
}
function nivel(id) { return E.niveis[id] || 0; }
function valorPeca() { return 5 * Math.pow(1.6, nivel('ferramentas')); }
function multAutomacao() { return 1 + 0.5 * nivel('plc'); }

/* Renda automática teórica por segundo (pra HUD e offline).
   No jogo aberto, esteira/robô/caminhão pagam na entrega visual;
   soldador e Scania pagam no tick passivo. */
function producaoPorSegundo() {
  const v = valorPeca() * multAutomacao();
  let total = 0;
  if (nivel('esteira') > 0) total += v / Math.max(0.8, 4.2 - 0.38 * nivel('esteira'));
  if (nivel('roboColetor') > 0) {
    const robosVisiveis = Math.min(nivel('roboColetor'), 3);
    const velocidade = 1 + 0.13 * Math.max(0, nivel('roboColetor') - 3);
    total += robosVisiveis * v * velocidade / 7.5; // ciclo médio pegar→vender
  }
  if (nivel('caminhao') > 0) total += 10 * v / Math.max(7, 21 / (1 + 0.08 * nivel('caminhao')));
  total += rendaPassivaPorSegundo();
  return total;
}
function rendaPassivaPorSegundo() {
  return (nivel('soldador') * 2.2 + nivel('scania') * 28) * multAutomacao();
}

function formatar(n) {
  n = Math.floor(n);
  if (n < 1000) return String(n);
  const unidades = ['mil', 'mi', 'bi', 'tri', 'qua'];
  let i = -1;
  while (n >= 1000 && i < unidades.length - 1) { n /= 1000; i++; }
  return (n >= 100 ? Math.round(n) : n.toFixed(1).replace('.', ',')) + ' ' + unidades[i];
}
function granaTxt(n) { return 'R$ ' + formatar(n); }

/* ---------- save ---------- */
function salvar() {
  E.ultimo = Date.now();
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(E)); } catch (e) { /* sem espaço: segue o jogo */ }
}
function carregar() {
  try {
    const cru = localStorage.getItem(SAVE_KEY);
    if (!cru) return;
    const salvo = JSON.parse(cru);
    if (salvo && typeof salvo === 'object') E = Object.assign(estadoNovo(), salvo);
    if (!E.niveis || typeof E.niveis !== 'object') E.niveis = {};
    E.carregando = Math.min(E.carregando || 0, capacidade(nivel('mochila')));
  } catch (e) { E = estadoNovo(); }
}

/* ---------- som e vibração ---------- */
let audioCtx = null, ultimoSom = 0;
function som(freq, duracao, tipo) {
  if (!E.som) return;
  const agora = performance.now();
  if (agora - ultimoSom < 70) return;
  ultimoSom = agora;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const ganho = audioCtx.createGain();
    osc.type = tipo || 'sine';
    osc.frequency.value = freq;
    ganho.gain.setValueAtTime(0.12, audioCtx.currentTime);
    ganho.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duracao);
    osc.connect(ganho).connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duracao);
  } catch (e) { /* sem áudio, sem problema */ }
}
function vibrar(ms) { if (navigator.vibrate) navigator.vibrate(ms); }

/* ---------- HUD ---------- */
function atualizarHUD() {
  $('hud-grana').textContent = '💰 ' + granaTxt(E.grana);
  const cap = capacidade(nivel('mochila'));
  const hudCarregando = $('hud-carregando');
  hudCarregando.textContent = '🎒 ' + E.carregando + '/' + cap;
  hudCarregando.classList.toggle('cheio', E.carregando >= cap);
  $('hud-producao').textContent = '🏭 ' + granaTxt(producaoPorSegundo() * 60) + '/min';
  $('loja-grana').textContent = '💰 ' + granaTxt(E.grana);
  const podeComprarAlgo = EVOLUCOES.some(ev => nivel(ev.id) < ev.max && E.grana >= custoDe(ev));
  $('btn-loja').classList.toggle('tem-compra', podeComprarAlgo);
  if (!$('loja').hidden) atualizarBotoesLoja();
}
function flutuante(texto, pequeno) {
  const el = document.createElement('div');
  el.className = 'flutuante' + (pequeno ? ' pequeno' : '');
  el.textContent = texto;
  el.style.left = (44 + Math.random() * 12) + '%';
  el.style.top = (30 + Math.random() * 10) + '%';
  $('flutuantes').appendChild(el);
  setTimeout(() => el.remove(), 1200);
}
let toastTimer = null;
function toast(texto) {
  const el = $('toast');
  el.textContent = texto;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, 3200);
}
function modal(titulo, texto) {
  $('modal-titulo').textContent = titulo;
  $('modal-texto').textContent = texto;
  $('modal').hidden = false;
}
$('modal-ok').addEventListener('click', () => { $('modal').hidden = true; });

/* ---------- tutorial ---------- */
const TUTORIAL = [
  '🚶 Ande até uma peça dourada → pegue → venda no balcão verde',
  '🎒 Pegou! Agora leve até o balcão verde de VENDA',
  '💰 Vendeu! Junte grana e abra 🛠️ Evoluções pra automatizar a fábrica',
  ''
];
function avancarTutorial(etapa) {
  if (E.tutorial >= etapa) return;
  E.tutorial = etapa;
  mostrarTutorial();
  salvar();
}
function mostrarTutorial() {
  const texto = TUTORIAL[Math.min(E.tutorial, TUTORIAL.length - 1)];
  $('tutorial').hidden = !texto;
  if (texto) $('tutorial-texto').textContent = texto;
}
$('tutorial-fechar').addEventListener('click', () => avancarTutorial(TUTORIAL.length - 1));

/* ---------- hooks chamados pela cena 3D ---------- */
let avisoMochilaCheia = 0;
const hooks = {
  tentarPegar() {
    if (E.carregando >= capacidade(nivel('mochila'))) {
      const agora = Date.now();
      if (agora - avisoMochilaCheia > 2500) {
        avisoMochilaCheia = agora;
        toast('🎒 Mochila cheia! Leve as peças pro balcão de VENDA');
        som(220, 0.15, 'square');
      }
      return -1;
    }
    E.carregando++;
    som(660 + E.carregando * 60, 0.1);
    vibrar(18);
    avancarTutorial(1);
    atualizarHUD();
    salvar();
    return E.carregando;
  },
  venderCarregadas() {
    if (E.carregando <= 0) return { qtd: 0, total: 0 };
    const qtd = E.carregando;
    const total = qtd * valorPeca();
    E.carregando = 0;
    E.grana += total;
    E.totalGanho += total;
    E.totalPecas += qtd;
    flutuante('+' + granaTxt(total));
    som(880, 0.14); setTimeout(() => som(1320, 0.18), 90);
    vibrar(45);
    avancarTutorial(2);
    atualizarHUD();
    salvar();
    return { qtd, total };
  },
  vendaAutomatica(origem) {
    const pecas = origem === 'caminhao' ? 10 : 1;
    const total = pecas * valorPeca() * multAutomacao();
    E.grana += total;
    E.totalGanho += total;
    E.totalPecas += pecas;
    if (origem === 'caminhao') flutuante('🚚 +' + granaTxt(total), true);
    atualizarHUD();
    return total;
  }
};

/* ---------- loja de evoluções ---------- */
function custoDe(ev) {
  return Math.ceil(ev.custo * Math.pow(ev.crescimento, nivel(ev.id)));
}
const botoesLoja = {};
function montarLoja() {
  const lista = $('lista-evolucoes');
  lista.innerHTML = '';
  EVOLUCOES.forEach(ev => {
    const item = document.createElement('div');
    item.className = 'item';
    item.innerHTML =
      '<div class="icone">' + ev.icone + '</div>' +
      '<div class="info"><div class="nome">' + ev.nome +
      ' <span class="nivel" data-nivel></span></div>' +
      '<div class="desc" data-desc></div></div>';
    const btn = document.createElement('button');
    btn.className = 'comprar';
    btn.addEventListener('click', () => comprar(ev));
    item.appendChild(btn);
    lista.appendChild(item);
    botoesLoja[ev.id] = {
      btn,
      nivelEl: item.querySelector('[data-nivel]'),
      descEl: item.querySelector('[data-desc]')
    };
  });
  atualizarBotoesLoja();
}
function atualizarBotoesLoja() {
  EVOLUCOES.forEach(ev => {
    const ref = botoesLoja[ev.id];
    if (!ref) return;
    const n = nivel(ev.id);
    ref.nivelEl.textContent = n > 0 ? 'Nv ' + n : '';
    ref.descEl.textContent = ev.desc(n + 1);
    if (n >= ev.max) {
      ref.btn.textContent = '✅ MÁXIMO';
      ref.btn.disabled = true;
      ref.btn.classList.add('maximo');
    } else {
      const custo = custoDe(ev);
      ref.btn.textContent = 'Comprar\n' + granaTxt(custo);
      ref.btn.disabled = E.grana < custo;
      ref.btn.classList.remove('maximo');
    }
  });
}
function comprar(ev) {
  const custo = custoDe(ev);
  if (nivel(ev.id) >= ev.max || E.grana < custo) return;
  E.grana -= custo;
  E.niveis[ev.id] = nivel(ev.id) + 1;
  E.totalCompras++;
  som(523, 0.12); setTimeout(() => som(784, 0.12), 90); setTimeout(() => som(1046, 0.2), 180);
  vibrar(60);
  toast(ev.icone + ' ' + ev.nome + ' nível ' + E.niveis[ev.id] + '! Olha lá na fábrica 👀');
  avancarTutorial(3);
  if (window.Cena3D) Cena3D.sincronizar(E.niveis, E.carregando);
  atualizarHUD();
  atualizarBotoesLoja();
  salvar();
}
$('btn-loja').addEventListener('click', () => {
  $('loja').hidden = false;
  atualizarBotoesLoja();
  atualizarHUD();
});
$('loja-fechar').addEventListener('click', () => { $('loja').hidden = true; });
$('loja').addEventListener('click', e => { if (e.target === $('loja')) $('loja').hidden = true; });
$('btn-som').addEventListener('click', () => {
  E.som = !E.som;
  $('btn-som').textContent = E.som ? '🔊 Som: ligado' : '🔇 Som: desligado';
  salvar();
});
$('btn-reset').addEventListener('click', () => {
  if (!confirm('Recomeçar do zero? Você perde grana, evoluções e automações.')) return;
  const somLigado = E.som;
  E = estadoNovo();
  E.som = somLigado;
  if (window.Cena3D) Cena3D.sincronizar(E.niveis, 0);
  mostrarTutorial();
  atualizarHUD();
  atualizarBotoesLoja();
  salvar();
  toast('🏭 Fábrica nova, do zero. Bora pegar peça!');
});

/* ---------- controles: joystick + teclado ---------- */
const teclas = {};
let joyVetor = { x: 0, z: 0 };
function aplicarMovimento() {
  let x = joyVetor.x, z = joyVetor.z;
  if (teclas['a'] || teclas['arrowleft']) x -= 1;
  if (teclas['d'] || teclas['arrowright']) x += 1;
  if (teclas['w'] || teclas['arrowup']) z -= 1;
  if (teclas['s'] || teclas['arrowdown']) z += 1;
  const mag = Math.sqrt(x * x + z * z);
  if (mag > 1) { x /= mag; z /= mag; }
  if (window.Cena3D) Cena3D.definirMovimento(x, z);
}
window.addEventListener('keydown', e => {
  teclas[e.key.toLowerCase()] = true;
  if (e.key.startsWith('Arrow')) e.preventDefault();
  aplicarMovimento();
});
window.addEventListener('keyup', e => {
  teclas[e.key.toLowerCase()] = false;
  aplicarMovimento();
});

(function joystick() {
  const base = $('joystick-base');
  const bolinha = $('joystick-bolinha');
  let ponteiroAtivo = null;
  function mover(e) {
    const rect = base.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = e.clientX - cx;
    let dy = e.clientY - cy;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const max = rect.width / 2 - 8;
    if (dist > max) { dx = dx / dist * max; dy = dy / dist * max; }
    bolinha.style.transform = 'translate(calc(-50% + ' + dx + 'px), calc(-50% + ' + dy + 'px))';
    joyVetor = { x: dx / max, z: dy / max };
    aplicarMovimento();
  }
  function soltar() {
    ponteiroAtivo = null;
    bolinha.style.transform = 'translate(-50%, -50%)';
    joyVetor = { x: 0, z: 0 };
    aplicarMovimento();
  }
  base.addEventListener('pointerdown', e => {
    ponteiroAtivo = e.pointerId;
    base.setPointerCapture(e.pointerId);
    mover(e);
    e.preventDefault();
  });
  base.addEventListener('pointermove', e => {
    if (e.pointerId === ponteiroAtivo) mover(e);
  });
  base.addEventListener('pointerup', soltar);
  base.addEventListener('pointercancel', soltar);
})();

/* ---------- produção passiva, offline e início ---------- */
setInterval(() => {
  const renda = rendaPassivaPorSegundo();
  if (renda > 0) {
    E.grana += renda;
    E.totalGanho += renda;
    atualizarHUD();
  }
}, 1000);
setInterval(salvar, 5000);
document.addEventListener('visibilitychange', () => { if (document.hidden) salvar(); });
window.addEventListener('beforeunload', salvar);

carregar();
montarLoja();
mostrarTutorial();
$('btn-som').textContent = E.som ? '🔊 Som: ligado' : '🔇 Som: desligado';
atualizarHUD();

const ok3d = window.Cena3D && Cena3D.iniciar($('cena3d'), hooks);
if (ok3d) {
  Cena3D.sincronizar(E.niveis, E.carregando);
  aplicarMovimento();
} else {
  $('fallback').hidden = false;
  $('joystick').style.display = 'none';
}

// produção enquanto estava fora (cap 8h)
(function offline() {
  const producao = producaoPorSegundo();
  if (producao <= 0 || !E.ultimo) return;
  const segundosFora = Math.min((Date.now() - E.ultimo) / 1000, 8 * 3600);
  if (segundosFora < 120) return;
  const ganho = producao * segundosFora;
  E.grana += ganho;
  E.totalGanho += ganho;
  const horas = Math.floor(segundosFora / 3600);
  const minutos = Math.floor((segundosFora % 3600) / 60);
  modal('🏭 A fábrica trabalhou sozinha!',
    'Enquanto você estava fora (' + (horas ? horas + 'h ' : '') + minutos + 'min), ' +
    'suas automações venderam ' + granaTxt(ganho) + ' em peças.');
  atualizarHUD();
  salvar();
})();

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch(() => { /* offline opcional */ });
}
