# Fernanda Care — Development Plan (rebuild)

> Fase 0 · Auditoria e plano · 2026-12-30
> Estado detalhado por fase: [IMPLEMENTATION_STATUS.md](IMPLEMENTATION_STATUS.md) ·
> Fotografia do momento: [DEVELOPMENT_STATUS.md](DEVELOPMENT_STATUS.md) ·
> Arquitetura: [GAME_ARCHITECTURE.md](GAME_ARCHITECTURE.md) ·
> Arte: [ART_DIRECTION.md](ART_DIRECTION.md) ·
> Assets: [ASSET_PIPELINE.md](ASSET_PIPELINE.md)

## 1. O que este rebuild é — e o que não é

O Fernanda Care **já é um jogo grande e jogável** (v11 cartoon). Este rebuild
não é "começar do zero": é **modularizar o monolito, elevar o acabamento
visual/sonoro e criar um pipeline de assets sustentável**, sem perder
gameplay, economia nem save. Apagar sistemas que funcionam para reescrevê-los
"limpos" seria o erro mais caro possível aqui — cada fase abaixo parte do que
existe e só refaz o que a auditoria apontou como risco.

### Auditoria do estado atual (medido em 2026-12-30)

| Arquivo | Linhas | Papel real |
|---|---:|---|
| `index.html` | 292 | Shell + CSS crítico inline + HUD/menus/painéis/modais em HTML estático + SVG inline |
| `style.css` | 1.052 | Identidade cartoon v11 completa (variáveis, HUD, painéis, responsivo, acessibilidade) |
| `app.js` | 4.566 | **Monolito de gameplay**: estado global `E`, economia, save/migração, UI (84 usos de `innerHTML`), áudio WebAudio, input, tick de 1 s, ~216 funções |
| `cena3d.js` | 8.086 | **Monolito de cena**: IIFE única, ~234 funções, mundo/personagens/máquinas/NPCs/animação/colisão, geometria 100% procedural |
| `sw.js` | 30 | Service worker network-first, cache `usina-automacao-v11` |
| `manifest.webmanifest` | 1 | PWA standalone pt-BR; ícone `image.png` **não existe na pasta** (binário não sobe pelo conector) |
| `README.md` | 382 | Histórico v5→v11 e contrato app↔cena; trechos defasados (seção "Arquivos" ainda fala em v9/rosa-neon) |

- **Engine**: Three.js `0.149.0` global via CDN unpkg
  (`https://unpkg.com/three@0.149.0/build/three.min.js`), script clássico,
  sem SRI, sem módulo, sem build. Se o CDN ou o WebGL falhar, há tela de
  fallback com botão de tentar de novo.
- **Deploy**: GitHub Pages estático, repo público `yaekishi/usina-automacao`.
  Sem servidor, sem build, sem CI conhecido. Publicar = subir arquivos texto.
- **Save**: `localStorage`, chave atual `usina-automacao-v11`, migração em
  cascata somente-leitura de v10 → v9 → v8 → v6 (v6/v7) → v5, saves antigos
  preservados. Salva a cada 5 s, em `visibilitychange` (hidden) e
  `beforeunload`. Offline: produção líquida com teto de 8 h (12 h com
  prestígio ≥ 3).
- **Sistemas já implementados** (contagem no código): 19 construções
  sequenciais (terreno vazio → Hub global), 29 melhorias repetíveis, 8
  equipamentos do Sidney, 6 evoluções por funcionário, 3 especialidades de
  manutenção com OS classificadas e 5 graus, 24 missões sequenciais +
  diárias, 28 conquistas, 12 colecionáveis, 8 capítulos de história,
  10 tiers de cliente/contrato, 8 produtos de P&D, 3 campanhas de marketing,
  banco/empréstimo, prestígio, 11 eventos aleatórios, 2 chefes de evento,
  pedido urgente + roleta, mapa da cidade (clínica/fornecedor/banco),
  estações do ano suecas, Ravena mascote, modo foto, acessibilidade
  (fonte/reduzir animações/daltonismo), áudio sintetizado próprio.
- **Input**: joystick HTML (pointer events), WASD/setas, zoom por botões,
  pinça no canvas e roda do mouse. Colisão AABB × círculo com deslize por
  eixo (funções puras exportadas em `Cena3D._colisao`, testáveis em Node).
- **Render**: `antialias: true`, `pixelRatio = min(devicePixelRatio, 1.5)`,
  ACESFilmic (exposição 1,24), sRGB, sombras PCFSoft 2048×2048 numa câmera
  ortográfica de 60×60, fog azul 78→165, sol direcional + hemisphere +
  ambiente + pontos de luz locais. Materiais `MeshStandardMaterial` e
  `MeshBasicMaterial`; texturas só via `CanvasTexture` (placas/letreiros);
  `InstancedMesh` usado pontualmente (flores). **Sem** LOD, sem `dispose()`
  (0 ocorrências), sem orçamento de draw calls medido.
- **Sintaxe**: `node --check` OK em `app.js`, `cena3d.js` e `sw.js`
  (Node v24.22.1). Não há suíte de testes no repo.

### Bugs e dívidas conhecidos

1. **Cache skew (v6, corrigido na v7)** — HTML novo + CSS/JS velhos do cache
   geraram HUD gigante e tela preta no iPhone. Correções que viraram regra:
   CSS crítico inline, SVG com width/height explícitos, assets com `?v=N`,
   SW network-first com `cache: 'no-store'`, reload único em
   `controllerchange`, init em try/catch com fallback. **Nenhuma fase pode
   regredir isso** (checklist na Fase 15).
2. **Visual rejeitado v8→v10** — neon rosa/roxo (v8/v9) e "medical tech
   premium" pálido/bege (v10) foram rejeitados pelo Sidney; a v11 cartoon
   vibrante é a direção vigente e a base da [ART_DIRECTION.md](ART_DIRECTION.md).
   Lição: mudança visual grande só com referência aprovada antes.
3. **Inconsistências de versão no texto** — o Config do `index.html` ainda diz
   "save v10" (o código já é v11) e o README mistura v9/v11. Cosmético, mas
   confunde diagnóstico de cache; corrigir na Fase 8/15.
4. **`image.png` ausente** — manifest e `apple-touch-icon` apontam para um
   arquivo que não está na pasta; ícone da PWA depende de upload manual do
   Sidney. Não bloquear fases por isso, mas não declarar PWA "completa".
5. **Three.js fora do precache** — o SW só precacheia arquivos próprios; sem
   rede e sem cache HTTP do CDN, o 3D não sobe (fallback aparece). Aceitável
   hoje; revisitar na Fase 15 (vendorizar é texto, mas ~600 KB+ no repo).
6. **Monolitos** — qualquer mudança em `app.js`/`cena3d.js` exige reler
   milhares de linhas e arrisca regressão cruzada; é o motivo central do
   rebuild (Fases 1–2 em andamento por outro agente).
7. **Performance não medida** — teto de pixelRatio e sombras contidas são
   boas decisões, mas ninguém mediu FPS/draw calls num aparelho real com a
   planta completa. Não afirmar "roda liso" sem a Fase 14/16.

### Limites reais do ambiente (não negociar com a realidade)

- **Sem build server**: nada de bundler/transpilador em produção. O que sobe
  para o Pages é o que roda. (Node v24 existe localmente para testes e
  scripts de verificação — não para gerar o deploy.)
- **Conector GitHub só sobe texto**: GLB, PNG, MP3 e qualquer binário **não**
  sobem por esse canal. Consequência direta: assets 3D precisam nascer
  procedurais (código) ou esperar um canal binário (upload manual do Sidney,
  GitHub web, outro fluxo). Ver [ASSET_PIPELINE.md](ASSET_PIPELINE.md).
- **Blender não existe no ambiente** (`which blender` vazio, verificado em
  2026-12-30). Nenhuma fase pode depender de modelar no Blender hoje; o
  pipeline fica documentado e pronto para quando houver Blender + canal
  binário.
- **Sem servidor de jogo**: ranking online, contas e anti-cheat continuam
  fora de escopo (já era decisão da v8). Save é local, por aparelho.
- **Teste final é o iPhone do Sidney**: código publicado ≠ site no ar ≠
  aparelho atualizado. Toda fase visual termina com marcador de versão
  visível e confirmação no aparelho antes de virar VERIFIED.

## 2. Decisão arquitetural (resumo; detalhe em GAME_ARCHITECTURE.md)

**Three.js modular sem build**: ES modules nativos do navegador
(`<script type="module">`) para o nosso código, Three.js pinado por versão
exata via CDN (importmap quando migrarmos do global 0.149 — migração
isolada, testada, nunca junto com outra mudança). **Geometria procedural
caprichada é o asset oficial interino** (helpers compartilhados de formas
arredondadas, materiais e paleta), com **pipeline GLB-ready documentado**
(loader atrás de uma interface, catálogo com escala/pivô) para trocar
procedural → GLB asset a asset quando houver canal binário, sem reescrever a
cena. **Save em `localStorage` com migração em cascata** (chaves antigas
somente-leitura, nunca apagadas); IndexedDB só se um dia houver múltiplos
slots/exportação. **Áudio 100% WebAudio sintetizado** (já é assim; manter).

## 3. Roadmap — 17 fases priorizado

Prioridade: **P0** = destrava o resto ou protege o jogador (save/cache);
**P1** = qualidade percebida (visual, UI, sistemas); **P2** = longevidade e
acabamento. "Já existe" indica o que o jogo atual entrega e a fase deve
preservar/portar, não reinventar.

| Fase | Nome | Pri | Já existe hoje | Entrega do rebuild |
|---:|---|:---:|---|---|
| 0 | Auditoria e planejamento | P0 | — | Estes 6 documentos; inventário honesto; decisões registradas |
| 1 | Fundação modular sem build | P0 | Monolitos funcionais | Estrutura de módulos ES, bootstrap com fallback, contrato app↔cena tipado por convenção, testes Node do núcleo puro |
| 2 | Estado, save e migração | P0 | Save v11 + cascata v10→v5 | Módulo de save isolado, `schemaVersion` no payload, sanitizadores por sistema, backup pré-migração, testes de migração com saves-fixture |
| 3 | Mundo 3D base | P0 | Terreno 64×44, zonas, câmera, colisão, dia/noite | Módulos de renderer/câmera/colisão/ambiente; enquadramento retrato/paisagem provado |
| 4 | Personagens e animação | P1 | Sidney, Fernanda NPC, Ravena, operadores, equipe | Fábrica de personagens procedural parametrizada (identidade, especialidade, equipamentos, raridade), animações por estado |
| 5 | Fábrica: construções e linha | P1 | 19 obras, máquinas, esteiras, robôs, AGV, holograma da próxima obra | Catálogo visual por construção, animação de obra, fluxo de produção legível |
| 6 | Economia idle e offline | P0 | Curva balanceada em simulação, offline 8/12 h | Economia em módulo puro testável; simulação reproduzível em Node; nenhuma parede morta |
| 7 | Manutenção: OS, especialistas, puzzles | P1 | 3 especialidades, fila por prioridade, 4 minigames | Módulo de manutenção com testes de atribuição; puzzle isolado |
| 8 | UI/HUD/menus e acessibilidade | P1 | 7 menus, painéis, HUD em pílulas, a11y | Componentes de UI sem `innerHTML` global, textos de versão corretos, nada cobrindo texto |
| 9 | Progressão: missões, história, RPG | P1 | 24 missões, 8 capítulos, talentos, raridades | Dados separados da lógica; recompensas em fila única |
| 10 | Contratos, mapa, P&D, marketing, banco, prestígio | P2 | Tudo implementado | Portar sem mudar números; mapa da cidade como módulo |
| 11 | Eventos, chefes, pedido urgente, estações | P2 | 11 eventos, 2 chefes, estações suecas | Scheduler de eventos testável; visuais de evento no mundo |
| 12 | Áudio WebAudio | P2 | SFX sintetizados + ambiente opcional | Módulo de áudio com throttle/vozes; mixagem consistente |
| 13 | Assets: procedural premium + pipeline GLB-ready | P1 | Procedural v11; GLB inexistente | Biblioteca de formas/materiais, catálogo completo, loader GLB atrás de interface (sem depender de binário) |
| 14 | Performance mobile | P1 | pixelRatio ≤1,5, sombras 2048 | Orçamento medido (FPS, draw calls, tris), qualidade adaptativa, instancing onde dói |
| 15 | PWA, cache e deploy | P0 | SW network-first, `?v=11` | Checklist anti-cache-skew, versionamento único, ícone resolvido ou limitação declarada |
| 16 | QA, balanceamento final e release | P0 | Simulação de economia (README) | Roteiro de teste no aparelho, regressão de save antigo, release com marcador de versão |

### Ordem de execução recomendada

1. **Fases 0 → 1 → 2** (fundação e save): sem isso, todo o resto continua
   editando monolito. Fases 1 e 2 já estão em andamento (outro agente).
2. **Fases 3 → 5 → 4** (mundo, fábrica, personagens): o visual é o que o
   Sidney julga primeiro; portar a cena por módulos mantendo a v11 como
   referência visual aprovada.
3. **Fase 6 + 7** (economia e manutenção): portar com testes, números
   idênticos — qualquer mudança de balanceamento é decisão separada, com
   simulação antes/depois.
4. **Fases 8 → 9 → 11 → 10** (UI, progressão, eventos, sistemas de
   longevidade).
5. **Fases 12, 13, 14** em paralelo ao polimento (áudio, assets, perf).
6. **Fases 15 → 16** fecham cada release: cache/deploy corretos e QA no
   aparelho. Na prática, 15/16 rodam em miniatura a cada publicação, não só
   no fim.

## 4. Critérios de aceite por fase (resumo)

- **Toda fase**: `node --check` nos JS alterados; save v11 existente abre
  sem perda; marcador de versão atualizado; nada de emoji na UI; texto nunca
  coberto por elemento decorativo.
- **Fases de portação (3–11)**: comportamento e números idênticos aos da v11
  salvo decisão registrada; testes Node para a lógica pura portada
  (colisão, atribuição de OS, economia, migração).
- **Fases visuais (3, 4, 5, 8, 13)**: comparação lado a lado com a v11;
  aprovação do Sidney no aparelho antes de VERIFIED — o histórico v8–v10
  mostra que "tecnicamente melhor" sem aprovação vira retrabalho.
- **Fase 14**: números medidos (aparelho, planta completa, FPS médio/pior,
  draw calls), não estimativas.
- **Fase 16**: roteiro executado no iPhone (retrato e paisagem, save antigo,
  offline, rotação, painel aberto trocando de menu) com resultado anotado em
  [DEVELOPMENT_STATUS.md](DEVELOPMENT_STATUS.md).

## 5. Riscos principais

| Risco | Mitigação |
|---|---|
| Regressão de save ao modularizar | Fase 2 antes de tudo; fixtures de save v5/v6/v8/v9/v10/v11; chaves antigas nunca apagadas |
| Cache skew voltar numa publicação | Checklist da Fase 15: bump conjunto `?v=N` + `CACHE` + rótulo de versão; CSS crítico inline mantido |
| Rejeição visual (precedente v8–v10) | ART_DIRECTION como contrato; referência aprovada antes de overhaul; mudanças incrementais |
| CDN do Three.js fora do ar / versão nova quebra cor/luz | Versão pinada; upgrade isolado e testado; fallback claro já existe |
| Querer GLB sem canal binário | Procedural é o caminho oficial; GLB-ready sem bloquear nenhuma fase |
| Escopo infinito (sistemas novos) | Rebuild é portação + acabamento; sistema novo só com decisão explícita fora deste plano |
