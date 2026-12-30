/* Usina de Automação 3D v4 — cadeia produtiva completa (Three.js)
   Doca (chapas de aço) → Prensa → Robô de solda → Robô de pintura →
   Robô de montagem + Scanner de qualidade → Peça pronta → Venda.
   No início você alimenta a prensa na mão; evoluções automatizam cada etapa.
   Robôs industriais: braço articulado com base giratória, ombro, cotovelo,
   pulso e ferramenta (tocha de solda, pistola de pintura, garra, parafusadeira).
   A economia fica no app.js; aqui só o mundo 3D.
   Hooks chamados no app:
     tentarPegarChapa()       -> total de chapas carregando, ou -1 se mochila cheia
     entregarChapas(max)      -> quantas chapas entraram na prensa
     tentarPegar()            -> total de peças carregando, ou -1 se mochila cheia
     venderCarregadas()       -> {qtd,total}
     vendaAutomatica(origem)  -> valor ganho ('esteira'|'paletizador'|'agv'|'caminhao')
*/
(function () {
  'use strict';

  var hooks = null;
  var renderer = null, scene = null, camera = null, clock = null;
  var niveis = {};
  var movimento = { x: 0, z: 0 };
  var tempo = 0;

  var LIMITE = { x: 15.6, z: 10.6 };
  /* Linha de produção no fundo da fábrica, da esquerda pra direita */
  var POS = {
    jogador: { x: -6, z: 3.5 },
    doca: { x: -13, z: -7.6 },
    prensa: { x: -8.8, z: -7.6 },
    solda: { x: -4.4, z: -7.6 },
    pintura: { x: 0, z: -7.6 },
    montagem: { x: 4.4, z: -7.6 },
    saida: { x: 8.8, z: -7.6 },
    paletizador: { x: 11.4, z: -2.6 },
    palete: { x: 11.4, z: 0.4 },
    venda: { x: 0, z: 8.6 },
    esteiraA: { x: 8.8, z: -4.6 },
    esteiraB: { x: 3.4, z: 7.4 },
    plc: { x: -14.2, z: 1.5 },
    scania: { x: 0, z: -11 }
  };
  var LINHA_Z = -6.1; /* onde a carroceria anda entre os postos */

  var jogador = null, pilhaCarregada = null, pilhaChapas = null;
  var pecas = [];          /* peças prontas na saída, pra pegar */
  var chapasChao = [];     /* chapas na doca, pra pegar */
  var tokens = [];         /* carrocerias dentro da linha */
  var prensa = null, alimentador = null, hologramaAlimentador = null;
  var roboSolda = null, roboPintura = null, roboMontagem = null, roboPaletizador = null;
  var bancadas = {};       /* postos manuais (antes do robô) */
  var hologramasRobo = {};
  var scanner = null, hologramaScanner = null;
  var grupoEsteira = null, caixasEsteira = [], hologramaEsteira = null;
  var agv = null, hologramaAgv = null;
  var caminhao = null, caminhaoZ = -9, caminhaoDir = 1;
  var grupoPlc = null, ledsPlc = [], hologramaPlc = null;
  var grupoScania = null, fumaca = [], hologramaScania = null;
  var linhaCompletaGrupo = null, segundaLinhaGrupo = null;
  var caixasPalete = [];
  var anelVenda = null, moedaVenda = null, anelPrensa = null;
  var particulas = null, particulasDados = [];
  var timerChapa = 0, timerEsteira = 0, timerVenda = 0, timerAlimentador = 0;
  var timerPaletizador = 0, timerEntrega = 0;
  var carregandoVisual = -1, chapasVisual = -1;
  var CORES_PINTURA = [0xff5252, 0x40c4ff, 0xffd54a, 0x69f0ae, 0xff80ab, 0xb388ff, 0xff9100];

  function nivel(id) { return niveis[id] || 0; }
  function mat(cor, emissivo, intensidade) {
    return new THREE.MeshStandardMaterial({
      color: cor, roughness: 0.55, metalness: 0.25,
      emissive: emissivo || 0x000000, emissiveIntensity: intensidade || 0
    });
  }
  function caixa(w, h, d, cor, x, y, z, emissivo, intensidade) {
    var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(cor, emissivo, intensidade));
    m.position.set(x || 0, y || 0, z || 0);
    return m;
  }
  function cilindro(rTopo, rBase, h, cor, x, y, z, emissivo, intensidade) {
    var m = new THREE.Mesh(new THREE.CylinderGeometry(rTopo, rBase, h, 20), mat(cor, emissivo, intensidade));
    m.position.set(x || 0, y || 0, z || 0);
    return m;
  }
  function esfera(r, cor, x, y, z, emissivo, intensidade) {
    var m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), mat(cor, emissivo, intensidade));
    m.position.set(x || 0, y || 0, z || 0);
    return m;
  }
  function rotulo(texto, cor, escala) {
    var c = document.createElement('canvas'); c.width = 640; c.height = 128;
    var ctx = c.getContext('2d');
    ctx.fillStyle = 'rgba(10,4,28,0.72)';
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(46, 18, 548, 92, 42); else ctx.rect(46, 18, 548, 92);
    ctx.fill();
    ctx.strokeStyle = cor || '#00e5ff'; ctx.lineWidth = 5; ctx.stroke();
    ctx.font = '900 50px -apple-system, system-ui, sans-serif';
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
    var dourado = mat(0xffc93c, 0xff9500, 0.55);
    g.add(new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.15, 12, 24), dourado));
    for (var i = 0; i < 6; i++) {
      var dente = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, 0.18), dourado);
      var a = (i / 6) * Math.PI * 2;
      dente.position.set(Math.cos(a) * 0.5, Math.sin(a) * 0.5, 0);
      dente.rotation.z = a;
      g.add(dente);
    }
    var centro = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.22, 16), mat(0xffe082, 0xffb300, 0.7));
    centro.rotation.x = Math.PI / 2;
    g.add(centro);
    g.scale.setScalar(escala || 1);
    return g;
  }
  function chapaMesh(escala) {
    var g = new THREE.Group();
    g.add(caixa(1.15, 0.09, 0.85, 0xb0bec5, 0, 0, 0, 0x607d8b, 0.35));
    g.add(caixa(1.15, 0.05, 0.14, 0x78909c, 0, 0.06, -0.3));
    g.add(caixa(1.15, 0.05, 0.14, 0x78909c, 0, 0.06, 0.3));
    g.scale.setScalar(escala || 1);
    return g;
  }
  function anelChao(raio, cor, opacidade) {
    var m = new THREE.Mesh(
      new THREE.RingGeometry(raio - 0.14, raio, 40),
      new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: opacidade || 0.85, side: THREE.DoubleSide })
    );
    m.rotation.x = -Math.PI / 2;
    m.position.y = 0.03;
    return m;
  }
  function holograma(w, h, d, x, y, z, cor) {
    var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d),
      new THREE.MeshBasicMaterial({ color: cor || 0x00e5ff, transparent: true, opacity: 0.13, wireframe: true }));
    m.position.set(x, y, z);
    return m;
  }
  function distancia(x1, z1, x2, z2) {
    var dx = x2 - x1, dz = z2 - z1;
    return Math.sqrt(dx * dx + dz * dz);
  }

  /* ---------- robô industrial articulado ---------- */
  function roboIndustrial(cor, ferramenta) {
    var g = new THREE.Group();
    /* base fixa + pedestal */
    g.add(cilindro(0.62, 0.78, 0.32, 0x37474f, 0, 0.16, 0));
    g.add(caixa(0.85, 0.55, 0.85, cor, 0, 0.58, 0));
    /* base giratória (eixo 1) */
    var giratoria = new THREE.Group();
    giratoria.position.y = 0.86;
    giratoria.add(cilindro(0.42, 0.48, 0.42, cor, 0, 0.1, 0));
    giratoria.add(caixa(0.55, 0.75, 0.62, cor, -0.1, 0.55, 0));
    g.add(giratoria);
    /* ombro (eixo 2) + braço superior */
    var ombro = new THREE.Group();
    ombro.position.set(0.12, 0.82, 0);
    ombro.add(esfera(0.3, 0x263238, 0, 0, 0));
    ombro.add(caixa(1.35, 0.34, 0.4, cor, 0.66, 0, 0));
    ombro.add(caixa(1.0, 0.12, 0.46, 0x263238, 0.6, 0.22, 0));
    giratoria.add(ombro);
    /* cotovelo (eixo 3) + antebraço */
    var cotovelo = new THREE.Group();
    cotovelo.position.set(1.32, 0, 0);
    cotovelo.add(esfera(0.26, 0x263238, 0, 0, 0));
    cotovelo.add(caixa(1.15, 0.26, 0.3, cor, 0.56, 0, 0));
    ombro.add(cotovelo);
    /* pulso (eixos 4-6 estilizados) + ferramenta */
    var pulso = new THREE.Group();
    pulso.position.set(1.14, 0, 0);
    pulso.add(esfera(0.2, 0x455a64, 0, 0, 0));
    cotovelo.add(pulso);
    var ponta = null, spray = null, garraE = null, garraD = null;
    if (ferramenta === 'solda') {
      pulso.add(cilindro(0.09, 0.13, 0.5, 0x37474f, 0.18, -0.18, 0));
      ponta = esfera(0.13, 0xffffff, 0.3, -0.48, 0, 0xffea00, 2.2);
      pulso.add(ponta);
    } else if (ferramenta === 'pintura') {
      pulso.add(caixa(0.42, 0.2, 0.2, 0x263238, 0.22, -0.12, 0));
      pulso.add(cilindro(0.07, 0.1, 0.3, 0xb0bec5, 0.48, -0.12, 0));
      spray = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.5, 18, 1, true),
        new THREE.MeshBasicMaterial({ color: 0xff80ab, transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false }));
      spray.position.set(1.15, -0.35, 0);
      spray.rotation.z = Math.PI / 2.25;
      pulso.add(spray);
      ponta = esfera(0.09, 0xff80ab, 0.62, -0.12, 0, 0xff4081, 1.4);
      pulso.add(ponta);
    } else if (ferramenta === 'garra') {
      pulso.add(caixa(0.34, 0.22, 0.5, 0x37474f, 0.18, -0.2, 0));
      garraE = caixa(0.5, 0.09, 0.1, 0xffd54a, 0.42, -0.42, -0.24, 0xffb300, 0.4);
      garraD = caixa(0.5, 0.09, 0.1, 0xffd54a, 0.42, -0.42, 0.24, 0xffb300, 0.4);
      pulso.add(garraE); pulso.add(garraD);
      ponta = esfera(0.08, 0x69f0ae, 0.18, -0.05, 0, 0x00c853, 1.4);
      pulso.add(ponta);
    } else { /* montagem: parafusadeira */
      pulso.add(cilindro(0.13, 0.13, 0.45, 0x1565c0, 0.15, -0.25, 0));
      pulso.add(cilindro(0.035, 0.035, 0.4, 0xcfd8dc, 0.15, -0.65, 0));
      ponta = esfera(0.09, 0x8be9ff, 0.15, -0.88, 0, 0x00e5ff, 1.6);
      pulso.add(ponta);
    }
    /* luz de status na base */
    var luz = esfera(0.1, 0x69f0ae, 0.3, 1.05, 0.32, 0x00c853, 1.6);
    g.add(luz);
    g.userData = {
      giratoria: giratoria, ombro: ombro, cotovelo: cotovelo, pulso: pulso,
      ponta: ponta, spray: spray, garraE: garraE, garraD: garraD, luz: luz,
      ferramenta: ferramenta, fase: Math.random() * 6.28
    };
    return g;
  }
  function animarRobo(robo, velocidade, alcance) {
    if (!robo || !robo.visible) return;
    var u = robo.userData;
    var t = tempo * velocidade + u.fase;
    u.giratoria.rotation.y = Math.sin(t * 0.9) * (alcance || 0.55);
    u.ombro.rotation.z = -0.28 + Math.sin(t * 1.35) * 0.34;
    u.cotovelo.rotation.z = 0.78 + Math.cos(t * 1.7) * 0.42;
    u.pulso.rotation.z = -0.5 + Math.sin(t * 2.3) * 0.3;
    u.pulso.rotation.x = Math.sin(t * 1.1) * 0.35;
    u.luz.material.emissiveIntensity = 1.1 + Math.sin(tempo * 6 + u.fase) * 0.8;
    if (u.spray) {
      u.spray.material.opacity = 0.16 + (Math.sin(t * 2.6) > 0 ? 0.24 : 0.02);
      u.spray.material.color.setHex(CORES_PINTURA[Math.floor(tempo / 3 + u.fase) % CORES_PINTURA.length]);
    }
    if (u.garraE) {
      var abre = 0.16 + (Math.sin(t * 1.8) > 0 ? 0.14 : 0);
      u.garraE.position.z = -abre;
      u.garraD.position.z = abre;
    }
    if (u.ferramenta === 'solda' && u.ponta) {
      u.ponta.material.emissiveIntensity = Math.random() > 0.45 ? 2.6 : 0.5;
    }
  }
  function pontaMundo(robo) {
    var v = new THREE.Vector3();
    if (robo && robo.userData.ponta) robo.userData.ponta.getWorldPosition(v);
    return v;
  }

  /* ---------- cenário ---------- */
  function construirChao() {
    var chao = new THREE.Mesh(new THREE.PlaneGeometry(36, 26), mat(0x1b1233));
    chao.rotation.x = -Math.PI / 2;
    scene.add(chao);
    var grade = new THREE.GridHelper(34, 34, 0x7c3aed, 0x2a1b52);
    grade.position.y = 0.02;
    grade.material.transparent = true;
    grade.material.opacity = 0.5;
    scene.add(grade);
    /* faixa da linha de produção */
    scene.add(caixa(27, 0.05, 2.5, 0x241547, -2, 0.03, LINHA_Z));
    scene.add(caixa(27, 0.06, 0.14, 0xffd54a, -2, 0.04, LINHA_Z - 1.35, 0xffb300, 0.4));
    scene.add(caixa(27, 0.06, 0.14, 0xffd54a, -2, 0.04, LINHA_Z + 1.35, 0xffb300, 0.4));
    for (var i = 0; i < 18; i++) {
      var rolete = cilindro(0.13, 0.13, 1.7, 0x455a64, -14.5 + i * 1.45, 0.32, LINHA_Z);
      rolete.rotation.x = Math.PI / 2;
      scene.add(rolete);
    }
    /* estrada do caminhão */
    scene.add(caixa(3.4, 0.04, 24, 0x120a26, 14.6, 0.02, 0));
    for (var j = -5; j <= 5; j++) scene.add(caixa(0.22, 0.05, 1.2, 0xffd54a, 14.6, 0.05, j * 2.2, 0xffb300, 0.35));
    var cercaMat = mat(0x3b1d6e, 0xa855f7, 0.5);
    [[0, -12.2, 35, 0.18], [0, 12.2, 35, 0.18]].forEach(function (p) {
      var m = new THREE.Mesh(new THREE.BoxGeometry(p[2], 0.5, p[3]), cercaMat);
      m.position.set(p[0], 0.25, p[1]); scene.add(m);
    });
    [[-17.2, 0], [17.2, 0]].forEach(function (p) {
      var m = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.5, 24.6), cercaMat);
      m.position.set(p[0], 0.25, p[1]); scene.add(m);
    });
    [[-15, -10], [15, -10], [-15, 10], [12, 10]].forEach(function (p) {
      var poste = new THREE.Group();
      poste.add(cilindro(0.09, 0.12, 4.4, 0x4a3577, 0, 2.2, 0));
      var lampada = esfera(0.3, 0xb3f6ff, 0, 4.5, 0, 0x00e5ff, 1.6);
      poste.add(lampada);
      poste.position.set(p[0], 0, p[1]);
      scene.add(poste);
    });
  }

  function rotuloPosto(texto, cor, pos, y) {
    var rot = rotulo(texto, cor, 3.9);
    rot.position.set(pos.x, y || 4.7, pos.z);
    scene.add(rot);
    return rot;
  }

  function construirDoca() {
    var g = new THREE.Group();
    /* caminhão do fornecedor parado na doca */
    g.add(caixa(1.9, 1.9, 2.0, 0x2e7d32, 0, 1.45, -1.9));
    g.add(caixa(2.1, 2.3, 3.4, 0xeceff1, 0, 1.65, 0.9));
    g.add(caixa(2.14, 0.55, 3.44, 0x66bb6a, 0, 2.15, 0.9, 0x43a047, 0.5));
    [[-1, -2.4], [1, -2.4], [-1, 1.8], [1, 1.8]].forEach(function (p) {
      var roda = cilindro(0.44, 0.44, 0.28, 0x14141f, p[0], 0.44, p[1]);
      roda.rotation.z = Math.PI / 2;
      g.add(roda);
    });
    g.position.set(POS.doca.x - 1.2, 0, POS.doca.z - 1.6);
    g.rotation.y = 0.5;
    scene.add(g);
    /* pilhas de chapas de aço */
    for (var p = 0; p < 3; p++) {
      var pilha = new THREE.Group();
      for (var i = 0; i < 6; i++) {
        var ch = chapaMesh(1.25);
        ch.position.y = 0.12 + i * 0.13;
        ch.rotation.y = (i % 2 ? 0.05 : -0.04);
        pilha.add(ch);
      }
      pilha.position.set(POS.doca.x + 1.4 + (p % 2) * 1.7, 0, POS.doca.z + 0.6 + Math.floor(p / 2) * 1.5);
      scene.add(pilha);
    }
    var anel = anelChao(2.1, 0x90caf9, 0.75);
    anel.position.set(POS.doca.x + 0.8, 0.03, POS.doca.z + 3.4);
    scene.add(anel);
    rotuloPosto('📦 DOCA · AÇO', '#90caf9', POS.doca, 4.9);
  }

  function construirPrensa() {
    var g = new THREE.Group();
    g.add(caixa(2.6, 0.5, 2.2, 0x37474f, 0, 0.25, 0));
    g.add(caixa(0.55, 3.4, 1.8, 0x455a64, -1.05, 2.1, 0));
    g.add(caixa(0.55, 3.4, 1.8, 0x455a64, 1.05, 2.1, 0));
    g.add(caixa(2.7, 0.85, 2.0, 0xef6c00, 0, 3.95, 0, 0xff6d00, 0.35));
    g.add(cilindro(0.34, 0.34, 1.1, 0xb0bec5, 0, 3.15, 0));
    var martelo = caixa(1.7, 0.55, 1.5, 0xffa726, 0, 2.45, 0, 0xff9100, 0.4);
    g.add(martelo);
    g.add(caixa(1.8, 0.35, 1.6, 0x263238, 0, 0.68, 0));
    [-0.8, 0.8].forEach(function (x) {
      g.add(esfera(0.12, 0xff5252, x, 4.5, 0.6, 0xff1744, 1.4));
    });
    g.position.set(POS.prensa.x, 0, POS.prensa.z);
    scene.add(g);
    anelPrensa = anelChao(2.0, 0xffa726, 0.85);
    anelPrensa.position.set(POS.prensa.x, 0.03, POS.prensa.z + 3.1);
    scene.add(anelPrensa);
    rotuloPosto('🏭 PRENSA', '#ffb74d', POS.prensa, 5.6);
    return { grupo: g, martelo: martelo };
  }

  function construirAlimentador() {
    var g = new THREE.Group();
    var a = { x: POS.doca.x + 1.6, z: LINHA_Z };
    var b = { x: POS.prensa.x - 1.4, z: LINHA_Z };
    var comp = b.x - a.x;
    g.add(caixa(comp, 0.22, 1.3, 0x263238, comp / 2, 0.62, 0));
    for (var i = 0; i < 5; i++) {
      var rolete = cilindro(0.14, 0.14, 1.2, 0x00b8d9, 0.4 + i * comp / 5, 0.5, 0, 0x00e5ff, 0.35);
      rolete.rotation.x = Math.PI / 2;
      g.add(rolete);
    }
    var chapaAndando = chapaMesh(1.05);
    chapaAndando.position.set(0.6, 0.82, 0);
    g.add(chapaAndando);
    g.add(caixa(0.5, 1.7, 1.4, 0x00838f, 0.1, 0.85, 0, 0x00acc1, 0.4));
    g.position.set(a.x, 0, a.z);
    scene.add(g);
    hologramaAlimentador = holograma(comp, 0.7, 1.3, (a.x + b.x) / 2, 0.7, LINHA_Z);
    scene.add(hologramaAlimentador);
    return { grupo: g, chapa: chapaAndando, comp: comp };
  }

  function bancadaManual(pos, cor, nome) {
    var g = new THREE.Group();
    g.add(caixa(2.4, 0.9, 1.2, 0x4e342e, 0, 0.45, 0));
    g.add(caixa(2.5, 0.14, 1.3, cor, 0, 0.97, 0, cor, 0.35));
    g.add(caixa(0.7, 0.5, 0.6, 0x78909c, -0.6, 1.3, 0));
    g.add(cilindro(0.05, 0.05, 0.9, 0xffd54a, 0.55, 1.35, 0.2, 0xffb300, 0.5));
    var rot = rotulo(nome, '#bcaaa4', 2.9);
    rot.position.set(0, 2.5, 0);
    g.add(rot);
    g.position.set(pos.x, 0, pos.z - 0.7);
    scene.add(g);
    return g;
  }

  function postoRobo(pos, cor, ferramenta, rotuloTexto, corRotulo, nomeManual) {
    bancadas[ferramenta] = bancadaManual(pos, cor, nomeManual);
    var robo = roboIndustrial(cor, ferramenta);
    robo.position.set(pos.x, 0, pos.z - 0.4);
    robo.rotation.y = -Math.PI / 2; /* braço apontando pra linha (+z) */
    scene.add(robo);
    hologramasRobo[ferramenta] = holograma(1.7, 2.6, 1.7, pos.x, 1.3, pos.z - 0.4, cor);
    scene.add(hologramasRobo[ferramenta]);
    rotuloPosto(rotuloTexto, corRotulo, pos, 5.0);
    return robo;
  }

  function construirPintura() {
    /* cabine de pintura com paredes transparentes */
    var g = new THREE.Group();
    var vidro = new THREE.MeshStandardMaterial({
      color: 0xff80ab, transparent: true, opacity: 0.16, roughness: 0.2, metalness: 0.1
    });
    [[-1.9, 0, 0.1, 3.4], [1.9, 0, 0.1, 3.4]].forEach(function (p) {
      var parede = new THREE.Mesh(new THREE.BoxGeometry(p[2], 3.6, p[3]), vidro);
      parede.position.set(p[0], 1.8, p[1]);
      g.add(parede);
    });
    var fundo = new THREE.Mesh(new THREE.BoxGeometry(3.9, 3.6, 0.1), vidro);
    fundo.position.set(0, 1.8, -1.7);
    g.add(fundo);
    g.add(caixa(4.0, 0.25, 3.6, 0x880e4f, 0, 3.75, 0, 0xd81b60, 0.5));
    g.add(caixa(4.0, 0.18, 3.6, 0x4a1030, 0, 0.09, 0));
    g.position.set(POS.pintura.x, 0, POS.pintura.z + 0.6);
    scene.add(g);
    return g;
  }

  function construirScanner() {
    var g = new THREE.Group();
    g.add(caixa(0.4, 3.4, 0.4, 0x00838f, 0, 1.7, -1.35));
    g.add(caixa(0.4, 3.4, 0.4, 0x00838f, 0, 1.7, 1.35));
    g.add(caixa(0.5, 0.45, 3.1, 0x00acc1, 0, 3.5, 0, 0x00e5ff, 0.7));
    var laser = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 2.7),
      new THREE.MeshBasicMaterial({ color: 0xff1744, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false }));
    laser.rotation.y = Math.PI / 2;
    laser.rotation.x = 0;
    laser.position.set(0, 1.7, 0);
    laser.scale.set(1, 1, 1);
    /* plano vertical atravessando a linha */
    laser.geometry = new THREE.PlaneGeometry(2.7, 3.2);
    laser.rotation.set(0, Math.PI / 2, 0);
    g.add(laser);
    var barra = caixa(0.16, 0.16, 2.7, 0xff5252, 0, 3.2, 0, 0xff1744, 1.6);
    g.add(barra);
    g.position.set(POS.montagem.x + 1.9, 0, LINHA_Z);
    scene.add(g);
    hologramaScanner = holograma(0.6, 3.4, 3.0, POS.montagem.x + 1.9, 1.7, LINHA_Z, 0x00e5ff);
    scene.add(hologramaScanner);
    return { grupo: g, laser: laser, barra: barra };
  }

  function construirSaida() {
    var g = new THREE.Group();
    g.add(caixa(3.6, 0.55, 2.4, 0x2c1a55, 0, 0.28, 0));
    g.add(caixa(3.7, 0.16, 2.5, 0xffd54a, 0, 0.62, 0, 0xffb300, 0.55));
    var anel = anelChao(2.3, 0xffd54a, 0.8);
    anel.position.set(0, 0.03, 2.6);
    g.add(anel);
    g.position.set(POS.saida.x, 0, POS.saida.z + 0.6);
    scene.add(g);
    rotuloPosto('⚙️ PEÇA PRONTA', '#ffd54a', POS.saida, 3.4);
  }

  function construirPaletizacao() {
    /* palete de madeira + caixas empilhadas pelo robô */
    var g = new THREE.Group();
    for (var i = 0; i < 5; i++) g.add(caixa(1.9, 0.12, 0.3, 0x8d5a2b, 0, 0.12, -0.8 + i * 0.4));
    g.add(caixa(1.9, 0.1, 1.9, 0xb07a45, 0, 0.02, 0));
    g.position.set(POS.palete.x, 0, POS.palete.z);
    scene.add(g);
    caixasPalete = [];
    for (var j = 0; j < 6; j++) {
      var cx = new THREE.Group();
      cx.add(caixa(0.85, 0.7, 0.85, 0xb07a45, 0, 0.35, 0));
      var en = engrenagem(0.45);
      en.position.y = 0.85; en.rotation.x = -0.5;
      cx.add(en);
      cx.position.set(POS.palete.x + (j % 2 ? 0.46 : -0.46),
        0.18 + Math.floor(j / 2) * 0.74, POS.palete.z);
      cx.visible = false;
      scene.add(cx);
      caixasPalete.push(cx);
    }
    var robo = roboIndustrial(0xffb300, 'garra');
    robo.position.set(POS.paletizador.x, 0, POS.paletizador.z);
    robo.rotation.y = Math.PI; /* braço virado pro palete/saída */
    scene.add(robo);
    hologramasRobo.paletizador = holograma(1.7, 2.6, 1.7, POS.paletizador.x, 1.3, POS.paletizador.z, 0xffb300);
    scene.add(hologramasRobo.paletizador);
    rotuloPosto('🦾 PALETIZADOR', '#ffd54a', POS.paletizador, 4.6);
    return robo;
  }

  function construirVenda() {
    var g = new THREE.Group();
    g.add(caixa(4.6, 1.25, 1.5, 0x14532d, 0, 0.62, 1.1));
    g.add(caixa(4.8, 0.18, 1.7, 0x69f0ae, 0, 1.32, 1.1, 0x00c853, 0.65));
    g.add(caixa(0.95, 0.85, 0.8, 0x263238, -1.4, 1.85, 1.1));
    g.add(caixa(0.8, 0.5, 0.1, 0x0d2b1a, -1.4, 2.15, 0.68, 0x69f0ae, 1.1));
    g.add(caixa(1.3, 0.9, 0.9, 0xffc93c, 1.35, 1.85, 1.1, 0xff9500, 0.35));
    moedaVenda = cilindro(0.55, 0.55, 0.14, 0xffd54a, 0, 3.1, 0.6, 0xffb300, 0.9);
    moedaVenda.rotation.x = Math.PI / 2;
    g.add(moedaVenda);
    anelVenda = anelChao(2.35, 0x69f0ae, 0.9);
    anelVenda.position.set(0, 0.03, -0.7);
    g.add(anelVenda);
    var rot = rotulo('💰 VENDA', '#69f0ae', 4.2);
    rot.position.set(0, 4.35, 0.6);
    g.add(rot);
    g.position.set(POS.venda.x, 0, POS.venda.z);
    scene.add(g);
  }

  function construirJogador() {
    var g = new THREE.Group();
    function membro(x, y, cor, w, h, d) {
      var pivo = new THREE.Group();
      pivo.position.set(x, y, 0);
      pivo.add(caixa(w, h, d, cor, 0, -h / 2, 0));
      g.add(pivo);
      return pivo;
    }
    var pernaE = membro(-0.2, 0.95, 0x2b3a67, 0.3, 0.9, 0.34);
    var pernaD = membro(0.2, 0.95, 0x2b3a67, 0.3, 0.9, 0.34);
    pernaE.add(caixa(0.34, 0.18, 0.52, 0x1a1a2e, 0, -0.92, 0.08));
    pernaD.add(caixa(0.34, 0.18, 0.52, 0x1a1a2e, 0, -0.92, 0.08));
    g.add(caixa(0.78, 1.0, 0.46, 0xff7a1a, 0, 1.45, 0));
    g.add(caixa(0.8, 0.16, 0.48, 0xfff176, 0, 1.32, 0, 0xffeb3b, 0.5));
    g.add(caixa(0.62, 0.78, 0.3, 0x6d4c41, 0, 1.5, -0.4));
    var bracoE = membro(-0.52, 1.85, 0xff7a1a, 0.26, 0.85, 0.3);
    var bracoD = membro(0.52, 1.85, 0xff7a1a, 0.26, 0.85, 0.3);
    var cabeca = esfera(0.36, 0xf2c79b, 0, 2.28, 0);
    g.add(cabeca);
    [-0.13, 0.13].forEach(function (x) { g.add(esfera(0.05, 0x14141f, x, 2.32, 0.33)); });
    var capacete = new THREE.Mesh(
      new THREE.SphereGeometry(0.44, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2),
      mat(0xffd54a, 0xffb300, 0.25));
    capacete.position.y = 2.38;
    g.add(capacete);
    g.add(cilindro(0.52, 0.52, 0.08, 0xffc93c, 0, 2.38, 0));
    pilhaCarregada = new THREE.Group();
    pilhaCarregada.position.y = 2.95;
    g.add(pilhaCarregada);
    pilhaChapas = new THREE.Group();
    pilhaChapas.position.set(0, 2.02, 0.62);
    g.add(pilhaChapas);
    g.position.set(POS.jogador.x, 0, POS.jogador.z);
    g.userData = { pernaE: pernaE, pernaD: pernaD, bracoE: bracoE, bracoD: bracoD, fase: 0, angulo: Math.PI };
    scene.add(g);
    return g;
  }

  function atualizarPilhas(qtdPecas, qtdChapas) {
    if (pilhaCarregada && qtdPecas !== carregandoVisual) {
      carregandoVisual = qtdPecas;
      while (pilhaCarregada.children.length) pilhaCarregada.remove(pilhaCarregada.children[0]);
      var mostrar = Math.min(qtdPecas, 12);
      for (var i = 0; i < mostrar; i++) {
        var p = engrenagem(0.52);
        p.position.set((i % 2 ? 0.09 : -0.09), i * 0.3, 0);
        p.rotation.x = -0.35;
        pilhaCarregada.add(p);
      }
    }
    if (pilhaChapas && qtdChapas !== chapasVisual) {
      chapasVisual = qtdChapas;
      while (pilhaChapas.children.length) pilhaChapas.remove(pilhaChapas.children[0]);
      var mostrarCh = Math.min(qtdChapas, 8);
      for (var j = 0; j < mostrarCh; j++) {
        var ch = chapaMesh(0.72);
        ch.position.y = j * 0.11;
        ch.rotation.x = -0.18;
        pilhaChapas.add(ch);
      }
    }
  }

  function construirEsteira() {
    var a = POS.esteiraA, b = POS.esteiraB;
    var dx = b.x - a.x, dz = b.z - a.z;
    var comp = Math.sqrt(dx * dx + dz * dz);
    grupoEsteira = new THREE.Group();
    grupoEsteira.add(caixa(1.5, 0.28, comp, 0x263238, 0, 0.75, 0));
    grupoEsteira.add(caixa(0.14, 0.5, comp, 0x00b8d9, -0.82, 0.85, 0, 0x00e5ff, 0.6));
    grupoEsteira.add(caixa(0.14, 0.5, comp, 0x00b8d9, 0.82, 0.85, 0, 0x00e5ff, 0.6));
    for (var i = 0; i < 10; i++) {
      var z = -comp / 2 + (i + 0.5) * comp / 10;
      var rolete = cilindro(0.16, 0.16, 1.4, 0x546e7a, 0, 0.62, z);
      rolete.rotation.z = Math.PI / 2;
      grupoEsteira.add(rolete);
      grupoEsteira.add(caixa(0.16, 0.62, 0.16, 0x37474f, i % 2 ? 0.62 : -0.62, 0.31, z));
    }
    caixasEsteira = [];
    for (var j = 0; j < 8; j++) {
      var cx = new THREE.Group();
      cx.add(caixa(0.95, 0.8, 0.95, 0xb07a45, 0, 0.4, 0));
      cx.add(caixa(0.98, 0.14, 0.98, 0x8d5a2b, 0, 0.82, 0));
      var en = engrenagem(0.55);
      en.position.y = 1.05; en.rotation.x = -0.5;
      cx.add(en);
      cx.userData.t = j / 8;
      grupoEsteira.add(cx);
      caixasEsteira.push(cx);
    }
    var rot = rotulo('ESTEIRA', '#00e5ff', 3.4);
    rot.position.set(0, 2.6, 0);
    grupoEsteira.add(rot);
    grupoEsteira.position.set((a.x + b.x) / 2, 0, (a.z + b.z) / 2);
    grupoEsteira.rotation.y = Math.atan2(dx, dz);
    grupoEsteira.userData.comp = comp;
    scene.add(grupoEsteira);
    hologramaEsteira = holograma(1.6, 0.5, comp, (a.x + b.x) / 2, 0.75, (a.z + b.z) / 2);
    hologramaEsteira.rotation.y = Math.atan2(dx, dz);
    scene.add(hologramaEsteira);
  }

  function construirAgv() {
    var g = new THREE.Group();
    g.add(caixa(1.7, 0.42, 2.3, 0x00838f, 0, 0.42, 0, 0x00acc1, 0.4));
    g.add(caixa(1.5, 0.16, 2.1, 0x263238, 0, 0.72, 0));
    [[-0.8, -0.9], [0.8, -0.9], [-0.8, 0.9], [0.8, 0.9]].forEach(function (p) {
      var roda = cilindro(0.26, 0.26, 0.18, 0x14141f, p[0], 0.26, p[1]);
      roda.rotation.z = Math.PI / 2;
      g.add(roda);
    });
    var lidar = cilindro(0.16, 0.16, 0.22, 0xff5252, 0, 0.95, 1.0, 0xff1744, 1.2);
    g.add(lidar);
    var carga = new THREE.Group();
    for (var i = 0; i < 5; i++) carga.add(caixa(1.5, 0.1, 0.26, 0x8d5a2b, 0, 0.86, -0.72 + i * 0.36));
    for (var j = 0; j < 4; j++) {
      carga.add(caixa(0.68, 0.6, 0.68, 0xb07a45, j % 2 ? 0.38 : -0.38, 1.22, j < 2 ? -0.4 : 0.42));
    }
    g.add(carga);
    var rot = rotulo('AGV 🤖', '#4dd0e1', 2.8);
    rot.position.set(0, 2.9, 0);
    g.add(rot);
    g.position.set(POS.palete.x, 0, POS.palete.z + 2.2);
    scene.add(g);
    hologramaAgv = holograma(1.7, 0.8, 2.3, POS.palete.x, 0.5, POS.palete.z + 2.2, 0x00acc1);
    scene.add(hologramaAgv);
    return {
      grupo: g, carga: carga, lidar: lidar,
      rota: [
        { x: POS.palete.x, z: POS.palete.z + 2.2 },
        { x: 7.5, z: 4.6 },
        { x: 4.2, z: POS.venda.z - 0.6 },
        { x: 7.5, z: 4.6 }
      ],
      trecho: 0, espera: 0
    };
  }

  function construirCaminhao() {
    var g = new THREE.Group();
    g.add(caixa(2.0, 2.0, 2.2, 0x1565c0, 0, 1.55, 3.1, 0x1e88e5, 0.25));
    g.add(caixa(1.8, 0.85, 0.12, 0xb3e5fc, 0, 1.95, 4.22, 0x81d4fa, 0.8));
    g.add(caixa(2.2, 2.5, 5.6, 0xeceff1, 0, 1.8, -0.9));
    g.add(caixa(2.24, 0.7, 5.64, 0xa855f7, 0, 2.35, -0.9, 0xa855f7, 0.5));
    var rodas = [];
    [[-1.05, 3.4], [1.05, 3.4], [-1.05, -2.6], [1.05, -2.6], [-1.05, -1.4], [1.05, -1.4]].forEach(function (p) {
      var roda = cilindro(0.48, 0.48, 0.3, 0x14141f, p[0], 0.48, p[1]);
      roda.rotation.z = Math.PI / 2;
      g.add(roda); rodas.push(roda);
    });
    var rot = rotulo('🚚 ENTREGA', '#90caf9', 4);
    rot.position.set(0, 4.1, 0);
    g.add(rot);
    g.position.set(14.6, 0, caminhaoZ);
    g.userData = { rodas: rodas };
    scene.add(g);
    return g;
  }

  function construirPlc() {
    var g = new THREE.Group();
    g.add(caixa(1.7, 3.0, 0.9, 0x263238, 0, 1.5, 0));
    g.add(caixa(1.35, 1.0, 0.12, 0x0d2b3d, 0, 2.25, 0.5, 0x00e5ff, 1.0));
    ledsPlc = [];
    for (var i = 0; i < 8; i++) {
      var led = esfera(0.09, 0x69f0ae, -0.6 + (i % 4) * 0.4, 1.35 - Math.floor(i / 4) * 0.45, 0.5, 0x00c853, 1.5);
      g.add(led); ledsPlc.push(led);
    }
    g.add(caixa(1.35, 0.35, 0.12, 0xffd54a, 0, 0.45, 0.5, 0xffb300, 0.5));
    var rot = rotulo('PLC 🧠', '#8be9ff', 3.4);
    rot.position.set(0, 3.9, 0);
    g.add(rot);
    g.position.set(POS.plc.x, 0, POS.plc.z);
    g.rotation.y = Math.PI / 2.6;
    scene.add(g);
    hologramaPlc = holograma(1.7, 3.0, 0.9, POS.plc.x, 1.5, POS.plc.z);
    scene.add(hologramaPlc);
    return g;
  }

  function construirScania() {
    var g = new THREE.Group();
    g.add(caixa(24, 3.6, 1.6, 0x1c2b4a, 0, 1.8, 0));
    g.add(caixa(24.4, 0.4, 2.0, 0x0d47a1, 0, 3.8, 0, 0x1565c0, 0.6));
    for (var i = 0; i < 10; i++) {
      g.add(caixa(1.6, 1.3, 0.12, 0x0d2b3d, -10.5 + i * 2.3, 2.1, 0.84, 0x4fc3f7, 0.9));
    }
    g.add(cilindro(0.5, 0.65, 3.6, 0x455a64, -10, 5.2, -0.3));
    g.add(cilindro(0.5, 0.65, 3.0, 0x455a64, 10, 4.9, -0.3));
    var rot = rotulo('SCANIA 🏭', '#90caf9', 7.5);
    rot.position.set(0, 5.2, 0.6);
    g.add(rot);
    g.position.set(POS.scania.x, 0, POS.scania.z);
    scene.add(g);
    hologramaScania = holograma(24, 3.6, 1.6, POS.scania.x, 1.8, POS.scania.z, 0x4fc3f7);
    scene.add(hologramaScania);
    fumaca = [];
    for (var j = 0; j < 12; j++) {
      var nuvem = new THREE.Mesh(new THREE.SphereGeometry(0.5, 10, 8),
        new THREE.MeshStandardMaterial({ color: 0xcfd8dc, transparent: true, opacity: 0.32, roughness: 1 }));
      nuvem.userData = { t: j / 12, x: j % 2 ? 10 : -10 };
      g.add(nuvem);
      fumaca.push(nuvem);
    }
    return g;
  }

  function construirLinhaCompleta() {
    /* pórtico luminoso sobre toda a linha + segunda via de roletes */
    var g = new THREE.Group();
    g.add(caixa(25, 0.28, 0.28, 0xa855f7, -2, 5.4, LINHA_Z, 0xa855f7, 0.9));
    for (var i = 0; i < 7; i++) {
      var x = -13 + i * 3.7;
      g.add(caixa(0.22, 5.4, 0.22, 0x4a3577, x, 2.7, LINHA_Z - 1.5));
      g.add(esfera(0.16, 0x8be9ff, x, 5.05, LINHA_Z, 0x00e5ff, 1.6));
    }
    var rot = rotulo('✨ LINHA COMPLETA', '#e1bee7', 5.4);
    rot.position.set(-2, 6.6, LINHA_Z);
    g.add(rot);
    scene.add(g);
    return g;
  }

  function construirSegundaLinha() {
    var g = new THREE.Group();
    g.add(caixa(22, 0.3, 1.1, 0x311b5e, -2, 0.5, LINHA_Z + 2.1));
    for (var i = 0; i < 8; i++) {
      var en = engrenagem(0.5);
      en.position.set(-12 + i * 2.9, 1.0, LINHA_Z + 2.1);
      en.rotation.x = -0.5;
      en.userData.fase = i;
      g.add(en);
    }
    var rot = rotulo('2ª LINHA', '#ff80ab', 3.2);
    rot.position.set(6.5, 2.4, LINHA_Z + 2.1);
    g.add(rot);
    scene.add(g);
    return g;
  }

  function construirParticulas() {
    var total = 360;
    var posicoes = new Float32Array(total * 3);
    particulasDados = [];
    for (var i = 0; i < total; i++) {
      posicoes[i * 3 + 1] = -10;
      particulasDados.push({ vida: 0, vx: 0, vy: 0, vz: 0 });
    }
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(posicoes, 3));
    particulas = new THREE.Points(geo, new THREE.PointsMaterial({
      color: 0xffd54a, size: 0.22, transparent: true, opacity: 0.95
    }));
    scene.add(particulas);
  }
  function explodir(x, y, z, qtd, forca) {
    if (!particulas) return;
    var pos = particulas.geometry.attributes.position;
    var feitas = 0;
    for (var i = 0; i < particulasDados.length && feitas < qtd; i++) {
      var d = particulasDados[i];
      if (d.vida > 0) continue;
      d.vida = 0.55 + Math.random() * 0.5;
      var a = Math.random() * Math.PI * 2;
      var v = (0.6 + Math.random()) * (forca || 2.4);
      d.vx = Math.cos(a) * v; d.vz = Math.sin(a) * v;
      d.vy = 2.2 + Math.random() * 2.6;
      pos.setXYZ(i, x, y, z);
      feitas++;
    }
    pos.needsUpdate = true;
  }

  /* ---------- cadeia produtiva ---------- */
  function duracaoEtapa(etapa) {
    var base, bonus;
    if (etapa === 0) { base = 2.4; bonus = 0.38 * nivel('prensaMaior'); }
    else if (etapa === 1) { base = nivel('roboSolda') > 0 ? 2.6 : 4.2; bonus = 0.45 * nivel('roboSolda'); }
    else if (etapa === 2) { base = nivel('roboPintura') > 0 ? 2.6 : 4.2; bonus = 0.45 * nivel('roboPintura'); }
    else if (etapa === 3) { base = nivel('roboMontagem') > 0 ? 2.3 : 3.8; bonus = 0.42 * nivel('roboMontagem'); }
    else { base = nivel('scanner') > 0 ? 1.1 : 2.0; bonus = 0.5 * nivel('scanner'); }
    var mult = 1 + bonus + 0.3 * nivel('linhaCompleta') +
      0.55 * nivel('estacao2') + 0.12 * nivel('plc');
    return base / mult;
  }
  var ETAPAS_X = [POS.prensa.x, POS.solda.x, POS.pintura.x, POS.montagem.x, POS.montagem.x + 1.9];

  function carroceria() {
    var g = new THREE.Group();
    var chapa = chapaMesh(1.35);
    chapa.position.y = 0.62;
    g.add(chapa);
    var corpo = new THREE.Group();
    var materialCorpo = mat(0x90a4ae, 0x546e7a, 0.25);
    var corpoBaixo = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.5, 0.95), materialCorpo);
    corpoBaixo.position.y = 0.82;
    corpo.add(corpoBaixo);
    var cabine = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.48, 0.85), materialCorpo);
    cabine.position.set(-0.12, 1.28, 0);
    corpo.add(cabine);
    var vidro = caixa(0.8, 0.34, 0.87, 0x0d2b3d, -0.12, 1.3, 0, 0x4fc3f7, 0.7);
    corpo.add(vidro);
    var rodas = [];
    [[-0.62, -0.5], [0.62, -0.5], [-0.62, 0.5], [0.62, 0.5]].forEach(function (p) {
      var roda = cilindro(0.24, 0.24, 0.16, 0x14141f, p[0], 0.52, p[1]);
      roda.rotation.x = Math.PI / 2;
      roda.visible = false;
      corpo.add(roda);
      rodas.push(roda);
    });
    corpo.visible = false;
    g.add(corpo);
    g.userData = { chapa: chapa, corpo: corpo, materialCorpo: materialCorpo, rodas: rodas };
    return g;
  }

  function alimentarLinha(qtd) {
    var aceitas = 0;
    for (var i = 0; i < qtd; i++) {
      if (tokens.length >= 14) break;
      var g = carroceria();
      g.position.set(POS.doca.x + 2.6, 0, LINHA_Z);
      scene.add(g);
      tokens.push({
        grupo: g, etapa: -1, estado: 'andando', timer: 0,
        cor: CORES_PINTURA[Math.floor(Math.random() * CORES_PINTURA.length)]
      });
      aceitas++;
    }
    return aceitas;
  }

  function nascerPecaPronta() {
    var a = Math.random() * Math.PI * 2;
    var r = 0.6 + Math.random() * 1.6;
    var x = POS.saida.x + Math.cos(a) * r;
    var z = POS.saida.z + 3.1 + Math.sin(a) * r * 0.7;
    var g = new THREE.Group();
    var en = engrenagem(1);
    en.position.y = 0.75;
    en.rotation.x = -0.45;
    g.add(en);
    g.add(anelChao(0.85, 0xffd54a, 0.75));
    g.position.set(x, 0, z);
    scene.add(g);
    pecas.push({ grupo: g, engrenagem: en, x: x, z: z, fase: Math.random() * 6.28 });
  }
  function consumirPecaPronta() {
    if (!pecas.length) return false;
    var p = pecas.shift();
    scene.remove(p.grupo);
    return true;
  }
  function nascerChapa() {
    var x = POS.doca.x + 0.8 + (Math.random() - 0.5) * 2.6;
    var z = POS.doca.z + 3.4 + (Math.random() - 0.5) * 1.8;
    var g = new THREE.Group();
    var ch = chapaMesh(1.05);
    ch.position.y = 0.55;
    ch.rotation.x = -0.25;
    g.add(ch);
    g.add(anelChao(0.9, 0x90caf9, 0.8));
    g.position.set(x, 0, z);
    scene.add(g);
    chapasChao.push({ grupo: g, chapa: ch, x: x, z: z, fase: Math.random() * 6.28 });
  }

  function moverPara(obj, alvo, velocidade, dt) {
    var dx = alvo.x - obj.position.x, dz = alvo.z - obj.position.z;
    var d = Math.sqrt(dx * dx + dz * dz);
    if (d < 0.15) return true;
    var passo = Math.min(d, velocidade * dt);
    obj.position.x += dx / d * passo;
    obj.position.z += dz / d * passo;
    obj.rotation.y = Math.atan2(dx, dz);
    return d - passo < 0.15;
  }

  function atualizarTokens(dt) {
    var prensaOcupada = false;
    for (var i = tokens.length - 1; i >= 0; i--) {
      var tk = tokens[i];
      var alvoX = tk.etapa < 4 ? ETAPAS_X[tk.etapa + 1] : POS.saida.x;
      if (tk.estado === 'andando') {
        var dx = alvoX - tk.grupo.position.x;
        var passo = Math.min(Math.abs(dx), 2.6 * dt);
        tk.grupo.position.x += (dx >= 0 ? passo : -passo);
        tk.grupo.position.y = Math.abs(Math.sin(tempo * 9 + i)) * 0.03;
        if (Math.abs(dx) < 0.12) {
          if (tk.etapa >= 4) {
            /* fim da linha: vira peça pronta na saída */
            var maxPecas = 13 + (nivel('estacao2') > 0 ? 7 : 0);
            if (pecas.length < maxPecas) {
              explodir(POS.saida.x, 1.4, LINHA_Z, 18, 2.4);
              nascerPecaPronta();
              scene.remove(tk.grupo);
              tokens.splice(i, 1);
            }
          } else {
            tk.etapa++;
            tk.estado = 'processando';
            tk.timer = duracaoEtapa(tk.etapa);
          }
        }
      } else {
        tk.timer -= dt;
        var u = tk.grupo.userData;
        if (tk.etapa === 0) {
          prensaOcupada = true;
          if (tk.timer < duracaoEtapa(0) * 0.45 && u.chapa.visible) {
            u.chapa.visible = false;
            u.corpo.visible = true;
            explodir(POS.prensa.x, 1.2, LINHA_Z, 10, 2);
          }
        } else if (tk.etapa === 1 && nivel('roboSolda') > 0 && Math.random() < dt * 10) {
          var ps = pontaMundo(roboSolda);
          explodir(ps.x, ps.y, ps.z, 6, 2.6);
        } else if (tk.etapa === 2) {
          if (tk.timer < duracaoEtapa(2) * 0.5) {
            u.materialCorpo.color.setHex(tk.cor);
            u.materialCorpo.emissive.setHex(tk.cor);
            u.materialCorpo.emissiveIntensity = 0.32;
          }
        } else if (tk.etapa === 3) {
          u.rodas.forEach(function (r) { r.visible = true; });
        }
        if (tk.timer <= 0) tk.estado = 'andando';
      }
    }
    /* martelo da prensa */
    if (prensa) {
      var alvoY = prensaOcupada ? 1.55 + Math.abs(Math.sin(tempo * 7)) * 1.0 : 2.45;
      prensa.martelo.position.y += (alvoY - prensa.martelo.position.y) * Math.min(1, dt * 16);
    }
  }

  function atualizar(dt) {
    tempo += dt;
    var u = jogador.userData;

    /* jogador */
    var mx = movimento.x, mz = movimento.z;
    var mag = Math.sqrt(mx * mx + mz * mz);
    var andando = mag > 0.12;
    if (andando) {
      var vel = 6.2 * (1 + 0.18 * nivel('botas'));
      jogador.position.x += mx / mag * Math.min(mag, 1) * vel * dt;
      jogador.position.z += mz / mag * Math.min(mag, 1) * vel * dt;
      jogador.position.x = Math.max(-LIMITE.x, Math.min(LIMITE.x, jogador.position.x));
      jogador.position.z = Math.max(-LIMITE.z, Math.min(LIMITE.z, jogador.position.z));
      var alvoAngulo = Math.atan2(mx, mz);
      var diff = alvoAngulo - u.angulo;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      u.angulo += diff * Math.min(1, dt * 14);
      u.fase += dt * vel * 1.9;
    }
    jogador.rotation.y = u.angulo;
    var balanco = andando ? Math.sin(u.fase) * 0.75 : 0;
    u.pernaE.rotation.x = balanco;
    u.pernaD.rotation.x = -balanco;
    u.bracoE.rotation.x = -balanco * 0.8;
    u.bracoD.rotation.x = balanco * 0.8;
    jogador.position.y = andando ? Math.abs(Math.sin(u.fase)) * 0.12 : Math.sin(tempo * 2) * 0.03;
    pilhaCarregada.rotation.y = Math.sin(tempo * 2.4) * 0.14;

    var camAlvoX = jogador.position.x * 0.82;
    var camAlvoZ = jogador.position.z * 0.82;
    camera.position.x += (camAlvoX - camera.position.x) * Math.min(1, dt * 3.2);
    camera.position.z += (camAlvoZ + 15.5 - camera.position.z) * Math.min(1, dt * 3.2);
    camera.position.y = 17.5;
    camera.lookAt(jogador.position.x, 0.8, jogador.position.z - 1.2);

    /* chapas na doca: nascem e você pega andando por cima */
    timerChapa -= dt;
    if (timerChapa <= 0) {
      timerChapa = 1.6;
      if (chapasChao.length < 7) nascerChapa();
    }
    for (var ci = chapasChao.length - 1; ci >= 0; ci--) {
      var ch = chapasChao[ci];
      ch.chapa.rotation.y += dt * 1.6;
      ch.chapa.position.y = 0.55 + Math.sin(tempo * 3 + ch.fase) * 0.1;
      if (distancia(jogador.position.x, jogador.position.z, ch.x, ch.z) < 1.3) {
        var totalChapas = hooks.tentarPegarChapa();
        if (totalChapas >= 0) {
          explodir(ch.x, 0.9, ch.z, 10, 1.8);
          scene.remove(ch.grupo);
          chapasChao.splice(ci, 1);
          atualizarPilhas(carregandoVisual, totalChapas);
        }
      }
    }

    /* entregar chapas na prensa */
    timerEntrega -= dt;
    var naPrensa = distancia(jogador.position.x, jogador.position.z, POS.prensa.x, POS.prensa.z + 3.1) < 2.3;
    anelPrensa.material.opacity = naPrensa ? 0.6 + Math.sin(tempo * 8) * 0.35 : 0.8;
    if (naPrensa && timerEntrega <= 0) {
      timerEntrega = 0.6;
      var espaco = 14 - tokens.length;
      if (espaco > 0) {
        var entregues = hooks.entregarChapas(espaco);
        if (entregues > 0) {
          alimentarLinha(entregues);
          explodir(POS.prensa.x, 1.6, POS.prensa.z + 2, 20, 2.6);
        }
      }
    }

    /* alimentador automático de chapas */
    if (nivel('alimentador') > 0) {
      alimentador.chapa.position.x = 0.6 + ((tempo * (0.55 + 0.14 * nivel('alimentador'))) % 1) * (alimentador.comp - 1.2);
      timerAlimentador -= dt;
      if (timerAlimentador <= 0) {
        timerAlimentador = Math.max(1.1, 4.6 - 0.45 * nivel('alimentador')) /
          (1 + 0.3 * nivel('linhaCompleta'));
        alimentarLinha(1);
      }
    }

    atualizarTokens(dt);

    /* robôs industriais trabalhando (velocidade sobe com o nível) */
    animarRobo(roboSolda, 1.5 + 0.28 * nivel('roboSolda'), 0.6);
    animarRobo(roboPintura, 1.25 + 0.24 * nivel('roboPintura'), 0.75);
    animarRobo(roboMontagem, 1.7 + 0.3 * nivel('roboMontagem'), 0.5);
    animarRobo(roboPaletizador, 1.15 + 0.2 * nivel('paletizador'), 0.95);

    /* scanner de qualidade varrendo */
    if (scanner && scanner.grupo.visible) {
      scanner.barra.position.y = 1.7 + Math.sin(tempo * (2.4 + nivel('scanner'))) * 1.35;
      scanner.laser.material.opacity = 0.3 + Math.abs(Math.sin(tempo * 5)) * 0.4;
    }

    /* peças prontas: pegar e vender */
    for (var i = pecas.length - 1; i >= 0; i--) {
      var p = pecas[i];
      p.engrenagem.rotation.z += dt * 2.2;
      p.engrenagem.position.y = 0.75 + Math.sin(tempo * 3 + p.fase) * 0.14;
      if (distancia(jogador.position.x, jogador.position.z, p.x, p.z) < 1.25) {
        var novoTotal = hooks.tentarPegar();
        if (novoTotal >= 0) {
          explodir(p.x, 1, p.z, 14, 2);
          scene.remove(p.grupo);
          pecas.splice(i, 1);
          atualizarPilhas(novoTotal, chapasVisual);
        }
      }
    }
    timerVenda -= dt;
    var naVenda = distancia(jogador.position.x, jogador.position.z, POS.venda.x, POS.venda.z - 0.7) < 2.5;
    anelVenda.material.opacity = naVenda ? 0.65 + Math.sin(tempo * 8) * 0.35 : 0.75;
    moedaVenda.rotation.z += dt * 2.4;
    moedaVenda.position.y = 3.1 + Math.sin(tempo * 2.6) * 0.18;
    if (naVenda && timerVenda <= 0) {
      var venda = hooks.venderCarregadas();
      if (venda && venda.qtd > 0) {
        timerVenda = 0.7;
        atualizarPilhas(0, chapasVisual);
        explodir(POS.venda.x, 2, POS.venda.z, 34, 3.2);
      } else {
        timerVenda = 0.35;
      }
    }

    /* esteira: leva peça pronta pra venda */
    if (nivel('esteira') > 0) {
      var comp = grupoEsteira.userData.comp;
      var velocidadeCaixa = 0.045 + 0.012 * nivel('esteira');
      caixasEsteira.forEach(function (cx, idx) {
        cx.visible = idx < Math.min(2 + nivel('esteira'), 8);
        cx.userData.t = (cx.userData.t + dt * velocidadeCaixa) % 1;
        cx.position.set(0, 0.92 + Math.abs(Math.sin(tempo * 9 + idx)) * 0.03,
          -comp / 2 + cx.userData.t * comp);
      });
      timerEsteira -= dt;
      if (timerEsteira <= 0) {
        timerEsteira = Math.max(0.8, 4.2 - 0.38 * nivel('esteira'));
        if (consumirPecaPronta()) {
          hooks.vendaAutomatica('esteira');
          explodir(POS.esteiraB.x, 1.6, POS.esteiraB.z, 10, 1.8);
        }
      }
    }

    /* paletizador: empilha caixas no palete e despacha */
    if (nivel('paletizador') > 0) {
      timerPaletizador -= dt;
      if (timerPaletizador <= 0) {
        timerPaletizador = Math.max(1.2, 5.2 - 0.45 * nivel('paletizador'));
        if (consumirPecaPronta()) {
          var visiveis = caixasPalete.filter(function (c) { return c.visible; }).length;
          if (visiveis >= 6) {
            caixasPalete.forEach(function (c) { c.visible = false; });
            visiveis = 0;
            explodir(POS.palete.x, 2, POS.palete.z, 24, 2.8);
          }
          caixasPalete[visiveis].visible = true;
          hooks.vendaAutomatica('paletizador');
          var pg = pontaMundo(roboPaletizador);
          explodir(pg.x, pg.y, pg.z, 8, 1.8);
        }
      }
    }

    /* AGV: leva palete de peças até a venda e volta */
    if (agv && nivel('agv') > 0) {
      agv.lidar.rotation.y += dt * 9;
      if (agv.espera > 0) {
        agv.espera -= dt;
      } else {
        var destino = agv.rota[(agv.trecho + 1) % agv.rota.length];
        var velAgv = 3.4 + 0.4 * nivel('agv');
        if (moverPara(agv.grupo, destino, velAgv, dt)) {
          agv.trecho = (agv.trecho + 1) % agv.rota.length;
          agv.espera = 0.8;
          if (agv.trecho === 2) { /* chegou na venda */
            var levadas = 0;
            while (levadas < 5 && consumirPecaPronta()) levadas++;
            if (levadas > 0) {
              hooks.vendaAutomatica('agv', levadas);
              explodir(POS.venda.x, 2.2, POS.venda.z, 26, 3);
            }
            agv.carga.visible = false;
          } else if (agv.trecho === 0) {
            agv.carga.visible = true;
          }
        }
      }
    }

    /* caminhão de entregas na estrada */
    if (caminhao) {
      caminhao.visible = nivel('caminhao') > 0;
      if (caminhao.visible) {
        var velCaminhao = 4.6 + 0.35 * nivel('caminhao');
        caminhaoZ += caminhaoDir * velCaminhao * dt;
        if (caminhaoZ > 10.5) {
          caminhaoDir = -1;
          hooks.vendaAutomatica('caminhao');
          explodir(14.6, 2.4, 9.5, 26, 3);
        } else if (caminhaoZ < -10.5) {
          caminhaoDir = 1;
        }
        caminhao.position.z = caminhaoZ;
        caminhao.rotation.y = caminhaoDir > 0 ? 0 : Math.PI;
        caminhao.userData.rodas.forEach(function (r) { r.rotation.x += dt * velCaminhao * 1.6 * caminhaoDir; });
      }
    }

    ledsPlc.forEach(function (led, idx) {
      led.material.emissiveIntensity = 0.5 + (Math.sin(tempo * 6 + idx * 1.7) > 0 ? 1.6 : 0.1);
    });
    fumaca.forEach(function (nuvem) {
      nuvem.userData.t = (nuvem.userData.t + dt * 0.14) % 1;
      var t = nuvem.userData.t;
      nuvem.position.set(nuvem.userData.x + t * 1.6, 7 + t * 3.2, -0.3);
      var s = 0.7 + t * 1.7;
      nuvem.scale.set(s, s, s);
      nuvem.material.opacity = 0.32 * (1 - t);
    });
    if (segundaLinhaGrupo && segundaLinhaGrupo.visible) {
      segundaLinhaGrupo.children.forEach(function (filho) {
        if (filho.userData.fase !== undefined) {
          filho.rotation.z += dt * 2;
          filho.position.y = 1.0 + Math.sin(tempo * 3 + filho.userData.fase) * 0.08;
        }
      });
    }

    if (particulas) {
      var pos = particulas.geometry.attributes.position;
      for (var k = 0; k < particulasDados.length; k++) {
        var d = particulasDados[k];
        if (d.vida <= 0) continue;
        d.vida -= dt;
        d.vy -= 7.5 * dt;
        pos.setXYZ(k,
          pos.getX(k) + d.vx * dt,
          Math.max(0.08, pos.getY(k) + d.vy * dt),
          pos.getZ(k) + d.vz * dt);
        if (d.vida <= 0) pos.setY(k, -10);
      }
      pos.needsUpdate = true;
    }
  }

  window.Cena3D = {
    iniciar: function (container, hooksApp) {
      hooks = hooksApp;
      if (!window.THREE) return false;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: true });
      } catch (e) {
        return false;
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
      renderer.setSize(container.clientWidth, container.clientHeight);
      container.appendChild(renderer.domElement);

      scene = new THREE.Scene();
      scene.background = new THREE.Color(0x0b0714);
      scene.fog = new THREE.Fog(0x0b0714, 36, 66);
      camera = new THREE.PerspectiveCamera(52,
        container.clientWidth / Math.max(1, container.clientHeight), 0.1, 120);
      camera.position.set(0, 17.5, 20);

      scene.add(new THREE.AmbientLight(0xbfb3ff, 0.85));
      var sol = new THREE.DirectionalLight(0xffffff, 1.15);
      sol.position.set(10, 22, 8);
      scene.add(sol);
      var luzRoxa = new THREE.PointLight(0xa855f7, 0.9, 44);
      luzRoxa.position.set(-12, 9, 4);
      scene.add(luzRoxa);
      var luzCiano = new THREE.PointLight(0x00e5ff, 0.8, 44);
      luzCiano.position.set(12, 9, -4);
      scene.add(luzCiano);

      construirChao();
      construirDoca();
      prensa = construirPrensa();
      alimentador = construirAlimentador();
      roboSolda = postoRobo(POS.solda, 0xef6c00, 'solda', '🤖 SOLDA', '#ffb74d', 'solda manual');
      construirPintura();
      roboPintura = postoRobo(POS.pintura, 0xd81b60, 'pintura', '🎨 PINTURA', '#ff80ab', 'pintura manual');
      roboMontagem = postoRobo(POS.montagem, 0x1565c0, 'montagem', '🔧 MONTAGEM', '#90caf9', 'montagem manual');
      scanner = construirScanner();
      rotuloPosto('🔍 QUALIDADE', '#4dd0e1', { x: POS.montagem.x + 1.9, z: POS.montagem.z }, 4.9);
      construirSaida();
      roboPaletizador = construirPaletizacao();
      construirVenda();
      construirEsteira();
      agv = construirAgv();
      caminhao = construirCaminhao();
      grupoPlc = construirPlc();
      grupoScania = construirScania();
      linhaCompletaGrupo = construirLinhaCompleta();
      segundaLinhaGrupo = construirSegundaLinha();
      construirParticulas();
      jogador = construirJogador();
      for (var i = 0; i < 6; i++) nascerChapa();

      function redimensionar() {
        var w = container.clientWidth, h = Math.max(1, container.clientHeight);
        renderer.setSize(w, h);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      }
      window.addEventListener('resize', redimensionar);
      redimensionar();

      clock = new THREE.Clock();
      renderer.setAnimationLoop(function () {
        var dt = Math.min(clock.getDelta(), 0.05);
        if (!document.hidden && dt > 0) {
          atualizar(dt);
          renderer.render(scene, camera);
        }
      });
      return true;
    },

    definirMovimento: function (x, z) {
      movimento.x = x;
      movimento.z = z;
    },

    sincronizar: function (niveisApp, carregando, chapas) {
      niveis = niveisApp || {};
      if (!scene) return;
      alimentador.grupo.visible = nivel('alimentador') > 0;
      hologramaAlimentador.visible = !alimentador.grupo.visible;
      roboSolda.visible = nivel('roboSolda') > 0;
      roboPintura.visible = nivel('roboPintura') > 0;
      roboMontagem.visible = nivel('roboMontagem') > 0;
      roboPaletizador.visible = nivel('paletizador') > 0;
      bancadas.solda.visible = !roboSolda.visible;
      bancadas.pintura.visible = !roboPintura.visible;
      bancadas.montagem.visible = !roboMontagem.visible;
      hologramasRobo.solda.visible = !roboSolda.visible;
      hologramasRobo.pintura.visible = !roboPintura.visible;
      hologramasRobo.montagem.visible = !roboMontagem.visible;
      hologramasRobo.paletizador.visible = !roboPaletizador.visible;
      scanner.grupo.visible = nivel('scanner') > 0;
      hologramaScanner.visible = !scanner.grupo.visible;
      grupoEsteira.visible = nivel('esteira') > 0;
      hologramaEsteira.visible = !grupoEsteira.visible;
      agv.grupo.visible = nivel('agv') > 0;
      hologramaAgv.visible = !agv.grupo.visible;
      grupoPlc.visible = nivel('plc') > 0;
      hologramaPlc.visible = !grupoPlc.visible;
      grupoScania.visible = nivel('scania') > 0;
      hologramaScania.visible = !grupoScania.visible;
      linhaCompletaGrupo.visible = nivel('linhaCompleta') > 0;
      segundaLinhaGrupo.visible = nivel('estacao2') > 0;
      if (typeof carregando === 'number' || typeof chapas === 'number') {
        atualizarPilhas(
          typeof carregando === 'number' ? carregando : carregandoVisual,
          typeof chapas === 'number' ? chapas : chapasVisual);
      }
    }
  };
})();
