/* Fernanda Care — Usina de Automação 3D v6: economia, loja, HUD e save.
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
   Save v6 (usina-automacao-v6); se só existir o save v5, ele é migrado sem
   perder progresso (manutentores antigos ganham especialidade em rodízio). */
'use strict';

const $ = id => document.getElementById(id);
const SAVE_KEY = 'usina-automacao-v6';
const SAVE_KEY_V5 = 'usina-automacao-v5'; /* só leitura, pra migrar */

/* ---------- ícones SVG próprios (sem emojis na interface) ----------
   Desenhados do zero, traço currentColor estilo rosa/roxo neon: a cor vem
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
  roleta: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="2.2"/><path d="M12 3.5v6.3M12 14.2v6.3M3.5 12h6.3M14.2 12h6.3M6 6l4.4 4.4M13.6 13.6L18 18M18 6l-4.4 4.4M10.4 13.6L6 18"/>'
};
function iconeSVG(nome, classe) {
  return '<svg class="ic' + (classe ? ' ' + classe : '') + '" width="18" height="18" viewBox="0 0 24 24" fill="none" ' +
    'stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" ' +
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
    desc: 'A planta inteira trabalhando pela saúde pélvica: renda automática pesada.' }
];
const CONSTRUCAO_POR_ID = {};
CONSTRUCOES.forEach(c => { CONSTRUCAO_POR_ID[c.id] = c; });

/* ---------- melhorias repetíveis (E.niveis; construção é E.construcoes) ---------- */
const MELHORIAS = [
  { id: 'mochila', nome: 'Mochila maior', icone: 'mochila', custo: 40, crescimento: 2.0, max: 10, requer: null,
    desc: n => `Carrega ${capacidade(n)} componentes e ${capacidade(n)} produtos (agora ${capacidade(Math.max(0, n - 1))}).` },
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
    desc: () => 'Mais alas, mais clínicas atendidas: renda automática maior.' }
];

function capacidade(nivelMochila) { return 3 + 3 * (nivelMochila || 0); }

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
    manutentores: [], /* [{especialidade:'eletrica'|'mecanica'|'software', grau:0..4, xp, consertos}] */
    ordensServico: [], /* OS abertas: [{numero, maquinaId, maquinaNome, tipo, falha, prioridade,
                           abertaEm, status:'aguardando'|'atribuida'|'em atendimento',
                           responsavelIndice (índice em manutentores ou null)}] */
    osHistorico: [], /* OS concluídas (status 'concluida', fechadaEm, resolucao), máx. 30 */
    osProximoNumero: 1,
    buffRavenaAte: 0, buffRoletaAte: 0,
    som: true, tutorial: 0, ultimo: Date.now()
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
  if (agora < E.buffRavenaAte) m *= 1.5;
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
  m += 0.08 * nivel('roboSoldaPlaca') + 0.08 * nivel('roboMontagem') + 0.06 * nivel('testesQualidade');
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
    (Date.now() < E.marketingAte ? E.marketingMult : 1) * buffMult() * precoEvento;
}
function multAutomacao() { return 1 + 0.35 * nivel('plc'); }
function refugo() {
  let r = 0.12;
  if (construida('salaLimpa')) r = 0.06;
  if (construida('testesQualidade')) r = 0.025;
  r -= 0.003 * nivel('testesQualidade') + 0.002 * nivel('preventiva');
  return Math.max(0.005, r);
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
  return (1 / gargalo) * (1 + 0.15 * nivel('esteiraVel') + 0.25 * nivel('linhaCompleta') +
    (construida('expansao') ? 0.4 : 0)) * (1 - refugo());
}
function captura() {
  let c = 0;
  if (construida('esteira')) c += 0.45 + 0.03 * nivel('esteiraVel');
  if (construida('roboEmbalagem')) c += 0.35 + 0.03 * nivel('roboEmbalagem');
  if (construida('agv')) c += 0.5 + 0.04 * nivel('agv');
  return Math.min(1, c);
}
function rendaPassivaPorSegundo() {
  if (!construida('fernandaCare')) return 0;
  return (12 + 18 * nivel('fernandaCare')) * multAutomacao() *
    (1 + 0.10 * E.prestigio) * turno().mult;
}
/* Produção teórica líquida/s (HUD e offline; quebras são aproximação). */
function producaoPorSegundo(ignorarEvento) {
  const multLinha = ignorarEvento ? 1 : eventoMultLinha();
  const multPassiva = ignorarEvento ? 1 : eventoMultPassiva();
  let total = pecasPorSegundo() * valorPeca() * multAutomacao() * captura() * turno().mult * multLinha;
  total += rendaPassivaPorSegundo() * multPassiva;
  return total;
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

/* ---------- save v6 (migra do v5 sem perder progresso) ---------- */
function salvar() {
  E.ultimo = Date.now();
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
    E.manutentores.push({ grau: 0, xp: 0, consertos: 0 });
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
function carregar() {
  try {
    let cru = localStorage.getItem(SAVE_KEY);
    let veioDoV5 = false;
    if (!cru) { /* sem save v6: tenta migrar o v5 */
      cru = localStorage.getItem(SAVE_KEY_V5);
      veioDoV5 = !!cru;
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
    E.carregando = Math.min(E.carregando || 0, capacidade(nivel('mochila')));
    E.chapas = Math.min(E.chapas || 0, capacidade(nivel('mochila')));
    if (E.evento && Date.now() > E.evento.terminaEm) E.evento = null;
    if (veioDoV5) salvar(); /* grava já na chave v6; o save v5 fica intacto */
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
    manutentores: E.manutentores.map(m => ({ especialidade: m.especialidade, grau: m.grau })),
    ordensServico: E.ordensServico.map(os => ({
      numero: os.numero, maquinaId: os.maquinaId, tipo: os.tipo,
      prioridade: os.prioridade, responsavelIndice: os.responsavelIndice
    }))
  };
}
function sincronizarCena() { if (window.Cena3D) Cena3D.sincronizar(estadoVisual()); }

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
function alarme() {
  if (!E.som) return;
  [0, 220, 440].forEach((atraso, i) =>
    setTimeout(() => som(i % 2 ? 660 : 880, 0.18, 'square'), atraso));
}
function vibrar(ms) { if (navigator.vibrate) navigator.vibrate(ms); }

/* ---------- HUD ---------- */
function atualizarHUD() {
  $('hud-grana').innerHTML = iconeSVG('moeda') + ' ' + granaTxt(E.grana);
  const cap = capacidade(nivel('mochila'));
  const hudCarregando = $('hud-carregando');
  hudCarregando.innerHTML = iconeSVG('componente') + ' ' + E.chapas + '/' + cap +
    ' · ' + iconeSVG('engrenagem') + ' ' + E.carregando + '/' + cap;
  hudCarregando.classList.toggle('cheio', E.carregando >= cap);
  const quebradas = Object.keys(maquinasQuebradas).length;
  $('hud-producao').innerHTML = iconeSVG('fabrica') + ' ' + (quebradas
    ? 'Parada (' + quebradas + ' quebra' + (quebradas > 1 ? 's' : '') + ')'
    : granaTxt(producaoLiquidaPorSegundo() * 60) + '/min');
  const prox = proximaConstrucao();
  $('hud-fase').innerHTML = iconeSVG('construcao') + ' ' + (prox
    ? 'Próxima obra: ' + prox.nome + ' · ' + granaTxt(Math.min(E.grana, prox.custo)) + '/' + formatar(prox.custo)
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
    hudContrato.hidden = false;
    hudContrato.innerHTML = iconeSVG('contrato') + ' ' + E.contratoAtivo.clienteNome + ': ' +
      E.contratoAtivo.entregues + '/' + E.contratoAtivo.volume + ' · ' + restaMin + 'min';
  } else hudContrato.hidden = true;
  const hudDivida = $('hud-divida');
  hudDivida.hidden = E.divida <= 0;
  if (E.divida > 0) hudDivida.innerHTML = iconeSVG('banco') + ' Dívida ' + granaTxt(E.divida);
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
  if (btnConstruir) btnConstruir.classList.toggle('tem-compra', !!(prox && E.grana >= prox.custo));
  if (btnUpgrades) btnUpgrades.classList.toggle('tem-compra',
    MELHORIAS.some(m => melhoriaLiberada(m) && nivel(m.id) < m.max && E.grana >= custoDe(m)));
  if (!$('loja').hidden) atualizarLoja();
}
function atualizarBuffHUD() {
  const agora = Date.now(), partes = [];
  if (agora < E.buffRavenaAte) partes.push(iconeSVG('pata') + ' Ravena +50% (' + Math.ceil((E.buffRavenaAte - agora) / 1000) + 's)');
  if (agora < E.buffRoletaAte) partes.push(iconeSVG('roleta') + ' Sorte x2 (' + Math.ceil((E.buffRoletaAte - agora) / 1000) + 's)');
  $('hud-buff').hidden = !partes.length;
  $('hud-buff').innerHTML = partes.join(' · ');
}
/* Chip de OS abertas por tipo (eletrica/mecanica/software); some sem nenhuma.
   Destaca (vermelho piscando) se alguma OS está sem especialista contratado. */
function atualizarHudOS() {
  const abertas = E.ordensServico || [];
  const badge = $('badge-os');
  if (badge) {
    badge.hidden = !abertas.length;
    badge.textContent = abertas.length;
  }
  const el = $('hud-os');
  if (!el) return;
  el.hidden = !abertas.length;
  if (!abertas.length) return;
  const conta = tipo => abertas.filter(os => os.tipo === tipo).length;
  el.innerHTML = iconeSVG('os') + ' OS ' + ORDEM_ESPECIALIDADES
    .map(tipo => iconeSVG(especialidadeInfo(tipo).icone) + conta(tipo)).join(' · ');
  const semEspecialista = abertas.some(os => osSemEspecialista(os));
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
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, 3400);
}
function modal(titulo, texto) {
  $('modal-titulo').textContent = titulo;
  $('modal-texto').textContent = texto;
  $('modal').hidden = false;
}
$('modal-ok').addEventListener('click', () => { $('modal').hidden = true; });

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
  if (!$('puzzle').hidden) return; /* espera o minigame acabar */
  recompensaAberta = true;
  const r = E.recompensasPendentes[0];
  $('recompensa-icone').innerHTML = iconeSVG(r.icone || 'presente');
  $('recompensa-titulo').textContent = r.titulo || 'Recompensa!';
  $('recompensa-texto').textContent = r.texto || '';
  const btn = $('recompensa-coletar');
  const valorEl = $('recompensa-valor');
  $('recompensa').hidden = false;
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
  $('recompensa').hidden = true;
  if (r) {
    if (r.grana) { E.grana += r.grana; E.totalGanho += r.grana; E.totalGanhoCiclo += r.grana; }
    if (r.pecas) {
      const cabe = Math.max(0, capacidade(nivel('mochila')) - E.carregando);
      const entram = Math.min(cabe, r.pecas);
      E.carregando += entram;
      const sobra = r.pecas - entram;
      if (sobra > 0) E.grana += sobra * valorPeca(); /* excesso vende na hora */
    }
    if (r.buffMin) E.buffRoletaAte = Math.max(Date.now(), E.buffRoletaAte) + r.buffMin * 60000;
    if (r.xp) ganharXP(r.xp);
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
  { nome: 'Planta Fernanda Care', desc: 'Construa a planta Fernanda Care', alvo: 1, recompensa: 12000, progresso: () => construida('fernandaCare') ? 1 : 0 }
];
function verificarMissoes() {
  let avancou = false;
  while (E.missaoAtual < MISSOES.length && MISSOES[E.missaoAtual].progresso() >= MISSOES[E.missaoAtual].alvo) {
    const m = MISSOES[E.missaoAtual++];
    E.grana += m.recompensa;
    E.totalGanho += m.recompensa; E.totalGanhoCiclo += m.recompensa;
    toast('Missão cumprida: ' + m.nome + ' · +' + granaTxt(m.recompensa));
    flutuante('+' + granaTxt(m.recompensa));
    som(659, 0.12); setTimeout(() => som(988, 0.2), 100);
    ganharXP(30);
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
  { id: 'prestigio1', tier: 'trofeu', nome: 'Nova planta', desc: 'Fazer o primeiro prestígio', ok: () => E.prestigios >= 1 }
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
        grana: b.grana, xp: 40 });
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
}

/* ---------- pedido urgente de clínica (paga dobrado + roleta) ---------- */
function agendarPedidoUrgente(minSeg, maxSeg) {
  E.proximoEvento = Date.now() + (minSeg + Math.random() * (maxSeg - minSeg)) * 1000;
}
function iniciarPedidoUrgente() {
  const porMinuto = pecasPorSegundo() * 60 * captura();
  const alvo = Math.max(10, Math.min(120, Math.round(porMinuto * 1.5) + capacidade(nivel('mochila')) * 2));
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
      : sorte < 0.75 ? { buffMin: 3 } : { pecas: capacidade(nivel('mochila')) };
    enfileirarRecompensa(Object.assign({ icone: 'roleta', roleta: true,
      titulo: 'Pedido urgente entregue!',
      texto: 'A clínica agradeceu — e mandou um prêmio surpresa. Gira a roleta!' }, premio));
    ganharXP(40);
  } else {
    toast('⏰ O pedido urgente expirou. A clínica vai esperar a próxima.');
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
  $('tutorial').hidden = !texto;
  if (texto) $('tutorial-texto').textContent = texto;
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
    if (E.chapas >= capacidade(nivel('mochila'))) {
      const agora = Date.now();
      if (agora - avisoMochilaCheia > 2500) {
        avisoMochilaCheia = agora;
        toast(construida('alimentador')
          ? 'Cheio de componentes!'
          : 'Cheio de componentes! Leve pra ' + (construida('injetora') ? 'INJETORA' : 'BANCADA'));
        som(220, 0.15, 'square');
      }
      return -1;
    }
    E.chapas++;
    E.totalComponentes++;
    som(520 + E.chapas * 50, 0.09, 'triangle');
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
        toast('Cheio de produtos! Leve pra mesinha de VENDA');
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
    const total = qtd * valorPeca() * (E.evento ? 2 : 1);
    E.carregando = 0;
    E.grana += total;
    E.totalGanho += total; E.totalGanhoCiclo += total;
    E.totalPecas += qtd;
    flutuante('+' + granaTxt(total));
    som(880, 0.14); setTimeout(() => som(1320, 0.18), 90);
    vibrar(45);
    avancarTutorial(3);
    ganharXP(qtd);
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
  ravenaBonus() {
    E.carinhos++;
    E.buffRavenaAte = Math.max(Date.now(), E.buffRavenaAte) + 120000;
    toast('Carinho na Ravena! +50% no valor dos produtos por 2 min');
    flutuante('+50%');
    som(988, 0.12); setTimeout(() => som(1319, 0.18), 100);
    vibrar(40);
    ganharXP(10);
    posEvento();
    atualizarHUD();
    salvar();
    return { mult: 1.5, duracaoSeg: 120 };
  },
  eventoResolvido(tipo) {
    if (E.eventoAleatorio && E.eventoAleatorio.tipo === tipo) encerrarEventoAleatorio(true);
  }
};

/* ---------- loja ---------- */
function custoDe(m) { return Math.ceil(m.custo * Math.pow(m.crescimento, nivel(m.id))); }
function melhoriaLiberada(m) {
  if (m.requer && !construida(m.requer)) return false;
  if (m.requerNivel && nivel(m.requerNivel.id) < m.requerNivel.n) return false;
  return true;
}
function chipsPrestigio() {
  if (!construida('fernandaCare') && E.totalGanhoCiclo < 60000) return 0;
  return Math.max(1, Math.floor(Math.sqrt(E.totalGanhoCiclo / 8000)));
}

function montarLoja() { atualizarLoja(); }
function atualizarLoja() {
  /* --- construção: próxima em destaque + fila bloqueada + feitas --- */
  const sec = $('secao-construcao');
  sec.innerHTML = '';
  const prox = proximaConstrucao();
  if (prox) {
    const pct = Math.min(100, E.grana / prox.custo * 100);
    const card = document.createElement('div');
    card.className = 'item destaque';
    card.innerHTML =
      '<div class="icone grande">' + iconeSVG(prox.icone) + '</div>' +
      '<div class="info"><div class="nome">Próxima obra: ' + prox.nome + '</div>' +
      '<div class="desc">' + prox.desc + '</div>' +
      '<div class="desc">' + iconeSVG('raio') + ' ' + prox.energia + '/min · ' + iconeSVG('equipe') + ' +' + prox.operadores + ' operador(es)</div>' +
      '<div class="progresso"><div style="width:' + pct + '%"></div></div>' +
      '<div class="desc">' + granaTxt(Math.min(E.grana, prox.custo)) + ' / ' + granaTxt(prox.custo) + '</div></div>';
    const btn = document.createElement('button');
    btn.className = 'comprar';
    btn.textContent = 'Construir\n' + granaTxt(prox.custo);
    btn.disabled = E.grana < prox.custo;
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
      btn.addEventListener('click', () => comprarMelhoria(m));
    }
    item.appendChild(btn);
    lista.appendChild(item);
  });

  renderContratos();
  renderFinais();
  renderOS();
  renderEquipe();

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
      ? 'Resetar construções e melhorias por <b>' + chips + ' chip(s)</b> permanentes (+10% valor e produção cada). Conquistas, nível e estatísticas ficam.'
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
  if (!prox || prox.id !== obra.id || E.grana < obra.custo) return;
  E.grana -= obra.custo;
  E.construcoes[obra.id] = true;
  E.totalConstrucoes++;
  E.totalCompras++;
  som(392, 0.14); setTimeout(() => som(587, 0.14), 110); setTimeout(() => som(880, 0.24), 220);
  vibrar(80);
  toast(obra.nome + ' construído! Olha a obra no terreno');
  avancarTutorial(4);
  ganharXP(50 + Math.round(obra.custo / 20));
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
    E.manutentores.push({ especialidade, grau: 0, xp: 0, consertos: 0 });
  }
  E.totalCompras++;
  som(523, 0.12); setTimeout(() => som(784, 0.12), 90); setTimeout(() => som(1046, 0.2), 180);
  vibrar(60);
  /* contratado novo já pega OS aguardando da área dele */
  const assumidas = especialidade ? reatribuirFilaOS() : [];
  toast(m.nome + (especialidade ? ' contratado' : ' nível ' + E.niveis[m.id]) + '!' +
    (assumidas.length ? ' Já assumiu a OS #' + assumidas[0].numero : ''));
  if (assumidas.length) atualizarAlertaQuebra();
  ganharXP(15);
  sincronizarCena();
  posEvento();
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
    recompensasPendentes: E.recompensasPendentes, tutorial: TUTORIAL.length - 1
  };
  E = Object.assign(estadoNovo(), manter);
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
/* ---------- menus / painéis por seção ----------
   Barra discreta (rodapé no retrato, lateral na paisagem) abre o painel já
   na seção certa; com o painel aberto, tocar outro menu troca de seção e
   tocar no mesmo fecha. Tela principal fica limpa: HUD essencial + controles. */
const SECOES_PAINEL = {
  construir: ['construcao', 'Construir'], equipe: ['os', 'Equipe e ordens de serviço'],
  contratos: ['contrato', 'Contratos'], upgrades: ['upgrades', 'Upgrades e loja'],
  missoes: ['alvo', 'Missões'], config: ['engrenagem', 'Config e estatísticas']
};
let painelAtual = null;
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
  $('loja').hidden = false;
  atualizarLoja();
  atualizarHUD();
  $('loja-caixa').scrollTop = 0;
}
function fecharPainel() {
  painelAtual = null;
  $('loja').hidden = true;
  document.querySelectorAll('.menu-btn').forEach(btn => btn.classList.remove('ativo'));
}
document.querySelectorAll('.menu-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    if (painelAtual === btn.dataset.secao && !$('loja').hidden) fecharPainel();
    else abrirPainel(btn.dataset.secao);
  });
});
$('loja-fechar').addEventListener('click', fecharPainel);
$('loja').addEventListener('click', e => { if (e.target === $('loja')) fecharPainel(); });
$('btn-som').addEventListener('click', () => {
  E.som = !E.som;
  $('btn-som').innerHTML = iconeSVG(E.som ? 'som' : 'mudo') + ' Som: ' + (E.som ? 'ligado' : 'desligado');
  salvar();
});
$('btn-reset').addEventListener('click', () => {
  if (!confirm('Recomeçar do zero? Você perde grana, construções, melhorias e prestígio — volta ao terreno vazio.')) return;
  const somLigado = E.som;
  E = estadoNovo();
  E.som = somLigado;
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
  const tempo = 60;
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
  $('puzzle').hidden = false;
  atualizarErrosPuzzle();
  puzzleAtual.timer = setInterval(() => {
    const resta = Math.ceil((puzzleAtual.terminaEm - Date.now()) / 1000);
    $('puzzle-timer').textContent = Math.max(0, resta) + 's';
    $('puzzle-timer').classList.toggle('urgente', resta <= 10);
    if (resta <= 0) fecharPuzzle(false, '⏰ Tempo esgotado! O conserto segue do jeito normal.');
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
  som(196, 0.2, 'square');
  vibrar(80);
  if (puzzleAtual.erros >= 3) fecharPuzzle(false, 'Três erros! O conserto segue do jeito normal.');
}
function fecharPuzzle(resolvido, mensagem) {
  if (!puzzleAtual) return;
  const resta = Math.max(0, Math.ceil((puzzleAtual.terminaEm - Date.now()) / 1000));
  clearInterval(puzzleAtual.timer);
  const nome = puzzleAtual.nome;
  puzzleAtual = null;
  $('puzzle').hidden = true;
  $('puzzle-area').innerHTML = '';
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
    const premio = Math.round(100 + 50 * qtdConstrucoes() + resta * 5);
    E.grana += premio; E.totalGanho += premio; E.totalGanhoCiclo += premio;
    toast(nomeMaquina(nome) + ' consertada na hora! +' + granaTxt(premio) + ' de bônus');
    flutuante('+' + granaTxt(premio));
    som(784, 0.14); setTimeout(() => som(1175, 0.24), 110);
    vibrar(70);
    ganharXP(40);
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
  const cores = embaralhar(['#ff5c8a', '#00e5ff', '#ffd54a', '#69f0ae', '#b388ff', '#ff9f43'])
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
  const cores = ['#ff5c8a', '#00e5ff', '#ffd54a', '#69f0ae'];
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
    requerTxt: 'Planta Fernanda Care + reputação 4/5' }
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
  const bonus = Math.round(volume * valorPeca() * cliente.bonusMult);
  return { clienteId: cliente.id, clienteNome: cliente.nome, volume,
    prazoMin: cliente.prazoMin, refugoMax: cliente.refugoMax,
    bonus, multa: Math.round(bonus * 0.5) };
}
function capacidadeNoPrazo(prazoMin) {
  const automatica = pecasPorSegundo() * captura() * 60;
  const manual = 6; /* você carregando na mão, peças/min aprox. */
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
    requer: 'linhaCompleta', desc: 'Linha premium: design, app e calibração de excelência.' }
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
  });
  ORDEM_ESPECIALIDADES.forEach(tipo => {
    const melhoriaId = ESPECIALIDADES[tipo].melhoriaId;
    let qtd = E.manutentores.filter(m => m.especialidade === tipo).length;
    while (qtd < nivel(melhoriaId)) {
      E.manutentores.push({ especialidade: tipo, grau: 0, xp: 0, consertos: 0 });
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
  alvo.xp++;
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
        : '⏳ aguardando na fila — ' + esp.plural.toLowerCase() + ' ocupados';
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

/* ---------- equipe agrupada por especialidade ---------- */
function renderEquipe() {
  const box = $('lista-equipe');
  if (!box) return;
  garantirManutentores();
  box.innerHTML = '';
  const intro = document.createElement('p');
  intro.className = 'mini';
  intro.textContent = E.manutentores.length
    ? 'Cada especialista só atende OS da área dele. Promoção (grau) continua aqui: ' +
      'conserto mais rápido, salário maior. Contratar é no menu Upgrades (após a injetora).'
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
      const item = document.createElement('div');
      item.className = 'item ' + esp.classe;
      item.innerHTML = '<div class="icone ' + esp.classe + '">' + iconeSVG(esp.icone) + '</div>' +
        '<div class="info"><div class="nome">' + nomeManutentor(i) + ' · ' + iconeSVG(grau.icone) + ' ' + grau.nome + '</div>' +
        '<div class="desc">' + grau.conserto + ' · salário ' + granaTxt(salarioManutentor(m)) + '/min · ' +
        m.consertos + ' consertos · XP ' + m.xp + (promo ? '/' + promo.xp : ' (grau máximo)') + '</div>' +
        '<div class="desc">' + (osAtual
          ? (osAtual.status === 'em atendimento' ? 'Atendendo' : 'A caminho da') +
            ' OS #' + osAtual.numero + ' · ' + osAtual.maquinaNome
          : 'Livre, aguardando OS da área') + '</div>' +
        (promo ? '<div class="progresso"><div style="width:' +
          Math.min(100, m.xp / promo.xp * 100) + '%"></div></div>' : '') + '</div>';
      if (promo) {
        const btn = document.createElement('button');
        btn.className = 'comprar';
        btn.textContent = 'Promover a ' + GRAUS_MANUTENTOR[m.grau + 1].nome + '\n' + granaTxt(promo.custo);
        btn.disabled = m.xp < promo.xp || E.grana < promo.custo;
        btn.addEventListener('click', () => promoverManutentor(i));
        item.appendChild(btn);
      }
      box.appendChild(item);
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
  atualizarHUD();
}, 1000);
setInterval(salvar, 5000);
document.addEventListener('visibilitychange', () => { if (document.hidden) salvar(); });
window.addEventListener('beforeunload', salvar);

/* ---------- início ---------- */
carregar();
if (!isFinite(E.grana) || E.grana < 0) E.grana = 0;
if (E.eventoAleatorio && Date.now() > E.eventoAleatorio.terminaEm) E.eventoAleatorio = null;
gerarDiarias();
if (!E.proximoEvento) agendarPedidoUrgente(150, 240);
if (!E.proximoEventoAleatorio) E.proximoEventoAleatorio = Date.now() + (360 + Math.random() * 300) * 1000;
montarLoja();
mostrarTutorial();
$('btn-som').innerHTML = iconeSVG(E.som ? 'som' : 'mudo') + ' Som: ' + (E.som ? 'ligado' : 'desligado');
atualizarHUD();

let ok3d = false;
try { ok3d = !!(window.Cena3D && Cena3D.iniciar($('cena3d'), hooks)); }
catch (e) { ok3d = false; }
if (ok3d) {
  try { sincronizarCena(); } catch (e) { /* cena segue sem sync inicial */ }
  if (E.evento && Cena3D.eventoVisual) Cena3D.eventoVisual('pedidoUrgente', true);
  if (E.eventoAleatorio && Cena3D.eventoVisual) Cena3D.eventoVisual(E.eventoAleatorio.tipo, true);
  aplicarMovimento();
} else {
  $('fallback').hidden = false;
  $('joystick').style.display = 'none';
}

/* produção enquanto estava fora (cap 8h, líquida de energia/salários) */
(function offline() {
  const liquida = producaoPorSegundo(true) - Math.max(0, custosPorMinuto()) / 60;
  if (liquida <= 0 || !E.ultimo) return;
  const segundosFora = Math.min((Date.now() - E.ultimo) / 1000, 8 * 3600);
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

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').then(reg => { reg.update(); }).catch(() => {});
  let recarregouSW = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (recarregouSW || sessionStorage.getItem('usina-sw-reload') === '7') return;
    recarregouSW = true; sessionStorage.setItem('usina-sw-reload', '7');
    location.reload();
  });
}
