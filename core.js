/* Fernanda Care — core v12 (FASE 1: fundação).
   Módulo carregado ANTES de cena3d.js e app.js (ordem no index.html).
   Responsabilidades, sem tocar na economia nem na cena:
   - save versionado: chaves, leitura com migração (v12 <- v11 <- v10 <-
     v9 <- v8 <- v6 <- v5), backup rotativo do save anterior e restauração;
   - tela de loading real (progresso por etapa do bootstrap);
   - tratamento de erro visível (nunca tela preta): banner com
     Recarregar / Continuar, e falha de bootstrap na própria tela;
   - monitor de performance: FPS médio -> nível de qualidade adaptativo
     (a cena aplica pixelRatio/sombras/partículas);
   - interação contextual (prompt "perto de X: acontece Y");
   - utilidades puras de input (vetor normalizado, teclado) e barramento
     de eventos simples entre módulos.
   Tudo defensivo: sem DOM (Node/testes) vira no-op; sem localStorage
   (modo privado) o jogo segue em memória. Zero emojis. */
(function () {
  'use strict';

  var VERSAO = 12;
  var SAVE_KEY = 'usina-automacao-v12';
  /* da mais nova pra mais antiga: a primeira que existir é a fonte */
  var CHAVES_SAVE = [
    'usina-automacao-v12',
    'usina-automacao-v11',
    'usina-automacao-v10',
    'usina-automacao-v9',
    'usina-automacao-v8',
    'usina-automacao-v6', /* v6 e v7 usavam esta chave */
    'usina-automacao-v5'
  ];
  var BACKUP_KEY = 'usina-automacao-v12-backup';

  function temDOM() {
    return typeof window !== 'undefined' && typeof document !== 'undefined';
  }
  function armazenamentoPadrao() {
    try {
      return typeof localStorage !== 'undefined' ? localStorage : null;
    } catch (e) { return null; }
  }
  function parseSeguro(cru) {
    if (!cru || typeof cru !== 'string') return null;
    try {
      var obj = JSON.parse(cru);
      return obj && typeof obj === 'object' && !Array.isArray(obj) ? obj : null;
    } catch (e) { return null; }
  }

  /* ---------- save: leitura com migração + backup ---------- */
  /* Devolve {cru, chaveOrigem, migrado, doBackup} ou null (jogo novo).
     Save v12 corrompido com backup válido: usa o backup (não perde tudo).
     Saves antigos nunca são apagados nem alterados. */
  function lerSave(storage) {
    var st = storage || armazenamentoPadrao();
    if (!st) return null;
    for (var i = 0; i < CHAVES_SAVE.length; i++) {
      var cru = null;
      try { cru = st.getItem(CHAVES_SAVE[i]); } catch (e) { cru = null; }
      if (!cru) continue;
      if (parseSeguro(cru)) {
        return { cru: cru, chaveOrigem: CHAVES_SAVE[i],
          migrado: CHAVES_SAVE[i] !== SAVE_KEY, doBackup: false };
      }
      /* chave atual corrompida: tenta o backup antes de desistir dela */
      if (CHAVES_SAVE[i] === SAVE_KEY) {
        var backup = null;
        try { backup = st.getItem(BACKUP_KEY); } catch (e2) { backup = null; }
        if (parseSeguro(backup)) {
          return { cru: backup, chaveOrigem: BACKUP_KEY,
            migrado: true, doBackup: true };
        }
      }
      /* chave antiga corrompida: segue procurando uma mais antiga válida */
    }
    return null;
  }

  /* Grava na chave v12. Antes de sobrescrever um save v12 válido e
     diferente, copia o anterior pro backup (1 geração). Na primeira
     gravação pós-migração, o chamador guarda a origem via guardarBackup. */
  function gravarSave(storage, estado) {
    var st = storage || armazenamentoPadrao();
    if (!st || !estado || typeof estado !== 'object') return false;
    try {
      estado.saveVersao = VERSAO;
      var novo = JSON.stringify(estado);
      var anterior = null;
      try { anterior = st.getItem(SAVE_KEY); } catch (e) { anterior = null; }
      if (anterior && anterior !== novo && parseSeguro(anterior)) {
        try { st.setItem(BACKUP_KEY, anterior); } catch (e2) { /* backup é bônus */ }
      }
      st.setItem(SAVE_KEY, novo);
      return true;
    } catch (e) { return false; }
  }
  function guardarBackup(storage, cru) {
    var st = storage || armazenamentoPadrao();
    if (!st || !parseSeguro(cru)) return false;
    try { st.setItem(BACKUP_KEY, cru); return true; } catch (e) { return false; }
  }
  function lerBackup(storage) {
    var st = storage || armazenamentoPadrao();
    if (!st) return null;
    var cru = null;
    try { cru = st.getItem(BACKUP_KEY); } catch (e) { cru = null; }
    return parseSeguro(cru) ? cru : null;
  }
  /* Restaura o backup como save atual (o atual vira o novo backup,
     então dá pra desfazer restaurando de novo). */
  function restaurarBackup(storage) {
    var st = storage || armazenamentoPadrao();
    var backup = lerBackup(st);
    if (!st || !backup) return false;
    try {
      var atual = null;
      try { atual = st.getItem(SAVE_KEY); } catch (e) { atual = null; }
      st.setItem(SAVE_KEY, backup);
      if (atual && parseSeguro(atual)) st.setItem(BACKUP_KEY, atual);
      return true;
    } catch (e) { return false; }
  }

  /* ---------- performance adaptativa ---------- */
  /* Níveis: 0 alta, 1 média, 2 baixa, 3 mínima. A cena lê estes tetos. */
  var QUALIDADES = [
    { nivel: 0, rotulo: 'Alta', pixelRatioMax: 1.75, sombras: true, mapaSombra: 2048, particulas: 1 },
    { nivel: 1, rotulo: 'Média', pixelRatioMax: 1.35, sombras: true, mapaSombra: 1024, particulas: 0.7 },
    { nivel: 2, rotulo: 'Baixa', pixelRatioMax: 1.1, sombras: true, mapaSombra: 1024, particulas: 0.45 },
    { nivel: 3, rotulo: 'Mínima', pixelRatioMax: 1, sombras: false, mapaSombra: 512, particulas: 0.25 }
  ];
  /* Decisão pura com histerese: cai rápido se engasgar, sobe só com folga
     (evita ficar oscilando de qualidade a cada segundo). */
  function decidirQualidade(fpsMedio, nivelAtual) {
    var nivel = Math.max(0, Math.min(3, nivelAtual | 0));
    if (!(fpsMedio > 0) || !isFinite(fpsMedio)) return nivel;
    if (fpsMedio < 24) return Math.min(3, nivel + 2);
    if (fpsMedio < 40) return Math.min(3, nivel + 1);
    if (fpsMedio > 57 && nivel > 0) return nivel - 1;
    return nivel;
  }
  /* Monitor: alimenta com o dt de cada frame; avalia a cada ~2,5s e
     avisa onMudar(nivel, fps) quando o nível muda. Subir de qualidade
     tem carência maior (8s) que descer. */
  function MonitorPerf(onMudar) {
    this.onMudar = typeof onMudar === 'function' ? onMudar : null;
    this.nivel = 0;
    this.fps = 60;
    this._emaMs = 16.7;
    this._acumulado = 0;
    this._ultimaMudanca = 0;
    this._inicio = null;
  }
  MonitorPerf.prototype.registrarFrame = function (dtSeg, agoraMs) {
    if (!(dtSeg > 0) || dtSeg > 0.5) return this.nivel; /* aba oculta etc. */
    var agora = typeof agoraMs === 'number' ? agoraMs
      : (typeof performance !== 'undefined' ? performance.now() : Date.now());
    if (this._inicio === null) { this._inicio = agora; this._ultimaMudanca = agora; }
    this._emaMs += (dtSeg * 1000 - this._emaMs) * 0.05;
    this.fps = 1000 / Math.max(1, this._emaMs);
    this._acumulado += dtSeg;
    if (this._acumulado < 2.5 || agora - this._inicio < 3500) return this.nivel;
    this._acumulado = 0;
    var alvo = decidirQualidade(this.fps, this.nivel);
    if (alvo === this.nivel) return this.nivel;
    var carencia = alvo < this.nivel ? 8000 : 1500;
    if (agora - this._ultimaMudanca < carencia) return this.nivel;
    this.nivel = alvo;
    this._ultimaMudanca = agora;
    if (this.onMudar) {
      try { this.onMudar(this.nivel, Math.round(this.fps)); } catch (e) { /* segue */ }
    }
    return this.nivel;
  };
  MonitorPerf.prototype.definirNivel = function (nivel) {
    this.nivel = Math.max(0, Math.min(3, nivel | 0));
    return this.nivel;
  };

  /* ---------- input puro ---------- */
  function normalizarVetor(x, z) {
    x = +x || 0; z = +z || 0;
    var mag = Math.sqrt(x * x + z * z);
    if (mag > 1) { x /= mag; z /= mag; }
    return { x: x, z: z };
  }
  function vetorTeclas(teclas) {
    teclas = teclas || {};
    var x = 0, z = 0;
    if (teclas.a || teclas.arrowleft) x -= 1;
    if (teclas.d || teclas.arrowright) x += 1;
    if (teclas.w || teclas.arrowup) z -= 1;
    if (teclas.s || teclas.arrowdown) z += 1;
    return normalizarVetor(x, z);
  }

  /* ---------- barramento de eventos entre módulos ---------- */
  var ouvintes = {};
  var barramento = {
    on: function (nome, fn) {
      if (typeof fn !== 'function') return;
      (ouvintes[nome] = ouvintes[nome] || []).push(fn);
    },
    off: function (nome, fn) {
      var lista = ouvintes[nome] || [];
      ouvintes[nome] = lista.filter(function (f) { return f !== fn; });
    },
    emit: function (nome, dados) {
      (ouvintes[nome] || []).slice().forEach(function (fn) {
        try { fn(dados); } catch (e) { /* ouvinte quebrado não derruba o resto */ }
      });
    }
  };

  /* ---------- loading real + erro visível + interação ---------- */
  var loadingPronto = false;
  function el(id) { return temDOM() ? document.getElementById(id) : null; }

  var ETAPAS = {
    inicio: [6, 'Acordando a fábrica...'],
    save: [22, 'Carregando seu progresso...'],
    interface: [45, 'Montando os painéis...'],
    cena: [72, 'Construindo a planta em 3D...'],
    sincronizar: [90, 'Ligando máquinas e equipe...'],
    pronto: [100, 'Pronto!']
  };
  function progresso(pctOuEtapa, texto) {
    if (loadingPronto) return;
    var pct = pctOuEtapa, rotulo = texto;
    if (typeof pctOuEtapa === 'string' && ETAPAS[pctOuEtapa]) {
      pct = ETAPAS[pctOuEtapa][0];
      rotulo = texto || ETAPAS[pctOuEtapa][1];
    }
    pct = Math.max(0, Math.min(100, +pct || 0));
    var barra = el('loading-barra');
    var rot = el('loading-etapa');
    if (barra) barra.style.width = pct + '%';
    if (rot && rotulo) rot.textContent = rotulo;
    var caixa = el('loading');
    if (caixa) caixa.setAttribute('aria-valuenow', String(Math.round(pct)));
  }
  function concluirLoading() {
    loadingPronto = true;
    progresso(100, 'Pronto!');
    var caixa = el('loading');
    if (!caixa) return;
    caixa.classList.add('saindo');
    setTimeout(function () { caixa.hidden = true; caixa.classList.remove('saindo'); }, 320);
    if (temDOM()) window.__fcPronto = true;
  }
  function falharLoading(mensagem) {
    var caixa = el('loading');
    if (!caixa) { mostrarErro(mensagem); return; }
    caixa.hidden = false;
    caixa.classList.add('falhou');
    var rot = el('loading-etapa');
    if (rot) rot.textContent = mensagem ||
      'Algo travou ao abrir o jogo. Seu progresso salvo está intacto.';
    var btn = el('loading-recarregar');
    if (btn) btn.hidden = false;
  }

  var ultimoErro = '', ultimoErroEm = 0;
  function mostrarErro(mensagem) {
    if (!temDOM()) return;
    var agora = Date.now();
    var texto = String(mensagem || 'Erro inesperado');
    if (texto === ultimoErro && agora - ultimoErroEm < 8000) return;
    ultimoErro = texto; ultimoErroEm = agora;
    var caixa = el('erro-global');
    if (!caixa) return;
    var rot = el('erro-global-texto');
    if (rot) rot.textContent =
      'Ops, algo falhou (' + texto.slice(0, 140) + '). ' +
      'Seu progresso salvo está intacto — recarregue ou continue jogando.';
    caixa.hidden = false;
  }
  function esconderErro() {
    var caixa = el('erro-global');
    if (caixa) caixa.hidden = true;
  }
  var errosInstalados = false;
  function instalarTratamentoErros() {
    if (!temDOM() || errosInstalados) return;
    errosInstalados = true;
    window.addEventListener('error', function (ev) {
      /* erro de script/recurso antes do boot: loading vira tela de falha */
      if (!window.__fcPronto && ev && ev.message) falharLoading(
        'Não consegui carregar tudo (' + ev.message + '). Confira a conexão e recarregue.');
      else if (ev && ev.message) mostrarErro(ev.message);
    });
    window.addEventListener('unhandledrejection', function (ev) {
      var motivo = ev && ev.reason;
      mostrarErro(motivo && motivo.message ? motivo.message : 'promessa rejeitada');
    });
    var btnRecarregar = el('erro-global-recarregar');
    if (btnRecarregar) btnRecarregar.addEventListener('click', function () {
      location.reload();
    });
    var btnContinuar = el('erro-global-continuar');
    if (btnContinuar) btnContinuar.addEventListener('click', esconderErro);
    var btnLoading = el('loading-recarregar');
    if (btnLoading) btnLoading.addEventListener('click', function () {
      location.reload();
    });
  }

  var interacaoAtual = '';
  function mostrarInteracao(texto, detalhe) {
    var chave = (texto || '') + '|' + (detalhe || '');
    if (chave === interacaoAtual) return;
    interacaoAtual = chave;
    var caixa = el('interacao');
    if (!caixa) return;
    if (!texto) { caixa.hidden = true; return; }
    var titulo = el('interacao-titulo');
    var sub = el('interacao-detalhe');
    if (titulo) titulo.textContent = texto;
    if (sub) { sub.textContent = detalhe || ''; sub.hidden = !detalhe; }
    caixa.hidden = false;
  }
  function esconderInteracao() { mostrarInteracao(''); }

  var FernandaCore = {
    VERSAO: VERSAO,
    SAVE_KEY: SAVE_KEY,
    CHAVES_SAVE: CHAVES_SAVE.slice(),
    BACKUP_KEY: BACKUP_KEY,
    lerSave: lerSave,
    gravarSave: gravarSave,
    guardarBackup: guardarBackup,
    lerBackup: lerBackup,
    restaurarBackup: restaurarBackup,
    QUALIDADES: QUALIDADES,
    decidirQualidade: decidirQualidade,
    MonitorPerf: MonitorPerf,
    normalizarVetor: normalizarVetor,
    vetorTeclas: vetorTeclas,
    barramento: barramento,
    progresso: progresso,
    concluirLoading: concluirLoading,
    falharLoading: falharLoading,
    mostrarErro: mostrarErro,
    esconderErro: esconderErro,
    instalarTratamentoErros: instalarTratamentoErros,
    mostrarInteracao: mostrarInteracao,
    esconderInteracao: esconderInteracao
  };

  if (temDOM()) {
    window.FernandaCore = FernandaCore;
    instalarTratamentoErros();
    progresso('inicio');
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = FernandaCore;
  }
})();
