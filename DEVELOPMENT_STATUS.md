# Fernanda Care — Development Status

> Fotografia em 2026-12-30 (Fase 0 do rebuild). Atualizar a cada publicação.
> Status por fase: [IMPLEMENTATION_STATUS.md](IMPLEMENTATION_STATUS.md) ·
> Plano: [DEVELOPMENT_PLAN.md](DEVELOPMENT_PLAN.md)

## Onde o jogo está

- **Versão vigente do jogo**: v11 — art overhaul cartoon 3D vibrante
  (cores fortes, personagens chibi, fábrica-miniatura, robôs-personagem,
  UI chunky com borda tinta e sombra dura). Gameplay/economia/save da v10
  preservados na virada visual.
- **Save**: `localStorage`, chave `usina-automacao-v11`, migra v10/v9/v8/
  v6(v6+v7)/v5 sem apagar as chaves antigas. Offline até 8 h (12 h com
  prestígio ≥ 3).
- **Deploy**: GitHub Pages estático, repo público `yaekishi/usina-automacao`,
  sem build. Assets versionados com `?v=11`, SW network-first com cache
  `usina-automacao-v11`. Three.js 0.149.0 global via CDN unpkg.
- **Código**: monolitos `app.js` (4.566 linhas, gameplay/UI/áudio/save) e
  `cena3d.js` (8.086 linhas, mundo 3D procedural), `index.html` (292) com
  CSS crítico inline, `style.css` (1.052). Sintaxe conferida com
  `node --check` nos três JS em 2026-12-30 — OK. Sem suíte de testes.
- **Conteúdo implementado**: 19 construções (terreno vazio → Hub global),
  29 melhorias, manutenção por 3 especialidades com OS e puzzles, RPG do
  Sidney + equipe equipada, história em 8 capítulos, contratos/mapa/P&D/
  marketing/banco/prestígio, 11 eventos + 2 chefes, estações suecas,
  acessibilidade, modo foto, áudio WebAudio sintetizado.

## O que mudou nesta rodada (Fase 0)

- Auditoria completa do projeto atual e criação dos 6 documentos do
  rebuild: `DEVELOPMENT_PLAN.md`, `GAME_ARCHITECTURE.md`,
  `ART_DIRECTION.md`, `ASSET_PIPELINE.md`, `IMPLEMENTATION_STATUS.md` e
  este arquivo. **Nenhum código nem o README foram alterados.**
- Decisão arquitetural registrada: Three.js modular sem build (ES modules
  nativos), geometria procedural caprichada como asset oficial interino,
  pipeline GLB-ready documentado, save `localStorage` com migração
  (IndexedDB só futuro), áudio WebAudio próprio.
- Fases 1 (fundação modular) e 2 (estado/save/migração) estão **em
  andamento com outro agente** — este documento não presume o escopo nem o
  resultado delas; atualizar aqui quando entregarem.

## Bloqueios e limites vigentes

| Item | Situação | Impacto |
|---|---|---|
| Blender | Não existe no ambiente (`which blender` vazio) | Nenhuma modelagem 3D externa; procedural é o caminho |
| Canal binário | Conector GitHub só sobe texto | GLB/PNG não sobem; `image.png` (ícone PWA) ausente na pasta |
| Build server | Não existe | Deploy é o arquivo-fonte; nada de bundler/transpilador |
| Servidor de jogo | Não existe | Sem ranking online/contas (decisão desde a v8) |
| Three.js no precache | Fora do SW (CDN unpkg) | Sem rede e sem cache HTTP, 3D não sobe → fallback |
| Performance | Não medida no aparelho | Não afirmar FPS/draw calls até a Fase 14 |

## Bugs e dívidas conhecidos

1. **Cache skew v6 → corrigido na v7** (HTML novo + CSS/JS velhos = HUD
   gigante/tela preta). Proteções vigentes e obrigatórias: CSS crítico
   inline, SVG com tamanho explícito, `?v=N`, SW network-first
   `cache:'no-store'`, reload único em `controllerchange`, init com
   fallback. Checklist completo em
   [GAME_ARCHITECTURE.md](GAME_ARCHITECTURE.md) §7.
2. **Visual v8–v10 rejeitado** (neon rosa/roxo; depois pálido/bege
   "premium"). Direção vigente é a v11 cartoon — ver
   [ART_DIRECTION.md](ART_DIRECTION.md). Overhaul visual novo só com
   referência aprovada antes.
3. **Textos de versão defasados**: Config do `index.html` diz "save v10"
   (código já é v11); README mistura trechos v9/v11 (seção "Arquivos" fala
   em rosa/neon e cache v9). Cosmético, mas atrapalha diagnóstico — corrigir
   nas Fases 8/15, fora do escopo da Fase 0.
4. **Monolitos**: qualquer mudança exige reler milhares de linhas; é o
   motivo das Fases 1–2.
5. **Sem `dispose()`** de geometria/material e instancing pontual — tratar
   na Fase 14 com medição, não no chute.

## Próximos passos (ordem do plano)

1. Concluir Fases 1–2 (fundação modular + save) sem regredir o save v11.
2. Portar mundo/fábrica/personagens (Fases 3, 5, 4) mantendo a v11 como
   referência visual aprovada.
3. Portar economia/manutenção (Fases 6–7) com testes Node e números
   idênticos.
4. UI/progressão/eventos/sistemas (Fases 8, 9, 11, 10); áudio, assets e
   performance (12, 13, 14) no polimento.
5. Cada publicação fecha com Fase 15 (cache/deploy) + mini-QA; release do
   rebuild fecha com a Fase 16 no iPhone do Sidney.

## Regras de status (para não inflar)

- IMPLEMENTED = código existe e roda. TESTED = teste executado e registrado
  aqui. VERIFIED = confirmado no aparelho do Sidney com marcador de versão.
- Hoje: Fase 0 IMPLEMENTED/TESTED; Fases 1–2 IN PROGRESS; Fases 3–12 e 15
  IMPLEMENTED no legado; Fase 13 parcial (procedural sim, GLB não);
  Fase 14 parcial não medido; Fase 16 NOT STARTED; **nenhuma VERIFIED**.

## Atualização v12 (2026-12-30)
- Fase 0: IMPLEMENTED/TESTED (6 documentos).
- Fase 1: IMPLEMENTED/TESTED — core.js modular (save versionado+backup rotativo+restaurar, loading real, erro visível, FPS adaptativo 4 níveis, qualidade gráfica em Config, prompt contextual). Harness 35/35, Chromium headless sem erros.
- Fase 2: IMPLEMENTED/TESTED (parcial de um rebuild contínuo) — camada de detalhe industrial densa, identidade por máquina, saturação sem ACES validada por screenshot. Falta validação no iPhone (FPS real, saturação, densidade de placas).
- Nenhuma fase VERIFIED ainda: verificação final é no aparelho do Sidney.
- Próxima: publicar v12, validar no iPhone, depois Fase 3 (personagens/animação) aprofundando.

## Fase A — Render/cor (revisão ChatGPT) — v13 (2026-12-30)

Status: IMPLEMENTED/TESTED. **Não VERIFIED** — aguarda validação visual
do Sidney no iPhone (print retrato/paisagem, mesmo ângulo/horário se
possível). Gameplay, câmera, geometria, HUD e save intocados (save
continua na chave `usina-automacao-v12`, migração preservada).

### Valores ANTES (v12, registrados antes de editar)
- Three.js 0.149.0 (CDN unpkg, global). Nesse pin **não existe**
  `outputColorSpace`/`SRGBColorSpace` (r152+): o branch que tentava
  setar sRGB era no-op silencioso; saída era linear **por default**,
  sem declaração. Cabeçalho do `cena3d.js` e ART_DIRECTION diziam
  "ACES exposição ≈1,24 + sRGB" — inconsistência documental real.
- `toneMapping = NoToneMapping` (decisão v12: ACES pastelava),
  `toneMappingExposure` nunca setada (default 1), `useLegacyLights`
  default do r149 (true) sem declaração.
- Luzes: sol direcional `#FFD9A0→#FFE0B2` pico ≈2,7 (0,3 + dia×(1,95
  + estação×0,45)); ambiente `#9FD4FF` até 0,32; hemisphere céu/grama
  0,5; ponto rosa 0,3; pontos locais galpão/escritório/lanterna.
- Emissivos dinâmicos com picos altos: lente da lanterna até 3,45,
  faróis até ~3,6, postes 2,35, janelas 1,9, tablet 2,66, LED andon
  1,9 (×0,85 do helper). 36 usos de `MeshBasicMaterial` (display/VFX)
  e 27 de `MeshStandardMaterial` diretos + helpers com cache.

### O que mudou (v13)
- Pipeline explícito e consistente com o pin: `NoToneMapping`,
  exposição 1,0 declarada, `outputEncoding = LinearEncoding`
  declarado, `useLegacyLights = true` declarado. **Discordância
  fundamentada do "ligar sRGB/ACES"**: sem converter todas as cores
  autorais (display-referred, validadas em screenshot), sRGB lavaria
  (gamma duplo) e ACES já foi rejeitado por pastelar. A alternativa
  correta é migração de pipeline como trabalho próprio com A/B.
- Luz contida p/ branco reter detalhe: pico do sol ≈2,7→≈2,25,
  ambiente 0,32→0,28, hemisphere 0,5→0,42, ponto rosa 0,3→0,22.
  Sem filtro escuro global; saturação autoral preservada.
- Tetos de emissivo dinâmico: lanterna 3,45→2,15, faróis ~3,6→~2,4,
  postes 2,35→1,7, janelas 1,9→1,35, faixas 1,55→1,25, tablet
  2,66→1,79, LED andon 1,9→1,4, cúpula escritório 1,55→1,25.
- Convenção de famílias de material documentada no código
  (`cena3d.js`, seção de materiais) e em ART_DIRECTION §6:
  lit / display-emissivo / VFX-transparente.
- Diagnóstico de render (adianta Fase B): `Cena3D.diagnosticoRender()`
  (FPS, DPR, draw calls, triângulos, geometrias, texturas, qualidade
  via `renderer.info`) + botão na Config, desligado por padrão,
  estado só em memória (não entra no save), atualização 1×/s.
- Versão/cache/assets `v13`; save intocado na chave v12.

### Testes
- `node --check` OK: cena3d/app/core/sw.
- Harness jsdom (save v12 semeado com grana 12.345): carimbo v13,
  debug desligado por padrão, liga/desliga, 7 botões de menu clicam,
  save continua na chave v12 com grana preservada, API de diagnóstico
  presente, zero erros de página.
- Limitação: sem render GPU neste ambiente — draw calls/triângulos
  reais e o efeito visual do rebalanceamento só medem no iPhone
  (diagnóstico na Config) e no print do Sidney.

### Validação pedida ao Sidney
1. Fechar/abrir o jogo, conferir carimbo **Versão v13** na Config.
2. Print de dia (retrato e paisagem): branco da fachada/letreiro com
   detalhe, cores saturadas sem lavar, personagens legíveis.
3. Config → Diagnóstico de render ligado: anotar FPS/draw calls/
   triângulos na fábrica atual.
4. Se algo ficar escuro/lavado, rollback é voltar luzes/emissivos
   aos valores da tabela "antes" (mudança isolada em cena3d.js).


## v15 patch preparado pelo ChatGPT (aguardando integração/teste)
- CSS touch UX: bloqueia seleção acidental e callout nos controles, preserva campos editáveis.
- Landscape menu: limite de altura com safe-area e overflow vertical para evitar corte.
- Clima: reduz blend de chuva sobre céu/fundo (0.72→0.24 e 0.60→0.20) para maior consistência cromática.
- Cache/versionamento atualizado para v15. Não altera gameplay/economia/save.
- Não foi executado em Safari/iPhone; validar visualmente antes de considerar concluído.
