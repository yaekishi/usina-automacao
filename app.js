/* Fernanda Care — Usina de Automação 3D v12: economia, loja, HUD e save.
   Você começa num TERRENO VAZIO com uma bancada manual, montando acessórios
   de fisioterapia pélvica (biofeedback / eletroestimulação) para clínicas.
   Cada compra CONSTRÓI uma etapa da planta, nesta ordem:
   galpão → injetora de silicone médico → esteira → alimentador → robô de
   solda de placa → sala limpa → robô de montagem → testes/calibração →
   robô de embalagem → AGV → expansão → linha completa → planta Fernanda Care.
   v6: manutenção por ESPECIALIDADE (eletricista / mecânico / programador de
   automação) com Ordens de Serviço (OS): cada quebra abre uma OS classificada
   e só o especialista da área atende; sem especialista, a OS fica aguardando
   (o jogador conserta na mão ou no puzzle da quebra grande).
   Save v12 (usina-automacao-v12, via core.js com backup rotativo);
   migra da chave v11, da v10, da v9, da v8, da v6 (usada pela v6/v7)
   e da v5 sem perder progresso. v12 FASE 1+2: core modular (save/
   loading/erro visível/performance adaptativa/interação contextual)
   + camada de detalhe industrial densa na cena, sem mudar economia.
   v11: ART OVERHAUL
   cartoon 3D vibrante (qualidade tipo Brawl Stars, inspiração): cores
   fortes, personagens chibi expressivos, fábrica-miniatura, robôs-
   personagem, UI chunky com borda tinta e sombra dura — sem mudar
   jogabilidade. v8: menu Você (equipamentos do Sidney), evoluções
   por funcionário, RPG (nível/atributos/talentos/raridades), história,
   chefes de evento, fases após a Planta Fernanda Care, áudio refeito e
   polimento de interface. */
'use strict';

const $ = id => document.getElementById(id);

/* ---------- transições de interface (só visual, sem tocar no jogo) ----------
   Abrir tira a classe 'saindo' na hora; fechar anima ~190ms e só então
   põe hidden. Se reabrir no meio do fechamento, o timeout vê que
   'saindo' já saiu e não esconde (não trava). Com movimento reduzido
   (sistema ou Config > reduzir animações), fecha na hora, como antes. */
function movimentoReduzido() {
  return document.body.classList.contains('reduzir-animacoes') ||
    !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
}
function mostrarComTransicao(el) {
  if (!el) return false;
  const estavaOculto = el.hidden || el.classList.contains('saindo');
  el.classList.remove('saindo');
  el.hidden = false;
  return estavaOculto;
}
function esconderComTransicao(el, ms) {
  if (!el || el.hidden) return;
  if (movimentoReduzido()) { el.classList.remove('saindo'); el.hidden = true; return; }
  el.classList.add('saindo');
  setTimeout(() => {
    if (el.classList.contains('saindo')) { el.hidden = true; el.classList.remove('saindo'); }
  }, ms || 190);
}
/* reaplica a animação de entrada (.entrar no CSS) mesmo se o elemento
   nunca chegou a ficar hidden (ex.: próxima recompensa da fila) */
function animarEntrada(el) {
  if (!el) return;
  el.classList.remove('entrar'); void el.offsetWidth; el.classList.add('entrar');
}
/* pulso curto reaproveitando a classe 'pulso' que já existia no HUD */
function pulsar(el) {
  if (!el || movimentoReduzido()) return;
  el.classList.remove('pulso'); void el.offsetWidth; el.classList.add('pulso');
}
/* pulsa só se a chave mudou com o elemento já visível: aparecer tem a
   animação de entrada do CSS, e o tick de 1s não fica pulsando à toa
   (a chave ignora contagem regressiva, só o que importa mudou) */
function pulsarSeMudou(el, chave) {
  if (!el) return;
  const antes = el.dataset.chaveTransicao;
  el.dataset.chaveTransicao = chave;
  if (antes !== undefined && antes !== chave && !el.hidden) pulsar(el);
}
const SAVE_KEY = 'usina-automacao-v12';
const SAVE_KEY_V11 = 'usina-automacao-v11'; /* só leitura, pra migrar */
const SAVE_KEY_V10 = 'usina-automacao-v10'; /* só leitura, pra migrar */
const SAVE_KEY_V9 = 'usina-automacao-v9'; /* só leitura, pra migrar */
const SAVE_KEY_V8 = 'usina-automacao-v8'; /* só leitura, pra migrar */
const SAVE_KEY_V6 = 'usina-automacao-v6'; /* v6 e v7 usavam esta chave; só leitura */
const SAVE_KEY_V5 = 'usina-automacao-v5'; /* só leitura, pra migrar */

/* ---------- ícones SVG próprios (sem emojis na interface) ----------
   Desenhados do zero, traço currentColor na identidade teal/coral: a cor vem
   do CSS do contexto (.item .icone, menu, HUD, especialidade etc.).
   Uso em innerHTML: iconeSVG('raio'). Em texto puro (toast/HUD via
   textContent), o texto vai limpo, sem ícone. */
const ICONES = {
  moeda: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v10M15 9.3c-.6-1-1.7-1.5-3-1.5-1.7 0-3 .9-3 2.2 0 3 6 1.6 6 4 0 1.3-1.3 2.3-3 2.3-1.4 0-2.6-.6-3.2-1.7"/>',
  componente: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/>',
  engrenagem: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3M5.5 5.5l2.1 2.1M16.4 16.4l2.1 2.1M18.5 5.5l-2.1 2.1M7.6 16.4l-2.1 2.1"/>',
  fabrica: '<path d="M3 21V10l6 4v-4l6 4V6h6v15z"/><path d="M7 17.2h.01M12 17.2h.01M17 17.2h.01"/>',
  documento: '<rect x="6" y="3" width="12" height="18" rx="2"/><path d="M9 8h6M9 12h6M9.5 16l2 2 3.5-4"/>',
  os: '<rect x="6" y="4.5" width="12" height="16.5" rx="2"/><rect x="9.5" y="2.5" width="5" height="4" rx="1"/><path d="M9.5 13.5l2 2 3.5-4"/>',
  raio: '<path fill="currentColor" stroke="none" d="M13 2L4 14h6l-1 8 9-12h-6z"/>',
  chave: '<path d="M21 6.5a5 5 0 0 1-6.6 4.7L7 18.6a2.12 2.12 0 0 1-3-3l7.4-7.4A5 5 0 0 1 16.1 3l-2.6 2.6 2.3 2.3L18.4 5.3c.9.3 1.8.7 2.6 1.2z"/>',
  codigo: '<path d="M8 6L2.5 12 8 18M16 6l5.5 6L16 18M13.5 4l-3 16"/>',
  construcao: '<path d="M4 16a8 8 0 0 1 6-7.7V6h4v2.3A8 8 0 0 1 20 16z"/><path d="M2.5 19.5h19M10 16v-4.5M14 16v-4.5"/>',
  equipe: '<circle cx="9" cy="8" r="3.5"/><path d="M3 20c0-3.3 2.7-5 6-5s6 1.7 6 5"/><circle cx="17.5" cy="9" r="2.8"/><path d="M16 15.2c2.9.2 5 1.9 5 4.8"/>',
  pessoa: '<circle cx="12" cy="8" r="3.8"/><path d="M5 20.5c.8-3.8 3.6-5.5 7-5.5s6.2 1.7 7 5.5"/>',
  contrato: '<rect x="6" y="3" width="12" height="18" rx="2"/><path d="M9 8h6M9 12h4"/><circle cx="16" cy="16.5" r="3"/>',
  upgrades: '<path d="M4 7h8M18 7h2M4 12h2M12 12h8M4 17h11M21 17h-1"/><circle cx="15" cy="7" r="2.2"/><circle cx="9" cy="12" r="2.2"/><circle cx="18" cy="17" r="2.2"/>',
  alvo: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5.5"/><circle cx="12" cy="12" r="1.8" fill="currentColor" stroke="none"/>',
  trofeu: '<path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 5.5H4a3 3 0 0 0 3.2 5M17 5.5h3a3 3 0 0 1-3.2 5M12 14v3M8.5 20.5h7M10 17h4l.7 3.5H9.3z"/>',
  calendario: '<rect x="3.5" y="5" width="17" height="16" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4M7.5 14.5h.01M12 14.5h.01M16.5 14.5h.01"/>',
  coracao: '<path fill="currentColor" stroke="none" d="M12 20.5S3.5 15 3.5 9.3A4.8 4.8 0 0 1 12 6a4.8 4.8 0 0 1 8.5 3.3c0 5.7-8.5 11.2-8.5 11.2z"/>',
  flor: '<circle cx="12" cy="12" r="2.2"/><circle cx="12" cy="5.8" r="2.7"/><circle cx="18" cy="10" r="2.7"/><circle cx="15.7" cy="17.3" r="2.7"/><circle cx="8.3" cy="17.3" r="2.7"/><circle cx="6" cy="10" r="2.7"/>',
  casa: '<path d="M4 11l8-7 8 7"/><path d="M6 9.5V20h12V9.5M10 20v-5h4v5"/>',
  seringa: '<path d="M15 3l6 6M12.5 5.5l6 6M15 3l-2.5 2.5 6 6L21 9M11 7L4.5 13.5a2.12 2.12 0 0 0 3 3L14 10M4 20l-1.8 1.8"/>',
  esteira: '<rect x="2.5" y="13.5" width="19" height="4.5" rx="2.2"/><path d="M7 15.7h.01M12 15.7h.01M17 15.7h.01M6 13.5l4-6.5h7M14 7l3 6.5"/>',
  alimentador: '<path d="M12 3v8M8 7.5l4 4 4-4"/><path d="M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',
  robo: '<rect x="5" y="8" width="14" height="11" rx="2.5"/><path d="M12 8V4.5M9 4.5h6M9.5 13h.01M14.5 13h.01M9.5 16.5h5M5 12H3M21 12h-2"/>',
  bracoRobo: '<path d="M4 21h16M8 21v-5M8 16l6-6M14 10l3.5-4.5M17.5 5.5l3 .8-.8 3"/><circle cx="8" cy="16" r="2"/><circle cx="14" cy="10" r="2"/>',
  brilho: '<path fill="currentColor" stroke="none" d="M11 3l1.7 5.6L18.5 10l-5.8 1.7L11 17.5l-1.7-5.8L3.5 10l5.8-1.4z"/><path fill="currentColor" stroke="none" d="M19 15l.9 2.6L22.5 18.5l-2.6.9L19 22l-.9-2.6-2.6-.9 2.6-.9z"/>',
  lupa: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l5 5"/>',
  caixa: '<path d="M3.5 8L12 4l8.5 4v8L12 20l-8.5-4z"/><path d="M3.5 8L12 12l8.5-4M12 12v8"/>',
  carrinho: '<path d="M3 4h2.5l2.2 11h10.5l2-8H7"/><circle cx="9.5" cy="20" r="1.6"/><circle cx="17" cy="20" r="1.6"/>',
  predio: '<path d="M5 21V5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v16M16 10h2.5a1.5 1.5 0 0 1 1.5 1.5V21M3 21h18"/><path d="M8.5 7h.01M12.5 7h.01M8.5 11h.01M12.5 11h.01M8.5 15h.01M12.5 15h.01"/>',
  mochila: '<path d="M7 21V9a5 5 0 0 1 10 0v12z"/><path d="M7 21h10M9.5 21v-6h5v6M10 9V6.5a2 2 0 0 1 4 0V9"/>',
  botas: '<path d="M8 3h5v9l6 3.5V21H5v-4l3-3z"/><path d="M8 8h5M5 17.5h14"/>',
  sol: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5 5l1.8 1.8M17.2 17.2L19 19M19 5l-1.8 1.8M6.8 17.2L5 19"/>',
  lua: '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/>',
  nascerSol: '<path d="M6.5 18a5.5 5.5 0 0 1 11 0"/><path d="M12 6V3.5M5.5 9L4 7.5M18.5 9L20 7.5M3 21h18M3 18h1.8M19.2 18H21"/>',
  arquivo: '<rect x="3.5" y="4" width="17" height="5" rx="1"/><path d="M5.5 9v10.5h13V9M10 13.5h4"/>',
  alerta: '<path d="M12 3.5L22 20H2z"/><path d="M12 10v4.5M12 17.3h.01"/>',
  bateria: '<rect x="2.5" y="8" width="17" height="9" rx="2"/><path d="M22 11v3"/><path fill="currentColor" stroke="none" d="M11.5 9.8L9 13.3h2.2l-1 3 3.3-4h-2.2z"/>',
  plug: '<path d="M9 3v6M15 3v6M6.5 9h11v3a5.5 5.5 0 0 1-11 0zM12 17.5V21"/>',
  nuvemRaio: '<path d="M7 18h10.5a4.5 4.5 0 0 0 .8-8.9A6 6 0 0 0 6.6 10 4 4 0 0 0 7 18z"/><path fill="currentColor" stroke="none" d="M12.5 13.5L10 17h2l-1 3.5 3.5-4h-2.2z"/>',
  gota: '<path d="M12 3.5S6 10 6 14.5a6 6 0 0 0 12 0C18 10 12 3.5 12 3.5z"/>',
  extintor: '<rect x="9" y="9.5" width="7" height="11.5" rx="2"/><path d="M12.5 9.5V6M12.5 6h4.2M16.7 6l3.3-2.5M10.5 14h4"/>',
  cpu: '<rect x="7" y="7" width="10" height="10" rx="1.5"/><rect x="10.2" y="10.2" width="3.6" height="3.6"/><path d="M9.5 7V4M14.5 7V4M9.5 20v-3M14.5 20v-3M7 9.5H4M7 14.5H4M20 9.5h-3M20 14.5h-3"/>',
  cadeado: '<rect x="5.5" y="11" width="13" height="9.5" rx="2"/><path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3M12 15.2h.01"/>',
  check: '<path d="M4.5 12.5l5 5L19.5 7"/>',
  relogio: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2"/>',
  lixo: '<path d="M4 7h16M9.5 7V4h5v3M6.5 7l1 13.5h9l1-13.5M10 11v6M14 11v6"/>',
  som: '<path d="M4 10v4h3.5L12 18.5v-13L7.5 10z"/><path d="M15.5 9.5a4 4 0 0 1 0 5M18 7a7.5 7.5 0 0 1 0 10"/>',
  mudo: '<path d="M4 10v4h3.5L12 18.5v-13L7.5 10z"/><path d="M16 10l5 5M21 10l-5 5"/>',
  olho: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  grafico: '<path d="M4 4v16h16"/><path d="M8.5 16v-5M12.5 16V8M16.5 16v-8"/>',
  banco: '<path d="M3.5 9.5L12 4l8.5 5.5M5 10.5v7M9.7 10.5v7M14.3 10.5v7M19 10.5v7M3 20.5h18"/>',
  estrela: '<path fill="currentColor" stroke="none" d="M12 3l2.7 5.8 6.3.7-4.7 4.3 1.3 6.2L12 16.9 6.4 20l1.3-6.2L3 9.5l6.3-.7z"/>',
  diamante: '<path d="M7 4h10l3.5 5L12 20.5 3.5 9z"/><path d="M3.5 9h17M12 20.5L8.5 9 12 4l3.5 5-3.5 11.5z"/>',
  pata: '<ellipse cx="12" cy="16.2" rx="4.6" ry="3.7" fill="currentColor" stroke="none"/><circle cx="5.3" cy="11" r="1.9" fill="currentColor" stroke="none"/><circle cx="9" cy="7.3" r="2" fill="currentColor" stroke="none"/><circle cx="13.8" cy="7" r="2" fill="currentColor" stroke="none"/><circle cx="18" cy="10.3" r="1.9" fill="currentColor" stroke="none"/>',
  presente: '<rect x="4.5" y="10.5" width="15" height="10"/><path d="M12 10.5v10M3.5 6.5h17v4h-17z"/><path d="M12 6.5a3 3 0 1 1 3-3c0 2-3 3-3 3zM12 6.5a3 3 0 1 0-3-3c0 2 3 3 3 3z"/>',
  bau: '<path d="M3.5 10h17v10h-17z"/><path d="M3.5 10a8.5 5.5 0 0 1 17 0M12 10v3.5"/><rect x="10.3" y="13.2" width="3.4" height="3.4"/>',
  medalha: '<circle cx="12" cy="14.5" r="5.5"/><path d="M8.7 9.8L6.2 3.5h4L12 7.5l1.8-4h4L15.3 9.8"/><path d="M9.8 14.5l1.7 1.7 3-3.4"/>',
  fogo: '<path fill="currentColor" stroke="none" d="M12 3s5.5 4.8 5.5 10a5.5 5.5 0 0 1-11 0c0-2 1-3.8 2.3-5.3.4 1.2 1.1 2 2.2 2.5C10.7 7.8 11.2 5.2 12 3z"/>',
  caminhao: '<path d="M2.5 7h12v10h-12zM14.5 11h4l3 3.5V17h-7"/><circle cx="7" cy="19" r="1.8"/><circle cx="17.5" cy="19" r="1.8"/>',
  termometro: '<path d="M10 4a2 2 0 0 1 4 0v9.3a4.5 4.5 0 1 1-4 0z"/><circle cx="12" cy="17.5" r="2" fill="currentColor" stroke="none"/>',
  celular: '<rect x="7.5" y="2.5" width="9" height="19" rx="2"/><path d="M11 18.5h2"/>',
  etiqueta: '<path d="M3.5 3.5H12l8.5 8.5-8.5 8.5L3.5 12z"/><circle cx="8" cy="8" r="1.6"/>',
  megafone: '<path d="M7 10.5L18 5.5v13L7 15M7 10.5H4v4.5h3M7 15v4a2 2 0 0 0 4 0v-3"/>',
  pilula: '<rect x="4" y="8.5" width="16" height="7" rx="3.5" transform="rotate(-45 12 12)"/><path d="M9.2 9.2l5.6 5.6"/>',
  sacola: '<path d="M5.5 8h13l-1 12.5h-11z"/><path d="M9 10.5V6.5a3 3 0 0 1 6 0v4"/>',
  cruzMedica: '<circle cx="12" cy="12" r="8.5"/><path d="M12 8v8M8 12h8"/>',
  globo: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5a14.5 14.5 0 0 1 0 17M12 3.5a14.5 14.5 0 0 0 0 17"/>',
  formatura: '<path d="M12 5L2.5 9.5 12 14l9.5-4.5z"/><path d="M6.5 11.5V16c0 1.7 2.5 3 5.5 3s5.5-1.3 5.5-3v-4.5M21.5 9.5V15"/>',
  colete: '<path d="M9 3.5L5 6l2 4v10.5h10V10l2-4-4-2.5a3 3 0 0 1-6 0z"/><path d="M7 14.5h10M12 9v11.5"/>',
  ampulheta: '<path d="M7 3h10M7 21h10M8.5 3.5c0 4.8 7 5.3 7 8.5s-7 3.7-7 8.5M15.5 3.5c0 4.8-7 5.3-7 8.5s7 3.7 7 8.5"/>',
  explosao: '<path fill="currentColor" stroke="none" d="M12 2l2 6 5-3.5L17.5 10 22 12l-4.5 2L19 19.5 14 17l-2 5-2-5-5 2.5L6.5 14 2 12l4.5-2L5 4.5 10 8z"/>',
  valvula: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="2.6"/><path d="M12 3.5v6M12 14.5v6M3.5 12h6M14.5 12h6M6 6l4.2 4.2M13.8 13.8L18 18M18 6l-4.2 4.2M10.2 13.8L6 18"/>',
  martelo: '<path d="M14.5 3.5l6 6-2.8 2.8-6-6z"/><path d="M11.2 9.2L3.8 16.6a2 2 0 0 0 2.8 2.8L14 12"/>',
  muda: '<path d="M12 21v-8"/><path d="M12 13c0-3.5-2.8-5.5-7-5.5 0 4.2 2 7 7 5.5zM12 11c0-3.5 2.8-5.5 7-5.5 0 4.2-2 7-7 5.5z"/>',
  biofeedback: '<rect x="5" y="7" width="14" height="12" rx="2"/><path d="M9 7L7 3.5M7.5 13h2l1.5-3 2.5 5 1.5-2h1.5"/>',
  tenda: '<path d="M4 20.5V10.5l8-6 8 6v10"/><path d="M4 10.5h16M10 20.5v-5h4v5M12 4.5V2.5h3.5"/>',
  microscopio: '<path d="M10.5 3h3M12 3v6.5M12 9.5L7.5 16.5M5 20.5h14M8.5 16.5h6l1 4"/>',
  roleta: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="2.2"/><path d="M12 3.5v6.3M12 14.2v6.3M3.5 12h6.3M14.2 12h6.3M6 6l4.4 4.4M13.6 13.6L18 18M18 6l-4.4 4.4M10.4 13.6L6 18"/>',
  voce: '<circle cx="12" cy="7.5" r="3.6"/><path d="M5.5 20.5c.7-3.6 3.3-5.3 6.5-5.3s5.8 1.7 6.5 5.3"/><path fill="currentColor" stroke="none" d="M18.6 3.2l.8 1.7 1.9.3-1.4 1.3.4 1.9-1.7-.9-1.7.9.4-1.9-1.4-1.3 1.9-.3z"/>',
  luvas: '<path d="M8 21v-8.5a3.5 3.5 0 0 1 7 0V9a2 2 0 0 1 4 0v5.5a6.5 6.5 0 0 1-6.5 6.5z"/><path d="M8 17.5h11M11.5 8V5.5"/>',
  capacete: '<path d="M4 16.5a8 8 0 0 1 6-7.7V6h4v2.3a8 8 0 0 1 6 8.2z"/><path d="M2.5 19.5h19"/><circle cx="12" cy="12.5" r="1.8"/><path d="M12 14.3v2.2"/>',
  exoesqueleto: '<circle cx="12" cy="4.5" r="2.2"/><path d="M12 6.7v6M12 9.5L6.5 12M12 9.5l5.5 2.5M12 12.7L8.5 20M12 12.7l3.5 7.3"/><path d="M5 12.5l-1.5 4M19 12.5l1.5 4M7 20.5h3M14 20.5h3"/>',
  patinete: '<path d="M4 20.5h11M15 20.5L18.5 8M16.5 5.5h4M18.5 8l-2.5.5"/><circle cx="5.5" cy="20.5" r="1.7"/><circle cx="18" cy="20.5" r="1.7"/>',
  ceo: '<path d="M8.5 3.5L12 7l3.5-3.5L19 6l-2 14.5H7L5 6z"/><path d="M12 7l-1.6 3L12 18l1.6-8z"/>',
  tablet: '<rect x="6" y="3" width="12" height="18" rx="2"/><path d="M10.5 18h3M9.5 8h5M9.5 11.5h3.5"/>',
  maleta: '<rect x="3.5" y="8" width="17" height="12" rx="2"/><path d="M9 8V6a3 3 0 0 1 6 0v2M3.5 13.5h17M12 12v3"/>',
  curso: '<path d="M12 5L2.5 9.5 12 14l9.5-4.5z"/><path d="M6.5 11.5V16c0 1.7 2.5 3 5.5 3s5.5-1.3 5.5-3v-4.5M21.5 9.5V15"/><path d="M17.5 17.5l1.8 1.8 3.2-3.6"/>',
  forca: '<path d="M7 10V6.5a2 2 0 0 1 4 0V10M11 10V5a2 2 0 0 1 4 0v6.5c0 5-2.5 9.5-7.5 9.5A6.5 6.5 0 0 1 2 14.5V13a2.5 2.5 0 0 1 5-1.6"/>',
  agilidade: '<path d="M4 7h9M2.5 12h11M5 17h8"/><path d="M15.5 5l6 7-6 7"/>',
  tecnica: '<circle cx="12" cy="12" r="3"/><path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3M5.5 5.5l2.1 2.1M16.4 16.4l2.1 2.1M18.5 5.5l-2.1 2.1M7.6 16.4l-2.1 2.1"/>',
  carisma: '<path d="M4 11.5a8 8 0 1 1 2.3 5.7L4 21l.9-3.4A8 8 0 0 1 4 11.5z"/><path d="M8.5 10h7M8.5 13.5h4.5"/>',
  talento: '<path d="M12 21v-7"/><circle cx="12" cy="10" r="3"/><circle cx="5.5" cy="14.5" r="2.4"/><circle cx="18.5" cy="14.5" r="2.4"/><path d="M10 12.5L7 13M14 12.5l3 .5"/>',
  chefe: '<path d="M4 19h16M5 19L3.5 8l6 4L12 5l2.5 7 6-4L19 19z"/><circle cx="12" cy="15.5" r="1.6"/>',
  historia: '<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11M9 8h6"/>',
  exportacao: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5a14.5 14.5 0 0 1 0 17M12 3.5a14.5 14.5 0 0 0 0 17"/><path d="M16.5 5.5l3-2M19.5 3.5v3h-3"/>'
};
function iconeSVG(nome, classe) {
  return '<svg class="ic' + (classe ? ' ' + classe : '') + '" width="18" height="18" viewBox="0 0 24 24" fill="none" ' +
    'stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" ' +
    'aria-hidden="true" focusable="false">' + (ICONES[nome] || ICONES.engrenagem) + '</svg>';
}

/* ---------- especialidades de manutenção (v6) ----------
   tipo da OS = especialidade de quem atende: 'eletrica' | 'mecanica' | 'software'.
   Salário/min = GRAUS_MANUTENTOR[grau].salario × multSalario, arredondado
   (GRAUS_MANUTENTOR fica no fim do arquivo, como antes: salarioManutentor()
   só é chamado depois do load, então a ordem não quebra nada). */
const ESPECIALIDADES = {
  eletrica: { tipo: 'eletrica', melhoriaId: 'eletricista', nome: 'Eletricista',
    plural: 'Eletricistas', titulo: 'Elétrica', icone: 'raio', multSalario: 1.0,
    classe: 'esp-eletrica', artigo: 'um eletricista',
    resumo: 'curto-circuito, disjuntor, sensor, motor, inversor',
    falhas: ['curto-circuito no painel', 'disjuntor desarmando', 'sensor sem sinal',
      'motor não parte', 'inversor em falha'] },
  mecanica: { tipo: 'mecanica', melhoriaId: 'mecanico', nome: 'Mecânico',
    plural: 'Mecânicos', titulo: 'Mecânica', icone: 'chave', multSalario: 0.95,
    classe: 'esp-mecanica', artigo: 'um mecânico',
    resumo: 'esteira travada, rolamento, correia, vazamento, injetora',
    falhas: ['esteira travada', 'rolamento ruidoso', 'correia desalinhada',
      'vazamento', 'peça mecânica travada'] },
  software: { tipo: 'software', melhoriaId: 'programador', nome: 'Programador de automação',
    plural: 'Programadores de automação', titulo: 'Software / automação', icone: 'codigo',
    multSalario: 1.35, classe: 'esp-software', artigo: 'um programador de automação',
    resumo: 'erro de programa, IHM travada, rede Profinet, robô descalibrado',
    falhas: ['erro de programa', 'IHM travada', 'rede Profinet caindo',
      'robô descalibrado', 'PLC em stop'] }
};
const ORDEM_ESPECIALIDADES = ['eletrica', 'mecanica', 'software'];
const ESPECIALIDADE_POR_MELHORIA = {};
ORDEM_ESPECIALIDADES.forEach(t => { ESPECIALIDADE_POR_MELHORIA[ESPECIALIDADES[t].melhoriaId] = t; });
function especialidadeInfo(tipo) { return ESPECIALIDADES[tipo] || ESPECIALIDADES.eletrica; }
function salarioManutentor(m) {
  const grau = GRAUS_MANUTENTOR[Math.max(0, Math.min(4, (m && m.grau) || 0))];
  return Math.round(grau.salario * especialidadeInfo(m && m.especialidade).multSalario);
}
/* Falhas coerentes por máquina (tipo -> textos); máquina fora do mapa cai no
   catálogo genérico da especialidade sorteada. Pesos = chance de cada tipo. */
const FALHAS_POR_MAQUINA = {
  injetora: { pesos: { mecanica: 5, eletrica: 3, software: 2 }, falhas: {
    mecanica: ['vazamento de silicone na injetora', 'molde da injetora travado', 'bico da injetora entupido'],
    eletrica: ['resistência da injetora queimada', 'disjuntor da injetora desarmando', 'sensor de temperatura sem sinal'],
    software: ['erro de programa no ciclo da injetora', 'IHM da injetora travada'] } },
  esteira: { pesos: { mecanica: 5, eletrica: 3, software: 1 }, falhas: {
    mecanica: ['esteira travada', 'correia da esteira desalinhada', 'rolamento da esteira ruidoso'],
    eletrica: ['motor da esteira não parte', 'inversor da esteira em falha', 'sensor da esteira sem sinal'],
    software: ['erro de programa da esteira'] } },
  roboSoldaPlaca: { pesos: { software: 4, eletrica: 3, mecanica: 2 }, falhas: {
    software: ['robô de solda descalibrado', 'erro de programa no robô de solda', 'rede Profinet caindo no robô de solda'],
    eletrica: ['curto-circuito no robô de solda', 'sensor do robô de solda sem sinal'],
    mecanica: ['rolamento da junta do robô de solda ruidoso', 'ponta de solda travada'] } },
  roboMontagem: { pesos: { software: 4, mecanica: 3, eletrica: 2 }, falhas: {
    software: ['robô de montagem descalibrado', 'erro de programa no robô de montagem', 'IHM do robô de montagem travada'],
    mecanica: ['garra do robô de montagem travada', 'rolamento do robô de montagem ruidoso'],
    eletrica: ['motor do robô de montagem não parte', 'sensor do robô de montagem sem sinal'] } },
  testesQualidade: { pesos: { software: 5, eletrica: 3, mecanica: 1 }, falhas: {
    software: ['IHM dos testes travada', 'erro de programa na calibração', 'rede Profinet caindo nos testes'],
    eletrica: ['sensor de teste sem sinal', 'curto-circuito na bancada de testes'],
    mecanica: ['dispositivo de teste travado'] } },
  roboEmbalagem: { pesos: { mecanica: 4, eletrica: 3, software: 2 }, falhas: {
    mecanica: ['filme da embalagem travado', 'correia da embalagem desalinhada', 'rolamento da embalagem ruidoso'],
    eletrica: ['sensor da embalagem sem sinal', 'motor da embalagem não parte'],
    software: ['erro de programa na embalagem', 'robô de embalagem descalibrado'] } },
  agv: { pesos: { software: 4, eletrica: 3, mecanica: 2 }, falhas: {
    software: ['rede Profinet caindo no AGV', 'erro de programa de navegação do AGV'],
    eletrica: ['sensor do AGV sem sinal', 'motor do AGV não parte', 'disjuntor do AGV desarmando'],
    mecanica: ['roda do AGV travada', 'rolamento do AGV ruidoso'] } },
  alimentador: { pesos: { mecanica: 4, eletrica: 3, software: 1 }, falhas: {
    mecanica: ['alimentador travado', 'correia do alimentador desalinhada'],
    eletrica: ['sensor do alimentador sem sinal', 'motor do alimentador não parte'],
    software: ['erro de programa do alimentador'] } },
  salaLimpa: { pesos: { eletrica: 3, mecanica: 3, software: 1 }, falhas: {
    eletrica: ['disjuntor da sala limpa desarmando', 'sensor da sala limpa sem sinal'],
    mecanica: ['vazamento na sala limpa', 'ventilador da sala limpa travado'],
    software: ['IHM da sala limpa travada'] } }
};
const PRIORIDADE_PESO = { critica: 3, alta: 2, normal: 1, baixa: 0 };
const PRIORIDADE_POR_MAQUINA = {
  linhaCompleta: 'critica', fernandaCare: 'critica',
  injetora: 'alta', esteira: 'alta', alimentador: 'alta', expansao: 'alta',
  roboSoldaPlaca: 'normal', roboMontagem: 'normal', salaLimpa: 'normal',
  testesQualidade: 'baixa', roboEmbalagem: 'baixa', agv: 'baixa', galpao: 'baixa'
};

/* ---------- construções (sequenciais, ids combinados com a cena) ---------- */
const CONSTRUCOES = [
  { id: 'galpao', nome: 'Galpão', icone: 'casa', custo: 60, energia: 2, operadores: 1,
    desc: 'Paredes, telhado e piso: a Fernanda Care sai do terreno vazio.' },
  { id: 'injetora', nome: 'Injetora de silicone médico', icone: 'seringa', custo: 150, energia: 6, operadores: 1,
    desc: 'Molda as peças em silicone médico: produto vale bem mais.' },
  { id: 'esteira', nome: 'Esteira transportadora', icone: 'esteira', custo: 300, energia: 3, operadores: 0,
    desc: 'Liga as etapas e leva o produto pronto até a expedição.' },
  { id: 'alimentador', nome: 'Alimentador de componentes', icone: 'alimentador', custo: 450, energia: 2, operadores: 1,
    desc: 'Alimenta a linha sozinho: com a esteira, a planta produz sem você.' },
  { id: 'roboSoldaPlaca', nome: 'Robô de solda de placa', icone: 'bracoRobo', custo: 800, energia: 5, operadores: 1,
    desc: 'Braço industrial soldando a placa eletrônica do biofeedback.' },
  { id: 'salaLimpa', nome: 'Sala limpa', icone: 'brilho', custo: 1200, energia: 8, operadores: 2,
    desc: 'Ambiente controlado: refugo cai pela metade, qualidade sobe.' },
  { id: 'roboMontagem', nome: 'Robô de montagem precisa', icone: 'robo', custo: 1800, energia: 5, operadores: 1,
    desc: 'Monta sensor, eletrodos e acabamento com precisão milimétrica.' },
  { id: 'testesQualidade', nome: 'Testes e calibração', icone: 'lupa', custo: 2600, energia: 4, operadores: 1,
    desc: 'Calibra o biofeedback e testa cada unidade: refugo quase zero.' },
  { id: 'roboEmbalagem', nome: 'Robô de embalagem', icone: 'caixa', custo: 3400, energia: 4, operadores: 1,
    desc: 'Embala, rotula e despacha para as clínicas parceiras.' },
  { id: 'agv', nome: 'AGV autônomo', icone: 'carrinho', custo: 5000, energia: 3, operadores: 1,
    desc: 'Veículo guiado leva lotes de até 5 produtos pra expedição.' },
  { id: 'expansao', nome: 'Expansão da planta', icone: 'fabrica', custo: 7500, energia: 10, operadores: 3,
    desc: 'Segundo pavilhão: a linha inteira anda mais rápido. Libera o PLC.' },
  { id: 'linhaCompleta', nome: 'Linha completa', icone: 'brilho', custo: 11000, energia: 12, operadores: 2,
    desc: 'Linha sincronizada de ponta a ponta: produto vale o dobro.' },
  { id: 'fernandaCare', nome: 'Planta Fernanda Care', icone: 'flor', custo: 18000, energia: 20, operadores: 5,
    desc: 'A planta inteira trabalhando pela saúde pélvica: renda automática pesada.' },
  /* v8: longevidade — fases após a planta (a cena recebe os ids em
     estadoVisual.construcoes e desenha fallback genérico se não conhecer) */
  { id: 'centroPD', nome: 'Centro de P&D', icone: 'microscopio', custo: 120000, energia: 14, operadores: 4,
    desc: 'Pesquisa própria: produto vale mais, refugo menor e renda de licenças.' },
  { id: 'planta2', nome: 'Planta 2', icone: 'fabrica', custo: 300000, energia: 26, operadores: 8,
    desc: 'Segunda planta completa: a linha dobra de fôlego e a renda automática cresce.' },
  { id: 'centroExportacao', nome: 'Centro de exportação', icone: 'exportacao', custo: 700000, energia: 18, operadores: 6,
    desc: 'Logística internacional: clínicas de fora comprando Fernanda Care.' },
  { id: 'planta3', nome: 'Planta 3', icone: 'predio', custo: 1600000, energia: 34, operadores: 10,
    desc: 'Terceira planta: escala industrial de verdade, produção e renda em outro patamar.' },
  { id: 'campusFernandaCare', nome: 'Campus Fernanda Care', icone: 'flor', custo: 3500000, energia: 44, operadores: 14,
    desc: 'Campus com treinamento, clínica-escola e produção integrada.' },
  { id: 'hubGlobal', nome: 'Hub global Fernanda Care', icone: 'globo', custo: 8000000, energia: 60, operadores: 18,
    desc: 'Hub mundial da marca: o topo da curva — renda automática colossal.' }
];
const CONSTRUCAO_POR_ID = {};
CONSTRUCOES.forEach(c => { CONSTRUCAO_POR_ID[c.id] = c; });

/* ---------- melhorias repetíveis (E.niveis; construção é E.construcoes) ---------- */
const MELHORIAS = [
  { id: 'mochila', nome: 'Mochila maior', icone: 'mochila', custo: 40, crescimento: 2.0, max: 10, requer: null,
    desc: n => `Carrega ${capacidadeBase(n)} componentes e produtos pela mochila (total atual ${capacidadeTotal()}, com força/exoesqueleto).` },
  { id: 'botas', nome: 'Botas rápidas', icone: 'botas', custo: 35, crescimento: 2.0, max: 8, requer: null,
    desc: () => 'Anda 18% mais rápido pelo terreno e pela planta.' },
  { id: 'ferramentas', nome: 'Ferramentas boas', icone: 'chave', custo: 60, crescimento: 2.2, max: 12, requer: null,
    desc: () => 'Acabamento fino: cada produto vale 40% mais na venda.' },
  { id: 'painelSolar', nome: 'Painel solar', icone: 'sol', custo: 220, crescimento: 2.1, max: 10, requer: 'galpao',
    desc: () => 'Corta R$ 10/min da conta de energia (pode virar crédito).' },
  { id: 'injetoraMaior', nome: 'Injetora maior', icone: 'seringa', custo: 260, crescimento: 2.3, max: 10, requer: 'injetora',
    desc: () => 'A injetora molda o silicone bem mais rápido.' },
  { id: 'eletricista', nome: 'Eletricista', icone: 'raio', custo: 400, crescimento: 2.2, max: 6, requer: 'injetora',
    desc: n => (n <= 1 ? 'Contrata um eletricista: atende as OS elétricas (curto, disjuntor, sensor, motor, inversor).'
                       : 'Mais um eletricista: OS elétricas não ficam na fila.') +
      ' Só ele conserta falha elétrica.' },
  { id: 'mecanico', nome: 'Mecânico', icone: 'chave', custo: 350, crescimento: 2.2, max: 6, requer: 'injetora',
    desc: n => (n <= 1 ? 'Contrata um mecânico: atende as OS mecânicas (esteira travada, rolamento, correia, vazamento, injetora).'
                       : 'Mais um mecânico: OS mecânicas não ficam na fila.') +
      ' Só ele conserta falha mecânica.' },
  { id: 'programador', nome: 'Programador de automação', icone: 'codigo', custo: 650, crescimento: 2.2, max: 6, requer: 'injetora',
    desc: n => (n <= 1 ? 'Contrata um programador de automação: atende as OS de software (erro de programa, IHM travada, rede Profinet, robô descalibrado).'
                       : 'Mais um programador de automação: OS de software não ficam na fila.') +
      ' Só ele conserta falha de software. Salário 35% maior.' },
  { id: 'preventiva', nome: 'Manutenção preventiva', icone: 'calendario', custo: 300, crescimento: 2.2, max: 10, requer: 'injetora',
    desc: () => 'Plano preventivo: as máquinas quebram bem menos.' },
  { id: 'estoquePecas', nome: 'Estoque de peças', icone: 'arquivo', custo: 240, crescimento: 2.1, max: 10, requer: 'injetora',
    desc: () => 'Peça de reposição na prateleira: conserto mais rápido.' },
  { id: 'esteiraVel', nome: 'Esteira rápida', icone: 'esteira', custo: 280, crescimento: 2.2, max: 10, requer: 'esteira',
    desc: () => 'Esteira 15% mais rápida e captura mais produto pra venda.' },
  { id: 'alimentador', nome: 'Alimentador turbo', icone: 'alimentador', custo: 500, crescimento: 2.3, max: 10, requer: 'alimentador',
    desc: () => 'Alimenta a linha com folga: gargalo da entrada some.' },
  { id: 'roboSoldaPlaca', nome: 'Robô de solda rápido', icone: 'bracoRobo', custo: 900, crescimento: 2.4, max: 10, requer: 'roboSoldaPlaca',
    desc: () => 'Solda de placa mais rápida e produto vale +8%.' },
  { id: 'cortinaLuz', nome: 'Cortina de luz', icone: 'alerta', custo: 650, crescimento: 2.3, max: 5, requer: 'roboSoldaPlaca',
    desc: n => n <= 1 ? 'Scanner de segurança: o robô só reduz a velocidade se você chegar perto (sem ela, ele para).'
                     : 'Cortina de luz mais inteligente: reduz ainda menos perto de você.' },
  { id: 'roboMontagem', nome: 'Montagem precisa+', icone: 'robo', custo: 1900, crescimento: 2.4, max: 10, requer: 'roboMontagem',
    desc: () => 'Montagem mais rápida e produto vale +8%.' },
  { id: 'testesQualidade', nome: 'Calibração fina', icone: 'lupa', custo: 2200, crescimento: 2.4, max: 10, requer: 'testesQualidade',
    desc: () => 'Testes mais rápidos, refugo menor e produto vale +6%.' },
  { id: 'roboEmbalagem', nome: 'Embalagem rápida', icone: 'caixa', custo: 2600, crescimento: 2.4, max: 10, requer: 'roboEmbalagem',
    desc: () => 'Embala e despacha mais rápido, capturando mais venda.' },
  { id: 'agv', nome: 'AGV extra', icone: 'carrinho', custo: 4200, crescimento: 2.5, max: 8, requer: 'agv',
    desc: () => 'Mais um AGV rodando: lotes maiores pra expedição.' },
  { id: 'gerador', nome: 'Gerador', icone: 'bateria', custo: 800, crescimento: 2.3, max: 5, requer: 'galpao',
    desc: () => 'Na queda de energia, a planta segue a 70% em vez de parar.' },
  { id: 'nobreak', nome: 'Nobreak industrial', icone: 'plug', custo: 500, crescimento: 2.2, max: 5, requer: 'injetora',
    desc: () => 'Segura a linha a 35% na queda de energia e encurta o apagão.' },
  { id: 'paraRaios', nome: 'Para-raios', icone: 'nuvemRaio', custo: 450, crescimento: 2.2, max: 5, requer: 'galpao',
    desc: () => 'Tempestade quase não atrapalha: produção a 85% em vez de 50%.' },
  { id: 'sprinklers', nome: 'Sprinklers', icone: 'extintor', custo: 700, crescimento: 2.3, max: 5, requer: 'galpao',
    desc: () => 'Incêndio apaga sozinho em segundos, sem parar a planta por muito tempo.' },
  { id: 'plc', nome: 'PLC coordenando tudo', icone: 'cpu', custo: 6000, crescimento: 2.5, max: 8, requer: 'expansao',
    desc: () => 'O cérebro da planta: toda automação rende 35% mais.' },
  { id: 'linhaCompleta', nome: 'Sincronizar linha', icone: 'brilho', custo: 9000, crescimento: 2.6, max: 6, requer: 'linhaCompleta',
    desc: () => 'Linha 25% mais rápida a cada sincronização.' },
  { id: 'fernandaCare', nome: 'Ampliar a Fernanda Care', icone: 'flor', custo: 14000, crescimento: 2.7, max: 6, requer: 'fernandaCare',
    desc: () => 'Mais alas, mais clínicas atendidas: renda automática maior.' },
  { id: 'laboratorioPD', nome: 'Laboratório avançado', icone: 'microscopio', custo: 80000, crescimento: 2.6, max: 10, requer: 'centroPD',
    desc: () => 'Produto vale +10% e o refugo cai um pouco a cada nível.' },
  { id: 'linhaPlanta2', nome: 'Linha da Planta 2+', icone: 'fabrica', custo: 150000, crescimento: 2.6, max: 10, requer: 'planta2',
    desc: () => 'Renda automática +15% a cada nível.' },
  { id: 'logisticaExportacao', nome: 'Logística de exportação', icone: 'caminhao', custo: 300000, crescimento: 2.7, max: 10, requer: 'centroExportacao',
    desc: () => 'Renda automática +15% e captura de venda maior a cada nível.' },
  { id: 'automacaoCampus', nome: 'Automação do campus', icone: 'cpu', custo: 800000, crescimento: 2.8, max: 10, requer: 'campusFernandaCare',
    desc: () => 'O campus inteiro coordenado: automação rende 25% mais por nível.' }
];

function capacidadeBase(nivelMochila) { return 3 + 3 * (nivelMochila || 0); }
function capacidade(nivelMochila) { return capacidadeBase(nivelMochila); } /* legado */
/* Capacidade real de carregar: mochila + exoesqueleto (+6/nível) + Força
   (1 a cada 2 pontos) + bônus de raridade da mochila/exoesqueleto. */
function capacidadeTotal() {
  const rar = (E.rpg && E.rpg.raridades) || {};
  return capacidadeBase(nivel('mochila')) +
    6 * nivelJogador('exoesqueleto') +
    Math.floor(atributo('forca') / 2) +
    [0, 1, 2, 4][rar.mochila || 0] + [0, 2, 4, 7][rar.exoesqueleto || 0];
}


/* ---------- v8: equipamentos do jogador (menu Você) ----------
   Mochila/botas continuam em E.niveis (mesma compra do menu Upgrades, sem
   duplicar); luvas/capacete/exoesqueleto/patinete/ceo vivem em
   E.jogadorEquip. estadoVisual().jogador junta tudo pra cena. */
const JOGADOR_EQUIP = [
  { id: 'mochila', nome: 'Mochila maior', icone: 'mochila', melhoria: true,
    efeito: n => 'Capacidade base ' + capacidadeBase(n) + ' componentes/produtos' },
  { id: 'botas', nome: 'Botas rápidas', icone: 'botas', melhoria: true,
    efeito: n => 'Velocidade +' + (18 * n) + '% pelo terreno (cena)' },
  { id: 'luvas', nome: 'Luvas de precisão', icone: 'luvas', custo: 120, crescimento: 2.1, max: 8, requer: null,
    efeito: n => 'Chance de pegar +1 extra: ' + Math.round(Math.min(60, 8 * n)) + '% (pega/entrega mais rápido)' },
  { id: 'capacete', nome: 'Capacete com lanterna', icone: 'capacete', custo: 300, crescimento: 2.2, max: 6, requer: 'galpao',
    efeito: n => 'Refugo −' + (0.15 * n).toFixed(2).replace('.', ',') + '% e +' + (5 * n) + 's no puzzle de quebra grande' },
  { id: 'exoesqueleto', nome: 'Exoesqueleto', icone: 'exoesqueleto', custo: 1500, crescimento: 2.4, max: 6, requer: 'injetora',
    efeito: n => 'Capacidade +' + (6 * n) + ' (carrega lotes grandes de uma vez)' },
  { id: 'patinete', nome: 'Patinete / empilhadeira própria', icone: 'patinete', custo: 800, crescimento: 2.3, max: 6, requer: 'esteira',
    efeito: n => 'Deslocamento bem mais rápido (cena) e venda manual +' + (3 * n) + '%' },
  { id: 'ceo', nome: 'Uniforme de gerente sênior', icone: 'ceo', custo: 4000, crescimento: 2.5, max: 5, requer: 'salaLimpa',
    efeito: n => 'Valor do produto +' + (4 * n) + '% e bônus de contrato +' + (5 * n) + '% (presença de gerente que a Fernanda, CEO, aprovou)' },
  { id: 'veiculo', nome: 'Veículo de entrega', icone: 'caminhao', custo: 6000, crescimento: 4, max: 2, requer: 'esteira',
    efeito: n => n === 0 ? 'Sem veículo: entregas na mão'
      : n === 1 ? 'Van: venda na clínica (mapa) +15% e entregas de contrato bem maiores'
      : 'Caminhão: venda na clínica (mapa) +30% e lotes enormes de contrato' }
];
const JOGADOR_EQUIP_POR_ID = {};
JOGADOR_EQUIP.forEach(d => { JOGADOR_EQUIP_POR_ID[d.id] = d; });
function nivelJogador(id) {
  if (id === 'mochila' || id === 'botas') return nivel(id);
  return (E.jogadorEquip && E.jogadorEquip[id]) || 0;
}
function melhoriaPorId(id) { return MELHORIAS.find(m => m.id === id) || null; }
function custoEquipJogador(def) {
  if (def.melhoria) return custoDe(melhoriaPorId(def.id));
  return Math.ceil(def.custo * Math.pow(def.crescimento, nivelJogador(def.id)));
}
function maxEquipJogador(def) {
  return def.melhoria ? melhoriaPorId(def.id).max : def.max;
}
function equipJogadorLiberado(def) {
  if (def.melhoria) return melhoriaLiberada(melhoriaPorId(def.id));
  return !def.requer || construida(def.requer);
}

/* ---------- v8: evoluções por funcionário (menu Equipe/OS) ---------- */
const EQUIP_EQUIPE = [
  { id: 'ferramentas', nome: 'Ferramentas melhores', icone: 'chave', custo: 250, crescimento: 2.1, max: 8,
    efeito: n => 'Conserto +' + (7 * n) + '% mais rápido' },
  { id: 'tablet', nome: 'Tablet de manutenção', icone: 'tablet', custo: 400, crescimento: 2.2, max: 6,
    efeito: n => 'XP de conserto +' + (15 * n) + '% (OS e histórico na mão)' },
  { id: 'curso', nome: 'Curso / treinamento', icone: 'curso', custo: 600, crescimento: 2.3, max: 6,
    efeito: n => 'Qualidade da equipe sobe (refugo menor) e XP +' + (10 * n) + '%' },
  { id: 'epi', nome: 'EPI premium', icone: 'colete', custo: 200, crescimento: 2.0, max: 6,
    efeito: n => 'Segurança e foco: qualidade sobe e XP +' + (5 * n) + '%' },
  { id: 'patinete', nome: 'Patinete interno', icone: 'patinete', custo: 500, crescimento: 2.2, max: 5,
    efeito: n => 'Chega na máquina +' + (5 * n) + '% mais rápido (cena)' },
  { id: 'maleta', nome: 'Maleta profissional', icone: 'maleta', custo: 350, crescimento: 2.15, max: 6,
    efeito: n => 'Conserto +' + (3 * n) + '% e qualidade da equipe sobe' }
];
const EQUIP_EQUIPE_POR_ID = {};
EQUIP_EQUIPE.forEach(d => { EQUIP_EQUIPE_POR_ID[d.id] = d; });
const NOMES_EQUIPE = ['Ana', 'Bruno', 'Carla', 'Diego', 'Elisa', 'Fábio', 'Gabi', 'Heitor',
  'Igor', 'Júlia', 'Kaique', 'Lara', 'Marcos', 'Nina', 'Otávio', 'Paula', 'Rafa', 'Sara'];
function equipamentosZerados() {
  const o = {}; EQUIP_EQUIPE.forEach(d => { o[d.id] = 0; }); return o;
}
function nivelEquipEquipe(m, id) {
  return (m && m.equipamentos && m.equipamentos[id]) || 0;
}
function custoEquipEquipe(def, m) {
  return Math.ceil(def.custo * Math.pow(def.crescimento, nivelEquipEquipe(m, def.id)));
}
/* Multiplicadores reais do funcionário (economia + cena via estadoVisual):
   velocidade = conserto/deslocamento; qualidade = redução de refugo da
   equipe; xp = XP creditado por conserto. Raridade soma um bônus pequeno. */
function multEquipe(m) {
  const rar = (m && m.raridades) || {};
  const somaRar = EQUIP_EQUIPE.reduce((s, d) => s + (rar[d.id] || 0), 0);
  return {
    velocidade: 1 + 0.07 * nivelEquipEquipe(m, 'ferramentas') +
      0.05 * nivelEquipEquipe(m, 'patinete') + 0.03 * nivelEquipEquipe(m, 'maleta') +
      0.02 * somaRar,
    qualidade: 0.004 * nivelEquipEquipe(m, 'curso') +
      0.003 * nivelEquipEquipe(m, 'maleta') + 0.002 * nivelEquipEquipe(m, 'epi') +
      0.001 * somaRar,
    xp: 1 + 0.15 * nivelEquipEquipe(m, 'tablet') +
      0.10 * nivelEquipEquipe(m, 'curso') + 0.05 * nivelEquipEquipe(m, 'epi') +
      (talento('liderNato') ? 0.25 : 0)
  };
}
function qualidadeEquipeTotal() {
  if (!E.manutentores.length) return 0;
  const media = E.manutentores.reduce((s, m) => s + multEquipe(m).qualidade, 0) /
    E.manutentores.length;
  return Math.min(0.012, media);
}

/* ---------- v8 RPG: raridades, atributos, talentos ---------- */
const RARIDADES = [
  { nome: 'Comum', classe: 'rar-comum' }, { nome: 'Raro', classe: 'rar-raro' },
  { nome: 'Épico', classe: 'rar-epico' }, { nome: 'Lendário', classe: 'rar-lendario' }
];
function raridadeJogador(id) {
  return (E.rpg && E.rpg.raridades && E.rpg.raridades[id]) || 0;
}
function raridadeEquipe(m, id) {
  return (m && m.raridades && m.raridades[id]) || 0;
}
function custoRefinar(nivelAtual, raridade) {
  return Math.ceil(400 * Math.pow(raridade + 1, 2) * (1 + 0.3 * nivelAtual));
}
const ATRIBUTOS = [
  { id: 'forca', nome: 'Força', icone: 'forca',
    desc: n => 'Capacidade +' + Math.floor(n / 2) + ' (1 a cada 2 pontos) e venda manual +' + n + '%' },
  { id: 'agilidade', nome: 'Agilidade', icone: 'agilidade',
    desc: n => 'Velocidade +' + (2 * n) + '% (cena) e entrega manual mais rápida' },
  { id: 'tecnica', nome: 'Técnica', icone: 'tecnica',
    desc: n => 'Puzzle +' + (2 * n) + 's, chance de pegar extra e bônus de conserto manual' },
  { id: 'carisma', nome: 'Carisma', icone: 'carisma',
    desc: n => 'Valor do produto +' + n + '% e bônus de contrato +' + (2 * n) + '%' }
];
function atributo(id) {
  return (E.rpg && E.rpg.atributos && E.rpg.atributos[id]) || 0;
}
const TALENTOS = [
  { id: 'maosDeOuro', nome: 'Mãos de Ouro', icone: 'moeda', pontos: 2,
    reqTxt: 'Sidney nível 5', req: () => E.rpg.nivel >= 5,
    desc: 'Valor do produto +10% permanente.' },
  { id: 'olhoClinico', nome: 'Olho Clínico', icone: 'lupa', pontos: 2,
    reqTxt: 'Técnica 3', req: () => atributo('tecnica') >= 3,
    desc: 'Refugo 20% menor (relativo) em toda a planta.' },
  { id: 'maratonista', nome: 'Maratonista', icone: 'agilidade', pontos: 1,
    reqTxt: 'Agilidade 3', req: () => atributo('agilidade') >= 3,
    desc: 'Entrega manual 50% mais rápida (contratos e pedidos).' },
  { id: 'negociador', nome: 'Negociador', icone: 'contrato', pontos: 2,
    reqTxt: 'Carisma 3', req: () => atributo('carisma') >= 3,
    desc: 'Bônus de contrato +15%.' },
  { id: 'liderNato', nome: 'Líder Nato', icone: 'equipe', pontos: 3,
    reqTxt: 'Sidney nível 8 e Mãos de Ouro', req: () => E.rpg.nivel >= 8 && talento('maosDeOuro'),
    desc: 'Equipe ganha +25% de XP em cada conserto.' },
  { id: 'engenheiroChefe', nome: 'Engenheiro-Chefe', icone: 'construcao', pontos: 3,
    reqTxt: 'Técnica 6 e Olho Clínico', req: () => atributo('tecnica') >= 6 && talento('olhoClinico'),
    desc: 'Bônus do puzzle de quebra grande +50% e XP do Sidney em conserto dobrado.' }
];
function talento(id) {
  return !!(E.rpg && E.rpg.talentos && E.rpg.talentos[id]);
}
function xpSidneyParaNivel(n) { return Math.round(80 * Math.pow(n, 1.5)); }
function ganharXPSidney(qtd) {
  if (!E.rpg || !(qtd > 0)) return;
  E.rpg.xp += qtd;
  while (E.rpg.xp >= xpSidneyParaNivel(E.rpg.nivel)) {
    E.rpg.xp -= xpSidneyParaNivel(E.rpg.nivel);
    E.rpg.nivel++;
    E.rpg.pontos += 2;
    toast('Sidney subiu pro nível ' + E.rpg.nivel + '! +2 pontos de habilidade no menu Você.');
    flutuante('Sidney Nv ' + E.rpg.nivel + '!');
    tocarSom('conquista');
    vibrar(70);
  }
}
/* Drop de raridade (baú, pedido urgente, chefe): sobe a raridade de um
   equipamento que já existe (seu ou da equipe). Devolve o texto do prêmio. */
function sortearRaridade() {
  const candidatos = [];
  JOGADOR_EQUIP.forEach(d => {
    if (nivelJogador(d.id) > 0 && raridadeJogador(d.id) < 3) {
      candidatos.push({ dono: 'jogador', id: d.id, nome: d.nome });
    }
  });
  E.manutentores.forEach((m, i) => {
    EQUIP_EQUIPE.forEach(d => {
      if (nivelEquipEquipe(m, d.id) > 0 && raridadeEquipe(m, d.id) < 3) {
        candidatos.push({ dono: i, id: d.id, nome: d.nome + ' de ' + nomeManutentor(i) });
      }
    });
  });
  if (!candidatos.length) return null;
  const c = candidatos[Math.floor(Math.random() * candidatos.length)];
  if (c.dono === 'jogador') E.rpg.raridades[c.id]++;
  else E.manutentores[c.dono].raridades[c.id]++;
  const nova = c.dono === 'jogador' ? raridadeJogador(c.id)
    : raridadeEquipe(E.manutentores[c.dono], c.id);
  return c.nome + ' virou ' + RARIDADES[nova].nome + '!';
}

/* ---------- estações do ano suecas (data real) ---------- */
function estacaoAtual(data) {
  const mes = (data || new Date()).getMonth(); /* 0=jan */
  if (mes === 11 || mes <= 1) return { id: 'inverno', nome: 'Inverno sueco',
    desc: 'Neve: entregas manuais 15% mais lentas e demanda −3%.' };
  if (mes <= 4) return { id: 'primavera', nome: 'Primavera sueca',
    desc: 'Fornecedor com 20% de desconto no mapa da cidade.' };
  if (mes <= 7) return { id: 'verao', nome: 'Verão sueco',
    desc: 'Dias longos: demanda das clínicas +8% no valor do produto.' };
  return { id: 'outono', nome: 'Outono sueco',
    desc: 'Folhas caindo: ritmo normal, bom pra organizar a planta.' };
}
function multEstacaoValor() {
  const e = estacaoAtual().id;
  return e === 'verao' ? 1.08 : e === 'inverno' ? 0.97 : 1;
}

/* ---------- v8: prestígio com bônus que mudam o jogo ---------- */
function descontoObra() { return E.prestigios >= 4 ? 0.20 : E.prestigios >= 1 ? 0.10 : 0; }
function custoObra(obra) { return Math.ceil(obra.custo * (1 - descontoObra())); }
function offlineCapSeg() { return (E.prestigios >= 3 ? 12 : 8) * 3600; }

/* ---------- escritório físico ----------
   Evoluções do personagem (equipamentos, atributos, talentos) só dentro do
   escritório no mundo 3D. CONTRATO COM A CENA: ao entrar/sair da área do
   escritório (e, se quiser, periodicamente com a distância), a cena chama
     window.JogoCallbacks.noEscritorio(dentro, distancia, angulo)
     dentro=bool; distancia=metros (opcional); angulo=rad p/ seta (opcional)
   (alias: window.Jogo.definirNoEscritorio). Estado inicial: fora.
   Anti-trava: se a cena nunca chamar (ex.: cena antiga/sem 3D), após 90s de
   sessão — ou sem Cena3D — aparece um botão discreto "Já estou no
   escritório" que libera manualmente até a cena dizer o contrário. */
let noEscritorio = false, distanciaEscritorio = null, anguloEscritorio = null;
let cenaAvisouEscritorio = false, escritorioManual = false;
const inicioSessao = Date.now();
function definirNoEscritorio(dentro, distancia, angulo) {
  cenaAvisouEscritorio = true;
  const mudou = !!dentro !== noEscritorio;
  noEscritorio = !!dentro;
  if (noEscritorio) escritorioManual = false;
  distanciaEscritorio = (typeof distancia === 'number' && isFinite(distancia))
    ? Math.max(0, distancia) : distanciaEscritorio;
  anguloEscritorio = (typeof angulo === 'number' && isFinite(angulo)) ? angulo : anguloEscritorio;
  if (mudou) {
    toast(noEscritorio
      ? 'Você entrou no escritório da Fernanda (CEO): evoluções liberadas no menu Você.'
      : 'Você saiu do escritório da Fernanda.');
    if (noEscritorio) tocarSom('clique');
    if (!$('loja').hidden && painelAtual === 'voce') atualizarLoja();
  }
}
window.JogoCallbacks = { noEscritorio: definirNoEscritorio };
window.Jogo = { definirNoEscritorio };
function podeEvoluirPersonagem() { return noEscritorio || escritorioManual; }
function mostrarFallbackEscritorio() {
  return !cenaAvisouEscritorio && !podeEvoluirPersonagem() &&
    (!window.Cena3D || Date.now() - inicioSessao > 90000);
}
function nivelEscritorio() {
  if (construida('campusFernandaCare')) return 4;
  if (construida('fernandaCare')) return 3;
  if (construida('expansao') || construida('salaLimpa')) return 2;
  if (construida('galpao')) return 1;
  return 0;
}

/* ---------- estado ---------- */
let E = estadoNovo();
function estadoNovo() {
  return {
    grana: 0, carregando: 0, chapas: 0, /* chapas = componentes (campo da cena) */
    construcoes: {}, niveis: {},
    totalGanho: 0, totalGanhoCiclo: 0, totalPecas: 0, totalCompras: 0,
    totalComponentes: 0, totalConstrucoes: 0, tempoJogado: 0,
    quebras: 0, consertos: 0, puzzlesResolvidos: 0, carinhos: 0, pedidosUrgentes: 0,
    missaoAtual: 0, conquistas: {}, bausColetados: {},
    diarias: null, streak: { ultimoDia: '', sequencia: 0 },
    xp: 0, nivelEmpresa: 1,
    prestigio: 0, prestigios: 0, /* prestigio = chips permanentes */
    recompensasPendentes: [],
    evento: null, proximoEvento: 0,
    eventoAleatorio: null, proximoEventoAleatorio: 0,
    eventosResolvidos: 0, eventosOcorridos: 0,
    reputacao: 1, certificacao: false, contratoAtivo: null,
    contratosConcluidos: 0, contratosFalhados: 0, contratosRecusados: {},
    produtoNivel: 0, pesquisa: null, campanhas: {}, parceriaNivel: 0,
    marketingAte: 0, marketingMult: 1,
    divida: 0, jurosExtra: 0, parcelasAtrasadas: 0,
    manutentores: [], /* [{nome, especialidade, grau:0..4, xp, consertos,
                           equipamentos:{ferramentas,tablet,curso,epi,patinete,maleta},
                           raridades:{...mesmas chaves, 0..3}}] */
    ordensServico: [], /* OS abertas: [{numero, maquinaId, maquinaNome, tipo, falha, prioridade,
                           abertaEm, status:'aguardando'|'atribuida'|'em atendimento',
                           responsavelIndice (índice em manutentores ou null)}] */
    osHistorico: [], /* OS concluídas (status 'concluida', fechadaEm, resolucao), máx. 30 */
    osProximoNumero: 1,
    buffRavenaAte: 0, buffRavenaMult: 1.5, buffRoletaAte: 0,
    /* v8: equipamentos do jogador (mochila/botas seguem em E.niveis) */
    jogadorEquip: { luvas: 0, capacete: 0, exoesqueleto: 0, patinete: 0, ceo: 0, veiculo: 0 },
    /* v8 RPG: Sidney (nível/XP/atributos/talentos/raridades) — fica no prestígio */
    rpg: { nivel: 1, xp: 0, pontos: 0,
      atributos: { forca: 0, agilidade: 0, tecnica: 0, carisma: 0 },
      talentos: {},
      raridades: { mochila: 0, botas: 0, luvas: 0, capacete: 0,
        exoesqueleto: 0, patinete: 0, ceo: 0, veiculo: 0 } },
    historia: { capitulo: 0 }, /* cadeia narrativa (menu Missões) */
    colecionaveis: {}, /* escritório: troféus/colecionáveis achados */
    acessibilidade: { fonte: 0, reduzirAnimacoes: false, daltonismo: false },
    boss: null, proximoBoss: 0, bossesVencidos: 0, /* chefes de evento */
    som: true, ambiente: false, tutorial: 0, ultimo: Date.now(),
    saveVersao: 12, qualidadeGrafica: 'auto' /* auto|alta|economia (v12) */
  };
}
function nivel(id) { return E.niveis[id] || 0; }
function construida(id) { return !!E.construcoes[id]; }
function qtdConstrucoes() { return CONSTRUCOES.filter(c => construida(c.id)).length; }
function proximaConstrucao() { return CONSTRUCOES.find(c => !construida(c.id)) || null; }
function faseNome() {
  const n = qtdConstrucoes();
  if (n === 0) return 'Fase 0 · Terreno vazio';
  return 'Fase ' + n + ' · ' + CONSTRUCOES[n - 1].nome;
}

/* ---------- economia ---------- */
function buffMult() {
  let m = 1;
  const agora = Date.now();
  if (agora < E.buffRavenaAte) m *= (E.buffRavenaMult || 1.5);
  if (agora < E.buffRoletaAte) m *= 2;
  return m;
}
function multEtapas() {
  let m = 1;
  if (construida('galpao')) m += 0.10;
  if (construida('injetora')) m += 0.35;
  if (construida('roboSoldaPlaca')) m += 0.45;
  if (construida('salaLimpa')) m += 0.30;
  if (construida('roboMontagem')) m += 0.45;
  if (construida('testesQualidade')) m += 0.35;
  if (construida('roboEmbalagem')) m += 0.25;
  if (construida('expansao')) m += 0.20;
  if (construida('fernandaCare')) m += 0.50;
  if (construida('centroPD')) m += 0.35;
  if (construida('planta2')) m += 0.50;
  if (construida('centroExportacao')) m += 0.40;
  if (construida('planta3')) m += 0.60;
  if (construida('campusFernandaCare')) m += 0.80;
  if (construida('hubGlobal')) m += 1.20;
  m += 0.08 * nivel('roboSoldaPlaca') + 0.08 * nivel('roboMontagem') + 0.06 * nivel('testesQualidade') +
    0.10 * nivel('laboratorioPD');
  if (construida('linhaCompleta')) m *= 2;
  return m;
}
function valorPeca() {
  let precoEvento = 1;
  if (eventoAtivo('faltaMateriaPrima') || eventoAtivo('greveFornecedor')) precoEvento = 1.3;
  if (eventoAtivo('demandaViral')) precoEvento = 1.5;
  if (eventoAtivo('guerraPreco')) precoEvento = E.eventoAleatorio.baixouPreco ? 0.85 : 0.7;
  return 8 * Math.pow(1.4, nivel('ferramentas')) * multEtapas() *
    (1 + 0.10 * E.prestigio) * (1 + 0.04 * E.reputacao) * produtoMult() *
    (1 + 0.08 * E.parceriaNivel) *
    /* v8: uniforme de gerente sênior (id ceo legado) + Carisma + Mãos de Ouro */
    (1 + 0.04 * nivelJogador('ceo') + 0.01 * atributo('carisma') +
      0.02 * raridadeJogador('ceo')) * (talento('maosDeOuro') ? 1.10 : 1) *
    (Date.now() < E.marketingAte ? E.marketingMult : 1) * buffMult() * precoEvento *
    multEstacaoValor();
}
function multAutomacao() { return 1 + 0.35 * nivel('plc') + 0.25 * nivel('automacaoCampus'); }
function refugo() {
  let r = 0.12;
  if (construida('salaLimpa')) r = 0.06;
  if (construida('testesQualidade')) r = 0.025;
  r -= 0.003 * nivel('testesQualidade') + 0.002 * nivel('preventiva') +
    0.0015 * nivelJogador('capacete') + qualidadeEquipeTotal() +
    0.002 * nivel('laboratorioPD');
  if (construida('centroPD')) r -= 0.004;
  if (talento('olhoClinico')) r *= 0.8;
  return Math.max(0.003, r);
}
function turno() {
  const h = new Date().getHours();
  if (h >= 6 && h < 18) return { nome: 'Turno do dia', mult: 1 };
  if (h >= 18 && h < 22) return { nome: 'Turno da tarde', mult: 1.1 };
  return operadores() >= 3
    ? { nome: 'Turno da noite (+25%)', mult: 1.25 }
    : { nome: 'Noite sem equipe', mult: 0.85 };
}
function operadores() {
  return CONSTRUCOES.reduce((s, c) => s + (construida(c.id) ? c.operadores : 0), 0);
}
function energiaPorMinuto() {
  const bruta = CONSTRUCOES.reduce((s, c) => s + (construida(c.id) ? c.energia : 0), 0);
  return Math.max(-20, bruta - 10 * nivel('painelSolar')); /* negativo = crédito solar */
}
function salariosPorMinuto() {
  garantirManutentores();
  /* salário por grau × multiplicador da especialidade (arredondado) */
  return operadores() * 2 + E.manutentores.reduce((s, m) => s + salarioManutentor(m), 0);
}
function custosPorMinuto() {
  return energiaPorMinuto() + salariosPorMinuto() + (eventoAtivo('vazamento') ? 18 : 0);
}

/* Peças/segundo teóricas da linha (gargalo entre etapas construídas/manuais). */
function pecasPorSegundo() {
  if (!construida('alimentador')) return 0;
  const etapas = [
    2.6 / (1 + 0.35 * nivel('injetoraMaior') + 0.2 * nivel('alimentador')),
    (construida('roboSoldaPlaca') ? 2.2 : 3.4) / (1 + 0.4 * nivel('roboSoldaPlaca')),
    construida('salaLimpa') ? 1.4 : 2.0,
    (construida('roboMontagem') ? 2.2 : 3.4) / (1 + 0.4 * nivel('roboMontagem')),
    (construida('testesQualidade') ? 1.2 : 1.8) / (1 + 0.35 * nivel('testesQualidade')),
    (construida('roboEmbalagem') ? 1.8 : 2.6) / (1 + 0.35 * nivel('roboEmbalagem'))
  ];
  const gargalo = Math.max.apply(null, etapas);
  const fatorPlantas = 1 + (construida('planta2') ? 0.6 : 0) +
    (construida('planta3') ? 0.9 : 0) + (construida('campusFernandaCare') ? 1.2 : 0) +
    (construida('hubGlobal') ? 1.8 : 0);
  return (1 / gargalo) * (1 + 0.15 * nivel('esteiraVel') + 0.25 * nivel('linhaCompleta') +
    (construida('expansao') ? 0.4 : 0)) * fatorPlantas * (1 - refugo());
}
function captura() {
  let c = 0;
  if (construida('esteira')) c += 0.45 + 0.03 * nivel('esteiraVel');
  if (construida('roboEmbalagem')) c += 0.35 + 0.03 * nivel('roboEmbalagem');
  if (construida('agv')) c += 0.5 + 0.04 * nivel('agv');
  if (construida('centroExportacao')) c += 0.10 + 0.01 * nivel('logisticaExportacao');
  return Math.min(1, c);
}
function rendaPassivaPorSegundo() {
  let base = 0;
  if (construida('fernandaCare')) base += 12 + 18 * nivel('fernandaCare');
  if (construida('centroPD')) base += 10;
  if (construida('planta2')) base += 25;
  if (construida('centroExportacao')) base += 45;
  if (construida('planta3')) base += 80;
  if (construida('campusFernandaCare')) base += 140;
  if (construida('hubGlobal')) base += 240;
  if (!base) return 0;
  return base * (1 + 0.15 * nivel('linhaPlanta2') +
      0.15 * nivel('logisticaExportacao')) * multAutomacao() *
    (1 + 0.10 * E.prestigio) * turno().mult;
}
/* Produção teórica líquida/s (HUD e offline; quebras são aproximação). */
function producaoPorSegundo(ignorarEvento) {
  const multLinha = ignorarEvento ? 1 : eventoMultLinha();
  const multPassiva = ignorarEvento ? 1 : eventoMultPassiva();
  let total = pecasPorSegundo() * valorPeca() * multAutomacao() * captura() * turno().mult * multLinha;
  total += rendaPassivaPorSegundo() * multPassiva;
  return total * bossMultProducao(); /* chefe ativo atrapalha a planta */
}
function producaoLiquidaPorSegundo() {
  return producaoPorSegundo() - Math.max(0, custosPorMinuto()) / 60;
}

/* OEE = disponibilidade × performance × qualidade */
const maquinasQuebradas = {}; /* nome -> timestamp (só sessão; cena é a fonte) */
function oee() {
  const quebradas = Object.keys(maquinasQuebradas).length;
  const disponibilidade = Math.max(0.3, 1 - 0.25 * quebradas);
  const performance = Math.min(0.98, 0.7 + 0.02 * qtdConstrucoes() +
    0.02 * nivel('esteiraVel') + 0.03 * nivel('plc'));
  const qualidade = 1 - refugo();
  return { total: disponibilidade * performance * qualidade, disponibilidade, performance, qualidade, quebradas };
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
function tempoTxt(seg) {
  seg = Math.floor(seg);
  const h = Math.floor(seg / 3600), m = Math.floor((seg % 3600) / 60);
  return h ? h + 'h ' + m + 'min' : m + 'min';
}

/* ---------- save v12 (core.js: migração v11..v5 + backup rotativo) ---------- */
function salvar() {
  E.ultimo = Date.now();
  if (window.FernandaCore && FernandaCore.gravarSave(null, E)) return;
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(E)); } catch (e) { /* segue o jogo */ }
}
/* Migração v5 -> v6 (também conserta save v6 com campos legados):
   - manutentores antigos ganham especialidade em rodízio eletrica→mecanica→software;
   - se tinha treinamento, todo mundo fica com grau mínimo = min(4, treinamento);
   - niveis.eletricista/mecanico/programador = contagem de cada especialidade;
   - some niveis.manutentor / niveis.treinamentoManutentor (loja não tem mais). */
function migrarManutencaoV5() {
  const treinamento = Math.max(0, Math.min(4, nivel('treinamentoManutentor')));
  const qtdLegado = Math.max(0, nivel('manutentor'));
  while (E.manutentores.length < qtdLegado) {
    E.manutentores.push({ grau: 0, xp: 0, consertos: 0,
      equipamentos: equipamentosZerados(), raridades: equipamentosZerados() });
  }
  E.manutentores.forEach((m, i) => {
    if (!ESPECIALIDADES[m.especialidade]) {
      m.especialidade = ORDEM_ESPECIALIDADES[i % ORDEM_ESPECIALIDADES.length];
    }
    m.grau = Math.max(Math.max(0, Math.min(4, m.grau || 0)), treinamento);
    m.xp = m.xp || 0;
    m.consertos = m.consertos || 0;
  });
  ORDEM_ESPECIALIDADES.forEach(tipo => {
    E.niveis[ESPECIALIDADES[tipo].melhoriaId] =
      E.manutentores.filter(m => m.especialidade === tipo).length;
  });
  delete E.niveis.manutentor;
  delete E.niveis.treinamentoManutentor;
}
/* Campos novos da v8 com default seguro (save antigo ou parcial). */
function sanitizarV8() {
  const padrao = estadoNovo();
  if (!E.jogadorEquip || typeof E.jogadorEquip !== 'object') E.jogadorEquip = {};
  Object.keys(padrao.jogadorEquip).forEach(k => {
    E.jogadorEquip[k] = Math.max(0, Math.floor(E.jogadorEquip[k] || 0));
  });
  E.jogadorEquip.veiculo = Math.min(2, E.jogadorEquip.veiculo || 0);
  if (!E.rpg || typeof E.rpg !== 'object') E.rpg = padrao.rpg;
  E.rpg.nivel = Math.max(1, Math.floor(E.rpg.nivel || 1));
  E.rpg.xp = Math.max(0, E.rpg.xp || 0);
  E.rpg.pontos = Math.max(0, Math.floor(E.rpg.pontos || 0));
  if (!E.rpg.atributos || typeof E.rpg.atributos !== 'object') E.rpg.atributos = {};
  ATRIBUTOS.forEach(a => {
    E.rpg.atributos[a.id] = Math.max(0, Math.floor(E.rpg.atributos[a.id] || 0));
  });
  if (!E.rpg.talentos || typeof E.rpg.talentos !== 'object') E.rpg.talentos = {};
  if (!E.rpg.raridades || typeof E.rpg.raridades !== 'object') E.rpg.raridades = {};
  JOGADOR_EQUIP.forEach(d => {
    E.rpg.raridades[d.id] = Math.max(0, Math.min(3, Math.floor(E.rpg.raridades[d.id] || 0)));
  });
  if (!E.historia || typeof E.historia !== 'object') E.historia = { capitulo: 0 };
  E.historia.capitulo = Math.max(0, Math.floor(E.historia.capitulo || 0));
  if (!E.colecionaveis || typeof E.colecionaveis !== 'object') E.colecionaveis = {};
  if (!E.acessibilidade || typeof E.acessibilidade !== 'object') {
    E.acessibilidade = { fonte: 0, reduzirAnimacoes: false, daltonismo: false };
  }
  E.acessibilidade.fonte = Math.max(0, Math.min(2, Math.floor(E.acessibilidade.fonte || 0)));
  E.acessibilidade.reduzirAnimacoes = !!E.acessibilidade.reduzirAnimacoes;
  E.acessibilidade.daltonismo = !!E.acessibilidade.daltonismo;
  if (E.boss && (typeof E.boss !== 'object' || !(E.boss.hp > 0) ||
      Date.now() > (E.boss.terminaEm || 0))) E.boss = null;
  E.bossesVencidos = Math.max(0, Math.floor(E.bossesVencidos || 0));
  if (typeof E.ambiente !== 'boolean') E.ambiente = false;
  if (!['auto', 'alta', 'economia'].includes(E.qualidadeGrafica)) E.qualidadeGrafica = 'auto';
  E.saveVersao = 12;
  garantirManutentores(); /* nome/equipamentos/raridades de cada funcionário */
}
function carregar() {
  try {
    /* core.js escolhe a fonte (v12, senão v11..v5, senão backup se a
       v12 estiver corrompida); sem core, caminho manual equivalente */
    let cru = null, veioDoV5 = false, veioDeAntigo = false;
    const fonte = window.FernandaCore ? FernandaCore.lerSave(null) : null;
    if (fonte) {
      cru = fonte.cru;
      veioDeAntigo = fonte.migrado;
      veioDoV5 = fonte.chaveOrigem === SAVE_KEY_V5;
      /* pré-migração guardada no backup: dá pra voltar se algo estranhar */
      if (fonte.migrado && !fonte.doBackup) FernandaCore.guardarBackup(null, cru);
    } else {
      cru = localStorage.getItem(SAVE_KEY) || localStorage.getItem(SAVE_KEY_V11) ||
        localStorage.getItem(SAVE_KEY_V10) || localStorage.getItem(SAVE_KEY_V9) ||
        localStorage.getItem(SAVE_KEY_V8) || localStorage.getItem(SAVE_KEY_V6) ||
        localStorage.getItem(SAVE_KEY_V5);
      veioDeAntigo = !!cru && !localStorage.getItem(SAVE_KEY);
      veioDoV5 = !!cru && cru === localStorage.getItem(SAVE_KEY_V5) &&
        !localStorage.getItem(SAVE_KEY_V6);
    }
    if (!cru) return;
    const salvo = JSON.parse(cru);
    if (salvo && typeof salvo === 'object') E = Object.assign(estadoNovo(), salvo);
    if (!E.niveis || typeof E.niveis !== 'object') E.niveis = {};
    if (!E.construcoes || typeof E.construcoes !== 'object') E.construcoes = {};
    if (!E.conquistas || typeof E.conquistas !== 'object') E.conquistas = {};
    if (!E.bausColetados || typeof E.bausColetados !== 'object') E.bausColetados = {};
    if (!Array.isArray(E.recompensasPendentes)) E.recompensasPendentes = [];
    E.recompensasPendentes.forEach(r => {
      if (r && !ICONES[r.icone]) r.icone = 'presente'; /* save antigo guardava emoji */
    });
    if (!E.streak || typeof E.streak !== 'object') E.streak = { ultimoDia: '', sequencia: 0 };
    if (!E.contratosRecusados || typeof E.contratosRecusados !== 'object') E.contratosRecusados = {};
    if (typeof E.reputacao !== 'number') E.reputacao = 1;
    if (!E.campanhas || typeof E.campanhas !== 'object') E.campanhas = {};
    if (!Array.isArray(E.manutentores)) E.manutentores = [];
    if (!Array.isArray(E.ordensServico)) E.ordensServico = [];
    if (!Array.isArray(E.osHistorico)) E.osHistorico = [];
    E.osHistorico = E.osHistorico.filter(os => os && typeof os === 'object').slice(0, 30);
    /* OS abertas salvas: valida, tira duplicada da mesma máquina e restaura a
       quebra na sessão, pra cena mandar o especialista e o conserto fechar a OS */
    const maquinasComOS = {};
    E.ordensServico = E.ordensServico.filter(os => {
      if (!os || typeof os !== 'object' || !os.maquinaId || maquinasComOS[os.maquinaId]) return false;
      maquinasComOS[os.maquinaId] = true;
      return true;
    });
    E.ordensServico.forEach(os => {
      if (!ESPECIALIDADES[os.tipo]) os.tipo = 'eletrica';
      if (!PRIORIDADE_PESO.hasOwnProperty(os.prioridade)) os.prioridade = 'normal';
      if (!os.maquinaNome) os.maquinaNome = nomeMaquina(os.maquinaId);
      if (!os.falha) os.falha = especialidadeInfo(os.tipo).falhas[0];
      if (!os.abertaEm) os.abertaEm = Date.now();
      if (!['aguardando', 'atribuida', 'em atendimento'].includes(os.status)) os.status = 'aguardando';
      if (typeof os.responsavelIndice !== 'number') os.responsavelIndice = null;
      maquinasQuebradas[os.maquinaId] = os.abertaEm;
    });
    const maiorNumero = E.ordensServico.concat(E.osHistorico)
      .reduce((s, os) => Math.max(s, os.numero || 0), 0);
    if (!(E.osProximoNumero > maiorNumero)) E.osProximoNumero = maiorNumero + 1;
    const legado = veioDoV5 || nivel('manutentor') > 0 || nivel('treinamentoManutentor') > 0 ||
      E.manutentores.some(m => !ESPECIALIDADES[m.especialidade]);
    if (legado) migrarManutencaoV5();
    garantirManutentores();
    reatribuirFilaOS(); /* especialista livre pega OS aguardando (ex.: após migrar) */
    E.carregando = Math.min(E.carregando || 0, capacidadeTotal());
    E.chapas = Math.min(E.chapas || 0, capacidadeTotal());
    if (E.evento && Date.now() > E.evento.terminaEm) E.evento = null;
    sanitizarV8();
    if (veioDeAntigo) salvar(); /* grava já na chave v12; saves antigos intactos */
  } catch (e) { E = estadoNovo(); }
}
function estadoVisual() {
  garantirManutentores();
  reatribuirFilaOS(); /* fila sempre coerente com quem está livre */
  const prox = proximaConstrucao();
  const niveis = Object.assign({}, E.niveis);
  delete niveis.manutentor; /* legados da v5 não vão pra cena */
  delete niveis.treinamentoManutentor;
  niveis.manutentorTotal = E.manutentores.length;
  /* legado: maior grau da equipe (0..4), no lugar do antigo treinamento */
  niveis.manutentorSenior = E.manutentores.reduce((s, m) => Math.max(s, m.grau || 0), 0);
  return {
    niveis,
    construcoes: Object.assign({}, E.construcoes),
    proxima: prox ? prox.id : null,
    carregando: E.carregando,
    chapas: E.chapas,
    prestigio: E.prestigio,
    contratoNivel: contratoNivelAtual(),
    reputacao: E.reputacao,
    certificacao: !!E.certificacao,
    produtoNivel: E.produtoNivel,
    nivelEmpresa: E.nivelEmpresa,
    marketing: Date.now() < E.marketingAte || Object.values(E.campanhas).some(n => n > 0),
    pd: E.produtoNivel > 0 || !!E.pesquisa,
    /* v8 contrato com a cena: jogador + equipamentos da equipe */
    jogador: {
      mochila: nivel('mochila'), botas: nivel('botas'),
      luvas: nivelJogador('luvas'), capacete: nivelJogador('capacete'),
      exoesqueleto: nivelJogador('exoesqueleto'), patinete: nivelJogador('patinete'),
      ceo: nivelJogador('ceo'), veiculo: nivelJogador('veiculo'),
      nivel: E.rpg.nivel, xp: Math.floor(E.rpg.xp), pontos: E.rpg.pontos,
      atributos: Object.assign({}, E.rpg.atributos),
      talentos: Object.keys(E.rpg.talentos).filter(k => E.rpg.talentos[k]),
      raridades: Object.assign({}, E.rpg.raridades),
      raridadeMaxima: Math.max.apply(null, [0].concat(
        JOGADOR_EQUIP.map(d => raridadeJogador(d.id)))),
      equipamentos: Object.fromEntries(JOGADOR_EQUIP.map(d =>
        [d.id, { nivel: nivelJogador(d.id), raridade: raridadeJogador(d.id) }]))
    },
    estacao: estacaoAtual().id,
    escritorio: { nivel: nivelEscritorio(), noEscritorio: podeEvoluirPersonagem() },
    boss: E.boss ? { tipo: E.boss.tipo, hp: Math.ceil(E.boss.hp),
      hpMax: E.boss.hpMax, fase: E.boss.fase } : null,
    manutentores: E.manutentores.map(m => {
      const mult = multEquipe(m);
      return { nome: m.nome, especialidade: m.especialidade, grau: m.grau,
        equipamentos: Object.assign({}, m.equipamentos),
        raridades: Object.assign({}, m.raridades),
        multiplicador: mult.velocidade, velocidade: mult.velocidade,
        qualidade: mult.qualidade, xpMult: mult.xp };
    }),
    ordensServico: E.ordensServico.map(os => ({
      numero: os.numero, maquinaId: os.maquinaId, tipo: os.tipo,
      prioridade: os.prioridade, responsavelIndice: os.responsavelIndice
    }))
  };
}
function sincronizarCena() { if (window.Cena3D) Cena3D.sincronizar(estadoVisual()); }

/* ---------- áudio v8 (WebAudio suave) ----------
   Nada de onda quadrada estridente: volume baixo, envelope com attack/
   release macios, filtro passa-baixas, variação de pitch, throttle por
   tipo e limite de vozes simultâneas. Só toca depois da primeira
   interação do usuário (autoplay policy). Ambiente de fábrica opcional
   (ruído filtrado + hum bem baixinho), com toggle próprio. */
let audioCtx = null, audioLiberado = false, vozesAtivas = 0;
let masterAudio = null, ambienteNos = null;
const ultimoSomPorTipo = {};
function liberarAudio() {
  audioLiberado = true;
  garantirAudio();
  atualizarAmbiente();
}
window.addEventListener('pointerdown', liberarAudio, { once: true });
window.addEventListener('keydown', liberarAudio, { once: true });
function garantirAudio() {
  if (!E.som || !audioLiberado) return null;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!audioCtx) {
      audioCtx = new AC();
      masterAudio = audioCtx.createGain();
      masterAudio.gain.value = 0.85;
      const filtro = audioCtx.createBiquadFilter();
      filtro.type = 'lowpass';
      filtro.frequency.value = 3400;
      masterAudio.connect(filtro);
      filtro.connect(audioCtx.destination);
    }
    if (audioCtx.state === 'suspended' && audioCtx.resume) audioCtx.resume();
    return audioCtx;
  } catch (e) { return null; }
}
function nota(freq, opcoes) {
  const o = opcoes || {};
  const ctx = garantirAudio();
  if (!ctx || vozesAtivas >= 6) return;
  try {
    const dur = o.duracao || 0.18;
    const inicio = ctx.currentTime + (o.atraso || 0);
    const osc = ctx.createOscillator();
    const ganho = ctx.createGain();
    osc.type = o.tipo === 'square' ? 'triangle' : (o.tipo || 'sine');
    const variacao = 1 + (Math.random() - 0.5) * 0.03; /* pitch nunca idêntico */
    osc.frequency.setValueAtTime(freq * variacao, inicio);
    if (o.deslizaPara) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(40, o.deslizaPara * variacao), inicio + dur);
    }
    const pico = Math.min(0.09, o.ganho || 0.045);
    ganho.gain.setValueAtTime(0.0001, inicio);
    ganho.gain.exponentialRampToValueAtTime(pico, inicio + 0.014); /* attack macio */
    ganho.gain.exponentialRampToValueAtTime(0.0001, inicio + dur); /* release suave */
    osc.connect(ganho);
    ganho.connect(masterAudio || ctx.destination);
    vozesAtivas++;
    osc.onended = () => { vozesAtivas = Math.max(0, vozesAtivas - 1); };
    osc.start(inicio);
    osc.stop(inicio + dur + 0.05);
  } catch (e) { /* sem áudio, sem problema */ }
}
function ruidoSuave(duracao, ganhoPico, freqFiltro, atraso) {
  const ctx = garantirAudio();
  if (!ctx || vozesAtivas >= 6) return;
  try {
    const amostras = Math.max(1, Math.floor(ctx.sampleRate * duracao));
    const buffer = ctx.createBuffer(1, amostras, ctx.sampleRate);
    const dados = buffer.getChannelData(0);
    let ultimo = 0;
    for (let i = 0; i < amostras; i++) { /* ruído rosado aproximado */
      const branco = Math.random() * 2 - 1;
      ultimo = (ultimo + 0.04 * branco) / 1.04;
      dados[i] = ultimo * 3.2;
    }
    const fonte = ctx.createBufferSource();
    fonte.buffer = buffer;
    const filtro = ctx.createBiquadFilter();
    filtro.type = 'lowpass';
    filtro.frequency.value = freqFiltro || 700;
    const ganho = ctx.createGain();
    const inicio = ctx.currentTime + (atraso || 0);
    ganho.gain.setValueAtTime(0.0001, inicio);
    ganho.gain.exponentialRampToValueAtTime(Math.min(0.07, ganhoPico || 0.035), inicio + 0.02);
    ganho.gain.exponentialRampToValueAtTime(0.0001, inicio + duracao);
    fonte.connect(filtro); filtro.connect(ganho);
    ganho.connect(masterAudio || ctx.destination);
    vozesAtivas++;
    fonte.onended = () => { vozesAtivas = Math.max(0, vozesAtivas - 1); };
    fonte.start(inicio);
  } catch (e) { /* sem áudio, sem problema */ }
}
const THROTTLE_SOM = { pop: 70, moeda: 160, clique: 50, erro: 350,
  alarme: 2500, comprar: 180, equipar: 180, promover: 250, construir: 400,
  conquista: 500, generico: 70 };
function tocarSom(nome) {
  if (!E.som || !audioLiberado) return;
  const agora = performance.now();
  const espera = THROTTLE_SOM[nome] || 90;
  if (agora - (ultimoSomPorTipo[nome] || 0) < espera) return;
  ultimoSomPorTipo[nome] = agora;
  switch (nome) {
    case 'pop': /* pegar: pop macio */
      nota(520, { duracao: 0.11, ganho: 0.04, deslizaPara: 760 });
      break;
    case 'moeda': /* vender: moedinhas suaves */
      nota(1180, { duracao: 0.12, ganho: 0.032 });
      nota(1560, { duracao: 0.16, ganho: 0.028, atraso: 0.055 });
      break;
    case 'construir': /* martelada abafada + brilho */
      ruidoSuave(0.16, 0.055, 420);
      nota(196, { duracao: 0.2, ganho: 0.05, deslizaPara: 130 });
      nota(1046, { duracao: 0.22, ganho: 0.024, atraso: 0.12 });
      break;
    case 'conquista': /* arpejo curto e agradável */
      [659, 880, 1175].forEach((f, i) =>
        nota(f, { duracao: 0.24, ganho: 0.038, atraso: i * 0.085 }));
      break;
    case 'clique':
      nota(840, { duracao: 0.055, ganho: 0.02, tipo: 'triangle' });
      break;
    case 'erro': /* tom baixo gentil, nunca estridente */
      nota(220, { duracao: 0.22, ganho: 0.038, deslizaPara: 165 });
      break;
    case 'alarme': /* quebra: dois bips discretos */
      nota(494, { duracao: 0.16, ganho: 0.032, tipo: 'triangle' });
      nota(415, { duracao: 0.2, ganho: 0.032, tipo: 'triangle', atraso: 0.19 });
      break;
    case 'comprar':
      nota(784, { duracao: 0.14, ganho: 0.036 });
      nota(1046, { duracao: 0.18, ganho: 0.03, atraso: 0.06 });
      break;
    case 'equipar':
      nota(659, { duracao: 0.13, ganho: 0.034, tipo: 'triangle' });
      nota(988, { duracao: 0.18, ganho: 0.03, atraso: 0.07 });
      break;
    case 'promover':
      [587, 784, 1046].forEach((f, i) =>
        nota(f, { duracao: 0.22, ganho: 0.036, atraso: i * 0.08 }));
      break;
    default:
      nota(660, { duracao: 0.14, ganho: 0.032 });
  }
}
/* Legado: chamadas antigas som(freq, dur, tipo) viram notas suaves. */
function som(freq, duracao, tipo) {
  if (!E.som || !audioLiberado) return;
  const agora = performance.now();
  if (agora - (ultimoSomPorTipo.generico || 0) < THROTTLE_SOM.generico) return;
  ultimoSomPorTipo.generico = agora;
  nota(freq, { duracao: Math.min(0.35, duracao || 0.15), ganho: 0.034,
    tipo: tipo === 'square' ? 'triangle' : tipo });
}
function alarme() { tocarSom('alarme'); }
/* Ambiente de fábrica bem baixinho (toggle separado, desligado por padrão). */
function atualizarAmbiente() {
  try {
    const ctx = (E.som && E.ambiente && audioLiberado) ? garantirAudio() : null;
    if (!ctx) {
      if (ambienteNos) {
        ambienteNos.forEach(no => { try { no.stop(); } catch (e) {} });
        ambienteNos = null;
      }
      return;
    }
    if (ambienteNos) return;
    const amostras = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, amostras, ctx.sampleRate);
    const dados = buffer.getChannelData(0);
    let ultimo = 0;
    for (let i = 0; i < amostras; i++) {
      ultimo = (ultimo + 0.03 * (Math.random() * 2 - 1)) / 1.03;
      dados[i] = ultimo * 2.6;
    }
    const fonte = ctx.createBufferSource();
    fonte.buffer = buffer; fonte.loop = true;
    const filtro = ctx.createBiquadFilter();
    filtro.type = 'lowpass'; filtro.frequency.value = 320;
    const ganho = ctx.createGain(); ganho.gain.value = 0.016;
    fonte.connect(filtro); filtro.connect(ganho);
    ganho.connect(masterAudio || ctx.destination);
    const hum = ctx.createOscillator();
    hum.type = 'sine'; hum.frequency.value = 50;
    const ganhoHum = ctx.createGain(); ganhoHum.gain.value = 0.004;
    hum.connect(ganhoHum); ganhoHum.connect(masterAudio || ctx.destination);
    fonte.start(); hum.start();
    ambienteNos = [fonte, hum];
  } catch (e) { ambienteNos = null; }
}
function vibrar(ms) { if (navigator.vibrate) navigator.vibrate(ms); }

/* ---------- HUD ---------- */
function atualizarHUD() {
  $('hud-grana').innerHTML = iconeSVG('moeda') + ' ' + granaTxt(E.grana);
  const cap = capacidadeTotal();
  const hudCarregando = $('hud-carregando');
  hudCarregando.innerHTML = iconeSVG('componente') + ' ' + E.chapas + '/' + cap +
    ' · ' + iconeSVG('engrenagem') + ' ' + E.carregando + '/' + cap;
  hudCarregando.classList.toggle('cheio', E.carregando >= cap);
  pulsarSeMudou(hudCarregando, E.carregando >= cap ? 'cheio' : 'livre');
  const quebradas = Object.keys(maquinasQuebradas).length;
  $('hud-producao').innerHTML = iconeSVG('fabrica') + ' ' + (quebradas
    ? 'Parada (' + quebradas + ' quebra' + (quebradas > 1 ? 's' : '') + ')'
    : granaTxt(producaoLiquidaPorSegundo() * 60) + '/min');
  const prox = proximaConstrucao();
  $('hud-fase').innerHTML = iconeSVG('construcao') + ' ' + (prox
    ? 'Próxima obra: ' + prox.nome + ' · ' + granaTxt(Math.min(E.grana, custoObra(prox))) + '/' + formatar(custoObra(prox))
    : 'Planta Fernanda Care completa!');
  $('hud-fase').title = faseNome();
  const missao = MISSOES[E.missaoAtual];
  $('hud-missao').innerHTML = iconeSVG('alvo') + ' ' + (missao
    ? missao.nome + ' · ' + Math.min(missao.progresso(), missao.alvo) + '/' + missao.alvo
    : 'Todas as missões feitas!');
  const o = oee();
  $('hud-oee').innerHTML = iconeSVG('grafico') + ' OEE ' + Math.round(o.total * 100) + '% · refugo ' +
    (refugo() * 100).toFixed(1).replace('.', ',') + '% · ' + turno().nome;
  const energia = energiaPorMinuto();
  $('hud-energia').innerHTML = iconeSVG('raio') + ' ' + (energia < 0 ? '+' + granaTxt(-energia) + ' crédito' : granaTxt(energia)) +
    '/min · ' + iconeSVG('equipe') + ' ' + operadores() + ' op. ' + granaTxt(salariosPorMinuto()) + '/min';
  atualizarEventoHUD();
  const hudContrato = $('hud-contrato');
  if (E.contratoAtivo) {
    const restaMin = Math.max(0, Math.ceil((E.contratoAtivo.prazoAte - Date.now()) / 60000));
    pulsarSeMudou(hudContrato, E.contratoAtivo.clienteNome + ':' +
      E.contratoAtivo.entregues + '/' + E.contratoAtivo.volume);
    hudContrato.hidden = false;
    hudContrato.innerHTML = iconeSVG('contrato') + ' ' + E.contratoAtivo.clienteNome + ': ' +
      E.contratoAtivo.entregues + '/' + E.contratoAtivo.volume + ' · ' + restaMin + 'min';
  } else hudContrato.hidden = true;
  const hudDivida = $('hud-divida');
  if (E.divida > 0) {
    pulsarSeMudou(hudDivida, String(Math.ceil(E.divida)));
    hudDivida.hidden = false;
    hudDivida.innerHTML = iconeSVG('banco') + ' Dívida ' + granaTxt(E.divida);
  } else hudDivida.hidden = true;
  atualizarHudOS();
  atualizarBuffHUD();
  const xpNecessario = xpParaNivel(E.nivelEmpresa);
  $('xp-texto').innerHTML = iconeSVG('estrela') + ' Nv ' + E.nivelEmpresa +
    (E.prestigio ? ' · ' + iconeSVG('diamante') + ' ' + E.prestigio : '');
  $('xp-preenchimento').style.width = Math.min(100, E.xp / xpNecessario * 100) + '%';
  $('loja-grana').innerHTML = iconeSVG('moeda') + ' ' + granaTxt(E.grana);
  atualizarFluxo();
  /* destaque discreto no menu: obra pagável -> Construir; melhoria -> Upgrades */
  const btnConstruir = document.querySelector('.menu-btn[data-secao="construir"]');
  const btnUpgrades = document.querySelector('.menu-btn[data-secao="upgrades"]');
  if (btnConstruir) btnConstruir.classList.toggle('tem-compra', !!(prox && E.grana >= custoObra(prox)));
  if (btnUpgrades) btnUpgrades.classList.toggle('tem-compra',
    MELHORIAS.some(m => melhoriaLiberada(m) && nivel(m.id) < m.max && E.grana >= custoDe(m)));
  const btnVoce = document.querySelector('.menu-btn[data-secao="voce"]');
  if (btnVoce) btnVoce.classList.toggle('tem-compra', E.rpg.pontos > 0);
  atualizarBossHUD();
  atualizarMetaHUD();
  if (!$('loja').hidden) atualizarLoja();
}
function proximaMeta() {
  if (E.boss) return { texto: BOSSES[E.boss.tipo].nome + ' ativa', falta: 0 };
  const prox = proximaConstrucao();
  if (prox) return { texto: prox.nome, falta: Math.max(0, custoObra(prox) - E.grana) };
  const cap = HISTORIA[E.historia.capitulo];
  if (cap) return { texto: cap.titulo, falta: 0 };
  return { texto: 'Hub global completo', falta: 0 };
}
function atualizarMetaHUD() {
  const el = $('hud-meta');
  if (!el) return;
  const meta = proximaMeta();
  pulsarSeMudou(el, meta.texto);
  el.innerHTML = iconeSVG('alvo') + ' Meta: ' + meta.texto +
    (meta.falta > 0 ? ' · faltam ' + granaTxt(meta.falta) : ' · pronta!');
}
function atualizarBuffHUD() {
  const agora = Date.now(), partes = [];
  if (agora < E.buffRavenaAte) partes.push(iconeSVG('pata') + ' Ravena +' + Math.round(((E.buffRavenaMult || 1.5) - 1) * 100) + '% (' + Math.ceil((E.buffRavenaAte - agora) / 1000) + 's)');
  if (agora < E.buffRoletaAte) partes.push(iconeSVG('roleta') + ' Sorte x2 (' + Math.ceil((E.buffRoletaAte - agora) / 1000) + 's)');
  if (partes.length) pulsarSeMudou($('hud-buff'),
    (agora < E.buffRavenaAte ? 'ravena' : '') + (agora < E.buffRoletaAte ? 'roleta' : ''));
  $('hud-buff').hidden = !partes.length;
  $('hud-buff').innerHTML = partes.join(' · ');
}
/* Chip de OS abertas por tipo (eletrica/mecanica/software); some sem nenhuma.
   Destaca (vermelho piscando) se alguma OS está sem especialista contratado. */
function atualizarHudOS() {
  const abertas = E.ordensServico || [];
  const badge = $('badge-os');
  if (badge) {
    if (abertas.length) pulsarSeMudou(badge, String(abertas.length));
    badge.hidden = !abertas.length;
    badge.textContent = abertas.length;
  }
  const el = $('hud-os');
  if (!el) return;
  if (!abertas.length) { el.hidden = true; return; }
  const semEspecialista = abertas.some(os => osSemEspecialista(os));
  pulsarSeMudou(el, abertas.length + (semEspecialista ? '!' : ''));
  el.hidden = false;
  const conta = tipo => abertas.filter(os => os.tipo === tipo).length;
  el.innerHTML = iconeSVG('os') + ' OS ' + ORDEM_ESPECIALIDADES
    .map(tipo => iconeSVG(especialidadeInfo(tipo).icone) + conta(tipo)).join(' · ');
  el.classList.toggle('sem-especialista', semEspecialista);
  el.title = semEspecialista
    ? 'OS aguardando: falta contratar o especialista da área (menu Upgrades)'
    : abertas.length + ' ordem(ns) de serviço aberta(s)';
}
function atualizarFluxo() {
  const el = $('fluxo');
  if (!el) return;
  const etapa = (icone, nome) => '<span class="etapa ok">' + iconeSVG(icone) + ' ' + nome + '</span>';
  const partes = [etapa('componente', 'Componentes')];
  if (!construida('injetora')) partes.push(etapa('martelo', 'Bancada manual'));
  else {
    partes.push(etapa('seringa', 'Injetora'));
    if (construida('roboSoldaPlaca')) partes.push(etapa('bracoRobo', 'Solda de placa'));
    if (construida('salaLimpa')) partes.push(etapa('brilho', 'Sala limpa'));
    if (construida('roboMontagem')) partes.push(etapa('robo', 'Montagem'));
    if (construida('testesQualidade')) partes.push(etapa('lupa', 'Testes'));
    if (construida('roboEmbalagem')) partes.push(etapa('caixa', 'Embalagem'));
  }
  partes.push(etapa('engrenagem', 'Produto ' + granaTxt(valorPeca())));
  partes.push(etapa('cruzMedica', 'Clínicas'));
  el.innerHTML = partes.join('→');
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
  mostrarComTransicao(el);
  animarEntrada(el); /* mensagem nova anima mesmo com o toast já na tela */
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => esconderComTransicao(el), 3400);
}
function modal(titulo, texto) {
  $('modal-titulo').textContent = titulo;
  $('modal-texto').textContent = texto;
  mostrarComTransicao($('modal'));
  animarEntrada($('modal-caixa'));
}
$('modal-ok').addEventListener('click', () => esconderComTransicao($('modal')));

/* ---------- XP / nível da empresa ---------- */
function xpParaNivel(n) { return Math.round(100 * Math.pow(n, 1.6)); }
function ganharXP(qtd) {
  E.xp += qtd;
  while (E.xp >= xpParaNivel(E.nivelEmpresa)) {
    E.xp -= xpParaNivel(E.nivelEmpresa);
    E.nivelEmpresa++;
    const premio = 100 * E.nivelEmpresa;
    enfileirarRecompensa({ icone: 'estrela', titulo: 'Empresa nível ' + E.nivelEmpresa + '!',
      texto: 'A Fernanda Care cresceu: clínicas novas chegando.', grana: premio });
    som(784, 0.15); setTimeout(() => som(1175, 0.25), 120);
  }
}

/* ---------- popup de recompensa (fila, salvo) ---------- */
let recompensaAberta = false;
function enfileirarRecompensa(r) {
  E.recompensasPendentes.push(r);
  salvar();
  mostrarProximaRecompensa();
}
function mostrarProximaRecompensa() {
  if (recompensaAberta || !E.recompensasPendentes.length) return;
  /* espera o minigame acabar (mas não a animação de saída dele) */
  if (!$('puzzle').hidden && !$('puzzle').classList.contains('saindo')) return;
  recompensaAberta = true;
  const r = E.recompensasPendentes[0];
  $('recompensa-icone').innerHTML = iconeSVG(r.icone || 'presente');
  $('recompensa-titulo').textContent = r.titulo || 'Recompensa!';
  $('recompensa-texto').textContent = r.texto || '';
  const btn = $('recompensa-coletar');
  const valorEl = $('recompensa-valor');
  mostrarComTransicao($('recompensa'));
  animarEntrada($('recompensa-caixa'));
  const textoValor = () => {
    const partes = [];
    if (r.grana) partes.push(iconeSVG('moeda') + ' ' + granaTxt(r.grana));
    if (r.pecas) partes.push(iconeSVG('engrenagem') + ' ' + r.pecas + ' produtos');
    if (r.buffMin) partes.push(iconeSVG('roleta') + ' valor x2 por ' + r.buffMin + ' min');
    if (r.xp) partes.push(iconeSVG('estrela') + ' +' + r.xp + ' XP');
    return partes.join(' · ');
  };
  if (r.roleta) {
    btn.disabled = true;
    btn.textContent = 'Girando…';
    const premios = ['grana', 'buff x2', 'produtos grátis', 'grana', 'XP'];
    let giros = 0;
    const giro = setInterval(() => {
      valorEl.textContent = premios[giros++ % premios.length];
      som(500 + giros * 40, 0.06, 'triangle');
      if (giros >= 14) {
        clearInterval(giro);
        valorEl.innerHTML = textoValor();
        btn.disabled = false;
        btn.textContent = 'Coletar prêmio';
        som(1046, 0.25);
      }
    }, 110);
  } else {
    valorEl.innerHTML = textoValor();
    btn.disabled = false;
    btn.textContent = 'Coletar';
  }
}
$('recompensa-coletar').addEventListener('click', () => {
  const r = E.recompensasPendentes.shift();
  recompensaAberta = false;
  esconderComTransicao($('recompensa'));
  if (r) {
    if (r.grana) { E.grana += r.grana; E.totalGanho += r.grana; E.totalGanhoCiclo += r.grana; }
    if (r.pecas) {
      const cabe = Math.max(0, capacidadeTotal() - E.carregando);
      const entram = Math.min(cabe, r.pecas);
      E.carregando += entram;
      const sobra = r.pecas - entram;
      if (sobra > 0) E.grana += sobra * valorPeca(); /* excesso vende na hora */
    }
    if (r.buffMin) E.buffRoletaAte = Math.max(Date.now(), E.buffRoletaAte) + r.buffMin * 60000;
    if (r.xp) ganharXP(r.xp);
    if (r.raridadeDrop && Math.random() < r.raridadeDrop) {
      const drop = sortearRaridade();
      if (drop) setTimeout(() => toast('Drop de raridade: ' + drop), 600);
    }
    flutuante(r.grana ? '+' + granaTxt(r.grana) : 'Coletado!');
    som(880, 0.14); setTimeout(() => som(1320, 0.2), 90);
    vibrar(50);
    if (r.icone === 'bau' && !E.recompensasPendentes.some(p => p.icone === 'bau') &&
        window.Cena3D && Cena3D.eventoVisual) Cena3D.eventoVisual('bau', false);
  }
  sincronizarCena();
  atualizarHUD();
  salvar();
  mostrarProximaRecompensa();
});

/* ---------- missões sequenciais ---------- */
const MISSOES = [
  { nome: 'Primeiros componentes', desc: 'Pegue 3 componentes na pilha do fornecedor', alvo: 3, recompensa: 15, progresso: () => E.totalComponentes },
  { nome: 'Primeiras vendas', desc: 'Venda 8 acessórios na mesinha pra clínica', alvo: 8, recompensa: 30, progresso: () => E.totalPecas },
  { nome: 'Levantar o galpão', desc: 'Construa o Galpão', alvo: 1, recompensa: 40, progresso: () => construida('galpao') ? 1 : 0 },
  { nome: 'Silicone médico', desc: 'Construa a Injetora de silicone médico', alvo: 1, recompensa: 80, progresso: () => construida('injetora') ? 1 : 0 },
  { nome: 'Vendedora de respeito', desc: 'Venda 60 produtos no total', alvo: 60, recompensa: 150, progresso: () => E.totalPecas },
  { nome: 'Esteira ligada', desc: 'Construa a Esteira transportadora', alvo: 1, recompensa: 180, progresso: () => construida('esteira') ? 1 : 0 },
  { nome: 'Automatizar a entrada', desc: 'Construa o Alimentador (a planta produz sozinha)', alvo: 1, recompensa: 300, progresso: () => construida('alimentador') ? 1 : 0 },
  { nome: 'Placa eletrônica', desc: 'Construa o Robô de solda de placa', alvo: 1, recompensa: 450, progresso: () => construida('roboSoldaPlaca') ? 1 : 0 },
  { nome: 'Pedido urgente', desc: 'Entregue 1 pedido urgente de clínica', alvo: 1, recompensa: 500, progresso: () => E.pedidosUrgentes },
  { nome: 'Primeiro contrato', desc: 'Conclua 1 contrato com um cliente', alvo: 1, recompensa: 600, progresso: () => E.contratosConcluidos },
  { nome: 'Sala limpa', desc: 'Construa a Sala limpa (refugo cai)', alvo: 1, recompensa: 700, progresso: () => construida('salaLimpa') ? 1 : 0 },
  { nome: 'Montagem precisa', desc: 'Construa o Robô de montagem', alvo: 1, recompensa: 1000, progresso: () => construida('roboMontagem') ? 1 : 0 },
  { nome: 'Qualidade certificada', desc: 'Construa Testes e calibração', alvo: 1, recompensa: 1400, progresso: () => construida('testesQualidade') ? 1 : 0 },
  { nome: '500 produtos', desc: 'Venda 500 produtos no total', alvo: 500, recompensa: 1800, progresso: () => E.totalPecas },
  { nome: 'Embalagem robótica', desc: 'Construa o Robô de embalagem', alvo: 1, recompensa: 2000, progresso: () => construida('roboEmbalagem') ? 1 : 0 },
  { nome: 'AGV na pista', desc: 'Construa o AGV autônomo', alvo: 1, recompensa: 2800, progresso: () => construida('agv') ? 1 : 0 },
  { nome: 'Expandir', desc: 'Construa a Expansão da planta', alvo: 1, recompensa: 4000, progresso: () => construida('expansao') ? 1 : 0 },
  { nome: 'Linha completa', desc: 'Construa a Linha completa (valor dobra)', alvo: 1, recompensa: 6000, progresso: () => construida('linhaCompleta') ? 1 : 0 },
  { nome: 'Planta Fernanda Care', desc: 'Construa a planta Fernanda Care', alvo: 1, recompensa: 12000, progresso: () => construida('fernandaCare') ? 1 : 0 },
  { nome: 'Centro de P&D', desc: 'Construa o Centro de P&D', alvo: 1, recompensa: 60000, progresso: () => construida('centroPD') ? 1 : 0 },
  { nome: 'Segunda planta', desc: 'Construa a Planta 2', alvo: 1, recompensa: 120000, progresso: () => construida('planta2') ? 1 : 0 },
  { nome: 'Exportando cuidado', desc: 'Construa o Centro de exportação', alvo: 1, recompensa: 250000, progresso: () => construida('centroExportacao') ? 1 : 0 },
  { nome: 'Campus Fernanda Care', desc: 'Construa o Campus Fernanda Care', alvo: 1, recompensa: 800000, progresso: () => construida('campusFernandaCare') ? 1 : 0 },
  { nome: 'Hub global', desc: 'Construa o Hub global Fernanda Care', alvo: 1, recompensa: 2000000, progresso: () => construida('hubGlobal') ? 1 : 0 }
];
function verificarMissoes() {
  let avancou = false;
  while (E.missaoAtual < MISSOES.length && MISSOES[E.missaoAtual].progresso() >= MISSOES[E.missaoAtual].alvo) {
    const m = MISSOES[E.missaoAtual++];
    E.grana += m.recompensa;
    E.totalGanho += m.recompensa; E.totalGanhoCiclo += m.recompensa;
    toast('Missão cumprida: ' + m.nome + ' · +' + granaTxt(m.recompensa));
    flutuante('+' + granaTxt(m.recompensa));
    tocarSom('conquista');
    ganharXP(30);
    ganharXPSidney(25);
    avancou = true;
  }
  if (avancou) salvar();
}

/* ---------- conquistas (tiers bronze/prata/ouro/trofeu) ---------- */
const CONQUISTAS = [
  { id: 'primeiraVenda', tier: 'bronze', nome: 'Primeira venda', desc: 'Vender o primeiro produto', ok: () => E.totalPecas >= 1 },
  { id: 'galpaoDePe', tier: 'bronze', nome: 'Galpão de pé', desc: 'Construir o galpão', ok: () => construida('galpao') },
  { id: 'cemPecas', tier: 'prata', nome: 'Centena', desc: 'Vender 100 produtos', ok: () => E.totalPecas >= 100 },
  { id: 'automacao', tier: 'prata', nome: 'Piloto automático', desc: 'Alimentador + esteira construídos', ok: () => construida('alimentador') && construida('esteira') },
  { id: 'carinhoRavena', tier: 'bronze', nome: 'Amiga da Ravena', desc: 'Fazer carinho na mascote', ok: () => E.carinhos >= 1 },
  { id: 'urgente1', tier: 'prata', nome: 'Clínica atendida', desc: 'Entregar um pedido urgente', ok: () => E.pedidosUrgentes >= 1 },
  { id: 'salaLimpaOk', tier: 'prata', nome: 'Ambiente controlado', desc: 'Construir a sala limpa', ok: () => construida('salaLimpa') },
  { id: 'milPecas', tier: 'ouro', nome: 'Mil produtos', desc: 'Vender 1.000 produtos', ok: () => E.totalPecas >= 1000 },
  { id: 'consertador', tier: 'prata', nome: 'Mão na massa', desc: 'Consertar 5 máquinas', ok: () => E.consertos >= 5 },
  { id: 'puzzle1', tier: 'prata', nome: 'Eletricista de plantão', desc: 'Resolver 1 quebra grande no minigame', ok: () => E.puzzlesResolvidos >= 1 },
  { id: 'puzzle10', tier: 'ouro', nome: 'Troubleshooting pro', desc: 'Resolver 10 quebras grandes', ok: () => E.puzzlesResolvidos >= 10 },
  { id: 'evento1', tier: 'prata', nome: 'Gestão de crise', desc: 'Resolver 1 evento aleatório', ok: () => E.eventosResolvidos >= 1 },
  { id: 'evento10', tier: 'ouro', nome: 'Planta resiliente', desc: 'Resolver 10 eventos aleatórios', ok: () => E.eventosResolvidos >= 10 },
  { id: 'solar', tier: 'prata', nome: 'Energia limpa', desc: 'Zerar a conta de energia com painéis solares', ok: () => nivel('painelSolar') > 0 && energiaPorMinuto() <= 0 },
  { id: 'oee90', tier: 'ouro', nome: 'OEE de respeito', desc: 'OEE acima de 85% com a linha completa', ok: () => construida('linhaCompleta') && oee().total >= 0.85 },
  { id: 'dezMil', tier: 'trofeu', nome: 'Dez mil produtos', desc: 'Vender 10.000 produtos', ok: () => E.totalPecas >= 10000 },
  { id: 'plantaCompleta', tier: 'trofeu', nome: 'Fernanda Care', desc: 'Construir a planta Fernanda Care', ok: () => construida('fernandaCare') },
  { id: 'contratoRede', tier: 'ouro', nome: 'Rede de clínicas', desc: 'Concluir um contrato com rede de clínicas ou maior', ok: () => E.contratosConcluidos >= 3 },
  { id: 'reputacao5', tier: 'trofeu', nome: 'Cinco estrelas', desc: 'Reputação máxima (5/5)', ok: () => E.reputacao >= 5 },
  { id: 'produtoPremium', tier: 'trofeu', nome: 'Linha premium', desc: 'Pesquisar a linha premium Fernanda Care', ok: () => E.produtoNivel >= 4 },
  { id: 'marketing1', tier: 'bronze', nome: 'Marca conhecida', desc: 'Comprar uma campanha de marketing', ok: () => Object.values(E.campanhas).some(n => n > 0) },
  { id: 'engenheiroManutencao', tier: 'trofeu', nome: 'Engenheiro de Manutenção', desc: 'Promover um manutentor ao grau máximo', ok: () => E.manutentores.some(m => m.grau >= 4) },
  { id: 'prestigio1', tier: 'trofeu', nome: 'Nova planta', desc: 'Fazer o primeiro prestígio', ok: () => E.prestigios >= 1 },
  { id: 'centroPDok', tier: 'ouro', nome: 'Pesquisa própria', desc: 'Construir o Centro de P&D', ok: () => construida('centroPD') },
  { id: 'campusOk', tier: 'trofeu', nome: 'Campus Fernanda Care', desc: 'Construir o Campus', ok: () => construida('campusFernandaCare') },
  { id: 'boss1', tier: 'ouro', nome: 'Auditoria vencida', desc: 'Vencer 1 chefe de evento', ok: () => E.bossesVencidos >= 1 },
  { id: 'sidney10', tier: 'ouro', nome: 'Sidney nível 10', desc: 'Chegar ao nível 10 do personagem', ok: () => E.rpg.nivel >= 10 },
  { id: 'lendario1', tier: 'trofeu', nome: 'Item lendário', desc: 'Ter um equipamento lendário', ok: () =>
    JOGADOR_EQUIP.some(d => raridadeJogador(d.id) >= 3) ||
    E.manutentores.some(m => EQUIP_EQUIPE.some(d => raridadeEquipe(m, d.id) >= 3)) }
];
function verificarConquistas() {
  CONQUISTAS.forEach(c => {
    if (!E.conquistas[c.id] && c.ok()) {
      E.conquistas[c.id] = Date.now();
      toast(c.tier + ' Conquista: ' + c.nome + '!');
      som(1046, 0.15); setTimeout(() => som(1568, 0.25), 110);
      ganharXP(25);
      salvar();
    }
  });
}

/* ---------- baús por marcos de produção ---------- */
const BAUS = [
  { pecas: 100, grana: 250 }, { pecas: 500, grana: 1000 },
  { pecas: 2000, grana: 4000 }, { pecas: 10000, grana: 15000 },
  { pecas: 50000, grana: 60000 }
];
function verificarBaus() {
  BAUS.forEach(b => {
    if (E.totalPecas >= b.pecas && !E.bausColetados[b.pecas]) {
      E.bausColetados[b.pecas] = true;
      enfileirarRecompensa({ icone: 'bau', titulo: 'Baú de produção!',
        texto: b.pecas.toLocaleString('pt-BR') + ' produtos vendidos para as clínicas.',
        grana: b.grana, xp: 40, raridadeDrop: 0.6 });
      if (window.Cena3D && Cena3D.eventoVisual) Cena3D.eventoVisual('bau', true);
    }
  });
}

/* ---------- missões diárias (3/dia, por data) ---------- */
function diaHoje() {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
const DIARIAS_POOL = [
  { tipo: 'pecas', nome: 'Vender produtos', alvoBase: 25, contador: () => E.totalPecas },
  { tipo: 'grana', nome: 'Ganhar grana', alvoBase: 400, contador: () => Math.floor(E.totalGanho) },
  { tipo: 'compras', nome: 'Comprar melhorias/obras', alvoBase: 2, contador: () => E.totalCompras },
  { tipo: 'componentes', nome: 'Pegar componentes', alvoBase: 20, contador: () => E.totalComponentes },
  { tipo: 'consertos', nome: 'Consertos e puzzles', alvoBase: 1, contador: () => E.consertos + E.puzzlesResolvidos }
];
function gerarDiarias() {
  if (E.diarias && E.diarias.data === diaHoje()) return;
  let semente = 0;
  diaHoje().split('').forEach(ch => { semente = (semente * 31 + ch.charCodeAt(0)) >>> 0; });
  const sorteio = () => { semente = (semente * 1103515245 + 12345) >>> 0; return semente / 4294967296; };
  const escala = 1 + qtdConstrucoes() * 0.6;
  const pool = DIARIAS_POOL.slice();
  const itens = [];
  for (let i = 0; i < 3 && pool.length; i++) {
    const def = pool.splice(Math.floor(sorteio() * pool.length), 1)[0];
    const alvo = Math.max(1, Math.round(def.alvoBase * escala));
    itens.push({ tipo: def.tipo, nome: def.nome, alvo, base: def.contador(),
      recompensa: Math.round(60 * escala + alvo * 2), feito: false });
  }
  E.diarias = { data: diaHoje(), itens };
}
function verificarDiarias() {
  gerarDiarias();
  E.diarias.itens.forEach(item => {
    if (item.feito) return;
    const def = DIARIAS_POOL.find(d => d.tipo === item.tipo);
    if (def && def.contador() - item.base >= item.alvo) {
      item.feito = true;
      E.grana += item.recompensa;
      E.totalGanho += item.recompensa; E.totalGanhoCiclo += item.recompensa;
      toast('Diária cumprida: ' + item.nome + ' · +' + granaTxt(item.recompensa));
      ganharXP(30);
      salvar();
    }
  });
}

/* ---------- streak de retorno ---------- */
function verificarStreak() {
  const hoje = diaHoje();
  if (!E.streak.ultimoDia) { E.streak = { ultimoDia: hoje, sequencia: 1 }; return; }
  if (E.streak.ultimoDia === hoje) return;
  const ontem = new Date(Date.now() - 86400000);
  const ontemTxt = ontem.getFullYear() + '-' + String(ontem.getMonth() + 1).padStart(2, '0') +
    '-' + String(ontem.getDate()).padStart(2, '0');
  E.streak.sequencia = E.streak.ultimoDia === ontemTxt ? E.streak.sequencia + 1 : 1;
  E.streak.ultimoDia = hoje;
  const premio = 75 * Math.min(E.streak.sequencia, 14) + Math.round(valorPeca() * 5);
  enfileirarRecompensa({ icone: 'nascerSol', titulo: 'Bem-vinda de volta!',
    texto: 'Sequência de ' + E.streak.sequencia + ' dia(s) cuidando da Fernanda Care.',
    grana: premio, xp: 20 });
}

/* ---------- verificações pós-evento ---------- */
function posEvento() {
  verificarMissoes();
  verificarDiarias();
  verificarConquistas();
  verificarBaus();
  verificarColecionaveis();
}

/* ---------- pedido urgente de clínica (paga dobrado + roleta) ---------- */
function agendarPedidoUrgente(minSeg, maxSeg) {
  E.proximoEvento = Date.now() + (minSeg + Math.random() * (maxSeg - minSeg)) * 1000;
}
function iniciarPedidoUrgente() {
  const porMinuto = pecasPorSegundo() * 60 * captura();
  const alvo = Math.max(10, Math.min(120, Math.round(porMinuto * 1.5) + capacidadeTotal() * 2));
  E.evento = { alvo, entregues: 0, terminaEm: Date.now() + 120000 };
  toast('Pedido urgente de clínica! Venda ' + alvo + ' produtos em 2 min — pagando DOBRADO!');
  alarme();
  if (window.Cena3D && Cena3D.eventoVisual) Cena3D.eventoVisual('pedidoUrgente', true);
  atualizarHUD();
  salvar();
}
function encerrarPedidoUrgente(cumpriu) {
  E.evento = null;
  if (window.Cena3D && Cena3D.eventoVisual) Cena3D.eventoVisual('pedidoUrgente', false);
  agendarPedidoUrgente(240, 420);
  if (cumpriu) {
    E.pedidosUrgentes++;
    const sorte = Math.random();
    const premio = sorte < 0.45
      ? { grana: Math.round(valorPeca() * 25 + 200) }
      : sorte < 0.75 ? { buffMin: 3 } : { pecas: capacidadeTotal() };
    enfileirarRecompensa(Object.assign({ icone: 'roleta', roleta: true, raridadeDrop: 0.4,
      titulo: 'Pedido urgente entregue!',
      texto: 'A clínica agradeceu — e mandou um prêmio surpresa. Gira a roleta!' }, premio));
    ganharXP(40);
  } else {
    toast('O pedido urgente expirou. A clínica vai esperar a próxima.');
  }
  posEvento();
  atualizarHUD();
  salvar();
}
function registrarVendaEvento(qtd) {
  if (E.contratoAtivo) {
    E.contratoAtivo.entregues += qtd;
    if (E.contratoAtivo.entregues >= E.contratoAtivo.volume) concluirContrato();
  }
  if (!E.evento) return;
  E.evento.entregues += qtd;
  if (E.evento.entregues >= E.evento.alvo) encerrarPedidoUrgente(true);
}
function atualizarEventoHUD() {
  const el = $('hud-evento');
  const partes = [];
  if (E.evento) {
    const resta = Math.max(0, Math.ceil((E.evento.terminaEm - Date.now()) / 1000));
    partes.push('Urgente: ' + E.evento.entregues + '/' + E.evento.alvo + ' · ' +
      Math.floor(resta / 60) + ':' + String(resta % 60).padStart(2, '0') + ' · x2');
  }
  if (E.eventoAleatorio) {
    const def = EVENTOS[E.eventoAleatorio.tipo];
    const resta = Math.max(0, Math.ceil((E.eventoAleatorio.terminaEm - Date.now()) / 1000));
    partes.push(iconeSVG(def.icone) + ' ' + def.nome + ' · ' + resta + 's');
  }
  if (partes.length) pulsarSeMudou(el,
    (E.evento ? E.evento.entregues + '/' + E.evento.alvo : '') + '|' +
    (E.eventoAleatorio ? E.eventoAleatorio.tipo : ''));
  el.hidden = !partes.length;
  el.innerHTML = partes.join('  ·  ');
}

/* ---------- eventos aleatórios da planta ---------- */
const EVENTOS = {
  quedaEnergia: { icone: 'plug', nome: 'Queda de energia', duracao: 75,
    desc: 'A rede caiu! Produção parada — gerador/nobreak seguram a planta.' },
  tempestade: { icone: 'nuvemRaio', nome: 'Tempestade', duracao: 120,
    desc: 'Tempestade forte: entregas e produção a meia força.' },
  incendio: { icone: 'fogo', nome: 'Incêndio!', duracao: 150,
    desc: 'Fogo na planta! Produção parada até apagar (extintor na cena).' },
  curtoCircuito: { icone: 'raio', nome: 'Curto-circuito', duracao: 90,
    desc: 'Uma etapa parou: religue o disjuntor no quadro elétrico.' },
  vazamento: { icone: 'gota', nome: 'Vazamento', duracao: 120,
    desc: 'Vazamento de água: custo por minuto até fechar o registro.' },
  faltaMateriaPrima: { icone: 'componente', nome: 'Falta de matéria-prima', duracao: 120,
    desc: 'Sem componentes: alimentador parado, mas o preço sobe 30%.' },
  greveFornecedor: { icone: 'caminhao', nome: 'Greve do fornecedor', duracao: 180,
    desc: 'Fornecedor parado: sem matéria-prima (ou pague mais caro na loja).' },
  auditoriaQualidade: { icone: 'os', nome: 'Auditoria de qualidade', duracao: 30,
    desc: 'Auditoria surpresa conferindo o refugo da planta…' },
  funcionarioDoente: { icone: 'termometro', nome: 'Funcionário doente', duracao: 120,
    desc: 'Parte da equipe de atestado: produção a 70% por um tempo.' },
  demandaViral: { icone: 'celular', nome: 'Demanda viral!', duracao: 120,
    desc: 'Um vídeo viralizou: clínicas querendo tudo — preço +50%!' },
  guerraPreco: { icone: 'etiqueta', nome: 'Guerra de preço', duracao: 150,
    desc: 'Concorrente baixou o preço: o seu caiu 30%. Baixe o preço na loja pra manter o volume.' }
};
function eventoAtivo(tipo) { return !!(E.eventoAleatorio && E.eventoAleatorio.tipo === tipo); }
/* Multiplicador do evento sobre a linha (1 = normal). */
function eventoMultLinha() {
  if (!E.eventoAleatorio) return 1;
  switch (E.eventoAleatorio.tipo) {
    case 'quedaEnergia': return nivel('gerador') > 0 ? 0.7 : nivel('nobreak') > 0 ? 0.35 : 0;
    case 'incendio': return 0;
    case 'tempestade': return nivel('paraRaios') > 0 ? 0.85 : 0.5;
    case 'curtoCircuito': return 0.55;
    case 'vazamento': return 0.9;
    case 'funcionarioDoente': return 0.7;
    case 'guerraPreco': return E.eventoAleatorio.baixouPreco ? 1.3 : 1;
    case 'faltaMateriaPrima': case 'greveFornecedor': return 0;
    default: return 1;
  }
}
function eventoMultPassiva() {
  if (!E.eventoAleatorio) return 1;
  if (E.eventoAleatorio.tipo === 'incendio') return 0;
  if (E.eventoAleatorio.tipo === 'quedaEnergia') return nivel('gerador') > 0 ? 0.7 : 0;
  if (E.eventoAleatorio.tipo === 'tempestade') return 0.5;
  return 1;
}
function iniciarEventoAleatorio() {
  const tipos = Object.keys(EVENTOS).filter(t =>
    t !== 'auditoriaQualidade' || construida('salaLimpa'));
  const tipo = tipos[Math.floor(Math.random() * tipos.length)];
  const def = EVENTOS[tipo];
  let duracao = def.duracao;
  if (tipo === 'incendio' && nivel('sprinklers') > 0) duracao = 25; /* apaga sozinho rápido */
  if (tipo === 'quedaEnergia' && nivel('nobreak') > 0) duracao = Math.round(duracao * 0.5);
  E.eventoAleatorio = { tipo, terminaEm: Date.now() + duracao * 1000 };
  E.eventosOcorridos++;
  toast(def.nome + ' — ' + def.desc);
  alarme();
  vibrar(120);
  if (window.Cena3D && Cena3D.eventoVisual) Cena3D.eventoVisual(tipo, true);
  if (tipo === 'auditoriaQualidade') {
    if (refugo() <= 0.03) {
      const bonus = Math.round(300 + valorPeca() * 20);
      E.grana += bonus; E.totalGanho += bonus; E.totalGanhoCiclo += bonus;
      enfileirarRecompensa({ icone: 'medalha', titulo: 'Auditoria aprovada!',
        texto: 'Refugo baixíssimo: certificação de qualidade renovada.', grana: bonus, xp: 50 });
    } else {
      const multa = Math.min(E.grana, Math.round(150 + valorPeca() * 10));
      E.grana -= multa;
      toast('Auditoria: refugo de ' + (refugo() * 100).toFixed(1).replace('.', ',') +
        '% — multa de ' + granaTxt(multa) + '. Sala limpa e testes ajudam!');
    }
  }
  atualizarHUD();
  salvar();
}
function encerrarEventoAleatorio(resolvido) {
  if (!E.eventoAleatorio) return;
  const tipo = E.eventoAleatorio.tipo;
  const def = EVENTOS[tipo];
  E.eventoAleatorio = null;
  E.proximoEventoAleatorio = Date.now() + (300 + Math.random() * 360) * 1000;
  if (window.Cena3D && Cena3D.eventoVisual) Cena3D.eventoVisual(tipo, false);
  if (resolvido) {
    E.eventosResolvidos++;
    const premio = Math.round(120 + 60 * qtdConstrucoes() + valorPeca() * 8);
    E.grana += premio; E.totalGanho += premio; E.totalGanhoCiclo += premio;
    toast(def.nome + ' resolvido! +' + granaTxt(premio));
    flutuante('+' + granaTxt(premio));
    som(784, 0.14); setTimeout(() => som(1175, 0.22), 110);
    ganharXP(45);
  } else {
    toast(def.nome + ' acabou.');
  }
  posEvento();
  atualizarHUD();
  salvar();
}

/* ---------- tutorial (do zero) ---------- */
const TUTORIAL = [
  'Terreno vazio! Pegue componentes (silicone + eletrônica) na pilha do fornecedor',
  'Leve até a BANCADA manual pra montar o acessório de fisioterapia',
  'Pegue o produto pronto e venda na mesinha pra clínica parceira',
  'Juntou R$ 60? Abra Construir e levante o GALPÃO — depois injetora, esteira…',
  'Cada obra constrói uma etapa: robôs, sala limpa, testes… até a planta Fernanda Care',
  'Zoom: botões +/−, pinça na tela ou roda do mouse. Faça carinho na Ravena pra ganhar bônus!',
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
  if (!texto) { esconderComTransicao($('tutorial')); return; }
  pulsarSeMudou($('tutorial'), texto);
  mostrarComTransicao($('tutorial'));
  $('tutorial-texto').textContent = texto;
}
$('tutorial-fechar').addEventListener('click', () => avancarTutorial(TUTORIAL.length - 1));

/* ---------- hooks chamados pela cena 3D ---------- */
let avisoMochilaCheia = 0;
function nomeMaquina(idNome) {
  const c = CONSTRUCAO_POR_ID[idNome];
  return c ? c.nome : String(idNome);
}
function atualizarAlertaQuebra() {
  const nomes = Object.keys(maquinasQuebradas);
  const el = $('alerta-quebra');
  el.hidden = !nomes.length;
  if (!nomes.length) return;
  el.innerHTML = iconeSVG('alerta') + ' ' + nomes.map(idNome => {
    const os = osAbertaDaMaquina(idNome);
    if (!os) return nomeMaquina(idNome) + ' quebrou!';
    const esp = especialidadeInfo(os.tipo);
    const situacao = os.status === 'em atendimento' ? esp.nome + ' atendendo'
      : os.responsavelIndice != null ? esp.nome + ' a caminho'
      : osSemEspecialista(os) ? 'contrate ' + esp.artigo + '!'
      : 'na fila (' + esp.plural.toLowerCase() + ' ocupados)';
    return 'OS #' + os.numero + ' ' + iconeSVG(esp.icone) + ' ' + os.maquinaNome + ' — ' + os.falha +
      ' (precisa de ' + esp.nome.toLowerCase() + ' · ' + situacao + ')';
  }).join(' · ');
}

/* ---------- ordens de serviço (OS) por especialidade ----------
   Quebrou -> abre OS classificada -> atribui ao primeiro especialista livre
   da área. Sem especialista contratado, ninguém vai: OS fica 'aguardando'
   pro jogador consertar (manual ou puzzle). Especialistas ocupados: fila,
   reatribuída quando uma OS fecha (prioridade maior primeiro). */
function osAbertaDaMaquina(idNome) {
  return (E.ordensServico || []).find(os => os.maquinaId === idNome) || null;
}
function especialistas(tipo) { /* índices em E.manutentores */
  garantirManutentores();
  return E.manutentores
    .map((m, i) => (m.especialidade === tipo ? i : -1))
    .filter(i => i >= 0);
}
function osSemEspecialista(os) {
  return os.responsavelIndice == null && especialistas(os.tipo).length === 0;
}
function classificarFalha(idNome) {
  const mapa = FALHAS_POR_MAQUINA[idNome];
  let tipo;
  if (mapa) {
    const tipos = Object.keys(mapa.pesos);
    let sorteio = Math.random() * tipos.reduce((s, t) => s + mapa.pesos[t], 0);
    tipo = tipos[tipos.length - 1];
    for (const t of tipos) { sorteio -= mapa.pesos[t]; if (sorteio <= 0) { tipo = t; break; } }
    const falhas = mapa.falhas[tipo] || especialidadeInfo(tipo).falhas;
    return { tipo, falha: falhas[Math.floor(Math.random() * falhas.length)] };
  }
  tipo = ORDEM_ESPECIALIDADES[Math.floor(Math.random() * ORDEM_ESPECIALIDADES.length)];
  const falhas = especialidadeInfo(tipo).falhas;
  return { tipo, falha: falhas[Math.floor(Math.random() * falhas.length)] };
}
function prioridadeOS(idNome, grande) {
  if (grande) return 'critica'; /* quebra grande / puzzle */
  if (PRIORIDADE_POR_MAQUINA[idNome] === 'critica') return 'critica'; /* linha completa / planta */
  /* com a linha completa montada, gargalo parado para a linha inteira */
  if (construida('linhaCompleta') && (idNome === 'injetora' || idNome === 'esteira')) return 'critica';
  return PRIORIDADE_POR_MAQUINA[idNome] || 'normal';
}
function manutentorLivre(indice, excetoOS) {
  return !E.ordensServico.some(os => os !== excetoOS &&
    os.responsavelIndice === indice &&
    (os.status === 'atribuida' || os.status === 'em atendimento'));
}
function atribuirOS(os) {
  if (os.responsavelIndice != null) {
    const atual = E.manutentores[os.responsavelIndice];
    if (atual && atual.especialidade === os.tipo) return true; /* já tem o especialista certo */
    os.responsavelIndice = null; /* responsável inválido/área errada: volta pra fila */
    if (os.status !== 'aguardando') os.status = 'aguardando';
  }
  const livre = especialistas(os.tipo).find(i => manutentorLivre(i, os));
  if (livre === undefined) { os.status = 'aguardando'; return false; }
  os.responsavelIndice = livre;
  os.status = 'atribuida';
  return true;
}
/* Reatribui a fila (crítica primeiro, depois nº menor). Devolve as OS que
   ganharam responsável agora. Não sincroniza a cena: quem chama decide. */
function reatribuirFilaOS() {
  if (!Array.isArray(E.ordensServico)) E.ordensServico = [];
  const fila = E.ordensServico
    .filter(os => os.status === 'aguardando' || os.responsavelIndice == null)
    .sort((a, b) => (PRIORIDADE_PESO[b.prioridade] || 0) - (PRIORIDADE_PESO[a.prioridade] || 0) ||
      a.numero - b.numero);
  const atribuidas = [];
  fila.forEach(os => { if (atribuirOS(os)) atribuidas.push(os); });
  return atribuidas;
}
function criarOS(idNome, grande) {
  const existente = osAbertaDaMaquina(idNome);
  if (existente) {
    if (grande) existente.prioridade = 'critica';
    atribuirOS(existente);
    return existente;
  }
  const { tipo, falha } = classificarFalha(idNome);
  const os = {
    numero: E.osProximoNumero++,
    maquinaId: idNome,
    maquinaNome: nomeMaquina(idNome),
    tipo, falha,
    prioridade: prioridadeOS(idNome, grande),
    abertaEm: Date.now(),
    status: 'aguardando',
    responsavelIndice: null
  };
  E.ordensServico.push(os);
  atribuirOS(os);
  return os;
}
/* Fecha a OS da máquina, move pro histórico (cap 30) e reatribui a fila. */
function fecharOS(idNome, resolucao) {
  const os = osAbertaDaMaquina(idNome);
  if (!os) return null;
  os.status = 'concluida';
  os.fechadaEm = Date.now();
  os.resolucao = resolucao; /* 'manutentor' | 'jogador' | 'puzzle' */
  E.ordensServico = E.ordensServico.filter(o => o !== os);
  E.osHistorico.unshift(os);
  E.osHistorico = E.osHistorico.slice(0, 30);
  reatribuirFilaOS();
  return os;
}
function nomeManutentor(indice) {
  const m = E.manutentores[indice];
  if (!m) return '—';
  if (m.nome) return m.nome;
  const esp = especialidadeInfo(m.especialidade);
  const posicao = E.manutentores.slice(0, indice + 1)
    .filter(x => x.especialidade === m.especialidade).length;
  return esp.nome + ' ' + posicao;
}
function tempoAbertaTxt(desde) {
  const seg = Math.max(0, Math.floor((Date.now() - desde) / 1000));
  if (seg < 60) return seg + 's';
  const min = Math.floor(seg / 60);
  return min < 60 ? min + 'min' : Math.floor(min / 60) + 'h ' + (min % 60) + 'min';
}
const hooks = {
  tentarPegarChapa() {
    if (E.chapas >= capacidadeTotal()) {
      const agora = Date.now();
      if (agora - avisoMochilaCheia > 2500) {
        avisoMochilaCheia = agora;
        toast(construida('alimentador')
          ? 'Cheio de componentes!'
          : 'Cheio de componentes! Leve pra ' + (construida('injetora') ? 'INJETORA' : 'BANCADA'));
        tocarSom('erro');
      }
      return -1;
    }
    E.chapas++;
    E.totalComponentes++;
    /* luvas de precisão + Técnica: chance de pegar +1 extra de uma vez */
    const chanceExtra = Math.min(0.6, 0.08 * nivelJogador('luvas') + 0.01 * atributo('tecnica'));
    if (Math.random() < chanceExtra && E.chapas < capacidadeTotal()) {
      E.chapas++; E.totalComponentes++;
    }
    tocarSom('pop');
    vibrar(14);
    avancarTutorial(1);
    posEvento();
    atualizarHUD();
    salvar();
    return E.chapas;
  },
  entregarChapas(maximo) {
    const qtd = Math.min(E.chapas, maximo);
    if (qtd <= 0) return 0;
    E.chapas -= qtd;
    tocarSom('pop');
    setTimeout(() => som(680, 0.14, 'triangle'), 110);
    vibrar(35);
    avancarTutorial(2);
    atualizarHUD();
    salvar();
    return qtd;
  },
  tentarPegar() {
    if (E.carregando >= capacidadeTotal()) {
      const agora = Date.now();
      if (agora - avisoMochilaCheia > 2500) {
        avisoMochilaCheia = agora;
        toast('Cheio de produtos! Leve pra mesinha de VENDA');
        tocarSom('erro');
      }
      return -1;
    }
    E.carregando++;
    const chanceExtraP = Math.min(0.6, 0.08 * nivelJogador('luvas') + 0.01 * atributo('tecnica'));
    if (Math.random() < chanceExtraP && E.carregando < capacidadeTotal()) E.carregando++;
    tocarSom('pop');
    vibrar(18);
    avancarTutorial(3);
    atualizarHUD();
    salvar();
    return E.carregando;
  },
  venderCarregadas() {
    if (E.carregando <= 0) return { qtd: 0, total: 0 };
    const qtd = E.carregando;
    const total = qtd * valorPeca() * (E.evento ? 2 : 1) *
      (1 + 0.03 * nivelJogador('patinete') + 0.01 * atributo('forca') +
        0.10 * nivelJogador('veiculo'));
    E.carregando = 0;
    E.grana += total;
    E.totalGanho += total; E.totalGanhoCiclo += total;
    E.totalPecas += qtd;
    flutuante('+' + granaTxt(total));
    tocarSom('moeda');
    vibrar(45);
    avancarTutorial(3);
    ganharXP(qtd);
    ganharXPSidney(qtd);
    danificarBoss(qtd * 3);
    registrarVendaEvento(qtd);
    posEvento();
    atualizarHUD();
    salvar();
    return { qtd, total };
  },
  vendaAutomatica(origem, qtd) {
    const pecas = qtd || (origem === 'agv' ? 5 : 1);
    const total = pecas * valorPeca() * multAutomacao() * turno().mult *
      (E.evento ? 2 : 1) * (1 - refugo());
    E.grana += total;
    E.totalGanho += total; E.totalGanhoCiclo += total;
    E.totalPecas += pecas;
    if (origem === 'agv' || origem === 'roboEmbalagem') {
      flutuante('+' + granaTxt(total), true);
    }
    ganharXP(pecas);
    ganharXPSidney(pecas * 0.2);
    danificarBoss(pecas * 0.3);
    registrarVendaEvento(pecas);
    posEvento();
    atualizarHUD();
    return total;
  },
  maquinaQuebrou(idNome) {
    if (maquinasQuebradas[idNome] && osAbertaDaMaquina(idNome)) return;
    const jaQuebrada = !!maquinasQuebradas[idNome];
    maquinasQuebradas[idNome] = maquinasQuebradas[idNome] || Date.now();
    if (!jaQuebrada) E.quebras++;
    const os = criarOS(idNome, false);
    const esp = especialidadeInfo(os.tipo);
    atualizarAlertaQuebra();
    alarme();
    vibrar(120);
    if (os.responsavelIndice != null) {
      toast('OS #' + os.numero + ' ' + os.maquinaNome + ': ' + os.falha +
        ' — ' + nomeManutentor(os.responsavelIndice) + ' já está a caminho!');
    } else if (osSemEspecialista(os)) {
      toast('OS #' + os.numero + ': contrate ' + esp.artigo +
        ' — ninguém da área pra atender ' + os.maquinaNome + ' (' + os.falha + '). Vá consertar você!');
    } else {
      toast('OS #' + os.numero + ' ' + os.maquinaNome + ': ' + os.falha +
        ' — na fila, ' + esp.plural.toLowerCase() + ' ocupados.');
    }
    sincronizarCena(); /* cena vê a OS + responsável e manda o NPC da área */
    atualizarHUD();
    salvar();
  },
  /* 3º arg: índice em manutentores de quem consertou (pode ser null) */
  maquinaConsertada(idNome, porManutentor, manutentorIndice) {
    const os = osAbertaDaMaquina(idNome);
    if (!maquinasQuebradas[idNome] && !os) return;
    delete maquinasQuebradas[idNome];
    E.consertos++;
    const viaPuzzle = puzzleResolvidoMaquina === idNome;
    if (viaPuzzle) puzzleResolvidoMaquina = null;
    const indiceValido = Number.isInteger(manutentorIndice) &&
      !!E.manutentores[manutentorIndice];
    if (porManutentor && !viaPuzzle) {
      /* XP pra quem realmente consertou: índice da cena, senão o responsável da OS */
      const alvo = indiceValido ? manutentorIndice
        : (os && os.responsavelIndice != null ? os.responsavelIndice : null);
      if (alvo != null) creditarConsertoManutentor(alvo);
      else if (!os) creditarConsertoManutentor(); /* cena antiga, sem OS: comportamento v5 */
    }
    if (!porManutentor) ganharXPSidney(20 * (talento('engenheiroChefe') ? 2 : 1));
    danificarBoss(30);
    fecharOS(idNome, viaPuzzle ? 'puzzle' : porManutentor ? 'manutentor' : 'jogador');
    atualizarAlertaQuebra();
    toast(nomeMaquina(idNome) + ' consertada e rodando de novo!' +
      (os ? ' (OS #' + os.numero + ' concluída)' : ''));
    som(784, 0.14); setTimeout(() => som(1175, 0.2), 100);
    ganharXP(15);
    posEvento();
    sincronizarCena(); /* fila reatribuída: próximo especialista parte */
    atualizarHUD();
    salvar();
  },
  /* cena chama quando o NPC certo parte pra máquina */
  osAtribuida(numero, manutentorIndice) {
    const os = E.ordensServico.find(o => o.numero === numero);
    if (!os) return;
    if (Number.isInteger(manutentorIndice) && E.manutentores[manutentorIndice] &&
        E.manutentores[manutentorIndice].especialidade === os.tipo) {
      os.responsavelIndice = manutentorIndice;
    }
    if (os.responsavelIndice != null) os.status = 'em atendimento';
    atualizarAlertaQuebra();
    atualizarHUD();
    salvar();
    /* sem sincronizarCena aqui: foi a cena que avisou, evita eco de despacho */
  },
  quebraGrande(idNome) {
    /* OS da quebra grande é crítica; se a cena chamar sem maquinaQuebrou antes,
       abre a OS aqui mesmo pra não ficar quebra sem ordem */
    if (!maquinasQuebradas[idNome]) {
      maquinasQuebradas[idNome] = Date.now();
      E.quebras++;
    }
    const os = criarOS(idNome, true);
    atualizarAlertaQuebra();
    sincronizarCena();
    atualizarHUD();
    salvar();
    abrirPuzzle(idNome, os);
  },
  /* dormindo=true (a cena avisa via JogoCallbacks.carinhoRavena(dormindo)
     ou hooks.ravenaBonus(dormindo)): bônus menor, sem acordar a mascote */
  ravenaBonus(dormindo) {
    E.carinhos++;
    const mult = dormindo ? 1.2 : 1.5;
    const duracaoSeg = dormindo ? 90 : 120;
    E.buffRavenaMult = mult;
    E.buffRavenaAte = Math.max(Date.now(), E.buffRavenaAte) + duracaoSeg * 1000;
    toast(dormindo
      ? 'Ela está dormindo... carinho bem de leve: +20% no valor por 90s (bônus menor).'
      : 'Carinho na Ravena! +50% no valor dos produtos por 2 min');
    flutuante('+' + Math.round((mult - 1) * 100) + '%');
    som(988, 0.12); setTimeout(() => som(1319, 0.18), 100);
    vibrar(40);
    ganharXP(10);
    posEvento();
    atualizarHUD();
    salvar();
    return { mult, duracaoSeg, dormindo: !!dormindo };
  },
  eventoResolvido(tipo) {
    if (E.eventoAleatorio && E.eventoAleatorio.tipo === tipo) encerrarEventoAleatorio(true);
  },
  /* v12: cena avisa FPS/qualidade adaptativa (Config mostra de verdade) */
  performance(fps, rotuloQualidade) {
    const el = $('perf-info');
    if (el) el.textContent = 'Desempenho: ' + fps + ' FPS · qualidade ' +
      rotuloQualidade + (E.qualidadeGrafica === 'auto' ? ' (automática)' : '');
  },
  /* v12: prompt contextual perto de bancada/injetora/venda/quebra etc. */
  interacao(texto, detalhe) {
    if (window.FernandaCore) FernandaCore.mostrarInteracao(texto || '', detalhe || '');
  }
};

/* Callbacks que a cena pode chamar (contrato documentado no README):
   JogoCallbacks.noEscritorio(dentro, distancia, angulo) e
   JogoCallbacks.carinhoRavena(dormindo). */
window.JogoCallbacks.carinhoRavena = dormindo => hooks.ravenaBonus(!!dormindo);
window.Jogo.carinhoRavena = window.JogoCallbacks.carinhoRavena;

/* ---------- loja ---------- */
function custoDe(m) { return Math.ceil(m.custo * Math.pow(m.crescimento, nivel(m.id))); }
function melhoriaLiberada(m) {
  if (m.requer && !construida(m.requer)) return false;
  if (m.requerNivel && nivel(m.requerNivel.id) < m.requerNivel.n) return false;
  return true;
}
function chipsPrestigio() {
  if (!construida('fernandaCare') && E.totalGanhoCiclo < 60000) return 0;
  return Math.min(25, Math.max(1, Math.floor(Math.sqrt(E.totalGanhoCiclo / 8000)))); /* teto anti-explosão */
}

function montarLoja() { atualizarLoja(); }
function atualizarLoja() {
  /* --- construção: próxima em destaque + fila bloqueada + feitas --- */
  const sec = $('secao-construcao');
  sec.innerHTML = '';
  const prox = proximaConstrucao();
  if (prox) {
    const pct = Math.min(100, E.grana / custoObra(prox) * 100);
    const card = document.createElement('div');
    card.className = 'item destaque';
    card.innerHTML =
      '<div class="icone grande">' + iconeSVG(prox.icone) + '</div>' +
      '<div class="info"><div class="nome">Próxima obra: ' + prox.nome + '</div>' +
      '<div class="desc">' + prox.desc + '</div>' +
      '<div class="desc">' + iconeSVG('raio') + ' ' + prox.energia + '/min · ' + iconeSVG('equipe') + ' +' + prox.operadores + ' operador(es)</div>' +
      '<div class="progresso"><div style="width:' + pct + '%"></div></div>' +
      '<div class="desc">' + granaTxt(Math.min(E.grana, custoObra(prox))) + ' / ' + granaTxt(custoObra(prox)) + '</div></div>';
    const btn = document.createElement('button');
    btn.className = 'comprar';
    btn.textContent = 'Construir\n' + granaTxt(custoObra(prox));
    btn.disabled = E.grana < custoObra(prox);
    btn.addEventListener('click', () => construirObra(prox));
    card.appendChild(btn);
    sec.appendChild(card);
    CONSTRUCOES.slice(CONSTRUCOES.indexOf(prox) + 1).forEach(c => {
      const item = document.createElement('div');
      item.className = 'item bloqueado';
      item.innerHTML = '<div class="icone">' + iconeSVG('cadeado') + '</div><div class="info">' +
        '<div class="nome">' + iconeSVG(c.icone) + ' ' + c.nome + '</div>' +
        '<div class="desc">' + c.desc + '</div></div>' +
        '<div class="preco-futuro">' + granaTxt(c.custo) + '</div>';
      sec.appendChild(item);
    });
  } else {
    sec.innerHTML = '<div class="item destaque"><div class="icone grande">' + iconeSVG('flor') + '</div>' +
      '<div class="info"><div class="nome">Planta Fernanda Care completa!</div>' +
      '<div class="desc">Todas as obras prontas. Que tal um prestígio e uma nova planta?</div></div></div>';
  }
  const feitas = CONSTRUCOES.filter(c => construida(c.id));
  if (feitas.length) {
    const linha = document.createElement('p');
    linha.className = 'mini';
    linha.innerHTML = iconeSVG('check') + ' Já construído: ' +
      feitas.map(c => iconeSVG(c.icone) + ' ' + c.nome).join(' · ');
    sec.appendChild(linha);
  }

  /* --- evento aleatório ativo: pagar pra resolver (fornecedor/vazamento) --- */
  const evBox = $('evento-box');
  evBox.innerHTML = '';
  if (E.eventoAleatorio) {
    const def = EVENTOS[E.eventoAleatorio.tipo];
    const item = document.createElement('div');
    item.className = 'item evento-ativo';
    item.innerHTML = '<div class="icone">' + iconeSVG(def.icone) + '</div><div class="info">' +
      '<div class="nome">' + def.nome + ' (ativo)</div><div class="desc">' + def.desc + '</div></div>';
    if (E.eventoAleatorio.tipo === 'guerraPreco' && !E.eventoAleatorio.baixouPreco) {
      const btn = document.createElement('button');
      btn.className = 'comprar';
      btn.textContent = 'Baixar preço\n(−15%, volume +30%)';
      btn.addEventListener('click', () => {
        E.eventoAleatorio.baixouPreco = true;
        toast('Preço baixado: volume subindo pra segurar os clientes!');
        atualizarHUD(); salvar();
      });
      item.appendChild(btn);
    }
    if (['greveFornecedor', 'faltaMateriaPrima', 'vazamento'].includes(E.eventoAleatorio.tipo)) {
      const preco = Math.round(200 + valorPeca() * 15);
      const btn = document.createElement('button');
      btn.className = 'comprar';
      btn.textContent = 'Resolver\n' + granaTxt(preco);
      btn.disabled = E.grana < preco;
      btn.addEventListener('click', () => {
        if (E.grana < preco) return;
        E.grana -= preco;
        encerrarEventoAleatorio(true);
      });
      item.appendChild(btn);
    }
    evBox.appendChild(item);
  }

  /* --- melhorias --- */
  const lista = $('lista-melhorias');
  lista.innerHTML = '';
  MELHORIAS.forEach(m => {
    const liberada = melhoriaLiberada(m);
    const n = nivel(m.id);
    const item = document.createElement('div');
    item.className = 'item' + (liberada ? '' : ' bloqueado');
    item.innerHTML =
      '<div class="icone">' + iconeSVG(liberada ? m.icone : 'cadeado') + '</div>' +
      '<div class="info"><div class="nome">' + m.nome +
      (n > 0 ? ' <span class="nivel">Nv ' + n + '</span>' : '') + '</div>' +
      '<div class="desc">' + (liberada ? m.desc(n + 1)
        : m.requer && !construida(m.requer)
          ? 'Requer construir: ' + CONSTRUCAO_POR_ID[m.requer].nome
          : 'Requer outra melhoria primeiro') + '</div></div>';
    const btn = document.createElement('button');
    btn.className = 'comprar';
    if (!liberada) { btn.innerHTML = iconeSVG('cadeado'); btn.disabled = true; }
    else if (n >= m.max) { btn.textContent = 'MÁXIMO'; btn.disabled = true; btn.classList.add('maximo'); }
    else {
      const custo = custoDe(m);
      btn.textContent = 'Comprar\n' + granaTxt(custo);
      btn.disabled = E.grana < custo;
      if (E.grana >= custo) btn.classList.add('pode-comprar');
      btn.addEventListener('click', () => comprarMelhoria(m));
    }
    item.appendChild(btn);
    lista.appendChild(item);
  });

  renderContratos();
  renderFinais();
  renderOS();
  renderEquipe();
  renderVoce();
  renderHistoria();
  renderEscritorio();
  renderMapa();

  /* --- missões / diárias / conquistas --- */
  const missao = MISSOES[E.missaoAtual];
  $('lista-missoes').innerHTML = missao
    ? '<div class="item"><div class="icone">' + iconeSVG('alvo') + '</div><div class="info">' +
      '<div class="nome">' + missao.nome + ' <span class="nivel">+' + granaTxt(missao.recompensa) + '</span></div>' +
      '<div class="desc">' + missao.desc + '</div>' +
      '<div class="progresso"><div style="width:' +
      Math.min(100, missao.progresso() / missao.alvo * 100) + '%"></div></div>' +
      '<div class="desc">' + Math.min(missao.progresso(), missao.alvo) + '/' + missao.alvo + '</div></div></div>'
    : '<p class="mini">Todas as missões cumpridas. A Fernanda Care agradece!</p>';
  gerarDiarias();
  $('lista-diarias').innerHTML = E.diarias.itens.map(item => {
    const def = DIARIAS_POOL.find(d => d.tipo === item.tipo);
    const feito = def ? Math.min(item.alvo, Math.max(0, def.contador() - item.base)) : 0;
    return '<div class="item' + (item.feito ? ' feita' : '') + '"><div class="icone">' +
      iconeSVG(item.feito ? 'check' : 'calendario') + '</div><div class="info"><div class="nome">' + item.nome +
      ' <span class="nivel">+' + granaTxt(item.recompensa) + '</span></div>' +
      '<div class="progresso"><div style="width:' + (feito / item.alvo * 100) + '%"></div></div>' +
      '<div class="desc">' + feito + '/' + item.alvo + ' hoje</div></div></div>';
  }).join('');
  $('lista-conquistas').innerHTML = '<div class="conquistas-grid">' + CONQUISTAS.map(c => {
    const tem = !!E.conquistas[c.id];
    return '<div class="conquista' + (tem ? ' tem' : '') + '" title="' + c.desc + '">' +
      '<div class="trofeu tier-' + c.tier + '">' + iconeSVG(tem ? (c.tier === 'trofeu' ? 'trofeu' : 'medalha') : 'cadeado') + '</div>' +
      '<div class="conquista-nome">' + c.nome + '</div>' +
      '<div class="desc">' + c.desc + '</div></div>';
  }).join('') + '</div>';

  /* --- estatísticas --- */
  const o = oee();
  const linhas = [
    [iconeSVG('engrenagem') + ' Produtos vendidos', E.totalPecas.toLocaleString('pt-BR')],
    [iconeSVG('moeda') + ' Grana total ganha', granaTxt(E.totalGanho)],
    [iconeSVG('construcao') + ' Construções', qtdConstrucoes() + '/' + CONSTRUCOES.length + ' (total ' + E.totalConstrucoes + ')'],
    [iconeSVG('estrela') + ' Nível da empresa', E.nivelEmpresa],
    [iconeSVG('relogio') + ' Tempo jogado', tempoTxt(E.tempoJogado)],
    [iconeSVG('equipe') + ' Operadores', operadores() + ' · salários ' + granaTxt(salariosPorMinuto()) + '/min'],
    [iconeSVG('raio') + ' Energia', (energiaPorMinuto() < 0 ? '+' + granaTxt(-energiaPorMinuto()) + ' crédito' : granaTxt(energiaPorMinuto())) + '/min'],
    [iconeSVG('grafico') + ' OEE', Math.round(o.total * 100) + '% (disp. ' + Math.round(o.disponibilidade * 100) +
      '% × perf. ' + Math.round(o.performance * 100) + '% × qual. ' + Math.round(o.qualidade * 100) + '%)'],
    [iconeSVG('lixo') + ' Refugo', (refugo() * 100).toFixed(1).replace('.', ',') + '%'],
    [iconeSVG('chave') + ' Quebras / consertos', E.quebras + ' / ' + E.consertos + ' · puzzles ' + E.puzzlesResolvidos],
    [iconeSVG('alerta') + ' Pedidos urgentes', E.pedidosUrgentes + ' entregues'],
    [iconeSVG('nuvemRaio') + ' Eventos resolvidos', E.eventosResolvidos + '/' + E.eventosOcorridos],
    [iconeSVG('pata') + ' Carinhos na Ravena', E.carinhos],
    [iconeSVG('nascerSol') + ' Sequência diária', E.streak.sequencia + ' dia(s)'],
    [iconeSVG('estrela') + ' Reputação', estrelasSVG() + ' (' + E.reputacao.toFixed(1).replace('.', ',') + ')'],
    [iconeSVG('contrato') + ' Contratos', E.contratosConcluidos + ' concluídos · ' + E.contratosFalhados + ' falhados' +
      (E.certificacao ? ' · certificado' : '')],
    [iconeSVG('microscopio') + ' Produto (P&D)', iconeSVG(PRODUTOS[E.produtoNivel].icone) + ' ' + PRODUTOS[E.produtoNivel].nome],
    [iconeSVG('os') + ' Ordens de serviço', E.ordensServico.length + ' abertas (' +
      ORDEM_ESPECIALIDADES.map(t => iconeSVG(especialidadeInfo(t).icone) +
        E.ordensServico.filter(os => os.tipo === t).length).join(' ') + ') · ' +
      Math.max(0, E.osProximoNumero - 1 - E.ordensServico.length) + ' fechadas'],
    [iconeSVG('equipe') + ' Equipe por especialidade', ORDEM_ESPECIALIDADES.map(t =>
        iconeSVG(especialidadeInfo(t).icone) + ' ' + especialistas(t).length + ' ' +
        especialidadeInfo(t).nome.toLowerCase()).join(' · ') +
      ' (total ' + E.manutentores.length + ')'],
    [iconeSVG('formatura') + ' Graus da equipe', E.manutentores.length
      ? E.manutentores.map(m => iconeSVG(especialidadeInfo(m.especialidade).icone) + ' ' +
          GRAUS_MANUTENTOR[m.grau].nome).join(', ')
      : 'ninguém contratado'],
    [iconeSVG('banco') + ' Dívida', E.divida > 0 ? granaTxt(E.divida) : 'nenhuma'],
    [iconeSVG('voce') + ' Sidney', 'nível ' + E.rpg.nivel + ' · ' + E.rpg.pontos + ' ponto(s) · ' +
      ATRIBUTOS.map(a => a.nome + ' ' + atributo(a.id)).join(', ')],
    [iconeSVG('chefe') + ' Chefes vencidos', E.bossesVencidos],
    [iconeSVG('historia') + ' História', 'capítulo ' + Math.min(E.historia.capitulo + 1, HISTORIA.length) + '/' + HISTORIA.length],
    [iconeSVG('sol') + ' Estação', estacaoAtual().nome],
    [iconeSVG('diamante') + ' Prestígios', E.prestigios + ' (' + E.prestigio + ' chips, +' + E.prestigio * 10 + '%)']
  ];
  $('estatisticas').innerHTML = linhas.map(l =>
    '<div class="stat"><span>' + l[0] + '</span><b>' + l[1] + '</b></div>').join('');

  /* --- prestígio --- */
  const chips = chipsPrestigio();
  $('prestigio-box').innerHTML =
    '<div class="item"><div class="icone">' + iconeSVG('diamante') + '</div><div class="info">' +
    '<div class="nome">Nova planta ' + (E.prestigio ? '· ' + E.prestigio + ' chips (+' + E.prestigio * 10 + '%)' : '') + '</div>' +
    '<div class="desc">' + (chips > 0
      ? 'Resetar construções e melhorias por <b>' + chips + ' chip(s)</b> permanentes (+10% valor e produção cada). Conquistas, nível, Sidney (RPG) e estatísticas ficam. Bônus: 1º prestígio −10% nas obras; 2º começa com eletricista+mecânico; 3º offline até 12h; 4º −20% nas obras e mochila/botas de largada.'
      : 'Disponível após a planta Fernanda Care (ou ' + granaTxt(60000) + ' ganhos no ciclo). Chips dão +10% permanente cada.') +
    '</div></div></div>';
  if (chips > 0) {
    const btn = document.createElement('button');
    btn.className = 'btn grande';
    btn.textContent = 'Prestigiar por ' + chips + ' chip(s)';
    btn.addEventListener('click', prestigiar);
    $('prestigio-box').appendChild(btn);
  }
}
function construirObra(obra) {
  const prox = proximaConstrucao();
  if (!prox || prox.id !== obra.id || E.grana < custoObra(obra)) return;
  E.grana -= custoObra(obra);
  E.construcoes[obra.id] = true;
  E.totalConstrucoes++;
  E.totalCompras++;
  tocarSom('construir');
  feedbackCompra('-' + granaTxt(custoObra(obra)));
  vibrar(80);
  toast(obra.nome + ' construído! Olha a obra no terreno');
  avancarTutorial(4);
  ganharXP(50 + Math.round(obra.custo / 20));
  ganharXPSidney(30 + Math.round(obra.custo / 200));
  if (window.Cena3D && Cena3D.construir) Cena3D.construir(obra.id, estadoVisual());
  else sincronizarCena();
  posEvento();
  atualizarHUD();
  salvar();
}
function comprarMelhoria(m) {
  const custo = custoDe(m);
  if (!melhoriaLiberada(m) || nivel(m.id) >= m.max || E.grana < custo) return;
  E.grana -= custo;
  E.niveis[m.id] = nivel(m.id) + 1;
  const especialidade = ESPECIALIDADE_POR_MELHORIA[m.id];
  if (especialidade) {
    E.manutentores.push({ especialidade, grau: 0, xp: 0, consertos: 0,
      equipamentos: equipamentosZerados(), raridades: equipamentosZerados() });
  }
  E.totalCompras++;
  tocarSom(especialidade ? 'promover' : 'comprar');
  feedbackCompra('-' + granaTxt(custo));
  vibrar(60);
  /* contratado novo já pega OS aguardando da área dele */
  const assumidas = especialidade ? reatribuirFilaOS() : [];
  toast(m.nome + (especialidade ? ' contratado' : ' nível ' + E.niveis[m.id]) + '!' +
    (assumidas.length ? ' Já assumiu a OS #' + assumidas[0].numero : ''));
  if (assumidas.length) atualizarAlertaQuebra();
  ganharXP(15);
  ganharXPSidney(8);
  sincronizarCena();
  posEvento();
  atualizarHUD();
  salvar();
}
/* ---------- compras v8 ---------- */
function feedbackCompra(textoFlutuante) {
  flutuante(textoFlutuante, true);
  pulsar($('hud-grana'));
}
function comprarEquipJogador(id) {
  const def = JOGADOR_EQUIP_POR_ID[id];
  if (!def || !podeEvoluirPersonagem()) return;
  if (def.melhoria) { comprarMelhoria(melhoriaPorId(id)); return; }
  const custo = custoEquipJogador(def);
  if (!equipJogadorLiberado(def) || nivelJogador(id) >= def.max || E.grana < custo) return;
  E.grana -= custo;
  E.jogadorEquip[id] = nivelJogador(id) + 1;
  E.totalCompras++;
  tocarSom('equipar'); vibrar(55);
  feedbackCompra('-' + granaTxt(custo));
  toast(def.nome + ' nível ' + E.jogadorEquip[id] + '! ' + def.efeito(E.jogadorEquip[id]) + '.');
  ganharXP(15);
  ganharXPSidney(10);
  sincronizarCena();
  posEvento();
  atualizarHUD();
  salvar();
}
function refinarRaridadeJogador(id) {
  const def = JOGADOR_EQUIP_POR_ID[id];
  if (!def || !podeEvoluirPersonagem()) return;
  const rar = raridadeJogador(id);
  const custo = custoRefinar(nivelJogador(id), rar);
  if (nivelJogador(id) <= 0 || rar >= 3 || E.grana < custo) return;
  E.grana -= custo;
  E.rpg.raridades[id] = rar + 1;
  E.totalCompras++;
  tocarSom('conquista'); vibrar(60);
  feedbackCompra('-' + granaTxt(custo));
  toast(def.nome + ' agora é ' + RARIDADES[rar + 1].nome + '!');
  sincronizarCena();
  atualizarHUD();
  salvar();
}
function comprarEquipEquipe(indice, id) {
  const m = E.manutentores[indice];
  const def = EQUIP_EQUIPE_POR_ID[id];
  if (!m || !def) return;
  const custo = custoEquipEquipe(def, m);
  if (nivelEquipEquipe(m, id) >= def.max || E.grana < custo) return;
  E.grana -= custo;
  m.equipamentos[id] = nivelEquipEquipe(m, id) + 1;
  E.totalCompras++;
  tocarSom('equipar'); vibrar(55);
  feedbackCompra('-' + granaTxt(custo));
  toast(nomeManutentor(indice) + ': ' + def.nome + ' nível ' + m.equipamentos[id] +
    '! ' + def.efeito(m.equipamentos[id]) + '.');
  ganharXP(12);
  sincronizarCena();
  posEvento();
  atualizarHUD();
  salvar();
}
function refinarRaridadeEquipe(indice, id) {
  const m = E.manutentores[indice];
  const def = EQUIP_EQUIPE_POR_ID[id];
  if (!m || !def) return;
  const rar = raridadeEquipe(m, id);
  const custo = custoRefinar(nivelEquipEquipe(m, id), rar);
  if (nivelEquipEquipe(m, id) <= 0 || rar >= 3 || E.grana < custo) return;
  E.grana -= custo;
  m.raridades[id] = rar + 1;
  E.totalCompras++;
  tocarSom('conquista'); vibrar(60);
  feedbackCompra('-' + granaTxt(custo));
  toast(def.nome + ' de ' + nomeManutentor(indice) + ' agora é ' + RARIDADES[rar + 1].nome + '!');
  sincronizarCena();
  atualizarHUD();
  salvar();
}
function distribuirAtributo(id) {
  if (!podeEvoluirPersonagem() || E.rpg.pontos <= 0 || !ATRIBUTOS.some(a => a.id === id)) return;
  E.rpg.pontos--;
  E.rpg.atributos[id] = atributo(id) + 1;
  tocarSom('equipar'); vibrar(40);
  const def = ATRIBUTOS.find(a => a.id === id);
  toast(def.nome + ' ' + E.rpg.atributos[id] + ': ' + def.desc(E.rpg.atributos[id]) + '.');
  sincronizarCena();
  atualizarHUD();
  salvar();
}
function comprarTalento(id) {
  const def = TALENTOS.find(x => x.id === id);
  if (!def || !podeEvoluirPersonagem() || talento(id) || !def.req() ||
      E.rpg.pontos < def.pontos) return;
  E.rpg.pontos -= def.pontos;
  E.rpg.talentos[id] = true;
  tocarSom('conquista'); vibrar(70);
  toast('Talento desbloqueado: ' + def.nome + '! ' + def.desc);
  flutuante(def.nome + '!');
  sincronizarCena();
  atualizarHUD();
  salvar();
}
function prestigiar() {
  const chips = chipsPrestigio();
  if (chips <= 0) return;
  if (!confirm('Nova planta? Construções, melhorias e grana resetam por ' + chips +
    ' chip(s) permanentes (+' + chips * 10 + '%).')) return;
  const manter = {
    som: E.som, prestigio: E.prestigio + chips, prestigios: E.prestigios + 1,
    totalGanho: E.totalGanho, totalPecas: E.totalPecas, totalComponentes: E.totalComponentes,
    totalConstrucoes: E.totalConstrucoes, tempoJogado: E.tempoJogado,
    quebras: E.quebras, consertos: E.consertos, puzzlesResolvidos: E.puzzlesResolvidos,
    carinhos: E.carinhos, pedidosUrgentes: E.pedidosUrgentes,
    eventosResolvidos: E.eventosResolvidos, eventosOcorridos: E.eventosOcorridos,
    conquistas: E.conquistas, bausColetados: E.bausColetados,
    streak: E.streak, xp: E.xp, nivelEmpresa: E.nivelEmpresa,
    reputacao: E.reputacao, certificacao: E.certificacao,
    contratosConcluidos: E.contratosConcluidos, contratosFalhados: E.contratosFalhados,
    produtoNivel: E.produtoNivel, parceriaNivel: E.parceriaNivel, campanhas: E.campanhas,
    recompensasPendentes: E.recompensasPendentes, tutorial: TUTORIAL.length - 1,
    /* v8: Sidney (RPG), história, colecionáveis e acessibilidade ficam */
    rpg: E.rpg, historia: E.historia, colecionaveis: E.colecionaveis,
    acessibilidade: E.acessibilidade, ambiente: E.ambiente,
    bossesVencidos: E.bossesVencidos
  };
  E = Object.assign(estadoNovo(), manter);
  /* bônus de prestígio que mudam a largada */
  if (E.prestigios >= 2) { /* começa com eletricista + mecânico */
    E.niveis.eletricista = 1; E.niveis.mecanico = 1;
    garantirManutentores();
  }
  if (E.prestigios >= 4) { E.niveis.mochila = 2; E.niveis.botas = 1; }
  Object.keys(maquinasQuebradas).forEach(k => delete maquinasQuebradas[k]);
  atualizarAlertaQuebra();
  gerarDiarias();
  sincronizarCena();
  mostrarTutorial();
  atualizarHUD();
  salvar();
  toast('Nova planta! Terreno vazio de novo, mas com +' + E.prestigio * 10 + '% permanente.');
  posEvento();
}
/* ---------- chefes de evento (auditoria final / quebra catastrófica) ---------- */
const BOSSES = {
  auditoria: { nome: 'Auditoria final', icone: 'os',
    desc: 'A auditoria chegou sem avisar: venda, conserte e entregue pra mostrar a planta em ordem.' },
  catastrofica: { nome: 'Quebra catastrófica', icone: 'explosao',
    desc: 'Uma falha em cascata ameaça parar tudo: conserte, resolva puzzles e mantenha a linha vendendo.' }
};
function bossElegivel() { return construida('fernandaCare') || E.reputacao >= 4; }
function bossMultProducao() {
  if (!E.boss) return 1;
  return E.boss.fase >= 3 ? 0.6 : E.boss.fase === 2 ? 0.75 : 0.9;
}
function iniciarBoss(tipoForcado) {
  if (E.boss || (!bossElegivel() && !tipoForcado)) return false;
  const tipo = tipoForcado || (E.bossesVencidos % 2 === 0 ? 'auditoria' : 'catastrofica');
  const hpMax = Math.round(600 + Math.min(4000, valorPeca() * 6) + 200 * qtdConstrucoes());
  E.boss = { tipo, hp: hpMax, hpMax, fase: 1, terminaEm: Date.now() + 300000 };
  toast('Chefe de evento: ' + BOSSES[tipo].nome + '! ' + BOSSES[tipo].desc);
  alarme();
  vibrar(140);
  if (window.Cena3D && Cena3D.eventoVisual) Cena3D.eventoVisual('boss', true);
  sincronizarCena();
  atualizarHUD();
  salvar();
  return true;
}
function danificarBoss(qtd) {
  if (!E.boss || !(qtd > 0)) return;
  E.boss.hp -= qtd * (E.boss.fase >= 3 ? 1.5 : 1);
  const frac = E.boss.hp / E.boss.hpMax;
  const novaFase = frac <= 0.33 ? 3 : frac <= 0.66 ? 2 : 1;
  if (E.boss.hp > 0 && novaFase > E.boss.fase) {
    E.boss.fase = novaFase;
    toast(BOSSES[E.boss.tipo].nome + ' — fase ' + novaFase + '! A planta sente o baque, mas seu progresso acelera.');
    tocarSom('alarme');
    sincronizarCena();
  }
  if (E.boss.hp <= 0) vencerBoss();
}
function vencerBoss() {
  if (!E.boss) return;
  const tipo = E.boss.tipo;
  E.boss = null;
  E.bossesVencidos++;
  E.proximoBoss = Date.now() + 12 * 60000;
  E.reputacao = Math.min(5, E.reputacao + 0.2);
  const premio = Math.round(2000 + valorPeca() * 40);
  const drops = [sortearRaridade(), sortearRaridade()].filter(Boolean);
  enfileirarRecompensa({ icone: 'chefe', titulo: BOSSES[tipo].nome + ' vencida!',
    texto: 'A Fernanda Care saiu maior dessa. Reputação subiu pra ' + estrelasTxt() + '.' +
      (drops.length ? ' Drops: ' + drops.join(' ') : ''),
    grana: premio, xp: 100 });
  ganharXPSidney(80);
  tocarSom('conquista');
  vibrar(100);
  if (window.Cena3D && Cena3D.eventoVisual) Cena3D.eventoVisual('boss', false);
  sincronizarCena();
  posEvento();
  atualizarHUD();
  salvar();
}
function expirarBoss() {
  if (!E.boss) return;
  const tipo = E.boss.tipo;
  E.boss = null;
  E.proximoBoss = Date.now() + 8 * 60000;
  E.reputacao = Math.max(0, E.reputacao - 0.2);
  const multa = Math.min(E.grana, Math.round(300 + valorPeca() * 10));
  E.grana -= multa;
  toast(BOSSES[tipo].nome + ' não foi contida a tempo: multa de ' + granaTxt(multa) +
    ' e reputação caiu pra ' + estrelasTxt() + '.');
  tocarSom('erro');
  if (window.Cena3D && Cena3D.eventoVisual) Cena3D.eventoVisual('boss', false);
  sincronizarCena();
  atualizarHUD();
  salvar();
}
function verificarBossTick() {
  if (E.boss) {
    if (Date.now() > E.boss.terminaEm) expirarBoss();
    return;
  }
  if (!bossElegivel()) return;
  if (!E.proximoBoss) { E.proximoBoss = Date.now() + 180000; return; }
  if (Date.now() >= E.proximoBoss) iniciarBoss();
}
function atualizarBossHUD() {
  const el = $('boss-bar');
  if (!el) return;
  if (!E.boss) { el.hidden = true; return; }
  pulsarSeMudou(el, E.boss.tipo + ':' + E.boss.fase);
  el.hidden = false;
  const resta = Math.max(0, Math.ceil((E.boss.terminaEm - Date.now()) / 1000));
  $('boss-nome').innerHTML = iconeSVG(BOSSES[E.boss.tipo].icone) + ' ' +
    BOSSES[E.boss.tipo].nome + ' · fase ' + E.boss.fase + '/3 · ' +
    Math.floor(resta / 60) + ':' + String(resta % 60).padStart(2, '0');
  $('boss-preenchimento').style.width =
    Math.max(0, Math.min(100, E.boss.hp / E.boss.hpMax * 100)) + '%';
  $('boss-hp').textContent = Math.max(0, Math.ceil(E.boss.hp)) + '/' + E.boss.hpMax;
}

/* ---------- retrato da Fernanda (SVG desenhado, sem foto real) ---------- */
function avatarFernandaSVG() {
  return '<svg class="avatar-fernanda" width="72" height="72" viewBox="0 0 100 100" ' +
    'role="img" aria-label="Fernanda, CEO da Fernanda Care">' +
    '<circle cx="50" cy="50" r="48" fill="#4FC3FF"/><g fill="#FFD23F" opacity=".55"><path d="M50 50L50 2a48 48 0 0 1 24 6z"/><path d="M50 50L92 26a48 48 0 0 1 6 24z"/><path d="M50 50L98 50a48 48 0 0 1-6 24z"/><path d="M50 50L8 74a48 48 0 0 1-6-24z"/><path d="M50 50L8 26a48 48 0 0 1 18-18z"/></g>' +
    /* cabelo longo ondulado castanho com mechas loiras bem visíveis */
    '<path d="M50 8c-17 0-27 12-27 30 0 12-4 22-8 30 6 3 12 1 15-4-1 9 1 16 5 22h30c4-6 6-13 5-22 3 5 9 7 15 4-4-8-8-18-8-30 0-18-10-30-27-30z" fill="#5b3a29"/>' +
    /* mechas loiras grossas e claras, em fitas onduladas dos dois lados */
    '<g fill="none" stroke-linecap="round">' +
    '<path d="M31 20c-6 9-7 22-5 36" stroke="#f2d492" stroke-width="5"/>' +
    '<path d="M69 20c6 9 7 22 5 36" stroke="#f2d492" stroke-width="5"/>' +
    '<path d="M39 12c-7 6-10 15-10 27" stroke="#eec987" stroke-width="4.4"/>' +
    '<path d="M61 12c7 6 10 15 10 27" stroke="#eec987" stroke-width="4.4"/>' +
    '<path d="M26 34c-2 10-4 20-8 28" stroke="#e8c476" stroke-width="4"/>' +
    '<path d="M74 34c2 10 4 20 8 28" stroke="#e8c476" stroke-width="4"/>' +
    '<path d="M45 10c-4 4-6 10-6 17M55 10c4 4 6 10 6 17" stroke="#f7e3ae" stroke-width="3.4"/>' +
    '<path d="M33 58c0 9 2 17 6 24M67 58c0 9-2 17-6 24" stroke="#f2d492" stroke-width="4.2"/></g>' +
    /* rosto */
    '<ellipse cx="50" cy="42" rx="16" ry="18" fill="#f2c9a4"/>' +
    '<path d="M34 38c0-13 7-21 16-21s16 8 16 21c-5-7-10-9-16-9s-11 2-16 9z" fill="#5b3a29"/>' +
    /* oculos */
    '<g fill="none" stroke="#15264D" stroke-width="3">' +
    '<rect x="35" y="40" width="12" height="10" rx="3"/><rect x="53" y="40" width="12" height="10" rx="3"/>' +
    '<path d="M47 44h6M35 43l-4-2M65 43l4-2"/></g>' +
    '<circle cx="41" cy="45" r="2" fill="#15264D"/><circle cx="59" cy="45" r="2" fill="#15264D"/>' +
    '<path d="M43 55c2.4 2.6 11.6 2.6 14 0" stroke="#E83A46" stroke-width="3" fill="none" stroke-linecap="round"/>' +
    '<circle cx="37" cy="52" r="2.6" fill="#FF8FBF" opacity=".85"/><circle cx="63" cy="52" r="2.6" fill="#FF8FBF" opacity=".85"/>' +
    /* kimono floral claro + top vermelho */
    '<path d="M28 98c1-16 9-26 22-26s21 10 22 26z" fill="#FF4FA3"/>' +
    '<path d="M41 74h18l-4 24H45z" fill="#FF5A5F"/>' +
    '<path d="M41 74L34 98M59 74l7 24" stroke="#FFD23F" stroke-width="3.4" fill="none"/>' +
    '<g fill="#FFD23F"><circle cx="34" cy="86" r="2.4"/><circle cx="67" cy="90" r="2.4"/>' +
    '<circle cx="63" cy="80" r="1.9"/><circle cx="37" cy="94" r="1.9"/></g>' +
    '<g fill="#fff"><circle cx="34" cy="86" r=".9"/><circle cx="67" cy="90" r=".9"/></g>' +
    '</svg>';
}

/* ---------- história em capítulos (Fernanda, CEO, dá as missões) ---------- */
const HISTORIA = [
  { titulo: 'Capítulo 1 — O terreno', recompensa: 60,
    objetivoTxt: 'Pegue 3 componentes na pilha do fornecedor',
    ok: () => E.totalComponentes >= 3,
    falas: [
      { quem: 'Fernanda', texto: 'Sidney, decisão tomada: a Fernanda Care nasce aqui. Eu sou a CEO e cuido da estratégia e das clínicas; você, meu gerente de manutenção e operações, toca a fábrica.' },
      { quem: 'Sidney', texto: 'Entendido, chefe. Primeiro os componentes, depois levanto o galpão e organizo a produção.' },
      { quem: 'Fernanda', texto: 'Isso. Cada acessório que sair daqui ajuda uma mulher a recuperar a confiança no próprio corpo. Missão dada, gerente.' } ] },
  { titulo: 'Capítulo 2 — Paredes de pé', recompensa: 150,
    objetivoTxt: 'Construa o Galpão',
    ok: () => construida('galpao'),
    falas: [
      { quem: 'Fernanda', texto: 'Relatório recebido, gerente: já tem teto! As primeiras clínicas parceiras estão curiosas com o biofeedback.' },
      { quem: 'Sidney', texto: 'Com a injetora de silicone médico, o acabamento muda de nível.' },
      { quem: 'Fernanda', texto: 'Qualidade primeiro, sempre. É o nome da nossa família na porta.' } ] },
  { titulo: 'Capítulo 3 — Primeira equipe', recompensa: 400,
    objetivoTxt: 'Construa a injetora e contrate um especialista',
    ok: () => construida('injetora') && E.manutentores.length >= 1,
    falas: [
      { quem: 'Fernanda', texto: 'A linha está ganhando vida. Mas máquina quebra — como CEO, aprovo contratar gente boa de manutenção. Você monta a equipe.' },
      { quem: 'Equipe', texto: 'Eletricista, mecânico e programador: cada um cuida da sua área, com ordem de serviço certinha.' },
      { quem: 'Sidney', texto: 'Pode deixar: evoluo todo mundo no menu Equipe/OS e mantenho as OS em dia. Ninguém fica pra trás aqui.' } ] },
  { titulo: 'Capítulo 4 — Sala limpa, nome limpo', recompensa: 900,
    objetivoTxt: 'Construa a Sala limpa',
    ok: () => construida('salaLimpa'),
    falas: [
      { quem: 'Cliente', texto: 'Fernanda, o refugo caiu e as pacientes estão elogiando o acabamento. Queremos mais unidades.' },
      { quem: 'Fernanda', texto: 'Viu? Cuidado com cada detalhe vira reputação. E reputação vira contrato maior.' },
      { quem: 'Sidney', texto: 'Próximo passo: testes e calibração pra certificar a planta.' } ] },
  { titulo: 'Capítulo 5 — Contrato assinado', recompensa: 1600,
    objetivoTxt: 'Conclua 1 contrato com um cliente',
    ok: () => E.contratosConcluidos >= 1,
    falas: [
      { quem: 'Fernanda', texto: 'Primeiro contrato entregue no prazo! Eu fechei a negociação como CEO, você entregou a operação. Time perfeito.' },
      { quem: 'Sidney', texto: 'Se eu usar o uniforme de gerente sênior e treinar o carisma, os próximos bônus sobem ainda mais.' },
      { quem: 'Fernanda', texto: 'Aprovado. E passa no meu escritório pra evoluir, viu? Ah, e faz carinho na Ravena.' } ] },
  { titulo: 'Capítulo 6 — Certificação', recompensa: 3000,
    objetivoTxt: 'Obtenha a certificação de qualidade',
    ok: () => !!E.certificacao,
    falas: [
      { quem: 'Cliente', texto: 'Com a certificação, o hospital pode finalmente comprar de vocês.' },
      { quem: 'Fernanda', texto: 'Hospital, Sidney! Saímos do terreno vazio pra atender hospital. Continue administrando bem a planta.' },
      { quem: 'Sidney', texto: 'E ainda vem a planta completa. Segura que eu estou só começando.' } ] },
  { titulo: 'Capítulo 7 — Planta Fernanda Care', recompensa: 8000,
    objetivoTxt: 'Construa a Planta Fernanda Care',
    ok: () => construida('fernandaCare'),
    falas: [
      { quem: 'Fernanda', texto: 'A planta inteira de pé... Eu lembro da bancada manual como se fosse ontem.' },
      { quem: 'Sidney', texto: 'Agora é centro de P&D, segunda planta, exportação. O céu é o limite.' },
      { quem: 'Fernanda', texto: 'Então vamos sonhar grande — eu defino o rumo, você mantém a manutenção e a operação em dia.' } ] },
  { titulo: 'Capítulo 8 — Campus e o mundo', recompensa: 25000,
    objetivoTxt: 'Construa a Planta 2',
    ok: () => construida('planta2'),
    falas: [
      { quem: 'Fernanda', texto: 'Segunda planta! Clínicas de outros países já estão escrevendo pra gente.' },
      { quem: 'Sidney', texto: 'Campus, hub global... a Fernanda Care virou referência.' },
      { quem: 'Fernanda', texto: 'Referência em cuidado, Sidney. É isso que construímos: eu na direção, você comandando a fábrica.' } ] }
];
let dialogoAtual = null; /* {capitulo, fala} */
function abrirDialogo(capitulo) {
  const cap = HISTORIA[capitulo];
  if (!cap) return;
  dialogoAtual = { capitulo, fala: 0 };
  mostrarFalaDialogo();
  mostrarComTransicao($('dialogo'));
  animarEntrada($('dialogo-caixa'));
  tocarSom('clique');
}
function mostrarFalaDialogo() {
  const cap = HISTORIA[dialogoAtual.capitulo];
  const fala = cap.falas[dialogoAtual.fala];
  $('dialogo-titulo').textContent = cap.titulo;
  $('dialogo-quem').textContent = fala.quem;
  $('dialogo-texto').textContent = fala.texto;
  $('dialogo-avatar').innerHTML = fala.quem === 'Fernanda'
    ? avatarFernandaSVG()
    : '<div class="avatar-generico">' + iconeSVG(fala.quem === 'Sidney' ? 'voce' : 'equipe') + '</div>';
  $('dialogo-proxima').textContent =
    dialogoAtual.fala >= cap.falas.length - 1 ? 'Entendido' : 'Continuar';
  $('dialogo-progresso').textContent =
    (dialogoAtual.fala + 1) + '/' + cap.falas.length;
  animarEntrada($('dialogo-corpo')); /* fala nova desliza de leve */
}
function avancarDialogo() {
  if (!dialogoAtual) return;
  const cap = HISTORIA[dialogoAtual.capitulo];
  if (dialogoAtual.fala < cap.falas.length - 1) {
    dialogoAtual.fala++;
    mostrarFalaDialogo();
    tocarSom('clique');
  } else fecharDialogo();
}
function fecharDialogo() {
  dialogoAtual = null;
  esconderComTransicao($('dialogo'));
}
function concluirCapituloHistoria() {
  const cap = HISTORIA[E.historia.capitulo];
  if (!cap || !cap.ok()) return;
  E.historia.capitulo++;
  E.grana += cap.recompensa;
  E.totalGanho += cap.recompensa; E.totalGanhoCiclo += cap.recompensa;
  toast(cap.titulo + ' concluído! +' + granaTxt(cap.recompensa));
  flutuante('+' + granaTxt(cap.recompensa));
  tocarSom('conquista');
  ganharXP(50);
  ganharXPSidney(40);
  posEvento();
  atualizarHUD();
  salvar();
  if (HISTORIA[E.historia.capitulo]) abrirDialogo(E.historia.capitulo);
}
function renderHistoria() {
  const box = $('historia-box');
  if (!box) return;
  box.innerHTML = '';
  const cap = HISTORIA[E.historia.capitulo];
  const item = document.createElement('div');
  item.className = 'item historia-item';
  if (!cap) {
    item.innerHTML = '<div class="historia-avatar">' + avatarFernandaSVG() + '</div>' +
      '<div class="info"><div class="nome">História completa</div>' +
      '<div class="desc">Todos os capítulos concluídos. A Fernanda agradece — e a planta continua crescendo.</div></div>';
    box.appendChild(item);
    return;
  }
  const feito = cap.ok();
  item.innerHTML = '<div class="historia-avatar">' + avatarFernandaSVG() + '</div>' +
    '<div class="info"><div class="nome">' + cap.titulo + '</div>' +
    '<div class="desc">Missão da Fernanda (CEO): ' + cap.objetivoTxt + (feito ? ' — cumprida!' : '') + '</div>' +
    '<div class="desc">Recompensa: ' + granaTxt(cap.recompensa) + ' · capítulo ' +
    (E.historia.capitulo + 1) + '/' + HISTORIA.length + '</div></div>';
  const botoes = document.createElement('div');
  botoes.className = 'contrato-botoes';
  const ouvir = document.createElement('button');
  ouvir.className = 'comprar recusar';
  ouvir.textContent = 'Ouvir a Fernanda';
  ouvir.setAttribute('data-historia-ouvir', '');
  ouvir.addEventListener('click', () => abrirDialogo(E.historia.capitulo));
  botoes.appendChild(ouvir);
  const concluir = document.createElement('button');
  concluir.className = 'comprar';
  concluir.textContent = 'Concluir capítulo';
  concluir.disabled = !feito;
  concluir.setAttribute('data-historia-concluir', '');
  concluir.addEventListener('click', concluirCapituloHistoria);
  botoes.appendChild(concluir);
  item.appendChild(botoes);
  box.appendChild(item);
  /* chefe de evento: status/botão */
  const bossItem = document.createElement('div');
  bossItem.className = 'item' + (E.boss ? ' evento-ativo' : '');
  bossItem.innerHTML = '<div class="icone">' + iconeSVG('chefe') + '</div><div class="info">' +
    '<div class="nome">Chefes de evento (' + E.bossesVencidos + ' vencidos)</div>' +
    '<div class="desc">' + (E.boss
      ? BOSSES[E.boss.tipo].nome + ' ativa: fase ' + E.boss.fase + '/3. Venda, conserte e entregue pra vencer.'
      : bossElegivel()
        ? 'Auditoria final e quebra catastrófica aparecem de tempos em tempos. Recompensa grande e drop de raridade.'
        : 'Disponíveis após a Planta Fernanda Care ou reputação 4/5.') + '</div></div>';
  if (!E.boss && bossElegivel()) {
    const btn = document.createElement('button');
    btn.className = 'comprar';
    btn.textContent = 'Enfrentar agora';
    btn.setAttribute('data-boss-iniciar', '');
    btn.addEventListener('click', () => iniciarBoss());
    bossItem.appendChild(btn);
  }
  box.appendChild(bossItem);
}

/* ---------- colecionáveis e troféus do escritório ---------- */
const COLECIONAVEIS = [
  { id: 'chaveGalpao', nome: 'Chave do galpão', icone: 'casa', desc: 'A primeira chave da Fernanda Care.', ok: () => construida('galpao') },
  { id: 'primeiroBiofeedback', nome: 'Primeiro biofeedback', icone: 'biofeedback', desc: 'Unidade nº 1, guardada com carinho.', ok: () => E.produtoNivel >= 1 },
  { id: 'placaProfinet', nome: 'Placa Profinet', icone: 'cpu', desc: 'Da primeira rede que caiu — e voltou.', ok: () => nivel('plc') >= 1 },
  { id: 'miniAgv', nome: 'Miniatura do AGV', icone: 'carrinho', desc: 'Presente do fornecedor na entrega.', ok: () => construida('agv') },
  { id: 'fotoRavena', nome: 'Foto da Ravena', icone: 'pata', desc: 'A mascote oficial, emoldurada.', ok: () => E.carinhos >= 5 },
  { id: 'certificado', nome: 'Certificado emoldurado', icone: 'medalha', desc: 'Qualidade reconhecida na parede.', ok: () => !!E.certificacao },
  { id: 'trofeuFeira', nome: 'Troféu da feira de saúde', icone: 'trofeu', desc: 'Estande mais visitado do evento.', ok: () => (E.campanhas.feiraSaude || 0) >= 1 },
  { id: 'mapaExportacao', nome: 'Mapa de exportação', icone: 'exportacao', desc: 'Alfinetes em cada clínica atendida.', ok: () => construida('centroExportacao') },
  { id: 'chipPrestigio', nome: 'Chip de prestígio', icone: 'diamante', desc: 'De uma planta anterior, com orgulho.', ok: () => E.prestigios >= 1 },
  { id: 'capaceteDourado', nome: 'Capacete dourado', icone: 'capacete', desc: 'Só quem resolve quebra grande merece.', ok: () => E.puzzlesResolvidos >= 5 },
  { id: 'miniVan', nome: 'Miniatura da van', icone: 'caminhao', desc: 'A primeira entrega motorizada.', ok: () => nivelJogador('veiculo') >= 1 },
  { id: 'coroaCeo', nome: 'Crachá de gerente sênior', icone: 'chefe', desc: 'Entregue pela Fernanda, CEO, na promoção do Sidney.', ok: () => nivelJogador('ceo') >= 3 }
];
function verificarColecionaveis() {
  COLECIONAVEIS.forEach(c => {
    if (!E.colecionaveis[c.id] && c.ok()) {
      E.colecionaveis[c.id] = Date.now();
      toast('Colecionável do escritório: ' + c.nome + '!');
      tocarSom('conquista');
      salvar();
    }
  });
}
function renderEscritorio() {
  const box = $('lista-colecionaveis');
  if (!box) return;
  const trofeus = CONQUISTAS.filter(c => E.conquistas[c.id]).length;
  const achados = COLECIONAVEIS.filter(c => E.colecionaveis[c.id]).length;
  box.innerHTML = '<p class="mini">Prateleira do escritório da Fernanda: ' + trofeus + '/' +
    CONQUISTAS.length + ' troféus de conquistas · ' + achados + '/' +
    COLECIONAVEIS.length + ' colecionáveis achados.</p>' +
    '<div class="conquistas-grid">' + COLECIONAVEIS.map(c => {
      const tem = !!E.colecionaveis[c.id];
      return '<div class="conquista' + (tem ? ' tem' : '') + '">' +
        '<div class="trofeu">' + iconeSVG(tem ? c.icone : 'cadeado') + '</div>' +
        '<div class="conquista-nome">' + c.nome + '</div>' +
        '<div class="desc">' + (tem ? c.desc : 'Ainda não achado...') + '</div></div>';
    }).join('') + '</div>';
}

/* ---------- mapa da cidade (clínica, fornecedor, banco) ---------- */
let localMapaSelecionado = 'clinica';
const mapaCooldown = { clinica: 0, fornecedor: 0, banco: 0 };
function precoComponenteFornecedor() {
  return estacaoAtual().id === 'primavera' ? 2.4 : 3;
}
function visitarClinica() {
  if (E.carregando <= 0) { toast('Nada pra vender: pegue produtos prontos primeiro.'); tocarSom('erro'); return; }
  const qtd = E.carregando;
  const bonus = 1.25 + 0.15 * nivelJogador('veiculo') -
    (estacaoAtual().id === 'inverno' ? 0.05 : 0);
  const total = qtd * valorPeca() * bonus * (E.evento ? 2 : 1);
  E.carregando = 0;
  E.grana += total;
  E.totalGanho += total; E.totalGanhoCiclo += total;
  E.totalPecas += qtd;
  flutuante('+' + granaTxt(total));
  tocarSom('moeda'); vibrar(50);
  toast('Clínica parceira comprou ' + qtd + ' produtos com bônus de ' +
    Math.round((bonus - 1) * 100) + '%: +' + granaTxt(total) + '.');
  ganharXP(qtd);
  ganharXPSidney(qtd);
  danificarBoss(qtd * 3);
  registrarVendaEvento(qtd);
  posEvento();
  sincronizarCena();
  atualizarHUD();
  salvar();
}
function comprarComponentesFornecedor() {
  const espaco = capacidadeTotal() - E.chapas;
  if (espaco <= 0) { toast('Mochila cheia de componentes!'); tocarSom('erro'); return; }
  const preco = precoComponenteFornecedor();
  const qtd = Math.min(espaco, Math.floor(E.grana / preco));
  if (qtd <= 0) { toast('Sem grana pros componentes (' + granaTxt(preco) + ' cada).'); tocarSom('erro'); return; }
  E.grana -= qtd * preco;
  E.chapas += qtd;
  E.totalComponentes += qtd;
  tocarSom('comprar'); vibrar(40);
  toast('Fornecedor: ' + qtd + ' componentes por ' + granaTxt(qtd * preco) +
    (estacaoAtual().id === 'primavera' ? ' (desconto de primavera!)' : '') + '.');
  posEvento();
  sincronizarCena();
  atualizarHUD();
  salvar();
}
function negociarBanco() {
  if (Date.now() < mapaCooldown.banco) {
    toast('O gerente pediu um tempinho antes da próxima negociação.');
    return;
  }
  if (E.divida > 0) {
    const antes = taxaJurosMin();
    E.jurosExtra = Math.max(0, (E.jurosExtra || 0) - 0.005);
    mapaCooldown.banco = Date.now() + 5 * 60000;
    toast(taxaJurosMin() < antes
      ? 'Negociação boa: juros caíram pra ' + (taxaJurosMin() * 100).toFixed(1).replace('.', ',') + '%/min.'
      : 'Juros já estão no piso: ' + (taxaJurosMin() * 100).toFixed(1).replace('.', ',') + '%/min. Quitar a dívida ajuda mais.');
    tocarSom('comprar');
  } else {
    pegarEmprestimo(0.5);
  }
  atualizarHUD();
  salvar();
}
function renderMapa() {
  const box = $('lista-mapa');
  if (!box) return;
  const est = estacaoAtual();
  const locais = [
    { id: 'clinica', nome: 'Clínica parceira', icone: 'cruzMedica',
      desc: 'Vender os produtos carregados com bônus de ' +
        Math.round((0.25 + 0.15 * nivelJogador('veiculo')) * 100) + '%' +
        (nivelJogador('veiculo') ? ' (veículo ajuda!)' : ' (van/caminhão aumentam)') +
        '. Carregando agora: ' + E.carregando + '.',
      botao: 'Vender na clínica', acao: visitarClinica, desabilitado: E.carregando <= 0 },
    { id: 'fornecedor', nome: 'Fornecedor de componentes', icone: 'caixa',
      desc: 'Encher a mochila de componentes a ' + granaTxt(precoComponenteFornecedor()) +
        ' cada, sem ir até a pilha. Espaço livre: ' + (capacidadeTotal() - E.chapas) + '.',
      botao: 'Comprar componentes', acao: comprarComponentesFornecedor,
      desabilitado: capacidadeTotal() - E.chapas <= 0 },
    { id: 'banco', nome: 'Banco', icone: 'banco',
      desc: E.divida > 0
        ? 'Dívida de ' + granaTxt(E.divida) + ' a ' +
          (taxaJurosMin() * 100).toFixed(1).replace('.', ',') + '%/min. Negociar pode baixar os juros.'
        : 'Sem dívida. Limite de empréstimo: ' + granaTxt(limiteEmprestimo()) +
          ' (após o galpão). Pegar 50% do limite aqui.',
      botao: E.divida > 0 ? 'Negociar juros' : 'Pegar empréstimo', acao: negociarBanco,
      desabilitado: E.divida <= 0 && limiteEmprestimo() <= 0 }
  ];
  box.innerHTML = '<p class="mini">' + iconeSVG('sol') + ' ' + est.nome + ': ' + est.desc +
    ' Toque num ponto do mapa ou num cartão pra visitar.</p>';
  locais.forEach(local => {
    const item = document.createElement('div');
    item.className = 'item' + (localMapaSelecionado === local.id ? ' destaque' : '');
    item.innerHTML = '<div class="icone">' + iconeSVG(local.icone) + '</div>' +
      '<div class="info"><div class="nome">' + local.nome + '</div>' +
      '<div class="desc">' + local.desc + '</div></div>';
    const btn = document.createElement('button');
    btn.className = 'comprar';
    btn.textContent = local.botao;
    btn.disabled = local.desabilitado;
    btn.setAttribute('data-mapa-acao', local.id);
    btn.addEventListener('click', local.acao);
    item.appendChild(btn);
    box.appendChild(item);
  });
  document.querySelectorAll('.mapa-pino').forEach(pino => {
    pino.classList.toggle('ativo', pino.dataset.local === localMapaSelecionado);
  });
}

/* ---------- menu Você (Sidney: equipamentos, atributos, talentos) ---------- */
function badgeRaridade(rar) {
  return ' <span class="raridade ' + RARIDADES[rar].classe + '">' + RARIDADES[rar].nome + '</span>';
}
function renderVoce() {
  const resumo = $('voce-resumo');
  const lista = $('lista-equip-jogador');
  const talentosBox = $('lista-talentos');
  if (!resumo || !lista || !talentosBox) return;
  const dentro = podeEvoluirPersonagem();
  const xpNec = xpSidneyParaNivel(E.rpg.nivel);
  let html = '';
  if (!dentro) {
    html += '<div class="item evento-ativo escritorio-aviso"><div class="icone">' +
      iconeSVG('casa') + '</div><div class="info"><div class="nome">Vá ao escritório da Fernanda (CEO)</div>' +
      '<div class="desc">Evoluções do Sidney (equipamentos, atributos e talentos) só podem ' +
      'ser compradas no escritório da Fernanda, a CEO, no mundo' +
      (distanciaEscritorio !== null ? ' — faltam ' + Math.round(distanciaEscritorio) + 'm' : '') +
      '. Siga a seta e entre lá.</div></div>' +
      (anguloEscritorio !== null
        ? '<div class="seta-escritorio" style="transform:rotate(' + anguloEscritorio + 'rad)"></div>'
        : '<div class="seta-escritorio"></div>') + '</div>';
    if (mostrarFallbackEscritorio()) {
      html += '<button class="btn" id="btn-escritorio-manual">Já estou no escritório da Fernanda</button>';
    }
  } else {
    html += '<p class="mini">' + iconeSVG('check') + ' No escritório da Fernanda, CEO (nível ' +
      nivelEscritorio() + '): evoluções liberadas.</p>';
  }
  html += '<div class="item destaque"><div class="icone grande">' + iconeSVG('voce') + '</div>' +
    '<div class="info"><div class="nome">Sidney · gerente de manutenção e operações · nível ' + E.rpg.nivel +
    (E.rpg.pontos ? ' <span class="nivel">' + E.rpg.pontos + ' ponto(s) pra distribuir</span>' : '') +
    '</div><div class="desc">XP ' + Math.floor(E.rpg.xp) + '/' + xpNec +
    ' — ganha vendendo, consertando, construindo e cumprindo missões. ' +
    'Capacidade atual: ' + capacidadeTotal() + ' · ' + estacaoAtual().nome + '.</div>' +
    '<div class="progresso xp-sidney"><div style="width:' +
    Math.min(100, E.rpg.xp / xpNec * 100) + '%"></div></div></div></div>';
  html += '<div class="atributos-grid">' + ATRIBUTOS.map(a =>
    '<div class="atributo"><div class="atributo-topo">' + iconeSVG(a.icone) +
    ' <b>' + a.nome + ' ' + atributo(a.id) + '</b></div>' +
    '<div class="desc">' + a.desc(atributo(a.id)) + '</div>' +
    '<button class="comprar atributo-btn" data-atributo="' + a.id + '"' +
    (!dentro || E.rpg.pontos <= 0 ? ' disabled' : '') + '>+1 ponto</button></div>'
  ).join('') + '</div>';
  resumo.innerHTML = html;
  const btnManual = $('btn-escritorio-manual');
  if (btnManual) btnManual.addEventListener('click', () => {
    escritorioManual = true;
    toast('Beleza, evoluções liberadas. Quando a cena avisar a saída, o escritório da Fernanda volta a valer.');
    atualizarLoja();
  });
  resumo.querySelectorAll('[data-atributo]').forEach(btn =>
    btn.addEventListener('click', () => distribuirAtributo(btn.dataset.atributo)));

  lista.innerHTML = '';
  JOGADOR_EQUIP.forEach(def => {
    const n = nivelJogador(def.id);
    const rar = raridadeJogador(def.id);
    const liberado = equipJogadorLiberado(def);
    const max = maxEquipJogador(def);
    const item = document.createElement('div');
    item.className = 'item ' + RARIDADES[rar].classe + '-borda' + (liberado ? '' : ' bloqueado');
    item.innerHTML = '<div class="icone">' + iconeSVG(liberado ? def.icone : 'cadeado') + '</div>' +
      '<div class="info"><div class="nome">' + def.nome +
      (n > 0 ? ' <span class="nivel">Nv ' + n + '</span>' + badgeRaridade(rar) : '') + '</div>' +
      '<div class="desc">' + (liberado
        ? def.efeito(n) + (n < max ? ' → próximo: ' + def.efeito(n + 1) : ' (máximo)')
        : 'Requer construir: ' + CONSTRUCAO_POR_ID[def.requer || melhoriaPorId(def.id).requer].nome) +
      '</div></div>';
    const botoes = document.createElement('div');
    botoes.className = 'contrato-botoes';
    const btn = document.createElement('button');
    btn.className = 'comprar';
    btn.setAttribute('data-equip-jogador', def.id);
    if (!liberado) { btn.innerHTML = iconeSVG('cadeado'); btn.disabled = true; }
    else if (n >= max) { btn.textContent = 'MÁXIMO'; btn.disabled = true; btn.classList.add('maximo'); }
    else {
      const custo = custoEquipJogador(def);
      btn.textContent = 'Evoluir\n' + granaTxt(custo);
      btn.disabled = !dentro || E.grana < custo;
      if (!dentro) btn.title = 'Vá ao escritório da Fernanda (CEO)';
      if (dentro && E.grana >= custo) btn.classList.add('pode-comprar');
      btn.addEventListener('click', () => comprarEquipJogador(def.id));
    }
    botoes.appendChild(btn);
    if (n > 0 && rar < 3) {
      const refinar = document.createElement('button');
      refinar.className = 'comprar recusar';
      refinar.setAttribute('data-refinar-jogador', def.id);
      refinar.textContent = 'Refinar p/ ' + RARIDADES[rar + 1].nome + '\n' +
        granaTxt(custoRefinar(n, rar));
      refinar.disabled = !dentro || E.grana < custoRefinar(n, rar);
      refinar.addEventListener('click', () => refinarRaridadeJogador(def.id));
      botoes.appendChild(refinar);
    }
    item.appendChild(botoes);
    lista.appendChild(item);
  });

  talentosBox.innerHTML = '<p class="mini">Pontos disponíveis: ' + E.rpg.pontos +
    ' (ganha 2 por nível do Sidney).</p>';
  const grade = document.createElement('div');
  grade.className = 'talentos-grid';
  TALENTOS.forEach(def => {
    const tem = talento(def.id);
    const pode = !tem && def.req() && E.rpg.pontos >= def.pontos && dentro;
    const card = document.createElement('div');
    card.className = 'talento' + (tem ? ' tem' : def.req() ? '' : ' bloqueado');
    card.innerHTML = '<div class="trofeu">' + iconeSVG(tem ? def.icone : 'talento') + '</div>' +
      '<div class="conquista-nome">' + def.nome + '</div>' +
      '<div class="desc">' + def.desc + '</div>' +
      '<div class="desc">' + (tem ? 'Desbloqueado' :
        def.pontos + ' ponto(s) · requer ' + def.reqTxt) + '</div>';
    if (!tem) {
      const btn = document.createElement('button');
      btn.className = 'comprar talento-btn';
      btn.textContent = 'Desbloquear';
      btn.disabled = !pode;
      btn.setAttribute('data-talento', def.id);
      btn.addEventListener('click', () => comprarTalento(def.id));
      card.appendChild(btn);
    }
    grade.appendChild(card);
  });
  talentosBox.appendChild(grade);
}

/* ---------- menus / painéis por seção ----------
   Barra discreta (rodapé no retrato, lateral na paisagem) abre o painel já
   na seção certa; com o painel aberto, tocar outro menu troca de seção e
   tocar no mesmo fecha. Tela principal fica limpa: HUD essencial + controles. */
const SECOES_PAINEL = {
  construir: ['construcao', 'Construir'], equipe: ['os', 'Equipe e ordens de serviço'],
  voce: ['voce', 'Você — Sidney'], contratos: ['contrato', 'Contratos'],
  mapa: ['exportacao', 'Mapa da cidade'], upgrades: ['upgrades', 'Upgrades e loja'],
  missoes: ['alvo', 'Missões e história'], config: ['engrenagem', 'Config e estatísticas']
};
let painelAtual = null;
let painelCascataTimer = null;
function abrirPainel(secao) {
  if (!SECOES_PAINEL[secao]) secao = 'construir';
  painelAtual = secao;
  document.querySelectorAll('.painel-secao').forEach(el => {
    el.hidden = el.dataset.secao !== secao;
  });
  document.querySelectorAll('.menu-btn').forEach(btn => {
    btn.classList.toggle('ativo', btn.dataset.secao === secao);
  });
  $('loja-titulo').innerHTML = iconeSVG(SECOES_PAINEL[secao][0]) + ' ' + SECOES_PAINEL[secao][1];
  animarEntrada($('loja-titulo'));
  const abrindo = mostrarComTransicao($('loja'));
  if (abrindo) animarEntrada($('loja-caixa')); /* trocar de seção não desliza a folha de novo */
  /* cascata dos cards só agora: o tick de 1s reconstrói a loja e, sem
     tirar a classe, os itens piscariam animando a cada segundo */
  $('loja-caixa').classList.add('cascata');
  clearTimeout(painelCascataTimer);
  painelCascataTimer = setTimeout(() => $('loja-caixa').classList.remove('cascata'), 700);
  atualizarLoja();
  atualizarHUD();
  $('loja-caixa').scrollTop = 0;
}
function fecharPainel(instantaneo) {
  painelAtual = null;
  clearTimeout(painelCascataTimer);
  $('loja-caixa').classList.remove('cascata');
  if (instantaneo) { $('loja').classList.remove('saindo'); $('loja').hidden = true; }
  else esconderComTransicao($('loja'));
  document.querySelectorAll('.menu-btn').forEach(btn => btn.classList.remove('ativo'));
}
document.querySelectorAll('.menu-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    tocarSom('clique');
    if (painelAtual === btn.dataset.secao && !$('loja').hidden) fecharPainel();
    else abrirPainel(btn.dataset.secao);
  });
});
$('loja-fechar').addEventListener('click', fecharPainel);
$('loja').addEventListener('click', e => { if (e.target === $('loja')) fecharPainel(); });
function atualizarBotoesSom() {
  const btnSom = $('btn-som');
  if (btnSom) btnSom.innerHTML = iconeSVG(E.som ? 'som' : 'mudo') +
    ' Som: ' + (E.som ? 'ligado' : 'desligado');
  const btnAmb = $('btn-ambiente');
  if (btnAmb) btnAmb.innerHTML = iconeSVG('fabrica') +
    ' Ambiente da fábrica: ' + (E.ambiente ? 'ligado' : 'desligado');
}
$('btn-som').addEventListener('click', () => {
  E.som = !E.som;
  atualizarBotoesSom();
  atualizarAmbiente();
  if (E.som) tocarSom('clique');
  salvar();
});
if ($('btn-ambiente')) $('btn-ambiente').addEventListener('click', () => {
  E.ambiente = !E.ambiente;
  atualizarBotoesSom();
  atualizarAmbiente();
  salvar();
});
/* acessibilidade persistida: fonte, reduzir animações, daltonismo */
function aplicarAcessibilidade() {
  const a = E.acessibilidade || { fonte: 0, reduzirAnimacoes: false, daltonismo: false };
  document.body.classList.toggle('fonte-1', a.fonte === 1);
  document.body.classList.toggle('fonte-2', a.fonte === 2);
  document.body.classList.toggle('reduzir-animacoes', !!a.reduzirAnimacoes);
  document.body.classList.toggle('daltonismo', !!a.daltonismo);
  const btnFonte = $('btn-fonte');
  if (btnFonte) btnFonte.textContent = 'Tamanho da fonte: ' +
    ['normal', 'grande', 'extra grande'][a.fonte || 0];
  const btnAnim = $('btn-animacoes');
  if (btnAnim) btnAnim.textContent = 'Reduzir animações: ' +
    (a.reduzirAnimacoes ? 'ligado' : 'desligado');
  const btnDal = $('btn-daltonismo');
  if (btnDal) btnDal.textContent = 'Modo daltonismo: ' +
    (a.daltonismo ? 'ligado' : 'desligado');
}
if ($('btn-fonte')) $('btn-fonte').addEventListener('click', () => {
  E.acessibilidade.fonte = (E.acessibilidade.fonte + 1) % 3;
  aplicarAcessibilidade(); salvar();
});
if ($('btn-animacoes')) $('btn-animacoes').addEventListener('click', () => {
  E.acessibilidade.reduzirAnimacoes = !E.acessibilidade.reduzirAnimacoes;
  aplicarAcessibilidade(); salvar();
});
if ($('btn-daltonismo')) $('btn-daltonismo').addEventListener('click', () => {
  E.acessibilidade.daltonismo = !E.acessibilidade.daltonismo;
  aplicarAcessibilidade(); salvar();
});
/* modo foto: esconde HUD/menus; capturar tenta baixar o canvas da cena */
function entrarModoFoto() {
  fecharPainel(true); /* sem animação de saída: a foto sai limpa */
  document.body.classList.add('modo-foto');
  mostrarComTransicao($('foto-bar'));
}
function sairModoFoto() {
  document.body.classList.remove('modo-foto');
  esconderComTransicao($('foto-bar'));
}
function capturarFoto() {
  try {
    let url = null;
    if (window.Cena3D && Cena3D.capturarFoto) url = Cena3D.capturarFoto();
    if (!url) {
      const canvas = document.querySelector('#cena3d canvas');
      if (canvas && canvas.toDataURL) url = canvas.toDataURL('image/png');
    }
    if (url) {
      const a = document.createElement('a');
      a.href = url;
      a.download = 'fernanda-care.png';
      document.body.appendChild(a);
      a.click();
      a.remove();
      toast('Foto baixada!');
      return;
    }
  } catch (e) { /* cai na instrução abaixo */ }
  toast('Não deu pra baixar direto: tire um print da tela com o HUD escondido.');
}
if ($('btn-foto')) $('btn-foto').addEventListener('click', entrarModoFoto);
if ($('foto-capturar')) $('foto-capturar').addEventListener('click', capturarFoto);
if ($('foto-sair')) $('foto-sair').addEventListener('click', sairModoFoto);
/* diálogo da história + pinos do mapa */
if ($('dialogo-proxima')) $('dialogo-proxima').addEventListener('click', avancarDialogo);
if ($('dialogo-fechar')) $('dialogo-fechar').addEventListener('click', fecharDialogo);
document.querySelectorAll('.mapa-pino').forEach(pino =>
  pino.addEventListener('click', () => {
    localMapaSelecionado = pino.dataset.local;
    tocarSom('clique');
    renderMapa();
  }));
if ($('btn-abrir-mapa')) $('btn-abrir-mapa').addEventListener('click', () => abrirPainel('mapa'));
/* v12: qualidade gráfica (automática adapta FPS; alta força o teto;
   economia força o nível leve) — vale na cena na hora e fica salvo */
const ROTULOS_QUALIDADE = { auto: 'automática', alta: 'alta (forçada)', economia: 'economia (leve)' };
function atualizarBotaoQualidade() {
  const btn = $('btn-qualidade');
  if (btn) btn.textContent = 'Qualidade gráfica: ' +
    (ROTULOS_QUALIDADE[E.qualidadeGrafica] || 'automática');
}
function aplicarQualidadeGrafica() {
  atualizarBotaoQualidade();
  if (window.Cena3D && Cena3D.definirQualidade) Cena3D.definirQualidade(E.qualidadeGrafica);
}
if ($('btn-qualidade')) $('btn-qualidade').addEventListener('click', () => {
  const ordem = ['auto', 'alta', 'economia'];
  E.qualidadeGrafica = ordem[(ordem.indexOf(E.qualidadeGrafica) + 1) % ordem.length];
  aplicarQualidadeGrafica();
  salvar();
  toast('Qualidade gráfica: ' + ROTULOS_QUALIDADE[E.qualidadeGrafica]);
});
/* v13 Fase A/B: diagnóstico de render na Config (desligado por padrão,
   estado só em memória — não entra no save). Lê Cena3D.diagnosticoRender
   1x/s enquanto ligado. */
let debugRenderTimer = null;
function atualizarDebugRender() {
  const el = $('debug-render');
  if (!el) return;
  const d = (window.Cena3D && Cena3D.diagnosticoRender)
    ? Cena3D.diagnosticoRender() : null;
  el.textContent = d
    ? 'Render: ' + (d.fps == null ? '—' : d.fps) + ' FPS · DPR ' +
      (d.dpr == null ? '—' : d.dpr) + ' · ' +
      (d.drawCalls == null ? '—' : d.drawCalls) + ' draw calls · ' +
      (d.triangulos == null ? '—' : d.triangulos.toLocaleString('pt-BR')) +
      ' triângulos · ' + (d.geometrias == null ? '—' : d.geometrias) +
      ' geometrias · ' + (d.texturas == null ? '—' : d.texturas) +
      ' texturas · qualidade ' + d.qualidade
    : 'Render: cena 3D indisponível';
}
if ($('btn-debug-render')) $('btn-debug-render').addEventListener('click', () => {
  const btn = $('btn-debug-render'), el = $('debug-render');
  if (debugRenderTimer) {
    clearInterval(debugRenderTimer); debugRenderTimer = null;
    if (el) el.hidden = true;
    btn.textContent = 'Diagnóstico de render: desligado';
  } else {
    if (el) el.hidden = false;
    btn.textContent = 'Diagnóstico de render: ligado';
    atualizarDebugRender();
    debugRenderTimer = setInterval(atualizarDebugRender, 1000);
  }
});
/* v12: restaurar o backup rotativo do save (o atual vira o novo backup,
   então restaurar de novo desfaz). Confirmação em dois toques. */
let backupArmado = false;
if ($('btn-backup')) $('btn-backup').addEventListener('click', () => {
  const btn = $('btn-backup');
  if (!window.FernandaCore || !FernandaCore.lerBackup(null)) {
    toast('Ainda não há backup: ele nasce na próxima gravação do save.');
    return;
  }
  if (!backupArmado) {
    backupArmado = true;
    btn.textContent = 'Toque de novo pra restaurar o backup (recarrega o jogo)';
    setTimeout(() => {
      backupArmado = false;
      btn.textContent = 'Restaurar backup do save';
    }, 6000);
    return;
  }
  if (FernandaCore.restaurarBackup(null)) location.reload();
  else toast('Não consegui restaurar o backup agora.');
});
$('btn-reset').addEventListener('click', () => {
  if (!confirm('Recomeçar do zero? Você perde grana, construções, melhorias e prestígio — volta ao terreno vazio.')) return;
  const somLigado = E.som, ambienteLigado = E.ambiente, acess = E.acessibilidade;
  const qualidade = E.qualidadeGrafica;
  E = estadoNovo();
  E.som = somLigado; E.ambiente = ambienteLigado; E.acessibilidade = acess;
  E.qualidadeGrafica = qualidade;
  aplicarAcessibilidade(); atualizarBotoesSom();
  Object.keys(maquinasQuebradas).forEach(k => delete maquinasQuebradas[k]);
  atualizarAlertaQuebra();
  gerarDiarias();
  sincronizarCena();
  mostrarTutorial();
  atualizarHUD();
  salvar();
  toast('Terreno vazio de novo. Bora pegar componentes!');
});

/* ---------- minigame de quebra grande (4 puzzles de manutenção) ---------- */
let puzzleAtual = null; /* {nome, erros, timer, terminaEm, limpar} */
let puzzleResolvidoMaquina = null; /* máquina cujo puzzle acabou de resolver:
  a cena chama maquinaConsertada em seguida e a OS fecha como 'puzzle' */
function embaralhar(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function abrirPuzzle(idNome, os) {
  if (puzzleAtual) return;
  const dificuldade = qtdConstrucoes();
  const tipos = ['fios', 'sequencia', 'valvulas', 'componente'];
  const tipo = tipos[Math.floor(Math.random() * tipos.length)];
  const tempo = 60 + 5 * nivelJogador('capacete') + 2 * atributo('tecnica');
  os = os || osAbertaDaMaquina(idNome);
  puzzleAtual = { nome: idNome, tipo, erros: 0, terminaEm: Date.now() + tempo * 1000, timer: null };
  $('puzzle-titulo').textContent = 'Quebra grande: ' + nomeMaquina(idNome) +
    (os ? ' · OS #' + os.numero + ' · ' + os.falha : '');
  /* "deixar pro especialista" só se houver especialista da área contratado */
  const btnEspecialista = $('puzzle-manutentor');
  const temEspecialista = os ? especialistas(os.tipo).length > 0 : E.manutentores.length > 0;
  btnEspecialista.hidden = !temEspecialista;
  if (temEspecialista && os) {
    const esp = especialidadeInfo(os.tipo);
    btnEspecialista.innerHTML = iconeSVG(esp.icone) + ' Deixar pro ' + esp.nome.toLowerCase() +
      (os.responsavelIndice == null ? ' (entra na fila)' : '');
  }
  mostrarComTransicao($('puzzle'));
  animarEntrada($('puzzle-caixa'));
  atualizarErrosPuzzle();
  puzzleAtual.timer = setInterval(() => {
    const resta = Math.ceil((puzzleAtual.terminaEm - Date.now()) / 1000);
    $('puzzle-timer').textContent = Math.max(0, resta) + 's';
    $('puzzle-timer').classList.toggle('urgente', resta <= 10);
    if (resta <= 0) fecharPuzzle(false, 'Tempo esgotado! O conserto segue do jeito normal.');
  }, 250);
  $('puzzle-timer').textContent = tempo + 's';
  alarme();
  if (tipo === 'fios') puzzleFios(dificuldade);
  else if (tipo === 'sequencia') puzzleSequencia(dificuldade);
  else if (tipo === 'valvulas') puzzleValvulas(dificuldade);
  else puzzleComponente(dificuldade);
}
function atualizarErrosPuzzle() {
  $('puzzle-erros').textContent = 'Erros: ' + '× '.repeat(puzzleAtual.erros) +
    '○ '.repeat(Math.max(0, 3 - puzzleAtual.erros)) + '(3 erros = conserto normal)';
}
function erroPuzzle() {
  puzzleAtual.erros++;
  atualizarErrosPuzzle();
  tocarSom('erro');
  vibrar(80);
  if (puzzleAtual.erros >= 3) fecharPuzzle(false, 'Três erros! O conserto segue do jeito normal.');
}
function fecharPuzzle(resolvido, mensagem) {
  if (!puzzleAtual) return;
  const resta = Math.max(0, Math.ceil((puzzleAtual.terminaEm - Date.now()) / 1000));
  clearInterval(puzzleAtual.timer);
  const nome = puzzleAtual.nome;
  puzzleAtual = null;
  esconderComTransicao($('puzzle'));
  setTimeout(() => { if (!puzzleAtual) $('puzzle-area').innerHTML = ''; }, 200);
  if (resolvido) puzzleResolvidoMaquina = nome;
  /* a cena conserta a máquina e chama maquinaConsertada, que fecha a OS
     como 'puzzle' (ver puzzleResolvidoMaquina) */
  if (window.Cena3D && Cena3D.puzzleResolvido) Cena3D.puzzleResolvido(resolvido);
  if (resolvido) {
    if (osAbertaDaMaquina(nome)) {
      /* cena não chamou maquinaConsertada (ou não carregou): fecha aqui */
      delete maquinasQuebradas[nome];
      E.consertos++;
      fecharOS(nome, 'puzzle');
      atualizarAlertaQuebra();
      sincronizarCena();
    }
    puzzleResolvidoMaquina = null;
    E.puzzlesResolvidos++;
    const premio = Math.round((100 + 50 * qtdConstrucoes() + resta * 5) *
      (talento('engenheiroChefe') ? 1.5 : 1));
    E.grana += premio; E.totalGanho += premio; E.totalGanhoCiclo += premio;
    toast(nomeMaquina(nome) + ' consertada na hora! +' + granaTxt(premio) + ' de bônus');
    flutuante('+' + granaTxt(premio));
    som(784, 0.14); setTimeout(() => som(1175, 0.24), 110);
    vibrar(70);
    ganharXP(40);
    ganharXPSidney(40);
    danificarBoss(70);
    posEvento();
  } else if (mensagem) toast(mensagem);
  atualizarHUD();
  salvar();
  mostrarProximaRecompensa();
}
$('puzzle-fechar').addEventListener('click', () =>
  fecharPuzzle(false, 'Você deixou o conserto pro jeito normal.'));
$('puzzle-manutentor').addEventListener('click', () => {
  const os = puzzleAtual ? osAbertaDaMaquina(puzzleAtual.nome) : null;
  const esp = os ? especialidadeInfo(os.tipo) : null;
  fecharPuzzle(false, esp
    ? 'O ' + esp.nome.toLowerCase() + ' assume a OS #' + os.numero + '.'
    : 'O especialista assume o conserto.');
});

function puzzleFios(dificuldade) {
  $('puzzle-instrucao').textContent = 'Ligue os fios: toque num fio da esquerda e no da mesma cor à direita.';
  const cores = embaralhar(['#FF5A5F', '#22A8F2', '#FFC21C', '#22C55E', '#7C4DFF', '#FF8A1E'])
    .slice(0, Math.min(6, 4 + Math.floor(dificuldade / 4)));
  const area = $('puzzle-area');
  area.innerHTML = '';
  const grade = document.createElement('div');
  grade.className = 'fios-grade';
  const colE = document.createElement('div'), colD = document.createElement('div');
  colE.className = colD.className = 'fios-coluna';
  let selecionado = null, ligados = 0;
  cores.forEach(cor => {
    const b = document.createElement('button');
    b.className = 'fio';
    b.style.background = cor;
    b.setAttribute('aria-label', 'Fio ' + cor);
    b.addEventListener('click', () => {
      if (b.classList.contains('ligado')) return;
      colE.querySelectorAll('.fio').forEach(x => x.classList.remove('selecionado'));
      b.classList.add('selecionado');
      selecionado = { cor, btn: b };
      som(600, 0.07, 'triangle');
    });
    colE.appendChild(b);
  });
  embaralhar(cores).forEach(cor => {
    const b = document.createElement('button');
    b.className = 'fio';
    b.style.background = cor;
    b.setAttribute('aria-label', 'Terminal ' + cor);
    b.addEventListener('click', () => {
      if (b.classList.contains('ligado') || !selecionado) return;
      if (selecionado.cor === cor) {
        b.classList.add('ligado');
        selecionado.btn.classList.add('ligado');
        selecionado.btn.classList.remove('selecionado');
        selecionado = null;
        ligados++;
        som(880 + ligados * 80, 0.1);
        vibrar(30);
        if (ligados >= cores.length) fecharPuzzle(true);
      } else erroPuzzle();
    });
    colD.appendChild(b);
  });
  grade.appendChild(colE);
  grade.appendChild(colD);
  area.appendChild(grade);
}
function puzzleSequencia(dificuldade) {
  $('puzzle-instrucao').textContent = 'Painel: memorize a sequência de luzes e repita tocando nos botões.';
  const area = $('puzzle-area');
  area.innerHTML = '';
  const grade = document.createElement('div');
  grade.className = 'simon-grade';
  const cores = ['#FF5A5F', '#22A8F2', '#FFC21C', '#22C55E'];
  const botoes = cores.map((cor, i) => {
    const b = document.createElement('button');
    b.className = 'simon';
    b.style.background = cor;
    b.setAttribute('aria-label', 'Botão ' + (i + 1));
    grade.appendChild(b);
    return b;
  });
  area.appendChild(grade);
  const tamanho = Math.min(8, 4 + Math.floor(dificuldade / 3));
  const sequencia = Array.from({ length: tamanho }, () => Math.floor(Math.random() * 4));
  let passo = 0, mostrando = true;
  function acender(i) {
    botoes[i].classList.add('aceso');
    som(440 + i * 160, 0.18, 'triangle');
    setTimeout(() => botoes[i].classList.remove('aceso'), 340);
  }
  function mostrar() {
    mostrando = true;
    passo = 0;
    sequencia.forEach((idx, k) => setTimeout(() => {
      if (!puzzleAtual) return;
      acender(idx);
      if (k === sequencia.length - 1) setTimeout(() => { mostrando = false; }, 420);
    }, 500 + k * 520));
  }
  botoes.forEach((b, i) => b.addEventListener('click', () => {
    if (mostrando || !puzzleAtual) return;
    acender(i);
    if (i === sequencia[passo]) {
      passo++;
      if (passo >= sequencia.length) fecharPuzzle(true);
    } else {
      erroPuzzle();
      if (puzzleAtual) mostrar();
    }
  }));
  mostrar();
}
function puzzleValvulas(dificuldade) {
  const n = Math.min(8, 5 + Math.floor(dificuldade / 4));
  $('puzzle-instrucao').textContent = 'Gire as válvulas na ordem numérica: 1, 2, 3… até ' + n + '.';
  const area = $('puzzle-area');
  area.innerHTML = '';
  const grade = document.createElement('div');
  grade.className = 'valvulas-grade';
  let proxima = 1;
  embaralhar(Array.from({ length: n }, (_, i) => i + 1)).forEach(num => {
    const b = document.createElement('button');
    b.className = 'valvula';
    b.innerHTML = iconeSVG('valvula') + '<br>' + num;
    b.addEventListener('click', () => {
      if (b.classList.contains('girada')) return;
      if (num === proxima) {
        b.classList.add('girada');
        proxima++;
        som(500 + num * 70, 0.12, 'triangle');
        vibrar(30);
        if (proxima > n) fecharPuzzle(true);
      } else erroPuzzle();
    });
    grade.appendChild(b);
  });
  area.appendChild(grade);
}
function puzzleComponente(dificuldade) {
  const lado = Math.min(6, 4 + Math.floor(dificuldade / 5));
  let rodada = 1;
  const rodadas = 3;
  const area = $('puzzle-area');
  function montar() {
    $('puzzle-instrucao').textContent =
      'Ache o componente defeituoso (diferente/faiscando) — rodada ' + rodada + '/' + rodadas + '.';
    area.innerHTML = '';
    const grade = document.createElement('div');
    grade.className = 'componentes-grade';
    grade.style.gridTemplateColumns = 'repeat(' + lado + ', 1fr)';
    const defeituoso = Math.floor(Math.random() * lado * lado);
    for (let i = 0; i < lado * lado; i++) {
      const b = document.createElement('button');
      b.className = 'componente';
      b.innerHTML = iconeSVG(i === defeituoso ? 'explosao' : 'plug');
      if (i === defeituoso) b.classList.add('faiscando');
      b.addEventListener('click', () => {
        if (i === defeituoso) {
          som(988, 0.14);
          vibrar(40);
          rodada++;
          if (rodada > rodadas) fecharPuzzle(true);
          else montar();
        } else erroPuzzle();
      });
      grade.appendChild(b);
    }
    area.appendChild(grade);
  }
  montar();
}


/* ---------- contratos progressivos (escada de clientes) ---------- */
const CLIENTES = [
  { id: 'farmacia', nome: 'Farmácia do bairro', icone: 'pilula', volume: 30, prazoMin: 10, refugoMax: 0.15,
    bonusMult: 0.6, requer: () => construida('galpao'), requerTxt: 'Construir o galpão' },
  { id: 'lojinha', nome: 'Lojinha de bem-estar', icone: 'sacola', volume: 60, prazoMin: 12, refugoMax: 0.12,
    bonusMult: 0.7, requer: () => construida('injetora'), requerTxt: 'Construir a injetora' },
  { id: 'clinicaPequena', nome: 'Clínica pequena', icone: 'cruzMedica', volume: 120, prazoMin: 15, refugoMax: 0.09,
    bonusMult: 0.8, requer: () => construida('alimentador'), requerTxt: 'Construir o alimentador' },
  { id: 'redeClinicas', nome: 'Rede de clínicas', icone: 'cruzMedica', volume: 250, prazoMin: 20, refugoMax: 0.06,
    bonusMult: 0.9, requer: () => construida('salaLimpa') && E.reputacao >= 2,
    requerTxt: 'Sala limpa + reputação 2/5' },
  { id: 'hospital', nome: 'Hospital', icone: 'cruzMedica', volume: 500, prazoMin: 25, refugoMax: 0.04,
    bonusMult: 1.0, requer: () => construida('testesQualidade') && E.certificacao && E.reputacao >= 3,
    requerTxt: 'Testes + certificação + reputação 3/5' },
  { id: 'distribuidora', nome: 'Distribuidora nacional', icone: 'caminhao', volume: 1000, prazoMin: 30, refugoMax: 0.03,
    bonusMult: 1.1, requer: () => construida('expansao') && E.certificacao && E.reputacao >= 3.5,
    requerTxt: 'Expansão + certificação + reputação 3,5/5' },
  { id: 'internacional', nome: 'Empresa internacional renomada', icone: 'globo', volume: 2000, prazoMin: 40, refugoMax: 0.02,
    bonusMult: 1.25, requer: () => construida('fernandaCare') && E.reputacao >= 4,
    requerTxt: 'Planta Fernanda Care + reputação 4/5' },
  { id: 'redeHospitalar', nome: 'Rede hospitalar nacional', icone: 'cruzMedica', volume: 3500, prazoMin: 45, refugoMax: 0.018,
    bonusMult: 1.35, requer: () => construida('centroPD') && E.certificacao && E.reputacao >= 4.2,
    requerTxt: 'Centro de P&D + certificação + reputação 4,2/5' },
  { id: 'saudePublica', nome: 'Programa de saúde pública', icone: 'banco', volume: 6000, prazoMin: 60, refugoMax: 0.015,
    bonusMult: 1.45, requer: () => construida('centroExportacao') && E.reputacao >= 4.5,
    requerTxt: 'Centro de exportação + reputação 4,5/5' },
  { id: 'globalCare', nome: 'Global Care (mundial)', icone: 'globo', volume: 12000, prazoMin: 90, refugoMax: 0.012,
    bonusMult: 1.6, requer: () => construida('campusFernandaCare') && E.reputacao >= 4.8,
    requerTxt: 'Campus Fernanda Care + reputação 4,8/5' }
];
function contratoNivelAtual() {
  let nivelAtual = -1;
  CLIENTES.forEach((c, i) => { if (c.requer()) nivelAtual = i; });
  return nivelAtual;
}
function estrelasTxt() {
  const cheias = Math.round(E.reputacao);
  return cheias + '/5';
}
function estrelasSVG() {
  const cheias = Math.max(0, Math.min(5, Math.round(E.reputacao)));
  let html = '';
  for (let k = 0; k < 5; k++) html += iconeSVG('estrela', k < cheias ? '' : 'estrela-vazia');
  return html;
}
function propostaDe(cliente) {
  const volume = Math.round(cliente.volume * (0.8 + 0.1 * E.reputacao));
  const bonus = Math.round(volume * valorPeca() * cliente.bonusMult *
    (1 + 0.05 * nivelJogador('ceo') + 0.02 * atributo('carisma')) *
    (talento('negociador') ? 1.15 : 1));
  return { clienteId: cliente.id, clienteNome: cliente.nome, volume,
    prazoMin: cliente.prazoMin, refugoMax: cliente.refugoMax,
    bonus, multa: Math.round(bonus * 0.5) };
}
function capacidadeNoPrazo(prazoMin) {
  const automatica = pecasPorSegundo() * captura() * 60;
  const manual = 6 * (1 + 0.08 * nivelJogador('luvas') + 0.05 * atributo('agilidade')) *
    (talento('maratonista') ? 1.5 : 1) * (estacaoAtual().id === 'inverno' ? 0.85 : 1) +
    20 * nivelJogador('veiculo'); /* você + veículo entregando, peças/min aprox. */
  return (automatica + manual) * prazoMin;
}
function riscoContrato(proposta) {
  const capacidade = capacidadeNoPrazo(proposta.prazoMin);
  if (proposta.volume > capacidade * 0.9) return { txt: '<span class="ponto ponto-critica"></span> risco alto — produção atual não dá conta!', classe: 'risco-alto' };
  if (proposta.volume > capacidade * 0.6) return { txt: '<span class="ponto ponto-normal"></span> risco médio — vai precisar focar na entrega', classe: 'risco-medio' };
  return { txt: '<span class="ponto ponto-baixa"></span> tranquilo pra produção atual', classe: 'risco-baixo' };
}
function aceitarContrato(cliente) {
  if (E.contratoAtivo || !cliente.requer() || refugo() > cliente.refugoMax) return;
  const proposta = propostaDe(cliente);
  E.contratoAtivo = Object.assign({}, proposta, {
    entregues: 0, prazoAte: Date.now() + proposta.prazoMin * 60000
  });
  toast('Contrato aceito: ' + proposta.volume + ' produtos pra ' + cliente.nome +
    ' em ' + proposta.prazoMin + ' min. Bônus ' + granaTxt(proposta.bonus) + '!');
  som(659, 0.12); setTimeout(() => som(988, 0.2), 100);
  sincronizarCena();
  atualizarHUD();
  salvar();
}
function concluirContrato() {
  const c = E.contratoAtivo;
  if (!c) return;
  E.contratoAtivo = null;
  E.contratosConcluidos++;
  E.reputacao = Math.min(5, E.reputacao + 0.3);
  enfileirarRecompensa({ icone: 'contrato', titulo: 'Contrato entregue!',
    texto: c.clienteNome + ' recebeu tudo no prazo. Reputação subiu pra ' + estrelasTxt() + '.',
    grana: c.bonus, xp: 60 });
  ganharXPSidney(50);
  danificarBoss(90);
  sincronizarCena();
  posEvento();
  atualizarHUD();
  salvar();
}
function falharContrato() {
  const c = E.contratoAtivo;
  if (!c) return;
  E.contratoAtivo = null;
  E.contratosFalhados++;
  const multa = Math.min(E.grana, c.multa);
  E.grana -= multa;
  E.reputacao = Math.max(0, E.reputacao - 0.4);
  toast('Contrato com ' + c.clienteNome + ' atrasou: multa de ' + granaTxt(multa) +
    ' e reputação caiu pra ' + estrelasTxt() + '.');
  alarme();
  sincronizarCena();
  atualizarHUD();
  salvar();
}
function renderContratos() {
  const box = $('lista-contratos');
  if (!box) return;
  box.innerHTML = '';
  const cab = document.createElement('p');
  cab.className = 'mini';
  cab.textContent = 'Reputação ' + estrelasTxt() + ' (' + E.reputacao.toFixed(1).replace('.', ',') +
    '/5) — sobe preço e destrava clientes maiores. Contrato é acelerador, não obrigação: ' +
    'o jogo segue normal sem aceitar nenhum.';
  box.appendChild(cab);
  if (E.contratoAtivo) {
    const c = E.contratoAtivo;
    const restaMin = Math.max(0, Math.ceil((c.prazoAte - Date.now()) / 60000));
    const item = document.createElement('div');
    item.className = 'item destaque';
    item.innerHTML = '<div class="icone">' + iconeSVG('contrato') + '</div><div class="info">' +
      '<div class="nome">Ativo: ' + c.clienteNome + '</div>' +
      '<div class="desc">Entregar ' + c.volume + ' produtos · bônus ' + granaTxt(c.bonus) +
      ' · multa ' + granaTxt(c.multa) + ' · restam ' + restaMin + ' min</div>' +
      '<div class="progresso"><div style="width:' + Math.min(100, c.entregues / c.volume * 100) + '%"></div></div>' +
      '<div class="desc">' + c.entregues + '/' + c.volume + ' entregues (toda venda conta)</div></div>';
    box.appendChild(item);
  }
  /* certificação: marco pra hospital/distribuidora */
  const cert = document.createElement('div');
  cert.className = 'item' + (E.certificacao ? ' feita' : '');
  const podeCertificar = construida('testesQualidade') && refugo() <= 0.04;
  cert.innerHTML = '<div class="icone">' + iconeSVG('medalha') + '</div><div class="info">' +
    '<div class="nome">Certificação de qualidade' + (E.certificacao ? ' ' + iconeSVG('check') : '') + '</div>' +
    '<div class="desc">' + (E.certificacao
      ? 'Planta certificada: hospital e distribuidora aceitam propostas.'
      : 'Requer Testes e calibração + refugo ≤ 4% (atual ' +
        (refugo() * 100).toFixed(1).replace('.', ',') + '%). Destrava hospital e distribuidora.') +
    '</div></div>';
  if (!E.certificacao) {
    const btn = document.createElement('button');
    btn.className = 'comprar';
    btn.textContent = 'Certificar\n' + granaTxt(3000);
    btn.disabled = !podeCertificar || E.grana < 3000;
    btn.addEventListener('click', () => {
      if (E.grana < 3000 || !podeCertificar) return;
      E.grana -= 3000;
      E.certificacao = true;
      E.reputacao = Math.min(5, E.reputacao + 0.2);
      toast('Planta certificada! Hospital e distribuidora no radar.');
      som(784, 0.15); setTimeout(() => som(1175, 0.25), 120);
      ganharXP(80);
      sincronizarCena();
      posEvento();
      atualizarHUD();
      salvar();
    });
    cert.appendChild(btn);
  }
  box.appendChild(cert);
  CLIENTES.forEach(cliente => {
    const liberado = cliente.requer();
    const recusadoAte = E.contratosRecusados[cliente.id] || 0;
    const item = document.createElement('div');
    item.className = 'item' + (liberado ? '' : ' bloqueado');
    if (!liberado) {
      item.innerHTML = '<div class="icone">' + iconeSVG('cadeado') + '</div><div class="info">' +
        '<div class="nome">' + iconeSVG(cliente.icone) + ' ' + cliente.nome + '</div>' +
        '<div class="desc">Requer: ' + cliente.requerTxt + '</div></div>';
    } else if (Date.now() < recusadoAte) {
      item.innerHTML = '<div class="icone">' + iconeSVG(cliente.icone) + '</div><div class="info">' +
        '<div class="nome">' + cliente.nome + '</div>' +
        '<div class="desc">Proposta recusada — volta em alguns minutos.</div></div>';
    } else {
      const proposta = propostaDe(cliente);
      const risco = riscoContrato(proposta);
      const qualidadeOk = refugo() <= cliente.refugoMax;
      item.innerHTML = '<div class="icone">' + iconeSVG(cliente.icone) + '</div><div class="info">' +
        '<div class="nome">' + cliente.nome + '</div>' +
        '<div class="desc">' + proposta.volume + ' produtos em ' + proposta.prazoMin +
        ' min · bônus ' + granaTxt(proposta.bonus) + ' · multa ' + granaTxt(proposta.multa) + '</div>' +
        '<div class="desc">Qualidade: refugo máx. ' + Math.round(cliente.refugoMax * 100) +
        '% (atual ' + (refugo() * 100).toFixed(1).replace('.', ',') + '%)' +
        (qualidadeOk ? ' ' + iconeSVG('check') : ' — melhore sala limpa/testes') + '</div>' +
        '<div class="desc ' + risco.classe + '">' + risco.txt + '</div></div>';
      const botoes = document.createElement('div');
      botoes.className = 'contrato-botoes';
      const aceitar = document.createElement('button');
      aceitar.className = 'comprar';
      aceitar.textContent = 'Aceitar';
      aceitar.disabled = !!E.contratoAtivo || !qualidadeOk;
      aceitar.addEventListener('click', () => aceitarContrato(cliente));
      const recusar = document.createElement('button');
      recusar.className = 'comprar recusar';
      recusar.textContent = 'Recusar';
      recusar.addEventListener('click', () => {
        E.contratosRecusados[cliente.id] = Date.now() + 5 * 60000;
        atualizarLoja();
        salvar();
      });
      botoes.appendChild(aceitar);
      botoes.appendChild(recusar);
      item.appendChild(botoes);
    }
    box.appendChild(item);
  });
}


/* ---------- P&D: árvore de produtos ---------- */
const PRODUTOS = [
  { nome: 'Acessório básico', icone: 'componente', mult: 1, custo: 0, tempoSeg: 0, refugoMax: 1,
    desc: 'O acessório simples da bancada manual.' },
  { nome: 'Biofeedback v1', icone: 'biofeedback', mult: 1.35, custo: 800, tempoSeg: 60, refugoMax: 0.12,
    requer: 'injetora', desc: 'Sensor de biofeedback com leitura em tempo real.' },
  { nome: 'Eletroestimulação', icone: 'raio', mult: 1.8, custo: 2500, tempoSeg: 120, refugoMax: 0.09,
    requer: 'roboSoldaPlaca', desc: 'Eletroestimulação programável para as clínicas.' },
  { nome: 'App conectado', icone: 'celular', mult: 2.5, custo: 7000, tempoSeg: 240, refugoMax: 0.04,
    requer: 'testesQualidade', desc: 'Produto conectado ao app da paciente e da fisioterapeuta.' },
  { nome: 'Linha premium Fernanda Care', icone: 'flor', mult: 3.6, custo: 16000, tempoSeg: 360, refugoMax: 0.03,
    requer: 'linhaCompleta', desc: 'Linha premium: design, app e calibração de excelência.' },
  { nome: 'Sensor inteligente', icone: 'cpu', mult: 4.6, custo: 120000, tempoSeg: 480, refugoMax: 0.025,
    requer: 'centroPD', desc: 'Sensor que aprende com cada sessão de fisioterapia.' },
  { nome: 'Plataforma de dados clínicos', icone: 'grafico', mult: 5.8, custo: 400000, tempoSeg: 720, refugoMax: 0.02,
    requer: 'planta2', desc: 'Dados anonimizados ajudando clínicas a evoluir o tratamento.' },
  { nome: 'Linha hospitalar Fernanda Care', icone: 'cruzMedica', mult: 7.2, custo: 1200000, tempoSeg: 1080, refugoMax: 0.015,
    requer: 'campusFernandaCare', desc: 'Equipamento hospitalar completo, o topo do catálogo.' }
];
function produtoMult() { return PRODUTOS[E.produtoNivel].mult; }
function pesquisar(nivelAlvo) {
  const p = PRODUTOS[nivelAlvo];
  if (!p || E.pesquisa || nivelAlvo !== E.produtoNivel + 1) return;
  if (p.requer && !construida(p.requer)) return;
  if (refugo() > p.refugoMax || E.grana < p.custo) return;
  E.grana -= p.custo;
  E.pesquisa = { nivelAlvo, terminaEm: Date.now() + p.tempoSeg * 1000 };
  toast('Pesquisando ' + p.nome + '… (' + Math.round(p.tempoSeg / 60) + ' min)');
  atualizarHUD();
  salvar();
}
function concluirPesquisa() {
  if (!E.pesquisa) return;
  E.produtoNivel = E.pesquisa.nivelAlvo;
  E.pesquisa = null;
  const p = PRODUTOS[E.produtoNivel];
  E.reputacao = Math.min(5, E.reputacao + 0.2);
  enfileirarRecompensa({ icone: p.icone, titulo: 'Novo produto: ' + p.nome + '!',
    texto: p.desc + ' Valor do produto agora x' + p.mult.toFixed(2).replace('.', ',') + '.',
    xp: 80 });
  sincronizarCena();
  posEvento();
  atualizarHUD();
  salvar();
}

/* ---------- marketing ---------- */
const CAMPANHAS = [
  { id: 'redeSocial', nome: 'Campanha em rede social', icone: 'celular', custo: 300, crescimento: 1.8,
    desc: 'Preço +30% por 5 min: todo mundo falando de saúde pélvica.' },
  { id: 'feiraSaude', nome: 'Feira de saúde', icone: 'tenda', custo: 1200, crescimento: 1.9,
    desc: 'Preço +50% por 10 min e reputação +0,2.' },
  { id: 'parceriaClinicas', nome: 'Parceria com clínicas', icone: 'coracao', custo: 2000, crescimento: 2.2, max: 5,
    desc: 'Permanente: preço +8% por nível e reputação +0,1.' }
];
function custoCampanha(c) {
  return Math.ceil(c.custo * Math.pow(c.crescimento, E.campanhas[c.id] || 0));
}
function comprarCampanha(c) {
  const custo = custoCampanha(c);
  if (E.grana < custo) return;
  if (c.max && (E.campanhas[c.id] || 0) >= c.max) return;
  E.grana -= custo;
  E.campanhas[c.id] = (E.campanhas[c.id] || 0) + 1;
  E.totalCompras++;
  if (c.id === 'redeSocial') {
    E.marketingMult = Math.max(E.marketingMult, 1.3);
    E.marketingAte = Math.max(Date.now(), E.marketingAte) + 5 * 60000;
  } else if (c.id === 'feiraSaude') {
    E.marketingMult = Math.max(E.marketingMult, 1.5);
    E.marketingAte = Math.max(Date.now(), E.marketingAte) + 10 * 60000;
    E.reputacao = Math.min(5, E.reputacao + 0.2);
  } else if (c.id === 'parceriaClinicas') {
    E.parceriaNivel++;
    E.reputacao = Math.min(5, E.reputacao + 0.1);
  }
  toast(c.nome + ' no ar!');
  som(784, 0.13); setTimeout(() => som(1046, 0.2), 100);
  ganharXP(25);
  sincronizarCena();
  posEvento();
  atualizarHUD();
  salvar();
}

/* ---------- empréstimo bancário ---------- */
function limiteEmprestimo() {
  if (!construida('galpao')) return 0;
  return Math.round(150 + 150 * qtdConstrucoes() + 200 * E.reputacao + 100 * E.nivelEmpresa);
}
function taxaJurosMin() { return 0.012 + (E.jurosExtra || 0); }
function pegarEmprestimo(fracao) {
  const disponivel = Math.max(0, limiteEmprestimo() - E.divida);
  const valor = Math.floor(disponivel * fracao);
  if (valor <= 0) return;
  E.divida += valor;
  E.grana += valor;
  toast('Empréstimo de ' + granaTxt(valor) + ' liberado. Juros de ' +
    (taxaJurosMin() * 100).toFixed(1).replace('.', ',') + '%/min, parcela automática.');
  som(659, 0.12); setTimeout(() => som(880, 0.18), 100);
  atualizarHUD();
  salvar();
}
function quitarDivida() {
  const valor = Math.min(E.grana, Math.ceil(E.divida));
  if (valor <= 0) return;
  E.grana -= valor;
  E.divida = Math.max(0, E.divida - valor);
  if (E.divida < 1) { E.divida = 0; E.jurosExtra = 0; E.parcelasAtrasadas = 0; }
  toast('Pagou ' + granaTxt(valor) + ' da dívida' + (E.divida ? '' : ' — quitada!'));
  ganharXP(20);
  atualizarHUD();
  salvar();
}
/* chamado 1x/min pelo tick */
function processarDividaMinuto() {
  if (E.divida <= 0) return;
  E.divida *= 1 + taxaJurosMin();
  const parcela = Math.min(E.divida, Math.max(5, E.divida * 0.03));
  if (E.grana >= parcela) {
    E.grana -= parcela;
    E.divida -= parcela;
    E.parcelasAtrasadas = 0;
    if (E.divida < 1) { E.divida = 0; E.jurosExtra = 0; toast('Dívida quitada!'); }
  } else {
    E.parcelasAtrasadas++;
    if (E.parcelasAtrasadas >= 3) {
      E.parcelasAtrasadas = 0;
      E.jurosExtra = Math.min(0.03, (E.jurosExtra || 0) + 0.005);
      E.reputacao = Math.max(0, E.reputacao - 0.1);
      toast('Parcela atrasada: juros subiram e a reputação caiu pra ' + estrelasTxt() + '.');
      alarme();
    }
  }
}

function renderFinais() {
  /* P&D */
  const boxPD = $('lista-pd');
  if (boxPD) {
    boxPD.innerHTML = '';
    PRODUTOS.forEach((p, i) => {
      const atual = i === E.produtoNivel;
      const feita = i < E.produtoNivel;
      const proxima = i === E.produtoNivel + 1;
      const pesquisando = E.pesquisa && E.pesquisa.nivelAlvo === i;
      const item = document.createElement('div');
      item.className = 'item' + (atual || feita ? ' feita' : proxima ? ' destaque' : ' bloqueado');
      let extra = '';
      if (pesquisando) {
        const resta = Math.max(0, Math.ceil((E.pesquisa.terminaEm - Date.now()) / 1000));
        extra = ' · pesquisando, faltam ' + Math.floor(resta / 60) + ':' +
          String(resta % 60).padStart(2, '0');
      }
      item.innerHTML = '<div class="icone">' + iconeSVG(p.icone) + '</div><div class="info">' +
        '<div class="nome">' + p.nome + (atual ? ' <span class="nivel">produto atual</span>' : '') + '</div>' +
        '<div class="desc">' + p.desc + ' Valor x' + p.mult.toFixed(2).replace('.', ',') + extra + '</div>' +
        (proxima && !pesquisando
          ? '<div class="desc">Requer: ' + CONSTRUCAO_POR_ID[p.requer].nome +
            ' · refugo ≤ ' + Math.round(p.refugoMax * 100) + '% (atual ' +
            (refugo() * 100).toFixed(1).replace('.', ',') + '%) · ' +
            Math.round(p.tempoSeg / 60) + ' min de pesquisa</div>'
          : '') + '</div>';
      if (proxima && !pesquisando) {
        const btn = document.createElement('button');
        btn.className = 'comprar';
        btn.textContent = 'Pesquisar\n' + granaTxt(p.custo);
        btn.disabled = E.grana < p.custo || !construida(p.requer) || refugo() > p.refugoMax;
        btn.addEventListener('click', () => pesquisar(i));
        item.appendChild(btn);
      }
      boxPD.appendChild(item);
    });
  }
  /* marketing */
  const boxMkt = $('lista-marketing');
  if (boxMkt) {
    boxMkt.innerHTML = '';
    if (Date.now() < E.marketingAte) {
      const restaMin = Math.ceil((E.marketingAte - Date.now()) / 60000);
      boxMkt.innerHTML = '<p class="mini">Campanha ativa: preço x' +
        E.marketingMult.toFixed(1).replace('.', ',') + ' por mais ' + restaMin + ' min.</p>';
    }
    CAMPANHAS.forEach(c => {
      const n = E.campanhas[c.id] || 0;
      const item = document.createElement('div');
      item.className = 'item';
      item.innerHTML = '<div class="icone">' + iconeSVG(c.icone) + '</div><div class="info">' +
        '<div class="nome">' + c.nome + (n ? ' <span class="nivel">' + n + 'x</span>' : '') + '</div>' +
        '<div class="desc">' + c.desc + '</div></div>';
      const btn = document.createElement('button');
      btn.className = 'comprar';
      if (c.max && n >= c.max) { btn.textContent = 'MÁXIMO'; btn.disabled = true; btn.classList.add('maximo'); }
      else {
        btn.textContent = 'Comprar\n' + granaTxt(custoCampanha(c));
        btn.disabled = E.grana < custoCampanha(c);
        btn.addEventListener('click', () => comprarCampanha(c));
      }
      item.appendChild(btn);
      boxMkt.appendChild(item);
    });
  }
  /* banco */
  const boxBanco = $('lista-banco');
  if (boxBanco) {
    boxBanco.innerHTML = '';
    const limite = limiteEmprestimo();
    const item = document.createElement('div');
    item.className = 'item' + (E.divida > 0 ? ' evento-ativo' : '');
    item.innerHTML = '<div class="icone">' + iconeSVG('banco') + '</div><div class="info">' +
      '<div class="nome">Empréstimo bancário</div>' +
      '<div class="desc">' + (!limite
        ? 'Disponível depois de construir o galpão. Limite cresce com construções, reputação e nível.'
        : 'Limite ' + granaTxt(limite) + ' · dívida ' + granaTxt(E.divida) +
          ' · juros ' + (taxaJurosMin() * 100).toFixed(1).replace('.', ',') +
          '%/min · parcela automática de 3%/min. Atraso sobe juros e derruba reputação.') +
      '</div></div>';
    boxBanco.appendChild(item);
    if (limite > 0) {
      const botoes = document.createElement('div');
      botoes.className = 'banco-botoes';
      [['Pegar 50% do limite', () => pegarEmprestimo(0.5), limite - E.divida <= 0],
       ['Pegar limite todo', () => pegarEmprestimo(1), limite - E.divida <= 0],
       ['Quitar dívida', quitarDivida, E.divida <= 0 || E.grana <= 0]
      ].forEach(([rotulo, acao, desabilitado]) => {
        const btn = document.createElement('button');
        btn.className = 'comprar';
        btn.textContent = rotulo;
        btn.disabled = desabilitado;
        btn.addEventListener('click', acao);
        botoes.appendChild(btn);
      });
      boxBanco.appendChild(botoes);
    }
  }
}


/* ---------- graus de formação dos manutentores ---------- */
const GRAUS_MANUTENTOR = [
  { nome: 'Aprendiz', icone: 'pessoa', salario: 3, conserto: 'conserto básico, devagar' },
  { nome: 'Técnico', icone: 'chave', salario: 4, conserto: 'conserto 40% mais rápido' },
  { nome: 'Técnico Sênior', icone: 'colete', salario: 6, conserto: 'conserto 2x mais rápido, quebra grande ok' },
  { nome: 'Especialista em Automação', icone: 'robo', salario: 9, conserto: 'conserto 3x mais rápido, PLC e robôs' },
  { nome: 'Engenheiro de Manutenção', icone: 'construcao', salario: 13, conserto: 'conserto quase instantâneo, qualquer quebra' }
];
const PROMOCAO = [ /* [custo, xp necessario] pra subir do grau i */
  { custo: 400, xp: 5 }, { custo: 900, xp: 15 },
  { custo: 2000, xp: 35 }, { custo: 4500, xp: 70 }
];
/* Mantém E.manutentores coerente com as contratações por especialidade
   (niveis.eletricista/mecanico/programador). Nunca reordena nem remove
   ninguém: o índice é a identidade usada nas OS (responsavelIndice). */
function garantirManutentores() {
  if (!Array.isArray(E.manutentores)) E.manutentores = [];
  E.manutentores.forEach((m, i) => {
    if (!ESPECIALIDADES[m.especialidade]) {
      m.especialidade = ORDEM_ESPECIALIDADES[i % ORDEM_ESPECIALIDADES.length];
    }
    m.grau = Math.max(0, Math.min(4, m.grau || 0));
    m.xp = m.xp || 0;
    m.consertos = m.consertos || 0;
    if (!m.nome || typeof m.nome !== 'string') {
      const base = NOMES_EQUIPE[(i * 7 + ORDEM_ESPECIALIDADES.indexOf(m.especialidade) * 3) %
        NOMES_EQUIPE.length];
      const repetidos = E.manutentores.slice(0, i).filter(x => x.nome === base).length;
      m.nome = repetidos ? base + ' ' + (repetidos + 1) : base;
    }
    if (!m.equipamentos || typeof m.equipamentos !== 'object') m.equipamentos = {};
    if (!m.raridades || typeof m.raridades !== 'object') m.raridades = {};
    EQUIP_EQUIPE.forEach(d => {
      m.equipamentos[d.id] = Math.max(0, Math.min(d.max, Math.floor(m.equipamentos[d.id] || 0)));
      m.raridades[d.id] = Math.max(0, Math.min(3, Math.floor(m.raridades[d.id] || 0)));
    });
  });
  ORDEM_ESPECIALIDADES.forEach(tipo => {
    const melhoriaId = ESPECIALIDADES[tipo].melhoriaId;
    let qtd = E.manutentores.filter(m => m.especialidade === tipo).length;
    while (qtd < nivel(melhoriaId)) {
      E.manutentores.push({ especialidade: tipo, grau: 0, xp: 0, consertos: 0,
        equipamentos: equipamentosZerados(), raridades: equipamentosZerados() });
      qtd++;
    }
    if (nivel(melhoriaId) < qtd) E.niveis[melhoriaId] = qtd; /* autocura contagem */
  });
}
/* XP do conserto: no índice de quem consertou; sem índice (cena antiga),
   cai no comportamento v5 (quem mais precisa: menor grau, depois menor XP). */
function creditarConsertoManutentor(indice) {
  garantirManutentores();
  if (!E.manutentores.length) return;
  const alvo = (Number.isInteger(indice) && E.manutentores[indice])
    ? E.manutentores[indice]
    : E.manutentores.slice().sort((a, b) => a.grau - b.grau || a.xp - b.xp)[0];
  alvo.xp += multEquipe(alvo).xp; /* tablet/curso/EPI/líder nato */
  alvo.consertos++;
  const prox = PROMOCAO[alvo.grau];
  if (prox && alvo.xp >= prox.xp) {
    toast(nomeManutentor(E.manutentores.indexOf(alvo)) + ' (' +
      GRAUS_MANUTENTOR[alvo.grau].nome + ') já pode ser promovido a ' +
      GRAUS_MANUTENTOR[alvo.grau + 1].nome + ' (loja → Equipe)!');
  }
}
function promoverManutentor(indice) {
  const m = E.manutentores[indice];
  if (!m || m.grau >= 4) return;
  const promo = PROMOCAO[m.grau];
  if (m.xp < promo.xp || E.grana < promo.custo) return;
  E.grana -= promo.custo;
  m.grau++;
  tocarSom('promover');
  toast(nomeManutentor(indice) + ' promovido a ' + GRAUS_MANUTENTOR[m.grau].nome + '! ' +
    GRAUS_MANUTENTOR[m.grau].conserto + ' · salário ' + granaTxt(salarioManutentor(m)) + '/min.');
  som(784, 0.14); setTimeout(() => som(1175, 0.24), 110);
  ganharXP(30);
  sincronizarCena();
  posEvento();
  atualizarHUD();
  salvar();
}
/* ---------- ordens de serviço na loja (fila aberta + histórico) ---------- */
const PRIORIDADE_TXT = {
  critica: '<span class="ponto ponto-critica"></span> crítica',
  alta: '<span class="ponto ponto-alta"></span> alta',
  normal: '<span class="ponto ponto-normal"></span> normal',
  baixa: '<span class="ponto ponto-baixa"></span> baixa'
};
const RESOLUCAO_TXT = { manutentor: 'especialista', jogador: 'você', puzzle: 'puzzle' };
function renderOS() {
  const box = $('lista-os');
  if (!box) return;
  garantirManutentores();
  box.innerHTML = '';
  const abertas = E.ordensServico.slice().sort((a, b) =>
    (PRIORIDADE_PESO[b.prioridade] || 0) - (PRIORIDADE_PESO[a.prioridade] || 0) ||
    a.numero - b.numero);
  if (!abertas.length && !E.osHistorico.length) {
    box.innerHTML = '<p class="mini">Nenhuma ordem de serviço ainda. Quando uma máquina ' +
      'quebrar, abre uma OS classificada (elétrica, mecânica ou software) e o ' +
      'especialista da área vai consertar. Sem especialista contratado, a OS fica ' +
      'aguardando e o conserto é com você.</p>';
    return;
  }
  if (!abertas.length) {
    box.innerHTML = '<p class="mini">Nenhuma OS aberta — planta rodando!</p>';
  }
  abertas.forEach(os => {
    const esp = especialidadeInfo(os.tipo);
    const semEsp = osSemEspecialista(os);
    const responsavel = os.responsavelIndice != null
      ? nomeManutentor(os.responsavelIndice) + ' · ' +
        GRAUS_MANUTENTOR[E.manutentores[os.responsavelIndice].grau].nome + ' — ' +
        (os.status === 'em atendimento' ? 'em atendimento' : 'a caminho')
      : semEsp
        ? 'Aguardando — sem ' + esp.nome.toLowerCase() + ' contratado! Contrate no menu Upgrades ou conserte você'
        : 'Aguardando na fila — ' + esp.plural.toLowerCase() + ' ocupados';
    const item = document.createElement('div');
    item.className = 'item os-item ' + esp.classe + (semEsp ? ' os-sem-especialista' : '');
    item.innerHTML = '<div class="icone ' + esp.classe + '">' + iconeSVG(esp.icone) + '</div>' +
      '<div class="info"><div class="nome">OS #' + os.numero + ' · ' + os.maquinaNome +
      ' <span class="os-prioridade prio-' + os.prioridade + '">' + PRIORIDADE_TXT[os.prioridade] + '</span></div>' +
      '<div class="desc">' + esp.titulo + ': ' + os.falha + ' · aberta há ' +
      tempoAbertaTxt(os.abertaEm) + '</div>' +
      '<div class="desc">' + responsavel + '</div></div>';
    box.appendChild(item);
  });
  if (E.osHistorico.length) {
    const titulo = document.createElement('p');
    titulo.className = 'mini';
    titulo.textContent = 'Histórico recente (' + E.osHistorico.length + ' de até 30):';
    box.appendChild(titulo);
    E.osHistorico.slice(0, 8).forEach(os => {
      const esp = especialidadeInfo(os.tipo);
      const duracaoSeg = os.fechadaEm && os.abertaEm
        ? Math.max(0, Math.round((os.fechadaEm - os.abertaEm) / 1000)) : null;
      const duracao = duracaoSeg === null ? ''
        : ' · levou ' + (duracaoSeg < 60 ? duracaoSeg + 's'
          : Math.floor(duracaoSeg / 60) + 'min' + (duracaoSeg % 60 ? ' ' + (duracaoSeg % 60) + 's' : ''));
      const item = document.createElement('div');
      item.className = 'item os-historico ' + esp.classe;
      item.innerHTML = '<div class="icone ' + esp.classe + '">' + iconeSVG(esp.icone) + '</div>' +
        '<div class="info"><div class="nome">OS #' + os.numero + ' · ' + os.maquinaNome + '</div>' +
        '<div class="desc">' + os.falha + ' · ' + PRIORIDADE_TXT[os.prioridade] +
        ' · resolvida por ' + (RESOLUCAO_TXT[os.resolucao] || os.resolucao || '—') +
        duracao + '</div></div>';
      box.appendChild(item);
    });
  }
}

/* ---------- equipe agrupada por especialidade (cards expansíveis) ---------- */
const equipeExpandidos = new Set(); /* índices com detalhe aberto (sessão) */
function renderEquipe() {
  const box = $('lista-equipe');
  if (!box) return;
  garantirManutentores();
  box.innerHTML = '';
  const intro = document.createElement('p');
  intro.className = 'mini';
  intro.textContent = E.manutentores.length
    ? 'Cada especialista só atende OS da área dele. Toque em "Evoluções" pra equipar ' +
      'cada pessoa (ferramentas, tablet, curso, EPI, patinete, maleta) e refinar raridades. ' +
      'Promoção de grau continua aqui. Contratar é no menu Upgrades (após a injetora).'
    : 'Ninguém contratado ainda. Contrate no menu Upgrades (após a injetora): eletricista, ' +
      'mecânico e programador de automação — cada um só atende OS da área dele.';
  box.appendChild(intro);
  ORDEM_ESPECIALIDADES.forEach(tipo => {
    const esp = especialidadeInfo(tipo);
    const indices = especialistas(tipo);
    const cabecalho = document.createElement('div');
    cabecalho.className = 'equipe-grupo ' + esp.classe;
    cabecalho.innerHTML = iconeSVG(esp.icone) + ' ' + esp.plural + ' (' + indices.length + '/6) — ' + esp.resumo;
    box.appendChild(cabecalho);
    if (!indices.length) {
      const vazio = document.createElement('p');
      vazio.className = 'mini equipe-vazia';
      vazio.textContent = 'Nenhum ' + esp.nome.toLowerCase() + ' contratado: OS da área ' +
        'ficam aguardando (conserto manual/puzzle é com você).';
      box.appendChild(vazio);
      return;
    }
    indices.forEach(i => {
      const m = E.manutentores[i];
      const grau = GRAUS_MANUTENTOR[m.grau];
      const promo = PROMOCAO[m.grau];
      const osAtual = E.ordensServico.find(os => os.responsavelIndice === i);
      const mult = multEquipe(m);
      const expandido = equipeExpandidos.has(i);
      const item = document.createElement('div');
      item.className = 'item funcionario ' + esp.classe;
      item.innerHTML = '<div class="icone ' + esp.classe + '">' + iconeSVG(esp.icone) + '</div>' +
        '<div class="info"><div class="nome">' + nomeManutentor(i) + ' · ' + esp.nome +
        ' · ' + iconeSVG(grau.icone) + ' ' + grau.nome + '</div>' +
        '<div class="desc">' + grau.conserto + ' · salário ' + granaTxt(salarioManutentor(m)) + '/min · ' +
        m.consertos + ' consertos · XP ' + Math.floor(m.xp) + (promo ? '/' + promo.xp : ' (grau máximo)') + '</div>' +
        '<div class="desc">Equipamentos: conserto x' + mult.velocidade.toFixed(2).replace('.', ',') +
        ' · XP x' + mult.xp.toFixed(2).replace('.', ',') +
        ' · qualidade +' + (mult.qualidade * 100).toFixed(1).replace('.', ',') + '%</div>' +
        '<div class="desc">' + (osAtual
          ? (osAtual.status === 'em atendimento' ? 'Atendendo' : 'A caminho da') +
            ' OS #' + osAtual.numero + ' · ' + osAtual.maquinaNome + ' — ' + osAtual.falha
          : 'Livre, aguardando OS da área') + '</div>' +
        (promo ? '<div class="progresso"><div style="width:' +
          Math.min(100, m.xp / promo.xp * 100) + '%"></div></div>' : '') + '</div>';
      const botoes = document.createElement('div');
      botoes.className = 'contrato-botoes';
      const btnEvol = document.createElement('button');
      btnEvol.className = 'comprar recusar';
      btnEvol.textContent = expandido ? 'Fechar evoluções' : 'Evoluções';
      btnEvol.setAttribute('data-equipe-detalhe', String(i));
      btnEvol.setAttribute('aria-expanded', expandido ? 'true' : 'false');
      btnEvol.addEventListener('click', () => {
        if (equipeExpandidos.has(i)) equipeExpandidos.delete(i);
        else equipeExpandidos.add(i);
        tocarSom('clique');
        atualizarLoja();
      });
      botoes.appendChild(btnEvol);
      if (promo) {
        const btn = document.createElement('button');
        btn.className = 'comprar';
        btn.textContent = 'Promover a ' + GRAUS_MANUTENTOR[m.grau + 1].nome + '\n' + granaTxt(promo.custo);
        btn.disabled = m.xp < promo.xp || E.grana < promo.custo;
        if (!btn.disabled) btn.classList.add('pode-comprar');
        btn.addEventListener('click', () => promoverManutentor(i));
        botoes.appendChild(btn);
      }
      item.appendChild(botoes);
      box.appendChild(item);
      if (expandido) {
        const detalhe = document.createElement('div');
        detalhe.className = 'equipe-detalhe ' + esp.classe;
        detalhe.setAttribute('data-equipe-evolucoes', String(i));
        EQUIP_EQUIPE.forEach(def => {
          const n = nivelEquipEquipe(m, def.id);
          const rar = raridadeEquipe(m, def.id);
          const linha = document.createElement('div');
          linha.className = 'item equip-linha ' + RARIDADES[rar].classe + '-borda';
          linha.innerHTML = '<div class="icone">' + iconeSVG(def.icone) + '</div>' +
            '<div class="info"><div class="nome">' + def.nome +
            (n > 0 ? ' <span class="nivel">Nv ' + n + '</span>' + badgeRaridade(rar) : '') + '</div>' +
            '<div class="desc">' + def.efeito(n) +
            (n < def.max ? ' → próximo: ' + def.efeito(n + 1) : ' (máximo)') + '</div></div>';
          const btns = document.createElement('div');
          btns.className = 'contrato-botoes';
          const btn = document.createElement('button');
          btn.className = 'comprar';
          btn.setAttribute('data-evoluir-equipe', i + ':' + def.id);
          if (n >= def.max) { btn.textContent = 'MÁXIMO'; btn.disabled = true; btn.classList.add('maximo'); }
          else {
            const custo = custoEquipEquipe(def, m);
            btn.textContent = 'Evoluir\n' + granaTxt(custo);
            btn.disabled = E.grana < custo;
            if (E.grana >= custo) btn.classList.add('pode-comprar');
            btn.addEventListener('click', () => comprarEquipEquipe(i, def.id));
          }
          btns.appendChild(btn);
          if (n > 0 && rar < 3) {
            const refinar = document.createElement('button');
            refinar.className = 'comprar recusar';
            refinar.setAttribute('data-refinar-equipe', i + ':' + def.id);
            refinar.textContent = 'Refinar p/ ' + RARIDADES[rar + 1].nome + '\n' +
              granaTxt(custoRefinar(n, rar));
            refinar.disabled = E.grana < custoRefinar(n, rar);
            refinar.addEventListener('click', () => refinarRaridadeEquipe(i, def.id));
            btns.appendChild(refinar);
          }
          linha.appendChild(btns);
          detalhe.appendChild(linha);
        });
        box.appendChild(detalhe);
      }
    });
  });
}

/* ---------- controles: joystick + teclado + zoom ---------- */
const teclas = {};
let joyVetor = { x: 0, z: 0 };
function aplicarMovimento() {
  let x = joyVetor.x, z = joyVetor.z;
  if (teclas['a'] || teclas['arrowleft']) x -= 1;
  if (teclas['d'] || teclas['arrowright']) x += 1;
  if (teclas['w'] || teclas['arrowup']) z -= 1;
  if (teclas['s'] || teclas['arrowdown']) z += 1;
  if (window.FernandaCore) {
    const v = FernandaCore.normalizarVetor(x, z); x = v.x; z = v.z;
  } else {
    const mag = Math.sqrt(x * x + z * z);
    if (mag > 1) { x /= mag; z /= mag; }
  }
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
$('btn-zoom-mais').addEventListener('click', () => {
  if (window.Cena3D && Cena3D.ajustarZoom) Cena3D.ajustarZoom(-1);
});
$('btn-zoom-menos').addEventListener('click', () => {
  if (window.Cena3D && Cena3D.ajustarZoom) Cena3D.ajustarZoom(1);
});

let soltarJoystick = () => { /* substituído pela inicialização do joystick */ };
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
  soltarJoystick = soltar; /* resize/orientação reseta a posição */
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

/* ---------- virar a tela / redimensionar ----------
   O layout é todo CSS (retrato: menu no rodapé; paisagem: menu lateral,
   HUD compacto, painel encostado à direita). Aqui só garante estado limpo:
   joystick e teclas resetam (senão o personagem sai andando sozinho) e o
   painel aberto continua aberto, reajustado pelo CSS, com HUD recalculado. */
let resizeTimer = null;
function aoRedimensionar() {
  soltarJoystick();
  Object.keys(teclas).forEach(k => { teclas[k] = false; });
  aplicarMovimento();
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    atualizarHUD();
    if (painelAtual && !$('loja').hidden) atualizarLoja();
  }, 120);
}
window.addEventListener('resize', aoRedimensionar);
window.addEventListener('orientationchange', aoRedimensionar);
if (window.visualViewport) window.visualViewport.addEventListener('resize', aoRedimensionar);

/* ---------- tick: passiva, custos, eventos, tempo ---------- */
let segundosTick = 0;
setInterval(() => {
  segundosTick++;
  E.tempoJogado++;
  const passiva = rendaPassivaPorSegundo() * eventoMultPassiva();
  if (passiva > 0) {
    E.grana += passiva;
    E.totalGanho += passiva; E.totalGanhoCiclo += passiva;
  }
  const custos = custosPorMinuto() / 60;
  if (custos > 0) E.grana = Math.max(0, E.grana - custos); /* nunca fica negativo */
  else if (custos < 0) E.grana += -custos; /* crédito solar */
  if (segundosTick % 60 === 0 && Math.abs(custosPorMinuto()) >= 1) {
    flutuante((custosPorMinuto() > 0 ? '−' : '+') +
      granaTxt(Math.abs(custosPorMinuto())) + ' energia+salários', true);
  }
  if (E.contratoAtivo && Date.now() > E.contratoAtivo.prazoAte) falharContrato();
  if (E.pesquisa && Date.now() >= E.pesquisa.terminaEm) concluirPesquisa();
  if (segundosTick % 60 === 0) processarDividaMinuto();
  /* pedido urgente */
  if (E.evento && Date.now() > E.evento.terminaEm) encerrarPedidoUrgente(false);
  else if (!E.evento && construida('galpao') && E.proximoEvento && Date.now() >= E.proximoEvento) {
    iniciarPedidoUrgente();
  }
  /* evento aleatório: só depois da planta andar, máx. 1 ativo */
  if (E.eventoAleatorio && Date.now() > E.eventoAleatorio.terminaEm) {
    encerrarEventoAleatorio(E.eventoAleatorio.tipo === 'incendio' && nivel('sprinklers') > 0);
  } else if (!E.eventoAleatorio && qtdConstrucoes() >= 3 && E.tempoJogado > 300 &&
             E.proximoEventoAleatorio && Date.now() >= E.proximoEventoAleatorio) {
    iniciarEventoAleatorio();
  }
  verificarBossTick();
  atualizarHUD();
}, 1000);
setInterval(salvar, 5000);
document.addEventListener('visibilitychange', () => { if (document.hidden) salvar(); });
window.addEventListener('beforeunload', salvar);

/* ---------- início (bootstrap v12 com loading real por etapa) ---------- */
const coreBoot = window.FernandaCore || null;
function etapaBoot(nome) { if (coreBoot) coreBoot.progresso(nome); }
etapaBoot('save');
try {
carregar();
if (!isFinite(E.grana) || E.grana < 0) E.grana = 0;
if (E.eventoAleatorio && Date.now() > E.eventoAleatorio.terminaEm) E.eventoAleatorio = null;
gerarDiarias();
if (!E.proximoEvento) agendarPedidoUrgente(150, 240);
if (!E.proximoEventoAleatorio) E.proximoEventoAleatorio = Date.now() + (360 + Math.random() * 300) * 1000;
etapaBoot('interface');
montarLoja();
mostrarTutorial();
atualizarBotoesSom();
atualizarBotaoQualidade();
aplicarAcessibilidade();
atualizarHUD();

etapaBoot('cena');
let ok3d = false;
try { ok3d = !!(window.Cena3D && Cena3D.iniciar($('cena3d'), hooks)); }
catch (e) { ok3d = false; }
if (ok3d) {
  etapaBoot('sincronizar');
  aplicarQualidadeGrafica();
  try { sincronizarCena(); } catch (e) { /* cena segue sem sync inicial */ }
  if (E.evento && Cena3D.eventoVisual) Cena3D.eventoVisual('pedidoUrgente', true);
  if (E.eventoAleatorio && Cena3D.eventoVisual) Cena3D.eventoVisual(E.eventoAleatorio.tipo, true);
  aplicarMovimento();
} else {
  mostrarComTransicao($('fallback'));
  $('joystick').style.display = 'none';
}

/* produção enquanto estava fora (cap 8h, líquida de energia/salários) */
(function offline() {
  const liquida = producaoPorSegundo(true) - Math.max(0, custosPorMinuto()) / 60;
  if (liquida <= 0 || !E.ultimo) return;
  const segundosFora = Math.min((Date.now() - E.ultimo) / 1000, offlineCapSeg());
  if (segundosFora < 120) return;
  const ganho = liquida * segundosFora;
  E.grana += ganho;
  E.totalGanho += ganho; E.totalGanhoCiclo += ganho;
  const horas = Math.floor(segundosFora / 3600);
  const minutos = Math.floor((segundosFora % 3600) / 60);
  modal('A Fernanda Care trabalhou sozinha!',
    'Enquanto você estava fora (' + (horas ? horas + 'h ' : '') + minutos + 'min), ' +
    'a planta vendeu ' + granaTxt(ganho) + ' em produtos para as clínicas ' +
    '(já descontando energia e salários).');
  atualizarHUD();
  salvar();
})();

verificarStreak();
posEvento();
atualizarHUD();
mostrarProximaRecompensa();
if (coreBoot) coreBoot.concluirLoading(); else window.__fcPronto = true;
} catch (erroBoot) {
  /* nunca tela preta: loading vira aviso com recarregar; save intacto */
  if (coreBoot) coreBoot.falharLoading('Algo travou ao abrir (' +
    (erroBoot && erroBoot.message ? erroBoot.message : 'erro') +
    '). Seu progresso salvo está intacto — recarregue pra tentar de novo.');
  const fb = $('fallback');
  if (fb) mostrarComTransicao(fb);
}

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').then(reg => { reg.update(); }).catch(() => {});
  let recarregouSW = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (recarregouSW || sessionStorage.getItem('usina-sw-reload') === '12') return;
    recarregouSW = true; sessionStorage.setItem('usina-sw-reload', '12');
    location.reload();
  });
}
