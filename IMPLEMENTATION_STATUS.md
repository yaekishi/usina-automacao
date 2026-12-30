# Fernanda Care — Implementation Status

> Fase 0 · 2026-12-30 · Status por fase do rebuild, com evidência.
> Plano: [DEVELOPMENT_PLAN.md](DEVELOPMENT_PLAN.md) ·
> Fotografia do momento: [DEVELOPMENT_STATUS.md](DEVELOPMENT_STATUS.md)

## Como ler

- **NOT STARTED** — não começou (no rebuild; pode existir no jogo atual e
  estar indicado como "legado").
- **IN PROGRESS** — em andamento agora.
- **IMPLEMENTED** — código existe e roda (no legado monolítico e/ou no
  rebuild, conforme a evidência). Não significa testado nesta rodada.
- **TESTED** — teste executado e registrado nesta rodada (comando/roteiro +
  resultado).
- **VERIFIED** — confirmado no aparelho do Sidney (marcador de versão +
  comportamento). **Nenhuma fase está VERIFIED nesta auditoria** — a Fase 0
  não rodou o jogo no iPhone, e leitura de código não é verificação.

Regra: status sobe com evidência, nunca com intenção. "Implementado no
legado" significa que o sistema funciona hoje nos monolitos `app.js`
(4.566 linhas) / `cena3d.js` (8.086 linhas) e que a fase do rebuild é
**portar/modularizar sem regredir**, não criar do zero.

## Tabela das 17 fases

| Fase | Nome | Status | Evidência / o que já existe | O que falta no rebuild |
|---:|---|---|---|---|
| 0 | Auditoria e planejamento | **IMPLEMENTED / TESTED** | 6 documentos criados; auditoria medida: linhas/arquivos, sistemas contados no código, `node --check` OK em `app.js`/`cena3d.js`/`sw.js`, `which blender` vazio, Node v24.22.1 | Aprovação do Sidney sobre plano/direção (não é VERIFIED sem isso) |
| 1 | Fundação modular sem build | **IN PROGRESS** | Outro agente trabalhando (informado na abertura da Fase 0); hoje: monolitos + Three.js global 0.149.0 via CDN | Módulos ES, bootstrap/fallback, contrato app↔cena explícito, testes do núcleo puro |
| 2 | Estado, save e migração | **IN PROGRESS** | Outro agente trabalhando; legado: chave `usina-automacao-v11`, cascata somente-leitura v10→v9→v8→v6→v5, autosave 5 s + visibility/beforeunload, offline 8/12 h | Módulo isolado, `schemaVersion` no payload, fixtures de migração testadas |
| 3 | Mundo 3D base | IMPLEMENTED (legado) | Terreno 64×44 com zonas, câmera retrato/paisagem, zoom pinça/roda/botões, colisão AABB×círculo pura, dia/noite, fog, sombras PCFSoft 2048, pixelRatio ≤1,5 | Portar renderer/câmera/colisão/ambiente para módulos; provar enquadramento |
| 4 | Personagens e animação | IMPLEMENTED (legado) | Sidney, Fernanda NPC, Ravena, operadores, equipe por especialidade com equipamentos/raridade visíveis; andar/idle/acenar/consertar/celebrar com easing | Fábrica procedural parametrizada; consistência de identidade (ART_DIRECTION) |
| 5 | Fábrica: construções e linha | IMPLEMENTED (legado) | 19 construções sequenciais, máquinas/robôs-personagem/AGV, esteira com produtos, holograma da próxima obra, obra animada ~1,2 s, fallback genérico | Catálogo visual por id em módulo próprio; legibilidade do fluxo |
| 6 | Economia idle e offline | IMPLEMENTED (legado) | Curva por estágio simulada (README: ~R$ 65/min → ~R$ 2.666/min), energia/salários <~5% da receita, offline líquido com teto, empréstimo, prestígio | Economia pura testável + simulação reproduzível em Node; números idênticos na portação |
| 7 | Manutenção: OS e puzzles | IMPLEMENTED (legado) | 3 especialidades, OS com número/falha/prioridade/fila, 5 graus com XP de quem consertou, quebra grande com 4 minigames e timer 60 s | Testes de atribuição (semente: `Cena3D._manutencao` puro); puzzle isolado |
| 8 | UI/HUD/menus e acessibilidade | IMPLEMENTED (legado) | 7 menus coloridos, painel único por seções, HUD em pílulas, mapa da cidade SVG, fonte/reduzir animações/daltonismo, modo foto, zero emoji | Componentes sem `innerHTML` global (84 pontos hoje); corrigir texto "save v10" do Config |
| 9 | Progressão e RPG | IMPLEMENTED (legado) | 24 missões + diárias, 28 conquistas, baús, streak, nível da empresa, 8 capítulos de história, RPG do Sidney (4 atributos, 6 talentos), raridades com drops/refino, 12 colecionáveis | Dados separados da lógica; fila única de recompensas |
| 10 | Contratos/mapa/P&D/marketing/banco/prestígio | IMPLEMENTED (legado) | 10 tiers de cliente, reputação/certificação, mapa clínica/fornecedor/banco, 8 produtos de P&D, 3 campanhas, empréstimo com juros, prestígio com chips e bônus por ciclo | Portar sem mudar números; mapa como módulo |
| 11 | Eventos, chefes e estações | IMPLEMENTED (legado) | Pedido urgente + roleta, 11 eventos aleatórios com preventivos, 2 chefes com barra/fases, estações suecas por data real, buff da Ravena | Scheduler testável; visuais de evento revisados |
| 12 | Áudio WebAudio | IMPLEMENTED (legado) | SFX sintetizados (pop/moeda/martelada/arpejo/tick/erro/alarme), throttle por tipo, máx. de vozes, ambiente opcional desligado, nada antes da 1ª interação | Módulo de áudio isolado; mixagem conferida no aparelho |
| 13 | Assets procedural + GLB-ready | **IN PROGRESS** (parcial) | Procedural v11 completo (catálogo em ASSET_PIPELINE); GLB: **NOT STARTED** — sem Blender no ambiente e sem canal binário no conector | Biblioteca de formas/materiais; interface de assets; GLB só quando houver canal |
| 14 | Performance mobile | IMPLEMENTED (parcial, não medido) | pixelRatio ≤1,5, sombra 2048 contida, instancing pontual (flores), materiais standard/basic | Medição real (FPS/draw calls/tris na planta completa), qualidade adaptativa, `dispose()` (hoje 0) |
| 15 | PWA, cache e deploy | IMPLEMENTED (legado) | SW network-first `cache:'no-store'`, cache `usina-automacao-v11`, assets `?v=11`, CSS crítico inline, reload único em `controllerchange` | Checklist anti-skew formalizado; `image.png` ausente (ícone PWA); Three fora do precache |
| 16 | QA e release | NOT STARTED (rebuild) | Legado: simulação de economia registrada no README; sintaxe conferida nesta auditoria | Roteiro no iPhone (retrato/paisagem, save antigo, offline, rotação), regressão, release com marcador |

## Resumo honesto

- **Pronto e testado nesta rodada**: só a Fase 0 (documentos + auditoria
  com comandos executados).
- **Em andamento**: Fases 1 e 2 (outro agente) e a parte procedural da
  Fase 13.
- **Implementado no legado, aguardando portação**: Fases 3–12 e 15 — o jogo
  já tem os sistemas; o rebuild modulariza e capricha sem regredir.
- **Parcial/não medido**: Fase 14 (boas decisões, zero medição).
- **Não iniciado**: GLB (dentro da 13) e QA/release do rebuild (16).
- **VERIFIED**: nenhuma fase. Verificação exige o aparelho do Sidney com o
  marcador de versão da publicação correspondente.

## Evidências da auditoria (2026-12-30)

- `wc -l`: index.html 292 · style.css 1.052 · app.js 4.566 · cena3d.js
  8.086 · sw.js 30 · README.md 382. Sem `.git` na pasta local.
- `node --check app.js && node --check cena3d.js && node --check sw.js` →
  OK (Node v24.22.1). Não há suíte de testes no repo.
- `which blender` → vazio (Blender indisponível).
- Contagens no código: 19 construções, 29 melhorias, 8 equipamentos do
  Sidney, 6 da equipe, 6 talentos, 24 missões, 28 conquistas, 12
  colecionáveis, 10 clientes, 8 produtos, 3 campanhas, 11 eventos,
  2 chefes, 8 capítulos de história, 84 usos de `innerHTML` em `app.js`,
  0 `dispose()` em `app.js`/`cena3d.js`.
- Save: `SAVE_KEY = 'usina-automacao-v11'` + chaves somente-leitura
  v10/v9/v8/v6/v5 em `app.js` (linhas 69–74); migração em `carregar()`.
- Render: `cena3d.js` — `antialias: true`, `setPixelRatio(min(dpr, 1.5))`,
  ACESFilmic exposição 1,24, sRGB, PCFSoft, sombra 2048, fog 78–165.
- `image.png` referenciado por manifest/apple-touch-icon **não existe** na
  pasta.
