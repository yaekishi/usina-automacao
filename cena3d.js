/* Fernanda Care 3D v12 — FASE 2: detalhe industrial denso sobre o
   cartoon vibrante da v11 (qualidade de
   jogo mobile tipo Brawl Stars como inspiracao, sem copia): fabrica
   miniatura tycoon industrial — comeca do NADA e cresce obra a obra.
   GUIA DE ESTILO DA CENA (v11/v12):
   - Paleta forte e harmoniosa, nada lavado/bege/cinza: ceu azul saturado
     #1e9bf0->#4fc3f7, grama verde viva #4fc93f, coral #f8654b, laranja
     #f79034, amarelo dourado #ffc21c, teal vivo #00bfa6, azul #2979ff e
     roxo rico #7c4dff como acento (software/epico/expedicao). Contorno e
     sombra em azul-marinho #123a4a; creme quente #fff3d6 so como acento
     (kimono, paredes). Pele pessego saturada, loiro dourado, cargo bege.
   - Luz cartoon: sol quente forte + hemisphere ceu azul/grama verde,
     sombras nitidas e suaves seguindo o jogador, SEM tone mapping
     (NoToneMapping + saida linear explicita no Three r149: cor autoral
     display-referred; ACES pastelava o cartoon — Fase A v13), fog azul
     claro distante. Noite vira azul-marinho rico.
   - Materiais limpos e saturados com leve brilho (sem textura de ruido,
     roughness baixa, metal quase zero: metal escurece o cartoon).
   - Formas suaves, arredondadas e exageradas: personagens chibi (cabeca
     grande, olhos enormes brilhantes, bochechas rosas), robos com rosto
     (visor, olhos, antena), maquinas coloridas reconheciveis, galpao
     miniatura com telhado colorido e letreiro, pisos coloridos por zona,
     esteiras vivas, arvores de copas redondas em camadas, nuvens fofas.
   - Identidades: Fernanda CEO (mechas loiras, oculos, kimono floral,
     top vermelho, cargo bege); Sidney (capacete amarelo, colete laranja);
     Ravena Bully cinza-azulada de peito branco e coleira rosa; equipe por
     especialidade (eletrica amarelo/azul, mecanica laranja, software
     roxo/teal). Camera mais proxima e dramatica, sem mudar o gameplay.
   Fabrica de equipamentos de fisioterapia pelvica (Three.js).
   v8: equipamentos do jogador/equipe visíveis no corpo (mochila, botas,
   luvas, capacete com lanterna, exoesqueleto, patinete, uniforme de gerente sênior;
   ferramentas/tablet/curso/EPI/patinete/maleta da equipe), raridade RPG
   (comum/raro/épico/lendário) com brilho e level-up, NPC Fernanda,
   boss de evento em destaque, alas futuras (centroPD/planta2/planta3/
   campus/exportacao + fallback genérico p/ construção desconhecida),
   sombras suaves só em objetos-chave, números flutuantes, easing/pop
   elástico e idle animations — tudo opcional/defensivo: estado antigo
   sem jogador/equipamentos/nivel sincroniza com defaults, sem lançar.
   Terreno vazio 64x44 com áreas marcadas (doca, produção, expedição,
   estacionamento, rua). Fase 0: pilha de componentes/silicone, bancada
   manual e mesinha de venda/recepção. Cada construção só aparece quando construída,
   com fundação/holograma "PRÓXIMA OBRA" no local da próxima e animação
   de obra (~1.2s). Colisão de verdade (AABB x círculo, deslize por eixo),
   ambiente vivo (dia/noite, carros, nuvens, árvores, portões que abrem),
   NPCs operadores, manutentores, empilhadeira, clientes, quebras de
   máquina com conserto manual ou por manutentor. A economia fica no app.js.
   Hooks chamados no app (se existirem):
     tentarPegarChapa()          -> total de componentes carregando, ou -1 se cheio
     entregarChapas(max)         -> quantos componentes entraram (bancada/injetora)
     tentarPegar()               -> total de peças carregando, ou -1 se cheio
     venderCarregadas()          -> {qtd,total}
     vendaAutomatica(origem,qtd) -> valor ganho ('esteira'|'roboEmbalagem'|'agv')
     maquinaQuebrou(nome) / quebraGrande(nome)
     maquinaConsertada(nome, porManutentor, manutentorIndice|null)
     osAtribuida(numeroOS, manutentorIndice)  (quando o NPC parte p/ a máquina)
     ravenaBonus() / eventoResolvido(tipo)
   Manutenção por especialidade (contrato com o app):
     estado.manutentores: [{especialidade:'eletrica'|'mecanica'|'software',
                            grau:0..4}]  (pool de até 18 NPCs, índice = posição)
     estado.ordensServico: OS abertas [{numero, maquinaId,
       tipo:'eletrica'|'mecanica'|'software', prioridade,
       responsavelIndice: índice em manutentores ou null}]
     Só vai à máquina quebrada o NPC da especialidade do tipo da OS dela
     (sem OS sincronizada ainda, ou sem especialista livre, ninguém vai —
     o jogador pode consertar manualmente). responsavelIndice, quando
     não-null, é respeitado sem substituição. Prioridade maior primeiro.
     niveis.manutentorTotal/manutentorSenior podem vir, mas a lista acima
     é a fonte da verdade (niveis.manutentor não existe mais).
   Interface:
     Cena3D.iniciar(container, hooks) -> bool
     Cena3D.definirMovimento(x, z)
     Cena3D.sincronizar({niveis, construcoes, proxima, carregando, chapas,
                         prestigio, estoquePecas, manutentores, ordensServico,
                         jogador?, construcoesFuturas?})
     jogador (opcional): {mochila,botas,luvas,capacete,exoesqueleto,
       patinete,ceo, nivel?, raridade?/equipamentos?{raridade|item{...}}}
       níveis inteiros; sem ele, mochila/botas caem p/ niveis.mochila/botas.
     manutentores[i].equipamentos (opcional): {ferramentas,tablet,curso,
       epi,patinete,maleta, raridade?} níveis inteiros.
     Construção fora de ORDEM (ex.: centroPD, planta2, planta3, campus,
       exportacao ou id desconhecido em construcoes/niveis/proxima):
       ganha ala própria ou prédio genérico com placa, luzes, colisor e
       obra animada — nunca quebra o sincronizar.
     Cena3D.construir(id, estadoVisual)   (anima a obra e sincroniza)
     Cena3D.eventoVisual(tipo, ativoBool)  pedidoUrgente|bau|demandaViral|
       concorrente|funcionarioDoente|certificacao|quedaEnergia|tempestade|
       incendio|curtoCircuito|vazamento|faltaMateriaPrima|greveFornecedor|
       auditoriaQualidade  (resolve no mundo -> hooks.eventoResolvido(tipo))
     Cena3D.puzzleResolvido(sucessoBool)   (quebra grande)
     Cena3D.ajustarZoom(delta) / Cena3D.definirZoom(fator)  (+ pinça/roda)
     Zoom: botão + aproxima e - afasta (o app chama ajustarZoom(-1) no
     + e ajustarZoom(1) no -; a cena compensa o sinal), abrir a pinça
     aproxima/fechar afasta, roda pra cima aproxima/pra baixo afasta.
     Resize/rotação: recalcula pelas dimensões reais do container
     (resize + orientationchange + visualViewport + ResizeObserver,
     com rAF/timeouts p/ o atraso do iOS); em retrato abre o FOV e
     afasta a câmera p/ manter o enquadramento jogável.
     Cena3D._colisao = {colideCirculo, resolverMovimento}  (puro, Node ok)
     Cena3D._manutencao = {escolherAtribuicoesOS, osDaMaquina,
       assinaturaManutencao, tempoReparoManutentor, ...}  (puro, Node ok)
*/
(function () {
  'use strict';

  /* ================= colisão pura (testável em Node, sem THREE) =================
     Colisor = AABB {minX, maxX, minZ, maxZ} (ativo === false ignora).
     Personagem/AGV = círculo (x, z, raio). */
  function colideCirculo(x, z, raio, colisores) {
    if (!colisores) return false;
    for (var i = 0; i < colisores.length; i++) {
      var c = colisores[i];
      if (!c || c.ativo === false) continue;
      var pertoX = Math.max(c.minX, Math.min(x, c.maxX));
      var pertoZ = Math.max(c.minZ, Math.min(z, c.maxZ));
      var dx = x - pertoX, dz = z - pertoZ;
      if (dx * dx + dz * dz < raio * raio) return true;
    }
    return false;
  }
  /* Move por eixo (x depois z): bater numa parede desliza ao longo dela.
     limite: {minX,maxX,minZ,maxZ} ou {x,z} (meias-extensões). Não muta pos. */
  function resolverMovimento(pos, dx, dz, raio, colisores, limite) {
    var minX = -Infinity, maxX = Infinity, minZ = -Infinity, maxZ = Infinity;
    if (limite) {
      if (typeof limite.minX === 'number') {
        minX = limite.minX; maxX = limite.maxX; minZ = limite.minZ; maxZ = limite.maxZ;
      } else if (typeof limite.x === 'number') {
        minX = -limite.x; maxX = limite.x; minZ = -limite.z; maxZ = limite.z;
      }
    }
    function eixo(atual, delta, outro, ehX) {
      if (!delta) return atual;
      var passo = delta;
      for (var t = 0; t < 7; t++) {
        var candidato = atual + passo;
        var bateu = ehX ? colideCirculo(candidato, outro, raio, colisores)
                        : colideCirculo(outro, candidato, raio, colisores);
        if (!bateu) return candidato;
        passo /= 2;
        if (Math.abs(passo) < 0.0005) break;
      }
      return atual;
    }
    var nx = eixo(pos.x, dx, pos.z, true);
    nx = Math.max(minX, Math.min(maxX, nx));
    var nz = eixo(pos.z, dz, nx, false);
    nz = Math.max(minZ, Math.min(maxZ, nz));
    return { x: nx, z: nz };
  }
  function aabb(cx, cz, w, d) {
    return { minX: cx - w / 2, maxX: cx + w / 2, minZ: cz - d / 2, maxZ: cz + d / 2, ativo: true };
  }

  /* ================= manutenção por especialidade (puro, Node ok) =================
      eletricista: capacete amarelo + colete azul + maleta
      mecânico:    capacete vermelho/laranja + colete laranja + chave
      programador: capacete teal + colete azul-acinzentado + tablet/notebook
     A cor é a do giroflex/anel da máquina quebrada com OS daquele tipo. */
  var MAX_MANUTENTORES = 18; /* 6 por especialidade */
  var ESPECIALIDADES = {
    eletrica: {
      nome: 'Eletricista', rotuloOS: 'ELÉTRICA', simbolo: 'raio',
      capacete: 0xffc21c, colete: 0x2979ff, camisa: 0x1565c0,
      cor: 0xffc21c, corCss: '#ffc21c', ferramenta: 'maleta'
    },
    mecanica: {
      nome: 'Mecânico', rotuloOS: 'MECÂNICA', simbolo: 'chave',
      capacete: 0xff5722, colete: 0xff8a00, camisa: 0x6d3b1f,
      cor: 0xff8a00, corCss: '#ff8a00', ferramenta: 'chave'
    },
    software: {
      nome: 'Programador', rotuloOS: 'SOFTWARE', simbolo: 'monitor',
      capacete: 0x7c4dff, colete: 0x00bfa6, camisa: 0x263a8f,
      cor: 0x9b6bff, corCss: '#9b6bff', ferramenta: 'tablet'
    }
  };
  /* aceita o valor do contrato e aliases óbvios; desconhecido -> null
     (null nunca casa com tipo de OS, então ninguém errado é despachado) */
  function normalizarEspecialidade(valor) {
    if (typeof valor !== 'string') return null;
    var v = valor.trim().toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    if (v === 'eletrica' || v === 'eletricista' || v === 'eletrico') return 'eletrica';
    if (v === 'mecanica' || v === 'mecanico') return 'mecanica';
    if (v === 'software' || v === 'programador' || v === 'programacao') return 'software';
    return null;
  }
  function grauValido(grau) {
    var g = typeof grau === 'number' && isFinite(grau) ? Math.floor(grau) : 0;
    return Math.max(0, Math.min(4, g));
  }
  function valorPrioridade(prioridade) {
    if (typeof prioridade === 'number' && isFinite(prioridade)) return prioridade;
    if (typeof prioridade === 'string') {
      var p = prioridade.trim().toLowerCase()
        .normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      if (p === 'urgente') return 4;
      if (p === 'critica') return 3;
      if (p === 'alta') return 2;
      if (p === 'media') return 1.5;
      if (p === 'normal') return 1;
      if (p === 'baixa') return 0;
      var n = Number(p);
      if (isFinite(n)) return n;
    }
    return 0;
  }
  function indiceValido(valor) {
    if (valor === null || valor === undefined || valor === '') return null;
    var n = Number(valor);
    return isFinite(n) && Math.floor(n) === n && n >= 0 ? n : null;
  }
  /* OS aberta da máquina; se houver mais de uma, a de maior prioridade.
     Sem OS (quebra recém-acontecida, app ainda não sincronizou) -> null. */
  function osDaMaquina(ordensServico, maquinaId) {
    if (!Array.isArray(ordensServico)) return null;
    var melhor = null;
    for (var i = 0; i < ordensServico.length; i++) {
      var os = ordensServico[i];
      if (!os || os.maquinaId !== maquinaId) continue;
      if (!melhor || valorPrioridade(os.prioridade) > valorPrioridade(melhor.prioridade)) melhor = os;
    }
    return melhor;
  }
  /* Roteamento puro das OS. Entrada (descritores simples, sem THREE):
       maquinas:     [{id, grande, ocupada}]  só as quebradas
       manutentores: [{especialidade, grau, livre}]  índice = posição na lista
       ordensServico: como no contrato
     Saída: [{maquinaId, numero, tipo, prioridade, manutentorIndice}]
     Regras: sem OS da máquina ninguém vai; só especialista do tipo da OS;
     responsavelIndice não-null é aquele NPC ou ninguém (sem substituto,
     mesmo se ele estiver ocupado ou for de outra especialidade); sem
     responsável, livre da especialidade de maior grau; OS de maior
     prioridade é atendida primeiro. */
  function escolherAtribuicoesOS(entrada) {
    entrada = entrada || {};
    var maquinas = Array.isArray(entrada.maquinas) ? entrada.maquinas : [];
    var equipe = Array.isArray(entrada.manutentores) ? entrada.manutentores : [];
    var ordens = Array.isArray(entrada.ordensServico) ? entrada.ordensServico : [];
    var trabalhos = [];
    maquinas.forEach(function (m, ordem) {
      if (!m || m.ocupada) return;
      var os = osDaMaquina(ordens, m.id);
      if (!os) return; /* aguardar o próximo sincronizar */
      var tipo = normalizarEspecialidade(os.tipo);
      if (!tipo) return;
      trabalhos.push({
        maquinaId: m.id, numero: os.numero, tipo: tipo, grande: !!m.grande,
        prioridade: valorPrioridade(os.prioridade),
        responsavelIndice: indiceValido(os.responsavelIndice), ordem: ordem
      });
    });
    trabalhos.sort(function (a, b) {
      return (b.prioridade - a.prioridade) || (a.ordem - b.ordem);
    });
    var usados = {};
    var atribuicoes = [];
    trabalhos.forEach(function (trabalho) {
      var escolhido = null;
      if (trabalho.responsavelIndice !== null) {
        var responsavel = equipe[trabalho.responsavelIndice];
        if (responsavel && responsavel.livre && !usados[trabalho.responsavelIndice] &&
            normalizarEspecialidade(responsavel.especialidade) === trabalho.tipo) {
          escolhido = trabalho.responsavelIndice;
        }
      } else {
        for (var i = 0; i < equipe.length; i++) {
          var candidato = equipe[i];
          if (!candidato || !candidato.livre || usados[i]) continue;
          if (normalizarEspecialidade(candidato.especialidade) !== trabalho.tipo) continue;
          if (escolhido === null ||
              grauValido(candidato.grau) > grauValido(equipe[escolhido].grau)) {
            escolhido = i;
          }
        }
      }
      if (escolhido === null) return; /* sem especialista: máquina espera */
      usados[escolhido] = true;
      atribuicoes.push({
        maquinaId: trabalho.maquinaId, numero: trabalho.numero, tipo: trabalho.tipo,
        prioridade: trabalho.prioridade, manutentorIndice: escolhido
      });
    });
    return atribuicoes;
  }
  /* assinatura p/ o sincronizar() reagir só quando equipe/OS mudam de fato
     (objetos novos com o mesmo conteúdo não reconstroem nada) */
  function assinaturaManutencao(manutentores, ordensServico) {
    var equipe = Array.isArray(manutentores) ? manutentores : [];
    var ordens = Array.isArray(ordensServico) ? ordensServico : [];
    return JSON.stringify([
      equipe.map(function (m) {
        if (!m) return null;
        var eq = normalizarEquipamentosManutentor(m.equipamentos);
        return [normalizarEspecialidade(m.especialidade), grauValido(m.grau),
          eq.ferramentas, eq.tablet, eq.curso, eq.epi, eq.patinete, eq.maleta,
          Math.max(raridadeMaxima(m.equipamentos, m.raridade),
            raridadeMaxima(m.raridades, m.raridadeMaxima)),
          m.nome || '', m.multiplicador || 0, m.velocidade || 0,
          m.qualidade || 0, m.xpMult || 0];
      }),
      ordens.map(function (os) {
        return os ? [os.numero, os.maquinaId, normalizarEspecialidade(os.tipo),
          valorPrioridade(os.prioridade), indiceValido(os.responsavelIndice)] : null;
      })
    ]);
  }
  /* ================= equipamentos / RPG (puro, Node ok) =================
     Contrato v8, tudo opcional: campo ausente/inválido vira 0 e o visual
     antigo continua. Raridade aceita string ('comum'|'raro'|'epico'|
     'lendario', com/sem acento), número 0..3, ou objeto de equipamentos
     com raridade por item ({mochila:{nivel,raridade}, raridade:'epico'}). */
  var RARIDADES = [
    { nome: 'comum', cor: 0x90a4c8, corCss: '#90a4c8', brilho: 0.12 },
    { nome: 'raro', cor: 0x29b6f6, corCss: '#29b6f6', brilho: 0.55 },
    { nome: 'epico', cor: 0xab47ff, corCss: '#ab47ff', brilho: 0.95 },
    { nome: 'lendario', cor: 0xffc21c, corCss: '#ffc21c', brilho: 1.5 }
  ];
  function nivelEquipamento(valor, maximo) {
    var n = valor;
    if (n && typeof n === 'object') n = (n.nivel !== undefined ? n.nivel : n.level);
    n = typeof n === 'number' && isFinite(n) ? Math.floor(n) : 0;
    return Math.max(0, Math.min(maximo || 12, n));
  }
  function indiceRaridade(valor) {
    if (typeof valor === 'number' && isFinite(valor)) {
      return Math.max(0, Math.min(3, Math.floor(valor)));
    }
    if (typeof valor !== 'string') return 0;
    var v = valor.trim().toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    if (v === 'lendario' || v === 'legendary') return 3;
    if (v === 'epico' || v === 'epic') return 2;
    if (v === 'raro' || v === 'rare') return 1;
    return 0; /* comum/unknown */
  }
  /* maior raridade entre: raridade solta, equipamentos.raridade e
     equipamentos.<item>.raridade — defensivo com qualquer formato */
  function raridadeMaxima(equipamentos, raridadeSolta) {
    var maior = indiceRaridade(raridadeSolta);
    if (Array.isArray(equipamentos)) {
      equipamentos.forEach(function (item) {
        maior = Math.max(maior, indiceRaridade(item),
          item && typeof item === 'object' ? indiceRaridade(item.raridade) : 0);
      });
      return maior;
    }
    if (equipamentos && typeof equipamentos === 'object') {
      maior = Math.max(maior, indiceRaridade(equipamentos.raridade),
        indiceRaridade(equipamentos.raridadeMaxima),
        raridadeMaxima(equipamentos.raridades, null));
      Object.keys(equipamentos).forEach(function (chave) {
        var item = equipamentos[chave];
        maior = Math.max(maior, indiceRaridade(item));
        if (item && typeof item === 'object') {
          maior = Math.max(maior, indiceRaridade(item.raridade),
            raridadeMaxima(item, null));
        }
      });
    }
    return maior;
  }
  function normalizarEquipamentosJogador(jogador, niveis) {
    var j = jogador && typeof jogador === 'object' ? jogador : {};
    var eq = j.equipamentos && typeof j.equipamentos === 'object' ? j.equipamentos : {};
    var n = niveis && typeof niveis === 'object' ? niveis : {};
    function pega(chave, maximo, legado) {
      if (j[chave] !== undefined) return nivelEquipamento(j[chave], maximo);
      if (eq[chave] !== undefined) return nivelEquipamento(eq[chave], maximo);
      if (legado && n[legado] !== undefined) return nivelEquipamento(n[legado], maximo);
      return 0;
    }
    return {
      mochila: pega('mochila', 10, 'mochila'),
      botas: pega('botas', 8, 'botas'),
      luvas: pega('luvas', 6),
      capacete: pega('capacete', 6),
      exoesqueleto: pega('exoesqueleto', 5),
      patinete: pega('patinete', 5),
      ceo: pega('ceo', 3),
      nivel: nivelEquipamento(j.nivel !== undefined ? j.nivel : j.level, 999),
      raridade: Math.max(raridadeMaxima(eq, j.raridade),
        raridadeMaxima(j.raridades, j.raridadeMaxima),
        raridadeMaxima(j.equipamentos, null))
    };
  }
  function normalizarEquipamentosManutentor(equipamentos) {
    var eq = equipamentos && typeof equipamentos === 'object' ? equipamentos : {};
    return {
      ferramentas: nivelEquipamento(eq.ferramentas, 8),
      tablet: nivelEquipamento(eq.tablet, 8),
      curso: nivelEquipamento(eq.curso, 8),
      epi: nivelEquipamento(eq.epi, 8),
      patinete: nivelEquipamento(eq.patinete, 5),
      maleta: nivelEquipamento(eq.maleta, 8),
      raridade: raridadeMaxima(eq, null)
    };
  }
  /* mesma fórmula do app: 3 + 3 por nível de mochila (capacidade real) */
  function capacidadeMochila(nivelMochila) {
    return 3 + 3 * nivelEquipamento(nivelMochila, 10);
  }
  /* velocidade do jogador: botas +18%/nível (como o app anuncia),
     patinete dá o salto grande, exoesqueleto ajuda um pouco e — o
     principal — cancela a penalidade de andar carregado (sem ele,
     mochila cheia dos dois lados custa até ~18% de velocidade). */
  function velocidadeJogador(eq, fracaoCarga) {
    eq = eq || {};
    var frac = typeof fracaoCarga === 'number' && isFinite(fracaoCarga)
      ? Math.max(0, Math.min(1, fracaoCarga)) : 0;
    var mult = 1 + 0.18 * nivelEquipamento(eq.botas, 8)
      + 0.045 * nivelEquipamento(eq.exoesqueleto, 5);
    if (nivelEquipamento(eq.patinete, 5) > 0) {
      mult += 0.30 + 0.07 * (nivelEquipamento(eq.patinete, 5) - 1);
    }
    var alivio = Math.min(1, nivelEquipamento(eq.exoesqueleto, 5) / 2);
    mult *= 1 - 0.18 * frac * (1 - alivio);
    return Math.max(4.2, Math.min(12.8, 6.4 * mult));
  }
  function velocidadeManutentor(eq, voltando, multiplicador) {
    eq = normalizarEquipamentosManutentor(eq);
    var mult = 1 + 0.05 * eq.ferramentas + 0.04 * eq.curso + 0.03 * eq.epi;
    if (eq.patinete > 0) mult += 0.28 + 0.06 * (eq.patinete - 1);
    if (typeof multiplicador === 'number' && multiplicador > 0) {
      /* app pode mandar multiplicador (0,5..2) ou velocidade absoluta */
      mult *= multiplicador <= 2.5 ? multiplicador : multiplicador / 3.5;
    }
    return Math.min(7.2, (voltando ? 3.2 : 3.5) * mult);
  }
  function fatorVelocidadeManutentor(ent) {
    if (!ent) return 1;
    var candidatos = [ent.multiplicador, ent.velocidade];
    for (var i = 0; i < candidatos.length; i++) {
      if (typeof candidatos[i] === 'number' && candidatos[i] > 0) return candidatos[i];
    }
    return 1;
  }
  /* quanto os equipamentos aceleram o conserto do NPC (teto ~2,2x) */
  function fatorReparoEquipamentos(eq) {
    eq = normalizarEquipamentosManutentor(eq);
    return Math.min(2.2, 1 + 0.14 * eq.ferramentas + 0.10 * eq.tablet +
      0.12 * eq.curso + 0.05 * eq.maleta + 0.03 * eq.epi);
  }
  /* easing barato e independente de fps (suavização exponencial) */
  function suavizar(atual, alvo, taxa, dt) {
    return atual + (alvo - atual) * (1 - Math.exp(-(taxa || 6) * Math.max(0, dt || 0)));
  }
  function easeOutCubic(t) {
    t = Math.max(0, Math.min(1, t));
    return 1 - Math.pow(1 - t, 3);
  }
  /* pop elástico de tycoon: passa um pouco do alvo e assenta */
  function easeOutBack(t) {
    t = Math.max(0, Math.min(1, t));
    var c = 1.70158, u = t - 1;
    return 1 + (c + 1) * u * u * u + c * u * u;
  }
  function formatarGrana(valor) {
    var n = Math.floor(Math.abs(valor || 0));
    var unidades = ['mil', 'mi', 'bi', 'tri'];
    var i = -1;
    while (n >= 1000 && i < unidades.length - 1) { n /= 1000; i++; }
    var txt = i < 0 ? String(n)
      : (n >= 100 ? String(Math.round(n)) : n.toFixed(1).replace('.', ',')) + ' ' + unidades[i];
    return (valor < 0 ? '-R$ ' : 'R$ ') + txt;
  }
  /* segundos de conserto do NPC: grau manda, especialidade certa dá leve
     bônus (o roteamento garante que é sempre a certa); quebra grande só
     grau>=2 resolve rápido, grau menor demora bem mais. Equipamentos
     (ferramentas/tablet/curso/maleta/EPI) encurtam pelo fator acima. */
  function tempoReparoManutentor(ent, m) {
    var grau = grauValido(ent && ent.grau);
    var base = 9 / (0.55 + 0.42 * grau);
    base /= fatorReparoEquipamentos(ent && ent.equipamentos);
    if (ent) {
      var multContrato = typeof ent.multiplicador === 'number' && ent.multiplicador > 0
        ? Math.min(3, ent.multiplicador) : 1;
      var qualidade = typeof ent.qualidade === 'number' && ent.qualidade > 0
        ? (ent.qualidade <= 3 ? ent.qualidade : 1 + Math.min(100, ent.qualidade) / 100)
        : 1;
      base /= Math.max(0.5, Math.min(3.5, multContrato * qualidade));
    }
    var tipo = m ? normalizarEspecialidade(m.osTipo || m.tipo) : null;
    if (tipo && normalizarEspecialidade(ent && ent.especialidade) === tipo) base *= 0.85;
    else if (tipo) base *= 1.8; /* não deveria acontecer: roteamento barra */
    if (m && m.grande) base *= grau >= 3 ? 1.15 : (grau >= 2 ? 1.45 : 3.2);
    if (m && m.lento) base *= 1.7;
    return Math.max(1.8, base);
  }
  /* vagas de espera na base de manutenção (-12.2,-16.2): 18 lugares fora
     dos colisores da base, do alimentador e da injetora */
  var VAGAS_BASE_MANUTENCAO = [
    [-13.1, -14.15], [-12.28, -14.15], [-11.46, -14.15], [-10.64, -14.15], [-9.82, -14.15], [-9.0, -14.15],
    [-13.1, -13.25], [-12.32, -13.25], [-11.54, -13.25], [-10.76, -13.25],
    [-9.6, -15.15], [-8.75, -15.15], [-7.9, -15.15], [-7.05, -15.15],
    [-9.6, -16.05], [-8.75, -16.05], [-7.9, -16.05], [-7.05, -16.05]
  ];
  function posicaoBaseManutentor(indice) {
    var vaga = VAGAS_BASE_MANUTENCAO[Math.abs(indice | 0) % VAGAS_BASE_MANUTENCAO.length];
    return { x: vaga[0], z: vaga[1] };
  }

  /* ================= enquadramento por formato de tela (puro) =================
     Paisagem: FOV 50 e distância padrão. Retrato: o campo horizontal
     encolhe muito, então abre o FOV (até 60) e afasta a câmera (até
     1,3x) pra continuar enxergando o personagem e os arredores sem
     distorcer. Transição suave conforme o aspecto diminui. */
  function enquadramentoCamera(largura, altura) {
    var w = typeof largura === 'number' && largura > 0 ? largura : 1;
    var h = typeof altura === 'number' && altura > 0 ? altura : 1;
    var aspecto = w / h;
    var t = Math.max(0, Math.min(1, (1.35 - aspecto) / (1.35 - 0.45)));
    return {
      largura: Math.max(1, Math.round(w)),
      altura: Math.max(1, Math.round(h)),
      aspecto: aspecto,
      retrato: aspecto < 1,
      fov: 50 + 10 * t,
      fatorDistancia: 1 + 0.3 * t
    };
  }
  /* Zoom: valor maior = câmera mais perto (altura/distância divididas
     por ele). Sinais (puros, testáveis):
       botões do app: "+" chama ajustarZoom(-1) e "-" chama (+1), então
         delta negativo APROXIMA e positivo AFASTA aqui;
       pinça: abrir os dedos (distância nova > anterior) aproxima,
         fechar afasta;
       roda: rolar pra cima/frente (deltaY < 0) aproxima, pra baixo
         (deltaY > 0) afasta. */
  function limitarZoom(valor) {
    return Math.max(0.5, Math.min(2.4, valor));
  }
  function zoomAposDelta(zoomAtual, delta) {
    if (typeof delta !== 'number' || !delta || !isFinite(delta)) return zoomAtual;
    var passo = Math.abs(delta) > 0.9 ? Math.sign(delta) * 0.2 : delta;
    return limitarZoom(zoomAtual * (1 - passo));
  }
  function zoomAposPinca(zoomAtual, distanciaAnterior, distanciaNova) {
    if (!(distanciaAnterior > 0) || !(distanciaNova > 0)) return zoomAtual;
    return limitarZoom(zoomAtual * distanciaNova / distanciaAnterior);
  }
  function zoomAposRoda(zoomAtual, deltaY) {
    if (typeof deltaY !== 'number' || !isFinite(deltaY)) return zoomAtual;
    return limitarZoom(zoomAtual * Math.exp(-deltaY * 0.0012));
  }

  /* ================= fade de paredes/telhado (puro) =================
     Dentro do galpão, paredes e telhado ficam transparentes; fora, só
     a parede que estiver entre a câmera e o personagem (segmento
     câmera->jogador cruzando a caixa da parede, no plano XZ). A sala
     limpa segue a mesma regra. Colisão não muda: é só opacidade. */
  function segmentoCruzaCaixa(x1, z1, x2, z2, caixa) {
    var dx = x2 - x1, dz = z2 - z1, tMin = 0, tMax = 1;
    function slab(origem, delta, minimo, maximo) {
      if (Math.abs(delta) < 1e-9) return origem >= minimo && origem <= maximo;
      var ta = (minimo - origem) / delta, tb = (maximo - origem) / delta;
      if (ta > tb) { var tmp = ta; ta = tb; tb = tmp; }
      tMin = Math.max(tMin, ta);
      tMax = Math.min(tMax, tb);
      return tMin <= tMax;
    }
    return slab(x1, dx, caixa.minX, caixa.maxX) &&
      slab(z1, dz, caixa.minZ, caixa.maxZ);
  }
  var CAIXAS_PAREDES = {
    sul: { minX: -14, maxX: 24, minZ: -5.25, maxZ: -4.75 },
    norte: { minX: -14, maxX: 24, minZ: -18.25, maxZ: -17.75 },
    oeste: { minX: -14.25, maxX: -13.75, minZ: -18, maxZ: -5 },
    leste: { minX: 23.75, maxX: 24.25, minZ: -18, maxZ: -5 },
    salaLimpa: { minX: 0.8, maxX: 7.2, minZ: -15.8, maxZ: -9.2 }
  };
  function alvosFadeParedes(jogador, cameraPos) {
    var dentroGalpao = jogador.x > -14 && jogador.x < 24 &&
      jogador.z > -18 && jogador.z < -5;
    function entre(nome) {
      return segmentoCruzaCaixa(cameraPos.x, cameraPos.z,
        jogador.x, jogador.z, CAIXAS_PAREDES[nome]);
    }
    var sul = dentroGalpao || entre('sul');
    var norte = dentroGalpao || entre('norte');
    var oeste = dentroGalpao || entre('oeste');
    var leste = dentroGalpao || entre('leste');
    return {
      dentroGalpao: dentroGalpao, sul: sul, norte: norte,
      oeste: oeste, leste: leste,
      telhado: dentroGalpao || sul || norte || oeste || leste,
      salaLimpa: entre('salaLimpa')
    };
  }

  /* ================= estado / layout ================= */
  var hooks = null;
  var renderer = null, scene = null, camera = null, clock = null;
  var movimento = { x: 0, z: 0 };
  var tempo = 0;
  var estado = { niveis: {}, construcoes: {}, proxima: null, carregando: 0, chapas: 0, prestigio: 0, estoquePecas: 0, jogador: null, manutentores: [], ordensServico: [] };
  var equipJogador = normalizarEquipamentosJogador(null, null); /* v8, sempre válido */
  var assinaturaEquipJogador = '';
  var nivelJogadorAnterior = null; /* p/ detectar level-up (null = 1º sync) */
  var noiteAtual = 0;              /* 0 dia .. 1 noite (lanterna/EPI/postes) */
  var construidos = {};            /* id -> true */
  var grupos = {};                 /* id -> grupo 3D da construção */
  var obras = [];                  /* animações de obra em andamento */
  var pendenteSync = null;         /* estado recebido antes do iniciar() */

  /* Mundo 64x44: produção no fundo (norte), doca a oeste, expedição/venda
     a leste-sul, estacionamento sudoeste, rua ao sul fora da cerca. */
  var LIMITE_JOGADOR = { minX: -30.6, maxX: 30.6, minZ: -20.4, maxZ: 16.6 };
  var LINHA_Z = -11.5;             /* onde o dispositivo anda entre os postos */
  var POS = {
    jogador: { x: -15, z: 4 },
    pilha: { x: -20.5, z: -2 },        /* pilha de componentes/silicone (doca) */
    caminhaoFornecedor: { x: -26.5, z: -8 },
    bancada: { x: -12, z: -1 },        /* bancada manual (fase 0) */
    mesinha: { x: -6, z: -1 },         /* mesinha de venda/recepção (fase 0) */
    injetora: { x: -8.5, z: LINHA_Z },
    soldaPlaca: { x: -2.5, z: -14.6 },
    salaLimpa: { x: 4, z: -12.4 },
    montagem: { x: 4, z: -14.4 },
    testes: { x: 10.5, z: -14.6 },
    embalagem: { x: 15.5, z: -14.6 },
    saida: { x: 19.5, z: LINHA_Z },
    paleteExpedicao: { x: 26.5, z: -2 },
    palete: { x: 26.5, z: 3.5 },
    balcao: { x: 23, z: 10 },          /* balcão da expedição (vem com a esteira) */
    baseManutencao: { x: -12.2, z: -16.2 },
    entrada: { x: 0, z: 15.2 }
  };
  var ETAPAS_X = [-8.5, -2.5, 4, 10.5, 15.5];  /* injetora, solda placa, montagem, testes, embalagem */
  var ORDEM = ['galpao', 'injetora', 'esteira', 'alimentador', 'roboSoldaPlaca',
    'salaLimpa', 'roboMontagem', 'testesQualidade', 'roboEmbalagem', 'agv',
    'expansao', 'linhaCompleta', 'fernandaCare'];
  var NOMES = {
    galpao: 'GALPÃO', injetora: 'INJETORA DE SILICONE', esteira: 'ESTEIRA',
    alimentador: 'ALIMENTADOR', roboSoldaPlaca: 'SOLDA DE PLACA',
    salaLimpa: 'SALA LIMPA', roboMontagem: 'MONTAGEM PRECISA',
    testesQualidade: 'TESTES E CALIBRAÇÃO', roboEmbalagem: 'EMBALAGEM',
    agv: 'AGV', expansao: 'EXPANSÃO',
    linhaCompleta: 'LINHA COMPLETA', fernandaCare: 'FERNANDA CARE'
  };
  /* caixa do holograma/fundação de cada obra: {x,z,w,h,d} */
  var HOLO = {
    galpao: { x: 5, z: -11.5, w: 38, h: 6, d: 13 },
    injetora: { x: -8.5, z: -11.5, w: 3.6, h: 4.4, d: 4.2 },
    esteira: { x: 19.5, z: -4, w: 2, h: 1.4, d: 15 },
    alimentador: { x: -13.5, z: LINHA_Z, w: 7.5, h: 1.4, d: 1.8 },
    roboSoldaPlaca: { x: -2.5, z: -14.6, w: 2, h: 3.2, d: 2 },
    salaLimpa: { x: 4, z: -12.4, w: 6.6, h: 4, d: 6.8 },
    roboMontagem: { x: 4, z: -14.4, w: 2, h: 3.2, d: 2 },
    testesQualidade: { x: 10.5, z: -12.6, w: 3.4, h: 3.6, d: 4.4 },
    roboEmbalagem: { x: 15.5, z: -14.6, w: 2.2, h: 3.2, d: 2.2 },
    agv: { x: 26.5, z: 6.5, w: 2, h: 1.4, d: 2.8 },
    expansao: { x: 5, z: -16.6, w: 34, h: 3, d: 2.4 },
    linhaCompleta: { x: 5, z: LINHA_Z, w: 34, h: 6, d: 3 },
    fernandaCare: { x: 4, z: -20.2, w: 42, h: 7, d: 2 }
  };
  var CORES_PRODUTO = [0xff5da2, 0x00d2b8, 0xff6b57, 0x9b6bff, 0xffc21c, 0x38b6ff]; /* rosa/teal/coral/roxo/dourado/azul vivos */

  function nivel(id) { return (estado.niveis && estado.niveis[id]) || 0; }
  function construido(id) { return !!construidos[id]; }
  function distancia(x1, z1, x2, z2) {
    var dx = x2 - x1, dz = z2 - z1;
    return Math.sqrt(dx * dx + dz * dz);
  }
  function chamarHook(nome) {
    if (hooks && typeof hooks[nome] === 'function') {
      return hooks[nome].apply(null, Array.prototype.slice.call(arguments, 1));
    }
    return undefined;
  }

  /* ================= materiais / geometrias reusados =================
     CONVENCAO DE FAMILIAS (Fase A v13, revisao ChatGPT):
     1) LIT (mundo): MeshStandardMaterial via mat()/matBrilho()/
        materialFade() — responde a luz; emissivo so como acento
        (teto ~0.85 no helper; dinamicos com teto proprio ~1.4-2.0).
     2) DISPLAY/EMISSIVO (telas HMI, letreiros, LEDs, hologramas):
        MeshBasicMaterial ou Standard emissivo — legibilidade manda,
        nao converter p/ lit; manter cor abaixo do branco puro p/
        nao estourar sob o sol.
     3) VFX/TRANSPARENTE (feixes, aneis, cones de luz, particulas,
        ceu/sol/lua/estrelas): MeshBasicMaterial transparente,
        depthWrite false quando sobrepoe o mundo.
     Pipeline de cor: Three r149, NoToneMapping, outputEncoding
     Linear explicito — as cores hex sao autorais/display-referred
     (validadas em screenshot). NAO ligar sRGB/ACES sem converter
     todas as cores autorais, senao lava/estoura (ver Fase A). */
  var cacheMat = {}, cacheGeo = {};
  function mat(cor, emissivo, intensidade) {
    var chave = cor + '|' + (emissivo || 0) + '|' + (intensidade || 0);
    if (!cacheMat[chave]) {
      /* v11 cartoon limpo: sem mapa de ruido (lavava tudo), cor pura
         saturada com leve brilho; variacao minima de roughness por cor */
      var hash = ((cor || 0) * 2654435761) % 100 / 100;
      cacheMat[chave] = new THREE.MeshStandardMaterial({
        color: cor,
        roughness: (intensidade || 0) > 0.8 ? 0.38 : 0.46 + hash * 0.16,
        metalness: 0.0,
        emissive: emissivo || 0x000000, emissiveIntensity: (intensidade || 0) * 0.85
      });
    }
    return cacheMat[chave];
  }
  /* material polido/metalizado (equipamento, raridade, detalhes) */
  function matBrilho(cor, emissivo, intensidade, rugosidade, metal) {
    var chave = 'b' + cor + '|' + (emissivo || 0) + '|' + (intensidade || 0) +
      '|' + (rugosidade === undefined ? 0.28 : rugosidade) +
      '|' + (metal === undefined ? 0.55 : metal);
    if (!cacheMat[chave]) {
      cacheMat[chave] = new THREE.MeshStandardMaterial({
        color: cor,
        roughness: rugosidade === undefined ? 0.34 : Math.min(rugosidade, 0.55),
        /* metal alto escurece no cartoon: teto baixo, brilho vem da luz */
        metalness: Math.min(metal === undefined ? 0.12 : metal, 0.3),
        emissive: emissivo || 0x000000, emissiveIntensity: (intensidade || 0) * 0.9
      });
    }
    return cacheMat[chave];
  }
  /* sombras suaves só em objetos-chave: pula sprite/pontos, material
     básico (blob/anel/holograma) e transparente (vidro/fade/cone) */
  function ativarSombras(grupo, projetar, receber) {
    if (!grupo || !grupo.traverse) return;
    grupo.traverse(function (obj) {
      if (!obj.isMesh || !obj.material) return;
      var m = obj.material;
      if (m.isMeshBasicMaterial) return;
      if (m.userData && m.userData.fade) return;
      if (m.transparent && m.opacity < 0.9) return;
      if (projetar !== false) obj.castShadow = true;
      if (receber) obj.receiveShadow = true;
    });
  }
  function geoCaixa(w, h, d) {
    var chave = 'b' + w + ',' + h + ',' + d;
    if (!cacheGeo[chave]) cacheGeo[chave] = new THREE.BoxGeometry(w, h, d);
    return cacheGeo[chave];
  }
  function caixa(w, h, d, cor, x, y, z, emissivo, intensidade) {
    var m = new THREE.Mesh(geoCaixa(w, h, d), mat(cor, emissivo, intensidade));
    m.position.set(x || 0, y || 0, z || 0);
    return m;
  }
  /* materiais dedicados (fora do cache compartilhado) p/ paredes e
     telhado que somem com fade; transparentes desde o início p/ a
     transição não trocar de programa nem piscar */
  var partesFade = []; /* [{nome, materiais:[{material,base}], opacidade}] */
  function materialFade(cor, emissivo, intensidade, opacidadeBase) {
    var material = new THREE.MeshStandardMaterial({
      color: cor, roughness: 0.55, metalness: 0.0,
      emissive: emissivo || 0x000000, emissiveIntensity: (intensidade || 0) * 0.85,
      transparent: true,
      opacity: opacidadeBase === undefined ? 1 : opacidadeBase,
      depthWrite: false
    });
    material.userData.fade = true;
    return material;
  }
  function registrarParteFade(nome, materiais) {
    var entrada = {
      nome: nome, opacidade: 1,
      materiais: materiais.map(function (item) {
        return item && item.material ? item
          : { material: item, base: item.opacity === undefined ? 1 : item.opacity };
      })
    };
    partesFade.push(entrada);
    return entrada;
  }
  function caixaComMaterial(w, h, d, material, x, y, z) {
    var m = new THREE.Mesh(geoCaixa(w, h, d), material);
    m.position.set(x || 0, y || 0, z || 0);
    return m;
  }
  /* opacidade suave (~0,5s) até o alvo de cada parede/telhado/sala */
  function atualizarFadeParedes(dt) {
    if (!jogador || !camera || !partesFade.length) return;
    var alvos = alvosFadeParedes(jogador.position, camera.position);
    var dentroEsc = dentroEscritorioPos(jogador.position.x, jogador.position.z);
    partesFade.forEach(function (parte) {
      var alvo;
      if (parte.nome === 'escritorioSul' || parte.nome === 'escritorioLados') {
        alvo = dentroEsc ? 0.13 : 1; /* dentro: parede da câmera some */
      } else if (parte.nome === 'escritorioNorte') {
        alvo = dentroEsc ? 0.45 : 1; /* fundo semi-visível p/ quadros */
      } else {
        alvo = alvos[parte.nome] ? 0.14 : 1;
      }
      if (Math.abs(parte.opacidade - alvo) <= 0.001) return;
      parte.opacidade += (alvo - parte.opacidade) * Math.min(1, dt * 4.5);
      if (Math.abs(parte.opacidade - alvo) <= 0.01) parte.opacidade = alvo;
      parte.materiais.forEach(function (item) {
        item.material.opacity = item.base * parte.opacidade;
      });
    });
  }
  function cilindro(rTopo, rBase, h, cor, x, y, z, emissivo, intensidade) {
    var chave = 'c' + rTopo + ',' + rBase + ',' + h;
    if (!cacheGeo[chave]) cacheGeo[chave] = new THREE.CylinderGeometry(rTopo, rBase, h, 20);
    var m = new THREE.Mesh(cacheGeo[chave], mat(cor, emissivo, intensidade));
    m.position.set(x || 0, y || 0, z || 0);
    return m;
  }
  function esfera(r, cor, x, y, z, emissivo, intensidade) {
    var chave = 's' + r;
    if (!cacheGeo[chave]) cacheGeo[chave] = new THREE.SphereGeometry(r, 20, 14);
    var m = new THREE.Mesh(cacheGeo[chave], mat(cor, emissivo, intensidade));
    m.position.set(x || 0, y || 0, z || 0);
    return m;
  }
  /* v9: formas orgânicas reutilizáveis (sem blocos voxel) */
  function elipsoide(r, cor, x, y, z, sx, sy, sz, emissivo, intensidade) {
    var m = esfera(r, cor, x, y, z, emissivo, intensidade);
    m.scale.set(sx || 1, sy || 1, sz || 1);
    return m;
  }
  function capsula(r, h, cor, x, y, z, emissivo, intensidade) {
    var g = new THREE.Group();
    g.add(cilindro(r * 0.92, r, h, cor, 0, 0, 0, emissivo, intensidade));
    g.add(esfera(r * 0.94, cor, 0, h / 2, 0, emissivo, intensidade));
    g.add(esfera(r, cor, 0, -h / 2, 0, emissivo, intensidade));
    g.position.set(x || 0, y || 0, z || 0);
    return g;
  }
  function tuboX(r, comp, cor, x, y, z, emissivo, intensidade) {
    var m = cilindro(r, r * 1.08, comp, cor, x, y, z, emissivo, intensidade);
    m.rotation.z = Math.PI / 2;
    return m;
  }
  function rotulo(texto, cor, escala) {
    var c = document.createElement('canvas'); c.width = 640; c.height = 128;
    var ctx = c.getContext('2d');
    ctx.fillStyle = 'rgba(14,38,74,0.88)';
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(46, 18, 548, 92, 42); else ctx.rect(46, 18, 548, 92);
    ctx.fill();
    ctx.strokeStyle = cor || '#00d2b8'; ctx.lineWidth = 9; ctx.stroke();
    var fonte = texto.length > 16 ? 38 : (texto.length > 11 ? 46 : 54);
    ctx.font = '800 ' + fonte + 'px -apple-system, system-ui, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(texto, 320, 66);
    var sprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false
    }));
    var s = escala || 3.6;
    sprite.scale.set(s, s / 5, 1);
    return sprite;
  }
  function engrenagem(escala) {
    var g = new THREE.Group();
    var dourado = mat(0xf7c236, 0xe07b1f, 0.55);
    g.add(new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.15, 10, 22), dourado));
    for (var i = 0; i < 6; i++) {
      var dente = new THREE.Mesh(geoCaixa(0.18, 0.24, 0.18), dourado);
      var a = (i / 6) * Math.PI * 2;
      dente.position.set(Math.cos(a) * 0.5, Math.sin(a) * 0.5, 0);
      dente.rotation.z = a;
      g.add(dente);
    }
    var centro = cilindro(0.16, 0.16, 0.22, 0xffcf4d, 0, 0, 0, 0xf6bc29, 0.7);
    centro.rotation.x = Math.PI / 2;
    g.add(centro);
    g.scale.setScalar(escala || 1);
    return g;
  }
  function chapaMesh(escala) {
    var g = new THREE.Group();
    g.add(caixa(1.15, 0.09, 0.85, 0xafc0cc, 0, 0, 0, 0x4c83aa, 0.35));
    g.add(caixa(1.15, 0.05, 0.14, 0x7491a6, 0, 0.06, -0.3));
    g.add(caixa(1.15, 0.05, 0.14, 0x7491a6, 0, 0.06, 0.3));
    g.scale.setScalar(escala || 1);
    return g;
  }
  function anelChao(raio, cor, opacidade) {
    var m = new THREE.Mesh(
      new THREE.RingGeometry(raio - 0.14, raio, 40),
      new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: opacidade || 0.85, side: THREE.DoubleSide })
    );
    m.rotation.x = -Math.PI / 2;
    m.position.y = 0.04;
    return m;
  }
  var texturaSombra = null;
  /* sombra de contato: gradiente radial macio (não é disco duro) —
     ancora personagem/máquina no chão mesmo com shadow map leve */
  function sombraBlob(raio, opacidade) {
    if (!texturaSombra) {
      try {
        var c = document.createElement('canvas'); c.width = 128; c.height = 128;
        var ctx = c.getContext('2d');
        var grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 62);
        grad.addColorStop(0, 'rgba(16,38,74,0.62)');
        grad.addColorStop(0.62, 'rgba(16,38,74,0.34)');
        grad.addColorStop(1, 'rgba(16,38,74,0)');
        ctx.fillStyle = grad; ctx.fillRect(0, 0, 128, 128);
        texturaSombra = new THREE.CanvasTexture(c);
      } catch (e) { texturaSombra = null; }
    }
    var m = new THREE.Mesh(new THREE.PlaneGeometry(raio * 2.15, raio * 2.15),
      new THREE.MeshBasicMaterial({
        map: texturaSombra || undefined, color: texturaSombra ? 0xfff8ec : 0x000000,
        transparent: true, opacity: opacidade === undefined ? 0.85 : opacidade,
        depthWrite: false
      }));
    m.rotation.x = -Math.PI / 2;
    m.position.y = 0.03;
    m.renderOrder = 1;
    return m;
  }

  /* ================= robô industrial articulado (v4) ================= */
  function roboIndustrial(cor, ferramenta) {
    var g = new THREE.Group();
    g.add(cilindro(0.62, 0.78, 0.32, 0x2b4a61, 0, 0.16, 0));
    g.add(elipsoide(0.55, cor, 0, 0.58, 0, 0.88, 0.62, 0.88));
    g.add(cilindro(0.5, 0.62, 0.22, 0x243e50, 0, 0.38, 0));
    var giratoria = new THREE.Group();
    giratoria.position.y = 0.86;
    giratoria.add(cilindro(0.42, 0.48, 0.42, cor, 0, 0.1, 0));
    giratoria.add(elipsoide(0.48, cor, -0.1, 0.55, 0, 0.72, 0.92, 0.78));
    g.add(giratoria);
    var ombro = new THREE.Group();
    ombro.position.set(0.12, 0.82, 0);
    ombro.add(esfera(0.3, 0x243e50, 0, 0, 0));
    ombro.add(tuboX(0.21, 1.32, cor, 0.66, 0, 0));
    ombro.add(tuboX(0.075, 1.05, 0x243e50, 0.62, 0.24, 0));
    ombro.add(esfera(0.17, 0x2b4a61, 0.18, 0.22, 0.18));
    giratoria.add(ombro);
    var cotovelo = new THREE.Group();
    cotovelo.position.set(1.32, 0, 0);
    cotovelo.add(esfera(0.26, 0x243e50, 0, 0, 0));
    cotovelo.add(tuboX(0.16, 1.14, cor, 0.56, 0, 0));
    cotovelo.add(tuboX(0.055, 0.9, 0x243e50, 0.52, 0.18, 0));
    ombro.add(cotovelo);
    var pulso = new THREE.Group();
    pulso.position.set(1.14, 0, 0);
    pulso.add(esfera(0.2, 0x39627f, 0, 0, 0));
    cotovelo.add(pulso);
    var ponta = null, spray = null, garraE = null, garraD = null;
    if (ferramenta === 'solda') {
      pulso.add(cilindro(0.09, 0.13, 0.5, 0x2b4a61, 0.18, -0.18, 0));
      ponta = esfera(0.13, 0xfff8ec, 0.3, -0.48, 0, 0xf8cd50, 2.2);
      pulso.add(ponta);
    } else if (ferramenta === 'spray') {
      pulso.add(caixa(0.42, 0.2, 0.2, 0x243e50, 0.22, -0.12, 0));
      pulso.add(cilindro(0.07, 0.1, 0.3, 0xafc0cc, 0.48, -0.12, 0));
      spray = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.5, 16, 1, true),
        new THREE.MeshBasicMaterial({ color: 0xf98268, transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false }));
      spray.position.set(1.15, -0.35, 0);
      spray.rotation.z = Math.PI / 2.25;
      pulso.add(spray);
      ponta = esfera(0.09, 0xf98268, 0.62, -0.12, 0, 0xf8654b, 1.4);
      pulso.add(ponta);
    } else if (ferramenta === 'garra') {
      pulso.add(caixa(0.34, 0.22, 0.5, 0x2b4a61, 0.18, -0.2, 0));
      garraE = caixa(0.5, 0.09, 0.1, 0xf7c848, 0.42, -0.42, -0.24, 0xf6bc29, 0.4);
      garraD = caixa(0.5, 0.09, 0.1, 0xf7c848, 0.42, -0.42, 0.24, 0xf6bc29, 0.4);
      pulso.add(garraE); pulso.add(garraD);
      ponta = esfera(0.08, 0x62e3a2, 0.18, -0.05, 0, 0x27ca7b, 1.4);
      pulso.add(ponta);
    } else {
      pulso.add(cilindro(0.13, 0.13, 0.45, 0x187aad, 0.15, -0.25, 0));
      pulso.add(cilindro(0.035, 0.035, 0.4, 0xc7d8e6, 0.15, -0.65, 0));
      ponta = esfera(0.09, 0x8ae4da, 0.15, -0.88, 0, 0x53bbde, 1.6);
      pulso.add(ponta);
    }
    /* detalhe v9: cabo corrugado ombro->cotovelo, painel com LEDs,
       anel de segurança na base e placa de identificação */
    var cabo = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.055, 8, 18, Math.PI * 0.95),
      matBrilho(0x243e50, 0x000000, 0, 0.6, 0.2));
    cabo.position.set(0.62, 0.34, -0.24);
    cabo.rotation.z = -0.5;
    ombro.add(cabo);
    var painelRobo = caixa(0.5, 0.62, 0.08, 0x0b2d3a, -0.28, 0.58, 0.36, 0x53bbde, 0.55);
    giratoria.add(painelRobo);
    var ledsRobo = [];
    for (var li = 0; li < 4; li++) {
      var ledRobo = esfera(0.045, li % 2 ? 0xf7c848 : 0x62e3a2,
        -0.44 + li * 0.11, 0.78, 0.42, li % 2 ? 0xf6bc29 : 0x27ca7b, 1.4);
      giratoria.add(ledRobo);
      ledsRobo.push(ledRobo);
    }
    /* v11 robo-personagem: visor escuro com olhos grandes brilhantes,
       bochechas rosas, sorriso e antena com bolinha (gira junto) */
    var visor = elipsoide(0.34, 0x0d2436, -0.08, 0.62, 0.3, 1.05, 0.82, 0.55, 0x123a6b, 0.5);
    giratoria.add(visor);
    var olhosRobo = [-0.2, 0.05].map(function (ox) {
      var olho = elipsoide(0.075, 0x54f0ff, ox, 0.66, 0.47, 1, 1.35, 0.5, 0x00d2ff, 1.8);
      giratoria.add(olho);
      giratoria.add(esfera(0.028, 0xffffff, ox + 0.025, 0.72, 0.51, 0xffffff, 1.6));
      return olho;
    });
    [-0.32, 0.17].forEach(function (ox) {
      giratoria.add(elipsoide(0.07, 0xff8fa3, ox, 0.5, 0.42, 1, 0.7, 0.4, 0xff5da2, 0.5));
    });
    var sorrisoRobo = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.02, 8, 14, Math.PI),
      mat(0x54f0ff, 0x00d2ff, 1.2));
    sorrisoRobo.position.set(-0.08, 0.52, 0.48);
    sorrisoRobo.rotation.z = Math.PI;
    giratoria.add(sorrisoRobo);
    var antena = cilindro(0.03, 0.03, 0.42, 0x243e50, -0.1, 1.28, 0);
    giratoria.add(antena);
    var bolinhaAntena = esfera(0.1, 0xff5da2, -0.1, 1.54, 0, 0xe91e63, 1.5);
    giratoria.add(bolinhaAntena);
    var anelBase = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.045, 8, 28),
      matBrilho(0xf7c848, 0xf6bc29, 0.5, 0.4, 0.3));
    anelBase.rotation.x = Math.PI / 2;
    anelBase.position.y = 0.06;
    g.add(anelBase);
    g.add(caixa(0.62, 0.3, 0.05, 0xfff8ec, 0, 0.58, 0.45, cor, 0.45)); /* placa */
    g.add(sombraBlob(1.05));
    var luz = esfera(0.1, 0x62e3a2, 0.3, 1.05, 0.32, 0x27ca7b, 1.6);
    g.add(luz);
    g.userData = {
      giratoria: giratoria, ombro: ombro, cotovelo: cotovelo, pulso: pulso,
      ponta: ponta, spray: spray, garraE: garraE, garraD: garraD, luz: luz,
      leds: ledsRobo, olhosRobo: olhosRobo, bolinhaAntena: bolinhaAntena,
      ferramenta: ferramenta, fase: Math.random() * 6.28
    };
    return g;
  }
  function animarRobo(robo, velocidade, alcance, dt) {
    if (!robo || !robo.visible) return;
    var u = robo.userData;
    var t = tempo * velocidade + u.fase;
    /* juntas perseguem o alvo com easing: movimento de servo, sem tranco
       quando a velocidade muda (cortina de luz, quebra, energia) */
    var passo = dt || 0.016;
    u.giratoria.rotation.y = suavizar(u.giratoria.rotation.y,
      Math.sin(t * 0.9) * (alcance || 0.55), 7, passo);
    u.ombro.rotation.z = suavizar(u.ombro.rotation.z,
      -0.28 + Math.sin(t * 1.35) * 0.34, 9, passo);
    u.cotovelo.rotation.z = suavizar(u.cotovelo.rotation.z,
      0.78 + Math.cos(t * 1.7) * 0.42, 9, passo);
    u.pulso.rotation.z = suavizar(u.pulso.rotation.z,
      -0.5 + Math.sin(t * 2.3) * 0.3, 11, passo);
    u.pulso.rotation.x = suavizar(u.pulso.rotation.x,
      Math.sin(t * 1.1) * 0.35, 11, passo);
    if (u.leds) u.leds.forEach(function (led, idx) {
      led.material = mat(idx % 2 ? 0xf7c848 : 0x62e3a2,
        idx % 2 ? 0xf6bc29 : 0x27ca7b,
        Math.sin(tempo * 5 + u.fase + idx * 1.6) > 0 ? 1.7 : 0.35);
    });
    /* piscada + antena pulsando: robo vivo, nao maquina fria */
    if (u.olhosRobo) {
      var piscadaRobo = (Math.sin(tempo * 1.7 + u.fase * 3) > 0.965) ? 0.15 : 1;
      u.olhosRobo.forEach(function (olho) { olho.scale.y = 1.35 * piscadaRobo; });
    }
    if (u.bolinhaAntena) {
      var pulsoAntena = 1 + Math.sin(tempo * 5 + u.fase) * 0.18;
      u.bolinhaAntena.scale.set(pulsoAntena, pulsoAntena, pulsoAntena);
    }
    u.luz.material = mat(0x62e3a2, 0x27ca7b, 1.1 + Math.sin(tempo * 6 + u.fase) * 0.8 > 1.4 ? 1.9 : 0.7);
    if (u.spray) {
      u.spray.material.opacity = 0.16 + (Math.sin(t * 2.6) > 0 ? 0.24 : 0.02);
      u.spray.material.color.setHex(CORES_PRODUTO[Math.floor(tempo / 3 + u.fase) % CORES_PRODUTO.length]);
    }
    if (u.garraE) {
      var abre = 0.16 + (Math.sin(t * 1.8) > 0 ? 0.14 : 0);
      u.garraE.position.z = -abre;
      u.garraD.position.z = abre;
    }
  }
  function pontaMundo(robo) {
    var v = new THREE.Vector3();
    if (robo && robo.userData.ponta) robo.userData.ponta.getWorldPosition(v);
    return v;
  }

  /* ================= pessoa (jogador / NPC / manutentor) =================
     v8: rosto com bochechas/piscada, cabelo, mãos, sapatos referenciados
     e equipamentos vestíveis criados sob demanda (só jogador e equipe
     pagam o custo; NPC comum continua leve). */
  var CORES_BOTAS = [0xff8a00, 0x2979ff, 0x58cc02, 0xff5da2, 0x00bfa6, 0xffc21c, 0x7c4dff, 0xffd94d];
  var CORES_LUVAS = [0xffc21c, 0x2979ff, 0x58cc02, 0xff5da2, 0x00bfa6, 0xff8a00];
  var CORES_CAPACETE_JOGADOR = [0xffc21c, 0xff8a00, 0x2979ff, 0x58cc02, 0x00bfa6, 0x7c4dff, 0xffd94d];
  var CORES_MOCHILA = [0xff6b57, 0x00bfa6, 0x2979ff, 0x58cc02, 0xff5da2, 0x7c4dff, 0x00a8c9, 0xff8a00, 0xe91e63, 0x263a8f, 0xffc21c];
  function pessoa(opcoes) {
    opcoes = opcoes || {};
    var corCamisa = opcoes.camisa || 0x198177;
    var corCapacete = opcoes.capacete || 0xfff8ec;
    var corPele = opcoes.pele || 0xffb27d;
    var g = new THREE.Group();
    g.rotation.order = 'YXZ';
    /* membros articulados e arredondados: coxa/canela e braço/antebraço
       com juntas esféricas; children[0] continua sendo a peça que
       Fernanda/equipe recolore (calça/manga). */
    function perna(x, corCalca, corSapato) {
      var pivo = new THREE.Group();
      pivo.position.set(x, 0.98, 0);
      var coxa = cilindro(0.17, 0.2, 0.5, corCalca, 0, -0.25, 0);
      pivo.add(coxa);
      pivo.add(esfera(0.185, corCalca, 0, -0.5, 0.015));
      pivo.add(cilindro(0.135, 0.165, 0.42, corCalca, 0, -0.7, 0));
      pivo.add(esfera(0.145, corCalca, 0, -0.9, 0));
      var sapato = elipsoide(0.19, corSapato, 0, -0.95, 0.11, 1.0, 0.55, 1.72);
      pivo.add(sapato);
      pivo.add(elipsoide(0.18, 0xffffff, 0, -1.0, 0.11, 1.02, 0.26, 1.78));
      pivo.userData.sapato = sapato;
      g.add(pivo);
      return pivo;
    }
    function braco(x) {
      var pivo = new THREE.Group();
      pivo.position.set(x, 1.86, 0);
      pivo.add(esfera(0.22, corCamisa, 0, 0.02, 0));
      var manga = cilindro(0.15, 0.185, 0.46, corCamisa, 0, -0.25, 0);
      pivo.add(manga);
      pivo.add(esfera(0.15, corCamisa, 0, -0.49, 0));
      pivo.add(cilindro(0.11, 0.135, 0.4, corPele, 0, -0.69, 0));
      var mao = elipsoide(0.155, corPele, 0, -0.94, 0.015, 0.85, 1.15, 0.6);
      pivo.add(mao);
      [-0.055, 0, 0.055].forEach(function (dx) {
        pivo.add(elipsoide(0.045, corPele, dx * 1.3, -1.1, 0.04, 0.8, 1.5, 0.8));
      });
      pivo.userData.mao = mao;
      /* children[0] precisa ser a manga p/ recolorir: move ombro p/ trás */
      pivo.children.splice(0, 0, pivo.children.splice(1, 1)[0]);
      g.add(pivo);
      return pivo;
    }
    var corPerna = opcoes.vestido ? corPele : (opcoes.calca || 0x247c75);
    var pernaE = perna(-0.19, corPerna, opcoes.vestido ? 0xf53516 : 0x1f3545);
    var pernaD = perna(0.19, corPerna, opcoes.vestido ? 0xf53516 : 0x1f3545);
    var sapatoE = pernaE.userData.sapato, sapatoD = pernaD.userData.sapato;
    /* quadril, cintura e peito com volume humano */
    g.add(elipsoide(0.46, corPerna, 0, 1.02, 0, 0.95, 0.62, 0.7));
    var torso = elipsoide(0.5, corCamisa, 0, 1.5, 0, 0.94, 1.06, 0.66);
    g.add(torso);
    g.add(elipsoide(0.47, corCamisa, 0, 1.78, 0.015, 0.98, 0.62, 0.68));
    g.add(cilindro(0.14, 0.17, 0.18, corPele, 0, 2.0, 0));
    var gola = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.045, 8, 20), mat(corCamisa));
    gola.rotation.x = Math.PI / 2; gola.position.y = 1.96; gola.scale.set(1, 0.72, 1);
    g.add(gola);
    var faixaRefletiva = cilindro(0.48, 0.5, 0.14, 0xf9da79, 0, 1.32, 0, 0xffc21c, 0.45);
    faixaRefletiva.scale.set(1, 1, 0.68);
    if (!opcoes.vestido) g.add(faixaRefletiva);
    var coleteMesh = null;
    if (opcoes.colete) {
      coleteMesh = elipsoide(0.56, opcoes.colete, 0, 1.58, 0.01, 0.9, 0.82, 0.68, opcoes.colete, 0.18);
      g.add(coleteMesh);
      [-0.18, 0.18].forEach(function (x) {
        g.add(caixa(0.09, 0.62, 0.035, 0xe5efc8, x, 1.58, 0.315, 0xfff8ec, 0.35));
      });
      g.add(caixa(0.66, 0.09, 0.035, 0xe5efc8, 0, 1.38, 0.315, 0xfff8ec, 0.35));
    }
    if (opcoes.vestido) {
      var saia = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.86, 1.05, 24, 1, true),
        matBrilho(opcoes.vestido, opcoes.vestido, 0.16, 0.62, 0.03));
      saia.position.y = 0.98; saia.scale.z = 0.82;
      g.add(saia);
      var cinto = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.05, 8, 24),
        matBrilho(0xf7c236, 0xe07b1f, 0.55, 0.32, 0.7));
      cinto.rotation.x = Math.PI / 2; cinto.position.y = 1.5; cinto.scale.set(1, 0.72, 1);
      g.add(cinto);
    }
    var bracoE = braco(-0.5), bracoD = braco(0.5);
    var maoE = bracoE.userData.mao, maoD = bracoD.userData.mao;
    /* v11 chibi: cabeca grande, olhos enormes brilhantes, bochechas rosas */
    var cabeca = elipsoide(0.46, corPele, 0, 2.34, 0, 0.92, 1.0, 0.95);
    g.add(cabeca);
    g.add(elipsoide(0.32, corPele, 0, 2.14, 0.1, 0.85, 0.72, 0.85));
    [-0.42, 0.42].forEach(function (x) {
      g.add(elipsoide(0.11, corPele, x, 2.34, 0, 0.42, 0.8, 0.62));
    });
    g.add(elipsoide(0.08, corPele, 0, 2.28, 0.44, 0.75, 1.0, 0.75));
    var olhos = [-0.165, 0.165].map(function (x) {
      g.add(elipsoide(0.098, 0xffffff, x, 2.42, 0.4, 1, 1.28, 0.5));
      var iris = elipsoide(0.06, 0x3a1c0a, x, 2.42, 0.445, 1, 1.25, 0.5);
      g.add(iris);
      g.add(esfera(0.03, 0x12081f, x, 2.42, 0.478));
      g.add(esfera(0.02, 0xffffff, x + 0.022, 2.465, 0.49, 0xffffff, 1.6));
      g.add(esfera(0.011, 0xffffff, x - 0.018, 2.395, 0.49, 0xffffff, 1.2));
      var sobrancelha = caixa(0.17, 0.04, 0.035, 0x3a1c0a, x, 2.6, 0.42);
      sobrancelha.rotation.z = x < 0 ? 0.12 : -0.12;
      g.add(sobrancelha);
      return iris;
    });
    [-0.27, 0.27].forEach(function (x) {
      var bochecha = elipsoide(0.11, 0xff8fa3, x, 2.24, 0.38, 1, 0.68, 0.4, 0xff5da2, 0.35);
      g.add(bochecha);
    });
    var sorriso = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.034, 8, 16, Math.PI),
      mat(0xc2183f));
    sorriso.position.set(0, 2.17, 0.44);
    sorriso.rotation.z = Math.PI;
    g.add(sorriso);
    /* cabelo com volume: couro cabeludo, ondas laterais e costas */
    var corCabelo = opcoes.cabelo || 0x4a2410;
    var cabeloGrupo = new THREE.Group();
    var topoCabelo = new THREE.Mesh(
      new THREE.SphereGeometry(0.49, 22, 14, 0, Math.PI * 2, 0, Math.PI / 1.72),
      matBrilho(corCabelo, 0x000000, 0, 0.58, 0.02));
    topoCabelo.position.set(0, 2.42, -0.03);
    topoCabelo.scale.set(0.95, 1.0, 1.0);
    cabeloGrupo.add(topoCabelo);
    var coque = elipsoide(0.23, corCabelo, 0, 2.62, -0.38, 1, 0.9, 0.9);
    cabeloGrupo.add(coque);
    var qtdOndas = opcoes.cabeloLongo ? 7 : 3;
    [-1, 1].forEach(function (lado) {
      for (var i = 0; i < qtdOndas; i++) {
        var onda = elipsoide(0.175 - i * 0.007,
          i % 2 ? corCabelo : 0x7a3b16,
          lado * (0.43 + Math.sin(i * 1.65) * 0.05),
          2.5 - i * 0.2, -0.08 + Math.cos(i * 1.65) * 0.05,
          0.78, 1.35, 0.82);
        cabeloGrupo.add(onda);
      }
    });
    if (opcoes.cabeloLongo) {
      for (var j = 0; j < 7; j++) {
        cabeloGrupo.add(elipsoide(0.23, j % 2 ? 0x7a3b16 : corCabelo,
          Math.sin(j * 2.05) * 0.27, 2.42 - j * 0.21, -0.42,
          1.18, 1.32, 0.68));
      }
      if (!opcoes.semTiara) {
        var tiara = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.04, 8, 24, Math.PI),
          matBrilho(0xf7c236, 0xe07b1f, 0.65, 0.3, 0.7));
        tiara.position.y = 2.54; tiara.rotation.z = 0.22;
        cabeloGrupo.add(tiara);
      }
    }
    g.add(cabeloGrupo);
    var capacete = null, abaCapacete = null;
    if (opcoes.capacete !== null && !opcoes.vestido) {
      capacete = new THREE.Mesh(
        new THREE.SphereGeometry(0.54, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2),
        matBrilho(corCapacete, corCapacete, 0.12, 0.3, 0.18));
      capacete.position.y = 2.46;
      capacete.scale.set(0.98, 0.9, 1.05);
      g.add(capacete);
      abaCapacete = cilindro(0.62, 0.65, 0.08, corCapacete, 0, 2.46, 0.015);
      abaCapacete.scale.set(0.96, 1, 1.08);
      g.add(abaCapacete);
      var crista = capsula(0.07, 0.56, corCapacete, 0, 2.94, 0);
      crista.rotation.x = Math.PI / 2;
      g.add(crista);
      coque.visible = false;
    }
    var chave = null;
    if (opcoes.chave) {
      chave = new THREE.Group();
      chave.add(cilindro(0.04, 0.05, 0.55, 0xafc0cc, 0, -0.2, 0, 0x7491a6, 0.3));
      var boca = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.052, 8, 16), mat(0xc7d8e6, 0x93aaba, 0.3));
      boca.position.y = -0.52;
      chave.add(boca);
      chave.position.set(0, -0.9, 0.1);
      chave.rotation.x = 0.6;
      bracoD.add(chave);
    }
    var sombra = sombraBlob(0.7, 0.72);
    g.add(sombra);
    g.userData = {
      pernaE: pernaE, pernaD: pernaD, bracoE: bracoE, bracoD: bracoD,
      sapatoE: sapatoE, sapatoD: sapatoD, maoE: maoE, maoD: maoD,
      cabeca: cabeca, olhos: olhos, coque: coque, cabeloGrupo: cabeloGrupo,
      chave: chave, torso: torso, coleteMesh: coleteMesh,
      faixaRefletiva: faixaRefletiva, sombra: sombra,
      camisaMeshes: [torso, bracoE.children[0], bracoD.children[0]],
      mochilaMesh: null, equip: null, equipAplicado: false,
      assinaturaEquip: '', alturaBase: 0, patineteAtivo: false,
      raridade: 0, popT: 1, piscada: Math.random() * 4,
      capaceteMesh: capacete, abaCapacete: abaCapacete,
      fase: Math.random() * 6.28, angulo: 0
    };
    return g;
  }
  /* cria (uma vez) todos os vestíveis escondidos; aplicar* só liga,
     recolore e escala — trocar equipamento nunca reconstrói a cena */
  function criarEquipamentosPessoa(g, comLuzReal) {
    var u = g.userData;
    if (u.equip) return u.equip;
    var brilhos = []; /* peças que ganham a cor da raridade máxima */
    function peca(pai, w, h, d, cor, x, y, z, emissivo, intensidade, ehBrilho) {
      var m = new THREE.Mesh(geoCaixa(w, h, d),
        matBrilho(cor, emissivo || 0, intensidade || 0, 0.38, 0.35));
      m.position.set(x, y, z);
      pai.add(m);
      if (ehBrilho) brilhos.push(m);
      return m;
    }
    /* mochila com aba, bolso, coração, garrafa e alcas no peito */
    var mochila = new THREE.Group();
    var mochilaCorpo = peca(mochila, 0.66, 0.84, 0.34, 0x8a5a33, 0, 0, 0);
    peca(mochila, 0.7, 0.3, 0.38, 0x6d3b1f, 0, 0.34, 0);
    peca(mochila, 0.44, 0.4, 0.1, 0xb07a45, 0, -0.12, -0.2);
    var coracaoMochila = esfera(0.13, 0xf8654b, 0, 0.08, -0.27, 0xf53516, 0.9);
    coracaoMochila.scale.set(1, 0.9, 0.45);
    mochila.add(coracaoMochila);
    var garrafa = cilindro(0.09, 0.09, 0.42, 0x55acd8, 0.42, -0.05, 0, 0x2690c6, 0.5);
    mochila.add(garrafa);
    var fecho = peca(mochila, 0.2, 0.12, 0.06, 0xf7c236, 0, 0.2, -0.22, 0xe07b1f, 0.6, true);
    mochila.position.set(0, 1.52, -0.44);
    mochila.visible = false;
    g.add(mochila);
    var alcas = new THREE.Group();
    [-0.24, 0.24].forEach(function (x) {
      peca(alcas, 0.13, 0.85, 0.06, 0x6d3b1f, x, 1.52, 0.26);
    });
    alcas.visible = false;
    g.add(alcas);
    /* botas / luvas / pernas do terno / faixas EPI: presos aos pivôs */
    function parPerna(criar) {
      var e = criar(-1), d = criar(1);
      u.pernaE.add(e); u.pernaD.add(d);
      return { e: e, d: d };
    }
    function parBraco(criar) {
      var e = criar(-1), d = criar(1);
      u.bracoE.add(e); u.bracoD.add(d);
      return { e: e, d: d };
    }
    var botas = parPerna(function () {
      var b = new THREE.Group();
      var corpo = peca(b, 0.4, 0.26, 0.62, 0xf7783f, 0, -0.9, 0.1);
      var cano = cilindro(0.21, 0.23, 0.34, 0xf7783f, 0, -0.68, -0.02);
      b.add(cano);
      peca(b, 0.43, 0.09, 0.66, 0x243e50, 0, -1.0, 0.1, 0x53bbde, 0.7, true); /* sola neon */
      b.userData = { corpo: corpo, cano: cano };
      b.visible = false;
      return b;
    });
    var luvas = parBraco(function () {
      var l = new THREE.Group();
      var mao = esfera(0.19, 0xf7c848, 0, -0.92, 0, 0xf6bc29, 0.3);
      l.add(mao);
      var punho = cilindro(0.17, 0.19, 0.22, 0x2b4a61, 0, -0.72, 0);
      l.add(punho);
      l.userData = { mao: mao };
      l.visible = false;
      return l;
    });
    /* lanterna do capacete: carcaça + lente + feixe; luz real só jogador */
    var lanterna = new THREE.Group();
    peca(lanterna, 0.2, 0.2, 0.24, 0x243e50, 0, 0, 0);
    var lenteMat = new THREE.MeshStandardMaterial({
      color: 0xfff8ec, emissive: 0xffd94d, emissiveIntensity: 0.15, roughness: 0.25
    });
    var lente = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 8), lenteMat);
    lente.position.set(0, 0, 0.14);
    lanterna.add(lente);
    var feixeMat = new THREE.MeshBasicMaterial({
      color: 0xefe6c8, transparent: true, opacity: 0,
      side: THREE.DoubleSide, depthWrite: false
    });
    var feixe = new THREE.Mesh(new THREE.ConeGeometry(1.15, 4.6, 14, 1, true), feixeMat);
    feixe.rotation.x = -Math.PI / 2 + 0.32; /* aponta p/ frente e p/ baixo */
    feixe.position.set(0, -0.72, 2.15);
    lanterna.add(feixe);
    var luzLanterna = null;
    if (comLuzReal) {
      luzLanterna = new THREE.PointLight(0xefe5c8, 0, 9, 1.6);
      luzLanterna.position.set(0, -0.2, 1.1);
      lanterna.add(luzLanterna);
    }
    lanterna.position.set(0.37, 2.8, 0.37);
    lanterna.visible = false;
    g.add(lanterna);
    /* faixa do capacete (nível>=2) na cor da raridade */
    var faixaCapacete = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.06, 8, 22),
      matBrilho(0xf7c236, 0xe07b1f, 0.7, 0.3, 0.6));
    faixaCapacete.rotation.x = Math.PI / 2;
    faixaCapacete.position.y = 2.58;
    faixaCapacete.visible = false;
    g.add(faixaCapacete);
    brilhos.push(faixaCapacete);
    /* exoesqueleto: coluna, ombros, cinto, pistões, núcleo, hastes nas pernas */
    var exo = new THREE.Group();
    peca(exo, 0.2, 1.05, 0.16, 0x2b4a61, 0, 1.52, -0.68);
    peca(exo, 1.15, 0.16, 0.16, 0x39627f, 0, 1.98, -0.55);
    peca(exo, 0.86, 0.2, 0.56, 0x2b4a61, 0, 1.02, 0);
    var nucleoExo = esfera(0.16, 0x53bbde, 0, 1.62, -0.8, 0x22a0d1, 1.6);
    exo.add(nucleoExo);
    brilhos.push(nucleoExo);
    var pistoes = new THREE.Group();
    [-0.42, 0.42].forEach(function (x) {
      var pistao = cilindro(0.07, 0.07, 0.95, 0xafc0cc, x, 1.5, -0.62, 0x7491a6, 0.5);
      pistoes.add(pistao);
      peca(pistoes, 0.14, 0.3, 0.14, 0xf7c848, x, 1.95, -0.62, 0xf6bc29, 0.6, true);
    });
    exo.add(pistoes);
    exo.visible = false;
    g.add(exo);
    var exoPernas = parPerna(function (lado) {
      var h = new THREE.Group();
      peca(h, 0.09, 0.85, 0.09, 0x447496, lado * 0.24, -0.45, -0.05);
      var junta = esfera(0.11, 0x53bbde, lado * 0.24, -0.48, -0.05, 0x22a0d1, 1.1);
      h.add(junta);
      brilhos.push(junta);
      h.visible = false;
      return h;
    });
    /* patinete elétrico sob os pés */
    var patinete = new THREE.Group();
    var deck = peca(patinete, 0.36, 0.09, 1.35, 0x243e50, 0, 0.2, 0.02);
    peca(patinete, 0.38, 0.045, 1.2, 0xf8654b, 0, 0.155, 0.02, 0xf53516, 0.9, true);
    var haste = cilindro(0.045, 0.045, 1.15, 0xafc0cc, 0, 0.72, 0.62, 0x7491a6, 0.5);
    haste.rotation.x = 0.3;
    patinete.add(haste);
    var guidao = cilindro(0.04, 0.04, 0.72, 0x2b4a61, 0, 1.24, 0.78);
    guidao.rotation.z = Math.PI / 2;
    patinete.add(guidao);
    [-0.36, 0.36].forEach(function (x) {
      patinete.add(esfera(0.07, 0xf8654b, x, 1.24, 0.78, 0xf53516, 0.7));
    });
    var rodasPatinete = [-0.55, 0.58].map(function (z) {
      var roda = cilindro(0.18, 0.18, 0.1, 0x0d313d, 0, 0.18, z);
      roda.rotation.z = Math.PI / 2;
      patinete.add(roda);
      var cubo = esfera(0.07, 0x53bbde, 0, 0.18, z, 0x22a0d1, 1.2);
      patinete.add(cubo);
      brilhos.push(cubo);
      return roda;
    });
    patinete.visible = false;
    g.add(patinete);
    /* terno de CEO: paletó, camisa, gravata rosa, lapelas, pin dourado */
    var terno = new THREE.Group();
    peca(terno, 0.86, 1.06, 0.54, 0x15546e, 0, 1.45, 0);
    peca(terno, 0.36, 0.82, 0.06, 0xfff8ec, 0, 1.52, 0.27);
    peca(terno, 0.14, 0.66, 0.05, 0xf8654b, 0, 1.44, 0.31, 0xf53516, 0.45);
    peca(terno, 0.18, 0.18, 0.06, 0xf53516, 0, 1.84, 0.31, 0xf8654b, 0.5);
    [-1, 1].forEach(function (lado) {
      var lapela = peca(terno, 0.2, 0.62, 0.05, 0x185e7d, lado * 0.27, 1.62, 0.28);
      lapela.rotation.z = lado * 0.28;
    });
    var pin = esfera(0.07, 0xf7c236, 0.3, 1.72, 0.3, 0xe07b1f, 1.1);
    terno.add(pin);
    brilhos.push(pin);
    /* uniforme de gerente sênior de manutenção: faixas refletivas,
       crachá de gerente e bolso de ferramentas (Sidney não é o CEO) */
    peca(terno, 0.9, 0.14, 0.58, 0xf9da79, 0, 1.22, 0, 0xffc21c, 0.75);
    [-0.3, 0.3].forEach(function (fx) {
      peca(terno, 0.13, 0.85, 0.05, 0xf9da79, fx, 1.55, 0.29, 0xffc21c, 0.65);
    });
    peca(terno, 0.24, 0.32, 0.05, 0xfff8ec, -0.3, 1.62, 0.3);
    peca(terno, 0.24, 0.1, 0.06, 0xf79034, -0.3, 1.72, 0.3, 0xf55a18, 0.7, true);
    terno.visible = false;
    g.add(terno);
    var ternoPernas = parPerna(function () {
      var t = new THREE.Group();
      peca(t, 0.34, 0.92, 0.38, 0x15546e, 0, -0.46, 0);
      var sapatoSocial = peca(t, 0.36, 0.16, 0.56, 0x0a2733, 0, -0.92, 0.1);
      sapatoSocial.material = matBrilho(0x0a2733, 0x000000, 0, 0.18, 0.4);
      t.visible = false;
      return t;
    });
    /* EPI brilhante: faixas refletivas que acendem à noite */
    var epiMat = new THREE.MeshStandardMaterial({
      color: 0xc0e84a, emissive: 0xb6e73e, emissiveIntensity: 0.35, roughness: 0.4
    });
    var epi = new THREE.Group();
    var faixaEpi = new THREE.Mesh(geoCaixa(0.86, 0.15, 0.54), epiMat);
    faixaEpi.position.y = 1.68;
    epi.add(faixaEpi);
    var faixaEpi2 = new THREE.Mesh(geoCaixa(0.86, 0.12, 0.54), epiMat);
    faixaEpi2.position.y = 1.18;
    epi.add(faixaEpi2);
    epi.visible = false;
    g.add(epi);
    var epiPernas = parPerna(function () {
      var f = new THREE.Mesh(geoCaixa(0.36, 0.13, 0.4), epiMat);
      f.position.y = -0.72;
      f.visible = false;
      return f;
    });
    /* cinto de ferramentas + crachá de curso (equipe) */
    var cintoFerramentas = new THREE.Group();
    peca(cintoFerramentas, 0.84, 0.18, 0.52, 0x7a4a22, 0, 1.0, 0);
    [-0.3, 0, 0.3].forEach(function (x) {
      peca(cintoFerramentas, 0.2, 0.26, 0.1, 0xb07a45, x, 0.92, 0.27);
    });
    peca(cintoFerramentas, 0.07, 0.4, 0.07, 0xf7c848, -0.44, 0.85, 0.1, 0xf6bc29, 0.6, true);
    cintoFerramentas.visible = false;
    g.add(cintoFerramentas);
    var cracha = new THREE.Group();
    peca(cracha, 0.24, 0.32, 0.05, 0xfff8ec, 0, 0, 0);
    peca(cracha, 0.24, 0.1, 0.06, 0x55acd8, 0, 0.1, 0, 0x2690c6, 0.7, true);
    var estrelaCracha = esfera(0.07, 0xf7c236, 0, -0.05, 0.05, 0xe07b1f, 1.0);
    cracha.add(estrelaCracha);
    brilhos.push(estrelaCracha);
    cracha.position.set(-0.26, 1.66, 0.28);
    cracha.visible = false;
    g.add(cracha);
    /* aura de raridade: anel no chão + faíscas orbitando (raro+) */
    var auraMat = new THREE.MeshBasicMaterial({
      color: 0x55acd8, transparent: true, opacity: 0,
      side: THREE.DoubleSide, depthWrite: false
    });
    var aura = new THREE.Group();
    var anelAura = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.78, 36), auraMat);
    anelAura.rotation.x = -Math.PI / 2;
    anelAura.position.y = 0.05;
    aura.add(anelAura);
    var faiscasAura = [];
    for (var fi = 0; fi < 3; fi++) {
      var faisca = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6),
        new THREE.MeshBasicMaterial({ color: 0xfff8ec, transparent: true, opacity: 0.9, depthWrite: false }));
      aura.add(faisca);
      faiscasAura.push(faisca);
    }
    aura.visible = false;
    g.add(aura);
    u.equip = {
      mochila: mochila, mochilaCorpo: mochilaCorpo, alcas: alcas,
      botas: botas, luvas: luvas,
      lanterna: lanterna, lenteMat: lenteMat, feixeMat: feixeMat,
      luzLanterna: luzLanterna, faixaCapacete: faixaCapacete,
      exo: exo, pistoes: pistoes, exoPernas: exoPernas,
      patinete: patinete, rodasPatinete: rodasPatinete, deckPatinete: deck,
      terno: terno, ternoPernas: ternoPernas,
      epi: epi, epiMat: epiMat, epiPernas: epiPernas,
      cintoFerramentas: cintoFerramentas, cracha: cracha,
      aura: aura, auraMat: auraMat, faiscasAura: faiscasAura,
      brilhos: brilhos, fecho: fecho
    };
    u.mochilaMesh = mochila;
    return u.equip;
  }
  function pintarBrilhosRaridade(eq, raridade) {
    var def = RARIDADES[raridade] || RARIDADES[0];
    eq.brilhos.forEach(function (mesh) {
      mesh.material = matBrilho(def.cor, def.cor, def.brilho, 0.28, 0.6);
    });
    eq.auraMat.color.setHex(def.cor);
    eq.faiscasAura.forEach(function (f) { f.material.color.setHex(def.cor); });
  }
  /* aplica o visual do jogador a partir de equipJogador (já normalizado);
     só mexe quando a assinatura muda, com pop elástico + faísca */
  function aplicarEquipamentosJogador() {
    if (!jogador) return;
    var eq = equipJogador;
    var assinatura = JSON.stringify(eq);
    if (assinatura === assinaturaEquipJogador && jogador.userData.equip) return;
    var primeira = !jogador.userData.equipAplicado;
    assinaturaEquipJogador = assinatura;
    var e = criarEquipamentosPessoa(jogador, true);
    var u = jogador.userData;
    u.equipAplicado = true;
    u.raridade = eq.raridade;
    pintarBrilhosRaridade(e, eq.raridade);
    /* mochila maior a cada nível (a carga também escala em atualizarPilhas) */
    e.mochilaCorpo.material = matBrilho(
      CORES_MOCHILA[Math.min(eq.mochila, CORES_MOCHILA.length - 1)],
      CORES_MOCHILA[Math.min(eq.mochila, CORES_MOCHILA.length - 1)], 0.18, 0.55, 0.1);
    u.mochilaNivel = eq.mochila;
    e.alcas.visible = eq.mochila > 0;
    /* botas coloridas por nível */
    var corBota = CORES_BOTAS[Math.min(Math.max(eq.botas - 1, 0), CORES_BOTAS.length - 1)];
    [e.botas.e, e.botas.d].forEach(function (b) {
      b.visible = eq.botas > 0;
      b.userData.corpo.material = matBrilho(corBota, corBota, 0.3, 0.35, 0.3);
      b.userData.cano.material = matBrilho(corBota, corBota, 0.3, 0.35, 0.3);
      b.scale.setScalar(1 + Math.min(eq.botas, 8) * 0.03);
    });
    u.sapatoE.visible = u.sapatoD.visible = eq.botas === 0;
    /* luvas */
    var corLuva = CORES_LUVAS[Math.min(Math.max(eq.luvas - 1, 0), CORES_LUVAS.length - 1)];
    [e.luvas.e, e.luvas.d].forEach(function (l) {
      l.visible = eq.luvas > 0;
      l.userData.mao.material = matBrilho(corLuva, corLuva, 0.35, 0.5, 0.15);
      l.scale.setScalar(1 + Math.min(eq.luvas, 6) * 0.04);
    });
    /* capacete evolui de cor; lanterna a partir do nível 1 */
    var corCap = CORES_CAPACETE_JOGADOR[Math.min(eq.capacete, CORES_CAPACETE_JOGADOR.length - 1)];
    if (u.capaceteMesh) {
      u.capaceteMesh.material = matBrilho(corCap, corCap, 0.22 + eq.capacete * 0.06, 0.32, 0.3);
      u.capaceteMesh.visible = true;
    }
    if (u.abaCapacete) {
      u.abaCapacete.material = matBrilho(corCap, corCap, 0.22, 0.32, 0.3);
      u.abaCapacete.visible = true;
    }
    e.faixaCapacete.visible = eq.capacete >= 2;
    e.lanterna.visible = eq.capacete > 0;
    e.lanterna.scale.setScalar(0.85 + Math.min(eq.capacete, 6) * 0.09);
    if (u.coque) u.coque.visible = false;
    /* exoesqueleto */
    e.exo.visible = eq.exoesqueleto > 0;
    e.pistoes.visible = eq.exoesqueleto >= 2;
    e.exo.scale.setScalar(0.92 + Math.min(eq.exoesqueleto, 5) * 0.05);
    e.exoPernas.e.visible = e.exoPernas.d.visible = eq.exoesqueleto > 0;
    /* patinete sob os pés */
    e.patinete.visible = eq.patinete > 0;
    e.deckPatinete.material = matBrilho(
      CORES_BOTAS[Math.min(Math.max(eq.patinete - 1, 0), CORES_BOTAS.length - 1)],
      CORES_BOTAS[Math.min(Math.max(eq.patinete - 1, 0), CORES_BOTAS.length - 1)],
      0.35, 0.3, 0.5);
    u.patineteAtivo = eq.patinete > 0;
    u.alturaBase = eq.patinete > 0 ? 0.26 : 0;
    /* uniforme de gerente sênior (campo jogador.ceo do contrato) */
    e.terno.visible = eq.ceo > 0;
    e.ternoPernas.e.visible = e.ternoPernas.d.visible = eq.ceo > 0;
    e.cintoFerramentas.visible = eq.ceo > 0;
    if (u.coleteMesh) u.coleteMesh.visible = eq.ceo === 0;
    if (u.faixaRefletiva) u.faixaRefletiva.visible = true;
    /* aura de raridade */
    e.aura.visible = eq.raridade >= 1;
    e.aura.scale.setScalar(1 + eq.raridade * 0.14);
    if (!primeira) {
      u.popT = 0;
      explodir(jogador.position.x, 2.2, jogador.position.z, 22, 2.2,
        RARIDADES[eq.raridade].cor);
    }
    atualizarPilhas(carregandoVisual, chapasVisual);
  }
  /* visual da equipe: maleta/tablet maiores, EPI brilhante, cinto de
     ferramentas, crachá de curso, patinete e aura — sobre a especialidade */
  function aplicarEquipamentosManutentor(ent) {
    if (!ent || !ent.grupo) return;
    var eq = normalizarEquipamentosManutentor(ent.equipamentos);
    ent.equipamentos = eq;
    var e = criarEquipamentosPessoa(ent.grupo, false);
    var u = ent.grupo.userData;
    var assinatura = JSON.stringify(eq);
    var mudou = assinatura !== u.assinaturaEquip;
    u.assinaturaEquip = assinatura;
    u.raridade = Math.max(eq.raridade, indiceRaridade(ent.raridade));
    pintarBrilhosRaridade(e, u.raridade);
    var ferramentaEsp = (ESPECIALIDADES[ent.especialidade] || {}).ferramenta;
    ent.maleta.visible = eq.maleta > 0 || ferramentaEsp === 'maleta';
    ent.maleta.scale.setScalar(1 + Math.min(eq.maleta, 8) * 0.07);
    ent.tablet.visible = eq.tablet > 0 || ferramentaEsp === 'tablet';
    ent.tablet.scale.setScalar(1 + Math.min(eq.tablet, 8) * 0.06);
    if (ent.tabletTelaMat) {
      ent.tabletTelaMat.emissiveIntensity = 0.75 + Math.min(eq.tablet, 8) * 0.13; /* Fase A: teto ~1.8 */
    }
    if (u.chave) u.chave.visible = eq.ferramentas > 0 || ferramentaEsp === 'chave';
    if (eq.ferramentas > 0 && u.chave) {
      u.chave.scale.setScalar(1 + Math.min(eq.ferramentas, 8) * 0.09);
      var corChave = eq.ferramentas >= 4 ? 0xf7c236 : 0xc7d8e6;
      u.chave.children.forEach(function (parte) {
        parte.material = matBrilho(corChave, corChave, 0.55, 0.25, 0.8);
      });
    }
    e.cintoFerramentas.visible = eq.ferramentas > 0;
    e.cracha.visible = eq.curso > 0;
    e.cracha.scale.setScalar(0.9 + Math.min(eq.curso, 8) * 0.07);
    e.epi.visible = eq.epi > 0;
    e.epiPernas.e.visible = e.epiPernas.d.visible = eq.epi > 0;
    e.epiMat.emissiveIntensity = 0.3 + Math.min(eq.epi, 8) * 0.16;
    e.lanterna.visible = eq.epi >= 2; /* lanterninha do EPI */
    e.lanterna.scale.setScalar(0.8);
    [e.luvas.e, e.luvas.d].forEach(function (l) {
      l.visible = eq.epi > 0;
      l.userData.mao.material = matBrilho(0xf7c848, 0xf6bc29, 0.35, 0.5, 0.15);
    });
    e.patinete.visible = eq.patinete > 0;
    u.patineteAtivo = eq.patinete > 0;
    u.alturaBase = eq.patinete > 0 ? 0.26 : 0;
    e.aura.visible = u.raridade >= 1;
    e.aura.scale.setScalar(1 + u.raridade * 0.14);
    if (mudou && u.equipAplicado) {
      u.popT = 0;
      explodir(ent.grupo.position.x, 2.2, ent.grupo.position.z, 16, 1.9,
        RARIDADES[u.raridade].cor);
    }
    u.equipAplicado = true;
  }
  function dispararGesto(g, tipo, duracao) {
    if (!g || !g.userData) return;
    g.userData.gestoTipo = tipo;
    g.userData.gestoT = 0;
    g.userData.gestoDur = duracao || 0.85;
  }
  function animarPessoa(g, andando, velocidade, dt, trabalhando) {
    var u = g.userData;
    if (andando) u.fase += dt * (velocidade || 3) * 2.1;
    var fatorMovimento = acessibilidade.reduzirAnimacoes ? 0.45 : 1;
    var correndo = andando && (velocidade || 0) > 4.25 && !u.patineteAtivo;
    var balanco = andando ? Math.sin(u.fase) * (correndo ? 1.02 : 0.72) * fatorMovimento : 0;
    var respiro = Math.sin(tempo * 2.1 + u.fase * 0.35) * fatorMovimento;
    /* piscada */
    u.piscada -= dt;
    if (u.piscada < -0.12) u.piscada = 2.2 + Math.random() * 2.6;
    var olhoAberto = u.piscada < 0 ? 0.12 : 1;
    if (u.olhos) u.olhos.forEach(function (olho) { olho.scale.y = olhoAberto; });
    if (u.patineteAtivo && andando && !trabalhando) {
      /* pose de patinete: um pé na frente, outro atrás, mãos no guidão */
      u.pernaE.rotation.x = suavizar(u.pernaE.rotation.x, 0.42 + Math.sin(u.fase) * 0.08, 10, dt);
      u.pernaD.rotation.x = suavizar(u.pernaD.rotation.x, -0.5 + Math.cos(u.fase) * 0.08, 10, dt);
      u.bracoE.rotation.x = suavizar(u.bracoE.rotation.x, -0.82, 10, dt);
      u.bracoD.rotation.x = suavizar(u.bracoD.rotation.x, -0.82, 10, dt);
      g.rotation.x = suavizar(g.rotation.x, 0, 8, dt); /* v16: mantém pés no plano do piso */
    } else if (trabalhando) { /* ferramenta: giro, martelada e apoio */
      u.pernaE.rotation.x = suavizar(u.pernaE.rotation.x, 0.24, 12, dt);
      u.pernaD.rotation.x = suavizar(u.pernaD.rotation.x, -0.3, 12, dt);
      u.bracoD.rotation.x = -1.18 + Math.sin(tempo * 9 + u.fase) * 0.58;
      u.bracoD.rotation.z = -0.18 + Math.cos(tempo * 9 + u.fase) * 0.24;
      u.bracoE.rotation.x = -0.72 + Math.cos(tempo * 9 + u.fase) * 0.18;
      u.bracoE.rotation.z = 0.28;
      if (u.torso) u.torso.rotation.y = Math.sin(tempo * 4.5 + u.fase) * 0.1;
      g.rotation.x = suavizar(g.rotation.x, 0, 8, dt); /* v16: inclinação só local, não desloca os pés */
    } else if (andando) {
      u.pernaE.rotation.x = balanco;
      u.pernaD.rotation.x = -balanco;
      u.bracoE.rotation.x = -balanco * (correndo ? 0.95 : 0.8);
      u.bracoD.rotation.x = balanco * (correndo ? 0.95 : 0.8);
      u.bracoE.rotation.z = suavizar(u.bracoE.rotation.z, correndo ? 0.34 : 0.12, 8, dt);
      u.bracoD.rotation.z = suavizar(u.bracoD.rotation.z, correndo ? -0.34 : -0.12, 8, dt);
      if (u.torso) u.torso.rotation.y = Math.sin(u.fase) * (correndo ? 0.13 : 0.07);
      g.rotation.x = suavizar(g.rotation.x, 0, 8, dt); /* v16: sem pitch global durante caminhada */
    } else {
      /* idle: respira, balança de leve, olha ao redor de vez em quando */
      u.pernaE.rotation.x = suavizar(u.pernaE.rotation.x, Math.sin(tempo * 0.9 + u.fase) * 0.05, 5, dt);
      u.pernaD.rotation.x = suavizar(u.pernaD.rotation.x, -Math.sin(tempo * 0.9 + u.fase) * 0.05, 5, dt);
      u.bracoE.rotation.x = suavizar(u.bracoE.rotation.x, respiro * 0.09, 5, dt);
      u.bracoD.rotation.x = suavizar(u.bracoD.rotation.x, -respiro * 0.09, 5, dt);
      u.bracoE.rotation.z = suavizar(u.bracoE.rotation.z, 0.1 + respiro * 0.025, 5, dt);
      u.bracoD.rotation.z = suavizar(u.bracoD.rotation.z, -0.1 - respiro * 0.025, 5, dt);
      if (u.torso) u.torso.rotation.y = Math.sin(tempo * 0.55 + u.fase) * 0.045;
      g.rotation.x = suavizar(g.rotation.x, 0, 8, dt); /* v16: idle não inclina a base */
    }
    /* gestos pontuais com easing: pegar, entregar, acenar, falar, comemorar */
    if (u.gestoTipo) {
      u.gestoT = (u.gestoT || 0) + dt;
      var gf = Math.min(1, u.gestoT / (u.gestoDur || 0.85));
      var ge = Math.sin(gf * Math.PI) * fatorMovimento;
      if (u.gestoTipo === 'pegar') {
        g.rotation.x += ge * 0.48;
        u.bracoE.rotation.x = -0.25 - ge * 0.75;
        u.bracoD.rotation.x = -0.25 - ge * 0.85;
        u.bracoE.rotation.z = 0.32; u.bracoD.rotation.z = -0.32;
      } else if (u.gestoTipo === 'entregar') {
        g.rotation.x += ge * 0.16;
        u.bracoE.rotation.x = -1.35 * ge;
        u.bracoD.rotation.x = -1.45 * ge;
        u.bracoE.rotation.z = 0.2; u.bracoD.rotation.z = -0.2;
      } else if (u.gestoTipo === 'acenar') {
        u.bracoD.rotation.x = -2.72 * ge;
        u.bracoD.rotation.z = (-0.42 + Math.sin(tempo * 10) * 0.34) * ge;
      } else if (u.gestoTipo === 'falar') {
        u.bracoE.rotation.x = (-0.72 + Math.sin(tempo * 6.2 + u.fase) * 0.38) * ge;
        u.bracoD.rotation.x = (-0.72 + Math.cos(tempo * 5.4 + u.fase) * 0.38) * ge;
        u.bracoE.rotation.z = 0.42 * ge; u.bracoD.rotation.z = -0.42 * ge;
        g.rotation.x += Math.sin(tempo * 5.8 + u.fase) * 0.035 * ge;
      } else if (u.gestoTipo === 'comemorar') {
        u.bracoE.rotation.x = -2.85 * ge;
        u.bracoD.rotation.x = -2.85 * ge;
        u.bracoE.rotation.z = 0.48 * ge; u.bracoD.rotation.z = -0.48 * ge;
      }
      if (gf >= 1) u.gestoTipo = null;
    }
    /* squash & stretch sutil + respiração do torso */
    var squash = andando
      ? 1 + Math.sin(u.fase * 2) * 0.022
      : 1 + respiro * 0.014;
    if (u.torso) u.torso.scale.set(0.84 / Math.sqrt(squash), 1.08 * squash, 0.58);
    if (u.cabeca) {
      u.cabeca.position.y = 2.3 + (andando ? Math.abs(Math.sin(u.fase)) * 0.035
        : respiro * 0.018);
    }
    /* pop elástico ao trocar equipamento / subir de nível */
    if (u.popT < 1 && acessibilidade.reduzirAnimacoes) {
      u.popT = 1;
      g.scale.set(1, 1, 1);
    }
    if (u.popT < 1) {
      u.popT = Math.min(1, u.popT + dt * 2.4);
      var pop = 0.9 + 0.1 * easeOutBack(u.popT);
      g.scale.set(pop, 0.94 + 0.06 * easeOutBack(u.popT), pop);
      if (u.popT >= 1) g.scale.set(1, 1, 1);
    }
    /* rodas do patinete + aura de raridade girando/pulsando */
    if (u.equip) {
      if (u.patineteAtivo && andando) {
        u.equip.rodasPatinete.forEach(function (roda) {
          roda.rotation.x += dt * (velocidade || 4) * 2.6;
        });
      }
      if (u.equip.aura.visible) {
        var pulsoAura = 0.32 + Math.sin(tempo * 3.4 + u.fase) * 0.14 + u.raridade * 0.1;
        u.equip.auraMat.opacity = pulsoAura;
        u.equip.faiscasAura.forEach(function (faisca, idx) {
          var ang = tempo * (1.6 + u.raridade * 0.35) + idx * 2.09 + u.fase;
          faisca.position.set(Math.cos(ang) * 0.72,
            0.35 + Math.abs(Math.sin(tempo * 2.6 + idx * 1.7)) * (0.7 + u.raridade * 0.35),
            Math.sin(ang) * 0.72);
        });
        if (u.raridade >= 3 && Math.random() < dt * 2.2) {
          explodir(g.position.x, 1.6, g.position.z, 3, 1.1, 0xf7c848);
        }
      }
      /* lanterninha do EPI acende à noite (a do jogador é no ambiente) */
      if (u.equip.lanterna.visible && !u.equip.luzLanterna) {
        u.equip.lenteMat.emissiveIntensity = 0.2 + noiteAtual * 1.6; /* Fase A: teto ~1.8 */
        u.equip.feixeMat.opacity = noiteAtual * 0.1;
      }
    }
    g.position.y = (u.alturaBase || 0) + (u.gestoTipo === 'comemorar' ? Math.sin(Math.min(1,(u.gestoT||0)/(u.gestoDur||1))*Math.PI)*0.34 : 0) + (andando
      ? Math.abs(Math.sin(u.fase)) * (u.patineteAtivo ? 0.035 : correndo ? 0.17 : 0.1)
      : Math.sin(tempo * 2 + u.fase) * 0.028);
    if (u.sombra) {
      var sombraEscala = andando ? 1 - Math.abs(Math.sin(u.fase)) * 0.12 : 1;
      u.sombra.scale.set(sombraEscala, sombraEscala, 1);
    }
  }

  /* ================= objetos da cena ================= */
  var jogador = null, pilhaCarregada = null, pilhaComponentes = null;
  var carregandoVisual = -1, chapasVisual = -1;
  var pecas = [], componentesChao = [], tokens = [];
  var bancada = null, marteloBancada = null, filaBancada = 0, timerBancada = 0;
  var anelBancada = null, anelInjetora = null, anelMesinha = null, anelBalcao = null, coracaoVenda = null;
  var injetora = null, alimentador = null, salaLimpa = null, testes = null;
  var roboSolda = null, roboMontagem = null, roboEmbalagem = null, roboTestes = null;
  var esteira = null, agv = null, balcaoGrupo = null, caixasPalete = [];
  var expansaoGrupo = null, linhaCompletaGrupo = null, fernandaGrupo = null, fumaca = [];
  var portoes = [], janelasMat = null, luzesGalpao = [], faixasLuzGalpao = [];
  var hologramaProxima = null, fundacaoProxima = null, rotuloProxima = null, rotuloProximaNome = '';
  var arvores = [], postes = [], nuvens = [], carrosRua = [], pocoas = [];
  var ceuDomo = null, solMesh = null, luaMesh = null, estrelas = null, luzSol = null, luzAmbiente = null;
  var chuva = null, chovendo = false, timerClima = 55, intensidadeChuva = 0;
  var setasFluxo = [], caminhoFluxo = [];
  var paineisSolares = [], cortinasLuz = [], zonasRobo = [];
  var lixeiraRefugo = null, refugoVoando = null;
  var bau = null, bauAtivo = false, placaNivel = null, placaNivelTexto = '', trofeuPrestigio = null, placaPrestigioTexto = '';
  var caminhaoUrgente = null, urgenteAtivo = false, giroflexUrgente = null, placaUrgente = null;
  var baseManutGrupo = null, empilhadeira = null, carroCliente = null, timerCliente = 26;
  var ravena = null, coracoes = [], timerRavenaBonus = 0;
  var npcs = [], manutentores = [];
  var particulas = null, particulasDados = [], fumacaEscura = null, fumacaDados = [];
  /* v8: polimento/beleza/longevidade/RPG */
  var chaoMesh = null, poeiraDourada = null, brilhosChao = [];
  var numerosFlutuantes = [], voosColetados = [], aneisFeedback = [];
  var fernandaNpc = null, timerFernanda = 38;
  var alasFuturas = {}, colisoresAlas = [], assinaturaAlas = '';
  var bossGrupo = null, bossAlvo = null, barraCarga = null;
  var veiculo = null, escritorio = null, trofeusMeshes = [];
  var cidadeMats = [], passaros = [];
  var estacaoAlvo = 'primavera';
  var fatorEstacao = { neve: 0, flores: 1, folhas: 0, sol: 0.4 };
  var nevePontos = null, folhasPontos = null, floresPrimavera = null, capasNeve = [];
  var acessibilidade = { reduzirAnimacoes: false, daltonismo: false };
  var timerComponente = 0, timerEsteira = 0, timerVenda = 0, timerAlimentador = 0;
  var timerEntrega = 0, timerEmbalagem = 0;
  var zoom = 1, zoomAlvo = 1;
  /* enquadramento atual/alvo (retrato abre FOV e afasta; ver
     enquadramentoCamera) — interpolados no atualizar() p/ não pular */
  var fovAlvoCamera = 50;
  var fatorDistanciaCamera = 1, fatorDistanciaAlvoCamera = 1;
  var colisoresAtivos = [];
  var colisorAgv = aabb(26.5, 6.5, 1.9, 2.5);
  var colisorEmpilhadeira = aabb(28.6, 3.5, 1.7, 2.3);
  var colisorCliente = aabb(0, 30, 2, 4); colisorCliente.ativo = false;
  var colisorUrgente = aabb(27.5, 13.2, 2.6, 5.4); colisorUrgente.ativo = false;
  var colisorBaseManut = aabb(POS.baseManutencao.x, POS.baseManutencao.z, 3.2, 2); colisorBaseManut.ativo = false;

  /* produto: dispositivo elegante rosa/roxo com tela e sensor */
  function dispositivo(escala, completo) {
    var g = new THREE.Group();
    g.add(caixa(0.95, 0.34, 0.72, 0xfff8ec, 0, 0.17, 0));                 /* base */
    var silicone = esfera(0.3, 0xf99e76, -0.22, 0.42, 0, 0xf8654b, 0.25); /* peça de silicone */
    silicone.scale.set(1.15, 0.62, 0.9);
    g.add(silicone);
    var placa = caixa(0.52, 0.07, 0.5, 0x279a26, 0.2, 0.4, 0, 0x35af33, 0.3); /* placa eletrônica */
    g.add(placa);
    g.add(caixa(0.2, 0.08, 0.2, 0x1d3342, 0.14, 0.47, -0.1));
    g.add(caixa(0.14, 0.08, 0.14, 0xf7c848, 0.34, 0.47, 0.14, 0xf6bc29, 0.5));
    var corCapa = (typeof corCapaProduto === 'function') ? corCapaProduto() : 0xf99e76;
    var capa = caixa(0.98, 0.3, 0.74, corCapa, 0, 0.52, 0, corCapa, 0.3);  /* capa por nível do produto */
    var tela = caixa(0.5, 0.06, 0.42, 0x0b2d3a, 0.08, 0.7, 0, 0x53bbde, 0.15); /* tela */
    var sensor = esfera(0.09, 0xf98268, -0.34, 0.7, 0, 0xf8654b, 0.8);
    capa.visible = !!completo; tela.visible = !!completo; sensor.visible = !!completo;
    g.add(capa); g.add(tela); g.add(sensor);
    g.scale.setScalar(escala || 1);
    g.userData = { silicone: silicone, placa: placa, capa: capa, tela: tela, sensor: sensor };
    return g;
  }
  function caixinhaProduto(escala) {
    var g = new THREE.Group();
    g.add(caixa(0.9, 0.72, 0.9, 0xfff8ec, 0, 0.36, 0));
    var corTampa = (typeof corCapaProduto === 'function') ? corCapaProduto() : 0xf99e76;
    g.add(caixa(0.94, 0.16, 0.94, corTampa, 0, 0.78, 0, corTampa, 0.35));
    g.add(caixa(0.92, 0.2, 0.92, 0x38e0c8, 0, 0.42, 0, 0x38c28a, 0.25));
    var coracao = esfera(0.16, 0xf8654b, 0, 0.95, 0, 0xf53516, 0.9);
    coracao.scale.set(1, 0.85, 0.55);
    g.add(coracao);
    g.scale.setScalar(escala || 1);
    return g;
  }
  function componenteMesh(escala) {
    var g = new THREE.Group();
    var rolo = cilindro(0.3, 0.3, 0.55, 0xffb08a, -0.2, 0.3, 0, 0xf99e76, 0.3);
    g.add(rolo);
    g.add(caixa(0.55, 0.12, 0.45, 0x279a26, 0.32, 0.18, 0.1, 0x35af33, 0.35));
    g.add(caixa(0.2, 0.16, 0.2, 0x1d3342, 0.32, 0.32, 0.1));
    g.scale.setScalar(escala || 1);
    return g;
  }
  function rotuloArea(texto, cor, x, z, y, escala) {
    var rot = rotulo(texto, cor, escala || 4.4);
    rot.position.set(x, y || 3.4, z);
    scene.add(rot);
    return rot;
  }

  /* ================= chão procedural (canvas) ================= */
  function construirChao() {
    var c = document.createElement('canvas'); c.width = 1536; c.height = 1056;
    var ctx = c.getContext('2d');
    var SX = 1536 / 64, SZ = 1056 / 44;
    function X(x) { return (x + 32) * SX; }
    function Z(z) { return (z + 22) * SZ; }
    function ret(x, z, w, d, cor) { ctx.fillStyle = cor; ctx.fillRect(X(x - w / 2), Z(z - d / 2), w * SX, d * SZ); }
    function borda(x, z, w, d, cor) {
      ctx.strokeStyle = cor; ctx.lineWidth = 7; ctx.setLineDash([16, 10]);
      ctx.strokeRect(X(x - w / 2), Z(z - d / 2), w * SX, d * SZ); ctx.setLineDash([]);
    }
    function seguranca(x, z, w, d) { /* faixa amarelo/preto ao redor da máquina */
      ctx.save();
      ctx.beginPath(); ctx.rect(X(x - w / 2), Z(z - d / 2), w * SX, d * SZ); ctx.clip();
      ctx.fillStyle = '#ffc21c'; ctx.fillRect(X(x - w / 2), Z(z - d / 2), w * SX, d * SZ);
      ctx.fillStyle = '#123a4a';
      for (var i = -d * 2; i < (w + d) * 2; i++) {
        ctx.beginPath();
        var px = X(x - w / 2) + i * 9;
        ctx.moveTo(px, Z(z + d / 2)); ctx.lineTo(px + 9, Z(z + d / 2));
        ctx.lineTo(px + 9 + d * SZ, Z(z - d / 2)); ctx.lineTo(px + d * SZ, Z(z - d / 2));
        ctx.fill();
      }
      ctx.restore();
      ret(x, z, w - 0.55, d - 0.55, '#9fd8f2');
    }
    ret(0, 0, 64, 44, '#4fc93f');                                  /* grama viva */
    /* xadrez de grama estilo tycoon: quadrados alternados mais claros */
    for (var qx = -32; qx < 32; qx += 4) {
      for (var qz = -22; qz < 22; qz += 4) {
        if (((qx + qz) / 4) % 2 === 0) ret(qx + 2, qz + 2, 4, 4, 'rgba(126,224,106,0.5)');
      }
    }
    for (var i = 0; i < 9000; i++) {
      ctx.fillStyle = ['rgba(38,154,38,0.4)','rgba(88,204,2,0.35)','rgba(160,240,110,0.3)','rgba(46,184,46,0.4)'][i % 4];
      var gx0 = Math.random() * 1536, gz0 = Math.random() * 1056;
      ctx.fillRect(gx0, gz0, 2, 5 + Math.random() * 5);
    }
    for (var mancha = 0; mancha < 90; mancha++) {
      ctx.fillStyle = mancha % 2 ? 'rgba(38,154,38,0.18)' : 'rgba(160,240,110,0.16)';
      ctx.beginPath();
      ctx.ellipse(Math.random() * 1536, Math.random() * 1056,
        24 + Math.random() * 70, 12 + Math.random() * 34, Math.random() * 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ret(5, -11.5, 40, 15, '#7fc7ea');                              /* concreto produção saturado v12 */
    ret(-23, -7, 16, 20, '#ffb84d');                               /* doca */
    ret(23, 6, 16, 20, '#b388ff');                                 /* expedição */
    ret(0, 6.5, 30, 21, '#ffd166');                                /* pátio central */
    ret(-23, 11.5, 16, 11, '#2b3a67');                             /* estacionamento */
    ret(0, 20, 64, 4.2, '#26355e');                                /* rua */
    ret(0, 17.4, 64, 1.1, '#ffb26b');                              /* calçada */
    /* flores pontilhando a grama das bordas */
    for (var flor = 0; flor < 260; flor++) {
      ctx.fillStyle = ['#ff5da2', '#ffc21c', '#ffffff', '#ff8fa3'][flor % 4];
      var flx = Math.random() * 1536, flz = Math.random() * 1056;
      ctx.beginPath(); ctx.arc(flx, flz, 3.2, 0, Math.PI * 2); ctx.fill();
    }
    /* grade sutil */
    ctx.strokeStyle = 'rgba(18,58,74,0.08)'; ctx.lineWidth = 1;
    for (var gx = -32; gx <= 32; gx += 2) { ctx.beginPath(); ctx.moveTo(X(gx), 0); ctx.lineTo(X(gx), 1056); ctx.stroke(); }
    for (var gz = -22; gz <= 22; gz += 2) { ctx.beginPath(); ctx.moveTo(0, Z(gz)); ctx.lineTo(1536, Z(gz)); ctx.stroke(); }
    /* vagas do estacionamento */
    ctx.strokeStyle = '#fff8ec'; ctx.lineWidth = 3;
    for (var v = 0; v < 6; v++) {
      var vx = -29.5 + v * 2.9;
      ctx.strokeRect(X(vx), Z(7.2), 2.6 * SX, 4.6 * SZ);
      ctx.strokeRect(X(vx), Z(12.6), 2.6 * SX, 4.2 * SZ);
    }
    /* faixas da rua */
    ctx.fillStyle = '#f7c848';
    for (var fx = -31; fx < 32; fx += 3.2) ctx.fillRect(X(fx), Z(19.95), 1.7 * SX, 0.16 * SZ);
    ctx.fillStyle = '#fff8ec';
    ctx.fillRect(X(-32), Z(18.15), 1536, 0.12 * SZ);
    ctx.fillRect(X(-32), Z(21.75), 1536, 0.12 * SZ);
    for (var px2 = -1.6; px2 < 1.8; px2 += 0.8) ctx.fillRect(X(px2), Z(18.4), 0.45 * SX, 3.2 * SZ); /* faixa de pedestre */
    /* áreas marcadas */
    borda(-23, -7, 15.4, 19.4, '#2bb7a1');
    borda(5, -11.5, 39.4, 14.4, '#f8654b');
    borda(23, 6, 15.4, 19.4, '#08bea7');
    borda(-23, 11.5, 15.4, 10.4, '#2bb7a1');
    /* faixas de segurança nos postos da linha */
    seguranca(POS.injetora.x, LINHA_Z, 4.6, 5.2);
    seguranca(-2.5, -12.8, 3.6, 5.4);
    seguranca(4, -12.4, 7.6, 7.8);
    seguranca(10.5, -12.6, 4.2, 5.6);
    seguranca(15.5, -12.8, 3.8, 5.4);
    seguranca(19.5, -4, 3, 16);
    seguranca(POS.palete.x, POS.palete.z, 3.4, 3.4);
    /* caminho de fluxo pintado doca -> produção -> expedição */
    ctx.strokeStyle = 'rgba(255,107,87,0.8)'; ctx.lineWidth = 9; ctx.setLineDash([16, 12]);
    ctx.beginPath();
    ctx.moveTo(X(-18), Z(-0.5)); ctx.lineTo(X(-12), Z(2.4)); ctx.lineTo(X(-8.5), Z(0.5));
    ctx.lineTo(X(-8.5), Z(-8.2)); ctx.lineTo(X(16), Z(-8.2)); ctx.lineTo(X(16.8), Z(0));
    ctx.lineTo(X(19), Z(5.4)); ctx.lineTo(X(23), Z(7.6));
    ctx.stroke(); ctx.setLineDash([]);
    /* detalhe v9: juntas do concreto, bueiros, canteiros, logo na entrada,
       ciclovia e vagas de acessibilidade pintadas */
    ctx.strokeStyle = 'rgba(18,58,74,0.16)'; ctx.lineWidth = 2;
    for (var jx2 = -30; jx2 <= 30; jx2 += 5) {
      ctx.beginPath(); ctx.moveTo(X(jx2), Z(-18)); ctx.lineTo(X(jx2), Z(16)); ctx.stroke();
    }
    for (var jz2 = -16; jz2 <= 15; jz2 += 5) {
      ctx.beginPath(); ctx.moveTo(X(-30), Z(jz2)); ctx.lineTo(X(30), Z(jz2)); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(55,60,75,0.75)';
    [[-18, -3], [8, 1], [20, 12], [-8, 14], [26, -6]].forEach(function (p) {
      ctx.fillRect(X(p[0] - 0.55), Z(p[1] - 0.35), 1.1 * SX, 0.7 * SZ);
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      for (var grade = 0; grade < 4; grade++) {
        ctx.fillRect(X(p[0] - 0.45) + grade * 5, Z(p[1] - 0.28), 2.5, 0.56 * SZ);
      }
      ctx.fillStyle = 'rgba(55,60,75,0.75)';
    });
    ret(0, 13.9, 7.5, 2.2, 'rgba(255,93,162,0.22)');
    ctx.fillStyle = 'rgba(233,30,60,0.92)';
    ctx.beginPath(); /* coração do logo no pátio da entrada */
    ctx.moveTo(X(0), Z(14.65));
    ctx.bezierCurveTo(X(-1.5), Z(13.5), X(-0.7), Z(12.95), X(0), Z(13.55));
    ctx.bezierCurveTo(X(0.7), Z(12.95), X(1.5), Z(13.5), X(0), Z(14.65));
    ctx.fill();
    ret(0, 16.55, 58, 0.75, 'rgba(0,191,166,0.85)'); /* ciclovia teal */
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (var bike = -27; bike < 28; bike += 6) {
      ctx.fillRect(X(bike), Z(16.48), 1.5 * SX, 0.13 * SZ);
    }
    ret(-19.2, 14.4, 2.6, 4.2, 'rgba(41,121,255,0.8)'); /* vaga acessível azul */
    ctx.strokeStyle = '#fff8ec'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(X(-19.2), Z(14.55), 13, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(X(-19.2), Z(14.35), 5, 0, Math.PI * 2); ctx.stroke();
    for (var grao = 0; grao < 6500; grao++) {
      var gy = Math.random() * 1056;
      ctx.fillStyle = gy > Z(17.8) ? 'rgba(255,255,255,0.10)' : 'rgba(45,50,65,0.12)';
      ctx.fillRect(Math.random() * 1536, gy, 2, 2);
    }
    ctx.strokeStyle = 'rgba(52,58,72,0.34)'; ctx.lineWidth = 2;
    for (var junta = -30; junta <= 30; junta += 2.5) {
      ctx.beginPath(); ctx.moveTo(X(junta), Z(16.85)); ctx.lineTo(X(junta), Z(17.95)); ctx.stroke();
    }
    var textura = new THREE.CanvasTexture(c);
    textura.anisotropy = 8;
    if (THREE.SRGBColorSpace !== undefined) textura.colorSpace = THREE.SRGBColorSpace;
    var chao = new THREE.Mesh(new THREE.PlaneGeometry(64, 44),
      new THREE.MeshStandardMaterial({ map: textura, roughness: 0.82, metalness: 0.0 }));
    chao.rotation.x = -Math.PI / 2;
    chao.receiveShadow = true;
    chaoMesh = chao;
    scene.add(chao);
    /* faixas molhadas/espelhadas: brilho barato que acende com chuva/noite */
    brilhosChao = [];
    [[-8.5, -1, 2.2, 13, 0], [4, -8.2, 26, 1.7, 0], [19.5, 0, 2.2, 15, 0],
     [0, 6.5, 18, 2, 0], [23, 7.6, 8, 1.8, 0], [-18, 1, 9, 1.8, 0.5]].forEach(function (f) {
      var brilho = new THREE.Mesh(new THREE.PlaneGeometry(f[2], f[3]),
        new THREE.MeshBasicMaterial({
          color: 0xc8e5ef, transparent: true, opacity: 0.05,
          depthWrite: false, blending: THREE.AdditiveBlending
        }));
      brilho.rotation.x = -Math.PI / 2;
      brilho.rotation.z = f[4] || 0;
      brilho.position.set(f[0], 0.035, f[1]);
      brilho.renderOrder = 1;
      scene.add(brilho);
      brilhosChao.push(brilho);
    });
    /* poças (aparecem na chuva) */
    pocoas = [];
    [[-18, 8], [-4, 10], [8, 4], [22, 12], [-26, 13], [14, 13], [-10, -3.4], [27, 7]].forEach(function (p) {
      var poca = new THREE.Mesh(new THREE.CircleGeometry(1 + Math.random() * 0.9, 18),
        new THREE.MeshBasicMaterial({ color: 0x90cee9, transparent: true, opacity: 0, depthWrite: false }));
      poca.rotation.x = -Math.PI / 2;
      poca.position.set(p[0], 0.045, p[1]);
      poca.scale.y = 0.62;
      scene.add(poca);
      pocoas.push(poca);
    });
    /* setas de fluxo andando/pulsando */
    setasFluxo = [];
    var matSeta = new THREE.MeshBasicMaterial({ color: 0xff6b57, transparent: true, opacity: 0.85, depthWrite: false });
    for (var s = 0; s < 14; s++) {
      var seta = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.95, 4), matSeta);
      seta.rotation.x = -Math.PI / 2;
      seta.position.y = 0.07;
      seta.scale.z = 0.25;
      scene.add(seta);
      setasFluxo.push(seta);
    }
    atualizarCaminhoFluxo();
  }
  function atualizarCaminhoFluxo() {
    caminhoFluxo = construido('galpao')
      ? [[-18, -0.5], [-12, 2.4], [-8.5, 0.5], [-8.5, -8.2], [16, -8.2], [16.8, 0], [19, 5.4], [23, 7.6]]
      : [[-18.6, 0.6], [-13.8, 1.4], [-10.2, 1.2], [-7.8, 1.2]]; /* fase 0: pilha -> bancada -> mesinha */
  }
  function pontoNoCaminho(caminho, t) {
    var total = 0, trechos = [];
    for (var i = 0; i < caminho.length - 1; i++) {
      var d = distancia(caminho[i][0], caminho[i][1], caminho[i + 1][0], caminho[i + 1][1]);
      trechos.push(d); total += d;
    }
    var alvo = ((t % 1) + 1) % 1 * total;
    for (var j = 0; j < trechos.length; j++) {
      if (alvo <= trechos[j] || j === trechos.length - 1) {
        var f = trechos[j] ? alvo / trechos[j] : 0;
        var a = caminho[j], b = caminho[j + 1];
        return { x: a[0] + (b[0] - a[0]) * f, z: a[1] + (b[1] - a[1]) * f, angulo: Math.atan2(b[0] - a[0], b[1] - a[1]) };
      }
      alvo -= trechos[j];
    }
    return { x: caminho[0][0], z: caminho[0][1], angulo: 0 };
  }

  /* ================= céu / clima / ambiente ================= */
  function construirCeu() {
    var c = document.createElement('canvas'); c.width = 16; c.height = 256;
    var ctx = c.getContext('2d');
    var grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, '#1e9bf0'); grad.addColorStop(0.42, '#4fc3f7'); grad.addColorStop(0.72, '#b3e5fc'); grad.addColorStop(1, '#fff3c4');
    ctx.fillStyle = grad; ctx.fillRect(0, 0, 16, 256);
    ceuDomo = new THREE.Mesh(new THREE.SphereGeometry(95, 20, 12),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), side: THREE.BackSide, fog: false, depthWrite: false }));
    scene.add(ceuDomo);
    solMesh = new THREE.Group();
    var discoSol = new THREE.Mesh(new THREE.CircleGeometry(4.9, 28),
      new THREE.MeshBasicMaterial({ color: 0xffd94d, fog: false, transparent: true, opacity: 0.95 }));
    solMesh.add(discoSol);
    var haloSol = new THREE.Mesh(new THREE.CircleGeometry(9.2, 28),
      new THREE.MeshBasicMaterial({
        color: 0xffcf4d, fog: false, transparent: true, opacity: 0.28,
        depthWrite: false, blending: THREE.AdditiveBlending
      }));
    haloSol.position.z = -0.4;
    solMesh.add(haloSol);
    solMesh.userData = { disco: discoSol, halo: haloSol };
    scene.add(solMesh);
    luaMesh = new THREE.Group();
    var discoLua = new THREE.Mesh(new THREE.CircleGeometry(2.8, 28),
      new THREE.MeshBasicMaterial({ color: 0xfff8ec, fog: false, transparent: true, opacity: 0 }));
    luaMesh.add(discoLua);
    var crateras = [];
    [[-0.9, 0.7, 0.55], [0.8, 0.3, 0.42], [-0.2, -0.9, 0.65], [1.1, -0.8, 0.34]].forEach(function (cr) {
      var cratera = new THREE.Mesh(new THREE.CircleGeometry(cr[2], 16),
        new THREE.MeshBasicMaterial({ color: 0xa2e1c2, fog: false, transparent: true, opacity: 0 }));
      cratera.position.set(cr[0], cr[1], 0.05);
      luaMesh.add(cratera);
      crateras.push(cratera);
    });
    luaMesh.userData = { disco: discoLua, crateras: crateras };
    scene.add(luaMesh);
    /* passarinhos desenhados cruzando o céu de dia */
    passaros = [];
    var canvasPassaro = document.createElement('canvas');
    canvasPassaro.width = 64; canvasPassaro.height = 32;
    var pctx = canvasPassaro.getContext('2d');
    pctx.strokeStyle = 'rgba(23,58,58,0.9)'; pctx.lineWidth = 5; pctx.lineCap = 'round';
    pctx.beginPath();
    pctx.moveTo(4, 22); pctx.quadraticCurveTo(20, 6, 32, 18);
    pctx.quadraticCurveTo(44, 6, 60, 22);
    pctx.stroke();
    var texPassaro = new THREE.CanvasTexture(canvasPassaro);
    for (var pb = 0; pb < 6; pb++) {
      var passaro = new THREE.Sprite(new THREE.SpriteMaterial({
        map: texPassaro, transparent: true, opacity: 0.85, fog: false, depthWrite: false
      }));
      passaro.scale.set(1.7, 0.85, 1);
      passaro.position.set(-45 + pb * 13, 21 + (pb % 3) * 2.2, -30 + (pb % 2) * 9);
      passaro.userData = { velocidade: 1.5 + (pb % 3) * 0.35, fase: pb * 1.3 };
      scene.add(passaro);
      passaros.push(passaro);
    }
    var posEstrelas = new Float32Array(220 * 3);
    for (var i = 0; i < 220; i++) {
      var a = Math.random() * Math.PI * 2, e = 0.25 + Math.random() * 1.2;
      posEstrelas[i * 3] = Math.cos(a) * Math.cos(e) * 88;
      posEstrelas[i * 3 + 1] = Math.sin(e) * 88;
      posEstrelas[i * 3 + 2] = Math.sin(a) * Math.cos(e) * 88;
    }
    var geoEstrelas = new THREE.BufferGeometry();
    geoEstrelas.setAttribute('position', new THREE.BufferAttribute(posEstrelas, 3));
    estrelas = new THREE.Points(geoEstrelas, new THREE.PointsMaterial({
      color: 0xfff8ec, size: 0.55, transparent: true, opacity: 0, fog: false, depthWrite: false
    }));
    scene.add(estrelas);
    nuvens = [];
    var matNuvem = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.42, transparent: true, opacity: 0.97, roughness: 0.9 });
    for (var n = 0; n < 8; n++) {
      var nuvem = new THREE.Group();
      for (var b = 0; b < 5; b++) {
        var bola = new THREE.Mesh(new THREE.SphereGeometry(1.55 + Math.random() * 1.35, 14, 10), matNuvem);
        bola.position.set(b * 1.75 - 3.5, Math.random() * 0.65 - Math.abs(b - 2) * 0.16,
          Math.random() * 0.9 - 0.45);
        bola.scale.y = 0.7;
        nuvem.add(bola);
      }
      var baseNuvem = new THREE.Mesh(new THREE.SphereGeometry(2.6, 12, 8), matNuvem);
      baseNuvem.position.y = -0.42;
      baseNuvem.scale.set(1.7, 0.44, 0.85);
      nuvem.add(baseNuvem);
      nuvem.position.set(-42 + n * 12 + Math.random() * 5, 24 + Math.random() * 6, -26 + Math.random() * 34);
      nuvem.userData = { velocidade: 0.35 + Math.random() * 0.4, mat: matNuvem };
      scene.add(nuvem);
      nuvens.push(nuvem);
    }
    /* chuva: pontos caindo ao redor do jogador */
    var totalChuva = 650;
    var posChuva = new Float32Array(totalChuva * 3);
    for (var r = 0; r < totalChuva; r++) {
      posChuva[r * 3] = (Math.random() - 0.5) * 46;
      posChuva[r * 3 + 1] = Math.random() * 22;
      posChuva[r * 3 + 2] = (Math.random() - 0.5) * 36;
    }
    var geoChuva = new THREE.BufferGeometry();
    geoChuva.setAttribute('position', new THREE.BufferAttribute(posChuva, 3));
    chuva = new THREE.Points(geoChuva, new THREE.PointsMaterial({
      color: 0x8fd8ff, size: 0.16, transparent: true, opacity: 0, depthWrite: false
    }));
    chuva.visible = false;
    scene.add(chuva);
  }
  var colisoresArvoresPostes = [];
  function construirNaturezaECerca() {
    arvores = []; postes = []; colisoresArvoresPostes = [];
    [[-29, -19.5], [-17, -20], [29.5, -19.5], [30.5, 14.5], [-30.5, 4.5],
     [-14.5, 15.8], [12, 15.8], [30.5, -5], [-30.5, -16], [26, -19.8]].forEach(function (p, idx) {
      var arvore = new THREE.Group();
      arvore.add(cilindro(0.15, 0.3, 2.0, 0x7a4520, 0, 1.0, 0));
      [-0.55, 0.1, 0.6].forEach(function (ang, bi) {
        var galho = cilindro(0.055, 0.1, 1.25, 0x7a4520, Math.sin(ang) * 0.42, 2.15, Math.cos(ang) * 0.2);
        galho.rotation.z = ang; galho.rotation.x = bi * 0.22 - 0.2;
        arvore.add(galho);
      });
      var copa = new THREE.Group();
      var cerejeira = idx % 3 === 0;
      var tonsCopa = cerejeira ? [0xff8fb8, 0xffb3d1, 0xff5da2, 0xffd1e3]
        : [0x2eb82e, 0x58cc02, 0x7ee06a, 0x35af33];
      /* v11: copa cartoon em camadas redondas (larga embaixo, topo fofo) */
      copa.add(elipsoide(1.25, tonsCopa[0], 0, 2.6, 0, 1.15, 0.85, 1.1));
      copa.add(elipsoide(1.0, tonsCopa[1], 0.25, 3.25, 0.1, 1.1, 0.9, 1.05));
      copa.add(elipsoide(0.72, tonsCopa[2], -0.1, 3.85, 0, 1.05, 0.95, 1.0));
      for (var folha = 0; folha < 6; folha++) {
        var af = folha * 1.05 + idx;
        copa.add(elipsoide(0.55, tonsCopa[folha % 4],
          Math.cos(af) * 1.05, 2.75 + (folha % 3) * 0.42,
          Math.sin(af) * 1.05, 1.05, 0.9, 1.0));
      }
      /* frutinhas/flores pontilhando a copa + capa de neve do inverno */
      for (var fruto = 0; fruto < 6; fruto++) {
        var angFruto = fruto * 1.13 + idx;
        copa.add(esfera(0.14, cerejeira ? 0xe91e63 : 0xff5722,
          Math.cos(angFruto) * 1.12, 2.35 + Math.sin(fruto * 2.2) * 0.55,
          Math.sin(angFruto) * 1.12, 0xf53516, 0.55));
      }
      var capaNeve = new THREE.Mesh(new THREE.SphereGeometry(1.18, 14, 8),
        new THREE.MeshStandardMaterial({
          color: 0xfff8ec, transparent: true, opacity: 0, roughness: 0.9
        }));
      capaNeve.position.y = 3.05;
      capaNeve.scale.set(1, 0.42, 1);
      capaNeve.visible = false;
      copa.add(capaNeve);
      capasNeve.push(capaNeve);
      arvore.add(copa);
      arvore.add(sombraBlob(1.35, 0.55));
      arvore.position.set(p[0], 0, p[1]);
      arvore.userData = { copa: copa, fase: Math.random() * 6.28 };
      scene.add(arvore);
      arvores.push(arvore);
      colisoresArvoresPostes.push(aabb(p[0], p[1], 0.7, 0.7));
    });
    [[-16, 5], [14, 5], [28, 7.5], [-28, 15.5], [8, 15.5], [-14.5, -3.6], [24.5, -4.2]].forEach(function (p) {
      var poste = new THREE.Group();
      poste.add(cilindro(0.08, 0.12, 4.4, 0x079f8d, 0, 2.2, 0));
      var lampadaMat = new THREE.MeshStandardMaterial({
        color: 0xfff8ec, emissive: 0xffe27a, emissiveIntensity: 0.25, roughness: 0.4
      });
      poste.add(caixa(0.72, 0.16, 0.72, 0x187f75, 0, 0.08, 0));
      var bracoPoste = caixa(0.09, 0.09, 0.85, 0x079f8d, 0, 4.42, 0.36);
      poste.add(bracoPoste);
      var lampada = new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 10), lampadaMat);
      lampada.position.set(0, 4.5, 0.72);
      poste.add(lampada);
      var chapeuPoste = cilindro(0.08, 0.46, 0.3, 0x187f75, 0, 4.86, 0.72);
      poste.add(chapeuPoste);
      var cone = new THREE.Mesh(new THREE.ConeGeometry(1.9, 4.3, 16, 1, true),
        new THREE.MeshBasicMaterial({ color: 0xffe27a, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }));
      cone.position.set(0, 2.35, 0.72);
      poste.add(cone);
      poste.position.set(p[0], 0, p[1]);
      poste.userData = { lampadaMat: lampadaMat, cone: cone, fase: Math.random() * 6.28 };
      scene.add(poste);
      postes.push(poste);
      colisoresArvoresPostes.push(aabb(p[0], p[1], 0.45, 0.45));
    });
    /* arbustos floridos, bancos e lixeiras do pátio */
    [[-17.5, 14.8], [16.5, 14.8], [-4.5, -3.8], [12.5, -3.8], [27.5, 3], [-28.5, -2]].forEach(function (p, idx) {
      var arbusto = new THREE.Group();
      arbusto.add(esfera(0.72, 0x35af33, 0, 0.55, 0, 0x279a26, 0.18));
      arbusto.add(esfera(0.52, 0x4dc842, 0.55, 0.42, 0.25, 0x35af33, 0.18));
      arbusto.add(esfera(0.48, 0x30a62c, -0.55, 0.4, -0.2, 0x279a26, 0.18));
      for (var fl = 0; fl < 7; fl++) {
        arbusto.add(esfera(0.11, CORES_PRODUTO[(fl + idx) % CORES_PRODUTO.length],
          Math.sin(fl * 2.4) * 0.68, 0.72 + Math.cos(fl * 1.9) * 0.28,
          Math.cos(fl * 2.4) * 0.68, CORES_PRODUTO[(fl + idx) % CORES_PRODUTO.length], 0.55));
      }
      arbusto.position.set(p[0], 0, p[1]);
      scene.add(arbusto);
    });
    [[-3.2, 14.6, 0], [7.5, 14.6, 0], [15, 1.8, Math.PI / 2], [-17, 6.8, Math.PI / 2]].forEach(function (p) {
      var banco = new THREE.Group();
      banco.add(caixa(2.1, 0.14, 0.62, 0xc97b2d, 0, 0.62, 0));
      banco.add(caixa(2.1, 0.55, 0.12, 0xb96a24, 0, 1.05, -0.32));
      [-0.85, 0.85].forEach(function (bx) {
        banco.add(caixa(0.14, 0.62, 0.55, 0x2b4a61, bx, 0.31, 0));
      });
      banco.position.set(p[0], 0, p[1]);
      banco.rotation.y = p[2];
      scene.add(banco);
      var lixeira = cilindro(0.34, 0.3, 0.85, 0x08bea7, p[0] + 1.5, 0.43, p[1] + 0.4, 0x07a891, 0.35);
      scene.add(lixeira);
    });
    /* cerca com portões: estacionamento (-22), entrada (0), expedição (24) */
    var matCerca = mat(0x42c890, 0x2bb7a1, 0.25);
    function trechoCerca(x1, z1, x2, z2) {
      var comp = distancia(x1, z1, x2, z2);
      var m = new THREE.Mesh(geoCaixa(comp, 0.14, 0.1), matCerca);
      m.position.set((x1 + x2) / 2, 1.05, (z1 + z2) / 2);
      m.rotation.y = -Math.atan2(z2 - z1, x2 - x1);
      scene.add(m);
      var m2 = m.clone(); m2.position.y = 0.55; scene.add(m2);
      var n = Math.max(2, Math.round(comp / 3.2));
      for (var i = 0; i <= n; i++) {
        scene.add(cilindro(0.06, 0.06, 1.25, 0x079f8d,
          x1 + (x2 - x1) * i / n, 0.62, z1 + (z2 - z1) * i / n));
      }
    }
    trechoCerca(-31.5, 17, -24.2, 17); trechoCerca(-19.8, 17, -2.2, 17);
    trechoCerca(2.2, 17, 21.8, 17); trechoCerca(26.2, 17, 31.5, 17);
    trechoCerca(-31.5, -21, -31.5, 17); trechoCerca(31.5, -21, 31.5, 17);
    trechoCerca(-31.5, -21, 31.5, -21);
    /* arco da entrada + placas de prestígio/nível */
    var arco = new THREE.Group();
    arco.add(caixa(0.35, 3.6, 0.35, 0x198177, -2.7, 1.8, 0, 0x38c28a, 0.4));
    arco.add(caixa(0.35, 3.6, 0.35, 0x198177, 2.7, 1.8, 0, 0x38c28a, 0.4));
    arco.add(caixa(6, 0.5, 0.4, 0xf99e76, 0, 3.75, 0, 0xf8654b, 0.55));
    var rotArco = rotulo('Fernanda Care', '#ffb08a', 5.6);
    rotArco.position.set(0, 4.6, 0);
    arco.add(rotArco);
    arco.position.set(POS.entrada.x, 0, 16.7);
    scene.add(arco);
    trofeuPrestigio = new THREE.Group();
    var taca = cilindro(0.42, 0.22, 0.7, 0xf7c848, 0, 1.55, 0, 0xf6bc29, 0.85);
    trofeuPrestigio.add(caixa(0.9, 1.1, 0.9, 0x16766b, 0, 0.55, 0, 0x198177, 0.4));
    trofeuPrestigio.add(taca);
    trofeuPrestigio.add(cilindro(0.09, 0.09, 0.45, 0xf7c236, 0, 1.05, 0, 0xe07b1f, 0.7));
    trofeuPrestigio.position.set(-3.6, 0, POS.entrada.z);
    trofeuPrestigio.visible = false;
    scene.add(trofeuPrestigio);
    placaNivel = new THREE.Group();
    placaNivel.add(caixa(0.9, 1.1, 0.9, 0x146962, 0, 0.55, 0, 0x187f73, 0.4));
    var estrela = esfera(0.42, 0xffcf4d, 0, 1.6, 0, 0xf6bc29, 1.0);
    estrela.scale.set(1, 1, 0.45);
    placaNivel.add(estrela);
    placaNivel.position.set(3.6, 0, POS.entrada.z);
    placaNivel.visible = false;
    scene.add(placaNivel);
  }
  function carro(cor, van, rotuloTexto) {
    var g = new THREE.Group();
    var comp = van ? 4.6 : 3.6, alt = van ? 1.9 : 0.85;
    var carroceria = elipsoide(1, cor, 0, 0.55 + alt / 2, 0, 0.92, alt / 2, comp / 2, cor, 0.05);
    carroceria.material = matBrilho(cor, cor, 0.05, 0.24, 0.55);
    g.add(carroceria);
    g.add(caixa(1.66, 0.34, comp - 0.55, 0x213848, 0, 0.48, 0));
    if (van) {
      var cabineVan = elipsoide(1, 0x246d86, 0, 1.28, comp / 2 - 0.48, 0.82, 0.55, 0.62, 0x69bcdd, 0.28);
      cabineVan.material = matBrilho(0x246d86, 0x69bcdd, 0.28, 0.12, 0.7);
      g.add(cabineVan);
      g.add(caixa(1.86, 0.34, comp - 1.35, 0xf8654b, 0, 1.72, -0.55, 0xf53516, 0.3));
      [-0.94, 0.94].forEach(function (lx) {
        g.add(caixa(0.035, 0.2, comp - 1.5, 0xf99e76, lx, 1.25, -0.55, 0xf8654b, 0.35));
      });
    } else {
      var cabine = elipsoide(1, 0x1e637c, 0, 1.32, -0.18, 0.8, 0.42, 1.02, 0x69bcdd, 0.25);
      cabine.material = matBrilho(0x1e637c, 0x69bcdd, 0.25, 0.1, 0.72);
      g.add(cabine);
    }
    [-0.62, 0.62].forEach(function (mx) {
      g.add(elipsoide(0.13, cor, mx * 1.55, van ? 1.32 : 1.18, comp / 2 - 0.85, 0.75, 0.62, 1));
    });
    var rodas = [];
    [[-0.85, comp / 2 - 0.75], [0.85, comp / 2 - 0.75], [-0.85, -comp / 2 + 0.75], [0.85, -comp / 2 + 0.75]].forEach(function (p) {
      var roda = new THREE.Group();
      var pneu = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.13, 10, 22), matBrilho(0x1c4d5c, 0, 0, 0.82, 0.05));
      pneu.rotation.y = Math.PI / 2;
      roda.add(pneu);
      var cuboRoda = cilindro(0.2, 0.2, 0.26, 0xb9c8d2, 0, 0, 0);
      cuboRoda.rotation.z = Math.PI / 2;
      roda.add(cuboRoda);
      roda.position.set(p[0], 0.4, p[1]);
      g.add(roda); rodas.push(roda);
    });
    var farois = [];
    [-0.58, 0.58].forEach(function (x) {
      var farolMat = new THREE.MeshStandardMaterial({ color: 0xfff8ec, emissive: 0xffd94d, emissiveIntensity: 0.5 });
      var farol = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), farolMat);
      farol.position.set(x, 0.85, comp / 2 + 0.03);
      g.add(farol);
      var feixe = new THREE.Mesh(new THREE.ConeGeometry(0.85, 4.6, 12, 1, true),
        new THREE.MeshBasicMaterial({ color: 0xefe6c8, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }));
      feixe.rotation.x = -Math.PI / 2.25;
      feixe.position.set(x, 0.75, comp / 2 + 2.2);
      g.add(feixe);
      farois.push({ mat: farolMat, feixe: feixe });
    });
    if (rotuloTexto) {
      var rot = rotulo(rotuloTexto, '#ffb08a', 3.4);
      rot.position.set(0, (van ? 3.1 : 2.5), 0);
      g.add(rot);
    }
    g.add(sombraBlob(1.5));
    g.userData = { rodas: rodas, farois: farois };
    return g;
  }
  var colisoresCarrosParados = [];
  function construirRuaEEstacionamento() {
    carrosRua = []; colisoresCarrosParados = [];
    var c1 = carro(0x2bb7a1, false); c1.position.set(-20, 0, 19.15); c1.rotation.y = Math.PI / 2;
    var c2 = carro(0xf8654b, true); c2.position.set(14, 0, 20.85); c2.rotation.y = -Math.PI / 2;
    scene.add(c1); scene.add(c2);
    carrosRua.push({ grupo: c1, dir: 1, velocidade: 7.5, faixa: 19.15 });
    carrosRua.push({ grupo: c2, dir: -1, velocidade: 6.4, faixa: 20.85 });
    /* carros parados nas vagas */
    [[-27.9, 9.4, 0x55acd8], [-22.1, 9.4, 0xf99e76], [17.5, 13.8, 0xfff8ec]].forEach(function (p) {
      var parado = carro(p[2], p[2] === 0xfff8ec, p[2] === 0xfff8ec ? 'CLÍNICA' : null);
      parado.position.set(p[0], 0, p[1]);
      parado.rotation.y = p[2] === 0xfff8ec ? Math.PI : 0;
      scene.add(parado);
      colisoresCarrosParados.push(aabb(p[0], p[1], 2, 4.4));
    });
    rotuloArea('ESTACIONAMENTO', '#7fe3ff', -23, 5.2, 3.2, 5);
    rotuloArea('DOCA', '#79d8a9', -23, -15.5, 4.2, 4.4);
    rotuloArea('EXPEDIÇÃO', '#77daae', 23, -3.4, 3.6, 5);
  }

  /* ================= fase 0: pilha, bancada, mesinha ================= */
  var pilhaGrupo = null, vanFornecedor = null, placaSemEntrega = null;
  function construirFaseZero() {
    /* pilha de componentes/silicone do fornecedor na doca */
    pilhaGrupo = new THREE.Group();
    for (var i = 0; i < 4; i++) {
      pilhaGrupo.add(caixa(1.5, 0.8, 1.2, i % 2 ? 0xffb08a : 0xa8e3c1,
        (i % 2 ? 0.85 : -0.85), 0.4 + Math.floor(i / 2) * 0.82, (i % 3 - 1) * 0.5));
    }
    for (var r = 0; r < 3; r++) {
      var rolo = cilindro(0.42, 0.42, 1.1, 0xf99e76, -0.2 + r * 0.55, 2.05, 0, 0xf8654b, 0.3);
      rolo.rotation.z = Math.PI / 2;
      pilhaGrupo.add(rolo);
    }
    pilhaGrupo.add(componenteMesh(1.3)).children;
    pilhaGrupo.children[pilhaGrupo.children.length - 1].position.set(0.4, 1.65, 0.7);
    var anelPilha = anelChao(1.9, 0x57ce9b, 0.8);
    anelPilha.position.set(0, 0.04, 2.6);
    pilhaGrupo.add(anelPilha);
    var rotPilha = rotulo('COMPONENTES', '#38e0c8', 4.2);
    rotPilha.position.set(0, 3.6, 0);
    pilhaGrupo.add(rotPilha);
    pilhaGrupo.position.set(POS.pilha.x, 0, POS.pilha.z);
    scene.add(pilhaGrupo);
    placaSemEntrega = rotulo('SEM ENTREGA', '#f98268', 4.6);
    placaSemEntrega.position.set(POS.pilha.x, 4.6, POS.pilha.z + 1);
    placaSemEntrega.visible = false;
    scene.add(placaSemEntrega);
    /* van do fornecedor */
    vanFornecedor = carro(0xc9eecb, true, 'FORNECEDOR');
    vanFornecedor.position.set(POS.caminhaoFornecedor.x, 0, POS.caminhaoFornecedor.z);
    vanFornecedor.rotation.y = 0.12;
    scene.add(vanFornecedor);
    /* bancada manual */
    bancada = new THREE.Group();
    bancada.add(caixa(2.8, 0.95, 1.3, 0x16766b, 0, 0.48, 0));
    bancada.add(caixa(3, 0.14, 1.45, 0xffb08a, 0, 1.02, 0, 0xf8654b, 0.3));
    var dispBancada = dispositivo(1.15, false);
    dispBancada.position.set(-0.55, 1.1, 0);
    bancada.add(dispBancada);
    bancada.add(componenteMesh(0.9)).children;
    bancada.children[bancada.children.length - 1].position.set(0.85, 1.1, 0.15);
    marteloBancada = new THREE.Group();
    marteloBancada.position.set(0.25, 1.75, -0.45);
    marteloBancada.add(cilindro(0.07, 0.07, 1.5, 0x079f8d, 0, 0, 0));
    var bracoMartelo = new THREE.Group();
    bracoMartelo.position.y = 0.75;
    bracoMartelo.add(caixa(1.15, 0.14, 0.14, 0x198177, -0.5, 0, 0.2));
    bracoMartelo.add(caixa(0.34, 0.34, 0.34, 0xf99e76, -1.05, -0.1, 0.45, 0xf8654b, 0.5));
    marteloBancada.add(bracoMartelo);
    marteloBancada.userData = { braco: bracoMartelo };
    bancada.add(marteloBancada);
    var rotBancada = rotulo('BANCADA MANUAL', '#ffb08a', 4);
    rotBancada.position.set(0, 3.1, 0);
    bancada.add(rotBancada);
    bancada.position.set(POS.bancada.x, 0, POS.bancada.z);
    scene.add(bancada);
    anelBancada = anelChao(1.7, 0xf99e76, 0.85);
    anelBancada.position.set(POS.bancada.x, 0.04, POS.bancada.z + 2.3);
    scene.add(anelBancada);
    /* mesinha de venda/recepção */
    var mesinha = new THREE.Group();
    mesinha.add(caixa(3, 1.1, 1.3, 0xfff8ec, 0, 0.55, 0));
    mesinha.add(caixa(3.2, 0.16, 1.5, 0xf8654b, 0, 1.18, 0, 0xf53516, 0.5));
    mesinha.add(caixa(0.85, 0.6, 0.1, 0x0b2d3a, -0.8, 1.65, -0.25, 0x53bbde, 0.9));
    mesinha.add(cilindro(0.22, 0.3, 0.45, 0x198177, 0.95, 1.5, 0));
    mesinha.add(esfera(0.42, 0x4dc842, 0.95, 2.0, 0, 0x35af33, 0.3));
    mesinha.add(caixinhaProduto(0.8)).children;
    mesinha.children[mesinha.children.length - 1].position.set(0.15, 1.26, 0.1);
    coracaoVenda = esfera(0.34, 0xf8654b, 0, 3.0, 0, 0xf53516, 1.1);
    coracaoVenda.scale.set(1, 0.9, 0.55);
    mesinha.add(coracaoVenda);
    var rotMesinha = rotulo('RECEPÇÃO · VENDA', '#ffb08a', 4.6);
    rotMesinha.position.set(0, 4.1, 0);
    mesinha.add(rotMesinha);
    mesinha.position.set(POS.mesinha.x, 0, POS.mesinha.z);
    scene.add(mesinha);
    anelMesinha = anelChao(1.9, 0x62e3a2, 0.9);
    anelMesinha.position.set(POS.mesinha.x, 0.04, POS.mesinha.z + 2.3);
    scene.add(anelMesinha);
  }

  /* ================= galpão =================
     Cada parede/telhado tem materiais próprios registrados no fade:
     dentro do galpão (ou com a parede entre câmera e personagem) eles
     ficam transparentes com transição suave; a colisão não muda. */
  var janelasMatsGalpao = [];
  function construirGalpao() {
    var g = new THREE.Group();
    janelasMatsGalpao = [];
    function matJanela() {
      var m = new THREE.MeshStandardMaterial({
        color: 0x7fe3ff, emissive: 0x54d8ff, emissiveIntensity: 0.4,
        roughness: 0.14, metalness: 0.05, transparent: true, opacity: 1, depthWrite: false
      });
      janelasMatsGalpao.push(m);
      return m;
    }
    function matsParede() {
      return {
        parede: materialFade(0xfff8ec),
        faixa: materialFade(0xff5a4e, 0xff6b57, 0.4),
        pilar: materialFade(0x00a896, 0x00bfa6, 0.3),
        janela: matJanela()
      };
    }
    var mats = {
      sul: matsParede(), norte: matsParede(),
      oeste: matsParede(), leste: matsParede(),
      telhado: {
        viga: materialFade(0x7c4dff, 0x9b6bff, 0.3),
        beiral: materialFade(0xff5a4e, 0xff6b57, 0.45),
        painel: materialFade(0x00c2d8, 0x00d2ff, 0.35, 0.62)
      }
    };
    mats.telhado.painel.side = THREE.DoubleSide;
    janelasMat = mats.sul.janela;
    var fadeSul = registrarParteFade('sul',
      [mats.sul.parede, mats.sul.faixa, mats.sul.pilar, mats.sul.janela]);
    registrarParteFade('norte',
      [mats.norte.parede, mats.norte.faixa, mats.norte.pilar, mats.norte.janela]);
    registrarParteFade('oeste', [mats.oeste.parede, mats.oeste.janela]);
    registrarParteFade('leste', [mats.leste.parede, mats.leste.janela]);
    registrarParteFade('telhado',
      [mats.telhado.viga, mats.telhado.beiral, mats.telhado.painel]);
    function parede(x, z, w, d, material, h) {
      var m = caixaComMaterial(w, h || 5.6, d, material, x, (h || 5.6) / 2, z);
      g.add(m);
      return m;
    }
    /* paredes: sul com 2 portões, oeste com abertura do alimentador */
    parede(-12, -5, 4, 0.35, mats.sul.parede);
    parede(5.65, -5, 25.3, 0.35, mats.sul.parede);
    parede(22.35, -5, 3.3, 0.35, mats.sul.parede);
    parede(-8.5, -5, 3, 0.35, mats.sul.parede, 1.4).position.y = 4.9;  /* verga portão oeste */
    parede(19.5, -5, 2.4, 0.35, mats.sul.parede, 1.4).position.y = 4.9; /* verga portão leste */
    parede(5, -18, 38.4, 0.35, mats.norte.parede);
    parede(-14, -15.4, 0.35, 5.2, mats.oeste.parede);
    parede(-14, -7.6, 0.35, 5.2, mats.oeste.parede);
    parede(-14, -11.5, 0.35, 2.6, mats.oeste.parede, 3.2).position.y = 4.0;
    parede(24, -11.5, 0.35, 13.4, mats.leste.parede);
    /* faixa rosa + pilares roxos */
    g.add(caixaComMaterial(38.4, 0.7, 0.42, mats.sul.faixa, 5, 5.25, -5));
    g.add(caixaComMaterial(38.4, 0.7, 0.42, mats.norte.faixa, 5, 5.25, -18));
    for (var px = -14; px <= 24; px += 6.33) {
      g.add(caixaComMaterial(0.45, 5.6, 0.5, mats.sul.pilar, px, 2.8, -5));
      g.add(caixaComMaterial(0.45, 5.6, 0.5, mats.norte.pilar, px, 2.8, -18));
    }
    /* janelas brilhando (somem junto com a parede delas) */
    function janela(x, y, z, w, rotY, material) {
      var j = new THREE.Mesh(geoCaixa(w, 1.5, 0.1), material);
      j.position.set(x, y, z); j.rotation.y = rotY || 0;
      g.add(j);
    }
    for (var jx = -11; jx <= 21; jx += 4) {
      janela(jx, 3.9, -17.78, 2.6, 0, mats.norte.janela);
      if (jx > -6 && jx < 17) janela(jx, 3.9, -4.78, 2.6, 0, mats.sul.janela);
    }
    for (var jz = -16; jz <= -7; jz += 3) {
      janela(-13.78, 3.9, jz, 2, Math.PI / 2, mats.oeste.janela);
      janela(23.78, 3.9, jz, 2, Math.PI / 2, mats.leste.janela);
    }
    /* telhado parcial: vigas + painéis translúcidos só na faixa norte;
       com o jogador dentro, vigas e painel somem no fade */
    for (var vx = -13; vx <= 23; vx += 4.5) {
      g.add(caixaComMaterial(0.28, 0.32, 13.4, mats.telhado.viga, vx, 5.85, -11.5));
    }
    var painel = new THREE.Mesh(geoCaixa(38.4, 0.12, 4.2), mats.telhado.painel);
    painel.position.set(5, 6.05, -16.1); painel.rotation.x = 0.1;
    g.add(painel);
    g.add(caixaComMaterial(38.6, 0.55, 0.65, mats.telhado.beiral, 5, 5.95, -5));
    /* aba inclinada coral do telhado miniatura (some no fade junto) */
    var abaTelhado = caixaComMaterial(38.6, 0.16, 2.6, mats.telhado.beiral, 5, 6.35, -6.1);
    abaTelhado.rotation.x = 0.42;
    g.add(abaTelhado);
    var abaTelhadoNorte = caixaComMaterial(38.6, 0.16, 2.6, mats.telhado.beiral, 5, 6.35, -16.9);
    abaTelhadoNorte.rotation.x = -0.42;
    g.add(abaTelhadoNorte);
    /* costuras de painel, rodapé escuro e letreiro da fachada */
    for (var costura = -13; costura <= 23; costura += 3.17) {
      g.add(caixaComMaterial(0.07, 5.55, 0.045, mats.sul.pilar, costura, 2.8, -4.79));
      g.add(caixaComMaterial(0.07, 5.55, 0.045, mats.norte.pilar, costura, 2.8, -18.21));
    }
    g.add(caixaComMaterial(38.5, 0.55, 0.46, mats.sul.pilar, 5, 0.28, -5));
    g.add(caixaComMaterial(38.5, 0.55, 0.46, mats.norte.pilar, 5, 0.28, -18));
    var canvasLetreiro = document.createElement('canvas');
    canvasLetreiro.width = 1024; canvasLetreiro.height = 192;
    var lctx = canvasLetreiro.getContext('2d');
    lctx.fillStyle = '#123a6b'; lctx.fillRect(0, 0, 1024, 192);
    lctx.strokeStyle = '#ffc21c'; lctx.lineWidth = 12; lctx.strokeRect(10, 10, 1004, 172);
    lctx.textAlign = 'center';
    lctx.fillStyle = '#ffffff';
    lctx.font = '900 96px -apple-system, system-ui, sans-serif';
    lctx.fillText('Fernanda Care', 512, 102);
    lctx.fillStyle = '#7fe3ff'; lctx.font = '700 34px system-ui, sans-serif';
    lctx.fillText('MEDICAL DEVICES · SWEDEN', 512, 156);
    var matLetreiro = new THREE.MeshStandardMaterial({
      map: new THREE.CanvasTexture(canvasLetreiro), emissive: 0xf8654b,
      emissiveMap: new THREE.CanvasTexture(canvasLetreiro), emissiveIntensity: 0.22,
      roughness: 0.42, transparent: true, depthWrite: false
    });
    fadeSul.materiais.push({ material: matLetreiro, base: 1 });
    var letreiro = new THREE.Mesh(new THREE.PlaneGeometry(13.5, 2.53), matLetreiro);
    letreiro.position.set(5, 4.55, -4.74);
    g.add(letreiro);
    var rot = rotulo('PRODUÇÃO · Fernanda Care', '#ffc21c', 8.5);
    rot.position.set(5, 7.3, -5);
    g.add(rot);
    /* detalhe v9: eletrocalha com cabos, painéis de comando com LEDs,
       placas de segurança e duto de ar no telhado (fade junto da parede) */
    var eletrocalha = caixaComMaterial(36, 0.22, 0.34, mats.sul.pilar, 5, 4.72, -5.45);
    g.add(eletrocalha);
    [-10, 0, 10, 20].forEach(function (cx) {
      var caboGalpao = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.06, 8, 16, Math.PI),
        matBrilho(0x243e50, 0x000000, 0, 0.6, 0.2));
      caboGalpao.position.set(cx, 4.15, -5.5);
      caboGalpao.rotation.z = Math.PI;
      g.add(caboGalpao);
      var painelComando = caixa(0.95, 1.35, 0.22, 0x2b4a61, cx + 1.4, 1.85, -5.42);
      g.add(painelComando);
      g.add(caixa(0.72, 0.5, 0.06, 0x0b2d3a, cx + 1.4, 2.12, -5.28, 0x53bbde, 0.95));
      for (var ledG = 0; ledG < 3; ledG++) {
        g.add(esfera(0.07, ledG === 1 ? 0xf7c848 : 0x62e3a2,
          cx + 1.12 + ledG * 0.28, 1.62, -5.28,
          ledG === 1 ? 0xf6bc29 : 0x27ca7b, 1.5));
      }
    });
    [[-12.5, 'USE EPI'], [14, 'LINHA 1'], [22.5, 'SAÍDA']].forEach(function (placaInfo) {
      var placaSeg = rotulo(placaInfo[1], '#f7c848', 2.5);
      placaSeg.position.set(placaInfo[0], 3.1, -4.62);
      g.add(placaSeg);
    });
    var duto = cilindro(0.55, 0.55, 30, 0xafc0cc, 5, 6.55, -14.5, 0x7491a6, 0.3);
    duto.rotation.z = Math.PI / 2;
    g.add(duto);
    [-6, 5, 16].forEach(function (dx) {
      g.add(caixa(1.6, 1.1, 1.6, 0x93aaba, dx, 6.5, -16.8, 0x4c83aa, 0.3)); /* ar-condicionado */
    });
    /* iluminação interna */
    luzesGalpao = []; faixasLuzGalpao = [];
    [-8, 4, 16].forEach(function (lx) {
      var faixaMat = new THREE.MeshStandardMaterial({
        color: 0xfff8ec, emissive: 0xfff0c9, emissiveIntensity: 0.7
      });
      var faixa = new THREE.Mesh(geoCaixa(4.6, 0.12, 0.5), faixaMat);
      faixa.position.set(lx, 5.45, LINHA_Z);
      g.add(faixa);
      faixasLuzGalpao.push(faixaMat);
    });
    [-4, 12].forEach(function (lx) {
      var luz = new THREE.PointLight(0xefdbc8, 0.35, 26);
      luz.position.set(lx, 5, LINHA_Z);
      g.add(luz);
      luzesGalpao.push(luz);
    });
    /* portões deslizantes (vidro e moldura somem com a parede sul) */
    portoes = [];
    function portao(x, largura, deslizaPara) {
      var painelG = new THREE.Group();
      var vidro = new THREE.Mesh(geoCaixa(largura, 4.1, 0.14),
        new THREE.MeshStandardMaterial({
          color: 0x38e0c8, transparent: true, opacity: 0.45,
          roughness: 0.3, depthWrite: false
        }));
      vidro.position.y = 2.05;
      painelG.add(vidro);
      fadeSul.materiais.push({ material: vidro.material, base: 0.45 });
      painelG.add(caixaComMaterial(largura, 0.3, 0.2, mats.sul.pilar, 0, 4.15, 0));
      painelG.add(caixaComMaterial(largura, 0.3, 0.2, mats.sul.pilar, 0, 0.15, 0));
      painelG.position.set(x, 0, -5);
      g.add(painelG);
      var entrada = {
        painel: painelG, fechado: x, aberto: deslizaPara, largura: largura,
        abertura: 0, colisor: aabb(x, -5, largura, 0.5)
      };
      portoes.push(entrada);
      return entrada;
    }
    portao(-8.5, 3, -11.4);
    portao(19.5, 2.4, 21.9);
    g.visible = false;
    scene.add(g);
    return g;
  }

  /* ================= construções da cadeia ================= */
  function registrar(id, grupo) {
    grupo.visible = false;
    scene.add(grupo);
    grupos[id] = grupo;
    return grupo;
  }
  function construirInjetora() {
    var g = new THREE.Group();
    g.add(caixa(3.2, 0.5, 3.6, 0x146962, 0, 0.25, 0));
    g.add(caixa(0.6, 3.2, 2.6, 0x198177, -1.25, 2.1, 0));
    g.add(caixa(0.6, 3.2, 2.6, 0x198177, 1.25, 2.1, 0));
    g.add(caixa(3.1, 0.8, 2.8, 0xf8654b, 0, 3.95, 0, 0xf53516, 0.4));
    var moldeE = caixa(0.55, 1.5, 1.7, 0xf99e76, -0.62, 1.55, 0, 0xf8654b, 0.55);
    var moldeD = caixa(0.55, 1.5, 1.7, 0xffb08a, 0.62, 1.55, 0, 0xf8775b, 0.55);
    g.add(moldeE); g.add(moldeD);
    var funil = cilindro(0.75, 0.3, 0.9, 0x38e0c8, -1.25, 4.15, 0, 0x38c28a, 0.35);
    g.add(funil);
    for (var i = 0; i < 5; i++) g.add(esfera(0.13, 0xf99e76, -1.25 + (Math.random() - 0.5) * 0.7, 4.55, (Math.random() - 0.5) * 0.7, 0xf8654b, 0.6));
    g.add(cilindro(0.16, 0.16, 1.6, 0x79d8a9, 1.25, 3.1, 0.9));
    /* mangueiras hidráulicas, painel HMI e placa da máquina */
    [-0.9, 0.9].forEach(function (hx) {
      var mangueira = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.075, 8, 18, Math.PI * 1.15),
        matBrilho(0x243e50, 0x000000, 0, 0.55, 0.25));
      mangueira.position.set(hx, 2.7, 1.28);
      mangueira.rotation.z = hx > 0 ? 2.5 : 0.65;
      g.add(mangueira);
    });
    g.add(caixa(0.95, 1.25, 0.18, 0x2b4a61, 1.72, 1.9, 1.35));
    g.add(caixa(0.78, 0.62, 0.06, 0x0b2d3a, 1.72, 2.14, 1.46, 0x53bbde, 1.05));
    for (var ledI = 0; ledI < 3; ledI++) {
      g.add(esfera(0.065, ledI === 2 ? 0xf7583a : 0x62e3a2,
        1.48 + ledI * 0.24, 1.66, 1.46, ledI === 2 ? 0xf53516 : 0x27ca7b, 1.5));
    }
    g.add(caixa(1.5, 0.42, 0.06, 0xfff8ec, 0, 0.78, 1.83, 0xf7c848, 0.55));
    g.add(sombraBlob(2.15, 0.55));
    var luzStatus = esfera(0.14, 0x62e3a2, 1.25, 4.55, 0.9, 0x27ca7b, 1.6);
    g.add(luzStatus);
    var rot = rotulo('INJETORA DE SILICONE', '#ffb08a', 5.2);
    rot.position.set(0, 5.6, 0);
    g.add(rot);
    g.position.set(POS.injetora.x, 0, LINHA_Z);
    g.userData = { moldeE: moldeE, moldeD: moldeD, luzStatus: luzStatus };
    anelInjetora = anelChao(1.9, 0xf99e76, 0.85);
    anelInjetora.position.set(POS.injetora.x, 0.04, -8.2);
    anelInjetora.visible = false;
    scene.add(anelInjetora);
    return registrar('injetora', g);
  }
  function esteiraVisual(comp, corTrilho) {
    var g = new THREE.Group();
    g.add(caixa(1.5, 0.2, comp, 0x21605b, 0, 0.76, 0));
    var coresRipa = [0x2b3a67, 0x3d4f9e, 0x2b3a67, 0x00a8c9];
    for (var ripa = 0; ripa < Math.round(comp / 0.55); ripa++) {
      g.add(caixa(1.42, 0.05, 0.3, coresRipa[ripa % coresRipa.length],
        0, 0.885, -comp / 2 + 0.3 + ripa * 0.55,
        coresRipa[ripa % coresRipa.length], 0.35));
    }
    [-0.78, 0.78].forEach(function (rx) {
      var trilho = cilindro(0.045, 0.045, comp, 0xb9c8d2, rx, 1.08, 0);
      trilho.rotation.x = Math.PI / 2;
      g.add(trilho);
    });
    g.add(caixa(0.14, 0.5, comp, corTrilho, -0.82, 0.85, 0, corTrilho, 0.55));
    g.add(caixa(0.14, 0.5, comp, corTrilho, 0.82, 0.85, 0, corTrilho, 0.55));
    /* faixa central brilhante + sensores fotoelétricos ao longo do trilho */
    g.add(caixa(0.2, 0.05, comp, 0xf9da79, 0, 0.88, 0, 0xffc21c, 0.65));
    for (var sensor = 0; sensor < Math.max(2, Math.round(comp / 4)); sensor++) {
      var sz = -comp / 2 + 1.4 + sensor * 4;
      if (sz > comp / 2 - 0.8) break;
      g.add(caixa(0.12, 0.55, 0.12, 0x243e50, -0.95, 1.05, sz));
      g.add(esfera(0.07, 0xf7583a, -0.88, 1.32, sz, 0xf53516, 1.6));
      g.add(esfera(0.07, 0x62e3a2, 0.88, 1.32, sz, 0x27ca7b, 1.2));
    }
    var roletes = [];
    var n = Math.max(3, Math.round(comp / 1.3));
    for (var i = 0; i < n; i++) {
      var z = -comp / 2 + (i + 0.5) * comp / n;
      var rolete = cilindro(0.16, 0.16, 1.4, 0x93aaba, 0, 0.58, z);
      rolete.rotation.z = Math.PI / 2;
      g.add(rolete); roletes.push(rolete);
      g.add(caixa(0.16, 0.6, 0.16, 0x079f8d, i % 2 ? 0.62 : -0.62, 0.3, z));
    }
    g.userData = { roletes: roletes, comp: comp };
    return g;
  }
  function construirEsteira() {
    var g = new THREE.Group();
    /* da saída da linha (19.5,-11.5, DENTRO do galpão) atravessando o
       portão leste até a expedição (z=3.5): antes ela começava em
       z=-7, quase toda fora, e de dentro do galpão não se via esteira */
    var belt = esteiraVisual(15, 0xf8654b);
    belt.position.set(19.5, 0, -4);
    g.add(belt);
    var caixas = [];
    for (var j = 0; j < 7; j++) {
      var cx = caixinhaProduto(1.05);
      cx.userData.t = j / 7;
      cx.position.set(19.5, 0.88, -11.5 + cx.userData.t * 15);
      g.add(cx); caixas.push(cx);
    }
    var rot = rotulo('ESTEIRA', '#ffb08a', 3.4);
    rot.position.set(19.5, 2.9, -8.2); /* trecho de dentro do galpão */
    g.add(rot);
    /* balcão da expedição (clínicas) */
    balcaoGrupo = new THREE.Group();
    balcaoGrupo.add(caixa(4.4, 1.25, 1.6, 0x16766b, 0, 0.62, 0));
    balcaoGrupo.add(caixa(4.6, 0.18, 1.8, 0xf99e76, 0, 1.32, 0, 0xf8654b, 0.6));
    balcaoGrupo.add(caixa(0.95, 0.65, 0.1, 0x0b2d3a, -1.3, 1.85, -0.3, 0x53bbde, 0.9));
    balcaoGrupo.add(caixinhaProduto(1.1)).children;
    balcaoGrupo.children[balcaoGrupo.children.length - 1].position.set(1.2, 1.41, 0);
    var rotBalcao = rotulo('EXPEDIÇÃO · CLÍNICAS', '#77daae', 5.4);
    rotBalcao.position.set(0, 3.6, 0);
    balcaoGrupo.add(rotBalcao);
    balcaoGrupo.position.set(POS.balcao.x, 0, POS.balcao.z);
    g.add(balcaoGrupo);
    anelBalcao = anelChao(2.1, 0x62e3a2, 0.9);
    anelBalcao.position.set(POS.balcao.x, 0.04, POS.balcao.z - 2.4);
    anelBalcao.visible = false;
    scene.add(anelBalcao);
    g.userData = { belt: belt, caixas: caixas };
    return registrar('esteira', g);
  }
  function construirAlimentador() {
    var g = new THREE.Group();
    var belt = esteiraVisual(6.6, 0x38c28a);
    belt.rotation.y = Math.PI / 2;
    belt.position.set(-13.7, 0, LINHA_Z);
    g.add(belt);
    g.add(caixa(1.5, 1.9, 1.7, 0x198177, -17.2, 0.95, LINHA_Z, 0x38c28a, 0.35));
    var funil = cilindro(0.8, 0.35, 0.8, 0xffb08a, -17.2, 2.3, LINHA_Z, 0xf8654b, 0.4);
    g.add(funil);
    var compAndando = componenteMesh(1.15);
    compAndando.position.set(-16.6, 0.9, LINHA_Z);
    g.add(compAndando);
    var rot = rotulo('ALIMENTADOR', '#38e0c8', 3.8);
    rot.position.set(-13.7, 3.1, LINHA_Z);
    g.add(rot);
    g.userData = { belt: belt, componente: compAndando };
    return registrar('alimentador', g);
  }
  function postoRobo(id, pos, cor, ferramenta, rotuloTexto, corRotulo, bancadaLinha) {
    var g = new THREE.Group();
    if (bancadaLinha) {
      g.add(caixa(2.4, 0.85, 1.9, 0x146962, pos.x, 0.43, LINHA_Z));
      g.add(caixa(2.5, 0.14, 2, 0x38e0c8, pos.x, 0.93, LINHA_Z, 0x38c28a, 0.35));
    }
    var robo = roboIndustrial(cor, ferramenta);
    robo.position.set(pos.x, 0, pos.z);
    robo.rotation.y = -Math.PI / 2; /* braço apontando pra linha (+z) */
    g.add(robo);
    var rot = rotulo(rotuloTexto, corRotulo, 4.6);
    rot.position.set(pos.x, 4.9, pos.z + 0.6);
    g.add(rot);
    g.userData = { robo: robo };
    registrar(id, g);
    return robo;
  }
  function construirSalaLimpa() {
    var g = new THREE.Group();
    var vidro = new THREE.MeshStandardMaterial({
      color: 0xc8efe9, transparent: true, opacity: 0.22, roughness: 0.15,
      metalness: 0.1, side: THREE.DoubleSide, depthWrite: false
    });
    var molduraSala = materialFade(0xf99e76, 0xf8654b, 0.5);
    var tetoSala = materialFade(0xfff8ec, 0xfff0c9, 0.55);
    registrarParteFade('salaLimpa', [
      { material: vidro, base: 0.22 }, molduraSala, tetoSala
    ]);
    function paredeVidro(x, z, w, d) {
      var m = new THREE.Mesh(geoCaixa(w, 3.8, d), vidro);
      m.position.set(x, 1.9, z);
      g.add(m);
      g.add(caixaComMaterial(w === 0.12 ? 0.2 : w, 0.22, d === 0.12 ? 0.2 : d,
        molduraSala, x, 3.9, z));
    }
    paredeVidro(0.8, -13.9, 0.12, 3.8); paredeVidro(0.8, -10.1, 0.12, 1.8);   /* oeste c/ passagem do token */
    paredeVidro(7.2, -13.9, 0.12, 3.8); paredeVidro(7.2, -10.1, 0.12, 1.8);   /* leste */
    paredeVidro(4, -15.8, 6.5, 0.12);                                          /* fundo */
    paredeVidro(3.2, -9.2, 4.8, 0.12); paredeVidro(7.0, -9.2, 0.5, 0.12);      /* frente c/ porta */
    g.add(caixa(6.6, 0.18, 6.9, 0xfff8ec, 4, 0.09, -12.5));
    g.add(caixaComMaterial(6.6, 0.22, 6.9, tetoSala, 4, 4.05, -12.5));
    var luz = new THREE.PointLight(0xfff8ec, 0.85, 15);
    luz.position.set(4, 3.6, -12.5);
    g.add(luz);
    /* fluxo de ar: pontinhos descendo */
    var totalAr = 90, posAr = new Float32Array(totalAr * 3);
    for (var i = 0; i < totalAr; i++) {
      posAr[i * 3] = 1.2 + Math.random() * 5.6;
      posAr[i * 3 + 1] = Math.random() * 3.8;
      posAr[i * 3 + 2] = -15.4 + Math.random() * 5.8;
    }
    var geoAr = new THREE.BufferGeometry();
    geoAr.setAttribute('position', new THREE.BufferAttribute(posAr, 3));
    var fluxoAr = new THREE.Points(geoAr, new THREE.PointsMaterial({
      color: 0xfff8ec, size: 0.09, transparent: true, opacity: 0.75, depthWrite: false
    }));
    g.add(fluxoAr);
    var rot = rotulo('SALA LIMPA', '#c8e5ef', 4.4);
    rot.position.set(4, 5.1, -9.2);
    g.add(rot);
    g.userData = { fluxoAr: fluxoAr, luz: luz };
    return registrar('salaLimpa', g);
  }
  function construirTestes() {
    var g = new THREE.Group();
    g.add(caixa(2.8, 0.9, 2.2, 0x146962, POS.testes.x, 0.45, LINHA_Z));
    g.add(caixa(2.9, 0.14, 2.3, 0x77daae, POS.testes.x, 0.97, LINHA_Z, 0x08bea7, 0.4));
    var robo = roboIndustrial(0x00bfa6, 'montagem');
    robo.position.set(POS.testes.x, 0, POS.testes.z);
    robo.rotation.y = -Math.PI / 2;
    g.add(robo);
    /* tela com gráfico de biofeedback */
    var c = document.createElement('canvas'); c.width = 256; c.height = 144;
    var textura = new THREE.CanvasTexture(c);
    var tela = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 1.4),
      new THREE.MeshBasicMaterial({ map: textura }));
    tela.position.set(POS.testes.x, 2.9, LINHA_Z - 1.65);
    g.add(tela);
    g.add(caixa(2.7, 1.6, 0.14, 0x243e50, POS.testes.x, 2.9, LINHA_Z - 1.76));
    g.add(caixa(0.18, 1.4, 0.18, 0x2b4a61, POS.testes.x, 1.6, LINHA_Z - 1.76));
    var rot = rotulo('TESTES E CALIBRAÇÃO', '#77daae', 5.2);
    rot.position.set(POS.testes.x, 4.7, LINHA_Z - 0.8);
    g.add(rot);
    /* lixeira de refugo */
    lixeiraRefugo = new THREE.Group();
    lixeiraRefugo.add(cilindro(0.55, 0.45, 1.1, 0xf53516, 0, 0.55, 0, 0xec270a, 0.35));
    lixeiraRefugo.add(cilindro(0.6, 0.6, 0.14, 0x2b4a61, 0, 1.15, 0));
    var rotRefugo = rotulo('REFUGO', '#f98268', 2.6);
    rotRefugo.position.set(0, 2.0, 0);
    lixeiraRefugo.add(rotRefugo);
    lixeiraRefugo.position.set(12.7, 0, -9.9);
    g.add(lixeiraRefugo);
    g.userData = { robo: robo, telaCanvas: c, telaCtx: c.getContext('2d'), telaTextura: textura, timerGrafico: 0 };
    return registrar('testesQualidade', g);
  }
  function construirEmbalagem() {
    var g = new THREE.Group();
    g.add(caixa(2.2, 0.85, 1.9, 0x16766b, 15.5, 0.43, LINHA_Z));
    g.add(caixa(2.3, 0.14, 2, 0xffb08a, 15.5, 0.93, LINHA_Z, 0xf8654b, 0.35));
    var robo = roboIndustrial(0xff5da2, 'garra');
    robo.position.set(POS.embalagem.x, 0, POS.embalagem.z);
    robo.rotation.y = -Math.PI / 2;
    g.add(robo);
    for (var i = 0; i < 3; i++) {
      var cx = caixinhaProduto(0.95);
      cx.position.set(14.6 + (i % 2) * 0.95, 1.0 + Math.floor(i / 2) * 0.8, LINHA_Z - 0.45);
      g.add(cx);
    }
    /* palete da expedição + caixas empilhadas */
    var palete = new THREE.Group();
    for (var p = 0; p < 5; p++) palete.add(caixa(2, 0.12, 0.3, 0xc97b2d, 0, 0.14, -0.8 + p * 0.4));
    palete.position.set(POS.palete.x, 0, POS.palete.z);
    g.add(palete);
    caixasPalete = [];
    for (var j = 0; j < 6; j++) {
      var caixaPalete = caixinhaProduto(1.05);
      caixaPalete.position.set(POS.palete.x + (j % 2 ? 0.5 : -0.5),
        0.2 + Math.floor(j / 2) * 0.88, POS.palete.z);
      caixaPalete.visible = false;
      g.add(caixaPalete);
      caixasPalete.push(caixaPalete);
    }
    var rot = rotulo('EMBALAGEM', '#ffb08a', 4.6);
    rot.position.set(15.5, 4.9, -14);
    g.add(rot);
    g.userData = { robo: robo };
    return registrar('roboEmbalagem', g);
  }
  function construirAgv() {
    var g = new THREE.Group();
    g.add(caixa(1.7, 0.42, 2.3, 0x198177, 0, 0.42, 0, 0x38c28a, 0.45));
    g.add(caixa(1.5, 0.16, 2.1, 0xffb08a, 0, 0.72, 0, 0xf8654b, 0.4));
    var rodasAgv = [];
    [[-0.8, -0.9], [0.8, -0.9], [-0.8, 0.9], [0.8, 0.9]].forEach(function (p) {
      var roda = cilindro(0.26, 0.26, 0.18, 0x0d313d, p[0], 0.26, p[1]);
      roda.rotation.z = Math.PI / 2;
      g.add(roda); rodasAgv.push(roda);
    });
    var lidar = cilindro(0.16, 0.16, 0.22, 0xf8654b, 0, 0.98, 1.0, 0xf53516, 1.3);
    g.add(lidar);
    var carga = new THREE.Group();
    for (var i = 0; i < 4; i++) {
      var cx = caixinhaProduto(0.95);
      cx.position.set(i % 2 ? 0.42 : -0.42, 0.8, i < 2 ? -0.45 : 0.45);
      carga.add(cx);
    }
    g.add(carga);
    var rot = rotulo('AGV', '#38e0c8', 2.8);
    rot.position.set(0, 3.0, 0);
    g.add(rot);
    g.position.set(26.5, 0, 6.5);
    g.userData = { carga: carga, lidar: lidar };
    registrar('agv', g);
    return {
      grupo: g, carga: carga, lidar: lidar, rodas: rodasAgv,
      rota: [{ x: 26.5, z: 6.5 }, { x: 25.2, z: 7.6 }, { x: 23, z: 7.6 }, { x: 25.2, z: 7.6 }],
      trecho: 0, espera: 0
    };
  }
  function construirExpansao() {
    var g = new THREE.Group();
    g.add(caixa(27, 0.3, 1.3, 0x146962, 7.5, 0.55, -16.6));
    g.add(caixa(27, 0.14, 0.14, 0xf99e76, 7.5, 0.95, -17.3, 0xf8654b, 0.6));
    var dispositivos = [];
    for (var i = 0; i < 8; i++) {
      var d = dispositivo(0.95, true);
      d.position.set(-5 + i * 3.4, 0.72, -16.6);
      d.userData.fase = i;
      g.add(d); dispositivos.push(d);
    }
    /* quadro PLC da expansão */
    var plc = new THREE.Group();
    plc.add(caixa(1.7, 3, 0.9, 0x135566, 0, 1.5, 0));
    plc.add(caixa(1.35, 1, 0.12, 0x0b2d3a, 0, 2.25, 0.5, 0x53bbde, 1));
    var leds = [];
    for (var l = 0; l < 8; l++) {
      var led = esfera(0.09, 0x62e3a2, -0.6 + (l % 4) * 0.4, 1.35 - Math.floor(l / 4) * 0.45, 0.5, 0x27ca7b, 1.5);
      plc.add(led); leds.push(led);
    }
    var rotPlc = rotulo('PLC', '#38e0c8', 3.2);
    rotPlc.position.set(0, 3.9, 0);
    plc.add(rotPlc);
    plc.position.set(22.6, 0, -16.6);
    g.add(plc);
    var rot = rotulo('2ª LINHA', '#ffb08a', 3.6);
    rot.position.set(7.5, 2.6, -16.6);
    g.add(rot);
    g.userData = { dispositivos: dispositivos, leds: leds };
    return registrar('expansao', g);
  }
  function construirLinhaCompleta() {
    var g = new THREE.Group();
    g.add(caixa(34, 0.3, 0.3, 0xf8654b, 5, 5.5, LINHA_Z, 0xf53516, 0.9));
    for (var i = 0; i < 7; i++) {
      var x = -11 + i * 5.3;
      g.add(caixa(0.24, 5.5, 0.24, 0x198177, x, 2.75, LINHA_Z - 2.2));
      g.add(esfera(0.17, 0xffb08a, x, 5.15, LINHA_Z, 0xf8654b, 1.7));
    }
    var rot = rotulo('LINHA COMPLETA', '#ffb08a', 6);
    rot.position.set(5, 6.8, LINHA_Z);
    g.add(rot);
    return registrar('linhaCompleta', g);
  }
  function construirFernandaCare() {
    var g = new THREE.Group();
    g.add(caixa(42, 6.4, 1.8, 0xfff8ec, 0, 3.2, 0));
    g.add(caixa(42.5, 0.6, 2.2, 0xf8654b, 0, 6.6, 0, 0xf53516, 0.65));
    for (var i = 0; i < 12; i++) {
      g.add(caixa(2.4, 3.6, 0.14, 0x135566, -18.5 + i * 3.35, 2.6, 0.95, 0x2bb7a1, 0.75));
    }
    var coracao = esfera(1.1, 0xf8654b, 0, 8.3, 0.6, 0xf53516, 1.2);
    coracao.scale.set(1, 0.9, 0.5);
    g.add(coracao);
    var rot = rotulo('Fernanda Care', '#ffb08a', 11);
    rot.position.set(0, 9.8, 0.8);
    g.add(rot);
    var rotSub = rotulo('bem-estar feminino', '#38e0c8', 5.5);
    rotSub.position.set(0, 7.6, 0.8);
    g.add(rotSub);
    /* jardim com flores e fonte */
    for (var f = 0; f < 26; f++) {
      var fx = -19 + f * 1.55, fz = 2.1 + (f % 2) * 0.7;
      g.add(esfera(0.3, CORES_PRODUTO[f % CORES_PRODUTO.length], fx, 0.42, fz, CORES_PRODUTO[f % CORES_PRODUTO.length], 0.4));
      g.add(cilindro(0.05, 0.05, 0.45, 0x35af33, fx, 0.2, fz));
    }
    g.add(cilindro(1.5, 1.7, 0.55, 0xa8e3c1, -14, 0.28, 2.6));
    g.add(cilindro(0.18, 0.3, 1.3, 0x198177, -14, 1.1, 2.6));
    fumaca = [];
    for (var j = 0; j < 8; j++) {
      var nevoa = new THREE.Mesh(new THREE.SphereGeometry(0.4, 10, 8),
        new THREE.MeshStandardMaterial({ color: 0xc8efe9, transparent: true, opacity: 0.3, roughness: 1 }));
      nevoa.userData = { t: j / 8 };
      g.add(nevoa);
      fumaca.push(nevoa);
    }
    g.position.set(4, 0, -20.2);
    g.userData = { coracao: coracao };
    return registrar('fernandaCare', g);
  }
  function construirHologramaProxima() {
    hologramaProxima = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1),
      new THREE.MeshBasicMaterial({ color: 0x53bbde, transparent: true, opacity: 0.14, wireframe: true }));
    hologramaProxima.visible = false;
    scene.add(hologramaProxima);
    fundacaoProxima = new THREE.Mesh(new THREE.BoxGeometry(1, 0.22, 1),
      new THREE.MeshBasicMaterial({ color: 0x53bbde, transparent: true, opacity: 0.3 }));
    fundacaoProxima.visible = false;
    scene.add(fundacaoProxima);
    rotuloProxima = null;
  }

  /* ================= segurança, solar, manutenção ================= */
  var placaSeguranca = null;
  function construirSeguranca() {
    zonasRobo = []; cortinasLuz = [];
    var alvos = [
      { id: 'roboSoldaPlaca', x: POS.soldaPlaca.x, z: POS.soldaPlaca.z },
      { id: 'roboMontagem', x: POS.montagem.x, z: POS.montagem.z },
      { id: 'testesQualidade', x: POS.testes.x, z: POS.testes.z },
      { id: 'roboEmbalagem', x: POS.embalagem.x, z: POS.embalagem.z }
    ];
    alvos.forEach(function (alvo) {
      var anel = anelChao(2.7, 0xf53516, 0.55);
      anel.position.set(alvo.x, 0.05, alvo.z);
      anel.visible = false;
      scene.add(anel);
      var cortina = new THREE.Group();
      var matFeixe = new THREE.MeshBasicMaterial({ color: 0xf8654b, transparent: true, opacity: 0.5, depthWrite: false });
      for (var i = 0; i < 12; i++) {
        var a = i / 12 * Math.PI * 2;
        var feixe = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.6, 6), matFeixe);
        feixe.position.set(Math.cos(a) * 2.7, 1.3, Math.sin(a) * 2.7);
        cortina.add(feixe);
        if (i % 3 === 0) cortina.add(cilindro(0.07, 0.09, 2.7, 0x2b4a61, Math.cos(a) * 2.7, 1.35, Math.sin(a) * 2.7));
      }
      var topo = new THREE.Mesh(new THREE.TorusGeometry(2.7, 0.045, 8, 40),
        new THREE.MeshBasicMaterial({ color: 0xf8654b, transparent: true, opacity: 0.7 }));
      topo.rotation.x = Math.PI / 2;
      topo.position.y = 2.62;
      cortina.add(topo);
      cortina.position.set(alvo.x, 0, alvo.z);
      cortina.visible = false;
      scene.add(cortina);
      zonasRobo.push({ id: alvo.id, x: alvo.x, z: alvo.z, raio: 2.7, anel: anel, cortina: cortina, jogadorDentro: false });
    });
    placaSeguranca = new THREE.Group();
    placaSeguranca.add(cilindro(0.06, 0.06, 2.2, 0x2b4a61, 0, 1.1, 0));
    placaSeguranca.add(caixa(1.5, 1.1, 0.1, 0xf7c848, 0, 2.2, 0, 0xf6bc29, 0.45));
    var rot = rotulo('ZONA DE ROBÔS', '#f7c848', 3.2);
    rot.position.set(0, 3.3, 0);
    placaSeguranca.add(rot);
    placaSeguranca.position.set(-4.6, 0, -6.2);
    placaSeguranca.visible = false;
    scene.add(placaSeguranca);
  }
  var solarMat = null, colisorSolar = aabb(27.5, -13.5, 5.5, 6);
  colisorSolar.ativo = false;
  function construirSolar() {
    paineisSolares = [];
    solarMat = new THREE.MeshStandardMaterial({
      color: 0x185d7c, emissive: 0x147699, emissiveIntensity: 0.25, roughness: 0.25, metalness: 0.5
    });
    function painel(x, y, z) {
      var g = new THREE.Group();
      var placa = new THREE.Mesh(geoCaixa(2.2, 0.1, 1.5), solarMat);
      placa.rotation.x = -0.42;
      placa.position.y = 0.55;
      g.add(placa);
      g.add(caixa(0.14, 0.8, 0.14, 0x447496, -0.8, 0.3, 0.3));
      g.add(caixa(0.14, 0.8, 0.14, 0x447496, 0.8, 0.3, 0.3));
      g.position.set(x, y, z);
      g.visible = false;
      scene.add(g);
      paineisSolares.push(g);
      return g;
    }
    /* usina no terreno (leste-norte) + telhado do galpão */
    for (var i = 0; i < 6; i++) painel(26 + (i % 2) * 2.7, 0, -16 + Math.floor(i / 2) * 2.4);
    for (var j = 0; j < 6; j++) painel(-9 + j * 5.4, 6.15, -16.2);
  }
  function construirBaseManutencao() {
    baseManutGrupo = new THREE.Group();
    baseManutGrupo.add(caixa(3.2, 2.3, 2, 0xfff0c9, 0, 1.15, 0));
    baseManutGrupo.add(caixa(3.4, 0.25, 2.2, 0xf79034, 0, 2.42, 0, 0xf66624, 0.5));
    baseManutGrupo.add(caixa(1.1, 1.6, 0.1, 0x2b4a61, -0.7, 0.95, 1.02));
    baseManutGrupo.add(caixa(1.2, 0.8, 0.1, 0x0b2d3a, 0.8, 1.5, 1.02, 0x53bbde, 0.7));
    var rot = rotulo('MANUTENÇÃO', '#f9d372', 3.6);
    rot.position.set(0, 3.4, 0.6);
    baseManutGrupo.add(rot);
    baseManutGrupo.position.set(POS.baseManutencao.x, 0, POS.baseManutencao.z);
    baseManutGrupo.visible = false;
    scene.add(baseManutGrupo);
  }

  /* ================= empilhadeira, clientes, urgente, baú ================= */
  function construirEmpilhadeira() {
    var g = new THREE.Group();
    g.add(caixa(1.3, 0.85, 2.1, 0xf6bc29, 0, 0.65, -0.2, 0xf67631, 0.3));
    g.add(caixa(1.25, 0.16, 1.3, 0x2b4a61, 0, 2.05, -0.45));
    [[-0.55, -1], [0.55, -1], [-0.55, 0.1], [0.55, 0.1]].forEach(function (p) {
      g.add(caixa(0.12, 1.5, 0.12, 0x2b4a61, p[0], 1.35, p[1]));
    });
    var rodasEmp = [];
    [[-0.62, 0.75], [0.62, 0.75], [-0.62, -1.05], [0.62, -1.05]].forEach(function (p) {
      var roda = cilindro(0.34, 0.34, 0.22, 0x0d313d, p[0], 0.34, p[1]);
      roda.rotation.z = Math.PI / 2;
      g.add(roda); rodasEmp.push(roda);
    });
    g.add(caixa(0.14, 2.7, 0.14, 0x243e50, -0.55, 1.45, 0.95));
    g.add(caixa(0.14, 2.7, 0.14, 0x243e50, 0.55, 1.45, 0.95));
    g.add(caixa(1.3, 0.18, 0.14, 0x243e50, 0, 2.8, 0.95));
    var garfos = new THREE.Group();
    garfos.add(caixa(0.16, 0.08, 1.5, 0x93aaba, -0.4, 0, 1.65));
    garfos.add(caixa(0.16, 0.08, 1.5, 0x93aaba, 0.4, 0, 1.65));
    var carga = new THREE.Group();
    for (var p = 0; p < 4; p++) carga.add(caixa(1.5, 0.1, 0.28, 0xc97b2d, 0, 0.1, 1.15 + p * 0.36));
    for (var i = 0; i < 4; i++) {
      var cx = caixinhaProduto(0.95);
      cx.position.set(i % 2 ? 0.42 : -0.42, 0.16, i < 2 ? 1.35 : 2.15);
      carga.add(cx);
    }
    garfos.add(carga);
    garfos.position.y = 0.18;
    g.add(garfos);
    var motorista = pessoa({ camisa: 0x67d3a4, capacete: 0xfff8ec });
    motorista.position.set(0, 0.55, -0.5);
    motorista.scale.setScalar(0.92);
    g.add(motorista);
    var rot = rotulo('EMPILHADEIRA', '#f9d372', 3);
    rot.position.set(0, 3.7, 0);
    g.add(rot);
    g.position.set(28.6, 0, 3.5);
    g.visible = false;
    scene.add(g);
    empilhadeira = {
      grupo: g, garfos: garfos, carga: carga, rodas: rodasEmp, motorista: motorista,
      rota: [{ x: 28.6, z: 3.5 }, { x: 28.6, z: 9.8 }, { x: 25.2, z: 12.4 }, { x: 28.6, z: 9.8 }],
      trecho: 0, espera: 1.2, alturaAlvo: 0.18
    };
  }
  function construirCliente() {
    var g = carro(0xfff8ec, true, 'CLÍNICA');
    g.visible = false;
    scene.add(g);
    carroCliente = { grupo: g, ativo: false, trecho: 0, espera: 0, caminho: [], saindo: false };
  }
  function construirUrgenteEBau() {
    caminhaoUrgente = carro(0xc9eecb, true, null);
    var giro = new THREE.Group();
    var luzR = esfera(0.2, 0xf53516, -0.45, 0, 0, 0xf53516, 2);
    var luzB = esfera(0.2, 0x329acf, 0.45, 0, 0, 0x329acf, 2);
    giro.add(luzR); giro.add(luzB);
    giro.add(caixa(1.3, 0.16, 0.4, 0x243e50, 0, -0.16, 0));
    giro.position.set(0, 2.85, 0.8);
    caminhaoUrgente.add(giro);
    placaUrgente = rotulo('PEDIDO URGENTE', '#f98268', 5.2);
    placaUrgente.position.set(0, 4.3, 0);
    caminhaoUrgente.add(placaUrgente);
    var anel = anelChao(2.6, 0xf53516, 0.85);
    anel.position.set(0, 0.05, 3.6);
    caminhaoUrgente.add(anel);
    caminhaoUrgente.position.set(27.5, 0, 13.2);
    caminhaoUrgente.rotation.y = Math.PI;
    caminhaoUrgente.visible = false;
    caminhaoUrgente.userData.giro = giro;
    caminhaoUrgente.userData.luzR = luzR;
    caminhaoUrgente.userData.luzB = luzB;
    scene.add(caminhaoUrgente);
    /* baú de recompensa dourado */
    bau = new THREE.Group();
    bau.add(caixa(1.5, 0.85, 1.05, 0xa85e1f, 0, 0.43, 0));
    var tampaPivo = new THREE.Group();
    tampaPivo.position.set(0, 0.88, -0.52);
    var tampa = cilindro(0.55, 0.55, 1.5, 0xb96a24, 0, 0, 0.52);
    tampa.rotation.z = Math.PI / 2;
    tampaPivo.add(tampa);
    tampaPivo.add(caixa(1.56, 0.18, 0.16, 0xf7c848, 0, 0.08, 1.02, 0xf6bc29, 0.9));
    bau.add(tampaPivo);
    bau.add(caixa(1.56, 0.2, 1.1, 0xf7c848, 0, 0.62, 0, 0xf6bc29, 0.9));
    bau.add(caixa(0.3, 0.42, 0.14, 0xf7c848, 0, 0.72, 0.56, 0xe07b1f, 1.2));
    var gemasBau = new THREE.Group();
    for (var i = 0; i < 9; i++) {
      var gema = esfera(0.13 + (i % 3) * 0.025, CORES_PRODUTO[i % CORES_PRODUTO.length],
        -0.52 + (i % 5) * 0.26, 0.92 + Math.floor(i / 5) * 0.2,
        (i % 2 ? 0.2 : -0.16), CORES_PRODUTO[i % CORES_PRODUTO.length], 1.1);
      gema.scale.y = 1.35;
      gemasBau.add(gema);
    }
    gemasBau.scale.setScalar(0.01);
    bau.add(gemasBau);
    bau.userData = { tampaPivo: tampaPivo, gemas: gemasBau, abertura: 0 };
    var rotBau = rotulo('RECOMPENSA', '#ffcf4d', 3.6);
    rotBau.position.set(0, 2.5, 0);
    bau.add(rotBau);
    bau.add(anelChao(1.5, 0xf7c848, 0.9));
    bau.position.set(20.6, 0, 8.6);
    bau.visible = false;
    scene.add(bau);
  }
  var colisorBau = aabb(20.6, 8.6, 1.7, 1.3); colisorBau.ativo = false;
  var colisorPilhasExpedicao = aabb(30.1, -1.8, 1.7, 13); colisorPilhasExpedicao.ativo = false;
  var colisorPD = aabb(-23.5, -18.6, 6.7, 3.6); colisorPD.ativo = false;

  /* ================= Ravena, a mascote ================= */
  function texturaCoracao() {
    var c = document.createElement('canvas'); c.width = 64; c.height = 64;
    var ctx = c.getContext('2d');
    ctx.fillStyle = '#f8654b';
    ctx.beginPath();
    ctx.moveTo(32, 56);
    ctx.bezierCurveTo(2, 32, 8, 6, 24, 8);
    ctx.bezierCurveTo(30, 9, 32, 14, 32, 18);
    ctx.bezierCurveTo(32, 14, 34, 9, 40, 8);
    ctx.bezierCurveTo(56, 6, 62, 32, 32, 56);
    ctx.fill();
    return new THREE.CanvasTexture(c);
  }
  function construirRavena() {
    /* Ravena: American Bully "blue" (cinza-azulada) de peito branco —
       corpo baixo e musculoso, cabeça grande, focinho curto e largo,
       mandíbula marcada, orelhas caídas/curtas, patas grossas e curtas.
       Pivôs (corpo/cabeça/rabo/orelhas/patas) são os da animação atual. */
    var CINZA = 0x8d9bb5, CINZA_ESCURO = 0x5f6f8c, CINZA_CLARO = 0xb9c6da;
    var BRANCO = 0xfff8ec;
    var g = new THREE.Group();
    var corpo = new THREE.Group();
    function bola(r, cor, x, y, z, sx, sy, sz) {
      var m = esfera(r, cor, x, y, z);
      m.scale.set(sx || 1, sy || 1, sz || 1);
      corpo.add(m);
      return m;
    }
    /* tronco robusto e baixo + peito largo */
    bola(0.55, CINZA, 0, 0.58, -0.05, 1.0, 0.82, 1.3);
    bola(0.48, CINZA, 0, 0.58, 0.36, 1.08, 0.95, 0.9);
    /* peito branco bem marcado + barriga branca */
    bola(0.4, BRANCO, 0, 0.48, 0.6, 0.8, 0.98, 0.78);
    bola(0.42, BRANCO, 0, 0.36, 0.02, 0.74, 0.62, 1.3);
    /* ombros e coxas musculosos */
    [-1, 1].forEach(function (lado) {
      bola(0.3, CINZA, lado * 0.44, 0.56, 0.38, 0.78, 1.05, 1.1);
      bola(0.35, CINZA, lado * 0.45, 0.58, -0.44, 0.82, 1.08, 1.18);
    });
    /* pescoço grosso */
    var pescoco = cilindro(0.34, 0.44, 0.5, CINZA, 0, 0.84, 0.6);
    pescoco.rotation.x = 0.65;
    corpo.add(pescoco);
    bola(0.26, BRANCO, 0, 0.72, 0.78, 0.8, 0.9, 0.7); /* garganta branca */
    /* cabeça grande */
    var cabeca = new THREE.Group();
    cabeca.position.set(0, 1.04, 0.9);
    function bolaCabeca(r, cor, x, y, z, sx, sy, sz) {
      var m = esfera(r, cor, x, y, z);
      m.scale.set(sx || 1, sy || 1, sz || 1);
      cabeca.add(m);
      return m;
    }
    bolaCabeca(0.42, CINZA, 0, 0, 0, 1.06, 0.94, 0.96);          /* crânio */
    bolaCabeca(0.31, CINZA, 0, -0.17, 0.13, 1.18, 0.74, 0.92);   /* bochechas */
    bolaCabeca(0.25, CINZA_CLARO, 0, -0.33, 0.3, 1.22, 0.55, 1.0); /* mandíbula */
    /* focinho curto e largo, com faixa branca central */
    cabeca.add(elipsoide(0.3, CINZA_CLARO, 0, -0.13, 0.43, 1.05, 0.68, 0.82));
    cabeca.add(elipsoide(0.16, BRANCO, 0, -0.08, 0.48, 0.68, 1.05, 0.82));
    var faixaTesta = caixa(0.18, 0.42, 0.12, BRANCO, 0, 0.2, 0.34);
    faixaTesta.rotation.x = -0.35;
    cabeca.add(faixaTesta);
    cabeca.add(elipsoide(0.19, 0x285561, 0, 0.0, 0.68, 1.12, 0.62, 0.55)); /* nariz largo */
    [-0.09, 0.09].forEach(function (x) {
      cabeca.add(esfera(0.045, 0x0b2b38, x, -0.03, 0.75));          /* narinas */
    });
    cabeca.add(caixa(0.42, 0.05, 0.05, 0x243e50, 0, -0.31, 0.63)); /* boca */
    var lingua = esfera(0.13, 0xff7aa8, 0, -0.42, 0.58, 0xff5da2, 0.5);
    lingua.scale.set(0.85, 0.4, 1.25);
    cabeca.add(lingua);
    [-1, 1].forEach(function (lado) {
      cabeca.add(elipsoide(0.095, 0x1a0f2e, lado * 0.22, 0.16, 0.38, 1, 1.25, 0.6)); /* olhos grandes */
      cabeca.add(esfera(0.035, 0xffffff, lado * 0.19, 0.22, 0.45, 0xffffff, 1.4)); /* brilho */
      cabeca.add(elipsoide(0.09, 0xff8fa3, lado * 0.34, -0.08, 0.36, 1, 0.7, 0.45, 0xff5da2, 0.4)); /* bochecha */
      var sobrancelha = caixa(0.2, 0.06, 0.08, CINZA_ESCURO, lado * 0.22, 0.3, 0.34);
      sobrancelha.rotation.z = -lado * 0.25;
      cabeca.add(sobrancelha);
    });
    /* orelhas caídas e curtas (pivô no topo, balançam ao andar) */
    function orelha(lado) {
      var grupo = new THREE.Group();
      grupo.position.set(lado * 0.38, 0.3, -0.04);
      var externa = esfera(0.23, CINZA_ESCURO, lado * 0.09, -0.2, 0);
      externa.scale.set(0.45, 1.05, 0.75);
      grupo.add(externa);
      var interna = esfera(0.15, 0xffb3c1, lado * 0.17, -0.22, 0.03);
      interna.scale.set(0.3, 0.85, 0.55);
      grupo.add(interna);
      cabeca.add(grupo);
      return grupo;
    }
    var orelhaE = orelha(-1);
    var orelhaD = orelha(1);
    [-0.14, 0, 0.14].forEach(function (wx) {
      var ruga = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.018, 6, 14, Math.PI),
        mat(CINZA_ESCURO));
      ruga.position.set(wx, 0.3, 0.34); ruga.rotation.z = Math.PI; ruga.rotation.x = -0.25;
      cabeca.add(ruga);
    });
    corpo.add(cabeca);
    /* coleira rosa com medalha */
    var coleira = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.07, 8, 20),
      mat(0xff5da2, 0xe91e63, 0.7));
    coleira.position.set(0, 0.9, 0.68);
    coleira.rotation.x = 1.15;
    corpo.add(coleira);
    corpo.add(esfera(0.11, 0xffc21c, 0, 0.6, 0.94, 0xe07b1f, 0.9)); /* medalha dourada */
    /* rabo curto abanando, ponta branca */
    var rabo = new THREE.Group();
    rabo.position.set(0, 0.8, -0.74);
    var raboMesh = cilindro(0.045, 0.09, 0.58, CINZA, 0, 0.2, -0.13);
    raboMesh.rotation.x = 0.65;
    rabo.add(raboMesh);
    rabo.add(esfera(0.075, BRANCO, 0, 0.4, -0.3));
    corpo.add(rabo);
    /* patas grossas e curtas, pontas brancas */
    var patas = [];
    [[-0.34, 0.42, 0.14], [0.34, 0.42, 0.14], [-0.37, -0.46, 0.17], [0.37, -0.46, 0.17]]
      .forEach(function (p) {
        var pata = new THREE.Group();
        pata.position.set(p[0], 0.5, p[1]);
        pata.add(cilindro(p[2], p[2] * 0.88, 0.44, CINZA, 0, -0.2, 0));
        pata.add(elipsoide(0.16, BRANCO, 0, -0.43, 0.08, 0.95, 0.52, 1.35)); /* pé branco */
        [-0.07, 0.07].forEach(function (x) {
          pata.add(caixa(0.035, 0.05, 0.12, CINZA_ESCURO, x, -0.4, 0.24)); /* dedos */
        });
        corpo.add(pata);
        patas.push(pata);
      });
    g.add(corpo);
    g.add(sombraBlob(0.72));
    var rot = rotulo('Ravena', '#ff8fa3', 2.2);
    rot.position.set(0, 2.05, 0);
    g.add(rot);
    g.position.set(0, 0, 7);
    scene.add(g);
    ravena = {
      grupo: g, corpo: corpo, cabeca: cabeca, rabo: rabo, patas: patas,
      orelhaE: orelhaE, orelhaD: orelhaD,
      destino: { x: 4, z: 9 }, rota: [], espera: 0, deitada: 0, fase: 0,
      angulo: 0, carinho: 0, dormindo: false, indoDormir: false,
      timerCochilo: 70 + Math.random() * 60, tempoDormindo: 0
    };
    /* Zzz desenhado em canvas (sem emoji), sobe e some sobre a caminha */
    zzzSprites = [];
    for (var zi = 0; zi < 4; zi++) {
      var cz = document.createElement('canvas'); cz.width = 128; cz.height = 128;
      var zctx = cz.getContext('2d');
      zctx.font = '900 ' + (44 + zi * 14) + 'px -apple-system, system-ui, sans-serif';
      zctx.textAlign = 'center'; zctx.textBaseline = 'middle';
      zctx.lineWidth = 9; zctx.strokeStyle = 'rgba(18,46,51,0.85)';
      zctx.strokeText('Z', 64, 64);
      zctx.fillStyle = '#79d8a9';
      zctx.fillText('Z', 64, 64);
      var zzz = new THREE.Sprite(new THREE.SpriteMaterial({
        map: new THREE.CanvasTexture(cz), transparent: true, opacity: 0, depthWrite: false
      }));
      zzz.scale.set(0.55 + zi * 0.16, 0.55 + zi * 0.16, 1);
      zzz.visible = false;
      zzz.userData = { vida: 0 };
      scene.add(zzz);
      zzzSprites.push(zzz);
    }
    coracoes = [];
    var texCoracao = texturaCoracao();
    for (var i = 0; i < 12; i++) {
      var coracao = new THREE.Sprite(new THREE.SpriteMaterial({
        map: texCoracao, transparent: true, opacity: 0, depthWrite: false
      }));
      coracao.scale.set(0.55, 0.55, 1);
      coracao.visible = false;
      coracao.userData = { vida: 0 };
      scene.add(coracao);
      coracoes.push(coracao);
    }
  }
  function soltarCoracoes(x, y, z, qtd) {
    var feitas = 0;
    for (var i = 0; i < coracoes.length && feitas < qtd; i++) {
      var c = coracoes[i];
      if (c.userData.vida > 0) continue;
      c.userData.vida = 1.4 + Math.random() * 0.7;
      c.userData.deriva = (Math.random() - 0.5) * 0.9;
      c.position.set(x + (Math.random() - 0.5) * 1.1, y + Math.random() * 0.4, z + (Math.random() - 0.5) * 1.1);
      c.visible = true;
      feitas++;
    }
  }

  /* ================= contratos / eventos: objetos ================= */
  var placaCliente = null, placaClienteTexto = '', pilhasExpedicao = [], bannerExpedicao = null;
  var filaViral = null, placaConcorrente = null, funcionarioDoente = null, placaCertificacao = null;
  var geradorGrupo = null, nobreakGrupo = null, paraRaios = null, sprinklers = null, spraySprinklers = null;
  var quadroEletrico = null, canoVazamento = null, jatoAgua = null, extintor = null, fogoGrupo = null;
  var auditor = null, relampagoMesh = null, flashRelampago = 0;
  var colisorGerador = aabb(-15.9, -15.5, 2.6, 1.8); colisorGerador.ativo = false;
  var colisorNobreak = aabb(-13, -6.9, 1.6, 1); colisorNobreak.ativo = false;
  var CLIENTES_CONTRATO = ['FARMÁCIA', 'CLÍNICA', 'REDE DE CLÍNICAS', 'HOSPITAL', 'DISTRIBUIDORA', 'INTERNACIONAL'];
  function construirContratos() {
    pilhasExpedicao = [];
    for (var s = 0; s < 5; s++) {
      var pilha = new THREE.Group();
      var altura = 2 + s;
      for (var i = 0; i < altura; i++) {
        var cx = caixinhaProduto(1.1);
        cx.position.set((i % 2 ? 0.28 : -0.28), i * 0.92, (i % 3 - 1) * 0.22);
        cx.rotation.y = (i % 2 ? 0.14 : -0.1);
        pilha.add(cx);
      }
      pilha.position.set(30.1, 0, -7 + s * 2.6);
      pilha.visible = false;
      scene.add(pilha);
      pilhasExpedicao.push(pilha);
    }
    bannerExpedicao = new THREE.Group();
    bannerExpedicao.add(caixa(7.5, 1.15, 0.16, 0xf8654b, 0, 0, 0, 0xf53516, 0.55));
    var rotBanner = rotulo('Fernanda Care', '#fff8ec', 6.4);
    rotBanner.position.set(0, 0.05, 0.25);
    bannerExpedicao.add(rotBanner);
    bannerExpedicao.position.set(23, 4.6, 12.6);
    bannerExpedicao.visible = false;
    scene.add(bannerExpedicao);
    placaCliente = null;
  }
  function construirEventosObjetos() {
    /* fila de vans da demanda viral */
    filaViral = new THREE.Group();
    for (var i = 0; i < 3; i++) {
      var van = carro(i % 2 ? 0xffb08a : 0xfff8ec, true, 'CLÍNICA');
      van.position.set(8 + i * 7, 0, 20.85);
      van.rotation.y = -Math.PI / 2;
      filaViral.add(van);
    }
    var rotFila = rotulo('DEMANDA VIRAL!', '#f9d372', 5.5);
    rotFila.position.set(15, 4.6, 20.85);
    filaViral.add(rotFila);
    filaViral.visible = false;
    scene.add(filaViral);
    /* concorrente do outro lado da rua */
    placaConcorrente = new THREE.Group();
    placaConcorrente.add(caixa(13, 5.5, 1.4, 0x447496, 0, 2.75, 0));
    placaConcorrente.add(caixa(13.4, 0.6, 1.7, 0x2b4a61, 0, 5.8, 0));
    for (var j = 0; j < 4; j++) placaConcorrente.add(caixa(2.2, 2.6, 0.14, 0x243e50, -4.5 + j * 3, 2.2, -0.75, 0x93aaba, 0.5));
    var rotConc = rotulo('CONCORRENTE', '#afc0cc', 6.5);
    rotConc.position.set(0, 7.2, 0);
    placaConcorrente.add(rotConc);
    placaConcorrente.position.set(-13, 0, 24.5);
    placaConcorrente.visible = false;
    scene.add(placaConcorrente);
    /* funcionário doente descansando */
    funcionarioDoente = new THREE.Group();
    funcionarioDoente.add(caixa(2.2, 0.18, 0.8, 0x198177, 0, 0.55, 0));
    funcionarioDoente.add(caixa(0.16, 0.55, 0.7, 0x079f8d, -0.9, 0.28, 0));
    funcionarioDoente.add(caixa(0.16, 0.55, 0.7, 0x079f8d, 0.9, 0.28, 0));
    var doente = pessoa({ camisa: 0xaee3ff, capacete: 0x38e0c8 });
    doente.position.set(0, 0.28, 0);
    doente.userData.pernaE.rotation.x = -1.45;
    doente.userData.pernaD.rotation.x = -1.45;
    doente.userData.bracoE.rotation.x = -0.4;
    doente.userData.bracoD.rotation.x = -2.2; /* mão no rosto */
    funcionarioDoente.add(doente);
    var rotDoente = rotulo('DESCANSANDO', '#f9d372', 3.2);
    rotDoente.position.set(0, 3.3, 0);
    funcionarioDoente.add(rotDoente);
    funcionarioDoente.position.set(-2.8, 0, 3.2);
    funcionarioDoente.visible = false;
    funcionarioDoente.userData = { pessoa: doente, timerEspirro: 3 };
    scene.add(funcionarioDoente);
    /* placa dourada de certificação */
    placaCertificacao = new THREE.Group();
    placaCertificacao.add(caixa(0.95, 1.15, 0.95, 0x146962, 0, 0.58, 0, 0x187f73, 0.4));
    placaCertificacao.add(caixa(1.5, 1.05, 0.14, 0xf7c848, 0, 1.85, 0, 0xf6bc29, 0.95));
    var rotCert = rotulo('ISO · QUALIDADE', '#ffcf4d', 3.8);
    rotCert.position.set(0, 3.1, 0);
    placaCertificacao.add(rotCert);
    placaCertificacao.position.set(5.4, 0, POS.entrada.z);
    placaCertificacao.visible = false;
    scene.add(placaCertificacao);
    /* gerador + nobreak */
    geradorGrupo = new THREE.Group();
    geradorGrupo.add(caixa(2.5, 1.6, 1.7, 0xf6bc29, 0, 0.8, 0, 0xf67631, 0.3));
    geradorGrupo.add(caixa(2.54, 0.35, 1.74, 0x2b4a61, 0, 1.35, 0));
    geradorGrupo.add(cilindro(0.13, 0.13, 1.1, 0x447496, 0.9, 2.1, -0.5));
    var luzGerador = esfera(0.13, 0x62e3a2, -0.9, 1.75, 0.6, 0x27ca7b, 1.4);
    geradorGrupo.add(luzGerador);
    var rotGerador = rotulo('GERADOR', '#f9d372', 3.2);
    rotGerador.position.set(0, 3.2, 0);
    geradorGrupo.add(rotGerador);
    geradorGrupo.position.set(-15.9, 0, -15.5);
    geradorGrupo.visible = false;
    geradorGrupo.userData = { luz: luzGerador, ligado: false };
    scene.add(geradorGrupo);
    nobreakGrupo = new THREE.Group();
    nobreakGrupo.add(caixa(1.5, 2.4, 0.9, 0x243e50, 0, 1.2, 0));
    var ledsNobreak = [];
    for (var l = 0; l < 6; l++) {
      var led = esfera(0.09, 0x62e3a2, -0.45 + (l % 3) * 0.45, 1.9 - Math.floor(l / 3) * 0.55, 0.48, 0x27ca7b, 1.5);
      nobreakGrupo.add(led); ledsNobreak.push(led);
    }
    nobreakGrupo.add(caixa(1.2, 0.5, 0.1, 0x0b2d3a, 0, 0.65, 0.48, 0x53bbde, 0.9));
    var rotNobreak = rotulo('NOBREAK', '#77daae', 2.9);
    rotNobreak.position.set(0, 3.2, 0);
    nobreakGrupo.add(rotNobreak);
    nobreakGrupo.position.set(-13, 0, -6.9);
    nobreakGrupo.visible = false;
    nobreakGrupo.userData = { leds: ledsNobreak };
    scene.add(nobreakGrupo);
    /* para-raios + sprinklers (no galpão) */
    paraRaios = new THREE.Group();
    paraRaios.add(cilindro(0.05, 0.08, 3.2, 0xafc0cc, 0, 1.6, 0, 0x93aaba, 0.5));
    paraRaios.add(esfera(0.17, 0xf7c848, 0, 3.3, 0, 0xf6bc29, 1.1));
    paraRaios.position.set(5, 6, LINHA_Z);
    paraRaios.visible = false;
    scene.add(paraRaios);
    sprinklers = new THREE.Group();
    spraySprinklers = new THREE.Group();
    for (var sx = -10; sx <= 20; sx += 5) {
      sprinklers.add(cilindro(0.07, 0.07, 4.6, 0xf53516, sx, 5.25, LINHA_Z)).children;
      sprinklers.children[sprinklers.children.length - 1].rotation.z = Math.PI / 2;
      [-1.6, 0, 1.6].forEach(function (dz) {
        sprinklers.add(cilindro(0.05, 0.05, 0.4, 0xafc0cc, sx + dz, 5.05, LINHA_Z));
        sprinklers.add(esfera(0.11, 0xf7c848, sx + dz, 4.82, LINHA_Z, 0xf6bc29, 0.7));
        var spray = new THREE.Mesh(new THREE.ConeGeometry(1.5, 4.4, 12, 1, true),
          new THREE.MeshBasicMaterial({ color: 0x8fd8ff, transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false }));
        spray.position.set(sx + dz, 2.6, LINHA_Z);
        spraySprinklers.add(spray);
      });
    }
    sprinklers.visible = false;
    spraySprinklers.visible = false;
    scene.add(sprinklers);
    scene.add(spraySprinklers);
    /* quadro elétrico, cano com registro, extintor, fogo */
    quadroEletrico = new THREE.Group();
    quadroEletrico.add(caixa(1.5, 2.1, 0.5, 0x447496, 0, 1.35, 0));
    quadroEletrico.add(caixa(1.2, 1.6, 0.1, 0x2b4a61, 0, 1.4, 0.28));
    for (var q = 0; q < 4; q++) quadroEletrico.add(caixa(0.18, 0.3, 0.1, q % 2 ? 0x62e3a2 : 0xf7c848, -0.42 + q * 0.28, 1.55, 0.36, 0x27ca7b, 0.6));
    var rotQuadro = rotulo('QUADRO ELÉTRICO', '#f9d372', 3.6);
    rotQuadro.position.set(0, 3.2, 0.4);
    quadroEletrico.add(rotQuadro);
    quadroEletrico.position.set(-12.8, 0, -5.75);
    quadroEletrico.visible = false;
    scene.add(quadroEletrico);
    canoVazamento = new THREE.Group();
    canoVazamento.add(cilindro(0.22, 0.22, 4.6, 0x55acd8, 0, 2.3, 0, 0x329acf, 0.35));
    canoVazamento.add(cilindro(0.3, 0.3, 0.35, 0x93aaba, 0, 1.5, 0));
    var registro = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.07, 8, 18), mat(0xf53516, 0xec270a, 0.6));
    registro.position.set(0, 1.5, 0.45);
    canoVazamento.add(registro);
    var rotCano = rotulo('REGISTRO', '#7fe3ff', 3);
    rotCano.position.set(0, 4.1, 0.4);
    canoVazamento.add(rotCano);
    canoVazamento.position.set(12, 0, -5.75);
    canoVazamento.visible = false;
    canoVazamento.userData = { registro: registro };
    scene.add(canoVazamento);
    jatoAgua = new THREE.Mesh(new THREE.ConeGeometry(0.55, 3.2, 12, 1, true),
      new THREE.MeshBasicMaterial({ color: 0x69bcdd, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false }));
    jatoAgua.rotation.x = Math.PI / 2.6;
    jatoAgua.position.set(12, 1.15, -4.6);
    jatoAgua.visible = false;
    scene.add(jatoAgua);
    extintor = new THREE.Group();
    extintor.add(cilindro(0.24, 0.26, 0.95, 0xf53516, 0, 0.48, 0, 0xec270a, 0.55));
    extintor.add(cilindro(0.06, 0.06, 0.35, 0x1d3342, 0.12, 1.1, 0));
    extintor.add(caixa(0.5, 0.7, 0.08, 0xfff8ec, 0, 1.85, -0.2, 0xf53516, 0.5));
    var rotExt = rotulo('EXTINTOR', '#f98268', 2.8);
    rotExt.position.set(0, 2.8, 0);
    extintor.add(rotExt);
    extintor.add(anelChao(0.85, 0xf53516, 0.9));
    extintor.position.set(-6.2, 0, -6.5);
    extintor.visible = false;
    scene.add(extintor);
    fogoGrupo = new THREE.Group();
    fogoGrupo.add(caixa(1.6, 1.1, 1.3, 0xa85e1f, 0, 0.55, 0));
    fogoGrupo.add(caixa(1.3, 0.9, 1.1, 0xb96a24, 0.3, 1.5, 0.1));
    var chamas = [];
    for (var f = 0; f < 4; f++) {
      var chama = new THREE.Mesh(new THREE.ConeGeometry(0.55 - f * 0.08, 1.9 - f * 0.22, 10),
        new THREE.MeshBasicMaterial({ color: f % 2 ? 0xf7c848 : 0xf66624, transparent: true, opacity: 0.85, depthWrite: false }));
      chama.position.set((f % 2 ? 0.4 : -0.35), 1.9, (f < 2 ? 0.3 : -0.3));
      fogoGrupo.add(chama);
      chamas.push(chama);
    }
    var anelFogo = anelChao(2.7, 0xf66624, 0.9);
    anelFogo.position.set(-1.2, 0.05, 1.6);
    fogoGrupo.add(anelFogo);
    var rotFogo = rotulo('INCÊNDIO!', '#f9a47a', 4);
    rotFogo.position.set(0, 4.2, 0);
    fogoGrupo.add(rotFogo);
    fogoGrupo.position.set(21.5, 0, -15.8);
    fogoGrupo.visible = false;
    fogoGrupo.userData = { chamas: chamas };
    scene.add(fogoGrupo);
    /* auditor de qualidade com prancheta */
    var corpoAuditor = pessoa({ camisa: 0x2b4a61, capacete: 0xfff8ec, colete: 0xf7c848 });
    corpoAuditor.add(caixa(0.55, 0.75, 0.08, 0xa85e1f, 0.62, 1.45, 0.42));
    corpoAuditor.add(caixa(0.46, 0.62, 0.04, 0xfff8ec, 0.62, 1.45, 0.48));
    var rotAuditor = rotulo('AUDITORIA', '#ffcf4d', 3.2);
    rotAuditor.position.set(0, 3.4, 0);
    corpoAuditor.add(rotAuditor);
    corpoAuditor.position.set(0, 0, 2.5);
    corpoAuditor.visible = false;
    scene.add(corpoAuditor);
    auditor = { grupo: corpoAuditor, caminho: [], trecho: 0, espera: 0, inspecionando: 0 };
    relampagoMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.22, 26, 6),
      new THREE.MeshBasicMaterial({ color: 0xfff8ec, transparent: true, opacity: 0, fog: false, depthWrite: false }));
    relampagoMesh.position.set(18, 16, -34);
    relampagoMesh.rotation.z = 0.24;
    scene.add(relampagoMesh);
  }

  /* ================= v9: cidade, escritório, veículo, Fernanda,
     alas futuras, feedback, boss, estações, acessibilidade ================= */
  var ESCRITORIO = { x: -10.5, z: 10, w: 8.4, d: 6.6, portaX: -10.5, portaZ: 13.35, cama: { x: -13.2, z: 11.45 } };
  var jogadorNoEscritorio = false;
  var zzzSprites = [], timerZzz = 0;
  function dentroEscritorioPos(x, z) {
    return x > ESCRITORIO.x - ESCRITORIO.w / 2 && x < ESCRITORIO.x + ESCRITORIO.w / 2 &&
      z > ESCRITORIO.z - ESCRITORIO.d / 2 && z < ESCRITORIO.z + ESCRITORIO.d / 2;
  }
  function colisoresEscritorio() {
    var x = ESCRITORIO.x, z = ESCRITORIO.z, w = ESCRITORIO.w, d = ESCRITORIO.d;
    return [
      aabb(x, z - d / 2, w, 0.35),                       /* norte */
      aabb(x - w / 2, z, 0.35, d),                       /* oeste */
      aabb(x + w / 2, z, 0.35, d),                       /* leste */
      aabb(x - 2.65, z + d / 2, 3.1, 0.35),              /* sul, esquerda da porta */
      aabb(x + 2.65, z + d / 2, 3.1, 0.35),              /* sul, direita da porta */
      aabb(x + 1.9, z - 2.2, 3.2, 1.2),                  /* mesa */
      aabb(x - 3.55, z - 1.2, 0.9, 3.6),                 /* prateleira */
      aabb(x + 3.3, z + 1.6, 1.1, 2.6)                   /* sofá */
    ];
  }
  /* fachada procedural: prédio inteiro numa textura (janelas, porta,
     toldo) — cidade e alas futuras custam ~3 meshes cada */
  var cacheFachadas = {};
  function texturaFachada(corBase, corDetalhe) {
    var chave = corBase + '|' + corDetalhe;
    if (cacheFachadas[chave]) return cacheFachadas[chave];
    var c = document.createElement('canvas'); c.width = 256; c.height = 256;
    var ctx = c.getContext('2d');
    ctx.fillStyle = corBase; ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.fillRect(0, 0, 256, 26);
    for (var linha = 0; linha < 4; linha++) {
      for (var col = 0; col < 5; col++) {
        var acesa = (linha * 5 + col) % 3 !== 0;
        ctx.fillStyle = acesa ? '#ffe27a' : '#247c75';
        ctx.fillRect(18 + col * 47, 42 + linha * 42, 32, 28);
        ctx.fillStyle = 'rgba(255,255,255,0.55)';
        ctx.fillRect(18 + col * 47, 42 + linha * 42, 32, 5);
      }
    }
    ctx.fillStyle = corDetalhe; ctx.fillRect(0, 216, 256, 14); /* toldo */
    ctx.fillStyle = '#243e50'; ctx.fillRect(104, 230, 48, 26); /* porta */
    var textura = new THREE.CanvasTexture(c);
    cacheFachadas[chave] = textura;
    return textura;
  }
  function predioCidade(x, z, w, h, d, corBase, corDetalhe, nome, corNome, rotY) {
    var g = new THREE.Group();
    var matFachada = new THREE.MeshStandardMaterial({
      map: texturaFachada(corBase, corDetalhe), roughness: 0.8, metalness: 0.05,
      emissive: 0xe1ce99, emissiveMap: texturaFachada(corBase, corDetalhe),
      emissiveIntensity: 0.04
    });
    cidadeMats.push(matFachada);
    var corpo = new THREE.Mesh(geoCaixa(w, h, d), matFachada);
    corpo.position.y = h / 2;
    g.add(corpo);
    g.add(caixa(w + 0.5, 0.45, d + 0.5, 0x20766b, 0, h + 0.22, 0));
    g.add(caixa(w * 0.4, 0.8, d * 0.5, 0x93aaba, -w * 0.22, h + 0.8, 0)); /* caixa d'água/AC */
    var placa = rotulo(nome, corNome, Math.min(7.5, w * 0.72));
    placa.position.set(0, h + 1.5, d / 2 + 0.4);
    g.add(placa);
    g.add(sombraBlob(Math.max(w, d) * 0.62, 0.5));
    g.position.set(x, 0, z);
    g.rotation.y = rotY || 0;
    scene.add(g);
    return g;
  }
  function construirCidade() {
    cidadeMats = [];
    /* do outro lado da rua (sul) e nas laterais: a fábrica numa cidade viva */
    predioCidade(-24, 27, 11, 8, 5, '#efdcc8', '#f8654b', 'CLÍNICA VIDA', '#ffb08a', Math.PI);
    predioCidade(-9, 28.5, 9, 11, 5, '#c8efe9', '#55acd8', 'FARMÁCIA', '#7fe3ff', Math.PI);
    predioCidade(3, 27, 8, 6.5, 5, '#fff0c9', '#f79034', 'CAFÉ DA ESQUINA', '#f9d372', Math.PI);
    predioCidade(27, 27.5, 10, 9, 5, '#ceefc8', '#35af33', 'HOSPITAL', '#82d97c', Math.PI);
    predioCidade(-38, 2, 9, 7, 6, '#c9eecb', '#2bb7a1', 'FORNECEDOR', '#79d8a9', Math.PI / 2);
    predioCidade(-38, -14, 10, 10, 6, '#fff8ec', '#f53516', 'DISTRIBUIDORA', '#f99e76', Math.PI / 2);
    predioCidade(38, -16, 10, 8, 6, '#c9ede8', '#08bea7', 'LOGÍSTICA', '#77daae', -Math.PI / 2);
    predioCidade(-14, -28, 12, 9, 6, '#fff8ec', '#38c28a', 'UNIVERSIDADE', '#38e0c8', 0);
    predioCidade(18, -28.5, 11, 7, 6, '#fff8ec', '#f6bc29', 'SHOPPING', '#ffcf4d', 0);
    /* postes da rua com brilho à noite (sem luz real, só emissivo) */
    for (var i = 0; i < 7; i++) {
      var posteRua = new THREE.Group();
      posteRua.add(cilindro(0.07, 0.1, 4.6, 0x2b4a61, 0, 2.3, 0));
      var lampMat = new THREE.MeshStandardMaterial({
        color: 0xfff8ec, emissive: 0xffe27a, emissiveIntensity: 0.3
      });
      var lamp = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 8), lampMat);
      lamp.position.y = 4.7;
      posteRua.add(lamp);
      posteRua.position.set(-27 + i * 9, 0, 17.9);
      posteRua.userData = { lampadaMat: lampMat, cone: { material: { opacity: 0 } }, fase: i };
      scene.add(posteRua);
      postes.push(posteRua);
    }
  }
  /* quadro desenhado em canvas: Fernanda (óculos, kimono floral, sorriso)
     e Ravena (bully cinza, peito branco) — homenagem na parede */
  function texturaQuadro(tipo) {
    var c = document.createElement('canvas'); c.width = 256; c.height = 320;
    var ctx = c.getContext('2d');
    ctx.fillStyle = tipo === 'fernanda' ? '#fff8ec' : '#caece6';
    ctx.fillRect(0, 0, 256, 320);
    if (tipo === 'fernanda') {
      ctx.fillStyle = '#6b3410'; /* cabelo longo ondulado */
      ctx.beginPath(); ctx.ellipse(128, 150, 72, 118, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 12; /* mechas loiras */
      [-46, -22, 24, 48].forEach(function (dx) {
        ctx.beginPath();
        ctx.moveTo(128 + dx, 52);
        ctx.bezierCurveTo(128 + dx - 16, 130, 128 + dx + 16, 190, 128 + dx - 8, 262);
        ctx.stroke();
      });
      ctx.fillStyle = '#ffc79a';
      ctx.beginPath(); ctx.ellipse(128, 118, 46, 54, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#2b4a61'; ctx.lineWidth = 5; /* óculos */
      [104, 152].forEach(function (x) {
        ctx.beginPath(); ctx.arc(x, 114, 21, 0, Math.PI * 2); ctx.stroke();
      });
      ctx.beginPath(); ctx.moveTo(125, 114); ctx.lineTo(131, 114); ctx.stroke();
      ctx.fillStyle = '#243e50';
      [104, 152].forEach(function (x) {
        ctx.beginPath(); ctx.arc(x, 116, 4.5, 0, Math.PI * 2); ctx.fill();
      });
      ctx.strokeStyle = '#ec270a'; ctx.lineWidth = 5; /* sorriso */
      ctx.beginPath(); ctx.arc(128, 140, 20, 0.25, Math.PI - 0.25); ctx.stroke();
      ctx.fillStyle = '#fff3d6'; /* kimono claro */
      ctx.beginPath();
      ctx.moveTo(52, 320); ctx.lineTo(78, 196); ctx.lineTo(128, 236);
      ctx.lineTo(178, 196); ctx.lineTo(204, 320); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#f53516'; /* top vermelho */
      ctx.beginPath();
      ctx.moveTo(104, 320); ctx.lineTo(112, 214); ctx.lineTo(144, 214);
      ctx.lineTo(152, 320); ctx.closePath(); ctx.fill();
      ['#f8654b', '#f99e76', '#38c28a'].forEach(function (cor, idx) { /* flores */
        ctx.fillStyle = cor;
        [[76, 250], [182, 262], [92, 292], [168, 300], [70, 216], [190, 224]]
          .forEach(function (p, j) {
            if (j % 3 !== idx) return;
            for (var ptala = 0; ptala < 5; ptala++) {
              var a = ptala / 5 * Math.PI * 2;
              ctx.beginPath();
              ctx.arc(p[0] + Math.cos(a) * 8, p[1] + Math.sin(a) * 8, 7, 0, Math.PI * 2);
              ctx.fill();
            }
          });
      });
    } else {
      ctx.fillStyle = '#7f9aad'; /* corpo cinza */
      ctx.beginPath(); ctx.ellipse(128, 218, 82, 72, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff8ec'; /* peito branco */
      ctx.beginPath(); ctx.ellipse(128, 238, 40, 52, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#4c83aa'; /* cabeça larga */
      ctx.beginPath(); ctx.ellipse(128, 122, 66, 56, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff8ec'; /* faixa branca da testa/focinho */
      ctx.beginPath(); ctx.ellipse(128, 132, 20, 48, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#3a6381'; /* orelhas caídas */
      [-58, 58].forEach(function (dx) {
        ctx.beginPath(); ctx.ellipse(128 + dx, 104, 20, 34, dx > 0 ? -0.4 : 0.4, 0, Math.PI * 2); ctx.fill();
      });
      ctx.fillStyle = '#243e50'; /* olhos e nariz */
      [100, 156].forEach(function (x) {
        ctx.beginPath(); ctx.arc(x, 112, 7, 0, Math.PI * 2); ctx.fill();
      });
      ctx.beginPath(); ctx.ellipse(128, 146, 15, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f99e76'; /* língua de fora, feliz */
      ctx.beginPath(); ctx.ellipse(128, 176, 17, 22, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f8654b'; ctx.fillRect(84, 190, 88, 13); /* coleira */
      ctx.fillStyle = '#f7c848';
      ctx.beginPath(); ctx.arc(128, 212, 10, 0, Math.PI * 2); ctx.fill();
    }
    return new THREE.CanvasTexture(c);
  }
  function trofeuMesh(escala, cor) {
    var g = new THREE.Group();
    var material = matBrilho(cor, cor, 0.55, 0.22, 0.85);
    var taca = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.16, 0.42, 14), material);
    taca.position.y = 0.52;
    g.add(taca);
    [-1, 1].forEach(function (lado) {
      var alca = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.045, 8, 14, Math.PI), material);
      alca.position.set(lado * 0.3, 0.55, 0);
      alca.rotation.z = lado * Math.PI / 2;
      g.add(alca);
    });
    var haste = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.24, 10), material);
    haste.position.y = 0.2;
    g.add(haste);
    g.add(caixa(0.42, 0.12, 0.42, 0x764317, 0, 0.06, 0));
    g.scale.setScalar(escala || 1);
    return g;
  }
  function construirEscritorio() {
    var g = new THREE.Group();
    var x = ESCRITORIO.x, z = ESCRITORIO.z, w = ESCRITORIO.w, d = ESCRITORIO.d;
    var matsSul = { parede: materialFade(0xe3eccb), faixa: materialFade(0xf8654b, 0xf53516, 0.5), janela: null };
    var matsNorte = { parede: materialFade(0xcddcac), faixa: materialFade(0x198177, 0x38c28a, 0.4) };
    var matsLado = { parede: materialFade(0xc8d4dc) };
    var matJanelaEsc = new THREE.MeshStandardMaterial({
      color: 0x65b5da, emissive: 0xf9d274, emissiveIntensity: 0.28,
      roughness: 0.08, metalness: 0.68, transparent: true, depthWrite: false
    });
    matsSul.janela = matJanelaEsc;
    janelasMatsGalpao.push(matJanelaEsc); /* acende à noite junto */
    registrarParteFade('escritorioSul', [matsSul.parede, matsSul.faixa,
      { material: matJanelaEsc, base: 1 }]);
    registrarParteFade('escritorioNorte', [matsNorte.parede, matsNorte.faixa]);
    registrarParteFade('escritorioLados', [matsLado.parede]);
    function paredeEsc(px, pz, pw, pd, material, h) {
      var m = caixaComMaterial(pw, h || 3.6, pd, material, px, (h || 3.6) / 2, pz);
      g.add(m);
      return m;
    }
    paredeEsc(x, z - d / 2, w, 0.3, matsNorte.parede);
    paredeEsc(x - w / 2, z, 0.3, d, matsLado.parede);
    paredeEsc(x + w / 2, z, 0.3, d, matsLado.parede);
    paredeEsc(x - 2.65, z + d / 2, 3.1, 0.3, matsSul.parede);
    paredeEsc(x + 2.65, z + d / 2, 3.1, 0.3, matsSul.parede);
    paredeEsc(x, z + d / 2, 2.2, 0.3, matsSul.parede, 0.9).position.y = 3.15; /* verga da porta */
    g.add(caixaComMaterial(w, 0.5, 0.36, matsSul.faixa, x, 3.35, z + d / 2));
    g.add(caixaComMaterial(w, 0.5, 0.36, matsNorte.faixa, x, 3.35, z - d / 2));
    /* janelas sul/norte */
    [[x - 2.65, z + d / 2 + 0.17], [x + 2.65, z + d / 2 + 0.17],
     [x - 2.4, z - d / 2 + 0.17], [x + 0.2, z - d / 2 + 0.17]].forEach(function (p) {
      var jan = new THREE.Mesh(geoCaixa(1.7, 1.3, 0.08), matJanelaEsc);
      jan.position.set(p[0], 2.1, p[1]);
      g.add(jan);
    });
    /* telhado com beiral (some no fade dos lados ao entrar) */
    var telhadoMat = materialFade(0x198177, 0x38c28a, 0.3);
    registrarParteFade('escritorioLados', [telhadoMat]);
    g.add(caixaComMaterial(w + 0.7, 0.28, d + 0.7, telhadoMat, x, 3.78, z));
    /* piso de madeira + tapete */
    g.add(caixa(w - 0.2, 0.08, d - 0.2, 0xc97b2d, x, 0.04, z));
    var tapete = caixa(4.6, 0.05, 3.4, 0x2bb7a1, x + 0.4, 0.1, z + 0.6, 0x079f8d, 0.3);
    g.add(tapete);
    /* mesa com computador de tela brilhante, teclado, caneca, cadeira */
    var mesa = new THREE.Group();
    mesa.add(caixa(3.2, 0.16, 1.2, 0x8a5a33, 0, 1.02, 0));
    [[-1.45, -0.45], [1.45, -0.45], [-1.45, 0.45], [1.45, 0.45]].forEach(function (p) {
      mesa.add(caixa(0.14, 1.0, 0.14, 0x6d3b1f, p[0], 0.5, p[1]));
    });
    var telaCanvas = document.createElement('canvas');
    telaCanvas.width = 256; telaCanvas.height = 160;
    var tctx = telaCanvas.getContext('2d');
    tctx.fillStyle = '#135566'; tctx.fillRect(0, 0, 256, 160);
    tctx.fillStyle = '#ffb08a'; tctx.font = 'bold 20px system-ui, sans-serif';
    tctx.fillText('Fernanda Care', 16, 32);
    tctx.strokeStyle = '#62e3a2'; tctx.lineWidth = 4; tctx.beginPath();
    for (var gx = 0; gx <= 224; gx += 8) {
      var gy = 118 - gx * 0.32 - Math.sin(gx * 0.09) * 12;
      if (gx === 0) tctx.moveTo(16 + gx, gy); else tctx.lineTo(16 + gx, gy);
    }
    tctx.stroke();
    tctx.fillStyle = '#f7c848';
    [0, 1, 2].forEach(function (i) { tctx.fillRect(16 + i * 52, 132 - i * 12, 34, 12 + i * 12); });
    var telaTex = new THREE.CanvasTexture(telaCanvas);
    var monitor = new THREE.Group();
    monitor.add(caixa(1.7, 1.05, 0.09, 0x243e50, 0, 0.62, 0));
    var telaMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.56, 0.92),
      new THREE.MeshBasicMaterial({ map: telaTex }));
    telaMesh.position.set(0, 0.62, 0.055);
    monitor.add(telaMesh);
    monitor.add(caixa(0.16, 0.35, 0.16, 0x2b4a61, 0, 0.02, -0.05));
    monitor.position.set(-0.5, 1.1, -0.25);
    monitor.rotation.y = 0.18;
    mesa.add(monitor);
    mesa.add(caixa(1.25, 0.07, 0.42, 0xfff8ec, -0.4, 1.14, 0.32, 0xf99e76, 0.35));
    mesa.add(cilindro(0.13, 0.11, 0.3, 0xf8654b, 0.95, 1.26, 0.25, 0xf53516, 0.5));
    var miniTrofeuMesa = trofeuMesh(0.75, 0xf7c236);
    miniTrofeuMesa.position.set(1.35, 1.1, -0.3);
    mesa.add(miniTrofeuMesa);
    var placaMesa = rotulo('Fernanda · CEO', '#ffb08a', 2.6);
    placaMesa.position.set(0.4, 1.75, 0.62);
    mesa.add(placaMesa);
    mesa.position.set(x + 1.9, 0, z - 2.2);
    g.add(mesa);
    var cadeira = new THREE.Group();
    cadeira.add(caixa(0.85, 0.14, 0.8, 0x079f8d, 0, 0.72, 0, 0x2bb7a1, 0.35));
    cadeira.add(caixa(0.85, 1.05, 0.14, 0x079f8d, 0, 1.35, 0.42, 0x2bb7a1, 0.35));
    cadeira.add(cilindro(0.07, 0.07, 0.65, 0x93aaba, 0, 0.36, 0));
    cadeira.add(cilindro(0.42, 0.46, 0.09, 0x2b4a61, 0, 0.06, 0));
    cadeira.position.set(x + 1.5, 0, z - 1.05);
    cadeira.rotation.y = Math.PI + 0.3;
    g.add(cadeira);
    /* prateleira de troféus (oeste): enche conforme estado.trofeus */
    var prateleira = new THREE.Group();
    prateleira.add(caixa(0.85, 3.1, 3.6, 0x7a4a22, 0, 1.55, 0));
    trofeusMeshes = [];
    var coresTrofeu = [0xf7c236, 0xc7d8e6, 0xf9a47a, 0xf7c848];
    for (var nivelPrat = 0; nivelPrat < 3; nivelPrat++) {
      prateleira.add(caixa(0.95, 0.1, 3.7, 0xb07a45, 0.05, 0.75 + nivelPrat * 0.95, 0));
      for (var posPrat = 0; posPrat < 4; posPrat++) {
        var trofeu = trofeuMesh(0.82, coresTrofeu[(nivelPrat + posPrat) % coresTrofeu.length]);
        trofeu.position.set(0.18, 0.8 + nivelPrat * 0.95, -1.32 + posPrat * 0.88);
        trofeu.rotation.y = Math.PI / 2;
        trofeu.visible = false;
        prateleira.add(trofeu);
        trofeusMeshes.push(trofeu);
      }
    }
    prateleira.position.set(x - 3.55, 0, z - 1.2);
    g.add(prateleira);
    /* quadros: Fernanda e Ravena na parede norte */
    [['fernanda', x - 1.7], ['ravena', x + 0.35]].forEach(function (q) {
      var quadro = new THREE.Group();
      quadro.add(caixa(1.35, 1.7, 0.09, 0x8a5a33, 0, 0, 0));
      var arte = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 1.52),
        new THREE.MeshBasicMaterial({ map: texturaQuadro(q[0]) }));
      arte.position.z = 0.055;
      quadro.add(arte);
      quadro.position.set(q[1], 2.15, z - d / 2 + 0.24);
      g.add(quadro);
    });
    /* planta, luminária de pé, sofá, lousa de metas, caminha da Ravena */
    var evolutivos = [];
    var planta = new THREE.Group();
    planta.add(cilindro(0.34, 0.26, 0.55, 0xf53516, 0, 0.28, 0, 0xf8654b, 0.4));
    for (var folha = 0; folha < 7; folha++) {
      var aFolha = folha / 7 * Math.PI * 2;
      var folhaMesh = esfera(0.3, folha % 2 ? 0x4dc842 : 0x35af33,
        Math.cos(aFolha) * 0.34, 0.95 + (folha % 3) * 0.22, Math.sin(aFolha) * 0.34,
        0x279a26, 0.25);
      folhaMesh.scale.set(0.55, 1.25, 0.55);
      folhaMesh.rotation.z = Math.cos(aFolha) * 0.55;
      planta.add(folhaMesh);
    }
    planta.position.set(x + 3.55, 0, z - 2.7);
    g.add(planta);
    evolutivos.push({ grupo: planta, nivelMin: 1 });
    var luminaria = new THREE.Group();
    luminaria.add(cilindro(0.05, 0.05, 2.2, 0x2b4a61, 0, 1.1, 0));
    var cupulaMat = new THREE.MeshStandardMaterial({
      color: 0xfff0c9, emissive: 0xf9d372, emissiveIntensity: 0.7, roughness: 0.6
    });
    var cupula = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.48, 0.55, 14, 1, true), cupulaMat);
    cupula.position.y = 2.35;
    luminaria.add(cupula);
    var luzEscritorio = new THREE.PointLight(0xe4d1a2, 0.5, 11);
    luzEscritorio.position.y = 2.2;
    luminaria.add(luzEscritorio);
    luminaria.position.set(x + 3.5, 0, z + 2.7);
    g.add(luminaria);
    evolutivos.push({ grupo: luminaria, nivelMin: 1 });
    var sofa = new THREE.Group();
    sofa.add(caixa(1.05, 0.55, 2.6, 0x198177, 0, 0.45, 0, 0x38c28a, 0.3));
    sofa.add(caixa(0.3, 1.05, 2.6, 0x16766b, 0.42, 0.85, 0, 0x198177, 0.3));
    [-1.15, 1.15].forEach(function (dz) {
      sofa.add(caixa(1.05, 0.85, 0.3, 0x187f73, 0, 0.72, dz));
    });
    sofa.add(caixa(0.55, 0.55, 0.18, 0xf99e76, -0.1, 0.85, -0.6, 0xf8654b, 0.5));
    sofa.position.set(x + 3.3, 0, z + 1.6);
    g.add(sofa);
    evolutivos.push({ grupo: sofa, nivelMin: 2 });
    var lousa = new THREE.Group();
    lousa.add(caixa(2.5, 1.6, 0.09, 0xfff8ec, 0, 0, 0, 0xefe8c8, 0.35));
    lousa.add(caixa(2.1, 0.14, 0.05, 0xf8654b, 0, 0.5, 0.06, 0xf53516, 0.6));
    lousa.add(caixa(1.7, 0.12, 0.05, 0x55acd8, -0.2, 0.12, 0.06, 0x2690c6, 0.6));
    lousa.add(caixa(1.3, 0.12, 0.05, 0x4dc842, -0.4, -0.26, 0.06, 0x35af33, 0.6));
    var rotLousa = rotulo('METAS', '#f99e76', 2.2);
    rotLousa.position.set(0, 1.15, 0.2);
    lousa.add(rotLousa);
    lousa.position.set(x + w / 2 - 0.24, 2.0, z - 0.6);
    lousa.rotation.y = -Math.PI / 2;
    g.add(lousa);
    evolutivos.push({ grupo: lousa, nivelMin: 2 });
    /* caminha da Ravena: almofada redonda rosa + cobertor */
    var caminha = new THREE.Group();
    var almofada = cilindro(0.95, 1.05, 0.32, 0xf99e76, 0, 0.16, 0, 0xf8654b, 0.35);
    caminha.add(almofada);
    var bordaCama = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.2, 10, 24),
      matBrilho(0xf8654b, 0xf53516, 0.4, 0.65, 0.05));
    bordaCama.rotation.x = Math.PI / 2;
    bordaCama.position.y = 0.34;
    caminha.add(bordaCama);
    caminha.add(caixa(0.9, 0.12, 0.7, 0x38e0c8, 0.25, 0.36, 0.2, 0x38c28a, 0.4));
    var rotCama = rotulo('Ravena', '#ffb08a', 1.9);
    rotCama.position.set(0, 1.25, 0);
    caminha.add(rotCama);
    caminha.position.set(ESCRITORIO.cama.x, 0, ESCRITORIO.cama.z);
    g.add(caminha);
    /* placa + anel pulsante na porta */
    var placaEsc = rotulo('Escritório da CEO', '#ffb08a', 4.6);
    placaEsc.position.set(x, 4.55, z + d / 2 + 0.3);
    g.add(placaEsc);
    var anelPorta = anelChao(1.25, 0xf8654b, 0.9);
    anelPorta.position.set(ESCRITORIO.portaX, 0.06, ESCRITORIO.portaZ + 0.9);
    g.add(anelPorta);
    g.add(sombraBlob(5.2, 0.45)).children;
    g.children[g.children.length - 1].position.set(x, 0.025, z);
    g.children[g.children.length - 1].scale.set(1, 0.78, 1);
    scene.add(g);
    escritorio = {
      grupo: g, evolutivos: evolutivos, anelPorta: anelPorta,
      luz: luzEscritorio, cupulaMat: cupulaMat, estagio: -1
    };
    return g;
  }
  function aplicarEscritorio() {
    if (!escritorio) return;
    var construidas = ORDEM.filter(function (id) { return construido(id); }).length;
    var estagio = construidas >= 9 ? 3 : construidas >= 5 ? 2 : construidas >= 2 ? 1 : 0;
    if (equipJogador.ceo > 0) estagio = Math.max(estagio, 2);
    if (estado.escritorio && typeof estado.escritorio.nivel === 'number') {
      estagio = Math.max(0, Math.min(4, Math.floor(estado.escritorio.nivel)));
    }
    if (estagio !== escritorio.estagio) {
      escritorio.estagio = estagio;
      escritorio.evolutivos.forEach(function (item) {
        item.grupo.visible = estagio >= item.nivelMin;
      });
    }
    var qtdTrofeus;
    if (Array.isArray(estado.trofeus)) qtdTrofeus = estado.trofeus.length;
    else if (typeof estado.trofeus === 'number') qtdTrofeus = estado.trofeus;
    else qtdTrofeus = (estado.prestigio || 0) * 3 + (estado.contratoNivel || 0) +
      Math.floor(construidas / 3);
    qtdTrofeus = Math.max(0, Math.min(trofeusMeshes.length, Math.floor(qtdTrofeus)));
    trofeusMeshes.forEach(function (trofeu, idx) {
      var visivel = idx < qtdTrofeus;
      if (visivel && !trofeu.visible) trofeu.userData.popT = 0;
      trofeu.visible = visivel;
    });
  }
  var timerAvisoEscritorio = 0;
  function avisarEscritorio(dentro) {
    var distanciaPorta = jogador
      ? distancia(jogador.position.x, jogador.position.z,
          ESCRITORIO.portaX, ESCRITORIO.portaZ) : 0;
    var anguloPorta = jogador
      ? Math.atan2(ESCRITORIO.portaX - jogador.position.x,
          ESCRITORIO.portaZ - jogador.position.z) : 0;
    try { chamarHook('noEscritorio', dentro, distanciaPorta, anguloPorta); } catch (e) {}
    try {
      if (typeof window !== 'undefined' && window.JogoCallbacks &&
          typeof window.JogoCallbacks.noEscritorio === 'function') {
        window.JogoCallbacks.noEscritorio(dentro, distanciaPorta, anguloPorta);
      }
    } catch (e) {}
    try {
      if (typeof window !== 'undefined' && window.Jogo &&
          typeof window.Jogo.definirNoEscritorio === 'function') {
        window.Jogo.definirNoEscritorio(dentro);
      }
    } catch (e) {}
  }
  function verificarEscritorio(dt) {
    if (!jogador) return;
    var dentro = dentroEscritorioPos(jogador.position.x, jogador.position.z) &&
      !(veiculo && veiculo.dirigindo);
    timerAvisoEscritorio -= dt || 0;
    if (!dentro && timerAvisoEscritorio <= 0) {
      /* fora: avisa periodicamente com distância/ângulo até a porta
         (o app usa p/ seta/missão apontando o escritório) */
      timerAvisoEscritorio = 0.6;
      avisarEscritorio(false);
    }
    if (dentro !== jogadorNoEscritorio) {
      jogadorNoEscritorio = dentro;
      avisarEscritorio(dentro);
      if (dentro) {
        numeroFlutuante('Escritório da CEO', jogador.position.x, 3.6,
          jogador.position.z, '#ffb08a', 2.6);
        soltarCoracoes(jogador.position.x, 2.4, jogador.position.z, 3);
      }
    }
  }
  /* ---------- veículo do jogador: van (1) / caminhão (2) dirigível ----------
     Chegar perto e parar entra; parar um tempo (ou Cena3D.alternarVeiculo)
     sai. Joystick dirige, colisão de verdade, câmera segue (a posição do
     jogador acompanha o veículo, então venda/entrega continuam valendo). */
  function construirVeiculo() {
    var g = new THREE.Group();
    var vanGrupo = new THREE.Group();
    vanGrupo.add(caixa(2.0, 1.85, 4.7, 0xfff8ec, 0, 1.32, -0.25, 0xffb08a, 0.18));
    vanGrupo.add(caixa(2.04, 0.62, 4.0, 0x198177, 0, 1.95, -0.55, 0x67d3a4, 0.28));
    vanGrupo.add(caixa(1.85, 0.85, 0.14, 0x243e50, 0, 1.55, 2.12, 0x69bcdd, 0.5));
    var rotVan = rotulo('Fernanda Care', '#ffb08a', 3.6);
    rotVan.position.set(0, 3.15, -0.4);
    vanGrupo.add(rotVan);
    g.add(vanGrupo);
    var caminhaoGrupo = new THREE.Group();
    caminhaoGrupo.add(caixa(2.2, 1.7, 1.9, 0xf8654b, 0, 1.25, 2.15, 0xf53516, 0.4)); /* cabine */
    caminhaoGrupo.add(caixa(2.0, 0.85, 0.14, 0x243e50, 0, 1.72, 3.12, 0x69bcdd, 0.5));
    caminhaoGrupo.add(caixa(2.45, 2.55, 4.6, 0xfff8ec, 0, 1.85, -1.15, 0xf99e76, 0.22)); /* baú */
    caminhaoGrupo.add(caixa(2.5, 0.5, 4.65, 0x198177, 0, 3.2, -1.15, 0x38c28a, 0.45));
    var rotCaminhao = rotulo('Fernanda Care · Entregas', '#ffb08a', 4.6);
    rotCaminhao.position.set(0, 4.15, -1.15);
    caminhaoGrupo.add(rotCaminhao);
    caminhaoGrupo.visible = false;
    g.add(caminhaoGrupo);
    var rodas = [];
    [[-1.0, 1.65], [1.0, 1.65], [-1.0, -1.7], [1.0, -1.7]].forEach(function (p, idx) {
      var roda = cilindro(0.46, 0.46, 0.3, 0x0d313d, p[0], 0.46, p[1]);
      roda.rotation.z = Math.PI / 2;
      g.add(roda);
      var calota = esfera(0.17, 0xf7c848, p[0] * 1.16, 0.46, p[1], 0xf6bc29, 0.7);
      g.add(calota);
      rodas.push({ roda: roda, calota: calota, frente: idx < 2 });
    });
    var farois = [];
    [-0.68, 0.68].forEach(function (fx) {
      var farolMat = new THREE.MeshStandardMaterial({
        color: 0xfff8ec, emissive: 0xffd94d, emissiveIntensity: 0.5
      });
      var farol = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 8), farolMat);
      farol.position.set(fx, 0.95, 2.42);
      g.add(farol);
      var feixe = new THREE.Mesh(new THREE.ConeGeometry(1.0, 5.2, 12, 1, true),
        new THREE.MeshBasicMaterial({ color: 0xefe6c8, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }));
      feixe.rotation.x = -Math.PI / 2.2;
      feixe.position.set(fx, 0.8, 4.7);
      g.add(feixe);
      farois.push({ mat: farolMat, feixe: feixe });
    });
    /* motorista visível na cabine quando dirigindo */
    var motorista = new THREE.Group();
    motorista.add(esfera(0.34, 0xffc79a, 0, 0.55, 0));
    var capaceteMotorista = new THREE.Mesh(
      new THREE.SphereGeometry(0.42, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2),
      matBrilho(0xf99e76, 0xf8654b, 0.3, 0.35, 0.25));
    capaceteMotorista.position.y = 0.64;
    motorista.add(capaceteMotorista);
    motorista.add(caixa(0.72, 0.7, 0.42, 0x198177, 0, -0.05, 0));
    motorista.position.set(-0.45, 1.55, 1.75);
    motorista.visible = false;
    g.add(motorista);
    var cargaVeiculo = new THREE.Group();
    for (var ci = 0; ci < 4; ci++) {
      var cx = caixinhaProduto(0.95);
      cx.position.set(ci % 2 ? 0.5 : -0.5, 2.55, -1.9 + Math.floor(ci / 2) * 1.1);
      cargaVeiculo.add(cx);
    }
    cargaVeiculo.visible = false;
    g.add(cargaVeiculo);
    var anelVeiculo = anelChao(2.5, 0xf7c848, 0.85);
    anelVeiculo.position.y = 0.05;
    g.add(anelVeiculo);
    var rotVeiculo = rotulo('SEU VEÍCULO', '#ffcf4d', 3.2);
    rotVeiculo.position.set(0, 4.4, 0);
    g.add(rotVeiculo);
    g.add(sombraBlob(2.3, 0.6)).children;
    g.children[g.children.length - 1].scale.set(0.72, 1.25, 1);
    g.position.set(-25.5, 0, 4.8);
    g.rotation.y = 0.25;
    g.visible = false;
    scene.add(g);
    veiculo = {
      grupo: g, vanGrupo: vanGrupo, caminhaoGrupo: caminhaoGrupo,
      rodas: rodas, farois: farois, motorista: motorista,
      carga: cargaVeiculo, anel: anelVeiculo, rotulo: rotVeiculo,
      tipo: 0, dirigindo: false, velocidade: 0, angulo: 0.25,
      timerPerto: 0, timerParado: 0, tempoDirigindo: 0,
      colisor: aabb(-25.5, 4.8, 2.6, 5.2), entregouAqui: false
    };
    veiculo.colisor.ativo = false;
    return veiculo;
  }
  function aplicarVeiculo() {
    if (!veiculo) return;
    var tipo = nivelEquipamento(estado.jogador && estado.jogador.veiculo, 2);
    if (tipo === veiculo.tipo && veiculo.grupo.visible === (tipo > 0)) return;
    veiculo.tipo = tipo;
    veiculo.grupo.visible = tipo > 0;
    veiculo.vanGrupo.visible = tipo === 1;
    veiculo.caminhaoGrupo.visible = tipo === 2;
    veiculo.rotulo.visible = tipo > 0 && !veiculo.dirigindo;
    veiculo.colisor.ativo = tipo > 0 && !veiculo.dirigindo;
    if (tipo > 0) {
      explodir(veiculo.grupo.position.x, 2.4, veiculo.grupo.position.z, 30, 3, 0xf7c848);
      numeroFlutuante(tipo === 2 ? 'Caminhão novo!' : 'Van nova!',
        veiculo.grupo.position.x, 4.8, veiculo.grupo.position.z, '#ffcf4d', 3.4);
    }
  }
  function entrarVeiculo() {
    if (!veiculo || veiculo.tipo === 0 || veiculo.dirigindo) return false;
    veiculo.dirigindo = true;
    veiculo.tempoDirigindo = 0;
    veiculo.timerParado = 0;
    veiculo.colisor.ativo = false;
    veiculo.anel.visible = false;
    veiculo.rotulo.visible = false;
    veiculo.motorista.visible = true;
    if (jogador) jogador.visible = false;
    explodir(veiculo.grupo.position.x, 1.8, veiculo.grupo.position.z, 18, 2.2, 0x62e3a2);
    numeroFlutuante('Dirigindo!', veiculo.grupo.position.x, 4.2,
      veiculo.grupo.position.z, '#82d97c', 3);
    return true;
  }
  function sairVeiculo() {
    if (!veiculo || !veiculo.dirigindo) return false;
    veiculo.dirigindo = false;
    veiculo.velocidade = 0;
    veiculo.colisor.ativo = veiculo.tipo > 0;
    veiculo.anel.visible = true;
    veiculo.rotulo.visible = true;
    veiculo.motorista.visible = false;
    if (jogador) {
      jogador.visible = true;
      var lado = veiculo.angulo + Math.PI / 2;
      jogador.position.x = veiculo.grupo.position.x + Math.sin(lado) * 2.1;
      jogador.position.z = veiculo.grupo.position.z + Math.cos(lado) * 2.1;
      jogador.userData.angulo = veiculo.angulo;
      jogador.userData.popT = 0;
    }
    atualizarColisorDinamico(veiculo.colisor, veiculo.grupo, 2.6, 5.2);
    return true;
  }
  function atualizarVeiculo(dt) {
    if (!veiculo || veiculo.tipo === 0 || !jogador) return;
    var g = veiculo.grupo;
    veiculo.carga.visible = (carregandoVisual > 0 || chapasVisual > 0);
    veiculo.farois.forEach(function (farol) {
      farol.mat.emissiveIntensity = 0.4 + noiteAtual * 1.5; /* Fase A */
      farol.feixe.material.opacity = noiteAtual * (veiculo.dirigindo ? 0.2 : 0.07);
    });
    if (!veiculo.dirigindo) {
      veiculo.anel.material.opacity = 0.55 + Math.sin(tempo * 5) * 0.35;
      var perto = distancia(jogador.position.x, jogador.position.z,
        g.position.x, g.position.z) < 3.1;
      var magParado = Math.sqrt(movimento.x * movimento.x + movimento.z * movimento.z);
      if (perto && magParado < 0.3) {
        veiculo.timerPerto += dt;
        if (veiculo.timerPerto > 0.75) { veiculo.timerPerto = 0; entrarVeiculo(); }
      } else veiculo.timerPerto = 0;
      return;
    }
    veiculo.tempoDirigindo += dt;
    var mx = movimento.x, mz = movimento.z;
    var mag = Math.sqrt(mx * mx + mz * mz);
    var velMax = veiculo.tipo === 2 ? 9.6 : 11.4;
    if (mag > 0.12) {
      var alvoAngulo = Math.atan2(mx, mz);
      var diff = alvoAngulo - veiculo.angulo;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      veiculo.angulo += diff * Math.min(1, dt * (veiculo.tipo === 2 ? 2.6 : 3.4));
      var alvoVel = velMax * Math.min(1, mag) * Math.max(0.25, Math.cos(diff));
      veiculo.velocidade = suavizar(veiculo.velocidade, alvoVel, 2.2, dt);
      veiculo.timerParado = 0;
    } else {
      veiculo.velocidade = suavizar(veiculo.velocidade, 0, 3.2, dt);
      if (veiculo.tempoDirigindo > 3) {
        veiculo.timerParado += dt;
        if (veiculo.timerParado > 2.4) { sairVeiculo(); return; }
      }
    }
    if (Math.abs(veiculo.velocidade) > 0.05) {
      var dx = Math.sin(veiculo.angulo) * veiculo.velocidade * dt;
      var dz = Math.cos(veiculo.angulo) * veiculo.velocidade * dt;
      var novo = resolverMovimento(g.position, dx, dz, 1.35, colisoresAtivos,
        { minX: -29.8, maxX: 29.8, minZ: -19.6, maxZ: 20.2 });
      /* cerca sul só abre nos portões (entrada/expedição/estacionamento) */
      if (novo.z > 16.4 && !(Math.abs(novo.x) < 2.4 || novo.x > 21.5 || novo.x < -19.5)) {
        novo.z = 16.4;
      }
      var andou = distancia(g.position.x, g.position.z, novo.x, novo.z);
      g.position.x = novo.x;
      g.position.z = novo.z;
      if (andou < Math.abs(veiculo.velocidade) * dt * 0.3) {
        veiculo.velocidade *= 0.55; /* bateu: perde o embalo, sem travar */
        if (Math.random() < dt * 6) {
          explodir(g.position.x, 1, g.position.z, 5, 1.6, 0xf7c848);
        }
      }
      if (Math.random() < dt * 7) {
        soltarFumaca(g.position.x - Math.sin(veiculo.angulo) * 2.4, 0.5,
          g.position.z - Math.cos(veiculo.angulo) * 2.4, 1, false);
      }
    }
    g.rotation.y = veiculo.angulo;
    g.rotation.z = suavizar(g.rotation.z,
      Math.max(-0.07, Math.min(0.07, -veiculo.velocidade * 0.005)), 5, dt);
    g.rotation.x = suavizar(g.rotation.x,
      Math.max(-0.045, Math.min(0.045, veiculo.velocidade * 0.0035)), 4, dt);
    g.position.y = Math.abs(veiculo.velocidade) > 0.4
      ? Math.abs(Math.sin(tempo * 15)) * 0.035 : 0;
    veiculo.motorista.position.y = 1.55 + Math.sin(tempo * 7) * 0.025;
    veiculo.motorista.rotation.z = g.rotation.z * 0.7;
    veiculo.rodas.forEach(function (item) {
      item.roda.rotation.x += veiculo.velocidade * dt * 2.1;
      if (item.frente) item.roda.rotation.y = suavizar(item.roda.rotation.y,
        Math.max(-0.42, Math.min(0.42, (movimento.x || 0) * 0.35)), 7, dt);
    });
    /* jogador acompanha: câmera, fade e interações seguem o veículo */
    jogador.position.x = g.position.x;
    jogador.position.z = g.position.z;
    jogador.userData.angulo = veiculo.angulo;
    /* entrega visual no balcão: caixinha voa e corações sobem */
    var noBalcaoVeiculo = construido('esteira') &&
      distancia(g.position.x, g.position.z, POS.balcao.x, POS.balcao.z - 2.4) < 4.2;
    if (noBalcaoVeiculo && carregandoVisual > 0 && !veiculo.entregouAqui) {
      veiculo.entregouAqui = true;
      vooColetado(g.position.x, 2.6, g.position.z, POS.balcao.x, 2.2, POS.balcao.z, 0xf99e76);
      soltarCoracoes(POS.balcao.x, 2.8, POS.balcao.z, 4);
      numeroFlutuante('Entrega!', POS.balcao.x, 4.2, POS.balcao.z, '#77daae', 3.2);
    } else if (!noBalcaoVeiculo) veiculo.entregouAqui = false;
  }
  /* ---------- NPC Fernanda: homenagem com carinho ----------
     Cabelo longo ondulado castanho com mechas loiras bem visíveis, óculos, kimono floral
     claro aberto sobre top vermelho, calça cargo bege, sorriso.
     Aparece de vez em quando, passeia, acena e conversa. */
  function texturaKimono() {
    var c = document.createElement('canvas'); c.width = 256; c.height = 256;
    var ctx = c.getContext('2d');
    ctx.fillStyle = '#fff3d6'; ctx.fillRect(0, 0, 256, 256);
    var cores = ['#ff5da2', '#00bfa6', '#ffc21c', '#ff6b57', '#9b6bff'];
    for (var i = 0; i < 26; i++) {
      var fx = (i * 67) % 240 + 8, fy = (i * 97) % 240 + 8;
      ctx.fillStyle = cores[i % cores.length];
      for (var p = 0; p < 5; p++) {
        var a = p / 5 * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(fx + Math.cos(a) * 9, fy + Math.sin(a) * 9, 8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#f7c848';
      ctx.beginPath(); ctx.arc(fx, fy, 5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(46,184,46,0.85)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(fx, fy + 10);
      ctx.quadraticCurveTo(fx + 12, fy + 24, fx + 4, fy + 38); ctx.stroke();
    }
    return new THREE.CanvasTexture(c);
  }
  function construirFernandaNpc() {
    var g = pessoa({
      camisa: 0xfff3d6, capacete: null, cabelo: 0x6b3410, calca: 0xe3c188,
      cabeloLongo: true, semTiara: true, pele: 0xffc79a
    });
    var u = g.userData;
    /* calça cargo bege com bolsos laterais */
    [u.pernaE, u.pernaD].forEach(function (perna, idx) {
      perna.children[0].material = matBrilho(0xe8cb96, 0x000000, 0, 0.75, 0.02);
      var bolso = caixa(0.12, 0.34, 0.4, 0xd9b878, (idx ? 1 : -1) * 0.21, -0.52, 0.02);
      perna.add(bolso);
      var bolsoFrente = caixa(0.26, 0.24, 0.08, 0xe0c28a, 0, -0.34, 0.2);
      perna.add(bolsoFrente);
    });
    u.sapatoE.material = matBrilho(0xfff8ec, 0xffb08a, 0.25, 0.5, 0.05);
    u.sapatoD.material = matBrilho(0xfff8ec, 0xffb08a, 0.25, 0.5, 0.05);
    /* top vermelho por baixo do kimono aberto */
    g.add(elipsoide(0.44, 0xe91e3c, 0, 1.5, 0.05, 0.82, 1.02, 0.66, 0xc2183f, 0.3));
    /* kimono floral: painéis abertos, gola cruzada, mangas largas, faixa */
    var matKimono = new THREE.MeshStandardMaterial({
      map: texturaKimono(), roughness: 0.72, metalness: 0.02,
      emissive: 0xffb08a, emissiveIntensity: 0.08
    });
    [-1, 1].forEach(function (lado) {
      var painel = elipsoide(0.55, 0xfff3d6, lado * 0.34, 1.36, 0.25, 0.42, 1.12, 0.16);
      painel.material = matKimono;
      painel.rotation.y = lado * 0.3; painel.rotation.z = lado * 0.06;
      g.add(painel);
      var lateral = elipsoide(0.55, 0xfff3d6, lado * 0.43, 1.36, 0, 0.16, 1.12, 0.52);
      lateral.material = matKimono;
      g.add(lateral);
    });
    var costas = elipsoide(0.58, 0xfff3d6, 0, 1.38, -0.26, 0.82, 1.1, 0.18);
    costas.material = matKimono;
    g.add(costas);
    var faixaKimono = caixa(0.94, 0.2, 0.6, 0xff5da2, 0, 1.08, 0, 0xe91e63, 0.5);
    g.add(faixaKimono);
    [u.bracoE, u.bracoD].forEach(function (braco) {
      braco.children[0].material = matKimono; /* manga do kimono */
      var mangaLarga = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.34, 0.68, 18, 1, true), matKimono);
      mangaLarga.position.set(0, -0.45, 0); mangaLarga.scale.z = 0.82;
      braco.add(mangaLarga);
    });
    /* cabelo ondulado com luzes: cachos descendo dos lados e das costas */
    var cabeloOndulado = new THREE.Group();
    [-1, 1].forEach(function (lado) {
      for (var cacho = 0; cacho < 6; cacho++) {
        var onda = esfera(0.2 - cacho * 0.009,
          cacho % 2 ? 0xffd94d : 0x6b3410,
          lado * (0.48 + Math.sin(cacho * 1.7) * 0.07),
          2.52 - cacho * 0.25, -0.08 + Math.cos(cacho * 1.7) * 0.06,
          cacho % 2 ? 0xf0b429 : 0x000000, cacho % 2 ? 0.45 : 0);
        onda.scale.set(0.85, 1.3, 0.85);
        cabeloOndulado.add(onda);
      }
    });
    for (var cachoCostas = 0; cachoCostas < 5; cachoCostas++) {
      var ondaCostas = esfera(0.2, cachoCostas % 2 ? 0xffe27a : 0x5a2c12,
        Math.sin(cachoCostas * 2.1) * 0.28, 2.42 - cachoCostas * 0.27, -0.5);
      ondaCostas.scale.set(1.15, 1.35, 0.7);
      cabeloOndulado.add(ondaCostas);
    }
    /* mechas LOIRAS bem visíveis: faixas claras grossas misturadas no
       castanho — laterais na frente dos ombros, costas e topo da cabeça */
    var LOIROS = [0xffd94d, 0xffe27a, 0xf7c948];
    [-1, 1].forEach(function (lado) {
      [0, 1].forEach(function (k) {
        var faixaLoira = capsula(0.09, 1.0 - k * 0.22, LOIROS[k],
          lado * (0.5 - k * 0.15), 1.86 - k * 0.1, 0.26 - k * 0.1,
          0xf0b429, 0.32);
        faixaLoira.rotation.z = lado * 0.07;
        cabeloOndulado.add(faixaLoira);
      });
      var topoLoiro = elipsoide(0.19, 0xffe27a,
        lado * 0.27, 2.64, -0.04, 0.62, 1.55, 1.05, 0xf0b429, 0.32);
      topoLoiro.rotation.z = lado * 0.38;
      cabeloOndulado.add(topoLoiro);
    });
    [-0.3, -0.1, 0.12, 0.32].forEach(function (x, i) {
      var mechaCostas = capsula(0.095, 1.12 - (i % 2) * 0.2, LOIROS[i % 3],
        x * 1.15, 1.76, -0.54, 0xf0b429, 0.32);
      mechaCostas.rotation.z = (i - 1.5) * 0.05;
      cabeloOndulado.add(mechaCostas);
    });
    g.add(cabeloOndulado);
    /* óculos: aros, ponte e hastes */
    var oculos = new THREE.Group();
    var matAro = matBrilho(0x4a1d8f, 0x7c4dff, 0.35, 0.3, 0.3);
    [-0.17, 0.17].forEach(function (ox) {
      var aro = new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.03, 8, 24), matAro);
      aro.position.set(ox, 2.42, 0.46);
      oculos.add(aro);
      var haste = caixa(0.045, 0.045, 0.52, 0x4a1d8f, ox * 2.45, 2.48, 0.2);
      oculos.add(haste);
    });
    oculos.add(caixa(0.15, 0.045, 0.045, 0x4a1d8f, 0, 2.46, 0.47));
    g.add(oculos);
    /* brincos dourados + colar delicado */
    [-0.45, 0.45].forEach(function (ox) {
      g.add(esfera(0.06, 0xffc21c, ox, 2.16, 0.08, 0xe07b1f, 0.9));
    });
    var colar = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.025, 8, 20, Math.PI),
      matBrilho(0xf7c236, 0xe07b1f, 0.8, 0.3, 0.8));
    colar.position.set(0, 1.98, 0.2);
    colar.rotation.z = Math.PI;
    g.add(colar);
    var rotFernanda = rotulo('Fernanda · CEO', '#ffb08a', 2.9);
    rotFernanda.position.set(0, 3.55, 0);
    g.add(rotFernanda);
    g.position.set(0, 0, 15.5);
    g.visible = false;
    scene.add(g);
    fernandaNpc = {
      grupo: g, caminho: [], trecho: 0, andando: false,
      estado: 'ausente', espera: 0, visitas: 0, falaIndice: 0, timerFala: 0
    };
    return fernandaNpc;
  }
  var FALAS_FERNANDA = [
    'Sidney, como está a produção?',
    'Missão: bater a meta de hoje!',
    'Orgulho de você, gerente!',
    'Vamos cuidar bem delas.',
    'A Ravena já almoçou?',
    'Essa fábrica está linda!'
  ];
  function atualizarFernandaNpc(dt) {
    if (!fernandaNpc || !jogador) return;
    var f = fernandaNpc;
    var forcada = !!(estado.fernandaVisivel || estado.missaoHistoria);
    if (f.estado === 'ausente') {
      timerFernanda -= dt;
      if (forcada || timerFernanda <= 0) {
        f.estado = 'passeando';
        f.visitas++;
        f.grupo.visible = true;
        f.grupo.position.set(0, 0, 15.8);
        f.grupo.userData.popT = 0;
        f.caminho = caminhoEntre(0, 15.8, NOS.recepcao[0], NOS.recepcao[1]);
        f.trecho = 0;
        f.espera = 0;
        soltarCoracoes(0, 2.2, 15.8, 5);
        numeroFlutuante('Fernanda chegou!', 0, 4, 15.8, '#ffb08a', 3.2);
      }
      return;
    }
    var distJogador = distancia(f.grupo.position.x, f.grupo.position.z,
      jogador.position.x, jogador.position.z);
    var perto = distJogador < 3.2;
    if (perto) {
      f.timerFala -= dt;
      if (f.timerFala <= 0) {
        f.timerFala = 5.5;
        rotuloDinamico(f.grupo, 'fala', FALAS_FERNANDA[f.falaIndice % FALAS_FERNANDA.length],
          '#fff8ec', 3.4, 0, 4.15, 0);
        f.falaIndice++;
        soltarCoracoes(f.grupo.position.x, 2.5, f.grupo.position.z, 3);
      }
      if (Math.random() < dt * 1.4) {
        soltarCoracoes(f.grupo.position.x, 2.3, f.grupo.position.z, 1);
      }
    } else if (f.grupo.userData.fala) {
      rotuloDinamico(f.grupo, 'fala', '', '#fff8ec', 3.4, 0, 4.15, 0);
    }
    var acenando = false;
    if (f.espera > 0) {
      f.espera -= dt;
      f.andando = false;
      acenando = perto || f.espera > 2.2;
    } else if (andarCaminho(f, 2.45, dt)) {
      var destinos = ['escritorio', 'recepcao', 'patioCentro', 'balcao',
        'mesinha', 'entrada', 'patioLeste'];
      var destinoId = destinos[Math.floor(Math.random() * destinos.length)];
      if (forcada && !f.dentroEscritorio) destinoId = 'escritorio';
      if (!forcada && f.visitas > 0 && Math.random() < 0.3) destinoId = 'entrada';
      var posF = f.grupo.position;
      if (destinoId === 'escritorio') {
        /* CEO indo pra mesa dela: recepção -> porta -> escritório */
        f.caminho = caminhoEntre(posF.x, posF.z, NOS.recepcao[0], NOS.recepcao[1])
          .concat([
            { x: ESCRITORIO.portaX, z: ESCRITORIO.portaZ + 1.7 },
            { x: ESCRITORIO.portaX, z: ESCRITORIO.portaZ - 1.3 },
            { x: ESCRITORIO.x + 1.9, z: ESCRITORIO.z - 0.55 }
          ]);
        f.dentroEscritorio = true;
      } else if (f.dentroEscritorio) {
        f.caminho = [
          { x: ESCRITORIO.portaX, z: ESCRITORIO.portaZ - 1.3 },
          { x: ESCRITORIO.portaX, z: ESCRITORIO.portaZ + 1.7 }
        ].concat(caminhoEntre(ESCRITORIO.portaX, ESCRITORIO.portaZ + 1.7,
          NOS[destinoId][0], NOS[destinoId][1]));
        f.dentroEscritorio = false;
      } else {
        f.caminho = caminhoEntre(posF.x, posF.z, NOS[destinoId][0], NOS[destinoId][1]);
      }
      f.trecho = 0;
      f.espera = destinoId === 'escritorio' ? 6 + Math.random() * 5
        : 2.5 + Math.random() * 3.5;
      if (destinoId === 'entrada' && !forcada &&
          distancia(f.grupo.position.x, f.grupo.position.z, 0, 12.5) < 3) {
        f.estado = 'ausente';
        f.grupo.visible = false;
        timerFernanda = 55 + Math.random() * 55;
        return;
      }
    }
    if (perto && !f.andando) {
      f.timerGesto = (f.timerGesto || 0) - dt;
      if (f.timerGesto <= 0) {
        f.timerGesto = 1.7 + Math.random() * 1.4;
        dispararGesto(f.grupo, Math.random() < 0.72 ? 'falar' : 'acenar', 1.45);
      }
      f.grupo.rotation.y = Math.atan2(
        jogador.position.x - f.grupo.position.x,
        jogador.position.z - f.grupo.position.z);
    } else if (acenando && !f.grupo.userData.gestoTipo) {
      dispararGesto(f.grupo, 'acenar', 1.5);
    }
    animarPessoa(f.grupo, !!f.andando, 2.45, dt, false);
  }
  /* ---------- alas futuras / construção desconhecida ----------
     O jogo cresce além da Planta Fernanda Care: ids conhecidos ganham
     visual próprio; qualquer outro id em construcoes/proxima ganha um
     prédio genérico bonito (placa, luzes, LEDs, caminho, colisor) num
     lote livre ao redor do terreno — nunca quebra o sincronizar. */
  var DEFS_ALAS = {
    centroPD: { nome: 'CENTRO DE P&D', x: -40, z: 6, w: 13, h: 7, d: 8, cor: '#c9eecb', detalhe: '#2bb7a1', rotY: Math.PI / 2 },
    planta2: { nome: 'PLANTA 2', x: 41, z: -4, w: 15, h: 8, d: 9, cor: '#fff8ec', detalhe: '#f8654b', rotY: -Math.PI / 2 },
    planta3: { nome: 'PLANTA 3', x: -41, z: -13, w: 15, h: 9, d: 9, cor: '#c9ede8', detalhe: '#08bea7', rotY: Math.PI / 2 },
    campus: { nome: 'CAMPUS FERNANDA CARE', x: 0, z: -34, w: 24, h: 8, d: 9, cor: '#fff8ec', detalhe: '#38c28a', rotY: 0 },
    campusFernandaCare: { nome: 'CAMPUS FERNANDA CARE', x: 0, z: -34, w: 24, h: 8, d: 9, cor: '#fff8ec', detalhe: '#38c28a', rotY: 0 },
    exportacao: { nome: 'EXPORTAÇÃO', x: 40, z: 12, w: 14, h: 6.5, d: 9, cor: '#fff0c9', detalhe: '#f79034', rotY: -Math.PI / 2 },
    centroExportacao: { nome: 'CENTRO DE EXPORTAÇÃO', x: 40, z: 12, w: 14, h: 6.5, d: 9, cor: '#fff0c9', detalhe: '#f79034', rotY: -Math.PI / 2 },
    hubGlobal: { nome: 'HUB GLOBAL', x: 24, z: -34, w: 16, h: 11, d: 9, cor: '#c8efe9', detalhe: '#329acf', rotY: 0 }
  };
  var LOTES_ALAS = [
    { x: -40, z: 16, rotY: Math.PI / 2 }, { x: 40, z: -17, rotY: -Math.PI / 2 },
    { x: -22, z: -33, rotY: 0 }, { x: 23, z: -33, rotY: 0 },
    { x: -40, z: -24, rotY: Math.PI / 2 }, { x: 41, z: 22, rotY: -Math.PI / 2 }
  ];
  var PALETA_ALAS = [
    ['#fff8ec', '#f8654b'], ['#c8efe9', '#55acd8'], ['#ceefc8', '#35af33'],
    ['#fff0c9', '#f79034'], ['#c9eecb', '#2bb7a1'], ['#c9ede8', '#08bea7']
  ];
  function nomeBonitoId(id) {
    return String(id || 'nova ala')
      .replace(/([a-z])([A-Z])/g, '$1 $2')
      .replace(/[_-]+/g, ' ')
      .toUpperCase();
  }
  function construirAla(id, def) {
    var g = new THREE.Group();
    /* plataforma do terreno novo + caminho até a cerca */
    var plataforma = caixa(def.w + 5, 0.22, def.d + 5, 0xd3eacd, 0, 0.11, 0);
    g.add(plataforma);
    g.add(caixa(def.w + 5.4, 0.12, def.d + 5.4, 0x57d14a, 0, 0.03, 0));
    var matFachada = new THREE.MeshStandardMaterial({
      map: texturaFachada(def.cor, def.detalhe), roughness: 0.75, metalness: 0.06,
      emissive: 0xe1ce99, emissiveMap: texturaFachada(def.cor, def.detalhe),
      emissiveIntensity: 0.05
    });
    cidadeMats.push(matFachada);
    var corpo = new THREE.Mesh(geoCaixa(def.w, def.h, def.d), matFachada);
    corpo.position.y = def.h / 2 + 0.2;
    g.add(corpo);
    var corDetalheNum = parseInt(def.detalhe.slice(1), 16);
    g.add(caixa(def.w + 0.6, 0.55, def.d + 0.6, corDetalheNum, 0, def.h + 0.45, 0, corDetalheNum, 0.55));
    g.add(caixa(def.w * 0.55, 0.35, 1.6, corDetalheNum, 0, 2.9, def.d / 2 + 0.8, corDetalheNum, 0.5)); /* marquise */
    var placa = rotulo(def.nome, '#fff8ec', Math.min(9, def.w * 0.62));
    placa.position.set(0, def.h + 1.9, def.d / 2 + 0.5);
    g.add(placa);
    var leds = [];
    for (var li = 0; li < 5; li++) {
      var led = esfera(0.14, 0x62e3a2, -def.w / 2 + 1.2 + li * (def.w - 2.4) / 4,
        def.h + 0.85, def.d / 2 + 0.35, 0x27ca7b, 1.5);
      g.add(led);
      leds.push(led);
    }
    /* detalhes por tipo de ala */
    if (id === 'centroPD') {
      var cupula = new THREE.Mesh(new THREE.SphereGeometry(2.6, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2),
        new THREE.MeshStandardMaterial({ color: 0xc8e5ef, transparent: true, opacity: 0.55, roughness: 0.15, depthWrite: false }));
      cupula.position.set(def.w * 0.28, def.h + 0.7, 0);
      g.add(cupula);
      g.add(cilindro(0.5, 0.9, 1.8, 0xf99e76, -def.w * 0.3, def.h + 1.5, 0, 0xf8654b, 0.7)); /* frasco */
      g.add(esfera(0.34, 0x62e3a2, -def.w * 0.3, def.h + 2.7, 0, 0x27ca7b, 1.2));
    } else if (id === 'planta2' || id === 'planta3') {
      [-0.32, 0.05, 0.38].forEach(function (fx) {
        g.add(cilindro(0.55, 0.75, 4.6, 0x93aaba, def.w * fx, def.h + 2.6, -def.d * 0.25));
        g.add(cilindro(0.62, 0.62, 0.5, 0xf8654b, def.w * fx, def.h + 4.9, -def.d * 0.25, 0xf53516, 0.7));
      });
    } else if (id === 'campus' || id === 'campusFernandaCare') {
      [-0.42, 0.42].forEach(function (fx) {
        var bloco = new THREE.Mesh(geoCaixa(6, def.h * 0.75, def.d * 0.8), matFachada);
        bloco.position.set(def.w * fx, def.h * 0.375 + 0.2, -1.5);
        g.add(bloco);
      });
      g.add(caixa(2.2, def.h + 4.5, 2.2, 0xfff8ec, 0, (def.h + 4.5) / 2, 0, 0xf99e76, 0.35)); /* torre */
      var relogio = cilindro(0.95, 0.95, 0.22, 0xfff8ec, 0, def.h + 3.4, 1.15, 0xf7c848, 0.8);
      relogio.rotation.x = Math.PI / 2;
      g.add(relogio);
      g.add(esfera(0.5, 0xf8654b, 0, def.h + 5.1, 0, 0xf53516, 1.1));
    } else if (id === 'exportacao' || id === 'centroExportacao') {
      var coresContainer = [0x55acd8, 0xf8654b, 0x4dc842, 0xf79034, 0x38c28a, 0x08bea7];
      for (var cont = 0; cont < 6; cont++) {
        g.add(caixa(3.4, 1.5, 1.6, coresContainer[cont],
          -def.w / 2 + 2 + (cont % 3) * 3.7, 0.95 + Math.floor(cont / 3) * 1.55,
          def.d / 2 + 2.6, coresContainer[cont], 0.3));
      }
      g.add(caixa(0.35, 6.5, 0.35, 0xf6bc29, def.w / 2 - 1, 3.25, def.d / 2 + 2.6, 0xf67631, 0.5));
      g.add(caixa(5.5, 0.35, 0.35, 0xf6bc29, def.w / 2 - 3.6, 6.4, def.d / 2 + 2.6, 0xf67631, 0.5));
    }
    if (id === 'hubGlobal') {
      var globo = esfera(2.5, 0x55acd8, 0, def.h + 3.6, 0, 0x187aad, 0.65);
      g.add(globo);
      var anelGlobo = new THREE.Mesh(new THREE.TorusGeometry(3.1, 0.12, 8, 36),
        matBrilho(0xf7c848, 0xf6bc29, 0.9, 0.3, 0.7));
      anelGlobo.position.y = def.h + 3.6;
      anelGlobo.rotation.x = Math.PI / 2.6;
      g.add(anelGlobo);
      g.add(cilindro(0.22, 0.34, 2.4, 0x93aaba, 0, def.h + 1.4, 0));
    }
    /* árvores e flores na frente da ala */
    [-0.42, 0.42].forEach(function (fx) {
      var arvoreAla = new THREE.Group();
      arvoreAla.add(cilindro(0.16, 0.24, 1.8, 0x8a5a33, 0, 0.9, 0));
      arvoreAla.add(esfera(1.3, 0xffb08a, 0, 2.7, 0, 0xf99e76, 0.2));
      arvoreAla.add(esfera(0.9, 0x4dc842, 0.8, 2.1, 0.3, 0x35af33, 0.15));
      arvoreAla.position.set(def.w * fx, 0, def.d / 2 + 2.4);
      g.add(arvoreAla);
    });
    for (var flor = 0; flor < 8; flor++) {
      g.add(esfera(0.24, CORES_PRODUTO[flor % CORES_PRODUTO.length],
        -def.w / 2 + 1 + flor * (def.w - 2) / 7, 0.42, def.d / 2 + 1.5,
        CORES_PRODUTO[flor % CORES_PRODUTO.length], 0.45));
    }
    g.add(sombraBlob(Math.max(def.w, def.d) * 0.66, 0.45));
    g.position.set(def.x, 0, def.z);
    g.rotation.y = def.rotY || 0;
    g.visible = false;
    scene.add(g);
    var colisor = aabb(def.x, def.z, def.w + 2, def.d + 2);
    colisor.ativo = false;
    alasFuturas[id] = { grupo: g, def: def, leds: leds, colisor: colisor };
    grupos[id] = g;
    NOMES[id] = def.nome;
    HOLO[id] = { x: def.x, z: def.z, w: def.w, h: def.h, d: def.d };
    return alasFuturas[id];
  }
  function garantirAla(id) {
    if (!id || typeof id !== 'string') return null;
    if (ORDEM.indexOf(id) >= 0) return null; /* construção da cadeia */
    if (alasFuturas[id]) return alasFuturas[id];
    if (!scene) return null;
    var def = DEFS_ALAS[id];
    if (!def) {
      var lote = LOTES_ALAS[Object.keys(alasFuturas).length % LOTES_ALAS.length];
      var hash = 0;
      for (var i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) % 997;
      var paleta = PALETA_ALAS[hash % PALETA_ALAS.length];
      def = {
        nome: nomeBonitoId(id), x: lote.x, z: lote.z,
        w: 11 + hash % 5, h: 6 + hash % 4, d: 8,
        cor: paleta[0], detalhe: paleta[1], rotY: lote.rotY
      };
    }
    return construirAla(id, def);
  }
  function idsConstrucoesExtras() {
    var ids = {};
    var lista = estado.construcoes;
    if (Array.isArray(lista)) {
      lista.forEach(function (id) { if (id) ids[id] = true; });
    } else if (lista && typeof lista === 'object') {
      Object.keys(lista).forEach(function (id) { if (lista[id]) ids[id] = true; });
    }
    [estado.construcoesFuturas, estado.alas].forEach(function (extra) {
      if (Array.isArray(extra)) extra.forEach(function (id) { if (id) ids[id] = true; });
      else if (extra && typeof extra === 'object') {
        Object.keys(extra).forEach(function (id) { if (extra[id]) ids[id] = true; });
      }
    });
    Object.keys(DEFS_ALAS).forEach(function (id) {
      if (nivel(id) > 0) ids[id] = true;
    });
    if (typeof estado.proxima === 'string') ids[estado.proxima] = ids[estado.proxima] || false;
    return ids;
  }
  function aplicarAlasFuturas() {
    if (!scene) return;
    var ids = idsConstrucoesExtras();
    var assinatura = JSON.stringify(ids);
    Object.keys(ids).forEach(function (id) { garantirAla(id); });
    if (assinatura === assinaturaAlas) return;
    assinaturaAlas = assinatura;
    colisoresAlas = [];
    Object.keys(alasFuturas).forEach(function (id) {
      var ala = alasFuturas[id];
      var construida = !!ids[id];
      ala.grupo.visible = construida;
      ala.colisor.ativo = construida;
      if (construida) colisoresAlas.push(ala.colisor);
    });
  }
  /* ---------- feedback: números flutuantes, voos, anéis ---------- */
  function construirFeedback() {
    numerosFlutuantes = [];
    for (var i = 0; i < 16; i++) {
      var c = document.createElement('canvas'); c.width = 384; c.height = 128;
      var textura = new THREE.CanvasTexture(c);
      var sprite = new THREE.Sprite(new THREE.SpriteMaterial({
        map: textura, transparent: true, opacity: 0, depthWrite: false
      }));
      sprite.scale.set(3.4, 1.13, 1);
      sprite.visible = false;
      scene.add(sprite);
      numerosFlutuantes.push({
        sprite: sprite, canvas: c, textura: textura, vida: 0, duracao: 1.5,
        x: 0, y: 0, z: 0, escala: 3.4
      });
    }
    voosColetados = [];
    for (var v = 0; v < 10; v++) {
      var grupoVoo = new THREE.Group();
      var caixinhaVoo = caixinhaProduto(0.8);
      grupoVoo.add(caixinhaVoo);
      var esferaVoo = esfera(0.3, 0x38e0c8, 0, 0, 0, 0x38c28a, 0.9);
      esferaVoo.visible = false;
      grupoVoo.add(esferaVoo);
      grupoVoo.visible = false;
      scene.add(grupoVoo);
      voosColetados.push({
        grupo: grupoVoo, caixinha: caixinhaVoo, esfera: esferaVoo,
        t: 1, de: { x: 0, y: 0, z: 0 }, para: { x: 0, y: 0, z: 0 },
        seguirJogador: false
      });
    }
    aneisFeedback = [];
    for (var a = 0; a < 8; a++) {
      var anel = new THREE.Mesh(new THREE.RingGeometry(0.82, 1, 36),
        new THREE.MeshBasicMaterial({
          color: 0xf7c848, transparent: true, opacity: 0,
          side: THREE.DoubleSide, depthWrite: false
        }));
      anel.rotation.x = -Math.PI / 2;
      anel.position.y = 0.07;
      anel.visible = false;
      scene.add(anel);
      aneisFeedback.push({ anel: anel, t: 1, raioFinal: 3 });
    }
  }
  function numeroFlutuante(texto, x, y, z, corCss, escala) {
    if (!numerosFlutuantes.length) return;
    var item = null;
    for (var i = 0; i < numerosFlutuantes.length; i++) {
      if (numerosFlutuantes[i].vida <= 0) { item = numerosFlutuantes[i]; break; }
    }
    if (!item) item = numerosFlutuantes[0];
    var ctx = item.canvas.getContext('2d');
    ctx.clearRect(0, 0, 384, 128);
    ctx.font = '900 ' + (texto.length > 14 ? 44 : 58) + 'px -apple-system, system-ui, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 12; ctx.strokeStyle = 'rgba(18,46,51,0.9)';
    ctx.strokeText(texto, 192, 64);
    ctx.fillStyle = corCss || '#f7c848';
    ctx.fillText(texto, 192, 64);
    item.textura.needsUpdate = true;
    item.vida = item.duracao = acessibilidade.reduzirAnimacoes ? 1.9 : 1.5;
    item.x = x + (Math.random() - 0.5) * 0.5;
    item.y = y;
    item.z = z;
    item.escala = escala || 3.4;
    item.sprite.visible = true;
    item.sprite.position.set(item.x, item.y, item.z);
  }
  function vooColetado(deX, deY, deZ, paraX, paraY, paraZ, cor, seguirJogador) {
    if (!voosColetados.length) return;
    var voo = null;
    for (var i = 0; i < voosColetados.length; i++) {
      if (voosColetados[i].t >= 1) { voo = voosColetados[i]; break; }
    }
    if (!voo) return;
    voo.t = 0;
    voo.de = { x: deX, y: deY, z: deZ };
    voo.para = { x: paraX, y: paraY, z: paraZ };
    voo.seguirJogador = !!seguirJogador;
    voo.caixinha.visible = !cor;
    voo.esfera.visible = !!cor;
    if (cor) voo.esfera.material = matBrilho(cor, cor, 0.9, 0.35, 0.3);
    voo.grupo.visible = true;
    voo.grupo.position.set(deX, deY, deZ);
  }
  function anelFeedback(x, z, raioFinal, cor) {
    if (!aneisFeedback.length) return;
    var item = null;
    for (var i = 0; i < aneisFeedback.length; i++) {
      if (aneisFeedback[i].t >= 1) { item = aneisFeedback[i]; break; }
    }
    if (!item) return;
    item.t = 0;
    item.raioFinal = raioFinal || 3;
    item.anel.material.color.setHex(cor || 0xf7c848);
    item.anel.position.set(x, 0.07, z);
    item.anel.visible = true;
  }
  function atualizarFeedback(dt) {
    numerosFlutuantes.forEach(function (item) {
      if (item.vida <= 0) return;
      item.vida -= dt;
      var f = 1 - Math.max(0, item.vida) / item.duracao;
      var sobe = acessibilidade.reduzirAnimacoes ? f * 0.9 : easeOutCubic(f) * 1.7;
      item.sprite.position.set(item.x, item.y + sobe, item.z);
      var pop = acessibilidade.reduzirAnimacoes ? 1 : 0.55 + 0.45 * easeOutBack(Math.min(1, f * 3.2));
      item.sprite.scale.set(item.escala * pop, item.escala * pop / 3, 1);
      item.sprite.material.opacity = f < 0.12 ? f / 0.12 : Math.max(0, 1 - Math.max(0, f - 0.62) / 0.38);
      if (item.vida <= 0) item.sprite.visible = false;
    });
    voosColetados.forEach(function (voo) {
      if (voo.t >= 1) return;
      voo.t = Math.min(1, voo.t + dt * 1.9);
      var f = easeOutCubic(voo.t);
      var para = voo.seguirJogador && jogador
        ? { x: jogador.position.x, y: 2.5, z: jogador.position.z } : voo.para;
      voo.grupo.position.set(
        voo.de.x + (para.x - voo.de.x) * f,
        voo.de.y + (para.y - voo.de.y) * f + Math.sin(f * Math.PI) * 1.5,
        voo.de.z + (para.z - voo.de.z) * f);
      voo.grupo.rotation.y += dt * 9;
      var escalaVoo = 0.65 + 0.35 * Math.sin(Math.min(1, voo.t * 1.15) * Math.PI);
      voo.grupo.scale.setScalar(escalaVoo);
      if (voo.t >= 1) {
        voo.grupo.visible = false;
        explodir(para.x, para.y, para.z, 8, 1.5, 0xf7c848);
      }
    });
    aneisFeedback.forEach(function (item) {
      if (item.t >= 1) return;
      item.t = Math.min(1, item.t + dt * 1.5);
      var raio = 0.4 + easeOutCubic(item.t) * item.raioFinal;
      item.anel.scale.set(raio, raio, 1);
      item.anel.material.opacity = 0.85 * (1 - item.t);
      if (item.t >= 1) item.anel.visible = false;
    });
  }
  /* ---------- boss de evento: chamas/faíscas grandes + exclamação ---------- */
  function texturaExclamacao() {
    var c = document.createElement('canvas'); c.width = 128; c.height = 160;
    var ctx = c.getContext('2d');
    ctx.fillStyle = 'rgba(60,32,26,0.82)';
    ctx.beginPath(); ctx.arc(64, 72, 56, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#f7583a'; ctx.lineWidth = 8; ctx.stroke();
    ctx.fillStyle = '#f7c848';
    ctx.font = '900 96px -apple-system, system-ui, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('!', 64, 76);
    return new THREE.CanvasTexture(c);
  }
  function construirBoss() {
    bossGrupo = new THREE.Group();
    var chamas = [];
    for (var i = 0; i < 6; i++) {
      var chama = new THREE.Mesh(new THREE.ConeGeometry(0.62 - i * 0.06, 2.3 - i * 0.18, 10),
        new THREE.MeshBasicMaterial({
          color: i % 2 ? 0xf7c848 : 0xf66624, transparent: true,
          opacity: 0.82, depthWrite: false
        }));
      var ang = i / 6 * Math.PI * 2;
      chama.position.set(Math.cos(ang) * 0.75, 1.7, Math.sin(ang) * 0.75);
      bossGrupo.add(chama);
      chamas.push(chama);
    }
    var anelBoss = anelChao(2.9, 0xf53516, 0.95);
    anelBoss.position.y = 0.08;
    bossGrupo.add(anelBoss);
    var exclamacao = new THREE.Sprite(new THREE.SpriteMaterial({
      map: texturaExclamacao(), transparent: true, depthWrite: false
    }));
    exclamacao.scale.set(1.5, 1.9, 1);
    exclamacao.position.y = 5.4;
    bossGrupo.add(exclamacao);
    var rotBoss = rotulo('EVENTO!', '#f98268', 3.6);
    rotBoss.position.y = 6.9;
    bossGrupo.add(rotBoss);
    bossGrupo.visible = false;
    bossGrupo.userData = { chamas: chamas, anel: anelBoss, exclamacao: exclamacao };
    scene.add(bossGrupo);
  }
  function atualizarBoss(dt) {
    if (!bossGrupo) return;
    var alvo = null;
    maquinas.forEach(function (m) {
      if (m.quebrada && m.grande && !alvo) {
        alvo = { x: m.grupo.position.x, z: m.grupo.position.z, y: 0 };
      }
    });
    if (!alvo && eventos.incendio && fogoGrupo) {
      alvo = { x: fogoGrupo.position.x, z: fogoGrupo.position.z, y: 0 };
    }
    if (!alvo && eventos.auditoriaQualidade && auditor && auditor.grupo.visible) {
      alvo = { x: auditor.grupo.position.x, z: auditor.grupo.position.z, y: 0, semChamas: true };
    }
    if (!alvo && eventos.curtoCircuito) alvo = { x: -12.8, z: -5.7, y: 0 };
    if (!alvo && (eventos.boss || estado.boss)) {
      var bossInfo = estado.boss && typeof estado.boss === 'object' ? estado.boss : {};
      if (typeof bossInfo.x === 'number' && typeof bossInfo.z === 'number') {
        alvo = { x: bossInfo.x, z: bossInfo.z, y: 0 };
      } else if (bossInfo.maquinaId) {
        maquinas.forEach(function (m) {
          if (m.id === bossInfo.maquinaId) alvo = { x: m.def.x, z: m.def.z, y: 0 };
        });
      }
      if (!alvo) {
        var quebradaQualquer = maquinas.filter(function (m) { return m.quebrada; })[0];
        alvo = quebradaQualquer
          ? { x: quebradaQualquer.def.x, z: quebradaQualquer.def.z, y: 0 }
          : { x: 5, z: -11.5, y: 0 };
      }
    }
    bossGrupo.visible = !!alvo;
    if (!alvo) return;
    bossGrupo.position.set(alvo.x, alvo.y || 0, alvo.z);
    var pulso = 1 + Math.sin(tempo * 6) * 0.07;
    bossGrupo.scale.set(pulso, 1, pulso);
    bossGrupo.userData.chamas.forEach(function (chama, idx) {
      chama.visible = !alvo.semChamas;
      chama.scale.y = 0.85 + Math.abs(Math.sin(tempo * 9 + idx * 1.4)) * 0.55;
      chama.rotation.y += dt * 3.5;
    });
    bossGrupo.userData.anel.material.opacity = 0.65 + Math.sin(tempo * 8) * 0.3;
    bossGrupo.userData.exclamacao.position.y =
      5.4 + Math.abs(Math.sin(tempo * 3.6)) * 0.45;
    var escalaExc = 1.5 * (1 + Math.sin(tempo * 7) * 0.1);
    bossGrupo.userData.exclamacao.scale.set(escalaExc, escalaExc * 1.27, 1);
    if (!alvo.semChamas && Math.random() < dt * 9) {
      explodir(alvo.x, 2.4, alvo.z, 7, 3.2, Math.random() < 0.5 ? 0xf67631 : 0xf8cd50);
    }
  }
  /* ---------- poeira dourada no sol ---------- */
  function construirPoeiraDourada() {
    var total = 170;
    var posicoes = new Float32Array(total * 3);
    for (var i = 0; i < total; i++) {
      posicoes[i * 3] = (Math.random() - 0.5) * 52;
      posicoes[i * 3 + 1] = 0.4 + Math.random() * 5.5;
      posicoes[i * 3 + 2] = (Math.random() - 0.5) * 36;
    }
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(posicoes, 3));
    poeiraDourada = new THREE.Points(geo, new THREE.PointsMaterial({
      color: 0xffcf4d, size: 0.14, transparent: true, opacity: 0,
      depthWrite: false
    }));
    scene.add(poeiraDourada);
  }
  function atualizarPoeiraDourada(dt, luzDia) {
    if (!poeiraDourada || !jogador) return;
    var alvo = acessibilidade.reduzirAnimacoes ? 0
      : luzDia * (1 - intensidadeChuva) * 0.55;
    poeiraDourada.material.opacity +=
      (alvo - poeiraDourada.material.opacity) * Math.min(1, dt * 2);
    poeiraDourada.visible = poeiraDourada.material.opacity > 0.02;
    if (!poeiraDourada.visible) return;
    poeiraDourada.position.set(jogador.position.x, 0, jogador.position.z);
    poeiraDourada.rotation.y += dt * 0.016;
    poeiraDourada.position.y = Math.sin(tempo * 0.5) * 0.25;
  }
  /* ---------- estações do ano ---------- */
  function construirEstacoes() {
    function pontosClima(total, cor, tamanho) {
      var posicoes = new Float32Array(total * 3);
      for (var i = 0; i < total; i++) {
        posicoes[i * 3] = (Math.random() - 0.5) * 54;
        posicoes[i * 3 + 1] = Math.random() * 20;
        posicoes[i * 3 + 2] = (Math.random() - 0.5) * 40;
      }
      var geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(posicoes, 3));
      var pontos = new THREE.Points(geo, new THREE.PointsMaterial({
        color: cor, size: tamanho, transparent: true, opacity: 0, depthWrite: false
      }));
      pontos.visible = false;
      scene.add(pontos);
      return pontos;
    }
    nevePontos = pontosClima(460, 0xfff8ec, 0.24);
    folhasPontos = pontosClima(280, 0xf79034, 0.22);
    /* canteiros de flores da primavera (instancing quando disponível) */
    var posicoesFlor = [];
    var canteiros = [[-4, 14.6], [4, 14.6], [-16, 3.4], [12, 3.4], [24.5, -4.6],
      [-14.6, -3.4], [8, 15.2], [-24, 15.2], [18, 14.8], [-8, -3.6]];
    canteiros.forEach(function (centro, ci) {
      for (var i = 0; i < 9; i++) {
        posicoesFlor.push([
          centro[0] + Math.sin(i * 2.7 + ci) * 1.15,
          centro[1] + Math.cos(i * 2.3 + ci) * 0.55,
          CORES_PRODUTO[(i + ci) % CORES_PRODUTO.length]
        ]);
      }
    });
    floresPrimavera = new THREE.Group();
    if (typeof THREE.InstancedMesh === 'function' && THREE.Matrix4) {
      var geoFlor = new THREE.SphereGeometry(0.17, 8, 6);
      var matFlor = new THREE.MeshStandardMaterial({ roughness: 0.6, emissive: 0xfff8ec, emissiveIntensity: 0.06 });
      var inst = new THREE.InstancedMesh(geoFlor, matFlor, posicoesFlor.length);
      var matriz = new THREE.Matrix4();
      var corTmp = new THREE.Color();
      posicoesFlor.forEach(function (p, idx) {
        matriz.makeTranslation(p[0], 0.34, p[1]);
        inst.setMatrixAt(idx, matriz);
        if (inst.setColorAt) inst.setColorAt(idx, corTmp.setHex(p[2]));
      });
      if (inst.instanceMatrix) inst.instanceMatrix.needsUpdate = true;
      floresPrimavera.add(inst);
    } else {
      posicoesFlor.forEach(function (p) {
        floresPrimavera.add(esfera(0.17, p[2], p[0], 0.34, p[1], p[2], 0.4));
      });
    }
    canteiros.forEach(function (centro) {
      floresPrimavera.add(caixa(2.9, 0.22, 1.5, 0x7a4a22, centro[0], 0.11, centro[1]));
      floresPrimavera.add(caixa(3.1, 0.14, 1.7, 0x35af33, centro[0], 0.2, centro[1], 0x279a26, 0.25));
    });
    scene.add(floresPrimavera);
  }
  function atualizarEstacao(dt) {
    var alvos = {
      primavera: { neve: 0, flores: 1, folhas: 0, sol: 0.45 },
      verao: { neve: 0, flores: 0.55, folhas: 0, sol: 1 },
      outono: { neve: 0, flores: 0.12, folhas: 1, sol: 0.3 },
      inverno: { neve: 1, flores: 0, folhas: 0, sol: 0.12 }
    };
    var alvo = alvos[estacaoAlvo] || alvos.primavera;
    Object.keys(fatorEstacao).forEach(function (chave) {
      fatorEstacao[chave] = suavizar(fatorEstacao[chave], alvo[chave], 0.55, dt);
    });
    if (chaoMesh) {
      var branco = 1 - fatorEstacao.neve * 0.28;
      chaoMesh.material.color.setRGB(
        branco + fatorEstacao.neve * 0.24,
        branco + fatorEstacao.neve * 0.26,
        branco + fatorEstacao.neve * 0.34);
    }
    capasNeve.forEach(function (capa) {
      capa.visible = fatorEstacao.neve > 0.03;
      if (capa.material) capa.material.opacity = fatorEstacao.neve * 0.95;
    });
    if (floresPrimavera) {
      floresPrimavera.visible = fatorEstacao.flores > 0.03;
      var escalaFlores = 0.35 + fatorEstacao.flores * 0.65;
      floresPrimavera.scale.set(1, escalaFlores, 1);
    }
    function cair(pontos, fator, velocidade, balanco) {
      if (!pontos || !jogador) return;
      pontos.visible = fator > 0.03 && !acessibilidade.reduzirAnimacoes;
      if (!pontos.visible) return;
      pontos.material.opacity = fator * 0.9;
      pontos.position.set(jogador.position.x, 0, jogador.position.z);
      var pos = pontos.geometry.attributes.position;
      for (var i = 0; i < pos.count; i++) {
        var y = pos.getY(i) - velocidade * dt * (0.7 + (i % 5) * 0.12);
        if (y < 0.1) y = 18 + (i % 7);
        pos.setY(i, y);
        pos.setX(i, pos.getX(i) + Math.sin(tempo * 1.7 + i) * balanco * dt);
      }
      pos.needsUpdate = true;
    }
    cair(nevePontos, fatorEstacao.neve, 2.1, 0.55);
    cair(folhasPontos, fatorEstacao.folhas, 1.5, 1.15);
  }
  /* ---------- acessibilidade visual ---------- */
  function aplicarAcessibilidade() {
    var entrada = estado.acessibilidade && typeof estado.acessibilidade === 'object'
      ? estado.acessibilidade : {};
    acessibilidade.reduzirAnimacoes = !!entrada.reduzirAnimacoes;
    acessibilidade.daltonismo = !!entrada.daltonismo;
    /* paleta alto contraste azul/laranja nas cores-chave de navegação */
    var corFluxo = acessibilidade.daltonismo ? 0x329acf : 0xf8654b;
    setasFluxo.forEach(function (seta) { seta.material.color.setHex(corFluxo); });
    if (anelBancada) anelBancada.material.color.setHex(acessibilidade.daltonismo ? 0xf67631 : 0xf99e76);
    if (anelInjetora) anelInjetora.material.color.setHex(acessibilidade.daltonismo ? 0x329acf : 0xf99e76);
    if (anelMesinha) anelMesinha.material.color.setHex(acessibilidade.daltonismo ? 0xf67631 : 0x62e3a2);
    if (anelBalcao) anelBalcao.material.color.setHex(acessibilidade.daltonismo ? 0x329acf : 0x62e3a2);
  }
  /* ---------- level-up do jogador ---------- */
  function efeitoLevelUp(nivelNovo) {
    if (!jogador) return;
    jogador.userData.popT = 0;
    dispararGesto(jogador, 'comemorar', 1.25);
    anelFeedback(jogador.position.x, jogador.position.z, 3.4, 0xf7c848);
    anelFeedback(jogador.position.x, jogador.position.z, 2.1, 0x62e3a2);
    explodir(jogador.position.x, 2.6, jogador.position.z, 46, 3.4, 0xf7c848);
    explodir(jogador.position.x, 1.6, jogador.position.z, 30, 2.6, 0xf99e76);
    soltarCoracoes(jogador.position.x, 2.8, jogador.position.z, 6);
    numeroFlutuante('NÍVEL ' + nivelNovo + '!', jogador.position.x, 4.6,
      jogador.position.z, '#ffcf4d', 4.2);
  }

  /* ================= colisores ================= */
  function colisoresBase() {
    var lista = [
      aabb(POS.bancada.x, POS.bancada.z, 3.1, 1.6),
      aabb(POS.mesinha.x, POS.mesinha.z, 3.3, 1.6),
      aabb(POS.pilha.x, POS.pilha.z, 3.6, 2.8),
      aabb(POS.caminhaoFornecedor.x, POS.caminhaoFornecedor.z, 2.3, 5.2),
      aabb(-2.7, 16.7, 0.6, 0.6), aabb(2.7, 16.7, 0.6, 0.6),
      aabb(-3.6, POS.entrada.z, 1.1, 1.1), aabb(3.6, POS.entrada.z, 1.1, 1.1),
      aabb(5.4, POS.entrada.z, 1.2, 1.2)
    ];
    return lista.concat(colisoresArvoresPostes, colisoresCarrosParados,
      colisoresEscritorio());
  }
  var COLISORES_CONSTRUCAO = {
    galpao: function () {
      return [
        aabb(-12, -5, 4, 0.7), aabb(5.65, -5, 25.3, 0.7), aabb(22.35, -5, 3.3, 0.7),
        aabb(5, -18, 38.6, 0.7),
        aabb(-14, -15.4, 0.7, 5.2), aabb(-14, -7.6, 0.7, 5.2),
        aabb(24, -11.5, 0.7, 13.6),
        aabb(-12.8, -5.75, 1.7, 0.9),   /* quadro elétrico */
        aabb(12, -5.75, 0.9, 0.9)       /* cano/registro */
      ];
    },
    injetora: function () { return [aabb(-8.5, LINHA_Z, 3.6, 4.2)]; },
    esteira: function () {
      return [aabb(19.5, -9.6, 1.9, 3.8), aabb(19.5, -5.9, 1.9, 3.8),
        aabb(19.5, -2.2, 1.9, 3.8), aabb(19.5, 1.5, 1.9, 3.8),
        aabb(POS.balcao.x, POS.balcao.z, 4.7, 1.9)];
    },
    alimentador: function () {
      return [aabb(-15.4, LINHA_Z, 3.4, 1.8), aabb(-12.2, LINHA_Z, 3.2, 1.8), aabb(-17.2, LINHA_Z, 1.8, 2)];
    },
    roboSoldaPlaca: function () { return [aabb(-2.5, -14.6, 1.9, 1.9), aabb(-2.5, LINHA_Z, 2.6, 2.1)]; },
    salaLimpa: function () {
      return [
        aabb(0.8, -13.9, 0.5, 3.8), aabb(0.8, -10.1, 0.5, 1.8), aabb(0.8, -11.5, 0.5, 1.9),
        aabb(7.2, -13.9, 0.5, 3.8), aabb(7.2, -10.1, 0.5, 1.8), aabb(7.2, -11.5, 0.5, 1.9),
        aabb(4, -15.8, 6.6, 0.5), aabb(3.2, -9.2, 4.8, 0.5), aabb(7.0, -9.2, 0.6, 0.5)
      ];
    },
    roboMontagem: function () { return [aabb(4, -14.4, 1.9, 1.9), aabb(4, LINHA_Z, 2.6, 2.1)]; },
    testesQualidade: function () {
      return [aabb(10.5, -14.6, 1.9, 1.9), aabb(10.5, LINHA_Z, 3, 2.4), aabb(12.7, -9.9, 1.3, 1.3)];
    },
    roboEmbalagem: function () {
      return [aabb(15.5, -14.6, 1.9, 1.9), aabb(15.5, LINHA_Z, 2.4, 2.1), aabb(POS.palete.x, POS.palete.z, 2.4, 2.4)];
    },
    agv: function () { return []; }, /* colisor dinâmico */
    expansao: function () { return [aabb(7.5, -16.6, 27.4, 1.7), aabb(22.6, -16.6, 2, 1.4)]; },
    linhaCompleta: function () {
      var lista = [];
      for (var i = 0; i < 7; i++) lista.push(aabb(-11 + i * 5.3, LINHA_Z - 2.2, 0.55, 0.55));
      return lista;
    },
    fernandaCare: function () { return [aabb(4, -20.2, 42.5, 2.4)]; }
  };
  function reconstruirColisores() {
    colisoresAtivos = colisoresBase();
    colisoresDetalheV12.forEach(function (item) {
      if (!item.requer || construido(item.requer)) colisoresAtivos.push(item.caixa);
    });
    ORDEM.forEach(function (id) {
      if (construido(id) && COLISORES_CONSTRUCAO[id]) {
        colisoresAtivos = colisoresAtivos.concat(COLISORES_CONSTRUCAO[id]());
      }
    });
    if (construido('galpao')) {
      portoes.forEach(function (p) { colisoresAtivos.push(p.colisor); });
    }
    colisorAgv.ativo = construido('agv');
    colisoresAtivos.push(colisorAgv, colisorEmpilhadeira, colisorCliente, colisorUrgente,
      colisorBaseManut, colisorBau, colisorGerador, colisorNobreak, colisorSolar,
      colisorPilhasExpedicao, colisorPD);
    if (veiculo) colisoresAtivos.push(veiculo.colisor);
    colisoresAtivos = colisoresAtivos.concat(colisoresAlas);
  }

  /* ================= partículas ================= */
  function construirParticulas() {
    var total = 420;
    var posicoes = new Float32Array(total * 3);
    var cores = new Float32Array(total * 3);
    particulasDados = [];
    for (var i = 0; i < total; i++) {
      posicoes[i * 3 + 1] = -10;
      particulasDados.push({ vida: 0, vx: 0, vy: 0, vz: 0 });
    }
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(posicoes, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(cores, 3));
    particulas = new THREE.Points(geo, new THREE.PointsMaterial({
      size: 0.32, vertexColors: true, transparent: true, opacity: 0.95, depthWrite: false
    }));
    scene.add(particulas);
    var totalFumaca = 220;
    var posFumaca = new Float32Array(totalFumaca * 3);
    fumacaDados = [];
    for (var j = 0; j < totalFumaca; j++) {
      posFumaca[j * 3 + 1] = -10;
      fumacaDados.push({ vida: 0, vx: 0, vy: 0, vz: 0 });
    }
    var geoFumaca = new THREE.BufferGeometry();
    geoFumaca.setAttribute('position', new THREE.BufferAttribute(posFumaca, 3));
    fumacaEscura = new THREE.Points(geoFumaca, new THREE.PointsMaterial({
      color: 0x2b4a61, size: 0.62, transparent: true, opacity: 0.5, depthWrite: false
    }));
    scene.add(fumacaEscura);
  }
  function explodir(x, y, z, qtd, forca, corHex) {
    if (!particulas) return;
    if (acessibilidade.reduzirAnimacoes) qtd = Math.ceil(qtd * 0.35);
    var pos = particulas.geometry.attributes.position;
    var cores = particulas.geometry.attributes.color;
    var cor = new THREE.Color(corHex === undefined ? 0xffc21c : corHex);
    var paletaFesta = [0xff5da2, 0xffc21c, 0x00d2b8, 0x38b6ff, 0x9b6bff, 0xff6b57];
    var feitas = 0;
    for (var i = 0; i < particulasDados.length && feitas < qtd; i++) {
      var d = particulasDados[i];
      if (d.vida > 0) continue;
      d.vida = 0.55 + Math.random() * 0.55;
      var a = Math.random() * Math.PI * 2;
      var v = (0.6 + Math.random()) * (forca || 2.4);
      d.vx = Math.cos(a) * v; d.vz = Math.sin(a) * v;
      d.vy = 2.2 + Math.random() * 2.8;
      pos.setXYZ(i, x, y, z);
      /* mistura a cor do evento com a paleta viva: confete cartoon */
      var corParticula = (feitas % 5 < 3) ? cor
        : new THREE.Color(paletaFesta[(feitas + i) % paletaFesta.length]);
      cores.setXYZ(i, corParticula.r, corParticula.g, corParticula.b);
      feitas++;
    }
    pos.needsUpdate = true;
    cores.needsUpdate = true;
  }
  function soltarFumaca(x, y, z, qtd, escura) {
    if (!fumacaEscura) return;
    fumacaEscura.material.color.setHex(escura === false ? 0xafc0cc : 0x2b4a61);
    var pos = fumacaEscura.geometry.attributes.position;
    var feitas = 0;
    for (var i = 0; i < fumacaDados.length && feitas < qtd; i++) {
      var d = fumacaDados[i];
      if (d.vida > 0) continue;
      d.vida = 1.1 + Math.random() * 0.9;
      d.vx = (Math.random() - 0.5) * 0.7;
      d.vz = (Math.random() - 0.5) * 0.7;
      d.vy = 1.5 + Math.random() * 1.1;
      pos.setXYZ(i, x + (Math.random() - 0.5) * 0.7, y, z + (Math.random() - 0.5) * 0.7);
      feitas++;
    }
    pos.needsUpdate = true;
  }
  function barraProgresso(x, y, z, cor) {
    var grupo = new THREE.Group();
    var fundo = new THREE.Sprite(new THREE.SpriteMaterial({ color: 0x243e50, transparent: true, opacity: 0.85, depthWrite: false }));
    fundo.scale.set(2.5, 0.34, 1);
    grupo.add(fundo);
    var frente = new THREE.Sprite(new THREE.SpriteMaterial({ color: cor || 0x62e3a2, transparent: true, opacity: 0.95, depthWrite: false }));
    frente.scale.set(0.01, 0.24, 1);
    grupo.add(frente);
    grupo.position.set(x, y, z);
    grupo.visible = false;
    scene.add(grupo);
    return {
      grupo: grupo, frente: frente,
      definir: function (f) {
        f = Math.max(0, Math.min(1, f));
        grupo.visible = f > 0.01 && f < 0.999;
        frente.scale.x = Math.max(0.01, 2.34 * f);
        frente.position.x = -1.17 + 1.17 * f;
      },
      esconder: function () { grupo.visible = false; }
    };
  }

  /* ================= rotas por corredores (grafo + BFS) ================= */
  var NOS = {
    baseManut: [-10.9, -14.2], corredorOeste: [-11.4, -8.2],
    injetora: [-8.5, -8.2], solda: [-2.5, -8.2], salaLimpa: [4, -8.2],
    testes: [10.5, -8.2], embalagem: [15.5, -8.2], saida: [17.2, -8.2],
    portaoOeste: [-8.5, -3.6], patioOeste: [-8.5, 0.6],
    bancada: [-12, 1.8], mesinha: [-6, 1.8], doca: [-16.8, 0.8], docaNorte: [-16.8, -6],
    patioCentro: [0, 2.6], patioLeste: [9, 2.6], esteiraOeste: [16.7, -0.5],
    sulEsteira: [19.5, 5.6], expedicao: [23, 6.2], palete: [24.4, 1.8],
    balcao: [23, 7.6], estacionamento: [-20, 5.4], entrada: [0, 12.5], recepcao: [-4, 6]
  };
  var ARESTAS = [
    ['baseManut', 'corredorOeste'], ['corredorOeste', 'injetora'], ['injetora', 'solda'],
    ['solda', 'salaLimpa'], ['salaLimpa', 'testes'], ['testes', 'embalagem'],
    ['embalagem', 'saida'], ['saida', 'esteiraOeste'], ['injetora', 'portaoOeste'],
    ['portaoOeste', 'patioOeste'], ['patioOeste', 'bancada'], ['bancada', 'mesinha'],
    ['mesinha', 'patioCentro'], ['patioOeste', 'doca'], ['doca', 'docaNorte'],
    ['doca', 'estacionamento'], ['patioCentro', 'patioLeste'], ['patioLeste', 'esteiraOeste'],
    ['patioLeste', 'sulEsteira'], ['sulEsteira', 'expedicao'], ['expedicao', 'palete'],
    ['expedicao', 'balcao'], ['patioCentro', 'entrada'], ['patioCentro', 'recepcao'],
    ['recepcao', 'mesinha'], ['entrada', 'expedicao']
  ];
  function noMaisPerto(x, z) {
    var melhor = null, menor = Infinity;
    Object.keys(NOS).forEach(function (id) {
      var d = distancia(x, z, NOS[id][0], NOS[id][1]);
      if (d < menor) { menor = d; melhor = id; }
    });
    return melhor;
  }
  function caminhoEntre(deX, deZ, paraX, paraZ) {
    var inicio = noMaisPerto(deX, deZ), fim = noMaisPerto(paraX, paraZ);
    var fila = [inicio], veioDe = {}, visitados = {};
    visitados[inicio] = true;
    while (fila.length) {
      var atual = fila.shift();
      if (atual === fim) break;
      ARESTAS.forEach(function (aresta) {
        var vizinho = aresta[0] === atual ? aresta[1] : (aresta[1] === atual ? aresta[0] : null);
        if (vizinho && !visitados[vizinho]) {
          visitados[vizinho] = true;
          veioDe[vizinho] = atual;
          fila.push(vizinho);
        }
      });
    }
    var ids = [], cursor = fim;
    while (cursor) { ids.unshift(cursor); cursor = veioDe[cursor]; }
    var pontos = ids.map(function (id) { return { x: NOS[id][0], z: NOS[id][1] }; });
    pontos.push({ x: paraX, z: paraZ });
    return pontos;
  }
  /* anda ao longo do caminho com colisão (deslize); true quando chegou */
  function andarCaminho(ent, velocidade, dt) {
    if (!ent.caminho || ent.trecho >= ent.caminho.length) return true;
    var alvo = ent.caminho[ent.trecho];
    var g = ent.grupo;
    var dx = alvo.x - g.position.x, dz = alvo.z - g.position.z;
    var d = Math.sqrt(dx * dx + dz * dz);
    if (d < 0.35) { ent.trecho++; return ent.trecho >= ent.caminho.length; }
    var passo = Math.min(d, velocidade * dt);
    var novo = resolverMovimento(g.position, dx / d * passo, dz / d * passo, 0.42, colisoresAtivos, LIMITE_JOGADOR);
    var andou = distancia(g.position.x, g.position.z, novo.x, novo.z);
    g.position.x = novo.x; g.position.z = novo.z;
    var alvoAngulo = Math.atan2(dx, dz);
    var diff = alvoAngulo - g.userData.angulo;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    g.userData.angulo += diff * Math.min(1, dt * 10);
    g.rotation.y = g.userData.angulo;
    ent.andando = andou > passo * 0.25;
    if (!ent.andando) { /* travado num canto: pula pro próximo ponto */
      ent.travado = (ent.travado || 0) + dt;
      if (ent.travado > 1.6) { ent.travado = 0; ent.trecho++; }
    } else ent.travado = 0;
    return false;
  }
  function criarPessoas() {
    npcs = []; manutentores = [];
    var uniformes = [0x00bfa6, 0xff5da2, 0xff6b57, 0x2979ff, 0xffc21c];
    for (var i = 0; i < 5; i++) {
      var npc = pessoa({ camisa: uniformes[i], capacete: i % 2 ? 0xfff8ec : 0xe3cf9f });
      npc.position.set(-8 + i * 3, 0, 2.6);
      npc.visible = false;
      scene.add(npc);
      npcs.push({ grupo: npc, caminho: [], trecho: 0, espera: Math.random() * 3, andando: false });
    }
    /* pool de manutentores: até 18 (6 por especialidade); quem aparece,
       com qual capacete/colete/ferramenta, vem de estado.manutentores
       via aplicarVisualManutentor() no sincronizar */
    for (var m = 0; m < MAX_MANUTENTORES; m++) {
      var manutentor = pessoa({
        camisa: 0x2b4a61, capacete: 0xf7c848, colete: 0xffc21c, chave: true
      });
      var casa = posicaoBaseManutentor(m);
      manutentor.position.set(casa.x, 0, casa.z);
      /* tablet/notebook do programador (tela ciano acesa) */
      var tablet = new THREE.Group();
      tablet.add(caixa(0.56, 0.72, 0.07, 0x243e50, 0, 0, 0));
      var tabletTelaMat = new THREE.MeshStandardMaterial({
        color: 0x0b2d3a, emissive: 0x53bbde, emissiveIntensity: 1.1, roughness: 0.3
      });
      var tabletTela = new THREE.Mesh(geoCaixa(0.46, 0.6, 0.03), tabletTelaMat);
      tabletTela.position.set(0, 0, 0.05);
      tablet.add(tabletTela);
      tablet.add(caixa(0.56, 0.06, 0.42, 0x2b4a61, 0, -0.38, 0.2)); /* teclado */
      tablet.position.set(-0.62, 1.5, 0.42);
      tablet.rotation.x = -0.35;
      tablet.visible = false;
      manutentor.add(tablet);
      /* maleta do eletricista (azul, faixa amarela) */
      var maleta = new THREE.Group();
      maleta.add(caixa(0.72, 0.5, 0.34, 0x187aad, 0, 0, 0, 0x126c9b, 0.35));
      maleta.add(caixa(0.74, 0.14, 0.36, 0xf7c848, 0, 0.05, 0, 0xf6bc29, 0.55));
      maleta.add(caixa(0.4, 0.1, 0.12, 0x2b4a61, 0, 0.32, 0));
      maleta.position.set(-0.68, 0.72, 0.15);
      maleta.visible = false;
      manutentor.add(maleta);
      /* faixa dourada no capacete p/ grau alto (>=3) */
      var faixaDourada = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.07, 8, 20),
        mat(0xf7c236, 0xe07b1f, 0.85));
      faixaDourada.rotation.x = Math.PI / 2;
      faixaDourada.position.y = 2.6;
      faixaDourada.visible = false;
      manutentor.add(faixaDourada);
      /* ícone flutuante da especialidade sobre a cabeça */
      var iconeEsp = new THREE.Sprite(new THREE.SpriteMaterial({
        transparent: true, depthWrite: false
      }));
      iconeEsp.scale.set(0.85, 0.85, 1);
      iconeEsp.position.set(0, 3.95, 0);
      iconeEsp.visible = false;
      manutentor.add(iconeEsp);
      manutentor.visible = false;
      scene.add(manutentor);
      manutentores.push({
        grupo: manutentor, caminho: [], trecho: 0, estado: 'base',
        alvo: null, espera: 0, andando: false, indice: m, grau: 0,
        especialidade: null, assinaturaVisual: '', casa: casa,
        equipamentos: normalizarEquipamentosManutentor(null), raridade: 0,
        tablet: tablet, tabletTelaMat: tabletTelaMat, maleta: maleta, faixaDourada: faixaDourada,
        iconeEsp: iconeEsp, rotuloGrau: null, rotuloGrauTexto: ''
      });
    }
  }

  /* ================= quebras / manutenção ================= */
  var maquinas = [];
  var DEF_MAQUINAS = [
    { id: 'injetora', nome: 'Injetora de silicone', etapa: 0, x: -8.5, z: LINHA_Z, anelX: -8.5, anelZ: -8.2, topo: 4.7 },
    { id: 'roboSoldaPlaca', nome: 'Robô de solda de placa', etapa: 1, x: -2.5, z: -14.6, anelX: -2.5, anelZ: -9.3, topo: 3.4 },
    { id: 'roboMontagem', nome: 'Robô de montagem', etapa: 2, x: 4, z: -14.4, anelX: 4, anelZ: -8.2, topo: 3.4 },
    { id: 'testesQualidade', nome: 'Testes e calibração', etapa: 3, x: 10.5, z: -14.6, anelX: 10.5, anelZ: -8.7, topo: 3.6 },
    { id: 'roboEmbalagem', nome: 'Robô de embalagem', etapa: 4, x: 15.5, z: -14.6, anelX: 15.5, anelZ: -9.3, topo: 3.4 },
    { id: 'esteira', nome: 'Esteira', etapa: -1, x: 19.5, z: -4, anelX: 16.9, anelZ: -4, topo: 2.1 },
    { id: 'agv', nome: 'AGV', etapa: -1, x: 26.5, z: 6.5, anelX: 26.5, anelZ: 6.5, topo: 2.2 }
  ];
  function roboDaMaquina(id) {
    if (id === 'roboSoldaPlaca') return roboSolda;
    if (id === 'roboMontagem') return roboMontagem;
    if (id === 'testesQualidade') return roboTestes;
    if (id === 'roboEmbalagem') return roboEmbalagem;
    return null;
  }
  function registrarMaquinas() {
    maquinas = DEF_MAQUINAS.map(function (def) {
      var grupo = new THREE.Group();
      var poste = cilindro(0.07, 0.09, 1.1, 0x2b4a61, 0, 0.55, 0);
      grupo.add(poste);
      var giro = new THREE.Group();
      giro.position.y = 1.25;
      var luzVermelha = esfera(0.24, 0xf53516, 0.22, 0, 0, 0xf53516, 2.2);
      giro.add(luzVermelha);
      var feixe = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.7, 12, 1, true),
        new THREE.MeshBasicMaterial({ color: 0xf53516, transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false }));
      feixe.rotation.z = Math.PI / 2;
      feixe.position.x = 1.0;
      giro.add(feixe);
      grupo.add(giro);
      var placa = rotulo('QUEBROU!', '#f98268', 3.4);
      placa.position.set(0, 2.2, 0);
      grupo.add(placa);
      var placaGrande = rotulo('QUEBRA GRANDE!', '#f7583a', 4.4);
      placaGrande.position.set(0, 2.2, 0);
      placaGrande.visible = false;
      grupo.add(placaGrande);
      /* placa do tipo da OS (elétrica/mecânica/software), uma por especialidade, pré-criada */
      var placasTipo = {};
      Object.keys(ESPECIALIDADES).forEach(function (tipo) {
        var placaTipo = rotulo(ESPECIALIDADES[tipo].rotuloOS,
          ESPECIALIDADES[tipo].corCss, 3.1);
        placaTipo.position.set(0, 3.05, 0);
        placaTipo.visible = false;
        grupo.add(placaTipo);
        placasTipo[tipo] = placaTipo;
      });
      grupo.position.set(def.x, def.topo, def.z);
      grupo.visible = false;
      scene.add(grupo);
      var anel = anelChao(2.1, 0xf7c848, 0.9);
      anel.position.set(def.anelX, 0.05, def.anelZ);
      anel.visible = false;
      scene.add(anel);
      return {
        def: def, id: def.id, nome: def.nome, etapa: def.etapa,
        quebrada: false, grande: false, lento: false, progresso: 0,
        proximaQuebra: Infinity, grupo: grupo, giro: giro, placa: placa,
        placaGrande: placaGrande, placasTipo: placasTipo, anel: anel,
        luzGiro: luzVermelha, feixeGiro: feixe,
        osNumero: null, osTipo: null,
        barra: barraProgresso(def.anelX, 3.1, def.anelZ, 0x62e3a2),
        timerFumaca: 0, manutentor: null
      };
    });
  }
  function agendarQuebra(m) {
    var preventiva = nivel('preventiva');
    var intervalo = (180 + Math.random() * 180) * (1 + 0.6 * preventiva);
    m.proximaQuebra = tempo + intervalo;
  }
  function maquinasQuebradas() { return maquinas.filter(function (m) { return m.quebrada; }); }
  function maquinaQuebradaEtapa(etapa) {
    return maquinas.some(function (m) { return m.quebrada && m.etapa === etapa; });
  }
  /* giroflex + anel + placa na cor/ícone do tipo da OS da máquina
     (amarelo elétrica, laranja mecânica, roxo software); sem OS
     sincronizada ainda, volta ao vermelho/amarelo genérico */
  function aplicarIndicadorOS(m) {
    var os = m.quebrada ? osDaMaquina(estado.ordensServico, m.id) : null;
    var tipo = os ? normalizarEspecialidade(os.tipo) : null;
    m.osNumero = os ? os.numero : null;
    m.osTipo = tipo;
    var cor = tipo ? ESPECIALIDADES[tipo].cor : 0xf53516;
    if (m.luzGiro) m.luzGiro.material = mat(cor, cor, 2.2);
    if (m.feixeGiro) m.feixeGiro.material.color.setHex(cor);
    if (m.anel) m.anel.material.color.setHex(tipo ? cor : 0xf7c848);
    if (m.placasTipo) {
      Object.keys(m.placasTipo).forEach(function (t) {
        m.placasTipo[t].visible = !!m.quebrada && t === tipo;
      });
    }
  }
  /* solta o alvo e manda o NPC de volta à vaga dele na base */
  function mandarParaBase(ent) {
    if (ent.alvo && ent.alvo.manutentor === ent) ent.alvo.manutentor = null;
    ent.alvo = null;
    ent.estado = 'voltando';
    ent.andando = false;
    ent.caminho = caminhoEntre(ent.grupo.position.x, ent.grupo.position.z,
      ent.casa.x, ent.casa.z);
    ent.trecho = 0;
  }
  function quebrarMaquina(m) {
    m.quebrada = true;
    m.progresso = 0;
    m.grande = Math.random() < 0.18;
    m.lento = false;
    m.grupo.visible = true;
    m.placa.visible = !m.grande;
    m.placaGrande.visible = m.grande;
    m.anel.visible = true;
    /* a OS ainda não veio do app: indicador genérico até o sincronizar
       trazer estado.ordensServico (ninguém é despachado antes disso) */
    aplicarIndicadorOS(m);
    var robo = roboDaMaquina(m.id);
    if (robo) robo.rotation.z = 0.16; /* parado torto */
    explodir(m.def.x, m.def.topo, m.def.z, m.grande ? 46 : 26, 3, 0xf67631);
    soltarFumaca(m.def.x, m.def.topo, m.def.z, m.grande ? 14 : 7, true);
    chamarHook('maquinaQuebrou', m.id);
    if (m.grande) chamarHook('quebraGrande', m.id);
  }
  function consertarMaquina(m, porManutentor) {
    if (!m.quebrada) return;
    var ent = m.manutentor;
    var manutentorIndice = porManutentor && ent ? ent.indice : null;
    m.quebrada = false;
    m.grande = false;
    m.progresso = 0;
    m.grupo.visible = false;
    m.anel.visible = false;
    m.barra.esconder();
    aplicarIndicadorOS(m); /* limpa osTipo/osNumero e a placa do tipo */
    var robo = roboDaMaquina(m.id);
    if (robo) robo.rotation.z = 0;
    explodir(m.def.x, m.def.topo, m.def.z, 40, 3.2, 0x62e3a2);
    soltarCoracoes(m.def.x, m.def.topo + 0.5, m.def.z, 3);
    anelFeedback(m.def.anelX, m.def.anelZ, 3, 0x62e3a2);
    numeroFlutuante('Consertada!', m.def.x, m.def.topo + 1.7, m.def.z, '#62e3a2', 3.6);
    if (ent) { dispararGesto(ent.grupo, 'comemorar', 0.9); mandarParaBase(ent); }
    else if (jogador) dispararGesto(jogador, 'comemorar', 0.9);
    m.manutentor = null;
    agendarQuebra(m);
    chamarHook('maquinaConsertada', m.id, !!porManutentor, manutentorIndice);
  }

  /* ================= eventos aleatórios: estado ================= */
  var eventos = {};
  var progressoEvento = { incendio: 0, curtoCircuito: 0, vazamento: 0 };
  var temExtintor = false;
  var barrasEvento = {};
  function semEnergia() { return !!eventos.quedaEnergia; }
  function semMateriaPrima() { return !!(eventos.faltaMateriaPrima || eventos.greveFornecedor); }
  function criarBarrasEvento() {
    barrasEvento = {
      incendio: barraProgresso(20.3, 3.6, -14.2, 0xf67631),
      curtoCircuito: barraProgresso(-12.8, 3.9, -6.6, 0xf7c848),
      vazamento: barraProgresso(12, 4.9, -6.6, 0x69bcdd)
    };
  }
  function resolverEvento(tipo) {
    eventos[tipo] = false;
    progressoEvento[tipo] = 0;
    if (barrasEvento[tipo]) barrasEvento[tipo].esconder();
    aplicarEventoVisual(tipo, false);
    chamarHook('eventoResolvido', tipo);
  }

  /* ================= sistemas finais: P&D, outdoor, banco, 2ª planta ================= */
  var placaPD = null, outdoorMarketing = null, bancoRua = null, segundaPlanta = null;
  function corCapaProduto() {
    var n = estado.produtoNivel || 0;
    return n >= 2 ? 0xd99a16 : (n >= 1 ? 0x198177 : 0xf99e76);
  }
  function construirSistemasFinais() {
    placaPD = new THREE.Group();
    placaPD.add(caixa(6.5, 3.4, 3.4, 0xc9edc9, 0, 1.7, 0));
    placaPD.add(caixa(6.9, 0.4, 3.8, 0x2bb7a1, 0, 3.6, 0, 0x079f8d, 0.5));
    for (var i = 0; i < 3; i++) placaPD.add(caixa(1.6, 1.7, 0.12, 0x0b2d3a, -2 + i * 2, 1.9, 1.76, 0x53bbde, 0.8));
    placaPD.add(cilindro(0.35, 0.45, 1.1, 0xf99e76, 2.4, 0.55, 2.1, 0xf8654b, 0.5));
    var rotPD = rotulo('P&D · LABORATÓRIO', '#79d8a9', 5.6);
    rotPD.position.set(0, 4.8, 0.8);
    placaPD.add(rotPD);
    placaPD.position.set(-23.5, 0, -18.6);
    placaPD.visible = false;
    scene.add(placaPD);
    outdoorMarketing = new THREE.Group();
    outdoorMarketing.add(caixa(0.3, 4.6, 0.3, 0x447496, -2.6, 2.3, 0));
    outdoorMarketing.add(caixa(0.3, 4.6, 0.3, 0x447496, 2.6, 2.3, 0));
    outdoorMarketing.add(caixa(8.6, 3.1, 0.24, 0xfff8ec, 0, 6.1, 0, 0xf99e76, 0.65));
    var rotOut = rotulo('Fernanda Care · bem-estar feminino', '#ffb08a', 8.2);
    rotOut.position.set(0, 6.1, 0.4);
    outdoorMarketing.add(rotOut);
    outdoorMarketing.position.set(13, 0, 17.7);
    outdoorMarketing.visible = false;
    scene.add(outdoorMarketing);
    bancoRua = new THREE.Group();
    bancoRua.add(caixa(12, 5.2, 1.6, 0xe2c29c, 0, 2.6, 0));
    bancoRua.add(caixa(12.5, 0.55, 2, 0x279a26, 0, 5.45, 0, 0x35af33, 0.5));
    for (var j = 0; j < 4; j++) bancoRua.add(caixa(2, 2.7, 0.14, 0x243e50, -4.2 + j * 2.8, 2.1, -0.85, 0x62e3a2, 0.55));
    var rotBanco = rotulo('BANCO', '#82d97c', 5.5);
    rotBanco.position.set(0, 6.9, 0);
    bancoRua.add(rotBanco);
    bancoRua.position.set(15, 0, 24.8);
    scene.add(bancoRua);
    segundaPlanta = new THREE.Group();
    segundaPlanta.add(caixa(26, 7.5, 3, 0xfff8ec, 0, 3.75, 0));
    segundaPlanta.add(caixa(26.6, 0.7, 3.5, 0xf8654b, 0, 7.8, 0, 0xf53516, 0.6));
    for (var k = 0; k < 7; k++) segundaPlanta.add(caixa(2.6, 4.2, 0.16, 0x135566, -10.5 + k * 3.5, 3.2, 1.58, 0x2bb7a1, 0.7));
    var rotSegunda = rotulo('Fernanda Care · Planta 2', '#ffb08a', 9);
    rotSegunda.position.set(0, 9.8, 1);
    segundaPlanta.add(rotSegunda);
    segundaPlanta.position.set(43, 0, -13);
    segundaPlanta.rotation.y = -0.55;
    segundaPlanta.visible = false;
    scene.add(segundaPlanta);
  }

  /* ================= cadeia produtiva ================= */
  function etapasAtivas() {
    var etapas = [];
    if (construido('injetora')) etapas.push(0);
    if (construido('roboSoldaPlaca')) etapas.push(1);
    if (construido('roboMontagem') || construido('salaLimpa')) etapas.push(2);
    if (construido('testesQualidade')) etapas.push(3);
    if (construido('roboEmbalagem')) etapas.push(4);
    return etapas;
  }
  function duracaoEtapa(etapa) {
    var base = [2.6, 2.4, 2.6, 2.2, 2.0][etapa];
    if (etapa === 2 && !construido('roboMontagem')) base = 4.4;      /* montagem manual na sala limpa */
    if (etapa === 2 && construido('salaLimpa')) base *= 0.82;
    var ids = ['injetora', 'roboSoldaPlaca', 'roboMontagem', 'testesQualidade', 'roboEmbalagem'];
    var mult = 1 + 0.16 * nivel(ids[etapa]) + 0.25 * nivel('linhaCompleta') +
      0.4 * nivel('expansao') + 0.1 * nivel('plc');
    return base / mult;
  }
  function fatorSeguranca(idRobo) {
    for (var i = 0; i < zonasRobo.length; i++) {
      var zona = zonasRobo[i];
      if (zona.id !== idRobo) continue;
      if (jogador && distancia(jogador.position.x, jogador.position.z, zona.x, zona.z) < zona.raio) {
        return nivel('cortinaLuz') > 0 ? 0.45 : 0; /* sem cortina: robô PARA */
      }
      return 1;
    }
    return 1;
  }
  function tokenVisual() {
    var g = new THREE.Group();
    g.add(caixa(1.5, 0.16, 1.15, 0x198177, 0, 0.72, 0, 0x38c28a, 0.35)); /* bandeja */
    var disp = dispositivo(1.3, false);
    disp.position.y = 0.82;
    g.add(disp);
    var caixinha = caixinhaProduto(1.25);
    caixinha.position.y = 0.8;
    caixinha.visible = false;
    g.add(caixinha);
    g.userData = { disp: disp, caixinha: caixinha };
    return g;
  }
  function alimentarLinha(qtd) {
    var aceitas = 0;
    for (var i = 0; i < qtd; i++) {
      if (tokens.length >= 14) break;
      var g = tokenVisual();
      g.position.set(POS.injetora.x - 2.6, 0, LINHA_Z);
      scene.add(g);
      tokens.push({ grupo: g, etapa: -1, estado: 'andando', timer: 0, processando: -1 });
      aceitas++;
    }
    return aceitas;
  }
  function nascerPecaPronta(pertoBancada) {
    var cx = pertoBancada ? POS.bancada.x : POS.saida.x;
    var cz = pertoBancada ? POS.bancada.z + 4.3 : -8.6;
    var a = Math.random() * Math.PI * 2, r = 0.5 + Math.random() * 1.5;
    var x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r * 0.65;
    var g = new THREE.Group();
    var produto = (estado.produtoNivel || 0) >= 1 || construido('roboEmbalagem')
      ? caixinhaProduto(1.15) : dispositivo(1.35, true);
    produto.position.y = 0.55;
    g.add(produto);
    g.add(anelChao(0.85, 0xf99e76, 0.8));
    g.position.set(x, 0, z);
    scene.add(g);
    pecas.push({ grupo: g, produto: produto, x: x, z: z, fase: Math.random() * 6.28 });
  }
  function consumirPecaPronta() {
    if (!pecas.length) return false;
    var p = pecas.shift();
    scene.remove(p.grupo);
    return true;
  }
  function nascerComponente() {
    var x = -18.4 + (Math.random() - 0.5) * 2.4;
    var z = 0.9 + (Math.random() - 0.5) * 1.7;
    var g = new THREE.Group();
    var comp = componenteMesh(1.15);
    comp.position.y = 0.5;
    g.add(comp);
    g.add(anelChao(0.9, 0x57ce9b, 0.8));
    g.position.set(x, 0, z);
    scene.add(g);
    componentesChao.push({ grupo: g, comp: comp, x: x, z: z, fase: Math.random() * 6.28 });
  }
  /* Pilha proporcional à CAPACIDADE REAL (3+3/nível de mochila): a
     altura mostra a fração cheia — 3/3 é pilha alta, 3/33 é pilhinha —
     e cada caixinha cresce com o nível da mochila. Barra de carga sobre
     a cabeça muda de cor conforme enche (verde -> dourado -> vermelho). */
  function atualizarPilhas(qtdPecas, qtdComponentes) {
    function quantidadeValida(qtd) {
      return typeof qtd === 'number' && isFinite(qtd)
        ? Math.max(0, Math.floor(qtd)) : null;
    }
    var pecas = quantidadeValida(qtdPecas);
    var componentes = quantidadeValida(qtdComponentes);
    if (pecas !== null) estado.carregando = pecas;
    if (componentes !== null) estado.chapas = componentes;
    if (pecas !== null) carregandoVisual = pecas;
    if (componentes !== null) chapasVisual = componentes;
    var capacidade = capacidadeMochila(equipJogador.mochila);
    var escalaItem = 0.6 + Math.min(equipJogador.mochila, 10) * 0.038;
    function montarPilha(grupo, qtd, maxItens, criarItem, alturaCheia) {
      if (!grupo || qtd === null) return;
      var mostrar = qtd === 0 ? 0 : Math.max(1, Math.min(qtd, maxItens));
      var fracao = Math.min(1, qtd / capacidade);
      var assinatura = qtd + '|' + capacidade + '|' + equipJogador.mochila;
      if (grupo.userData.assinaturaPilha !== assinatura ||
          grupo.children.length !== mostrar) {
        grupo.userData.assinaturaPilha = assinatura;
        while (grupo.children.length) grupo.remove(grupo.children[0]);
        var alturaAlvo = 0.35 + alturaCheia * fracao;
        for (var i = 0; i < mostrar; i++) {
          var item = criarItem(i);
          var f = mostrar > 1 ? i / (mostrar - 1) : 0;
          item.position.y = mostrar > 1 ? f * alturaAlvo : 0;
          item.position.x = (i % 2 ? 0.07 : -0.07) * (1 - f * 0.5);
          item.rotation.y = i % 2 ? 0.15 : -0.11;
          grupo.add(item);
        }
        if (qtd > 0) grupo.userData.popT = 0;
      }
      grupo.visible = qtd > 0;
      if (grupo.userData.popT !== undefined && grupo.userData.popT < 1) {
        grupo.userData.popT = Math.min(1, grupo.userData.popT + 0.14);
        grupo.scale.setScalar(0.82 + 0.18 * easeOutBack(grupo.userData.popT));
      } else {
        grupo.scale.setScalar(1);
      }
    }
    montarPilha(pilhaCarregada, pecas, 12, function () {
      return caixinhaProduto(escalaItem);
    }, 3.1);
    montarPilha(pilhaComponentes, componentes, 9, function (i) {
      var comp = componenteMesh(escalaItem + 0.12);
      comp.rotation.y = i * 0.4;
      return comp;
    }, 2.2);
    /* mochila aparece com nível>0 ou carregando; cresce com nível+carga */
    if (jogador && jogador.userData.equip) {
      var total = Math.max(0, carregandoVisual) + Math.max(0, chapasVisual);
      var fracaoTotal = Math.min(1, total / (capacidade * 2));
      var mochila = jogador.userData.equip.mochila;
      mochila.visible = equipJogador.mochila > 0 || total > 0;
      var escalaMochila = (0.78 + Math.min(equipJogador.mochila, 10) * 0.075) *
        (0.88 + fracaoTotal * 0.3);
      mochila.scale.set(escalaMochila, escalaMochila, escalaMochila);
      if (jogador.userData.equip.alcas) {
        jogador.userData.equip.alcas.visible = mochila.visible;
      }
    }
    /* barra de carga */
    if (barraCarga) {
      var totalBarra = Math.max(0, pecas === null ? carregandoVisual : pecas) +
        Math.max(0, componentes === null ? chapasVisual : componentes);
      var fracaoBarra = Math.min(1, totalBarra / (capacidade * 2));
      barraCarga.grupo.visible = totalBarra > 0;
      barraCarga.frente.scale.x = Math.max(0.02, 1.5 * fracaoBarra);
      barraCarga.frente.position.x = -0.75 + 0.75 * fracaoBarra;
      barraCarga.frente.material.color.setHex(
        acessibilidade.daltonismo
          ? (fracaoBarra > 0.92 ? 0xf67631 : 0x329acf)
          : (fracaoBarra > 0.92 ? 0xf7583a : fracaoBarra > 0.6 ? 0xf7c848 : 0x62e3a2));
      var textoCarga = totalBarra + '/' + (capacidade * 2);
      if (barraCarga.texto !== textoCarga) {
        barraCarga.texto = textoCarga;
        rotuloDinamico(barraCarga.grupo, 'rotulo', textoCarga, '#fff8ec', 1.7, 0, 0.42, 0);
      }
    }
  }
  function atualizarTokens(dt) {
    var ativas = etapasAtivas();
    var injetoraOcupada = false;
    for (var i = tokens.length - 1; i >= 0; i--) {
      var tk = tokens[i];
      var proximaEtapa = -1;
      for (var e = 0; e < ativas.length; e++) {
        if (ativas[e] > tk.etapa) { proximaEtapa = ativas[e]; break; }
      }
      var alvoX = proximaEtapa >= 0 ? ETAPAS_X[proximaEtapa] : POS.saida.x;
      if (tk.estado === 'andando') {
        if (semEnergia()) continue;
        var dx = alvoX - tk.grupo.position.x;
        var passo = Math.min(Math.abs(dx), 2.7 * dt);
        tk.grupo.position.x += dx >= 0 ? passo : -passo;
        tk.grupo.position.y = Math.abs(Math.sin(tempo * 9 + i)) * 0.03;
        if (Math.abs(dx) < 0.14) {
          if (proximaEtapa < 0) {
            if (pecas.length < 16) {
              explodir(POS.saida.x, 1.5, LINHA_Z, 18, 2.4, 0xf99e76);
              nascerPecaPronta(false);
              scene.remove(tk.grupo);
              tokens.splice(i, 1);
            }
          } else {
            tk.etapa = proximaEtapa;
            tk.processando = proximaEtapa;
            tk.estado = 'processando';
            tk.timer = duracaoEtapa(proximaEtapa);
          }
        }
      } else {
        var etapa = tk.processando;
        if (etapa === 0) injetoraOcupada = true;
        var idsRobo = [null, 'roboSoldaPlaca', 'roboMontagem', 'testesQualidade', 'roboEmbalagem'];
        var fator = 1;
        if (semEnergia() || maquinaQuebradaEtapa(etapa)) fator = 0;
        else if (idsRobo[etapa]) fator = fatorSeguranca(idsRobo[etapa]);
        tk.timer -= dt * fator;
        var u = tk.grupo.userData.disp.userData;
        var total = duracaoEtapa(etapa);
        if (etapa === 0 && tk.timer < total * 0.5) {
          u.silicone.material = mat(0xf8654b, 0xf53516, 0.65);
        } else if (etapa === 1 && fator > 0 && Math.random() < dt * 9) {
          var ps = pontaMundo(roboSolda);
          explodir(ps.x, ps.y, ps.z, 5, 2.2, 0xf8cd50);
        } else if (etapa === 2 && tk.timer < total * 0.55) {
          u.capa.visible = true; u.tela.visible = true; u.sensor.visible = true;
        } else if (etapa === 3 && tk.timer < total * 0.6) {
          u.tela.material = mat(0x0b2d3a, 0x53bbde, 1.6); /* tela acende nos testes */
          u.sensor.material = mat(0x62e3a2, 0x27ca7b, 1.5);
        } else if (etapa === 4 && tk.timer < total * 0.45) {
          tk.grupo.userData.disp.visible = false;
          tk.grupo.userData.caixinha.visible = true;      /* caixinha Fernanda Care */
        }
        if (tk.timer <= 0) {
          if (etapa === 3 && construido('testesQualidade') && !refugoVoando) {
            var chanceRefugo = Math.max(0.02, 0.13 - 0.022 * nivel('testesQualidade'));
            if (Math.random() < chanceRefugo) {
              var defeituosa = dispositivo(1.1, true);
              defeituosa.position.set(ETAPAS_X[3], 1.5, LINHA_Z);
              scene.add(defeituosa);
              refugoVoando = { grupo: defeituosa, t: 0, deX: ETAPAS_X[3], deZ: LINHA_Z };
            }
          }
          tk.estado = 'andando';
          tk.processando = -1;
        }
      }
    }
    /* molde da injetora abrindo/fechando */
    if (injetora && grupos.injetora.visible) {
      var fecha = injetoraOcupada && !semEnergia() && !maquinaQuebradaEtapa(0)
        ? 0.34 + Math.abs(Math.sin(tempo * 5.2)) * 0.34 : 0.68;
      injetora.moldeE.position.x += (-fecha - injetora.moldeE.position.x) * Math.min(1, dt * 14);
      injetora.moldeD.position.x += (fecha - injetora.moldeD.position.x) * Math.min(1, dt * 14);
    }
    if (refugoVoando) {
      refugoVoando.t += dt * 1.5;
      var t = refugoVoando.t;
      refugoVoando.grupo.position.x = refugoVoando.deX + (12.7 - refugoVoando.deX) * t;
      refugoVoando.grupo.position.z = refugoVoando.deZ + (-9.9 - refugoVoando.deZ) * t;
      refugoVoando.grupo.position.y = 1.5 + Math.sin(Math.min(1, t) * Math.PI) * 1.7 - t * 0.5;
      refugoVoando.grupo.rotation.y += dt * 7;
      if (t >= 1) {
        explodir(12.7, 1.4, -9.9, 10, 1.6, 0xf98268);
        scene.remove(refugoVoando.grupo);
        refugoVoando = null;
      }
    }
  }
  function desenharGraficoBiofeedback() {
    if (!testes) return;
    var ctx = testes.telaCtx;
    ctx.fillStyle = '#135566'; ctx.fillRect(0, 0, 256, 144);
    ctx.strokeStyle = 'rgba(143,184,168,0.35)'; ctx.lineWidth = 1;
    for (var gx = 0; gx < 256; gx += 32) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, 144); ctx.stroke(); }
    for (var gy = 0; gy < 144; gy += 24) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(256, gy); ctx.stroke(); }
    ctx.strokeStyle = '#62e3a2'; ctx.lineWidth = 4; ctx.beginPath();
    for (var x = 0; x <= 256; x += 4) {
      var y = 82 - Math.sin(x * 0.055 + tempo * 4) * 26 - Math.sin(x * 0.16 + tempo * 7) * 12;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.fillStyle = '#ffb08a';
    ctx.font = 'bold 17px system-ui, sans-serif';
    ctx.fillText('biofeedback', 12, 24);
    testes.telaTextura.needsUpdate = true;
  }

  /* ================= ambiente: dia/noite, clima ================= */
  var COR_DIA = null, COR_NOITE = null, COR_CHUVA = null, COR_ENTARDECER = null;
  function atualizarAmbiente(dt) {
    if (!COR_DIA) {
      COR_DIA = new THREE.Color(0xffffff); COR_NOITE = new THREE.Color(0x101c4f);
      COR_CHUVA = new THREE.Color(0x7d9bb8); COR_ENTARDECER = new THREE.Color(0xff9e57);
    }
    timerClima -= dt;
    if (timerClima <= 0) {
      timerClima = 55 + Math.random() * 45;
      chovendo = Math.random() < 0.32;
    }
    var alvoChuva = eventos.tempestade ? 1 : (chovendo ? 0.65 : 0);
    intensidadeChuva += (alvoChuva - intensidadeChuva) * Math.min(1, dt * 0.5);
    var faseDia = (tempo / 260 + 0.3) % 1;
    var angulo = faseDia * Math.PI * 2;
    var alturaSol = Math.sin(angulo);
    var luzDia = Math.max(0, Math.min(1, alturaSol * 1.5 + 0.22));
    var noite = 1 - luzDia;
    if (semEnergia()) { luzDia *= 0.32; noite = Math.max(noite, 0.82); }
    var corCeu = new THREE.Color().copy(COR_NOITE).lerp(COR_DIA, luzDia);
    if (alturaSol > -0.18 && alturaSol < 0.28 && !semEnergia()) {
      corCeu.lerp(COR_ENTARDECER, 0.55 * (1 - Math.abs(alturaSol - 0.05) / 0.24));
    }
    corCeu.lerp(COR_CHUVA, intensidadeChuva * 0.24);
    ceuDomo.material.color.copy(corCeu);
    /* fundo/fog: azul claro de dia -> azul-marinho rico a noite */
    var corFundo = new THREE.Color(0x101c4f).lerp(new THREE.Color(0xaee3ff), luzDia);
    if (alturaSol > -0.18 && alturaSol < 0.28 && !semEnergia()) {
      corFundo.lerp(COR_ENTARDECER, 0.45 * (1 - Math.abs(alturaSol - 0.05) / 0.24));
    }
    corFundo.lerp(COR_CHUVA, intensidadeChuva * 0.20);
    scene.background = corFundo;
    if (scene.fog) scene.fog.color.copy(corFundo);
    noiteAtual = noite;
    solMesh.position.set(Math.cos(angulo) * 78, alturaSol * 52 + 4, -62);
    solMesh.lookAt(camera.position);
    var opacidadeSol = Math.max(0, Math.min(1, alturaSol * 2.4)) * (1 - intensidadeChuva * 0.85);
    solMesh.userData.disco.material.opacity = opacidadeSol;
    solMesh.userData.halo.material.opacity =
      opacidadeSol * (0.2 + fatorEstacao.sol * 0.22) *
      (1 + Math.sin(tempo * 1.8) * 0.12);
    luaMesh.position.set(-Math.cos(angulo) * 78, -alturaSol * 52 + 8, -62);
    luaMesh.lookAt(camera.position);
    var opacidadeLua = Math.max(0, Math.min(1, -alturaSol * 2.2)) * (1 - intensidadeChuva * 0.8);
    luaMesh.userData.disco.material.opacity = opacidadeLua;
    luaMesh.userData.crateras.forEach(function (cratera) {
      cratera.material.opacity = opacidadeLua * 0.8;
    });
    passaros.forEach(function (passaro) {
      passaro.visible = luzDia > 0.45 && intensidadeChuva < 0.4 &&
        !acessibilidade.reduzirAnimacoes;
      if (!passaro.visible) return;
      passaro.position.x += dt * passaro.userData.velocidade;
      passaro.position.y += Math.sin(tempo * 3 + passaro.userData.fase) * dt * 0.7;
      if (passaro.position.x > 52) passaro.position.x = -52;
      var baterAsa = 0.75 + Math.abs(Math.sin(tempo * 9 + passaro.userData.fase)) * 0.45;
      passaro.scale.set(1.7, 0.85 * baterAsa, 1);
    });
    estrelas.material.opacity = noite * 0.9 * (1 - intensidadeChuva);
    flashRelampago = Math.max(0, flashRelampago - dt * 5);
    if (eventos.tempestade && Math.random() < dt * 0.22) {
      flashRelampago = 1;
      relampagoMesh.position.x = (Math.random() - 0.5) * 70;
      explodir(relampagoMesh.position.x, 8, -30, 8, 2, 0xfff8ec);
    }
    relampagoMesh.material.opacity = flashRelampago * 0.9;
    /* sol de dia, luar azulado à noite; a sombra suave segue o jogador */
    var focoX = jogador ? jogador.position.x : 0;
    var focoZ = jogador ? jogador.position.z : 0;
    if (alturaSol > -0.05) {
      /* Fase A: pico do sol contido (era ~2.7 c/ base) p/ branco
         reter detalhe sem lavar a saturacao cartoon */
      luzSol.intensity = 0.28 + luzDia * (1.62 + fatorEstacao.sol * 0.35) +
        flashRelampago * 1.4;
      luzSol.position.set(focoX + Math.cos(angulo) * 32, 27 + alturaSol * 15, focoZ + 14);
      luzSol.color.setHex(alturaSol < 0.25 ? 0xff9e57 : 0xffe0b2);
    } else {
      luzSol.intensity = 0.3 + flashRelampago * 1.6;
      luzSol.position.set(focoX - Math.cos(angulo) * 30, 30, focoZ + 10);
      luzSol.color.setHex(0x8fb8ff); /* luar azul */
    }
    if (luzSol.target) {
      luzSol.target.position.set(focoX, 0, focoZ);
      luzSol.target.updateMatrixWorld();
    }
    luzAmbiente.intensity = 0.16 + luzDia * 0.12 + flashRelampago * 0.8; /* Fase A */
    /* lanterna do capacete do jogador acende no escuro */
    if (jogador && jogador.userData.equip && jogador.userData.equip.lanterna.visible) {
      var equipLuz = jogador.userData.equip;
      var forcaLanterna = Math.max(noite, intensidadeChuva * 0.20);
      equipLuz.lenteMat.emissiveIntensity = 0.25 + forcaLanterna * 1.9; /* Fase A: teto ~2.15 (era 3.45) */
      equipLuz.feixeMat.opacity = forcaLanterna * 0.16;
      if (equipLuz.luzLanterna) {
        equipLuz.luzLanterna.intensity =
          forcaLanterna * (0.9 + Math.min(equipJogador.capacete, 6) * 0.22);
      }
    }
    cidadeMats.forEach(function (m) {
      m.emissiveIntensity = 0.03 + noite * 0.34;
    });
    brilhosChao.forEach(function (brilho, idx) {
      brilho.material.opacity = 0.035 + intensidadeChuva * 0.16 +
        noite * 0.07 + Math.sin(tempo * 2.2 + idx * 1.7) * 0.012;
    });
    var emergencia = semEnergia() && (nivel('gerador') > 0 || nivel('nobreak') > 0);
    postes.forEach(function (poste) {
      var aceso = semEnergia() ? (emergencia ? 1.3 : 0.04) : 0.25 + noite * 1.45; /* Fase A: teto ~1.7 */
      poste.userData.lampadaMat.emissiveIntensity = aceso + Math.sin(tempo * 3 + poste.userData.fase) * 0.14 * noite;
      poste.userData.cone.material.opacity = semEnergia()
        ? (emergencia ? 0.13 : 0) : noite * 0.15;
    });
    var brilhoJanelas = semEnergia() ? (emergencia ? 0.7 : 0.05) : 0.3 + noite * 1.05; /* Fase A: teto ~1.35 */
    if (janelasMatsGalpao.length) {
      janelasMatsGalpao.forEach(function (m) { m.emissiveIntensity = brilhoJanelas; });
    } else if (janelasMat) janelasMat.emissiveIntensity = brilhoJanelas;
    luzesGalpao.forEach(function (luz) {
      luz.intensity = semEnergia() ? (emergencia ? 0.75 : 0.04) : 0.3 + noite * 1.25;
      luz.color.setHex(emergencia ? 0xf9d372 : 0xefdbc8);
    });
    faixasLuzGalpao.forEach(function (faixaMat) {
      faixaMat.emissiveIntensity = semEnergia() ? (emergencia ? 0.8 : 0.05) : 0.55 + noite * 0.7; /* Fase A: teto ~1.25 */
    });
    if (solarMat) solarMat.emissiveIntensity = 0.18 + luzDia * (1 - intensidadeChuva) * 0.95;
    nuvens.forEach(function (nuvem) {
      nuvem.position.y += Math.sin(tempo * 0.45 + nuvem.position.z) * dt * 0.12;
      nuvem.rotation.y += dt * 0.012;
      nuvem.position.x += dt * nuvem.userData.velocidade *
        (eventos.tempestade ? 3.2 : 1) *
        (acessibilidade.reduzirAnimacoes ? 0.25 : 1);
      if (nuvem.position.x > 52) nuvem.position.x = -52;
      nuvem.children.forEach(function (bola) {
        bola.material.color.copy(new THREE.Color(0xffffff)).lerp(new THREE.Color(0x3d4f7a),
          Math.max(noite * 0.75, intensidadeChuva * 0.8));
      });
    });
    var vento = eventos.tempestade ? 0.16 : 0.045;
    arvores.forEach(function (arvore) {
      var balancoArvore = Math.sin(tempo * (eventos.tempestade ? 3.4 : 1.4) + arvore.userData.fase);
      arvore.userData.copa.rotation.z = balancoArvore * vento;
      arvore.userData.copa.rotation.x = Math.cos(tempo * 1.1 + arvore.userData.fase) * vento * 0.6;
      arvore.userData.copa.position.x = balancoArvore * vento * 0.7;
      var respiroCopa = 1 + Math.sin(tempo * 1.8 + arvore.userData.fase) * 0.018;
      arvore.userData.copa.scale.set(respiroCopa, 2 - respiroCopa, respiroCopa);
    });
    /* chuva caindo ao redor do jogador */
    chuva.visible = intensidadeChuva > 0.03;
    if (chuva.visible) {
      chuva.material.opacity = intensidadeChuva * 0.75;
      chuva.position.set(jogador.position.x, 0, jogador.position.z);
      var pos = chuva.geometry.attributes.position;
      var queda = (eventos.tempestade ? 26 : 17) * dt;
      for (var i = 0; i < pos.count; i++) {
        var y = pos.getY(i) - queda;
        if (y < 0) y = 21 + Math.random() * 2;
        pos.setY(i, y);
        if (eventos.tempestade) pos.setX(i, pos.getX(i) + dt * 5 > 23 ? -23 : pos.getX(i) + dt * 5);
      }
      pos.needsUpdate = true;
    }
    pocoas.forEach(function (poca) { poca.material.opacity = intensidadeChuva * 0.5; });
    return { noite: noite, luzDia: luzDia };
  }
  function moverVeiculo(grupo, destino, velocidade, dt, raio, colisorProprio) {
    var dx = destino.x - grupo.position.x, dz = destino.z - grupo.position.z;
    var d = Math.sqrt(dx * dx + dz * dz);
    if (d < 0.3) return true;
    var passo = Math.min(d, velocidade * dt);
    var estavaAtivo = colisorProprio ? colisorProprio.ativo : false;
    if (colisorProprio) colisorProprio.ativo = false;
    var novo = resolverMovimento(grupo.position, dx / d * passo, dz / d * passo, raio, colisoresAtivos, LIMITE_JOGADOR);
    if (colisorProprio) colisorProprio.ativo = estavaAtivo;
    grupo.position.x = novo.x; grupo.position.z = novo.z;
    var alvoAngulo = Math.atan2(dx, dz);
    var diff = alvoAngulo - grupo.rotation.y;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    grupo.rotation.y += diff * Math.min(1, dt * 5);
    return distancia(grupo.position.x, grupo.position.z, destino.x, destino.z) < 0.35;
  }
  function atualizarColisorDinamico(colisor, grupo, w, d) {
    colisor.minX = grupo.position.x - w / 2; colisor.maxX = grupo.position.x + w / 2;
    colisor.minZ = grupo.position.z - d / 2; colisor.maxZ = grupo.position.z + d / 2;
  }

  /* ================= pessoas, Ravena, veículos ================= */
  var DESTINOS_NPC = ['solda', 'salaLimpa', 'testes', 'embalagem', 'doca', 'balcao',
    'recepcao', 'patioLeste', 'estacionamento', 'injetora'];
  function atualizarNpcs(dt) {
    npcs.forEach(function (npc) {
      if (!npc.grupo.visible) return;
      var trabalhando = false;
      if (npc.espera > 0) {
        npc.espera -= dt;
        trabalhando = npc.espera > 1.2;
        npc.andando = false;
      } else if (andarCaminho(npc, 2.3, dt)) {
        var destinoId = DESTINOS_NPC[Math.floor(Math.random() * DESTINOS_NPC.length)];
        npc.caminho = caminhoEntre(npc.grupo.position.x, npc.grupo.position.z, NOS[destinoId][0], NOS[destinoId][1]);
        npc.trecho = 0;
        npc.espera = 1.5 + Math.random() * 3.5;
      }
      if (!npc.andando && !trabalhando && Math.random() < dt * 0.16) {
        dispararGesto(npc.grupo, Math.random() < 0.5 ? 'acenar' : 'falar', 1.25);
      }
      animarPessoa(npc.grupo, !!npc.andando, 2.3, dt, trabalhando);
    });
    if (auditor && auditor.grupo.visible) {
      if (auditor.espera > 0) {
        auditor.espera -= dt;
        auditor.andando = false;
        auditor.grupo.userData.bracoD.rotation.x = -1.2 + Math.sin(tempo * 5) * 0.18; /* anotando */
      } else if (andarCaminho(auditor, 2.0, dt)) {
        var destinoAuditor = DESTINOS_NPC[Math.floor(Math.random() * DESTINOS_NPC.length)];
        auditor.caminho = caminhoEntre(auditor.grupo.position.x, auditor.grupo.position.z,
          NOS[destinoAuditor][0], NOS[destinoAuditor][1]);
        auditor.trecho = 0;
        auditor.espera = 2.5 + Math.random() * 2.5;
      }
      if (auditor.espera <= 0) animarPessoa(auditor.grupo, !!auditor.andando, 2.0, dt, false);
    }
  }
  var GRAUS_MANUTENTOR = [
    { nome: 'Aprendiz' }, { nome: 'Técnico' }, { nome: 'Sênior' },
    { nome: 'Especialista' }, { nome: 'Engenheiro' }
  ];
  /* textura do ícone flutuante da especialidade: símbolo DESENHADO
     no canvas (raio / chave / monitor), sem emoji */
  var cacheIconesEspecialidade = {};
  function materialIconeEspecialidade(tipo) {
    if (cacheIconesEspecialidade[tipo]) return cacheIconesEspecialidade[tipo];
    var def = ESPECIALIDADES[tipo];
    var c = document.createElement('canvas'); c.width = 160; c.height = 160;
    var ctx = c.getContext('2d');
    ctx.fillStyle = 'rgba(23,58,58,0.78)';
    ctx.beginPath(); ctx.arc(80, 80, 68, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = def.corCss; ctx.lineWidth = 9; ctx.stroke();
    ctx.fillStyle = def.corCss;
    ctx.strokeStyle = def.corCss;
    if (def.simbolo === 'raio') {
      ctx.beginPath();
      ctx.moveTo(92, 26); ctx.lineTo(50, 90); ctx.lineTo(75, 90);
      ctx.lineTo(63, 134); ctx.lineTo(113, 66); ctx.lineTo(86, 66);
      ctx.closePath(); ctx.fill();
    } else if (def.simbolo === 'chave') {
      ctx.save();
      ctx.translate(80, 82); ctx.rotate(-0.7);
      ctx.fillRect(-11, -6, 22, 62);                    /* cabo */
      ctx.beginPath(); ctx.arc(0, -30, 31, 0, Math.PI * 2); ctx.fill(); /* boca */
      ctx.fillStyle = 'rgba(23,58,58,1)';
      ctx.beginPath(); ctx.arc(15, -46, 20, 0, Math.PI * 2); ctx.fill(); /* abertura */
      ctx.beginPath(); ctx.arc(0, -30, 13, 0, Math.PI * 2); ctx.fill(); /* centro */
      ctx.restore();
    } else { /* monitor com </> */
      ctx.lineWidth = 8;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(34, 40, 92, 66, 10); else ctx.rect(34, 40, 92, 66);
      ctx.stroke();
      ctx.font = '900 36px -apple-system, system-ui, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('</>', 80, 75);
      ctx.fillRect(72, 108, 16, 14);
      ctx.fillRect(52, 124, 56, 8);
    }
    cacheIconesEspecialidade[tipo] = new THREE.SpriteMaterial({
      map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false
    });
    return cacheIconesEspecialidade[tipo];
  }
  /* visual do NPC pela especialidade + grau; só é chamado quando a
     assinatura (especialidade|grau) dele muda no sincronizar */
  function aplicarVisualManutentor(ent, especialidade, grau) {
    ent.especialidade = especialidade;
    ent.grau = grauValido(grau);
    ent.assinaturaVisual = (especialidade || '?') + '|' + ent.grau + '|' + (ent.nome || '');
    var def = ESPECIALIDADES[especialidade] || {
      nome: 'Manutentor', simbolo: null, capacete: 0xfff8ec, colete: 0xf9da79,
      camisa: 0x2b4a61, corCss: '#f9d372', ferramenta: null
    };
    var u = ent.grupo.userData;
    var brilho = ent.grau >= 4 ? 0.6 : 0.22;
    u.capaceteMesh.material = mat(def.capacete, def.capacete, brilho);
    u.abaCapacete.material = mat(def.capacete, def.capacete, brilho);
    if (u.coleteMesh) u.coleteMesh.material = mat(def.colete, def.colete, 0.35);
    u.camisaMeshes.forEach(function (mesh) { mesh.material = mat(def.camisa); });
    /* ferramenta da especialidade: maleta (elétrica), chave (mecânica), tablet (software) */
    ent.maleta.visible = def.ferramenta === 'maleta';
    ent.tablet.visible = def.ferramenta === 'tablet';
    if (u.chave) u.chave.visible = def.ferramenta === 'chave';
    ent.faixaDourada.visible = ent.grau >= 3;
    ent.faixaDourada.scale.setScalar(ent.grau >= 4 ? 1.15 : 1);
    if (especialidade) {
      ent.iconeEsp.material = materialIconeEspecialidade(especialidade);
      ent.iconeEsp.visible = true;
    } else {
      ent.iconeEsp.visible = false;
    }
    var texto = (ent.nome ? ent.nome + ' · ' : '') + def.nome +
      ' · ' + GRAUS_MANUTENTOR[ent.grau].nome;
    if (ent.rotuloGrauTexto !== texto) {
      ent.rotuloGrauTexto = texto;
      if (ent.rotuloGrau) ent.grupo.remove(ent.rotuloGrau);
      ent.rotuloGrau = rotulo(texto, ent.grau >= 4 ? '#ffcf4d' : def.corCss, 2.7);
      ent.rotuloGrau.position.set(0, 3.3, 0);
      ent.grupo.add(ent.rotuloGrau);
    }
    aplicarEquipamentosManutentor(ent);
  }
  /* sincronizar() da equipe/OS: só mexe na cena quando a assinatura de
     estado.manutentores + estado.ordensServico muda de fato */
  var assinaturaManutencaoAtual = null;
  function atualizarEquipeManutencao() {
    var lista = Array.isArray(estado.manutentores) ? estado.manutentores : [];
    var assinatura = assinaturaManutencao(lista, estado.ordensServico);
    if (assinatura === assinaturaManutencaoAtual) return;
    assinaturaManutencaoAtual = assinatura;
    var qtd = 0;
    manutentores.forEach(function (ent, idx) {
      var dados = lista[idx];
      if (!dados || typeof dados !== 'object') {
        /* saiu da equipe (ou além do pool): libera a máquina e some */
        if (ent.alvo && ent.alvo.manutentor === ent) ent.alvo.manutentor = null;
        ent.alvo = null; ent.estado = 'base'; ent.caminho = []; ent.trecho = 0;
        ent.andando = false; ent.especialidade = null; ent.assinaturaVisual = '';
        ent.grupo.visible = false;
        ent.grupo.position.set(ent.casa.x, 0, ent.casa.z);
        return;
      }
      qtd++;
      var especialidade = normalizarEspecialidade(dados.especialidade);
      var grau = grauValido(dados.grau);
      ent.equipamentos = normalizarEquipamentosManutentor(dados.equipamentos);
      ent.nome = typeof dados.nome === 'string' ? dados.nome : '';
      ent.multiplicador = dados.multiplicador;
      ent.velocidade = dados.velocidade;
      ent.qualidade = dados.qualidade;
      ent.xpMult = dados.xpMult;
      ent.raridade = Math.max(ent.equipamentos.raridade,
        raridadeMaxima(dados.raridades, dados.raridadeMaxima),
        indiceRaridade(dados.raridade));
      var eraVisivel = ent.grupo.visible;
      if (ent.assinaturaVisual !== (especialidade || '?') + '|' + grau + '|' + (ent.nome || '')) {
        aplicarVisualManutentor(ent, especialidade, grau);
      } else {
        ent.especialidade = especialidade;
        ent.grau = grau;
        aplicarEquipamentosManutentor(ent);
      }
      ent.grupo.visible = true;
      if (!eraVisivel) { /* contratado: aparece na vaga dele na base */
        ent.alvo = null; ent.estado = 'base'; ent.caminho = []; ent.trecho = 0;
        ent.andando = false;
        ent.grupo.position.set(ent.casa.x, 0, ent.casa.z);
      } else if (ent.alvo) {
        /* equipe/OS mudou no meio do caminho: só continua se ainda for o
           especialista do tipo da OS e, havendo responsável, for ele */
        var os = osDaMaquina(estado.ordensServico, ent.alvo.id);
        var responsavel = os ? indiceValido(os.responsavelIndice) : null;
        if (!ent.alvo.quebrada || !os ||
            normalizarEspecialidade(os.tipo) !== ent.especialidade ||
            (responsavel !== null && responsavel !== idx)) {
          mandarParaBase(ent);
        }
      }
    });
    if (baseManutGrupo) baseManutGrupo.visible = qtd > 0;
    colisorBaseManut.ativo = qtd > 0;
    maquinas.forEach(function (m) { if (m.quebrada) aplicarIndicadorOS(m); });
  }
  /* despacha NPCs pras OS abertas seguindo escolherAtribuicoesOS():
     sem OS da máquina ou sem especialista livre, ninguém parte */
  function atribuirOSPendentes() {
    var atribuicoes = escolherAtribuicoesOS({
      maquinas: maquinasQuebradas().map(function (m) {
        return { id: m.id, grande: m.grande, ocupada: !!m.manutentor };
      }),
      manutentores: manutentores.map(function (ent) {
        return {
          especialidade: ent.especialidade, grau: ent.grau,
          livre: ent.grupo.visible && ent.estado === 'base' && !ent.alvo
        };
      }),
      ordensServico: estado.ordensServico
    });
    atribuicoes.forEach(function (atribuicao) {
      var m = null;
      maquinas.forEach(function (maquina) {
        if (maquina.id === atribuicao.maquinaId) m = maquina;
      });
      var ent = manutentores[atribuicao.manutentorIndice];
      if (!m || !ent || !m.quebrada || m.manutentor || ent.alvo) return;
      ent.alvo = m;
      m.manutentor = ent;
      ent.estado = 'indo';
      ent.andando = false;
      ent.caminho = caminhoEntre(ent.grupo.position.x, ent.grupo.position.z,
        m.def.anelX, m.def.anelZ);
      ent.trecho = 0;
      aplicarIndicadorOS(m);
      chamarHook('osAtribuida', atribuicao.numero, atribuicao.manutentorIndice);
    });
  }
  function atualizarManutentores(dt) {
    atribuirOSPendentes();
    manutentores.forEach(function (ent) {
      if (!ent.grupo.visible) {
        if (ent.alvo) { /* saiu da equipe no meio do caminho */
          if (ent.alvo.manutentor === ent) ent.alvo.manutentor = null;
          ent.alvo = null; ent.estado = 'base'; ent.caminho = []; ent.trecho = 0;
        }
        return;
      }
      var trabalhando = false;
      if (ent.estado === 'indo') {
        if (!ent.alvo || !ent.alvo.quebrada) mandarParaBase(ent);
        else if (andarCaminho(ent, velocidadeManutentor(ent.equipamentos, false, fatorVelocidadeManutentor(ent)), dt)) ent.estado = 'consertando';
      } else if (ent.estado === 'consertando') {
        var m = ent.alvo;
        if (!m || !m.quebrada) {
          mandarParaBase(ent);
        } else {
          trabalhando = true;
          ent.andando = false;
          ent.grupo.rotation.y = Math.atan2(m.def.x - ent.grupo.position.x, m.def.z - ent.grupo.position.z);
          m.progresso += dt / tempoReparoManutentor(ent, m);
          if (Math.random() < dt * 7) explodir(m.def.x, 1.6, m.def.z, 4, 1.7, 0xf8cd50);
          if (m.progresso >= 1) consertarMaquina(m, true); /* já manda p/ base */
        }
      } else if (ent.estado === 'voltando') {
        if (andarCaminho(ent, velocidadeManutentor(ent.equipamentos, true, fatorVelocidadeManutentor(ent)), dt)) ent.estado = 'base';
      }
      animarPessoa(ent.grupo, !!ent.andando, velocidadeManutentor(ent.equipamentos, false, fatorVelocidadeManutentor(ent)), dt, trabalhando);
    });
  }
  function atualizarQuebras(dt, jogadorTrabalhando) {
    var quebradas = maquinasQuebradas();
    var teto = maquinas.filter(function (m) { return construido(m.id); }).length >= 6 ? 2 : 1;
    maquinas.forEach(function (m) {
      if (!construido(m.id)) return;
      if (m.proximaQuebra === Infinity) agendarQuebra(m);
      if (!m.quebrada && tempo >= m.proximaQuebra && quebradas.length < teto && !semEnergia()) {
        quebrarMaquina(m);
        quebradas.push(m);
      }
      if (!m.quebrada) return;
      if (m.id === 'agv' && agv) {
        m.grupo.position.set(agv.grupo.position.x, m.def.topo, agv.grupo.position.z);
        m.anel.position.set(agv.grupo.position.x, 0.05, agv.grupo.position.z);
        m.barra.grupo.position.set(agv.grupo.position.x, 3.1, agv.grupo.position.z);
      }
      m.giro.rotation.y += dt * (m.grande ? 11 : 7);
      m.anel.material.opacity = 0.6 + Math.sin(tempo * 7) * 0.35;
      m.timerFumaca -= dt;
      if (m.timerFumaca <= 0) {
        m.timerFumaca = m.grande ? 0.1 : 0.22;
        soltarFumaca(m.grupo.position.x, m.def.topo + 0.4, m.grupo.position.z, m.grande ? 3 : 2, true);
        if (Math.random() < 0.5) explodir(m.grupo.position.x, m.def.topo, m.grupo.position.z, 3, 1.8, 0xf67631);
      }
      /* conserto manual: jogador parado no anel */
      var anelX = m.id === 'agv' && agv ? agv.grupo.position.x : m.def.anelX;
      var anelZ = m.id === 'agv' && agv ? agv.grupo.position.z : m.def.anelZ;
      var jogadorNoAnel = distancia(jogador.position.x, jogador.position.z, anelX, anelZ) < 2.3;
      if (jogadorNoAnel && movimento.x === 0 && movimento.z === 0) {
        var estoque = estado.estoquePecas || nivel('estoquePecas') || 0;
        var acelera = 1 + Math.min(estoque, 6) * 0.22;
        var fator = (m.grande && m.lento) ? 0.55 : 1;
        m.progresso += dt / 4 * acelera * fator;
        jogadorTrabalhando.valor = true;
        if (Math.random() < dt * 8) explodir(m.def.x, 1.7, m.def.z, 4, 1.7, 0xf8cd50);
        if (m.progresso >= 1) consertarMaquina(m, false);
      }
      if (m.quebrada) m.barra.definir(m.progresso);
    });
  }
  function avisarCarinhoRavena(dormindo) {
    try { chamarHook('ravenaBonus', !!dormindo); } catch (e) {}
    try {
      if (typeof window !== 'undefined' && window.JogoCallbacks &&
          typeof window.JogoCallbacks.carinhoRavena === 'function') {
        window.JogoCallbacks.carinhoRavena(!!dormindo);
      }
    } catch (e) {}
    try { chamarHook('carinhoRavena', !!dormindo); } catch (e) {}
  }
  function atualizarRavena(dt) {
    if (!ravena) return;
    timerRavenaBonus = Math.max(0, timerRavenaBonus - dt);
    var g = ravena.grupo;
    var distJogador = distancia(g.position.x, g.position.z, jogador.position.x, jogador.position.z);
    var carinho = distJogador < 2.1 && !(veiculo && veiculo.dirigindo);
    ravena.carinho = carinho ? Math.min(1, ravena.carinho + dt * 2) : Math.max(0, ravena.carinho - dt);
    /* hora de dormir: noite, ou cochilo de dia de tempos em tempos */
    ravena.timerCochilo -= dt;
    var querDormir = noiteAtual > 0.55 || ravena.timerCochilo <= 0;
    if (querDormir && !ravena.dormindo && !ravena.indoDormir && !carinho) {
      ravena.indoDormir = true;
      ravena.rota = [
        { x: ESCRITORIO.portaX, z: ESCRITORIO.portaZ + 1.6 },
        { x: ESCRITORIO.portaX, z: ESCRITORIO.portaZ - 1.2 },
        { x: ESCRITORIO.cama.x + 1.15, z: ESCRITORIO.cama.z + 0.7 },
        { x: ESCRITORIO.cama.x, z: ESCRITORIO.cama.z }
      ];
      ravena.espera = 0;
      ravena.deitada = 0;
    }
    if (ravena.dormindo) {
      ravena.tempoDormindo += dt;
      var acordar = noiteAtual < 0.32 && ravena.tempoDormindo > 14;
      if (acordar && !carinho) {
        ravena.dormindo = false;
        ravena.indoDormir = false;
        ravena.tempoDormindo = 0;
        ravena.timerCochilo = 80 + Math.random() * 70;
        ravena.rota = [
          { x: ESCRITORIO.portaX, z: ESCRITORIO.portaZ - 1.2 },
          { x: ESCRITORIO.portaX, z: ESCRITORIO.portaZ + 1.8 },
          { x: 0, z: 9 }
        ];
        numeroFlutuante('Ravena acordou!', g.position.x, 2.6, g.position.z, '#ffb08a', 3);
        soltarCoracoes(g.position.x, 1.8, g.position.z, 4);
      }
    }
    if (carinho) {
      var ritmoCoracao = ravena.dormindo ? 0.8 : 2.2;
      if (Math.random() < dt * ritmoCoracao) {
        soltarCoracoes(g.position.x, 1.5, g.position.z, ravena.dormindo ? 1 : 2);
      }
      if (timerRavenaBonus <= 0) {
        timerRavenaBonus = 180;
        soltarCoracoes(g.position.x, 1.6, g.position.z, ravena.dormindo ? 4 : 7);
        avisarCarinhoRavena(ravena.dormindo);
        numeroFlutuante(ravena.dormindo ? 'Carinho na soneca' : 'Carinho!',
          g.position.x, 2.9, g.position.z, '#ffb08a', 3);
      }
    }
    var andando = false;
    var limiteRavena = { minX: -30.4, maxX: 30.4, minZ: -20.2, maxZ: 20.4 };
    function andarPara(alvo, velocidade) {
      var dx = alvo.x - g.position.x, dz = alvo.z - g.position.z;
      var d = Math.sqrt(dx * dx + dz * dz);
      if (d < 0.42) return true;
      var passo = Math.min(d, velocidade * dt);
      var novo = resolverMovimento(g.position, dx / d * passo, dz / d * passo,
        0.38, colisoresAtivos, limiteRavena);
      var andou = distancia(g.position.x, g.position.z, novo.x, novo.z);
      g.position.x = novo.x;
      g.position.z = novo.z;
      var alvoAngulo = Math.atan2(dx, dz);
      var diff = alvoAngulo - ravena.angulo;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      ravena.angulo += diff * Math.min(1, dt * 7);
      ravena.fase += dt * 11 * Math.min(1, andou / Math.max(passo, 0.001));
      return andou < passo * 0.2 && d < 1.1;
    }
    if (ravena.dormindo) {
      /* enrolada na caminha, respirando */
      g.position.x = suavizar(g.position.x, ESCRITORIO.cama.x, 4, dt);
      g.position.z = suavizar(g.position.z, ESCRITORIO.cama.z, 4, dt);
      ravena.angulo = suavizar(ravena.angulo, 2.5, 3, dt);
    } else if (ravena.rota.length) {
      andando = true;
      if (andarPara(ravena.rota[0], ravena.indoDormir ? 3.1 : 2.6)) {
        ravena.rota.shift();
        if (!ravena.rota.length && ravena.indoDormir) {
          ravena.indoDormir = false;
          ravena.dormindo = true;
          ravena.tempoDormindo = 0;
          numeroFlutuante('Hora de dormir', g.position.x, 2.6, g.position.z, '#79d8a9', 3);
        }
      }
    } else if (carinho) {
      ravena.angulo = Math.atan2(jogador.position.x - g.position.x,
        jogador.position.z - g.position.z);
      ravena.deitada = 0;
    } else if (ravena.deitada > 0) {
      ravena.deitada -= dt;
    } else if (ravena.espera > 0) {
      ravena.espera -= dt;
      if (ravena.espera <= 0 && Math.random() < 0.18) ravena.deitada = 4 + Math.random() * 5;
    } else {
      andando = true;
      if (andarPara(ravena.destino, 2.55)) {
        ravena.espera = 1 + Math.random() * 3;
        /* passeia pela fábrica, pátio, calçada e rua (pelos portões) */
        var pontos = [[0, 7], [6, 10], [-8, 6], [14, 8], [-14, 3], [4, 13],
          [18, 4], [-4, -2.8], [0, 18.1], [11, 18.1], [-11, 18.1],
          [23, 14.5], [-22, 15.5], [16, -3.4], [-17, -3.4]];
        var ponto = pontos[Math.floor(Math.random() * pontos.length)];
        var destinoNovo = {
          x: ponto[0] + (Math.random() - 0.5) * 2.4,
          z: ponto[1] + (Math.random() - 0.5) * 1.6
        };
        var cruzaCerca = (g.position.z > 16.6) !== (destinoNovo.z > 16.6);
        if (cruzaCerca) {
          var portaoX = destinoNovo.x > 14 ? 24 : destinoNovo.x < -14 ? -22 : 0;
          ravena.rota = [
            { x: portaoX, z: g.position.z > 16.6 ? 18.1 : 15.2 },
            { x: portaoX, z: g.position.z > 16.6 ? 15.2 : 18.1 },
            destinoNovo
          ];
        } else {
          ravena.destino = destinoNovo;
        }
      }
    }
    g.rotation.y = ravena.angulo;
    var deitadaFator = (ravena.deitada > 0 || ravena.dormindo) ? 1 : 0;
    var respiroSono = ravena.dormindo
      ? Math.sin(tempo * 1.55) * 0.045 : 0;
    ravena.corpo.position.y = suavizar(ravena.corpo.position.y,
      deitadaFator ? -0.36 + respiroSono : 0, 5, dt);
    ravena.corpo.rotation.x = suavizar(ravena.corpo.rotation.x,
      deitadaFator * 0.14, 5, dt);
    ravena.corpo.rotation.y = suavizar(ravena.corpo.rotation.y,
      ravena.dormindo ? 0.55 : 0, 4, dt); /* enrolada */
    var escalaRespiro = 1 + (ravena.dormindo
      ? Math.sin(tempo * 1.55) * 0.035
      : Math.sin(tempo * 2.4) * 0.012);
    ravena.corpo.scale.set(escalaRespiro, 1, escalaRespiro);
    ravena.cabeca.rotation.x = suavizar(ravena.cabeca.rotation.x,
      deitadaFator * 0.52 - ravena.carinho * (ravena.dormindo ? 0.08 : 0.25), 6, dt);
    ravena.cabeca.rotation.z = ravena.dormindo
      ? Math.sin(tempo * 1.55) * 0.05 : Math.sin(tempo * 1.3) * 0.04;
    var velocidadeRabo = ravena.dormindo ? 1.6
      : carinho ? 17 : andando ? 11 : 6;
    var amplitudeRabo = ravena.dormindo ? 0.16 : carinho ? 0.85 : 0.5;
    ravena.rabo.rotation.y = Math.sin(tempo * velocidadeRabo) * amplitudeRabo *
      (acessibilidade.reduzirAnimacoes ? 0.45 : 1);
    ravena.orelhaE.rotation.z = 0.18 + Math.sin(tempo * 3.2) * 0.1 +
      (andando ? Math.sin(ravena.fase) * 0.16 : 0) - (ravena.dormindo ? 0.22 : 0);
    ravena.orelhaD.rotation.z = -0.18 - Math.cos(tempo * 3.2) * 0.1 -
      (andando ? Math.cos(ravena.fase) * 0.16 : 0) + (ravena.dormindo ? 0.22 : 0);
    ravena.corpo.rotation.z = andando
      ? Math.sin(ravena.fase) * 0.045 : suavizar(ravena.corpo.rotation.z, 0, 6, dt);
    if (andando) ravena.corpo.rotation.x += Math.sin(ravena.fase * 2) * 0.035;
    ravena.cabeca.position.y = 1.04 + (andando ? Math.sin(ravena.fase * 2) * 0.045 : 0);
    ravena.patas.forEach(function (pata, idx) {
      var diagonal = (idx === 0 || idx === 3) ? 0 : Math.PI; /* trote diagonal */
      var alvoPata = andando
        ? Math.sin(ravena.fase + diagonal) * 0.72
        : (deitadaFator ? -1.3 : 0);
      pata.rotation.x = suavizar(pata.rotation.x, alvoPata, andando ? 22 : 7, dt);
    });
    g.position.y = andando ? Math.abs(Math.sin(ravena.fase)) * 0.06 : 0;
    /* Zzz subindo enquanto dorme */
    timerZzz -= dt;
    if (ravena.dormindo && timerZzz <= 0) {
      timerZzz = 1.15;
      for (var zi = 0; zi < zzzSprites.length; zi++) {
        if (zzzSprites[zi].userData.vida <= 0) {
          zzzSprites[zi].userData.vida = 2.4;
          zzzSprites[zi].position.set(g.position.x + 0.35, 1.45, g.position.z + 0.2);
          zzzSprites[zi].visible = true;
          break;
        }
      }
    }
    zzzSprites.forEach(function (zzz, idx) {
      if (zzz.userData.vida <= 0) return;
      zzz.userData.vida -= dt;
      var f = 1 - Math.max(0, zzz.userData.vida) / 2.4;
      zzz.position.y += dt * 0.62;
      zzz.position.x += Math.sin(tempo * 2.4 + idx * 1.8) * dt * 0.22;
      zzz.material.opacity = Math.sin(Math.min(1, f) * Math.PI) * 0.95;
      if (zzz.userData.vida <= 0) zzz.visible = false;
    });
  }
  function atualizarVeiculos(dt, noite) {
    carrosRua.forEach(function (carroRua) {
      if (filaViral && filaViral.visible && carroRua.dir < 0) return; /* fila ocupa a faixa */
      carroRua.grupo.position.x += carroRua.dir * carroRua.velocidade * dt;
      if (carroRua.grupo.position.x > 38) carroRua.grupo.position.x = -38;
      if (carroRua.grupo.position.x < -38) carroRua.grupo.position.x = 38;
      carroRua.grupo.position.y = Math.abs(Math.sin(tempo * 17 + carroRua.faixa)) * 0.025;
      carroRua.grupo.rotation.z = Math.sin(tempo * 9 + carroRua.faixa) * 0.008;
      carroRua.grupo.userData.rodas.forEach(function (roda) { roda.rotation.x += dt * 9 * carroRua.dir; });
      carroRua.grupo.userData.farois.forEach(function (farol) {
        farol.mat.emissiveIntensity = 0.4 + noite * 1.4 + intensidadeChuva * 0.6; /* Fase A */
        farol.feixe.material.opacity = noite * 0.16 + intensidadeChuva * 0.07;
      });
    });
    /* cliente de clínica chegando */
    timerCliente -= dt;
    var contrato = estado.contratoNivel || 0;
    if (!carroCliente.ativo && timerCliente <= 0) {
      timerCliente = Math.max(20, 52 - contrato * 6) + Math.random() * 18;
      carroCliente.ativo = true;
      carroCliente.saindo = false;
      carroCliente.grupo.visible = true;
      carroCliente.grupo.scale.setScalar(1 + Math.min(contrato, 5) * 0.09);
      var paraExpedicao = Math.random() < 0.55;
      if (paraExpedicao) {
        carroCliente.grupo.position.set(-36, 0, 19.15);
        carroCliente.grupo.rotation.y = Math.PI / 2;
        carroCliente.caminho = [{ x: 24, z: 19.15 }, { x: 24, z: 15.5 }, { x: 21.2, z: 13.6 }];
      } else {
        carroCliente.grupo.position.set(36, 0, 20.85);
        carroCliente.grupo.rotation.y = -Math.PI / 2;
        carroCliente.caminho = [{ x: -22, z: 20.85 }, { x: -22, z: 15.8 }, { x: -24.9, z: 12.2 }];
      }
      carroCliente.trecho = 0;
      carroCliente.espera = 0;
    }
    if (carroCliente.ativo) {
      var g = carroCliente.grupo;
      g.userData.farois.forEach(function (farol) {
        farol.mat.emissiveIntensity = 0.4 + noite * 1.4; /* Fase A */
        farol.feixe.material.opacity = noite * 0.16;
      });
      if (carroCliente.espera > 0) {
        carroCliente.espera -= dt;
        if (carroCliente.espera <= 0 && !carroCliente.saindo) {
          carroCliente.saindo = true;
          carroCliente.caminho = carroCliente.caminho.slice().reverse()
            .concat([{ x: carroCliente.caminho[0].x > 0 ? 38 : -38, z: carroCliente.caminho[0].z }]);
          carroCliente.trecho = 0;
        }
      } else if (carroCliente.trecho < carroCliente.caminho.length) {
        var destino = carroCliente.caminho[carroCliente.trecho];
        var naRua = Math.abs(g.position.z) > 17.4 && Math.abs(destino.z) > 17.4;
        var chegou;
        if (naRua) {
          var dx = destino.x - g.position.x;
          g.position.x += Math.sign(dx) * Math.min(Math.abs(dx), 7 * dt);
          g.rotation.y = dx >= 0 ? Math.PI / 2 : -Math.PI / 2;
          chegou = Math.abs(dx) < 0.4;
        } else {
          chegou = moverVeiculo(g, destino, 3.4, dt, 0.95, colisorCliente);
        }
        g.userData.rodas.forEach(function (roda) { roda.rotation.x += dt * 7; });
        if (chegou) carroCliente.trecho++;
      } else if (!carroCliente.saindo) {
        carroCliente.espera = 6 + Math.random() * 5;
      } else {
        carroCliente.ativo = false;
        g.visible = false;
        colisorCliente.ativo = false;
      }
      if (carroCliente.ativo && Math.abs(g.position.z) <= 17.4) {
        colisorCliente.ativo = true;
        atualizarColisorDinamico(colisorCliente, g, 2.1, 4.6);
      } else colisorCliente.ativo = false;
    }
    /* empilhadeira levando paletes na expedição */
    if (empilhadeira && empilhadeira.grupo.visible) {
      var emp = empilhadeira;
      atualizarColisorDinamico(colisorEmpilhadeira, emp.grupo, 1.8, 2.6);
      if (emp.espera > 0) {
        emp.espera -= dt;
        emp.garfos.position.y += (emp.alturaAlvo - emp.garfos.position.y) * Math.min(1, dt * 3.5);
      } else {
        emp.rodas.forEach(function (roda) { roda.rotation.x += dt * 8.5; });
        emp.grupo.position.y = Math.abs(Math.sin(tempo * 16)) * 0.03;
        emp.carga.rotation.z = Math.sin(tempo * 7) * 0.03;
        var destinoEmp = emp.rota[(emp.trecho + 1) % emp.rota.length];
        if (moverVeiculo(emp.grupo, destinoEmp, 3.1, dt, 0.85, colisorEmpilhadeira)) {
          emp.trecho = (emp.trecho + 1) % emp.rota.length;
          emp.espera = 1.5;
          if (emp.trecho === 0) { emp.carga.visible = true; emp.alturaAlvo = 1.15; }
          else if (emp.trecho === 2) { emp.alturaAlvo = 0.18; }
          else if (emp.trecho === 3) { emp.carga.visible = false; emp.alturaAlvo = 0.18; }
        }
        emp.garfos.position.y += ((emp.trecho === 0 || emp.trecho === 1 ? 1.15 : 0.18) - emp.garfos.position.y) * Math.min(1, dt * 2.5);
      animarPessoa(emp.motorista, false, 0, dt, emp.espera <= 0);
      }
    } else colisorEmpilhadeira.ativo = false;
  }
  function atualizarEventos(dt, jogadorTrabalhando) {
    if (eventos.incendio && fogoGrupo.visible) {
      fogoGrupo.userData.chamas.forEach(function (chama, idx) {
        var escala = 0.82 + Math.sin(tempo * 11 + idx * 2.1) * 0.24;
        chama.scale.set(escala, escala * (1 + Math.sin(tempo * 13 + idx) * 0.2), escala);
        chama.rotation.y += dt * 3;
      });
      if (Math.random() < dt * 9) soltarFumaca(21.5, 3.4, -15.8, 2, true);
      var apagando = false;
      if (nivel('sprinklers') > 0 && construido('galpao')) {
        spraySprinklers.visible = true;
        progressoEvento.incendio += dt / 6;
        apagando = true;
        if (Math.random() < dt * 10) explodir(21.5, 3, -15.8, 5, 1.6, 0x8fd8ff);
      }
      if (!temExtintor && distancia(jogador.position.x, jogador.position.z, -6.2, -6.5) < 1.7) {
        temExtintor = true;
        extintor.visible = false;
        explodir(jogador.position.x, 1.6, jogador.position.z, 12, 1.8, 0xf53516);
      }
      if (temExtintor && distancia(jogador.position.x, jogador.position.z, 20.3, -14.2) < 2.8 &&
          movimento.x === 0 && movimento.z === 0) {
        progressoEvento.incendio += dt / 5;
        apagando = true;
        jogadorTrabalhando.valor = true;
        if (Math.random() < dt * 16) {
          explodir(21.5 + (Math.random() - 0.5), 1.8, -15.8 + (Math.random() - 0.5), 6, 1.3, 0xfff8ec);
        }
      }
      barrasEvento.incendio.definir(progressoEvento.incendio);
      if (progressoEvento.incendio >= 1) {
        temExtintor = false;
        spraySprinklers.visible = false;
        explodir(21.5, 2.4, -15.8, 42, 3.2, 0x62e3a2);
        resolverEvento('incendio');
      }
      if (!apagando) barrasEvento.incendio.definir(progressoEvento.incendio);
    }
    if (eventos.curtoCircuito) {
      if (Math.random() < dt * 11) explodir(-12.8, 1.7, -5.3, 5, 2.1, 0xf8cd50);
      if (distancia(jogador.position.x, jogador.position.z, -12.8, -7.3) < 2.2 &&
          movimento.x === 0 && movimento.z === 0) {
        progressoEvento.curtoCircuito += dt / 4;
        jogadorTrabalhando.valor = true;
        if (progressoEvento.curtoCircuito >= 1) {
          explodir(-12.8, 2.2, -5.7, 36, 3, 0x62e3a2);
          resolverEvento('curtoCircuito');
        }
      }
      barrasEvento.curtoCircuito.definir(progressoEvento.curtoCircuito);
    }
    if (eventos.vazamento) {
      jatoAgua.scale.set(1, 0.85 + Math.sin(tempo * 14) * 0.2, 1);
      if (Math.random() < dt * 12) explodir(12, 1.2, -4.9, 4, 1.5, 0x69bcdd);
      if (distancia(jogador.position.x, jogador.position.z, 12, -7.2) < 2.2 &&
          movimento.x === 0 && movimento.z === 0) {
        progressoEvento.vazamento += dt / 4;
        jogadorTrabalhando.valor = true;
        canoVazamento.userData.registro.rotation.z += dt * 6;
        if (progressoEvento.vazamento >= 1) {
          explodir(12, 2, -5.7, 32, 2.8, 0x62e3a2);
          resolverEvento('vazamento');
        }
      }
      barrasEvento.vazamento.definir(progressoEvento.vazamento);
    }
    if (geradorGrupo.visible) {
      var ligado = semEnergia() && nivel('gerador') > 0;
      geradorGrupo.userData.ligado = ligado;
      geradorGrupo.position.y = ligado ? Math.sin(tempo * 42) * 0.02 : 0;
      if (ligado && Math.random() < dt * 5) soltarFumaca(-15, 3.3, -16, 1, false);
    }
    if (nobreakGrupo.visible) {
      nobreakGrupo.userData.leds.forEach(function (led, idx) {
        led.material = mat(0x62e3a2, 0x27ca7b, Math.sin(tempo * 6 + idx * 1.6) > 0 ? 1.9 : 0.5);
      });
    }
    if (funcionarioDoente.visible) {
      funcionarioDoente.userData.timerEspirro -= dt;
      funcionarioDoente.userData.pessoa.position.y = 0.28 + Math.sin(tempo * 2.2) * 0.03;
      if (funcionarioDoente.userData.timerEspirro <= 0) {
        funcionarioDoente.userData.timerEspirro = 3.5 + Math.random() * 4;
        explodir(-2.8, 2.3, 3.6, 9, 1.3, 0x8fd8ff);
      }
    }
    if (filaViral.visible) {
      filaViral.children.forEach(function (filho, idx) {
        if (filho.isGroup) filho.position.y = Math.abs(Math.sin(tempo * 3.4 + idx * 1.4)) * 0.07;
      });
    }
    if (bau && bau.visible) {
      var alvoAbertura = bauAtivo ? 1 : 0;
      bau.userData.abertura += (alvoAbertura - bau.userData.abertura) *
        Math.min(1, dt * (bauAtivo ? 2.4 : 3.4));
      var aberturaE = easeOutBack(Math.max(0, Math.min(1, bau.userData.abertura)));
      bau.userData.tampaPivo.rotation.x = -1.92 * aberturaE;
      bau.userData.gemas.scale.setScalar(Math.max(0.01, aberturaE));
      bau.userData.gemas.rotation.y += dt * (bauAtivo ? 1.4 : 0);
      bau.userData.gemas.position.y = Math.sin(tempo * 3.4) * 0.07 * aberturaE;
      var pulso = 1 + Math.sin(tempo * 4.2) * 0.055;
      bau.scale.set(pulso, pulso, pulso);
      bau.position.y = Math.abs(Math.sin(tempo * 2.6)) * 0.16;
      bau.rotation.y = Math.sin(tempo * 1.7) * 0.06;
      if (bauAtivo && Math.random() < dt * 7) explodir(20.6, 1.9, 8.6, 5, 1.8, 0xf7c848);
      if (!bauAtivo && bau.userData.abertura < 0.02) bau.visible = false;
    }
    if (urgenteAtivo && caminhaoUrgente.visible) {
      caminhaoUrgente.userData.giro.rotation.y += dt * 9;
      var pisca = Math.sin(tempo * 10) > 0;
      caminhaoUrgente.userData.luzR.material = mat(0xf53516, 0xf53516, pisca ? 2.6 : 0.3);
      caminhaoUrgente.userData.luzB.material = mat(0x329acf, 0x329acf, pisca ? 0.3 : 2.6);
      placaUrgente.position.y = 4.3 + Math.sin(tempo * 4.5) * 0.24;
    }
  }

  /* ================= loop principal ================= */
  function atualizar(dt) {
    tempo += dt;
    var ambiente = atualizarAmbiente(dt);
    var jogadorTrabalhando = { valor: false };

    atualizarEstacao(dt);
    atualizarVeiculo(dt);
    var dirigindo = !!(veiculo && veiculo.dirigindo);

    /* jogador com colisão de verdade (desliza nas paredes); velocidade
       vem dos equipamentos e da carga (exoesqueleto cancela a penalidade) */
    var mx = movimento.x, mz = movimento.z;
    var mag = Math.sqrt(mx * mx + mz * mz);
    var andando = mag > 0.12 && !dirigindo;
    var capacidadeAtual = capacidadeMochila(equipJogador.mochila);
    var fracaoCarga = Math.min(1,
      (Math.max(0, carregandoVisual) + Math.max(0, chapasVisual)) /
      (capacidadeAtual * 2));
    var velJogador = velocidadeJogador(equipJogador, fracaoCarga);
    if (andando) {
      var escala = Math.min(mag, 1) / mag;
      var novo = resolverMovimento(jogador.position,
        mx * escala * velJogador * dt, mz * escala * velJogador * dt,
        0.42, colisoresAtivos, LIMITE_JOGADOR);
      jogador.position.x = novo.x;
      jogador.position.z = novo.z;
      var alvoAngulo = Math.atan2(mx, mz);
      var diff = alvoAngulo - jogador.userData.angulo;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      jogador.userData.angulo += diff * Math.min(1, dt * 14);
    }
    jogador.rotation.y = jogador.userData.angulo;
    if (jogador.userData.extintorMao) jogador.userData.extintorMao.visible = temExtintor;
    pilhaCarregada.rotation.y = Math.sin(tempo * 2.4) * 0.12;

    /* câmera segue respeitando o zoom e o formato da tela (retrato:
       FOV maior + câmera mais longe, interpolando após a rotação) */
    zoom += (zoomAlvo - zoom) * Math.min(1, dt * 6);
    fatorDistanciaCamera += (fatorDistanciaAlvoCamera - fatorDistanciaCamera) *
      Math.min(1, dt * 6);
    if (Math.abs(camera.fov - fovAlvoCamera) > 0.01) {
      camera.fov += (fovAlvoCamera - camera.fov) * Math.min(1, dt * 6);
      camera.updateProjectionMatrix();
    }
    var dentroEscCam = dentroEscritorioPos(jogador.position.x, jogador.position.z);
    var fatorInterior = dentroEscCam ? 0.68 : 1;
    var alturaCam = 16.6 * fatorDistanciaCamera * fatorInterior / zoom;
    var distCam = 13.9 * fatorDistanciaCamera * fatorInterior / zoom;
    var alvoCamX = Math.max(-25, Math.min(25, jogador.position.x));
    var alvoCamZ = Math.max(-15, Math.min(14.5, jogador.position.z));
    camera.position.x = suavizar(camera.position.x, alvoCamX, 4.2, dt);
    camera.position.y = suavizar(camera.position.y, alturaCam, 5.5, dt);
    camera.position.z = suavizar(camera.position.z, alvoCamZ + distCam, 4.2, dt);
    camera.lookAt(jogador.position.x, 1.0, jogador.position.z - 0.9);
    atualizarFadeParedes(dt);

    /* componentes na doca: pegar andando por cima */
    timerComponente -= dt;
    if (timerComponente <= 0) {
      timerComponente = 1.5;
      if (componentesChao.length < 7 && !semMateriaPrima()) nascerComponente();
    }
    for (var ci = componentesChao.length - 1; ci >= 0; ci--) {
      var comp = componentesChao[ci];
      comp.comp.rotation.y += dt * 1.5;
      comp.comp.position.y = 0.5 + Math.sin(tempo * 3 + comp.fase) * 0.1;
      if (distancia(jogador.position.x, jogador.position.z, comp.x, comp.z) < 1.35) {
        var totalComp = chamarHook('tentarPegarChapa');
        if (typeof totalComp === 'number' && totalComp >= 0) {
          dispararGesto(jogador, 'pegar', 0.62);
          explodir(comp.x, 0.9, comp.z, 10, 1.8, 0x38e0c8);
          vooColetado(comp.x, 0.9, comp.z, jogador.position.x, 2.5,
            jogador.position.z, 0x38e0c8, true);
          numeroFlutuante('+1', comp.x, 2.1, comp.z, '#38e0c8', 2.2);
          anelFeedback(comp.x, comp.z, 1.6, 0x38e0c8);
          scene.remove(comp.grupo);
          componentesChao.splice(ci, 1);
          atualizarPilhas(carregandoVisual, totalComp);
        }
      }
    }

    /* entregar componentes: bancada (fase 0) ou injetora (depois) */
    timerEntrega -= dt;
    var naInjetora = construido('injetora') &&
      distancia(jogador.position.x, jogador.position.z, POS.injetora.x, -8.2) < 2.4;
    var naBancada = !construido('injetora') &&
      distancia(jogador.position.x, jogador.position.z, POS.bancada.x, POS.bancada.z + 2.3) < 2.4;
    if (anelInjetora) anelInjetora.material.opacity = naInjetora ? 0.6 + Math.sin(tempo * 8) * 0.35 : 0.8;
    if (anelBancada) anelBancada.material.opacity = naBancada ? 0.6 + Math.sin(tempo * 8) * 0.35 : 0.8;
    if ((naInjetora || naBancada) && timerEntrega <= 0) {
      timerEntrega = 0.55;
      var espaco = naInjetora ? 14 - tokens.length : 8 - filaBancada;
      if (espaco > 0) {
        var entregues = chamarHook('entregarChapas', espaco);
        if (typeof entregues === 'number' && entregues > 0) {
          var chapasAntes = chapasVisual >= 0 ? chapasVisual : (estado.chapas || 0);
          atualizarPilhas(carregandoVisual, Math.max(0, chapasAntes - entregues));
          var destinoEntrega = naInjetora
            ? { x: POS.injetora.x, y: 2.2, z: -9.5 }
            : { x: POS.bancada.x, y: 1.9, z: POS.bancada.z };
          dispararGesto(jogador, 'entregar', 0.8);
          vooColetado(jogador.position.x, 2.4, jogador.position.z,
            destinoEntrega.x, destinoEntrega.y, destinoEntrega.z, 0xf99e76, false);
          numeroFlutuante('+' + entregues, destinoEntrega.x, 3.6,
            destinoEntrega.z, '#ffb08a', 2.6);
          anelFeedback(destinoEntrega.x, destinoEntrega.z, 2.2, 0xf99e76);
          if (naInjetora) {
            alimentarLinha(entregues);
            explodir(POS.injetora.x, 2, -9.5, 20, 2.6, 0xf99e76);
          } else {
            filaBancada += entregues;
            explodir(POS.bancada.x, 1.8, POS.bancada.z, 16, 2.2, 0xf99e76);
          }
        }
      }
    }
    /* bancada manual martela e gera peça simples */
    if (filaBancada > 0 && !semEnergia()) {
      timerBancada -= dt;
      marteloBancada.userData.braco.rotation.z = Math.sin(tempo * 10) * 0.55 - 0.2;
      if (Math.random() < dt * 6) explodir(POS.bancada.x - 0.55, 1.5, POS.bancada.z, 3, 1.4, 0xf8cd50);
      if (timerBancada <= 0) {
        timerBancada = 1.7;
        filaBancada--;
        nascerPecaPronta(true);
        explodir(POS.bancada.x, 1.8, POS.bancada.z + 2, 16, 2.2, 0x62e3a2);
      }
    } else if (marteloBancada) {
      marteloBancada.userData.braco.rotation.z *= 0.9;
    }

    /* alimentador automático */
    if (construido('alimentador') && alimentador) {
      var alimentando = construido('injetora') && !semEnergia() && !semMateriaPrima() &&
        !maquinaQuebradaEtapa(0);
      if (alimentando) {
        alimentador.componente.position.x = -16.6 +
          ((tempo * (0.16 + 0.03 * nivel('alimentador'))) % 1) * 5.6;
        alimentador.belt.userData.roletes.forEach(function (rolete) { rolete.rotation.y += dt * 6; });
        timerAlimentador -= dt;
        if (timerAlimentador <= 0) {
          timerAlimentador = Math.max(1.2, 4.8 - 0.45 * nivel('alimentador')) /
            (1 + 0.25 * nivel('linhaCompleta'));
          alimentarLinha(1);
        }
      }
    }

    atualizarTokens(dt);

    /* robôs trabalhando (param na zona sem cortina, quebrados ou sem energia) */
    function animarSeRobo(robo, id, velocidade, alcance) {
      if (!robo || !construido(id) || semEnergia()) return;
      if (maquinas.some(function (m) { return m.id === id && m.quebrada; })) return;
      var fator = fatorSeguranca(id);
      if (fator <= 0) {
        robo.userData.luz.material = mat(0xf7583a, 0xf53516, 1.8);
        return;
      }
      animarRobo(robo, velocidade * fator, alcance, dt);
      if (!acessibilidade.reduzirAnimacoes) {
        robo.position.y = Math.abs(Math.sin(tempo * 26 + robo.userData.fase)) * 0.018;
      }
    }
    animarSeRobo(roboSolda, 'roboSoldaPlaca', 1.5 + 0.26 * nivel('roboSoldaPlaca'), 0.6);
    animarSeRobo(roboMontagem, 'roboMontagem', 1.35 + 0.24 * nivel('roboMontagem'), 0.55);
    animarSeRobo(roboTestes, 'testesQualidade', 1.15 + 0.2 * nivel('testesQualidade'), 0.5);
    animarSeRobo(roboEmbalagem, 'roboEmbalagem', 1.25 + 0.22 * nivel('roboEmbalagem'), 0.8);
    zonasRobo.forEach(function (zona) {
      if (!zona.anel.visible) return;
      var dentro = distancia(jogador.position.x, jogador.position.z, zona.x, zona.z) < zona.raio;
      zona.anel.material.opacity = dentro ? 0.75 + Math.sin(tempo * 9) * 0.3 : 0.42;
      zona.anel.material.color.setHex(dentro && nivel('cortinaLuz') <= 0 ? 0xf53516 : 0xf98268);
    });
    if (salaLimpa && grupos.salaLimpa.visible) {
      var posAr = salaLimpa.fluxoAr.geometry.attributes.position;
      for (var ai = 0; ai < posAr.count; ai++) {
        var yAr = posAr.getY(ai) - dt * 0.85;
        posAr.setY(ai, yAr < 0.15 ? 3.8 : yAr);
      }
      posAr.needsUpdate = true;
    }
    if (testes && grupos.testesQualidade.visible) {
      testes.timerGrafico -= dt;
      if (testes.timerGrafico <= 0) { testes.timerGrafico = 0.45; desenharGraficoBiofeedback(); }
    }
    if (expansaoGrupo && grupos.expansao.visible && !semEnergia()) {
      expansaoGrupo.userData.dispositivos.forEach(function (disp, idx) {
        disp.position.x += dt * 1.15;
        if (disp.position.x > 20.5) disp.position.x = -5.5;
        disp.position.y = 0.72 + Math.abs(Math.sin(tempo * 6 + idx)) * 0.04;
      });
      expansaoGrupo.userData.leds.forEach(function (led, idx) {
        led.material = mat(0x62e3a2, 0x27ca7b, Math.sin(tempo * 6 + idx * 1.7) > 0 ? 1.8 : 0.4);
      });
    }
    if (fernandaGrupo && grupos.fernandaCare.visible) {
      fernandaGrupo.userData.coracao.scale.setScalar(1 + Math.sin(tempo * 2.6) * 0.08);
      fernandaGrupo.userData.coracao.scale.z = 0.5;
      fumaca.forEach(function (nevoa) {
        nevoa.userData.t = (nevoa.userData.t + dt * 0.22) % 1;
        var tNevoa = nevoa.userData.t;
        nevoa.position.set(-14 + Math.sin(tNevoa * 9) * 0.4, 1.9 + tNevoa * 1.8, 2.6);
        var sNevoa = 0.6 + tNevoa * 1.3;
        nevoa.scale.set(sNevoa, sNevoa, sNevoa);
        nevoa.material.opacity = 0.3 * (1 - tNevoa);
      });
    }
    if (coracaoVenda) {
      coracaoVenda.position.y = 3 + Math.sin(tempo * 2.8) * 0.2;
      coracaoVenda.rotation.y += dt * 2.2;
    }

    /* peças prontas: pegar e vender */
    for (var i = pecas.length - 1; i >= 0; i--) {
      var peca = pecas[i];
      peca.produto.rotation.y += dt * 2;
      peca.produto.position.y = 0.55 + Math.sin(tempo * 3 + peca.fase) * 0.13;
      if (distancia(jogador.position.x, jogador.position.z, peca.x, peca.z) < 1.3) {
        var novoTotal = chamarHook('tentarPegar');
        if (typeof novoTotal === 'number' && novoTotal >= 0) {
          dispararGesto(jogador, 'pegar', 0.62);
          explodir(peca.x, 1.1, peca.z, 14, 2, 0xf99e76);
          vooColetado(peca.x, 1.1, peca.z, jogador.position.x, 2.8,
            jogador.position.z, null, true);
          numeroFlutuante('+1', peca.x, 2.3, peca.z, '#ffb08a', 2.2);
          anelFeedback(peca.x, peca.z, 1.6, 0xf99e76);
          scene.remove(peca.grupo);
          pecas.splice(i, 1);
          atualizarPilhas(novoTotal, chapasVisual);
        }
      }
    }
    timerVenda -= dt;
    var naMesinha = distancia(jogador.position.x, jogador.position.z, POS.mesinha.x, POS.mesinha.z + 2.3) < 2.5;
    var noBalcao = construido('esteira') &&
      distancia(jogador.position.x, jogador.position.z, POS.balcao.x, POS.balcao.z - 2.4) < 2.6;
    if (anelMesinha) anelMesinha.material.opacity = naMesinha ? 0.65 + Math.sin(tempo * 8) * 0.35 : 0.8;
    if (anelBalcao) anelBalcao.material.opacity = noBalcao ? 0.65 + Math.sin(tempo * 8) * 0.35 : 0.8;
    if ((naMesinha || noBalcao) && timerVenda <= 0) {
      var venda = chamarHook('venderCarregadas');
      if (venda && venda.qtd > 0) {
        timerVenda = 0.7;
        atualizarPilhas(0, chapasVisual);
        var vx = noBalcao ? POS.balcao.x : POS.mesinha.x;
        var vz = noBalcao ? POS.balcao.z : POS.mesinha.z;
        explodir(vx, 2.2, vz, 32, 3, 0xf7c848);
        soltarCoracoes(vx, 2.6, vz, 4);
        dispararGesto(jogador, 'entregar', 0.85);
        vooColetado(jogador.position.x, 2.8, jogador.position.z, vx, 2.2, vz, null, false);
        anelFeedback(vx, vz, 2.8, 0xf7c848);
        if (typeof venda.total === 'number' && venda.total > 0) {
          numeroFlutuante('+' + formatarGrana(venda.total), vx, 4.3, vz, '#f7c848', 3.9);
        }
      } else timerVenda = 0.35;
    }

    /* esteira vende sozinha */
    var esteiraQuebrada = maquinas.some(function (m) { return m.id === 'esteira' && m.quebrada; });
    if (construido('esteira') && esteira && !esteiraQuebrada && !semEnergia()) {
      esteira.caixas.forEach(function (cx, idx) {
        cx.visible = idx < Math.min(2 + nivel('esteira'), 7);
        cx.userData.t = (cx.userData.t + dt * (0.05 + 0.011 * nivel('esteira'))) % 1;
        cx.position.set(19.5, 0.88 + Math.abs(Math.sin(tempo * 9 + idx)) * 0.03,
          -11.5 + cx.userData.t * 15);
      });
      esteira.belt.userData.roletes.forEach(function (rolete) { rolete.rotation.y += dt * 7; });
      timerEsteira -= dt;
      if (timerEsteira <= 0) {
        timerEsteira = Math.max(0.85, 4.2 - 0.38 * nivel('esteira'));
        if (consumirPecaPronta()) {
          var ganhoEsteira = chamarHook('vendaAutomatica', 'esteira', 1);
          explodir(POS.balcao.x, 2, POS.balcao.z, 12, 2, 0xf7c848);
          if (typeof ganhoEsteira === 'number' && ganhoEsteira > 0) {
            numeroFlutuante('+' + formatarGrana(ganhoEsteira),
              POS.balcao.x, 3.9, POS.balcao.z, '#ffcf4d', 3);
          }
        }
      }
    }
    /* robô de embalagem empilha no palete e despacha */
    if (construido('roboEmbalagem') && !semEnergia() && !maquinaQuebradaEtapa(4)) {
      timerEmbalagem -= dt;
      if (timerEmbalagem <= 0) {
        timerEmbalagem = Math.max(1.3, 5.4 - 0.45 * nivel('roboEmbalagem'));
        if (consumirPecaPronta()) {
          var visiveis = caixasPalete.filter(function (c) { return c.visible; }).length;
          if (visiveis >= 6) {
            caixasPalete.forEach(function (c) { c.visible = false; });
            visiveis = 0;
            explodir(POS.palete.x, 2.2, POS.palete.z, 24, 2.8, 0xf99e76);
          }
          if (caixasPalete[visiveis]) caixasPalete[visiveis].visible = true;
          var ganhoEmbalagem = chamarHook('vendaAutomatica', 'roboEmbalagem', 1);
          if (typeof ganhoEmbalagem === 'number' && ganhoEmbalagem > 0) {
            numeroFlutuante('+' + formatarGrana(ganhoEmbalagem),
              POS.palete.x, 3.9, POS.palete.z, '#ffcf4d', 3);
          }
        }
      }
    }
    /* AGV leva caixinhas até a expedição (rota por corredor livre) */
    if (agv && construido('agv')) {
      atualizarColisorDinamico(colisorAgv, agv.grupo, 1.9, 2.5);
      var agvQuebrado = maquinas.some(function (m) { return m.id === 'agv' && m.quebrada; });
      if (!agvQuebrado && !semEnergia()) {
        agv.lidar.rotation.y += dt * 9;
        agv.grupo.position.y = agv.espera > 0 ? 0 : Math.abs(Math.sin(tempo * 18)) * 0.025;
        agv.carga.rotation.z = agv.espera > 0 ? 0 : Math.sin(tempo * 9) * 0.025;
        if (agv.espera > 0) agv.espera -= dt;
        else {
          agv.rodas.forEach(function (roda) { roda.rotation.x += dt * 11; });
          var destinoAgv = agv.rota[(agv.trecho + 1) % agv.rota.length];
          if (moverVeiculo(agv.grupo, destinoAgv, 3.4 + 0.35 * nivel('agv'), dt, 0.92, colisorAgv)) {
            agv.trecho = (agv.trecho + 1) % agv.rota.length;
            agv.espera = 0.85;
            if (agv.trecho === 2) {
              var levadas = 0;
              while (levadas < 5 && consumirPecaPronta()) levadas++;
              if (levadas > 0) {
                var ganhoAgv = chamarHook('vendaAutomatica', 'agv', levadas);
                explodir(POS.balcao.x, 2.4, POS.balcao.z, 26, 3, 0xf7c848);
                if (typeof ganhoAgv === 'number' && ganhoAgv > 0) {
                  numeroFlutuante('+' + formatarGrana(ganhoAgv),
                    POS.balcao.x, 4.4, POS.balcao.z, '#f7c848', 3.6);
                }
              }
              agv.carga.visible = false;
            } else if (agv.trecho === 0) agv.carga.visible = true;
          }
        }
      }
    }

    /* portões do galpão abrem deslizando quando alguém chega perto */
    if (construido('galpao')) {
      var pessoas = [jogador.position];
      npcs.forEach(function (npc) { if (npc.grupo.visible) pessoas.push(npc.grupo.position); });
      manutentores.forEach(function (ent) { if (ent.grupo.visible) pessoas.push(ent.grupo.position); });
      if (auditor && auditor.grupo.visible) pessoas.push(auditor.grupo.position);
      if (agv && construido('agv')) pessoas.push(agv.grupo.position);
      portoes.forEach(function (portao) {
        var perto = pessoas.some(function (pos) {
          return distancia(pos.x, pos.z, portao.fechado, -5) < 4.4;
        });
        portao.abertura += ((perto ? 1 : 0) - portao.abertura) * Math.min(1, dt * 3.2);
        portao.painel.position.x = portao.fechado + (portao.aberto - portao.fechado) * portao.abertura;
        portao.colisor.minX = portao.painel.position.x - portao.largura / 2;
        portao.colisor.maxX = portao.painel.position.x + portao.largura / 2;
        portao.colisor.minZ = -5.3; portao.colisor.maxZ = -4.7;
      });
    }

    atualizarNpcs(dt);
    atualizarManutentores(dt);
    atualizarQuebras(dt, jogadorTrabalhando);
    atualizarEventos(dt, jogadorTrabalhando);
    atualizarRavena(dt);
    atualizarVeiculos(dt, ambiente.noite);
    atualizarFernandaNpc(dt);
    atualizarBoss(dt);
    atualizarFeedback(dt);
    atualizarPoeiraDourada(dt, ambiente.luzDia);
    verificarEscritorio(dt);
    if (escritorio) {
      escritorio.anelPorta.material.opacity =
        jogadorNoEscritorio ? 0.25 : 0.6 + Math.sin(tempo * 5) * 0.35;
      var escalaAnelPorta = 1 + Math.sin(tempo * 5) * 0.08;
      escritorio.anelPorta.scale.set(escalaAnelPorta, escalaAnelPorta, 1);
      escritorio.luz.intensity = 0.25 + ambiente.noite * 0.85;
      escritorio.cupulaMat.emissiveIntensity = 0.4 + ambiente.noite * 0.85; /* Fase A */
    }
    trofeusMeshes.forEach(function (trofeu) {
      if (!trofeu.visible) return;
      if (trofeu.userData.popT !== undefined && trofeu.userData.popT < 1) {
        trofeu.userData.popT = Math.min(1, trofeu.userData.popT + dt * 2.2);
        var popTrofeu = 0.82 * (0.4 + 0.6 * easeOutBack(trofeu.userData.popT));
        trofeu.scale.setScalar(popTrofeu);
      }
      trofeu.rotation.y += dt * 0.35;
    });
    Object.keys(alasFuturas).forEach(function (idAla) {
      var ala = alasFuturas[idAla];
      if (!ala.grupo.visible) return;
      ala.leds.forEach(function (led, idx) {
        led.material = mat(0x62e3a2, 0x27ca7b,
          Math.sin(tempo * 4.5 + idx * 1.35) > 0 ? 1.8 : 0.4);
      });
    });
    if (!dirigindo) {
      animarPessoa(jogador, andando, velJogador, dt, jogadorTrabalhando.valor);
    }

    /* obras animadas (~1.2s sobe/monta com poeira e faísca) */
    for (var oi = obras.length - 1; oi >= 0; oi--) {
      var obra = obras[oi];
      obra.t += dt;
      var f = Math.min(1, obra.t / obra.dur);
      /* sobe com easeOut e assenta com pop elástico nas laterais */
      obra.grupo.scale.y = 0.04 + 0.96 * easeOutCubic(f);
      var popObra = acessibilidade.reduzirAnimacoes ? 1
        : 0.92 + 0.08 * easeOutBack(f);
      obra.grupo.scale.x = popObra;
      obra.grupo.scale.z = popObra;
      obra.grupo.position.y = acessibilidade.reduzirAnimacoes ? 0
        : Math.sin(f * Math.PI) * 0.16;
      obra.grupo.rotation.y = acessibilidade.reduzirAnimacoes ? 0
        : (1 - easeOutCubic(f)) * 0.035;
      if (Math.random() < dt * 22) {
        var holo = HOLO[obra.id] || { x: 0, z: 0, w: 3, d: 3 };
        explodir(holo.x + (Math.random() - 0.5) * holo.w * 0.8, 0.6,
          holo.z + (Math.random() - 0.5) * holo.d * 0.8, 5, 2, 0x53bbde);
        soltarFumaca(holo.x + (Math.random() - 0.5) * holo.w * 0.7, 0.5,
          holo.z + (Math.random() - 0.5) * holo.d * 0.7, 2, false);
      }
      if (f >= 1) {
        obra.grupo.scale.set(1, 1, 1);
        obra.grupo.position.y = 0;
        obra.grupo.rotation.y = 0;
        var holoFim = HOLO[obra.id] || { x: 0, z: 0 };
        explodir(holoFim.x, 2.4, holoFim.z, 42, 3.4, 0x62e3a2);
        anelFeedback(holoFim.x, holoFim.z, Math.max(2.4, (holoFim.w || 4) * 0.55), 0x62e3a2);
        numeroFlutuante(NOMES[obra.id] || nomeBonitoId(obra.id),
          holoFim.x, (holoFim.h || 3) + 2.2, holoFim.z, '#82d97c', 4);
        obras.splice(oi, 1);
      }
    }
    /* holograma da próxima obra pulsando */
    if (hologramaProxima && hologramaProxima.visible) {
      hologramaProxima.material.opacity = 0.1 + Math.abs(Math.sin(tempo * 2.6)) * 0.13;
      fundacaoProxima.material.opacity = 0.2 + Math.abs(Math.sin(tempo * 2.6)) * 0.2;
      if (rotuloProxima) rotuloProxima.position.y = rotuloProxima.userData.yBase + Math.sin(tempo * 2.2) * 0.22;
    }
    /* setas de fluxo andando */
    setasFluxo.forEach(function (seta, idx) {
      var ponto = pontoNoCaminho(caminhoFluxo, tempo * 0.028 + idx / setasFluxo.length);
      seta.position.x = ponto.x;
      seta.position.z = ponto.z;
      seta.rotation.order = 'YXZ';
      seta.rotation.y = ponto.angulo;
      seta.rotation.x = -Math.PI / 2;
      var pulso = 0.85 + Math.sin(tempo * 5 + idx) * 0.22;
      seta.scale.set(pulso, pulso, 0.25);
    });
    /* partículas, fumaça, corações */
    if (particulas) {
      var posP = particulas.geometry.attributes.position;
      for (var k = 0; k < particulasDados.length; k++) {
        var d = particulasDados[k];
        if (d.vida <= 0) continue;
        d.vida -= dt;
        d.vy -= 7.5 * dt;
        posP.setXYZ(k, posP.getX(k) + d.vx * dt,
          Math.max(0.08, posP.getY(k) + d.vy * dt), posP.getZ(k) + d.vz * dt);
        if (d.vida <= 0) posP.setY(k, -10);
      }
      posP.needsUpdate = true;
    }
    if (fumacaEscura) {
      var posF = fumacaEscura.geometry.attributes.position;
      for (var fk = 0; fk < fumacaDados.length; fk++) {
        var fd = fumacaDados[fk];
        if (fd.vida <= 0) continue;
        fd.vida -= dt;
        posF.setXYZ(fk, posF.getX(fk) + (fd.vx + (eventos.tempestade ? 1.6 : 0.25)) * dt,
          posF.getY(fk) + fd.vy * dt, posF.getZ(fk) + fd.vz * dt);
        if (fd.vida <= 0) posF.setY(fk, -10);
      }
      posF.needsUpdate = true;
    }
    coracoes.forEach(function (coracao) {
      if (coracao.userData.vida <= 0) return;
      coracao.userData.vida -= dt;
      coracao.position.y += dt * 1.15;
      coracao.position.x += (coracao.userData.deriva || 0) * dt;
      coracao.material.opacity = Math.max(0, Math.min(1, coracao.userData.vida));
      if (coracao.userData.vida <= 0) coracao.visible = false;
    });
    atualizarDetalheV12(dt); /* v12: torres/ventiladores/LEDs do detalhe */
    atualizarInteracaoContextual(); /* v12: prompt do que acontece aqui */
  }

  /* ================= sincronização do estado visual ================= */
  function rotuloDinamico(pai, chave, texto, cor, escala, x, y, z) {
    if (pai.userData[chave + 'Texto'] === texto) return;
    pai.userData[chave + 'Texto'] = texto;
    if (pai.userData[chave]) pai.remove(pai.userData[chave]);
    if (!texto) { pai.userData[chave] = null; return; }
    var rot = rotulo(texto, cor, escala);
    rot.position.set(x, y, z);
    pai.add(rot);
    pai.userData[chave] = rot;
  }
  function aplicarEstadoVisual() {
    if (!scene) return;
    /* v8: equipamentos/RPG/veículo/escritório/alas/estação/acessibilidade
       — tudo opcional, defaults seguros p/ estado antigo */
    equipJogador = normalizarEquipamentosJogador(estado.jogador, estado.niveis);
    aplicarEquipamentosJogador();
    aplicarVeiculo();
    aplicarEscritorio();
    aplicarAlasFuturas();
    aplicarAcessibilidade();
    var estacaoNova = typeof estado.estacao === 'string'
      ? estado.estacao.trim().toLowerCase()
          .normalize('NFD').replace(/[\u0300-\u036f]/g, '') : '';
    if (['primavera', 'verao', 'outono', 'inverno'].indexOf(estacaoNova) >= 0) {
      estacaoAlvo = estacaoNova;
    }
    var nivelInformado = estado.jogador &&
      (estado.jogador.nivel !== undefined || estado.jogador.level !== undefined);
    if (nivelInformado) {
      if (nivelJogadorAnterior !== null &&
          equipJogador.nivel > nivelJogadorAnterior) {
        efeitoLevelUp(equipJogador.nivel);
      }
      nivelJogadorAnterior = equipJogador.nivel;
    }
    ORDEM.forEach(function (id) {
      if (grupos[id]) grupos[id].visible = construido(id);
    });
    aplicarDetalheV12();
    if (anelInjetora) anelInjetora.visible = construido('injetora');
    if (anelBalcao) anelBalcao.visible = construido('esteira');
    if (anelBancada) anelBancada.visible = !construido('injetora');
    /* holograma só na próxima obra */
    var proximaId = null;
    if (typeof estado.proxima === 'string') proximaId = estado.proxima;
    else if (estado.proxima && estado.proxima.id) proximaId = estado.proxima.id;
    if (proximaId && !construido(proximaId)) garantirAla(proximaId);
    if (!proximaId || construido(proximaId) || !HOLO[proximaId]) {
      proximaId = null;
      for (var i = 0; i < ORDEM.length; i++) {
        if (!construido(ORDEM[i])) { proximaId = ORDEM[i]; break; }
      }
    }
    if (proximaId && HOLO[proximaId]) {
      var holo = HOLO[proximaId];
      hologramaProxima.visible = true;
      fundacaoProxima.visible = true;
      hologramaProxima.scale.set(holo.w, holo.h, holo.d);
      hologramaProxima.position.set(holo.x, holo.h / 2, holo.z);
      fundacaoProxima.scale.set(holo.w, 1, holo.d);
      fundacaoProxima.position.set(holo.x, 0.11, holo.z);
      var textoProxima = 'PRÓXIMA OBRA · ' + (NOMES[proximaId] || proximaId);
      if (rotuloProximaNome !== textoProxima) {
        rotuloProximaNome = textoProxima;
        if (rotuloProxima) scene.remove(rotuloProxima);
        rotuloProxima = rotulo(textoProxima, '#53bbde', 6.2);
        scene.add(rotuloProxima);
      }
      rotuloProxima.visible = true;
      rotuloProxima.position.set(holo.x, holo.h + 1.5, holo.z);
      rotuloProxima.userData.yBase = holo.h + 1.5;
    } else {
      hologramaProxima.visible = false;
      fundacaoProxima.visible = false;
      if (rotuloProxima) rotuloProxima.visible = false;
    }
    /* NPCs conforme a fábrica cresce */
    var qtdNpcs = (construido('galpao') ? 1 : 0) + (construido('roboSoldaPlaca') ? 1 : 0) +
      (construido('roboMontagem') ? 1 : 0) + (construido('roboEmbalagem') ? 1 : 0) +
      (construido('expansao') ? 1 : 0);
    npcs.forEach(function (npc, idx) { npc.grupo.visible = idx < Math.min(qtdNpcs, 5); });
    /* manutentores por especialidade/grau + OS abertas (assinatura:
       sem mudança em manutentores/ordensServico, nada é refeito) */
    atualizarEquipeManutencao();
    /* painéis solares */
    var qtdSolar = nivel('painelSolar') > 0 ? Math.min(12, 2 + nivel('painelSolar') * 2) : 0;
    paineisSolares.forEach(function (painel, idx) {
      painel.visible = idx < qtdSolar && (idx < 6 || construido('galpao'));
    });
    colisorSolar.ativo = qtdSolar > 0;
    /* segurança dos robôs */
    var algumRobo = false;
    zonasRobo.forEach(function (zona) {
      var temRobo = construido(zona.id);
      algumRobo = algumRobo || temRobo;
      zona.anel.visible = temRobo;
      zona.cortina.visible = temRobo && nivel('cortinaLuz') > 0;
    });
    if (placaSeguranca) placaSeguranca.visible = algumRobo;
    /* upgrades de eventos */
    if (geradorGrupo) geradorGrupo.visible = nivel('gerador') > 0;
    colisorGerador.ativo = nivel('gerador') > 0;
    if (nobreakGrupo) nobreakGrupo.visible = nivel('nobreak') > 0 && construido('galpao');
    colisorNobreak.ativo = nobreakGrupo && nobreakGrupo.visible;
    if (paraRaios) paraRaios.visible = nivel('paraRaios') > 0 && construido('galpao');
    if (sprinklers) sprinklers.visible = nivel('sprinklers') > 0 && construido('galpao');
    if (quadroEletrico) quadroEletrico.visible = construido('galpao');
    if (canoVazamento) canoVazamento.visible = construido('galpao');
    if (extintor) extintor.visible = construido('galpao') && !temExtintor;
    /* contratos: placa do cliente, pilhas, banner */
    var contrato = typeof estado.contratoNivel === 'number' ? estado.contratoNivel
      : (typeof estado.reputacao === 'number'
        ? (estado.reputacao > 5 ? Math.floor(estado.reputacao / 20) : estado.reputacao) : 0);
    contrato = Math.max(0, Math.min(5, contrato | 0));
    var textoCliente = CLIENTES_CONTRATO[contrato];
    if (placaClienteTexto !== textoCliente) {
      placaClienteTexto = textoCliente;
      if (placaCliente) scene.remove(placaCliente);
      placaCliente = rotulo('Cliente: ' + textoCliente, '#77daae', 5.6);
      placaCliente.position.set(23, 6.1, 12.6);
      scene.add(placaCliente);
    }
    if (placaCliente) placaCliente.visible = construido('esteira') || contrato > 0;
    var qtdPilhas = Math.min(5, contrato + (construido('esteira') ? 1 : 0));
    pilhasExpedicao.forEach(function (pilha, idx) { pilha.visible = idx < qtdPilhas; });
    colisorPilhasExpedicao.ativo = qtdPilhas > 0;
    if (bannerExpedicao) {
      bannerExpedicao.visible = construido('esteira') || contrato > 0;
      var escalaBanner = 0.82 + contrato * 0.13;
      bannerExpedicao.scale.set(escalaBanner, escalaBanner, 1);
    }
    /* prestígio, nível da empresa, certificação */
    var prestigio = estado.prestigio || 0;
    if (trofeuPrestigio) {
      trofeuPrestigio.visible = prestigio > 0;
      if (prestigio > 0) {
        rotuloDinamico(trofeuPrestigio, 'placa', 'Nova planta x' + prestigio, '#ffcf4d', 3.8, 0, 3.1, 0);
      }
    }
    if (placaNivel) {
      var temNivelEmpresa = estado.nivelEmpresa !== undefined && estado.nivelEmpresa !== null;
      placaNivel.visible = temNivelEmpresa;
      if (temNivelEmpresa) {
        rotuloDinamico(placaNivel, 'placa', 'Empresa Nv. ' + estado.nivelEmpresa, '#ffcf4d', 3.8, 0, 3.2, 0);
      }
    }
    if (placaCertificacao) {
      placaCertificacao.visible = !!(estado.certificado || estado.certificacao || eventos.certificacao);
    }
    if (placaPD) {
      placaPD.visible = !!(estado.pd || estado.laboratorio || nivel('pd') > 0 || nivel('pesquisa') > 0);
      colisorPD.ativo = placaPD.visible;
    }
    if (outdoorMarketing) {
      outdoorMarketing.visible = !!(estado.marketing || nivel('marketing') > 0);
    }
    if (segundaPlanta) {
      segundaPlanta.visible = (prestigio > 0 || construido('expansao')) &&
        !(alasFuturas.planta2 && alasFuturas.planta2.grupo.visible);
    }
    if (placaPD && alasFuturas.centroPD && alasFuturas.centroPD.grupo.visible) {
      placaPD.visible = false;
      colisorPD.ativo = false;
    }
    if (empilhadeira) {
      empilhadeira.grupo.visible = construido('roboEmbalagem') || construido('expansao');
      colisorEmpilhadeira.ativo = empilhadeira.grupo.visible;
    }
    aplicarFaltaMateriaPrima();
    atualizarPilhas(
      typeof estado.carregando === 'number' ? estado.carregando : carregandoVisual,
      typeof estado.chapas === 'number' ? estado.chapas : chapasVisual);
    atualizarCaminhoFluxo();
    reconstruirColisores();
  }
  function aplicarFaltaMateriaPrima() {
    var falta = semMateriaPrima();
    if (placaSemEntrega) placaSemEntrega.visible = falta;
    if (vanFornecedor) vanFornecedor.visible = !falta;
    if (pilhaGrupo) pilhaGrupo.visible = !falta;
  }
  function normalizarEstado(entrada, carregando, chapas) {
    if (!entrada) return;
    if (entrada.niveis || entrada.construcoes || entrada.proxima !== undefined ||
        entrada.carregando !== undefined || entrada.prestigio !== undefined ||
        entrada.contratoNivel !== undefined || entrada.manutentores !== undefined ||
        entrada.ordensServico !== undefined || entrada.jogador !== undefined ||
        entrada.estacao !== undefined || entrada.escritorio !== undefined ||
        entrada.boss !== undefined || entrada.trofeus !== undefined ||
        entrada.acessibilidade !== undefined ||
        entrada.nivelEmpresa !== undefined || entrada.produtoNivel !== undefined) {
      Object.keys(entrada).forEach(function (chave) { estado[chave] = entrada[chave]; });
    } else {
      estado.niveis = entrada; /* compatível com a chamada antiga */
      if (typeof carregando === 'number') estado.carregando = carregando;
      if (typeof chapas === 'number') estado.chapas = chapas;
    }
    if (!estado.niveis) estado.niveis = {};
    construidos = {};
    var lista = estado.construcoes;
    if (Array.isArray(lista)) {
      lista.forEach(function (id) { if (id) construidos[id] = true; });
    } else if (lista && typeof lista === 'object') {
      Object.keys(lista).forEach(function (id) { if (lista[id]) construidos[id] = true; });
    }
    ORDEM.forEach(function (id) {
      if (nivel(id) > 0) construidos[id] = true;
    });
    Object.keys(DEFS_ALAS).forEach(function (id) {
      if (nivel(id) > 0) construidos[id] = true;
    });
    equipJogador = normalizarEquipamentosJogador(estado.jogador, estado.niveis);
  }
  function aplicarEventoVisual(tipo, ativo) {
    if (!scene) return;
    if (tipo === 'pedidoUrgente') {
      urgenteAtivo = ativo;
      caminhaoUrgente.visible = ativo;
      colisorUrgente.ativo = ativo;
      if (ativo) explodir(27.5, 3.4, 13.2, 26, 2.8, 0xf7583a);
    } else if (tipo === 'bau') {
      bauAtivo = ativo;
      bau.visible = true;
      colisorBau.ativo = ativo;
      if (ativo) {
        bau.userData.abertura = 0;
        explodir(20.6, 2, 8.6, 44, 3.4, 0xf7c848);
        anelFeedback(20.6, 8.6, 2.6, 0xf7c848);
      }
    } else if (tipo === 'demandaViral') {
      filaViral.visible = ativo;
    } else if (tipo === 'concorrente' || tipo === 'guerraPreco') {
      placaConcorrente.visible = ativo;
    } else if (tipo === 'funcionarioDoente') {
      funcionarioDoente.visible = ativo;
    } else if (tipo === 'certificacao') {
      placaCertificacao.visible = ativo || !!(estado.certificado || estado.certificacao);
    } else if (tipo === 'faltaMateriaPrima' || tipo === 'greveFornecedor') {
      aplicarFaltaMateriaPrima();
    } else if (tipo === 'incendio') {
      fogoGrupo.visible = ativo;
      if (ativo) {
        progressoEvento.incendio = 0;
        temExtintor = false;
        if (extintor) extintor.visible = construido('galpao');
        explodir(21.5, 2.6, -15.8, 36, 3.2, 0xf66624);
      } else {
        spraySprinklers.visible = false;
        temExtintor = false;
        if (extintor) extintor.visible = construido('galpao');
      }
    } else if (tipo === 'curtoCircuito') {
      if (ativo) { progressoEvento.curtoCircuito = 0; explodir(-12.8, 2, -5.7, 28, 2.8, 0xf8cd50); }
    } else if (tipo === 'vazamento') {
      jatoAgua.visible = ativo;
      if (ativo) progressoEvento.vazamento = 0;
    } else if (tipo === 'auditoriaQualidade') {
      auditor.grupo.visible = ativo;
      if (ativo) { auditor.caminho = []; auditor.trecho = 0; auditor.espera = 0.5; }
    } else if (tipo === 'tempestade') {
      if (ativo) chovendo = true;
    } else if (tipo === 'boss') {
      if (ativo) {
        explodir(5, 3.4, -11.5, 44, 3.8, 0xf66624);
        numeroFlutuante('BOSS!', 5, 7.4, -11.5, '#f98268', 4.4);
        anelFeedback(5, -11.5, 5, 0xf53516);
      }
    }
    /* quedaEnergia: efeito nas luzes/máquinas via semEnergia() */
  }

  /* ================= FASE 2 v12: camada de detalhe industrial =================
     Densidade de fábrica de verdade sobre a base cartoon v11, sem tocar
     em gameplay/economia: marcações de piso, zonas de segurança,
     eletrocalhas com cabos, tubulações com válvulas, racks porta-paletes,
     paletes, painéis elétricos/HMI com LEDs, ventilação/exaustão, placas
     de sinalização, torres de sinal (andon), barreiras, cones, barris,
     armários e identidade própria por máquina (silo, cortina de solda,
     portal de ar, seladora, túnel scanner...). Cada grupo aparece só
     quando a construção correspondente existe (requer) e os props de
     chão ganham colisor. Materiais do cache compartilhado, cores
     saturadas, peças móveis animadas em atualizarDetalheV12. */
  var detalheV12 = [];
  var colisoresDetalheV12 = [];
  var animV12 = { torres: [], ventiladores: [], valvulas: [], leds: [],
    rolos: [], feixes: [], placas: [] };
  function grupoDetalhe(requer) {
    var g = new THREE.Group();
    g.userData.requer = requer || null;
    g.visible = !requer || construido(requer);
    scene.add(g);
    detalheV12.push(g);
    return g;
  }
  function colisorDetalhe(requer, x, z, w, d) {
    colisoresDetalheV12.push({ requer: requer || null, caixa: aabb(x, z, w, d) });
  }
  function aplicarDetalheV12() {
    detalheV12.forEach(function (g) {
      g.visible = !g.userData.requer || construido(g.userData.requer);
    });
  }
  /* faixa pintada no piso (plana, sem colisão, acima da textura do chão) */
  function faixaPiso(g, x, z, w, d, cor, opacidade) {
    var m = new THREE.Mesh(new THREE.PlaneGeometry(w, d),
      new THREE.MeshBasicMaterial({ color: cor, transparent: true,
        opacity: opacidade === undefined ? 0.92 : opacidade, depthWrite: false }));
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, 0.055, z);
    m.renderOrder = 2;
    g.add(m);
    return m;
  }
  /* perímetro de segurança amarelo com cantos pretos + postes baixos */
  function zonaSeguranca(g, x, z, w, d) {
    var t = 0.22;
    faixaPiso(g, x, z - d / 2, w, t, 0xffc21c);
    faixaPiso(g, x, z + d / 2, w, t, 0xffc21c);
    faixaPiso(g, x - w / 2, z, t, d, 0xffc21c);
    faixaPiso(g, x + w / 2, z, t, d, 0xffc21c);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (c) {
      faixaPiso(g, x + c[0] * (w / 2 - 0.28), z + c[1] * d / 2, 0.56, t + 0.02, 0x15264d);
      faixaPiso(g, x + c[0] * w / 2, z + c[1] * (d / 2 - 0.28), t + 0.02, 0.56, 0x15264d);
      g.add(cilindro(0.09, 0.11, 0.85, 0xffc21c, x + c[0] * w / 2, 0.43, z + c[1] * d / 2, 0xf59e0b, 0.35));
      g.add(esfera(0.12, 0x15264d, x + c[0] * w / 2, 0.9, z + c[1] * d / 2));
    });
  }
  function placaSinal(g, texto, cor, x, z, altura, escala) {
    var h = altura || 2.2;
    g.add(cilindro(0.06, 0.08, h, 0x2b4a61, x, h / 2, z));
    g.add(cilindro(0.2, 0.26, 0.14, 0x15264d, x, 0.07, z));
    var rot = rotulo(texto, cor, escala || 3.1);
    rot.position.set(x, h + 0.42, z);
    g.add(rot);
    animV12.placas.push({ rot: rot, y: h + 0.42, fase: Math.random() * 6.28 });
    return rot;
  }
  /* torre de sinal andon: verde rodando, amarelo atenção, vermelho parada */
  function torreSinal(g, x, z, fase) {
    g.add(cilindro(0.07, 0.1, 2.5, 0x2b4a61, x, 1.25, z));
    g.add(cilindro(0.24, 0.3, 0.18, 0x15264d, x, 0.09, z));
    g.add(caixa(0.42, 1.15, 0.42, 0x15264d, x, 3.05, z));
    var lampadas = [0x22c55e, 0xffc21c, 0xff5a5f].map(function (cor, i) {
      var lamp = esfera(0.16, cor, x, 3.42 - i * 0.38, z + 0.16, cor, 0.4);
      g.add(lamp);
      return lamp;
    });
    animV12.torres.push({ lampadas: lampadas, fase: fase || 0 });
  }
  /* painel elétrico/HMI: gabinete, tela, LEDs animados, botões, eletroduto */
  function painelEletrico(g, x, z, rotY, cor, rotuloTexto) {
    var p = new THREE.Group();
    p.add(caixa(1.25, 2.15, 0.55, cor, 0, 1.12, 0));
    p.add(caixa(1.05, 1.9, 0.08, 0x15264d, 0, 1.12, 0.3));
    p.add(caixa(0.82, 0.58, 0.06, 0x0b2d3a, 0, 1.62, 0.36, 0x38e0c8, 1.15));
    /* gráfico na tela: barrinhas emissivas */
    for (var b = 0; b < 5; b++) {
      p.add(caixa(0.1, 0.14 + (b % 3) * 0.11, 0.03, 0x62e3a2,
        -0.28 + b * 0.14, 1.5 + (b % 3) * 0.05, 0.4, 0x22c55e, 1.2));
    }
    for (var i = 0; i < 6; i++) {
      var led = esfera(0.055, i % 3 === 2 ? 0xffc21c : 0x62e3a2,
        -0.4 + i * 0.16, 1.14, 0.37, i % 3 === 2 ? 0xf59e0b : 0x22c55e, 1.4);
      p.add(led);
      animV12.leds.push({ led: led, fase: i * 1.1 + x });
    }
    [0xff5a5f, 0x22c55e, 0x2979ff].forEach(function (corBotao, i) {
      var botao = cilindro(0.09, 0.09, 0.09, corBotao, -0.28 + i * 0.28, 0.82, 0.36, corBotao, 0.8);
      botao.rotation.x = Math.PI / 2;
      p.add(botao);
    });
    var cogumelo = cilindro(0.14, 0.11, 0.12, 0xe83a46, 0.42, 0.82, 0.38, 0xe83a46, 0.9);
    cogumelo.rotation.x = Math.PI / 2;
    p.add(cogumelo);
    p.add(caixa(0.8, 0.3, 0.05, 0xfff7e6, 0, 0.42, 0.35, 0xffc21c, 0.4));
    var duto = cilindro(0.09, 0.09, 1.5, 0x93aaba, -0.45, 2.9, -0.1);
    p.add(duto);
    if (rotuloTexto) {
      var rot = rotulo(rotuloTexto, '#38e0c8', 2.7);
      rot.position.set(0, 2.85, 0.25);
      p.add(rot);
    }
    p.position.set(x, 0, z);
    p.rotation.y = rotY || 0;
    g.add(p);
    return p;
  }
  /* eletrocalha suspensa (eixo X ou Z) com cabos coloridos dentro */
  function eletrocalha(g, x1, z1, x2, z2, y) {
    var aoLongoX = Math.abs(x2 - x1) >= Math.abs(z2 - z1);
    var comp = aoLongoX ? Math.abs(x2 - x1) : Math.abs(z2 - z1);
    var cx = (x1 + x2) / 2, cz = (z1 + z2) / 2;
    var t = new THREE.Group();
    t.add(caixa(aoLongoX ? comp : 0.62, 0.09, aoLongoX ? 0.62 : comp, 0x2b4a61, 0, 0, 0));
    [-0.29, 0.29].forEach(function (lado) {
      t.add(caixa(aoLongoX ? comp : 0.07, 0.3, aoLongoX ? 0.07 : comp, 0x3d5a80,
        aoLongoX ? 0 : lado, 0.16, aoLongoX ? lado : 0));
    });
    var nDegraus = Math.max(2, Math.round(comp / 1.15));
    for (var i = 0; i <= nDegraus; i++) {
      var f = -comp / 2 + (i / nDegraus) * comp;
      t.add(caixa(aoLongoX ? 0.14 : 0.56, 0.06, aoLongoX ? 0.56 : 0.14, 0x93aaba,
        aoLongoX ? f : 0, 0.07, aoLongoX ? 0 : f));
      if (i % 4 === 0) { /* tirante até o teto */
        t.add(cilindro(0.035, 0.035, 1.15, 0x93aaba,
          aoLongoX ? f : 0, 0.72, aoLongoX ? 0 : f));
      }
    }
    [0xff8a1e, 0x2979ff, 0x22c55e].forEach(function (corCabo, i) {
      var cabo = cilindro(0.055, 0.055, comp, corCabo,
        aoLongoX ? 0 : -0.16 + i * 0.16, 0.14, aoLongoX ? -0.16 + i * 0.16 : 0, corCabo, 0.35);
      if (aoLongoX) cabo.rotation.z = Math.PI / 2; else cabo.rotation.x = Math.PI / 2;
      t.add(cabo);
    });
    t.position.set(cx, y, cz);
    g.add(t);
    return t;
  }
  /* tubulação industrial: 2 tubos paralelos, flanges e válvula de volante */
  function tubulacao(g, x1, z1, x2, z2, y, corA, corB) {
    var aoLongoX = Math.abs(x2 - x1) >= Math.abs(z2 - z1);
    var comp = aoLongoX ? Math.abs(x2 - x1) : Math.abs(z2 - z1);
    var cx = (x1 + x2) / 2, cz = (z1 + z2) / 2;
    var t = new THREE.Group();
    [[0.17, corA, 0.22], [0.12, corB, -0.2]].forEach(function (tubo) {
      var m = cilindro(tubo[0], tubo[0], comp, tubo[1],
        aoLongoX ? 0 : tubo[2], 0, aoLongoX ? tubo[2] : 0, tubo[1], 0.18);
      if (aoLongoX) m.rotation.z = Math.PI / 2; else m.rotation.x = Math.PI / 2;
      t.add(m);
    });
    var nFlanges = Math.max(2, Math.round(comp / 4.2));
    for (var i = 0; i <= nFlanges; i++) {
      var f = -comp / 2 + (i / nFlanges) * comp;
      [0.22, -0.2].forEach(function (lado) {
        var flange = cilindro(lado > 0 ? 0.26 : 0.2, lado > 0 ? 0.26 : 0.2, 0.13,
          0x93aaba, aoLongoX ? f : lado, 0, aoLongoX ? lado : f);
        if (aoLongoX) flange.rotation.z = Math.PI / 2; else flange.rotation.x = Math.PI / 2;
        t.add(flange);
      });
      t.add(caixa(0.12, 0.75, 0.12, 0x2b4a61,
        aoLongoX ? f : 0, 0.5, aoLongoX ? 0 : f));
    }
    /* válvula com volante vermelho girando devagar */
    var valvula = new THREE.Group();
    valvula.add(cilindro(0.09, 0.11, 0.55, 0x93aaba, 0, 0.32, 0));
    var volante = new THREE.Group();
    var aro = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.055, 8, 22),
      mat(0xe83a46, 0xe83a46, 0.45));
    aro.rotation.x = Math.PI / 2;
    volante.add(aro);
    for (var s = 0; s < 3; s++) {
      var raio = caixa(0.64, 0.06, 0.06, 0xe83a46, 0, 0, 0, 0xe83a46, 0.4);
      raio.rotation.y = s * Math.PI / 3;
      volante.add(raio);
    }
    volante.position.y = 0.68;
    valvula.add(volante);
    valvula.position.set(aoLongoX ? comp * 0.22 : 0.22, 0, aoLongoX ? 0.22 : comp * 0.22);
    t.add(valvula);
    animV12.valvulas.push({ volante: volante, fase: cx + cz });
    t.position.set(cx, y, cz);
    g.add(t);
    return t;
  }
  function paleteMadeira(g, x, y, z, rotY) {
    var p = new THREE.Group();
    for (var i = 0; i < 5; i++) p.add(caixa(1.7, 0.09, 0.24, 0xc97b2d, 0, 0.16, -0.64 + i * 0.32));
    [-0.72, 0, 0.72].forEach(function (dx) {
      p.add(caixa(0.22, 0.13, 1.5, 0xa85f1f, dx, 0.065, 0));
    });
    p.position.set(x, y || 0, z);
    p.rotation.y = rotY || 0;
    g.add(p);
    return p;
  }
  function pilhaCaixas(g, x, z, rotY, andares, cores) {
    paleteMadeira(g, x, 0, z, rotY);
    var lista = cores || CORES_PRODUTO;
    for (var a = 0; a < (andares || 2); a++) {
      for (var i = 0; i < 4; i++) {
        var cx = caixinhaProduto(0.92);
        var ang = rotY || 0;
        var lx = (i % 2 ? 0.43 : -0.43), lz = (i < 2 ? -0.4 : 0.4);
        cx.position.set(x + lx * Math.cos(ang) - lz * Math.sin(ang),
          0.62 + a * 0.82, z + lx * Math.sin(ang) + lz * Math.cos(ang));
        cx.rotation.y = ang;
        g.add(cx);
      }
      g.add(caixa(1.72, 0.07, 1.55, lista[a % lista.length], x,
        1.06 + a * 0.82, z, lista[a % lista.length], 0.3)).children;
      g.children[g.children.length - 1].rotation.y = rotY || 0;
    }
  }
  /* rack porta-paletes: montantes azuis, longarinas laranja, cargas */
  function rackPaletes(g, x, z, rotY, vaos) {
    var r = new THREE.Group();
    var largura = (vaos || 2) * 2.5;
    for (var v = 0; v <= (vaos || 2); v++) {
      var vx = -largura / 2 + v * 2.5;
      [-0.62, 0.62].forEach(function (dz) {
        r.add(caixa(0.2, 4.4, 0.2, 0x2979ff, vx, 2.2, dz, 0x1565c0, 0.25));
      });
      [0.7, 2.2, 3.7].forEach(function (hy) {
        r.add(caixa(0.14, 0.14, 1.35, 0x2979ff, vx, hy, 0));
      });
    }
    [0.55, 2.05, 3.55].forEach(function (hy) {
      [-0.62, 0.62].forEach(function (dz) {
        r.add(caixa(largura, 0.22, 0.16, 0xff8a1e, 0, hy, dz, 0xf26b0a, 0.35));
      });
    });
    for (var vao = 0; vao < (vaos || 2); vao++) {
      var bx = -largura / 2 + 1.25 + vao * 2.5;
      [0.72, 2.22, 3.72].forEach(function (hy, nivelRack) {
        if ((vao + nivelRack) % 4 === 3) return; /* um vão vazio: respiro */
        paleteMadeira(r, bx, hy, 0, 0);
        var carga = caixa(1.9, 1.05, 1.25,
          CORES_PRODUTO[(vao * 3 + nivelRack) % CORES_PRODUTO.length],
          bx, hy + 0.75, 0, CORES_PRODUTO[(vao * 3 + nivelRack) % CORES_PRODUTO.length], 0.22);
        r.add(carga);
        r.add(caixa(1.94, 0.16, 1.29, 0xffffff, bx, hy + 1.05, 0, 0xffffff, 0.25));
      });
    }
    r.position.set(x, 0, z);
    r.rotation.y = rotY || 0;
    g.add(r);
    return r;
  }
  /* exaustor/ventilador de parede com hélice girando */
  function exaustor(g, x, y, z, rotY, cor) {
    var e = new THREE.Group();
    var aro = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.13, 10, 26),
      mat(cor || 0x00bfa6, cor || 0x00bfa6, 0.3));
    e.add(aro);
    var helice = new THREE.Group();
    for (var i = 0; i < 5; i++) {
      var pa = elipsoide(0.3, 0xfff7e6, 0, 0.42, 0, 0.62, 1.25, 0.16, 0xffc21c, 0.25);
      var pivo = new THREE.Group();
      pivo.rotation.z = i * Math.PI * 2 / 5;
      pa.rotation.y = 0.55;
      pivo.add(pa);
      helice.add(pivo);
    }
    helice.add(esfera(0.2, 0xff8a1e, 0, 0, 0.05, 0xf26b0a, 0.5));
    e.add(helice);
    for (var b = -2; b <= 2; b++) {
      e.add(caixa(0.05, 1.5, 0.05, 0x2b4a61, b * 0.32, 0, 0.14));
    }
    e.position.set(x, y, z);
    e.rotation.y = rotY || 0;
    g.add(e);
    animV12.ventiladores.push({ helice: helice, fase: x + z });
    return e;
  }
  function coneSinal(g, x, z) {
    var c = new THREE.Group();
    c.add(caixa(0.62, 0.09, 0.62, 0xe83a46, 0, 0.045, 0));
    c.add(cilindro(0.09, 0.3, 0.78, 0xff8a1e, 0, 0.47, 0, 0xf26b0a, 0.35));
    c.add(cilindro(0.185, 0.235, 0.2, 0xffffff, 0, 0.52, 0, 0xffffff, 0.3));
    c.position.set(x, 0, z);
    g.add(c);
  }
  function barril(g, x, z, cor) {
    var b = new THREE.Group();
    b.add(cilindro(0.42, 0.42, 1.05, cor, 0, 0.53, 0, cor, 0.22));
    [0.25, 0.55, 0.85].forEach(function (hy) {
      var anel = new THREE.Mesh(new THREE.TorusGeometry(0.43, 0.04, 8, 22), mat(0x15264d));
      anel.rotation.x = Math.PI / 2;
      anel.position.y = hy;
      b.add(anel);
    });
    b.add(cilindro(0.36, 0.36, 0.07, 0xfff7e6, 0, 1.08, 0));
    b.position.set(x, 0, z);
    g.add(b);
  }
  /* barreira de proteção (guard-rail) ao longo de X ou Z */
  function barreira(g, x1, z1, x2, z2) {
    var aoLongoX = Math.abs(x2 - x1) >= Math.abs(z2 - z1);
    var comp = aoLongoX ? Math.abs(x2 - x1) : Math.abs(z2 - z1);
    var n = Math.max(2, Math.round(comp / 1.8));
    for (var i = 0; i <= n; i++) {
      var f = i / n;
      var px = x1 + (x2 - x1) * f, pz = z1 + (z2 - z1) * f;
      g.add(cilindro(0.09, 0.11, 0.95, 0xffc21c, px, 0.48, pz, 0xf59e0b, 0.3));
      g.add(esfera(0.11, 0x15264d, px, 0.99, pz));
    }
    [0.88, 0.5].forEach(function (hy) {
      var trilho = cilindro(0.06, 0.06, comp, 0xffc21c,
        (x1 + x2) / 2, hy, (z1 + z2) / 2, 0xf59e0b, 0.35);
      if (aoLongoX) trilho.rotation.z = Math.PI / 2; else trilho.rotation.x = Math.PI / 2;
      g.add(trilho);
    });
  }
  /* quadro de gestão à vista (kanban/OEE) com cartões coloridos */
  function quadroGestao(g, x, z, rotY, titulo) {
    var q = new THREE.Group();
    q.add(caixa(2.9, 1.9, 0.14, 0x15264d, 0, 1.95, 0));
    q.add(caixa(2.65, 1.65, 0.06, 0xffffff, 0, 1.95, 0.09, 0xffffff, 0.18));
    for (var col = 0; col < 4; col++) {
      q.add(caixa(0.55, 0.3, 0.04, CORES_PRODUTO[col], -0.95 + col * 0.64, 2.55, 0.14,
        CORES_PRODUTO[col], 0.4));
      for (var lin = 0; lin < 3; lin++) {
        if ((col + lin) % 4 === 3) continue;
        q.add(caixa(0.48, 0.26, 0.04, CORES_PRODUTO[(col + lin + 2) % CORES_PRODUTO.length],
          -0.95 + col * 0.64, 2.12 - lin * 0.38, 0.14,
          CORES_PRODUTO[(col + lin + 2) % CORES_PRODUTO.length], 0.35));
      }
    }
    [-1.25, 1.25].forEach(function (dx) {
      q.add(caixa(0.14, 1.15, 0.14, 0x2b4a61, dx, 0.55, 0));
      q.add(cilindro(0.2, 0.24, 0.1, 0x15264d, dx, 0.05, 0));
    });
    var rot = rotulo(titulo, '#ffc21c', 3.4);
    rot.position.set(0, 3.35, 0.2);
    q.add(rot);
    q.position.set(x, 0, z);
    q.rotation.y = rotY || 0;
    g.add(q);
    return q;
  }
  /* luminária industrial suspensa (cúpula + lâmpada acesa) */
  function luminaria(g, x, y, z, cor) {
    g.add(cilindro(0.035, 0.035, 1.1, 0x2b4a61, x, y + 0.75, z));
    var cupula = cilindro(0.16, 0.52, 0.42, cor || 0x00bfa6, x, y + 0.2, z, cor || 0x00bfa6, 0.35);
    g.add(cupula);
    g.add(esfera(0.17, 0xfff3c4, x, y - 0.05, z, 0xffd23f, 1.9));
  }

  function construirDetalheIndustrialV12() {
    /* ---- sempre presente: pátio/doca/expedição marcados ---- */
    var sempre = grupoDetalhe(null);
    /* corredor de pedestres doca -> entrada (faixas brancas + bordas) */
    for (var fp = 0; fp < 9; fp++) {
      faixaPiso(sempre, -17.5 + fp * 1.9, 4.6, 1.15, 0.5, 0xffffff, 0.85);
    }
    faixaPiso(sempre, -9.9, 3.85, 17.5, 0.16, 0x22c55e);
    faixaPiso(sempre, -9.9, 5.35, 17.5, 0.16, 0x22c55e);
    placaSinal(sempre, 'PEDESTRES', '#22c55e', -18.6, 3.4, 2.1, 3.2);
    placaSinal(sempre, 'DOCA · RECEBIMENTO', '#38e0c8', -24.5, 1.8, 2.5, 4.4);
    placaSinal(sempre, 'EXPEDIÇÃO', '#ff5da2', 24.5, 13.8, 2.5, 3.8);
    [[-16.8, -4.6], [-16.8, 0.8], [15.8, 12.6], [20.6, 12.6], [-4.4, 13.2], [4.4, 13.2]]
      .forEach(function (p) { coneSinal(sempre, p[0], p[1]); });
    pilhaCaixas(sempre, -28.6, 2.6, 0.12, 2);
    pilhaCaixas(sempre, 28.7, -6.4, -0.08, 3);
    colisorDetalhe(null, -28.6, 2.6, 2, 1.9);
    colisorDetalhe(null, 28.7, -6.4, 2, 1.9);
    barril(sempre, -29.2, -13.8, 0x2979ff);
    barril(sempre, -28.3, -14.5, 0x00bfa6);
    barril(sempre, 29.3, 14.6, 0xff5da2);
    colisorDetalhe(null, -28.8, -14.1, 1.8, 1.4);

    /* ---- galpão: infra interna densa ---- */
    var galpao = grupoDetalhe('galpao');
    eletrocalha(galpao, -12.5, -17.35, 22.5, -17.35, 4.55);
    eletrocalha(galpao, -13.35, -17.35, -13.35, -6.2, 4.55);
    tubulacao(galpao, -11, -5.85, 17.5, -5.85, 3.7, 0x38b6ff, 0xff8a1e);
    tubulacao(galpao, 23.35, -16.5, 23.35, -7, 3.7, 0x00bfa6, 0xffc21c);
    /* descidas de eletroduto até cada posto */
    ETAPAS_X.forEach(function (px) {
      galpao.add(cilindro(0.07, 0.07, 2.1, 0x93aaba, px + 1.55, 3.55, -16.9));
      galpao.add(caixa(0.34, 0.44, 0.2, 0xffc21c, px + 1.55, 2.45, -16.9, 0xf59e0b, 0.4));
    });
    /* exaustores na parede norte + duto de ventilação */
    [-9, 1, 11, 20].forEach(function (px, i) {
      exaustor(galpao, px, 4.35, -17.72, 0, [0x00bfa6, 0xff8a1e, 0x2979ff, 0xff5da2][i]);
    });
    var dutoAr = cilindro(0.42, 0.42, 30, 0xbfe3f2, 5, 5.15, -16.6, 0x7fd4ff, 0.22);
    dutoAr.rotation.z = Math.PI / 2;
    galpao.add(dutoAr);
    for (var anelDuto = 0; anelDuto < 9; anelDuto++) {
      var anel = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.05, 8, 20), mat(0x2b4a61));
      anel.rotation.y = Math.PI / 2;
      anel.position.set(-8.5 + anelDuto * 3.4, 5.15, -16.6);
      galpao.add(anel);
    }
    /* luminárias em fileira sobre a linha */
    for (var lum = 0; lum < 6; lum++) {
      luminaria(galpao, -10.5 + lum * 6.1, 4.9, -11.5,
        [0x00bfa6, 0xff8a1e, 0x2979ff][lum % 3]);
    }
    /* painéis elétricos na parede sul + quadro de gestão */
    painelEletrico(galpao, -4.5, -5.75, 0, 0x2979ff, 'PAINEL GERAL');
    painelEletrico(galpao, 8.5, -5.75, 0, 0x00bfa6, 'AUTOMAÇÃO');
    painelEletrico(galpao, 15.8, -5.75, 0, 0x7c4dff, 'PLC · IHM');
    colisorDetalhe('galpao', -4.5, -5.75, 1.5, 0.9);
    colisorDetalhe('galpao', 8.5, -5.75, 1.5, 0.9);
    colisorDetalhe('galpao', 15.8, -5.75, 1.5, 0.9);
    quadroGestao(galpao, 1.8, -6.15, 0, 'GESTÃO À VISTA');
    colisorDetalhe('galpao', 1.8, -6.15, 3.1, 0.7);
    /* corredor interno de pedestres + rota do AGV pintada */
    for (var ci = 0; ci < 12; ci++) {
      faixaPiso(galpao, -11.5 + ci * 2.7, -7.15, 1.5, 0.42, 0xffffff, 0.8);
    }
    faixaPiso(galpao, 4.5, -6.55, 33, 0.15, 0x22c55e);
    faixaPiso(galpao, 4.5, -7.75, 33, 0.15, 0x22c55e);
    placaSinal(galpao, 'CORREDOR SEGURO', '#22c55e', -12.6, -7.15, 2, 3.6);
    /* barreiras protegendo a linha (com vãos nos anéis de interação) */
    barreira(galpao, -13.2, -9.55, -10.6, -9.55);
    barreira(galpao, -6.2, -9.55, -4.6, -9.55);
    barreira(galpao, 6.6, -9.55, 8.4, -9.55);
    barreira(galpao, 12.6, -9.55, 14.2, -9.55);
    barreira(galpao, 17.4, -9.55, 18.6, -9.55);
    /* armário de ferramentas + extintores + kit EPI na parede oeste */
    var armario = new THREE.Group();
    armario.add(caixa(0.7, 2.3, 2.2, 0xe83a46, 0, 1.15, 0, 0xe83a46, 0.2));
    for (var gav = 0; gav < 5; gav++) {
      armario.add(caixa(0.08, 0.3, 1.9, 0xfff7e6, 0.38, 0.42 + gav * 0.42, 0, 0xffc21c, 0.3));
      armario.add(caixa(0.06, 0.07, 0.7, 0x15264d, 0.44, 0.42 + gav * 0.42, 0));
    }
    armario.position.set(-13.45, 0, -8.6);
    galpao.add(armario);
    colisorDetalhe('galpao', -13.45, -8.6, 1, 2.4);
    placaSinal(galpao, 'FERRAMENTAS', '#ff5a5f', -12.7, -10.3, 2.3, 3.4);
    [-13.5, 23.4].forEach(function (px) {
      galpao.add(cilindro(0.17, 0.19, 0.72, 0xe83a46, px, 0.85, -6.1, 0xe83a46, 0.5));
      galpao.add(caixa(0.5, 0.62, 0.1, 0xffffff, px, 1.62, -5.72, 0xe83a46, 0.35));
    });
    /* racks internos nas pontas do galpão */
    rackPaletes(galpao, 22.9, -14.8, Math.PI / 2, 2);
    colisorDetalhe('galpao', 22.9, -14.8, 1.7, 5.4);
    pilhaCaixas(galpao, -12.9, -13.4, 0, 2);
    colisorDetalhe('galpao', -12.9, -13.4, 2, 1.9);

    /* ---- identidade por máquina ---- */
    var inj = grupoDetalhe('injetora');
    zonaSeguranca(inj, POS.injetora.x, LINHA_Z, 5.2, 5.6);
    torreSinal(inj, POS.injetora.x + 2.45, -9.1, 0);
    /* silo de pellets + visor de nível + resfriador com ventilador */
    inj.add(cilindro(0.85, 0.85, 2.6, 0x00bfa6, -11.6, 2.5, -14.9, 0x00957f, 0.3));
    inj.add(cilindro(0.28, 0.85, 0.9, 0xff8a1e, -11.6, 0.95, -14.9, 0xf26b0a, 0.35));
    inj.add(cilindro(0.9, 0.9, 0.22, 0x15264d, -11.6, 3.9, -14.9));
    inj.add(caixa(0.3, 1.9, 0.12, 0xfff3c4, -11.6, 2.5, -14.02, 0xffc21c, 0.9));
    placaSinal(inj, 'SILICONE MÉDICO', '#38e0c8', -11.6, -13.2, 2.4, 3.8);
    colisorDetalhe('injetora', -11.6, -14.9, 1.9, 1.9);
    inj.add(caixa(1.7, 1.5, 1.3, 0x2979ff, -5.9, 0.75, -15.2, 0x1565c0, 0.3));
    exaustor(inj, -5.9, 0.85, -14.5, 0, 0x2979ff);
    placaSinal(inj, 'RESFRIADOR', '#7fd4ff', -5.9, -13.6, 1.9, 3.2);
    colisorDetalhe('injetora', -5.9, -15.2, 1.9, 1.5);

    var ali = grupoDetalhe('alimentador');
    /* tigela vibratória de componentes */
    ali.add(cilindro(0.95, 0.62, 0.75, 0xffc21c, -17.2, 3.35, LINHA_Z, 0xf59e0b, 0.4));
    var espiral = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.07, 8, 26),
      mat(0xff8a1e, 0xf26b0a, 0.5));
    espiral.rotation.x = Math.PI / 2;
    espiral.position.set(-17.2, 3.78, LINHA_Z);
    ali.add(espiral);
    animV12.rolos.push({ obj: espiral, eixo: 'z', vel: 1.4 });
    torreSinal(ali, -15.1, -9.35, 1.3);

    var solda = grupoDetalhe('roboSoldaPlaca');
    zonaSeguranca(solda, -2.5, -12.9, 4.2, 5.2);
    torreSinal(solda, -0.15, -9.35, 2.1);
    /* cortina de solda translúcida laranja + fonte de solda */
    var cortina = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 2.3),
      new THREE.MeshBasicMaterial({ color: 0xff8a1e, transparent: true,
        opacity: 0.34, side: THREE.DoubleSide, depthWrite: false }));
    cortina.position.set(-4.35, 1.35, -12.9);
    cortina.rotation.y = Math.PI / 2;
    solda.add(cortina);
    solda.add(caixa(0.14, 2.6, 0.14, 0x2b4a61, -4.35, 1.3, -14.25));
    solda.add(caixa(0.14, 2.6, 0.14, 0x2b4a61, -4.35, 1.3, -11.55));
    solda.add(caixa(1.15, 1.35, 1.5, 0xff8a1e, -0.35, 0.68, -15.6, 0xf26b0a, 0.35));
    solda.add(caixa(0.8, 0.5, 0.08, 0x0b2d3a, -0.35, 1.0, -14.82, 0xffc21c, 1.1));
    placaSinal(solda, 'SOLDA · EPI', '#ffc21c', -4.35, -10.6, 2.1, 3.4);
    colisorDetalhe('roboSoldaPlaca', -0.35, -15.6, 1.4, 1.7);

    var limpa = grupoDetalhe('salaLimpa');
    /* portal de ar (chuveiro de ar) na porta + tapete adesivo */
    limpa.add(caixa(0.28, 3.1, 0.7, 0x38b6ff, 5.35, 1.55, -9.2, 0x2979ff, 0.4));
    limpa.add(caixa(0.28, 3.1, 0.7, 0x38b6ff, 6.85, 1.55, -9.2, 0x2979ff, 0.4));
    limpa.add(caixa(1.8, 0.4, 0.75, 0x2979ff, 6.1, 3.25, -9.2, 0x1565c0, 0.4));
    for (var jato = 0; jato < 5; jato++) {
      var ledJato = esfera(0.07, 0x7fd4ff, 5.55 + jato * 0.28, 3.0, -8.8, 0x38b6ff, 1.6);
      limpa.add(ledJato);
      animV12.leds.push({ led: ledJato, fase: jato * 0.9 });
    }
    faixaPiso(limpa, 6.1, -8.35, 1.7, 0.95, 0x2979ff, 0.75);
    placaSinal(limpa, 'SALA LIMPA · ISO', '#7fd4ff', 7.9, -8.3, 2.3, 3.8);
    torreSinal(limpa, 0.15, -8.55, 3.2);

    var mont = grupoDetalhe('roboMontagem');
    zonaSeguranca(mont, 4, -12.9, 4.2, 5.2);
    torreSinal(mont, 6.35, -9.35, 0.7);
    /* magazine de componentes + lupa articulada de inspeção */
    mont.add(caixa(1.5, 1.7, 0.9, 0x7c4dff, 6.5, 0.85, -15.7, 0x5e35d6, 0.3));
    for (var gaveta = 0; gaveta < 4; gaveta++) {
      mont.add(caixa(1.25, 0.28, 0.07, CORES_PRODUTO[gaveta], 6.5,
        0.38 + gaveta * 0.4, -15.22, CORES_PRODUTO[gaveta], 0.4));
    }
    colisorDetalhe('roboMontagem', 6.5, -15.7, 1.7, 1.1);
    mont.add(cilindro(0.06, 0.08, 1.7, 0x2b4a61, 2.15, 1.75, -13.1));
    var lupa = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.07, 8, 24),
      mat(0xffc21c, 0xf59e0b, 0.5));
    lupa.position.set(2.15, 2.75, -12.55);
    lupa.rotation.x = 0.7;
    mont.add(lupa);
    var lente = new THREE.Mesh(new THREE.CircleGeometry(0.4, 24),
      new THREE.MeshBasicMaterial({ color: 0xbfe3f2, transparent: true,
        opacity: 0.35, side: THREE.DoubleSide, depthWrite: false }));
    lente.position.copy(lupa.position);
    lente.rotation.x = 0.7;
    mont.add(lente);

    var testesG = grupoDetalhe('testesQualidade');
    zonaSeguranca(testesG, 10.5, -12.9, 4.4, 5.2);
    torreSinal(testesG, 12.85, -9.35, 1.9);
    painelEletrico(testesG, 13.1, -15.9, 0, 0x00bfa6, 'CALIBRAÇÃO');
    colisorDetalhe('testesQualidade', 13.1, -15.9, 1.5, 0.9);
    /* bancada de bancada com osciloscópio e cabos coloridos */
    testesG.add(caixa(2.1, 0.95, 1.0, 0x16766b, 8.1, 0.48, -15.9));
    testesG.add(caixa(0.95, 0.75, 0.7, 0x15264d, 7.75, 1.35, -15.9));
    testesG.add(caixa(0.75, 0.52, 0.06, 0x0b2d3a, 7.75, 1.4, -15.52, 0x62e3a2, 1.2));
    [0xff5a5f, 0xffc21c, 0x2979ff].forEach(function (corCabo, i) {
      var caboTeste = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.045, 8, 18, Math.PI * 1.3),
        mat(corCabo, corCabo, 0.5));
      caboTeste.position.set(8.55, 1.15 + i * 0.14, -15.55);
      caboTeste.rotation.z = 2.4 + i * 0.3;
      testesG.add(caboTeste);
    });
    colisorDetalhe('testesQualidade', 8.1, -15.9, 2.3, 1.2);

    var emb = grupoDetalhe('roboEmbalagem');
    zonaSeguranca(emb, 15.5, -12.9, 4.2, 5.2);
    torreSinal(emb, 17.85, -9.35, 2.8);
    /* seladora em arco + rolo de filme + etiquetadora */
    emb.add(caixa(0.3, 2.5, 0.5, 0xff5da2, 13.9, 1.25, LINHA_Z - 1.05, 0xe02e86, 0.35));
    emb.add(caixa(0.3, 2.5, 0.5, 0xff5da2, 13.9, 1.25, LINHA_Z + 1.05, 0xe02e86, 0.35));
    var arcoSeladora = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.16, 10, 22, Math.PI),
      mat(0xff5da2, 0xe02e86, 0.45));
    arcoSeladora.position.set(13.9, 2.45, LINHA_Z);
    arcoSeladora.rotation.y = Math.PI / 2;
    emb.add(arcoSeladora);
    var roloFilme = cilindro(0.34, 0.34, 1.15, 0xbfe3f2, 17.3, 1.55, -15.8, 0x7fd4ff, 0.5);
    roloFilme.rotation.x = Math.PI / 2;
    emb.add(roloFilme);
    animV12.rolos.push({ obj: roloFilme, eixo: 'y', vel: 2.2 });
    emb.add(caixa(0.16, 1.55, 0.16, 0x2b4a61, 17.3, 0.78, -16.45));
    emb.add(caixa(0.16, 1.55, 0.16, 0x2b4a61, 17.3, 0.78, -15.15));
    placaSinal(emb, 'SELADORA', '#ff8fc7', 13.9, -9.7, 2.1, 3.2);
    pilhaCaixas(emb, 21.6, -8.6, 0.1, 2);
    colisorDetalhe('roboEmbalagem', 21.6, -8.6, 2, 1.9);

    var est = grupoDetalhe('esteira');
    /* túnel scanner sobre a esteira com feixe vermelho pulsante */
    est.add(caixa(0.32, 2.7, 0.55, 0x7c4dff, 18.35, 1.35, -6.2, 0x5e35d6, 0.4));
    est.add(caixa(0.32, 2.7, 0.55, 0x7c4dff, 20.65, 1.35, -6.2, 0x5e35d6, 0.4));
    est.add(caixa(2.65, 0.5, 0.6, 0x5e35d6, 19.5, 2.85, -6.2, 0x7c4dff, 0.5));
    var feixe = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.7),
      new THREE.MeshBasicMaterial({ color: 0xff5a5f, transparent: true,
        opacity: 0.22, side: THREE.DoubleSide, depthWrite: false,
        blending: THREE.AdditiveBlending }));
    feixe.position.set(19.5, 1.75, -6.2);
    est.add(feixe);
    animV12.feixes.push({ feixe: feixe, fase: 0 });
    for (var ledScan = 0; ledScan < 5; ledScan++) {
      var ledS = esfera(0.07, 0xff5a5f, 18.75 + ledScan * 0.38, 2.55, -5.88, 0xe83a46, 1.7);
      est.add(ledS);
      animV12.leds.push({ led: ledS, fase: ledScan * 0.7 });
    }
    placaSinal(est, 'SCANNER · QUALIDADE', '#b79bff', 17.2, -6.2, 2.4, 4.2);
    /* racks da expedição + doca */
    rackPaletes(est, 29.1, 3.2, Math.PI / 2, 3);
    colisorDetalhe('esteira', 29.1, 3.2, 1.7, 7.9);
    rackPaletes(est, 29.1, 11.6, Math.PI / 2, 2);
    colisorDetalhe('esteira', 29.1, 11.6, 1.7, 5.4);
    barreira(est, 21.2, -1.5, 21.2, 4.5);
    /* rota AGV pintada no pátio */
    for (var rota = 0; rota < 7; rota++) {
      faixaPiso(est, 22.6 + rota * 0.95, 6.5, 0.55, 0.34, 0x00bfa6, 0.9);
    }
    faixaPiso(est, 25.4, 5.55, 6.4, 0.15, 0x00bfa6);
    faixaPiso(est, 25.4, 7.45, 6.4, 0.15, 0x00bfa6);

    var agvG = grupoDetalhe('agv');
    /* estação de carga do AGV */
    agvG.add(caixa(1.5, 2.0, 0.7, 0x00bfa6, 28.6, 1.0, 6.5, 0x00957f, 0.35));
    agvG.add(caixa(1.1, 0.7, 0.08, 0x0b2d3a, 28.6, 1.45, 6.12, 0x62e3a2, 1.1));
    var caboCarga = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.06, 8, 18, Math.PI * 1.2),
      mat(0x15264d));
    caboCarga.position.set(27.7, 0.75, 6.5);
    caboCarga.rotation.z = 2.2;
    agvG.add(caboCarga);
    placaSinal(agvG, 'CARGA AGV', '#38e0c8', 28.6, 4.6, 2.3, 3.4);
    colisorDetalhe('agv', 28.6, 6.5, 1.7, 1);
    zonaSeguranca(agvG, 26.5, 6.5, 3.6, 3.6);

    var exp = grupoDetalhe('expansao');
    eletrocalha(exp, -5, -17.35, 21, -17.35, 3.6);
    painelEletrico(exp, -6.8, -16.4, 0, 0xff8a1e, 'LINHA 2');
    colisorDetalhe('expansao', -6.8, -16.4, 1.5, 1);
    torreSinal(exp, 21.2, -14.9, 4.1);

    var linha = grupoDetalhe('linhaCompleta');
    /* pórticos de inspeção por visão sobre a linha */
    [-2.5, 10.5].forEach(function (px) {
      linha.add(caixa(0.26, 3.4, 0.4, 0xff8a1e, px - 1.5, 1.7, LINHA_Z, 0xf26b0a, 0.4));
      linha.add(caixa(0.26, 3.4, 0.4, 0xff8a1e, px + 1.5, 1.7, LINHA_Z, 0xf26b0a, 0.4));
      linha.add(caixa(3.3, 0.42, 0.45, 0xf26b0a, px, 3.55, LINHA_Z, 0xff8a1e, 0.5));
      var cameraVisao = caixa(0.5, 0.42, 0.5, 0x15264d, px, 3.2, LINHA_Z);
      linha.add(cameraVisao);
      var lenteVisao = esfera(0.14, 0x7fd4ff, px, 2.95, LINHA_Z, 0x38b6ff, 1.7);
      linha.add(lenteVisao);
      animV12.leds.push({ led: lenteVisao, fase: px });
    });
    placaSinal(linha, 'VISÃO COMPUTACIONAL', '#ffb08a', 4, -9.6, 2.4, 4.6);
  }
  /* animação barata do detalhe: torres, hélices, válvulas, LEDs, feixe */
  function atualizarDetalheV12(dt) {
    if (!detalheV12.length) return;
    var parada = semEnergia();
    var algumaQuebrada = maquinas.some(function (m) { return m.quebrada; });
    animV12.torres.forEach(function (torre) {
      var estadoTorre = parada ? 2 : (algumaQuebrada ? 1 : 0);
      torre.lampadas.forEach(function (lamp, i) {
        var cor = [0x22c55e, 0xffc21c, 0xff5a5f][i];
        var acesa = i === estadoTorre &&
          (estadoTorre === 0 || Math.sin(tempo * 6 + torre.fase) > -0.2);
        lamp.material = mat(cor, cor, acesa ? 2.1 : 0.25);
        var escala = acesa ? 1.22 : 1;
        lamp.scale.set(escala, escala, escala);
      });
    });
    if (acessibilidade.reduzirAnimacoes) return;
    animV12.ventiladores.forEach(function (v) {
      v.helice.rotation.z -= dt * (parada ? 0.6 : 9);
    });
    animV12.valvulas.forEach(function (v) {
      v.volante.rotation.y += dt * 0.35;
    });
    animV12.rolos.forEach(function (r) {
      if (r.eixo === 'z') r.obj.rotation.z += dt * r.vel;
      else r.obj.rotation.y += dt * r.vel;
    });
    animV12.feixes.forEach(function (f) {
      f.feixe.material.opacity = parada ? 0.05
        : 0.16 + Math.abs(Math.sin(tempo * 4.2 + f.fase)) * 0.16;
    });
    animV12.placas.forEach(function (p) {
      p.rot.position.y = p.y + Math.sin(tempo * 1.8 + p.fase) * 0.045;
    });
    /* LEDs em varredura (só troca material quando o estado vira) */
    animV12.leds.forEach(function (item) {
      var aceso = !parada && Math.sin(tempo * 5 + item.fase) > 0;
      if (item.aceso === aceso) return;
      item.aceso = aceso;
      var corLed = item.led.material.color.getHex();
      item.led.material = mat(corLed, corLed, aceso ? 1.4 : 0.35); /* Fase A */
    });
  }

  /* ================= v12: performance adaptativa + interação =================
     Monitor do core.js (fallback local se o core não carregou): FPS
     baixo reduz pixelRatio, mapa de sombra e por fim desliga sombras;
     FPS folgado sobe de volta com histerese. Modo manual via
     Cena3D.definirQualidade('auto'|'alta'|'economia'). */
  var qualidadeModo = 'auto';
  var nivelQualidade = 0;
  var monitorPerf = null;
  var ultimoAvisoPerf = 0;
  var QUALIDADE_FALLBACK = [
    { rotulo: 'Alta', pixelRatioMax: 1.75, sombras: true, mapaSombra: 2048 },
    { rotulo: 'Média', pixelRatioMax: 1.35, sombras: true, mapaSombra: 1024 },
    { rotulo: 'Baixa', pixelRatioMax: 1.1, sombras: true, mapaSombra: 1024 },
    { rotulo: 'Mínima', pixelRatioMax: 1, sombras: false, mapaSombra: 512 }
  ];
  function definicoesQualidade() {
    return (typeof window !== 'undefined' && window.FernandaCore &&
      window.FernandaCore.QUALIDADES) || QUALIDADE_FALLBACK;
  }
  function aplicarQualidade(nivel) {
    nivelQualidade = Math.max(0, Math.min(3, nivel | 0));
    var def = definicoesQualidade()[nivelQualidade];
    if (renderer && typeof window !== 'undefined') {
      var pr = Math.min(window.devicePixelRatio || 1, def.pixelRatioMax);
      renderer.setPixelRatio(pr);
      var w = parseFloat(renderer.domElement.style.width) ||
        renderer.domElement.clientWidth || window.innerWidth;
      var h = parseFloat(renderer.domElement.style.height) ||
        renderer.domElement.clientHeight || window.innerHeight;
      if (w > 0 && h > 0) renderer.setSize(w, h, false);
    }
    if (luzSol) {
      luzSol.castShadow = !!def.sombras;
      if (luzSol.shadow && luzSol.shadow.mapSize.x !== def.mapaSombra) {
        luzSol.shadow.mapSize.set(def.mapaSombra, def.mapaSombra);
        if (luzSol.shadow.map) {
          luzSol.shadow.map.dispose();
          luzSol.shadow.map = null;
        }
      }
    }
    if (monitorPerf) monitorPerf.definirNivel(nivelQualidade);
    avisarPerformance(true);
  }
  function avisarPerformance(forcar) {
    var agora = tempo;
    if (!forcar && agora - ultimoAvisoPerf < 2) return;
    ultimoAvisoPerf = agora;
    var fps = monitorPerf ? Math.round(monitorPerf.fps) : 60;
    chamarHook('performance', fps, definicoesQualidade()[nivelQualidade].rotulo);
  }
  function iniciarMonitorPerf() {
    if (typeof window !== 'undefined' && window.FernandaCore &&
        window.FernandaCore.MonitorPerf) {
      monitorPerf = new window.FernandaCore.MonitorPerf(function (nivel) {
        if (qualidadeModo === 'auto') aplicarQualidade(nivel);
      });
    }
  }
  /* prompt contextual: o que acontece aqui, sem botão decorativo —
     reflete as zonas reais de coleta/entrega/venda/conserto/escritório */
  var interacaoCenaAtual = '';
  function atualizarInteracaoContextual() {
    if (!jogador) return;
    var px = jogador.position.x, pz = jogador.position.z;
    var titulo = '', detalhe = '';
    var quebradaPerto = null;
    maquinas.forEach(function (m) {
      if (m.quebrada && distancia(px, pz, m.def.anelX, m.def.anelZ) < 4.0) {
        quebradaPerto = m;
      }
    });
    if (quebradaPerto) {
      titulo = quebradaPerto.nome + ' quebrada';
      detalhe = quebradaPerto.grande
        ? 'Quebra grande: resolva o puzzle ou aguarde o especialista da OS'
        : 'Fique no anel dourado pra consertar, ou aguarde o especialista da OS';
    } else if (dentroEscritorioPos(px, pz)) {
      titulo = 'Escritório da Fernanda (CEO)';
      detalhe = 'Aqui o Sidney evolui: equipamentos, atributos e talentos no menu Você';
    } else if (distancia(px, pz, ESCRITORIO.portaX, ESCRITORIO.portaZ) < 3.6) {
      titulo = 'Porta do escritório da Fernanda';
      detalhe = 'Entre pra evoluir o Sidney e ver a Ravena dormindo';
    } else if (distancia(px, pz, POS.pilha.x, POS.pilha.z + 2.6) < 3.9) {
      titulo = 'Pilha de componentes';
      detalhe = construido('injetora')
        ? 'Passe por cima pra pegar silicone e eletrônica'
        : 'Passe por cima pra pegar e leve pra bancada manual';
    } else if (!construido('injetora') &&
        distancia(px, pz, POS.bancada.x, POS.bancada.z + 2.3) < 3.7) {
      titulo = 'Bancada manual';
      detalhe = 'Entregue componentes aqui pra montar o produto';
    } else if (construido('injetora') &&
        distancia(px, pz, POS.injetora.x, -8.2) < 3.7) {
      titulo = 'Injetora de silicone médico';
      detalhe = 'Entregue componentes no anel pra alimentar a linha';
    } else if (distancia(px, pz, POS.mesinha.x, POS.mesinha.z + 2.3) < 3.9) {
      titulo = 'Recepção · venda pras clínicas';
      detalhe = 'Traga produtos prontos pra vender aqui';
    } else if (construido('esteira') &&
        distancia(px, pz, POS.balcao.x, POS.balcao.z - 2.4) < 3.9) {
      titulo = 'Balcão de expedição';
      detalhe = 'Venda produtos prontos e despache pras clínicas';
    } else if (construido('galpao') && px > -14 && px < 24 && pz > -18 && pz < -5) {
      titulo = 'Linha de produção';
      detalhe = 'Robôs param se você entrar na zona deles sem cortina de luz';
    }
    var chave = titulo + '|' + detalhe;
    if (chave === interacaoCenaAtual) return;
    interacaoCenaAtual = chave;
    chamarHook('interacao', titulo, detalhe);
  }

  /* ================= interface pública ================= */
  var raiz = typeof window !== 'undefined' ? window : globalThis;
  raiz.Cena3D = {
    _colisao: { colideCirculo: colideCirculo, resolverMovimento: resolverMovimento },
    _manutencao: {
      MAX_MANUTENTORES: MAX_MANUTENTORES, ESPECIALIDADES: ESPECIALIDADES,
      normalizarEspecialidade: normalizarEspecialidade, osDaMaquina: osDaMaquina,
      escolherAtribuicoesOS: escolherAtribuicoesOS,
      assinaturaManutencao: assinaturaManutencao,
      tempoReparoManutentor: tempoReparoManutentor,
      posicaoBaseManutentor: posicaoBaseManutentor
    },
    _tela: {
      enquadramentoCamera: enquadramentoCamera, limitarZoom: limitarZoom,
      zoomAposDelta: zoomAposDelta, zoomAposPinca: zoomAposPinca,
      zoomAposRoda: zoomAposRoda, segmentoCruzaCaixa: segmentoCruzaCaixa,
      alvosFadeParedes: alvosFadeParedes
    },
    _equipamentos: {
      RARIDADES: RARIDADES, nivelEquipamento: nivelEquipamento,
      indiceRaridade: indiceRaridade, raridadeMaxima: raridadeMaxima,
      normalizarEquipamentosJogador: normalizarEquipamentosJogador,
      normalizarEquipamentosManutentor: normalizarEquipamentosManutentor,
      capacidadeMochila: capacidadeMochila,
      velocidadeJogador: velocidadeJogador,
      velocidadeManutentor: velocidadeManutentor,
      fatorReparoEquipamentos: fatorReparoEquipamentos,
      suavizar: suavizar, easeOutCubic: easeOutCubic, easeOutBack: easeOutBack,
      formatarGrana: formatarGrana, nomeBonitoId: nomeBonitoId,
      dentroEscritorioPos: dentroEscritorioPos
    },
    iniciar: function (container, hooksApp) {
     try {
      hooks = hooksApp || {};
      if (typeof window === 'undefined' || !window.THREE || !container) return false;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: true });
      } catch (e) {
        return false;
      }
      var enquadramentoInicial = enquadramentoCamera(
        container.clientWidth, container.clientHeight);
      fovAlvoCamera = enquadramentoInicial.fov;
      fatorDistanciaCamera = enquadramentoInicial.fatorDistancia;
      fatorDistanciaAlvoCamera = enquadramentoInicial.fatorDistancia;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1,
        definicoesQualidade()[nivelQualidade].pixelRatioMax));
      /* beleza barata: tone mapping cinematográfico + sombras suaves
         num mapa só (1024) cobrindo a área jogável ao redor do jogador */
      try {
        /* FASE A (v13, revisao ChatGPT) — pipeline de cor EXPLICITO e
           consistente com o Three pinado (0.149.0 via CDN):
           - toneMapping: NoToneMapping (ACES pastelava o cartoon;
             decisao v12 mantida e agora documentada, nao implicita).
           - toneMappingExposure: 1.0 (sem efeito sob NoToneMapping;
             explicito p/ nao herdar default se o tone mapping mudar).
           - saida: LinearEncoding EXPLICITO. No r149 nao existe
             outputColorSpace/SRGBColorSpace (chegaram no r152), entao
             o branch antigo era no-op e a saida era linear por default
             sem ninguem declarar. As cores hex do jogo sao autorais/
             display-referred e foram validadas assim em screenshot;
             ligar sRGBEncoding sem converter todas as cores lavaria
             a cena (gamma duplo). Migracao p/ pipeline sRGB+ACES e
             trabalho proprio, com conversao de cor autoral e A/B no
             aparelho — nao um flag solto.
           - luzes legadas explicitas (default do r149), p/ upgrade
             futuro do Three nao mudar a intensidade percebida em
             silencio. */
        if (THREE.NoToneMapping !== undefined) {
          renderer.toneMapping = THREE.NoToneMapping;
        }
        renderer.toneMappingExposure = 1.0;
        if ('outputEncoding' in renderer && THREE.LinearEncoding !== undefined) {
          renderer.outputEncoding = THREE.LinearEncoding;
        }
        if ('useLegacyLights' in renderer) renderer.useLegacyLights = true;
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      } catch (e) {}
      /* updateStyle=false + estilo em px exatos abaixo: o CSS
         canvas{width:100%;height:100%} não estica o buffer ao girar */
      renderer.setSize(enquadramentoInicial.largura, enquadramentoInicial.altura, false);
      renderer.domElement.style.touchAction = 'none';
      renderer.domElement.style.display = 'block';
      renderer.domElement.style.width = enquadramentoInicial.largura + 'px';
      renderer.domElement.style.height = enquadramentoInicial.altura + 'px';
      if (container.style) container.style.overflow = 'hidden';
      container.appendChild(renderer.domElement);

      scene = new THREE.Scene();
      scene.background = new THREE.Color(0x7fd4ff);
      scene.fog = new THREE.Fog(0xaee3ff, 78, 165); /* fog azul claro distante */
      camera = new THREE.PerspectiveCamera(enquadramentoInicial.fov,
        enquadramentoInicial.aspecto, 0.1, 240);
      camera.position.set(POS.jogador.x, 16.6 * fatorDistanciaCamera,
        POS.jogador.z + 13.9 * fatorDistanciaCamera);

      luzAmbiente = new THREE.AmbientLight(0x9fd4ff, 0.13);
      scene.add(luzAmbiente);
      luzSol = new THREE.DirectionalLight(0xffd9a0, 1.6); /* sol quente forte */
      luzSol.position.set(18, 30, 12);
      luzSol.castShadow = true;
      if (luzSol.shadow) {
        luzSol.shadow.mapSize.set(2048, 2048);
        luzSol.shadow.camera.left = -30; /* sombra nitida */
        luzSol.shadow.camera.right = 30; /* sombra nitida */
        luzSol.shadow.camera.top = 30; /* sombra nitida */
        luzSol.shadow.camera.bottom = -30; /* sombra nitida */
        luzSol.shadow.camera.near = 1;
        luzSol.shadow.camera.far = 95;
        luzSol.shadow.bias = -0.0006;
        luzSol.shadow.normalBias = 0.035;
        luzSol.shadow.radius = 3;
      }
      scene.add(luzSol);
      scene.add(luzSol.target);
      var luzPreenchimento = new THREE.HemisphereLight(0x4fc3ff, 0x3fae1f, 0.42); /* Fase A: era 0.5 */ /* ceu azul / grama verde */
      scene.add(luzPreenchimento);
      var luzRosa = new THREE.PointLight(0xff8fa3, 0.22, 46); /* Fase A: era 0.3 */
      luzRosa.position.set(-12, 9, 6);
      scene.add(luzRosa);

      construirCeu();
      construirChao();
      construirNaturezaECerca();
      construirRuaEEstacionamento();
      construirFaseZero();
      grupos.galpao = construirGalpao();
      construirInjetora();
      injetora = grupos.injetora.userData;
      construirEsteira();
      esteira = grupos.esteira.userData;
      construirAlimentador();
      alimentador = grupos.alimentador.userData;
      roboSolda = postoRobo('roboSoldaPlaca', POS.soldaPlaca, 0xff7a1a, 'solda',
        'SOLDA DE PLACA', '#38e0c8', true);
      construirSalaLimpa();
      salaLimpa = grupos.salaLimpa.userData;
      roboMontagem = postoRobo('roboMontagem', POS.montagem, 0x7c4dff, 'montagem',
        'MONTAGEM PRECISA', '#ffb08a', true);
      construirTestes();
      testes = grupos.testesQualidade.userData;
      roboTestes = testes.robo;
      desenharGraficoBiofeedback();
      construirEmbalagem();
      roboEmbalagem = grupos.roboEmbalagem.userData.robo;
      agv = construirAgv();
      construirExpansao();
      expansaoGrupo = grupos.expansao;
      construirLinhaCompleta();
      linhaCompletaGrupo = grupos.linhaCompleta;
      construirFernandaCare();
      fernandaGrupo = grupos.fernandaCare;
      construirHologramaProxima();
      construirSeguranca();
      construirSolar();
      construirBaseManutencao();
      construirEmpilhadeira();
      construirCliente();
      construirUrgenteEBau();
      construirRavena();
      construirContratos();
      construirEventosObjetos();
      construirSistemasFinais();
      construirParticulas();
      construirCidade();
      construirEscritorio();
      construirVeiculo();
      construirFernandaNpc();
      construirFeedback();
      construirBoss();
      construirPoeiraDourada();
      construirEstacoes();
      criarPessoas();
      registrarMaquinas();
      criarBarrasEvento();
      construirDetalheIndustrialV12(); /* v12 fase 2 */
      iniciarMonitorPerf(); /* v12 fase 1: FPS adaptativo */

      jogador = pessoa({ camisa: 0x00bfa6, capacete: 0xffc21c, colete: 0xff7a1a, calca: 0x1d3a8f, mochila: true });
      jogador.position.set(POS.jogador.x, 0, POS.jogador.z);
      jogador.userData.angulo = Math.PI;
      pilhaCarregada = new THREE.Group();
      pilhaCarregada.position.y = 3.12;
      jogador.add(pilhaCarregada);
      pilhaComponentes = new THREE.Group();
      pilhaComponentes.position.set(0, 1.95, 0.66);
      jogador.add(pilhaComponentes);
      var extintorMao = cilindro(0.17, 0.19, 0.72, 0xf53516, 0.62, 1.05, 0.25, 0xec270a, 0.6);
      extintorMao.visible = false;
      jogador.add(extintorMao);
      jogador.userData.extintorMao = extintorMao;
      scene.add(jogador);
      /* barra de carga sobre a cabeça */
      var barraGrupo = new THREE.Group();
      var barraFundo = new THREE.Sprite(new THREE.SpriteMaterial({
        color: 0x0b2d3a, transparent: true, opacity: 0.78, depthWrite: false
      }));
      barraFundo.scale.set(1.62, 0.24, 1);
      barraGrupo.add(barraFundo);
      var barraFrente = new THREE.Sprite(new THREE.SpriteMaterial({
        color: 0x62e3a2, transparent: true, opacity: 0.96, depthWrite: false
      }));
      barraFrente.scale.set(0.02, 0.16, 1);
      barraGrupo.add(barraFrente);
      barraGrupo.position.set(0, 3.72, 0);
      barraGrupo.visible = false;
      jogador.add(barraGrupo);
      barraCarga = { grupo: barraGrupo, frente: barraFrente, texto: '' };
      ativarSombras(scene, true, true);
      if (chaoMesh) { chaoMesh.castShadow = false; chaoMesh.receiveShadow = true; }
      for (var i = 0; i < 6; i++) nascerComponente();

      if (pendenteSync) {
        normalizarEstado(pendenteSync);
        pendenteSync = null;
      }
      aplicarEstadoVisual();
      Object.keys(eventos).forEach(function (tipo) {
        if (eventos[tipo]) aplicarEventoVisual(tipo, true);
      });

      /* ---- resize / rotação (retrato <-> paisagem) ----
         No iOS o evento chega antes de o container atualizar as
         dimensões; por isso recalcula já, no próximo frame e em
         timeouts curtos, sempre lendo clientWidth/Height reais do
         container. Sem mudança de dimensão/pixelRatio, é no-op. */
      var ultimaLargura = 0, ultimaAltura = 0, ultimoPixelRatio = 0;
      function dimensoesContainer() {
        var w = container.clientWidth, h = container.clientHeight;
        if (!(w > 0) || !(h > 0)) {
          var vv = window.visualViewport;
          w = (vv && vv.width) || window.innerWidth || w;
          h = (vv && vv.height) || window.innerHeight || h;
        }
        return enquadramentoCamera(w, h);
      }
      function redimensionar() {
        if (!renderer || !camera) return;
        var enq = dimensoesContainer();
        var pixelRatio = Math.min(window.devicePixelRatio || 1,
          definicoesQualidade()[nivelQualidade].pixelRatioMax);
        if (enq.largura === ultimaLargura && enq.altura === ultimaAltura &&
            pixelRatio === ultimoPixelRatio) return;
        ultimaLargura = enq.largura;
        ultimaAltura = enq.altura;
        ultimoPixelRatio = pixelRatio;
        renderer.setPixelRatio(pixelRatio);
        /* buffer = dimensões reais x pixelRatio; estilo em px exatos
           (updateStyle=false) p/ o canvas não distorcer nem vazar */
        renderer.setSize(enq.largura, enq.altura, false);
        renderer.domElement.style.width = enq.largura + 'px';
        renderer.domElement.style.height = enq.altura + 'px';
        camera.aspect = enq.aspecto;
        fovAlvoCamera = enq.fov;
        fatorDistanciaAlvoCamera = enq.fatorDistancia;
        camera.updateProjectionMatrix();
      }
      var rafRedimensionar = 0;
      var timersRedimensionar = [];
      function agendarRedimensionar() {
        redimensionar();
        if (window.requestAnimationFrame && !rafRedimensionar) {
          rafRedimensionar = window.requestAnimationFrame(function () {
            rafRedimensionar = 0;
            redimensionar();
          });
        }
        timersRedimensionar.forEach(function (id) { clearTimeout(id); });
        timersRedimensionar = [80, 300, 700].map(function (ms) {
          return setTimeout(redimensionar, ms);
        });
      }
      window.addEventListener('resize', agendarRedimensionar);
      window.addEventListener('orientationchange', agendarRedimensionar);
      if (window.screen && window.screen.orientation &&
          window.screen.orientation.addEventListener) {
        window.screen.orientation.addEventListener('change', agendarRedimensionar);
      }
      if (window.visualViewport && window.visualViewport.addEventListener) {
        window.visualViewport.addEventListener('resize', agendarRedimensionar);
      }
      if (typeof ResizeObserver !== 'undefined') {
        new ResizeObserver(agendarRedimensionar).observe(container);
      }
      redimensionar();

      /* zoom: pinça (2 ponteiros no canvas) + roda do mouse.
         O joystick é HTML separado e não passa por aqui. */
      var ponteiros = {};
      var distPinca = 0;
      var canvas = renderer.domElement;
      canvas.addEventListener('pointerdown', function (ev) {
        ponteiros[ev.pointerId] = { x: ev.clientX, y: ev.clientY };
        if (Object.keys(ponteiros).length === 2) {
          var pts = Object.values(ponteiros);
          distPinca = distancia(pts[0].x, pts[0].y, pts[1].x, pts[1].y);
        }
      });
      canvas.addEventListener('pointermove', function (ev) {
        if (!ponteiros[ev.pointerId]) return;
        ponteiros[ev.pointerId] = { x: ev.clientX, y: ev.clientY };
        var ids = Object.keys(ponteiros);
        if (ids.length === 2) {
          var pts = Object.values(ponteiros);
          var novaDist = distancia(pts[0].x, pts[0].y, pts[1].x, pts[1].y);
          if (distPinca > 0 && novaDist > 0) {
            zoomAlvo = zoomAposPinca(zoomAlvo, distPinca, novaDist);
          }
          distPinca = novaDist;
        }
      });
      function soltarPonteiro(ev) {
        delete ponteiros[ev.pointerId];
        distPinca = 0;
      }
      canvas.addEventListener('pointerup', soltarPonteiro);
      canvas.addEventListener('pointercancel', soltarPonteiro);
      canvas.addEventListener('wheel', function (ev) {
        ev.preventDefault();
        zoomAlvo = zoomAposRoda(zoomAlvo, ev.deltaY);
      }, { passive: false });

      clock = new THREE.Clock();
      try { atualizar(0.016); renderer.render(scene, camera); } catch (e) {}
      agendarRedimensionar();
      renderer.setAnimationLoop(function () {
        var dt = Math.min(clock.getDelta(), 0.05);
        if (typeof document !== 'undefined' && document.hidden) return; /* pausa aba oculta */
        if (dt > 0) {
          if (monitorPerf && qualidadeModo === 'auto') {
            monitorPerf.registrarFrame(dt);
            avisarPerformance(false);
          }
          atualizar(dt);
          renderer.render(scene, camera);
        }
      });
      return true;
     } catch (e) {
      return false; /* app mostra fallback em vez de tela preta */
     }
    },
    definirMovimento: function (x, z) {
      movimento.x = x || 0;
      movimento.z = z || 0;
    },
    sincronizar: function (estadoVisual, carregando, chapas) {
      /* defensivo: estado antigo/parcial nunca derruba a cena */
      try {
        if (!scene) {
          pendenteSync = estadoVisual;
          normalizarEstado(estadoVisual, carregando, chapas);
          return;
        }
        normalizarEstado(estadoVisual, carregando, chapas);
        aplicarEstadoVisual();
      } catch (e) {
        try { reconstruirColisores(); } catch (e2) {}
      }
    },
    construir: function (id, estadoVisual) {
      if (estadoVisual) this.sincronizar(estadoVisual);
      if (!id) return;
      construidos[id] = true;
      if (!scene) return;
      garantirAla(id); /* construção nova/desconhecida ganha ala própria */
      aplicarEstadoVisual();
      var grupo = grupos[id];
      if (grupo) {
        grupo.visible = true;
        grupo.scale.y = 0.04;
        obras = obras.filter(function (obra) { return obra.id !== id; });
        obras.push({ id: id, grupo: grupo, t: 0, dur: 1.2 });
        var holo = HOLO[id] || { x: 0, z: 0 };
        explodir(holo.x, 1.6, holo.z, 30, 3, 0x53bbde);
        soltarFumaca(holo.x, 0.6, holo.z, 6, false);
      }
      reconstruirColisores();
    },
    eventoVisual: function (tipo, ativo) {
      if (!tipo) return;
      eventos[tipo] = !!ativo;
      aplicarEventoVisual(tipo, !!ativo);
    },
    puzzleResolvido: function (sucesso) {
      var alvo = maquinas.filter(function (m) { return m.quebrada && m.grande; })[0] ||
        maquinas.filter(function (m) { return m.quebrada; })[0];
      if (!alvo) return;
      if (sucesso) {
        consertarMaquina(alvo, false);
      } else {
        alvo.lento = true; /* conserto normal, mais devagar */
      }
    },
    /* botões do app: "+" -> ajustarZoom(-1) aproxima, "-" -> (+1) afasta */
    ajustarZoom: function (delta) {
      zoomAlvo = zoomAposDelta(zoomAlvo, delta);
    },
    definirZoom: function (fator) {
      if (typeof fator !== 'number' || !(fator > 0)) return;
      zoomAlvo = limitarZoom(fator);
    },
    /* modo foto: renderiza um frame e captura o canvas (sem custo de
       preserveDrawingBuffer no dia a dia); null se não der */
    capturarFoto: function () {
      try {
        if (!renderer || !scene || !camera) return null;
        renderer.render(scene, camera);
        return renderer.domElement.toDataURL('image/png');
      } catch (e) {
        return null;
      }
    },
    foto: function () { return this.capturarFoto(); },
    /* v12: 'auto' adapta pelo FPS; 'alta' força o teto; 'economia' força leve */
    definirQualidade: function (modo) {
      if (['auto', 'alta', 'economia'].indexOf(modo) < 0) modo = 'auto';
      qualidadeModo = modo;
      if (modo === 'alta') aplicarQualidade(0);
      else if (modo === 'economia') aplicarQualidade(2);
      else if (monitorPerf) aplicarQualidade(monitorPerf.nivel);
      return qualidadeModo;
    },
    qualidadeAtual: function () {
      return { modo: qualidadeModo, nivel: nivelQualidade,
        rotulo: definicoesQualidade()[nivelQualidade].rotulo,
        fps: monitorPerf ? Math.round(monitorPerf.fps) : null };
    },
    /* Fase A/B (v13): diagnostico de render p/ painel debug da
       Config (desligado por padrao). renderer.info reflete o ultimo
       frame renderizado. */
    diagnosticoRender: function () {
      var info = (renderer && renderer.info) || null;
      return {
        fps: monitorPerf ? Math.round(monitorPerf.fps) : null,
        dpr: renderer && renderer.getPixelRatio ? renderer.getPixelRatio() : null,
        drawCalls: info && info.render ? info.render.calls : null,
        triangulos: info && info.render ? info.render.triangles : null,
        geometrias: info && info.memory ? info.memory.geometries : null,
        texturas: info && info.memory ? info.memory.textures : null,
        qualidade: definicoesQualidade()[nivelQualidade].rotulo,
        toneMapping: renderer ? renderer.toneMapping : null,
        exposicao: renderer ? renderer.toneMappingExposure : null,
        outputEncoding: renderer && 'outputEncoding' in renderer
          ? renderer.outputEncoding : null
      };
    },
    alternarVeiculo: function () {
      if (!veiculo || veiculo.tipo === 0) return false;
      return veiculo.dirigindo ? sairVeiculo() : entrarVeiculo();
    },
    dirigindo: function () { return !!(veiculo && veiculo.dirigindo); },
    noEscritorio: function () { return !!jogadorNoEscritorio; }
  };
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = raiz.Cena3D;
  }
})();
