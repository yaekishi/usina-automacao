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
