/* Usina de Automação 3D v4 — economia, loja, controles e save.
   Cadeia produtiva: chapa de aço (doca) → prensa → robô de solda →
   robô de pintura → montagem + scanner → peça pronta → venda.
   Você começa alimentando a prensa na mão e automatiza etapa por etapa. */
'use strict';

const $ = id => document.getElementById(id);
const SAVE_KEY = 'usina-automacao-v4';
const SAVE_KEY_V3 = 'usina-automacao-v3';

const EVOLUCOES = [
  { id: 'mochila', categoria: '🚶 Você', nome: 'Mochila maior', icone: '🎒', custo: 40, crescimento: 2.1, max: 10,
    desc: n => `Carrega ${capacidade(n)} chapas e ${capacidade(n)} peças (agora ${capacidade(Math.max(0, n - 1))}).` },
  { id: 'botas', categoria: '🚶 Você', nome: 'Botas rápidas', icone: '🥾', custo: 35, crescimento: 2.0, max: 8,
    desc: () => 'Anda 18% mais rápido pela fábrica.' },
  { id: 'ferramentas', categoria: '🚶 Você', nome: 'Ferramentas boas', icone: '🔧', custo: 60, crescimento: 2.3, max: 12,
    desc: () => 'Cada peça vale 60% mais na venda.' },

  { id: 'alimentador', categoria: '🏭 Cadeia produtiva', nome: 'Alimentador de chapas', icone: '📥', custo: 120, crescimento: 2.3, max: 10,
    desc: () => 'Alimenta a prensa sozinho: você não precisa mais carregar chapa.' },
  { id: 'prensaMaior', categoria: '🏭 Cadeia produtiva', nome: 'Prensa maior', icone: '🏭', custo: 250, crescimento: 2.4, max: 10,
    desc: () => 'Prensa estampa a carroceria bem mais rápido.' },
  { id: 'roboSolda', categoria: '🏭 Cadeia produtiva', nome: 'Robô de solda', icone: '🦾', custo: 700, crescimento: 2.6, max: 10,
    desc: () => 'Braço industrial soldando a carroceria: mais rápido e peça vale +35%.' },
  { id: 'roboPintura', categoria: '🏭 Cadeia produtiva', nome: 'Robô de pintura', icone: '🎨', custo: 1200, crescimento: 2.6, max: 10,
    desc: () => 'Cabine de pintura automática: peça vale +45% e sai colorida.' },
  { id: 'roboMontagem', categoria: '🏭 Cadeia produtiva', nome: 'Robô de montagem', icone: '🤖', custo: 1800, crescimento: 2.6, max: 10,
    desc: () => 'Monta rodas e acabamento: mais rápido e peça vale +35%.' },
  { id: 'scanner', categoria: '🏭 Cadeia produtiva', nome: 'Scanner de qualidade', icone: '🔍', custo: 900, crescimento: 2.5, max: 10,
    desc: () => 'Inspeção a laser: só sai peça perfeita, vale +25%.' },

  { id: 'esteira', categoria: '📦 Logística', nome: 'Esteira transportadora', icone: '🎢', custo: 150, crescimento: 2.4, max: 10,
    desc: () => 'Liga a esteira: peças prontas andam sozinhas até a venda.' },
  { id: 'paletizador', categoria: '📦 Logística', nome: 'Robô paletizador', icone: '🧱', custo: 600, crescimento: 2.6, max: 10,
    desc: () => 'Braço com garra empilha as peças no palete e despacha.' },
  { id: 'agv', categoria: '📦 Logística', nome: 'AGV autônomo', icone: '🛒', custo: 2500, crescimento: 2.7, max: 8,
    desc: () => 'Veículo guiado leva paletes de até 5 peças pra venda sozinho.' },
  { id: 'caminhao', categoria: '📦 Logística', nome: 'Caminhão de entregas', icone: '🚚', custo: 4000, crescimento: 2.7, max: 8,
    desc: () => 'Entrega um lote de 10 peças a cada viagem pela estrada.' },

  { id: 'estacao2', categoria: '🏢 Planta inteira', nome: 'Segunda linha', icone: '🏭', custo: 1500, crescimento: 3.0, max: 1,
    desc: () => 'Segunda linha de produção: a cadeia inteira anda bem mais rápido.' },
  { id: 'plc', categoria: '🏢 Planta inteira', nome: 'PLC coordenando tudo', icone: '🧠', custo: 10000, crescimento: 2.8, max: 8,
    desc: () => 'O cérebro da fábrica: toda automação rende 50% mais.' },
  { id: 'linhaCompleta', categoria: '🏢 Planta inteira', nome: 'Linha completa', icone: '✨', custo: 20000, crescimento: 2.9, max: 6,
    desc: () => 'Linha sincronizada de ponta a ponta: cadeia 30% mais rápida e peça vale o dobro.' },
  { id: 'scania', categoria: '🏢 Planta inteira', nome: 'Fábrica Scania', icone: '🏢', custo: 30000, crescimento: 3.0, max: 6,
    desc: () => 'A planta inteira trabalhando: renda automática pesada.' }
];

function capacidade(nivelMochila) {
  return 3 + 3 * (nivelMochila || 0);
}

let E = estadoNovo();
function estadoNovo() {
  return {
    grana: 0, carregando: 0, chapas: 0,
    niveis: {}, totalGanho: 0, totalPecas: 0, totalCompras: 0,
    som: true, tutorial: 0, ultimo: Date.now()
  };
}
function nivel(id) { return E.niveis[id] || 0; }
function qualidade() {
  return 1 + 0.35 * nivel('roboSolda') + 0.45 * nivel('roboPintura') +
    0.35 * nivel('roboMontagem') + 0.25 * nivel('scanner');
}
function valorPeca() {
  return 5 * Math.pow(1.6, nivel('ferramentas')) * qualidade() *
    (nivel('linhaCompleta') > 0 ? 2 : 1);
}
function multAutomacao() { return 1 + 0.5 * nivel('plc'); }

/* Renda automática teórica por segundo (pra HUD e offline).
   A cadeia só produz sozinha com alimentador; esteira/paletizador/AGV/
   caminhão capturam parte das peças prontas. Scania paga no tick passivo. */
function pecasPorSegundo() {
  const etapas = [
    2.4 / (1 + 0.38 * nivel('prensaMaior')),
    (nivel('roboSolda') > 0 ? 2.6 : 4.2) / (1 + 0.45 * nivel('roboSolda')),
    (nivel('roboPintura') > 0 ? 2.6 : 4.2) / (1 + 0.45 * nivel('roboPintura')),
    (nivel('roboMontagem') > 0 ? 2.3 : 3.8) / (1 + 0.42 * nivel('roboMontagem')),
    (nivel('scanner') > 0 ? 1.1 : 2.0) / (1 + 0.5 * nivel('scanner'))
  ];
  const gargalo = Math.max.apply(null, etapas);
  return (1 / gargalo) * (1 + 0.3 * nivel('linhaCompleta') +
    0.55 * nivel('estacao2') + 0.12 * nivel('plc'));
}
function producaoPorSegundo() {
  const v = valorPeca() * multAutomacao();
  let captura = 0;
  if (nivel('esteira') > 0) captura += 0.4;
  if (nivel('paletizador') > 0) captura += 0.35;
  if (nivel('agv') > 0) captura += 0.55;
  captura = Math.min(1, captura);
  let total = 0;
  if (nivel('alimentador') > 0) total += pecasPorSegundo() * v * captura;
  if (nivel('caminhao') > 0) total += 10 * v / Math.max(7, 21 / (1 + 0.08 * nivel('caminhao')));
  total += rendaPassivaPorSegundo();
  return total;
}
function rendaPassivaPorSegundo() {
  return nivel('scania') * 28 * multAutomacao();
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
    let cru = localStorage.getItem(SAVE_KEY);
    let migrando = false;
    if (!cru) { cru = localStorage.getItem(SAVE_KEY_V3); migrando = !!cru; }
    if (!cru) return;
    const salvo = JSON.parse(cru);
    if (salvo && typeof salvo === 'object') E = Object.assign(estadoNovo(), salvo);
    if (!E.niveis || typeof E.niveis !== 'object') E.niveis = {};
    if (migrando) {
      /* v3 → v4: robô coletor vira paletizador, soldador vira robô de solda */
      if (E.niveis.roboColetor) {
        E.niveis.paletizador = Math.max(E.niveis.paletizador || 0, E.niveis.roboColetor);
        delete E.niveis.roboColetor;
      }
      if (E.niveis.soldador) {
        E.niveis.roboSolda = Math.max(E.niveis.roboSolda || 0, E.niveis.soldador);
        delete E.niveis.soldador;
      }
      /* quem já tinha automação ganha o alimentador pra linha não parar */
      const tinhaAutomacao = ['esteira', 'paletizador', 'caminhao', 'plc', 'scania']
        .some(id => (E.niveis[id] || 0) > 0);
      if (tinhaAutomacao && !E.niveis.alimentador) E.niveis.alimentador = 1;
      E.chapas = 0;
      E.tutorial = 0; /* aprende o fluxo novo: chapa → prensa → peça → venda */
    }
    E.carregando = Math.min(E.carregando || 0, capacidade(nivel('mochila')));
    E.chapas = Math.min(E.chapas || 0, capacidade(nivel('mochila')));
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
  hudCarregando.textContent = '▭ ' + E.chapas + '/' + cap + ' · ⚙️ ' + E.carregando + '/' + cap;
  hudCarregando.classList.toggle('cheio', E.carregando >= cap);
  $('hud-producao').textContent = '🏭 ' + granaTxt(producaoPorSegundo() * 60) + '/min';
  $('loja-grana').textContent = '💰 ' + granaTxt(E.grana);
  atualizarFluxo();
  const podeComprarAlgo = EVOLUCOES.some(ev => nivel(ev.id) < ev.max && E.grana >= custoDe(ev));
  $('btn-loja').classList.toggle('tem-compra', podeComprarAlgo);
  if (!$('loja').hidden) atualizarBotoesLoja();
}
function atualizarFluxo() {
  const el = $('fluxo');
  if (!el) return;
  const etapa = (icone, nome, ok) =>
    '<span class="etapa' + (ok ? ' ok' : '') + '">' + icone + ' ' + nome + '</span>';
  el.innerHTML =
    etapa('▭', 'Chapa', true) + '→' +
    etapa('🏭', 'Prensa', true) + '→' +
    etapa('🦾', 'Solda', nivel('roboSolda') > 0) + '→' +
    etapa('🎨', 'Pintura', nivel('roboPintura') > 0) + '→' +
    etapa('🔍', 'Qualidade', nivel('scanner') > 0) + '→' +
    etapa('⚙️', 'Peça ' + granaTxt(valorPeca()), true) + '→' +
    etapa('💰', 'Venda', true);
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
  '📦 Pegue chapas de aço na DOCA (esquerda) — é a matéria-prima da fábrica',
  '🏭 Leve as chapas até o anel laranja da PRENSA pra alimentar a linha',
  '⚙️ A linha produz: prensa → solda → pintura → montagem. Pegue a PEÇA PRONTA na direita',
  '💰 Vendeu! Abra 🛠️ Evoluções: alimentador e robôs industriais automatizam cada etapa',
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
  tentarPegarChapa() {
    if (E.chapas >= capacidade(nivel('mochila'))) {
      const agora = Date.now();
      if (agora - avisoMochilaCheia > 2500) {
        avisoMochilaCheia = agora;
        toast('🎒 Cheio de chapas! Leve pra PRENSA (anel laranja)');
        som(220, 0.15, 'square');
      }
      return -1;
    }
    E.chapas++;
    som(520 + E.chapas * 50, 0.09, 'triangle');
    vibrar(14);
    avancarTutorial(1);
    atualizarHUD();
    salvar();
    return E.chapas;
  },
  entregarChapas(maximo) {
    const qtd = Math.min(E.chapas, maximo);
    if (qtd <= 0) return 0;
    E.chapas -= qtd;
    som(340, 0.16, 'square');
    setTimeout(() => som(680, 0.14, 'triangle'), 110);
    vibrar(35);
    avancarTutorial(2);
    atualizarHUD();
    salvar();
    return qtd;
  },
  tentarPegar() {
    if (E.carregando >= capacidade(nivel('mochila'))) {
      const agora = Date.now();
      if (agora - avisoMochilaCheia > 2500) {
        avisoMochilaCheia = agora;
        toast('🎒 Cheio de peças prontas! Leve pro balcão de VENDA');
        som(220, 0.15, 'square');
      }
      return -1;
    }
    E.carregando++;
    som(660 + E.carregando * 60, 0.1);
    vibrar(18);
    avancarTutorial(3);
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
    avancarTutorial(3);
    atualizarHUD();
    salvar();
    return { qtd, total };
  },
  vendaAutomatica(origem, qtd) {
    const pecas = qtd || (origem === 'caminhao' ? 10 : 1);
    const total = pecas * valorPeca() * multAutomacao();
    E.grana += total;
    E.totalGanho += total;
    E.totalPecas += pecas;
    if (origem === 'caminhao' || origem === 'agv') flutuante((origem === 'agv' ? '🛒 +' : '🚚 +') + granaTxt(total), true);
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
  let categoriaAtual = '';
  EVOLUCOES.forEach(ev => {
    if (ev.categoria && ev.categoria !== categoriaAtual) {
      categoriaAtual = ev.categoria;
      const titulo = document.createElement('div');
      titulo.className = 'categoria';
      titulo.textContent = categoriaAtual;
      lista.appendChild(titulo);
    }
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
  avancarTutorial(4);
  if (window.Cena3D) Cena3D.sincronizar(E.niveis, E.carregando, E.chapas);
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
  if (window.Cena3D) Cena3D.sincronizar(E.niveis, 0, 0);
  mostrarTutorial();
  atualizarHUD();
  atualizarBotoesLoja();
  salvar();
  toast('🏭 Fábrica nova, do zero. Bora pegar chapa na doca!');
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
  Cena3D.sincronizar(E.niveis, E.carregando, E.chapas);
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
    'a cadeia produtiva vendeu ' + granaTxt(ganho) + ' em peças.');
  atualizarHUD();
  salvar();
})();

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch(() => { /* offline opcional */ });
}
