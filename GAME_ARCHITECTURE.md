# Fernanda Care — Game Architecture

> Fase 0 · 2026-12-30 · Arquitetura atual auditada + arquitetura alvo do rebuild.
> Plano: [DEVELOPMENT_PLAN.md](DEVELOPMENT_PLAN.md) ·
> Assets: [ASSET_PIPELINE.md](ASSET_PIPELINE.md)

## 1. Arquitetura atual (como é hoje, sem maquiagem)

```
index.html (292) ── shell, CSS crítico inline, HUD/menus/painéis/modais, SVG inline
style.css  (1052) ─ identidade cartoon v11
app.js     (4566) ─ estado global E + economia + save + UI + áudio + input + tick 1s
cena3d.js  (8086) ─ IIFE: mundo 3D inteiro (Three.js global 0.149.0 via CDN unpkg)
sw.js        (30) ─ network-first, cache usina-automacao-v11
manifest          ─ PWA standalone; image.png ausente na pasta
```

### Comunicação app ↔ cena (contrato vigente)

- App → cena: `Cena3D.iniciar(container, hooks)`, `definirMovimento(x, z)`,
  `ajustarZoom(-1|1)` (sinal compensado na cena), `sincronizar(estadoVisual)`,
  `construir(id, estadoVisual)`, e opcionais `eventoVisual(tipo, ativo)`,
  `puzzleResolvido(bool)`, `capturarFoto()`.
- Cena → app (hooks): `tentarPegarChapa`, `entregarChapas`, `tentarPegar`,
  `venderCarregadas`, `vendaAutomatica(origem, qtd)`, `maquinaQuebrou`,
  `maquinaConsertada(id, porManutentor, indice)`, `quebraGrande`,
  `osAtribuida(numero, indice)`, `ravenaBonus(dormindo)`,
  `eventoResolvido(tipo)`.
- Cena → app (callbacks globais): `window.JogoCallbacks` (alias `window.Jogo`)
  com `noEscritorio(dentro, distancia, angulo)` e `carinhoRavena(dormindo)`.
- `estadoVisual` é um objeto grande montado em `app.js` (niveis, construcoes,
  proxima, carregando, chapas, prestigio, contrato/reputação/certificação,
  jogador com equipamentos/RPG, estação, escritório, boss, manutentores com
  equipamentos, ordens de serviço abertas). A cena é defensiva: campo ausente
  vira default, construção desconhecida ganha prédio genérico com placa.
- Partes puras já separáveis: colisão (`Cena3D._colisao`) e atribuição de OS
  (`Cena3D._manutencao`) rodam em Node sem THREE — são a semente dos testes.

### Pontos fortes a preservar

- Jogo completo e balanceado; save com migração em cascata que nunca apaga
  chave antiga; fallback claro se CDN/WebGL falhar; CSS crítico inline e SW
  network-first (lição do bug v6); zero dependência de build; áudio sem
  arquivos; ícones SVG próprios sem emoji; cena defensiva a estado parcial.

### Dívidas estruturais

- Dois monolitos (4.566 + 8.086 linhas) com estado global mutável (`E`),
  ~450 funções no mesmo escopo, UI gerada por `innerHTML` em 84 pontos,
  dados (construções, missões, eventos…) misturados com lógica e renderização.
- Contrato app↔cena implícito (documentado no README/cabeçalhos, sem
  validação); globais `window.Cena3D`/`window.JogoCallbacks`.
- Sem testes automatizados, sem medição de performance, sem `dispose()` de
  geometrias/materiais, instancing pontual.
- Versões de texto defasadas (Config diz "save v10"; README mistura v9/v11).

## 2. Decisão arquitetural do rebuild

Restrições que mandam: **GitHub Pages estático, sem build server, conector
só sobe texto, Blender inexistente no ambiente, Node v24 disponível
localmente**. A arquitetura alvo é a melhor que cabe nessas restrições — não
a ideal abstrata.

1. **ES modules nativos, sem build.** Nosso código vira módulos
   `<script type="module">` com `import`/`export` relativos. O navegador é o
   "bundler". Nada de TypeScript compilado, nada de passo de geração no
   deploy: o arquivo que sobe é o arquivo que roda (e que dá para depurar no
   aparelho).
2. **Three.js pinado via CDN.** Hoje: global 0.149.0 (unpkg). Alvo: importmap
   pinando versão exata de `three` (+ `three/addons/` para GLTFLoader quando
   o pipeline GLB for ativado), com `import()` dinâmico dentro de try/catch
   para manter a tela de fallback se o CDN falhar. **Upgrade de versão do
   Three é mudança isolada** (cor, luz e encoding mudam entre versões — a
   0.149 já usa `outputColorSpace`/ACES; testar antes/depois com screenshot).
   Vendorizar o Three no repo é possível (é texto) mas custa ~600 KB+ por
   arquivo e atualização manual; só se o CDN virar problema real.
3. **Geometria procedural como asset oficial interino.** Personagens,
   máquinas e cenário nascem de código (helpers de formas arredondadas +
   paleta + materiais compartilhados). É o único caminho que o canal de
   publicação atual suporta — e, bem feito, sustenta o visual cartoon.
4. **Pipeline GLB-ready, sem dependência.** A cena pede assets por uma
   interface (`assets.obter(nome)`), cuja implementação hoje é procedural e
   amanhã pode ser GLTFLoader com cache, asset a asset, usando o catálogo de
   [ASSET_PIPELINE.md](ASSET_PIPELINE.md) (nome, escala, pivô, orçamento).
   Nenhuma fase espera GLB para entregar.
5. **Save `localStorage` com migração.** Mantém a cascata atual (chave nova
   escreve, antigas só leem e nunca são apagadas) e adiciona
   `schemaVersion` dentro do payload para migrações futuras sem trocar de
   chave à toa. IndexedDB fica como evolução futura apenas se surgirem
   múltiplos slots, exportação/importação ou saves grandes — hoje seria
   complexidade sem benefício.
6. **Áudio WebAudio próprio.** Síntese (osciladores + ruído filtrado +
   envelopes), sem arquivos de áudio — compatível com o canal texto e já
   provado na v8/v11 (throttle por tipo, máx. de vozes, nada antes da
   primeira interação, ambiente opcional desligado por padrão).

## 3. Arquitetura alvo (módulos)

```
index.html            shell mínimo + CSS crítico inline (regra anti-cache-skew)
style.css             identidade (variáveis da ART_DIRECTION) — pode fatiar depois
src/
  main.js             bootstrap: carrega save, monta UI, inicia cena, fallback
  core/
    estado.js         estado E + criação de estado novo + seletores puros
    save.js           chaves, cascata de migração, sanitizadores, autosave
    eventos.js        barramento interno (substitui callbacks globais)
    loop.js           tick de 1s, offline, relógios de sistemas
    formato.js        números, tempo, moeda (R$)
  data/               tabelas puras, sem lógica de UI/cena
    construcoes.js  melhorias.js  equipamentos.js  especialidades.js
    missoes.js  conquistas.js  historia.js  eventos.js  contratos.js
    produtos.js  campanhas.js  colecionaveis.js  talentos.js
  systems/            regras do jogo, testáveis em Node quando puras
    economia.js       valor do produto, produção, custos, OEE, offline
    producao.js       fluxo componentes→bancada→venda, automações
    manutencao.js     quebras, OS, atribuição por especialidade, graus/XP
    progressao.js     missões, diárias, conquistas, baús, nível da empresa
    rpg.js            nível/atributos/talentos/raridades do Sidney e equipe
    contratos.js      propostas, reputação, certificação, mapa da cidade
    pd-marketing-banco.js
    eventos-jogo.js   pedido urgente, eventos aleatórios, chefes, estações
    prestigio.js
  ui/
    hud.js  menus.js  paineis.js  icones.js (SVG)  toast.js  modal.js
    dialogo.js  puzzle.js  recompensa.js  acessibilidade.js
  scene/
    renderer.js       WebGLRenderer, luz, fog, resize, qualidade
    camera.js         enquadramento retrato/paisagem, zoom/pinça/roda
    colisao.js        AABB × círculo (puro, testado)
    mundo.js          terreno 64×44, zonas, rua, ambiente, dia/noite
    fabrica.js        construções e máquinas por id, obra animada
    personagens.js    fábrica procedural Sidney/Fernanda/equipe/operadores
    ravena.js  veiculos.js  efeitos.js (partículas, flutuantes, feedback)
    materiais.js      paleta + materiais compartilhados (ART_DIRECTION)
    formas.js         helpers de geometria arredondada reutilizáveis
    sincronizar.js    traduz estadoVisual → cena (única porta de entrada)
  assets/
    catalogo.js       registro nome→definição (espelho do ASSET_PIPELINE)
    procedural.js     implementação atual da interface de assets
    glb.js            loader futuro (atrás da mesma interface)
  audio/
    audio.js          SFX sintetizados + ambiente, throttle e vozes
  input/
    joystick.js  teclado.js  zoom.js
tests/                Node --test: colisão, OS, economia, migração, formato
sw.js  manifest.webmanifest
```

Regras de dependência (para não recriar o monolito com pastas):

- `data/` não importa nada; `systems/` importa `data/` e `core/`, nunca
  `ui/` nem `scene/`; `ui/` e `scene/` leem estado e emitem intenções via
  `core/eventos.js`, nunca mutam `E` diretamente.
- A cena continua **sem conhecer economia**: recebe `estadoVisual` (ou
  fatias dele) e devolve hooks de interação física (pegar, entregar, vender,
  quebrou, consertou). Quem decide preço/OS/recompensa é `systems/`.
- Um módulo = uma responsabilidade nomeável; se passar de ~600 linhas,
  provavelmente são dois módulos.
- Globais só na borda: bootstrap expõe o mínimo para depuração
  (`window.__fernandaCare`), nada de `window.JogoCallbacks` novo.

## 4. Estado, save e migração

- **Chave atual**: `usina-automacao-v11`. Leitura em cascata somente-leitura:
  v11 → v10 → v9 → v8 → v6 (v6/v7) → v5. Save antigo **nunca é apagado nem
  sobrescrito**; ao migrar, grava na chave atual e preserva a origem.
- **Payload alvo**: o mesmo objeto `E` de hoje + `schemaVersion` interno.
  Troca de chave só quando o formato mudar de um jeito que a versão antiga do
  jogo não possa ler — e mesmo assim a cascata ganha um degrau, não perde.
- **Sanitização por sistema**: cada sistema valida o seu pedaço na carga
  (como `sanitizarV8`/`migrarManutencaoV5` já fazem), com default seguro para
  campo ausente/corrompido. Save inválido ⇒ estado novo, sem tela preta.
- **Autosave**: a cada 5 s + `visibilitychange` hidden + `beforeunload`
  (manter). Escrita é o JSON inteiro — pequeno o bastante para
  `localStorage`; se um dia pesar, IndexedDB entra atrás da mesma interface
  de `core/save.js`.
- **Offline**: produção líquida teórica × tempo fora, teto 8 h (12 h com
  prestígio ≥ 3), já descontando energia/salários; nunca negativo.
- **Reset** volta ao terreno vazio preservando som/ambiente/acessibilidade.
- **Testes obrigatórios da Fase 2**: fixtures de save de cada versão
  (v5/v6/v8/v9/v10/v11) migrando sem perda de grana/construções/melhorias.

## 5. Render e performance (orçamento, não promessa)

Base atual (manter): antialias ligado, `pixelRatio ≤ 1,5`, ACES + sRGB,
sombras PCFSoft 2048 numa área de 60×60 em volta da ação, fog distante,
luzes: sol + hemisphere + ambiente + poucos pontos locais.

Alvo da Fase 14 (medir antes de otimizar):

- Medir no aparelho real com planta completa: FPS médio/pior, draw calls,
  triângulos, tempo de frame da CPU (tick + sincronizar).
- Instancing para repetidos (árvores, flores, caixas, produtos na esteira),
  materiais/geometrias compartilhados via `scene/materiais.js` e
  `scene/formas.js`, merge de estáticos onde não houver animação.
- Qualidade adaptativa simples: se o FPS cair de forma sustentada, reduzir
  pixelRatio (1,5 → 1,25 → 1,0) e depois sombra (2048 → 1024); nunca mexer
  em gameplay. Sem LOD complexo até a medição pedir.
- `dispose()` ao trocar/remover grupos (obra, evento, boss) — hoje é zero.
- UI: painel aberto não deve reconstruir `innerHTML` inteiro a cada tick;
  atualizar só o que mudou (o pulso por chave do HUD já aponta o caminho).

## 6. Input e câmera

- Joystick HTML com pointer events (retrato: rodapé; paisagem: lateral),
  WASD/setas no PC, zoom por botões +/−, pinça no canvas e roda do mouse —
  manter exatamente o comportamento atual, incluindo reset do joystick ao
  girar a tela e reajuste de FOV/distância em retrato.
- Colisão AABB × círculo com deslize por eixo, funções puras testadas;
  colisores dinâmicos acompanham construções/veículos.
- Nada de elemento decorativo cobrindo texto ou alvo de toque (regra do
  Sidney, vale para HUD, setas e hologramas).

## 7. Deploy e versionamento

- GitHub Pages estático, repo `yaekishi/usina-automacao`. Publicar = subir
  texto; binário (ícone, GLB futuro) só por canal manual.
- **Checklist anti-cache-skew a cada publicação** (lição da v6):
  1. bump conjunto: `?v=N` em CSS/JS no `index.html`, `CACHE` no `sw.js`,
     rótulo de versão visível no Config;
  2. CSS crítico inline coerente com o `style.css` novo;
  3. SW network-first com `cache: 'no-store'` e reload único em
     `controllerchange` (não remover);
  4. verificar a URL publicada antes de anunciar; confirmação final é o
     aparelho do Sidney mostrando o marcador de versão novo.
- Chave de save só muda com mudança incompatível de formato (ver §4);
  bump visual **não** troca chave.

## 8. Testes

- **Node `--test`** (Node v24 local) para o núcleo puro: colisão, atribuição
  de OS por especialidade/prioridade, economia (curva por estágio, offline,
  custos), migração de save com fixtures, formatação.
- **Simulação de economia** reproduzível (a curva do README vira script):
  cada obra em ~2–12 min de jogo ativo até a planta completa, sem parede
  morta; qualquer mudança de número roda a simulação antes/depois.
- **Teste no aparelho** (Fase 16): roteiro curto e repetível — abrir com
  save antigo, jogar o loop manual, construir, girar a tela, abrir cada
  menu, ficar offline e voltar, conferir marcador de versão.
- Sem CI/build server: testes rodam localmente antes de publicar; resultado
  anotado em [DEVELOPMENT_STATUS.md](DEVELOPMENT_STATUS.md). Status VERIFIED
  só com teste executado e registrado — nunca por leitura de código.
