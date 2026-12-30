/* Usina de Automação 3D — motor da fábrica (Three.js)
   Personagem que anda, peças pra pegar, balcão de venda, esteira,
   robôs trabalhando, caminhão, PLC e fábrica Scania — tudo em 3D.
   A economia (grana, loja, save) fica no app.js; aqui só o mundo 3D.
   Hooks chamados no app:
     tentarPegar()        -> novo total carregando, ou -1 se mochila cheia
     venderCarregadas()   -> {qtd,total} (qtd 0 = nada pra vender)
     vendaAutomatica(origem) -> valor ganho ('esteira'|'robo'|'caminhao')
*/
(function () {
  'use strict';

  var hooks = null;
  var renderer = null, scene = null, camera = null, clock = null;
  var niveis = {};
  var movimento = { x: 0, z: 0 };
  var tempo = 0;

  var LIMITE = { x: 15.6, z: 10.6 };
  var POS = {
    jogador: { x: 0, z: 4.5 },
    estacao1: { x: -10.5, z: -6 },
    estacao2: { x: 9.5, z: -6 },
    venda: { x: 0, z: 8.6 },
    esteiraA: { x: -10.5, z: -3.4 },
    esteiraB: { x: -3.2, z: 7.6 },
    soldador: { x: 5.2, z: -2.6 },
    plc: { x: -14.2, z: 1.5 },
    scania: { x: 0, z: -10.4 }
  };

  var jogador = null, pilhaCarregada = null;
  var pecas = [];
  var grupoEsteira = null, caixasEsteira = [], hologramaEsteira = null;
  var robos = [];
  var soldador = null;
  var caminhao = null, caminhaoZ = -9, caminhaoDir = 1;
  var grupoPlc = null, ledsPlc = [], hologramaPlc = null;
  var grupoScania = null, fumaca = [], hologramaScania = null;
  var grupoEstacao2 = null, hologramaEstacao2 = null;
  var anelVenda = null, moedaVenda = null;
  var particulas = null, particulasDados = [];
  var timerSpawn = 0, timerEsteira = 0, timerVenda = 0;
  var carregandoVisual = -1;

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
  function rotulo(texto, cor) {
    var c = document.createElement('canvas'); c.width = 512; c.height = 128;
    var ctx = c.getContext('2d');
    ctx.fillStyle = 'rgba(10,4,28,0.72)';
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(56, 18, 400, 92, 42); else ctx.rect(56, 18, 400, 92);
    ctx.fill();
    ctx.strokeStyle = cor || '#00e5ff'; ctx.lineWidth = 5; ctx.stroke();
    ctx.font = '900 52px -apple-system, system-ui, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(texto, 256, 66);
    var sprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false
    }));
    sprite.scale.set(4.6, 1.15, 1);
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

  function construirChao() {
    var chao = new THREE.Mesh(new THREE.PlaneGeometry(36, 26), mat(0x1b1233));
    chao.rotation.x = -Math.PI / 2;
    scene.add(chao);
    var grade = new THREE.GridHelper(34, 34, 0x7c3aed, 0x2a1b52);
    grade.position.y = 0.02;
    grade.material.transparent = true;
    grade.material.opacity = 0.55;
    scene.add(grade);
    scene.add(caixa(3.4, 0.04, 24, 0x120a26, 14.6, 0.02, 0));
    for (var i = -5; i <= 5; i++) scene.add(caixa(0.22, 0.05, 1.2, 0xffd54a, 14.6, 0.05, i * 2.2, 0xffb300, 0.35));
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
      var lampada = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 12), mat(0xb3f6ff, 0x00e5ff, 1.6));
      lampada.position.y = 4.5;
      poste.add(lampada);
      poste.position.set(p[0], 0, p[1]);
      scene.add(poste);
    });
  }

  function construirEstacao(pos, nome, cor) {
    var g = new THREE.Group();
    g.add(caixa(4.4, 2.6, 2.6, 0x2c1a55, 0, 1.3, -0.8));
    g.add(caixa(4.6, 0.35, 2.8, cor, 0, 2.75, -0.8, cor, 0.45));
    g.add(cilindro(0.34, 0.42, 2.2, 0x4a3577, -1.5, 3.8, -1.2));
    g.add(caixa(1.5, 1.1, 0.15, 0x0d2b3d, 0.9, 1.7, 0.55, 0x00e5ff, 0.9));
    g.add(caixa(3.6, 0.5, 1.6, 0x3b2a66, 0, 0.25, 1.1));
    for (var i = 0; i < 4; i++) {
      var led = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8),
        mat(i % 2 ? 0x69f0ae : 0xffd54a, i % 2 ? 0x00c853 : 0xffb300, 1.4));
      led.position.set(-1.6 + i * 0.55, 2.25, 0.55);
      g.add(led);
    }
    var anel = anelChao(2.5, cor, 0.7);
    anel.position.set(0, 0.03, 2.2);
    g.add(anel);
    var rot = rotulo(nome, '#' + cor.toString(16).padStart(6, '0'));
    rot.position.set(0, 5.1, -0.6);
    g.add(rot);
    g.position.set(pos.x, 0, pos.z);
    scene.add(g);
    return g;
  }

  function construirVenda() {
    var g = new THREE.Group();
    g.add(caixa(4.6, 1.25, 1.5, 0x14532d, 0, 0.62, 1.1));
    g.add(caixa(4.8, 0.18, 1.7, 0x69f0ae, 0, 1.32, 1.1, 0x00c853, 0.65));
    g.add(caixa(0.95, 0.85, 0.8, 0x263238, -1.4, 1.85, 1.1));
    g.add(caixa(0.8, 0.5, 0.1, 0x0d2b1a, -1.4, 2.15, 0.68, 0x69f0ae, 1.1));
    g.add(caixa(1.3, 0.9, 0.9, 0xffc93c, 1.35, 1.85, 1.1, 0xff9500, 0.35));
    moedaVenda = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.14, 28),
      mat(0xffd54a, 0xffb300, 0.9));
    moedaVenda.rotation.x = Math.PI / 2;
    moedaVenda.position.set(0, 3.1, 0.6);
    g.add(moedaVenda);
    anelVenda = anelChao(2.35, 0x69f0ae, 0.9);
    anelVenda.position.set(0, 0.03, -0.7);
    g.add(anelVenda);
    var rot = rotulo('💰 VENDA', '#69f0ae');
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
    var cabeca = new THREE.Mesh(new THREE.SphereGeometry(0.36, 20, 16), mat(0xf2c79b));
    cabeca.position.y = 2.28;
    g.add(cabeca);
    [-0.13, 0.13].forEach(function (x) {
      var olho = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), mat(0x14141f));
      olho.position.set(x, 2.32, 0.33);
      g.add(olho);
    });
    var capacete = new THREE.Mesh(
      new THREE.SphereGeometry(0.44, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2),
      mat(0xffd54a, 0xffb300, 0.25));
    capacete.position.y = 2.38;
    g.add(capacete);
    g.add(cilindro(0.52, 0.52, 0.08, 0xffc93c, 0, 2.38, 0));
    pilhaCarregada = new THREE.Group();
    pilhaCarregada.position.y = 2.95;
    g.add(pilhaCarregada);
    g.position.set(POS.jogador.x, 0, POS.jogador.z);
    g.userData = { pernaE: pernaE, pernaD: pernaD, bracoE: bracoE, bracoD: bracoD, fase: 0, angulo: Math.PI };
    scene.add(g);
    return g;
  }

  function atualizarPilha(qtd) {
    if (qtd === carregandoVisual || !pilhaCarregada) return;
    carregandoVisual = qtd;
    while (pilhaCarregada.children.length) pilhaCarregada.remove(pilhaCarregada.children[0]);
    var mostrar = Math.min(qtd, 12);
    for (var i = 0; i < mostrar; i++) {
      var p = engrenagem(0.52);
      p.position.set((i % 2 ? 0.09 : -0.09), i * 0.3, 0);
      p.rotation.x = -0.35;
      pilhaCarregada.add(p);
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
    for (var i = 0; i < 9; i++) {
      var z = -comp / 2 + (i + 0.5) * comp / 9;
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
    var rot = rotulo('ESTEIRA', '#00e5ff');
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

  function construirRoboColetor(indice) {
    var g = new THREE.Group();
    g.add(cilindro(0.55, 0.68, 0.35, 0x37474f, 0, 0.2, 0));
    [-0.45, 0.45].forEach(function (x) {
      [-0.4, 0.4].forEach(function (z) {
        var roda = cilindro(0.2, 0.2, 0.14, 0x14141f, x, 0.2, z);
        roda.rotation.z = Math.PI / 2;
        g.add(roda);
      });
    });
    g.add(caixa(0.85, 1.0, 0.7, 0x7c3aed, 0, 0.95, 0, 0xa855f7, 0.3));
    g.add(caixa(0.7, 0.6, 0.62, 0x2c1a55, 0, 1.78, 0));
    var olho = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), mat(0x8be9ff, 0x00e5ff, 1.8));
    olho.position.set(0, 1.82, 0.34);
    g.add(olho);
    g.add(cilindro(0.04, 0.04, 0.55, 0x90a4ae, 0.25, 2.3, 0));
    var luzAntena = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), mat(0xff5252, 0xff1744, 1.6));
    luzAntena.position.set(0.25, 2.62, 0);
    g.add(luzAntena);
    var braco = new THREE.Group();
    braco.position.set(0.55, 1.35, 0);
    braco.add(caixa(0.2, 0.85, 0.2, 0xb39ddb, 0, -0.4, 0));
    braco.add(caixa(0.42, 0.16, 0.42, 0xffd54a, 0, -0.88, 0, 0xffb300, 0.4));
    g.add(braco);
    var peca = engrenagem(0.7);
    peca.position.set(0, 2.55, 0);
    peca.visible = false;
    g.add(peca);
    g.position.set(POS.estacao1.x + 3.4 + indice * 1.6, 0, POS.estacao1.z + 3.2);
    scene.add(g);
    return {
      grupo: g, braco: braco, peca: peca, luz: luzAntena,
      estado: 'indoPegar', t: 0,
      para: { x: POS.estacao1.x + 1.5 + indice, z: POS.estacao1.z + 2.6 }
    };
  }

  function construirSoldador() {
    var g = new THREE.Group();
    g.add(cilindro(0.8, 1.0, 0.5, 0x37474f, 0, 0.25, 0));
    g.add(caixa(0.9, 1.5, 0.9, 0xef6c00, 0, 1.2, 0, 0xff6d00, 0.3));
    var ombro = new THREE.Group();
    ombro.position.set(0, 1.95, 0);
    ombro.add(caixa(1.5, 0.32, 0.32, 0xffa726, 0.7, 0, 0));
    var cotovelo = new THREE.Group();
    cotovelo.position.set(1.4, 0, 0);
    cotovelo.add(caixa(0.26, 1.25, 0.26, 0xffcc80, 0, -0.55, 0));
    var ponta = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), mat(0xffffff, 0xffea00, 2));
    ponta.position.set(0, -1.2, 0);
    cotovelo.add(ponta);
    ombro.add(cotovelo);
    g.add(ombro);
    g.add(caixa(2.2, 0.7, 1.2, 0x546e7a, 1.7, 0.35, 0));
    var rot = rotulo('SOLDADOR', '#ffb74d');
    rot.position.set(0.6, 3.6, 0);
    g.add(rot);
    g.position.set(POS.soldador.x, 0, POS.soldador.z);
    g.userData = { ombro: ombro, cotovelo: cotovelo, ponta: ponta };
    scene.add(g);
    return g;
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
    var rot = rotulo('🚚 ENTREGA', '#90caf9');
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
      var led = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), mat(0x69f0ae, 0x00c853, 1.5));
      led.position.set(-0.6 + (i % 4) * 0.4, 1.35 - Math.floor(i / 4) * 0.45, 0.5);
      g.add(led); ledsPlc.push(led);
    }
    g.add(caixa(1.35, 0.35, 0.12, 0xffd54a, 0, 0.45, 0.5, 0xffb300, 0.5));
    var rot = rotulo('PLC 🧠', '#8be9ff');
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
    g.add(caixa(15, 4.6, 2.6, 0x1c2b4a, 0, 2.3, 0));
    g.add(caixa(15.4, 0.5, 3.0, 0x0d47a1, 0, 4.85, 0, 0x1565c0, 0.6));
    for (var i = 0; i < 7; i++) {
      g.add(caixa(1.5, 1.5, 0.12, 0x0d2b3d, -6 + i * 2, 2.5, 1.34, 0x4fc3f7, 0.9));
    }
    g.add(cilindro(0.55, 0.7, 4.2, 0x455a64, -6.2, 6.4, -0.4));
    g.add(cilindro(0.55, 0.7, 3.4, 0x455a64, 6.2, 6.0, -0.4));
    var rot = rotulo('SCANIA 🏭', '#90caf9');
    rot.scale.set(7.5, 1.9, 1);
    rot.position.set(0, 6.1, 0.8);
    g.add(rot);
    g.position.set(POS.scania.x, 0, POS.scania.z);
    scene.add(g);
    hologramaScania = holograma(15, 4.6, 2.6, POS.scania.x, 2.3, POS.scania.z, 0x4fc3f7);
    scene.add(hologramaScania);
    fumaca = [];
    for (var j = 0; j < 14; j++) {
      var nuvem = new THREE.Mesh(new THREE.SphereGeometry(0.55, 10, 8),
        new THREE.MeshStandardMaterial({ color: 0xcfd8dc, transparent: true, opacity: 0.35, roughness: 1 }));
      nuvem.userData = { t: j / 14, x: j % 2 ? 6.2 : -6.2 };
      g.add(nuvem);
      fumaca.push(nuvem);
    }
    return g;
  }

  function construirParticulas() {
    var total = 320;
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

  function nascerPeca() {
    var estacoes = [{ x: POS.estacao1.x, z: POS.estacao1.z + 2.2 }];
    if ((niveis.estacao2 || 0) > 0) estacoes.push({ x: POS.estacao2.x, z: POS.estacao2.z + 2.2 });
    var e = estacoes[Math.floor(Math.random() * estacoes.length)];
    var a = Math.random() * Math.PI * 2;
    var r = 0.7 + Math.random() * 1.7;
    var x = Math.max(-LIMITE.x, Math.min(LIMITE.x, e.x + Math.cos(a) * r));
    var z = Math.max(-LIMITE.z, Math.min(LIMITE.z, e.z + Math.sin(a) * r));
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

  function distancia(x1, z1, x2, z2) {
    var dx = x2 - x1, dz = z2 - z1;
    return Math.sqrt(dx * dx + dz * dz);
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

  function atualizar(dt) {
    tempo += dt;
    var u = jogador.userData;

    var mx = movimento.x, mz = movimento.z;
    var mag = Math.sqrt(mx * mx + mz * mz);
    var andando = mag > 0.12;
    if (andando) {
      var vel = 6.2 * (1 + 0.18 * (niveis.botas || 0));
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

    timerSpawn -= dt;
    var maxPecas = 13 + ((niveis.estacao2 || 0) > 0 ? 8 : 0);
    if (timerSpawn <= 0) {
      timerSpawn = 2.3 / (1 + 0.16 * (niveis.soldador || 0) + 0.1 * (niveis.plc || 0));
      if (pecas.length < maxPecas) nascerPeca();
    }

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
          atualizarPilha(novoTotal);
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
        atualizarPilha(0);
        explodir(POS.venda.x, 2, POS.venda.z, 34, 3.2);
      } else {
        timerVenda = 0.35;
      }
    }

    if ((niveis.esteira || 0) > 0) {
      var comp = grupoEsteira.userData.comp;
      var velocidadeCaixa = 0.045 + 0.012 * niveis.esteira;
      caixasEsteira.forEach(function (cx, idx) {
        cx.visible = idx < Math.min(2 + niveis.esteira, 8);
        cx.userData.t = (cx.userData.t + dt * velocidadeCaixa) % 1;
        cx.position.set(0, 0.92 + Math.abs(Math.sin(tempo * 9 + idx)) * 0.03,
          -comp / 2 + cx.userData.t * comp);
      });
      timerEsteira -= dt;
      if (timerEsteira <= 0) {
        timerEsteira = Math.max(0.8, 4.2 - 0.38 * niveis.esteira);
        hooks.vendaAutomatica('esteira');
        explodir(POS.esteiraB.x, 1.6, POS.esteiraB.z, 10, 1.8);
      }
    }

    robos.forEach(function (robo, idx) {
      var ativo = idx < Math.min(niveis.roboColetor || 0, 3);
      robo.grupo.visible = ativo;
      if (!ativo) return;
      var velRobo = 3.6 * (1 + 0.13 * Math.max(0, (niveis.roboColetor || 0) - 3));
      robo.braco.rotation.x = Math.sin(tempo * 5 + idx * 2) * 0.55;
      robo.luz.material.emissiveIntensity = 1 + Math.sin(tempo * 7 + idx) * 0.9;
      robo.peca.rotation.z += dt * 3;
      if (robo.estado === 'indoPegar') {
        if (moverPara(robo.grupo, robo.para, velRobo, dt)) {
          robo.estado = 'pegando'; robo.t = 0.55;
        }
      } else if (robo.estado === 'pegando') {
        robo.t -= dt;
        robo.braco.rotation.x = -1.1 + Math.sin(tempo * 10) * 0.25;
        if (robo.t <= 0) {
          robo.peca.visible = true;
          explodir(robo.grupo.position.x, 1.2, robo.grupo.position.z, 8, 1.6);
          robo.estado = 'indoVender';
        }
      } else if (robo.estado === 'indoVender') {
        var destino = { x: POS.venda.x - 3.4 + idx * 1.7, z: POS.venda.z - 0.7 };
        if (moverPara(robo.grupo, destino, velRobo, dt)) {
          robo.peca.visible = false;
          hooks.vendaAutomatica('robo');
          explodir(POS.venda.x, 2, POS.venda.z, 16, 2.4);
          robo.estado = 'indoPegar';
        }
      }
    });

    if (soldador) {
      soldador.visible = (niveis.soldador || 0) > 0;
      if (soldador.visible) {
        var su = soldador.userData;
        su.ombro.rotation.y = Math.sin(tempo * 1.7) * 0.65;
        su.cotovelo.rotation.z = Math.sin(tempo * 3.1) * 0.4 - 0.15;
        if (Math.random() < dt * 9) {
          var pontaPos = new THREE.Vector3();
          su.ponta.getWorldPosition(pontaPos);
          explodir(pontaPos.x, pontaPos.y, pontaPos.z, 7, 2.8);
        }
      }
    }

    if (caminhao) {
      caminhao.visible = (niveis.caminhao || 0) > 0;
      if (caminhao.visible) {
        var velCaminhao = 4.6 + 0.35 * niveis.caminhao;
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
      nuvem.position.set(nuvem.userData.x + t * 1.6, 8.4 + t * 3.4, -0.4);
      var s = 0.7 + t * 1.7;
      nuvem.scale.set(s, s, s);
      nuvem.material.opacity = 0.34 * (1 - t);
    });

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
      scene.fog = new THREE.Fog(0x0b0714, 34, 62);
      camera = new THREE.PerspectiveCamera(52,
        container.clientWidth / Math.max(1, container.clientHeight), 0.1, 120);
      camera.position.set(0, 17.5, 20);

      scene.add(new THREE.AmbientLight(0xbfb3ff, 0.85));
      var sol = new THREE.DirectionalLight(0xffffff, 1.15);
      sol.position.set(10, 22, 8);
      scene.add(sol);
      var luzRoxa = new THREE.PointLight(0xa855f7, 0.9, 42);
      luzRoxa.position.set(-12, 9, 4);
      scene.add(luzRoxa);
      var luzCiano = new THREE.PointLight(0x00e5ff, 0.8, 42);
      luzCiano.position.set(12, 9, -4);
      scene.add(luzCiano);

      construirChao();
      construirEstacao(POS.estacao1, '⚙️ ESTAÇÃO 1', 0x00e5ff);
      grupoEstacao2 = construirEstacao(POS.estacao2, '⚙️ ESTAÇÃO 2', 0xff80ab);
      hologramaEstacao2 = holograma(4.4, 2.6, 2.6, POS.estacao2.x, 1.3, POS.estacao2.z - 0.8, 0xff80ab);
      scene.add(hologramaEstacao2);
      construirVenda();
      construirEsteira();
      robos = [construirRoboColetor(0), construirRoboColetor(1), construirRoboColetor(2)];
      soldador = construirSoldador();
      caminhao = construirCaminhao();
      grupoPlc = construirPlc();
      grupoScania = construirScania();
      construirParticulas();
      jogador = construirJogador();
      for (var i = 0; i < 7; i++) nascerPeca();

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

    sincronizar: function (niveisApp, carregando) {
      niveis = niveisApp || {};
      if (!scene) return;
      grupoEsteira.visible = (niveis.esteira || 0) > 0;
      hologramaEsteira.visible = !grupoEsteira.visible;
      grupoEstacao2.visible = (niveis.estacao2 || 0) > 0;
      hologramaEstacao2.visible = !grupoEstacao2.visible;
      grupoPlc.visible = (niveis.plc || 0) > 0;
      hologramaPlc.visible = !grupoPlc.visible;
      grupoScania.visible = (niveis.scania || 0) > 0;
      hologramaScania.visible = !grupoScania.visible;
      if (typeof carregando === 'number') atualizarPilha(carregando);
    }
  };
})();
