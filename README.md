# Fernanda Care — Usina de Automação 3D (v12)

**v12 — REBUILD FASE 1+2 (fundação + visual), sem push nesta rodada.**
FASE 1: novo módulo `core.js` carregado antes de `cena3d.js`/`app.js`
(save versionado com migração e backup, tela de loading real por etapa
do bootstrap, erro visível com Recarregar/Continuar — nunca tela preta
nem loading eterno, monitor de FPS com qualidade adaptativa e prompt
de interação contextual). FASE 2: camada de detalhe industrial densa
na cena (marcações de piso, zonas de segurança, eletrocalhas com cabos,
tubulações com válvulas, racks porta-paletes, paletes, painéis
elétricos/HMI com LEDs, exaustores/ventilação, placas de sinalização,
torres de sinal andon, barreiras, cones/barris, quadro de gestão e
identidade própria por máquina: silo de silicone, cortina de solda,
portal de ar da sala limpa, seladora, túnel scanner, estação de carga
do AGV, pórticos de visão), pisos saturados e luz sem tone mapping
cinematográfico (o ACES lavava o cartoon pra pastel). Gameplay,
economia e todos os sistemas intactos; identidades preservadas
(Sidney jogável, Fernanda CEO, Ravena no escritório).

**Qualidade gráfica (Config > Desempenho)**: automática (padrão)
adapta pelo FPS — reduz pixelRatio, depois o mapa de sombra e por fim
desliga sombras se o aparelho engasgar, e sobe de volta com histerese
quando sobra fôlego; alta força o teto; economia força o nível leve.
O FPS e o nível atual aparecem em Config. **Interação contextual**:
perto da pilha, bancada, injetora, venda, máquina quebrada ou porta do
escritório, um prompt diz o que acontece ali.

**v11: ART OVERHAUL cartoon 3D vibrante** (inspiração de qualidade: Brawl Stars, sem cópia) — cores fortes harmoniosas, personagens chibi expressivos, fábrica-miniatura, robôs-personagem com olhos que piscam, pisos coloridos por zona, luz cartoon quente, UI chunky com borda tinta azul-marinho e sombra dura, botões coloridos por seção. Saiu o visual pálido/lavado/bege da v10. Gameplay/economia/save intactos; save `usina-automacao-v11` migra v10/v9/v8/v6/v5.


Jogo idle 3D do Sidney, homenagem à Fernanda: você começa num **terreno
vazio** com uma bancada manual e constrói, obra por obra, a **Fernanda Care**
— fábrica de equipamentos de fisioterapia pélvica (dispositivos de
biofeedback/eletroestimulação e acessórios) para clínicas parceiras.
Tom respeitoso e profissional. **v10: redesign visual completo do zero**
— identidade "medical tech premium sueca": off-white quente, teal/sálvia,
coral suave, vidro fosco claro, tipografia refinada, mundo 3D em luz
diurna escandinava suave com materiais foscos premium (saiu o roxo/rosa
neon). Jogabilidade e sistemas intactos.
**Papéis**: a **Fernanda é a CEO** da Fernanda Care (escritório dela,
decisões e missões de história vêm dela); o **Sidney é o personagem
controlável, gerente de manutenção e operações** administrando a fábrica.

**Save v12** (`localStorage`, chave `usina-automacao-v12`, via
`core.js`). Migra automaticamente da v11 (`usina-automacao-v11`), da
v10, da v9, da v8, da v6 (usada pela v6 e pela v7) e da v5 **sem
perder progresso** (saves antigos ficam intactos). Backup rotativo em
`usina-automacao-v12-backup`: guarda a gravação anterior (e o save
pré-migração na primeira abertura da v12); se a chave v12 corromper, o
jogo abre pelo backup, e Config > Restaurar backup do save volta a
gravação anterior (o atual vira o novo backup, então dá pra desfazer).
Campos novos entram com default seguro (`qualidadeGrafica: 'auto'`).
Reset volta ao terreno vazio (mantém som/ambiente/acessibilidade/
qualidade gráfica).

## Fase 0 — terreno vazio
Só bancada manual, pilha de componentes do fornecedor (silicone médico +
eletrônica) e mesinha de venda pra clínica. Loop: pegar componentes →
montar na bancada → produto simples (base R$ 8) → vender.

## Construções (sequenciais, cada compra constrói no terreno)
| # | Obra | Custo | Efeito principal |
|---|------|-------|------------------|
| 1 | Galpão | R$ 60 | sai do terreno vazio |
| 2 | Injetora de silicone médico | R$ 150 | produto vale +35% |
| 3 | Esteira | R$ 300 | liga as etapas, captura venda |
| 4 | Alimentador | R$ 450 | com a esteira, produz sozinha |
| 5 | Robô de solda de placa | R$ 800 | placa eletrônica, +45% |
| 6 | Sala limpa | R$ 1.200 | refugo 12% → 6% |
| 7 | Robô de montagem precisa | R$ 1.800 | +45% |
| 8 | Testes e calibração | R$ 2.600 | refugo → 2,5% |
| 9 | Robô de embalagem | R$ 3.400 | captura mais venda |
| 10 | AGV autônomo | R$ 5.000 | lotes de 5 pra expedição |
| 11 | Expansão | R$ 7.500 | linha +40%, libera PLC |
| 12 | Linha completa | R$ 11.000 | valor do produto dobra |
| 13 | Planta Fernanda Care | R$ 18.000 | renda automática pesada |
| 14 | Centro de P&D | R$ 120 mil | produto +, refugo −, licenças |
| 15 | Planta 2 | R$ 300 mil | linha e renda em outro patamar |
| 16 | Centro de exportação | R$ 700 mil | clínicas de fora, captura + |
| 17 | Planta 3 | R$ 1,6 mi | escala industrial |
| 18 | Campus Fernanda Care | R$ 3,5 mi | treinamento + clínica-escola |
| 19 | Hub global Fernanda Care | R$ 8 mi | topo da curva, renda colossal |

A **interface é por menus discretos**: Construir, Equipe/OS, **Você**
(Sidney), Contratos (com o **mapa da cidade**), Upgrades, Missões (com
história) e Config — barra no rodapé no retrato e lateral direita
na paisagem (HUD compacto numa linha, painel encostado à direita com scroll
interno; girar a tela reseta o joystick e reajusta tudo sem sobrepor). Cada
menu abre o painel já na seção certa e trocar de menu troca de seção sem
fechar; tocar no mesmo menu fecha. A **tela principal é limpa**: só HUD
essencial (grana, componentes/produtos, produção líquida/min e OS abertas
por tipo), alertas ativos, joystick e zoom. Fase/próxima obra, fluxo de
produção, missão/XP, OEE e energia/salários vivem dentro dos painéis.
**Nada de emojis**: todos os ícones são SVG próprios inline
(`iconeSVG(nome)`/`ICONES` no `app.js`, traço `currentColor` rosa/roxo
neon); toast/HUD em texto limpo ou com ícone inline. O menu Construir
mostra a **próxima obra em destaque** (custo, descrição, barra de
progresso) e as seguintes bloqueadas em ordem.

## Melhorias repetíveis
Desbloqueiam conforme constrói: mochila/botas/ferramentas sempre; painel
solar e preventivos (gerador, nobreak, para-raios, sprinklers) após o
galpão; injetora maior, **especialistas de manutenção** (ver abaixo),
preventiva e estoque de peças após a injetora; esteira rápida, alimentador
turbo, níveis dos robôs, **cortina de luz** (scanner de segurança: sem ela
o robô para se você chegar perto; com ela só reduz), AGV extra, **PLC**
após a expansão, sincronizar linha e ampliar a Fernanda Care.
Nível de construção (`E.construcoes`) é separado de nível de melhoria
(`E.niveis`).

## Mundo e controles
Mundo maior com áreas (doca, produção, expedição, estacionamento, rua) e
ambiente animado — isso vive em `cena3d.js`, com colisão nas construções.
Ande com o **joystick** (celular) ou **WASD/setas** (PC). **Zoom**: botões
+/− na tela, **pinça** no celular ou **roda do mouse** no PC.

## Sistemas
- **Valor do produto** sobe com etapas construídas, ferramentas, P&D,
 reputação, prestígio e buffs. Produção/offline (cap **8h**, líquida de
 custos) só com automações construídas (alimentador + esteira/embalagem/
 AGV; planta Fernanda Care é passiva).
- **Qualidade/refugo**: 12% → 6% (sala limpa) → 2,5% (testes); afeta
 produção teórica e o **OEE** do HUD (disponibilidade × performance ×
 qualidade).
- **Energia e salários**: custo/min conforme máquinas construídas e nº de
 operadores (cresce com as obras) + manutentores, descontado por segundo
 (grana nunca fica negativa) com aviso discreto a cada minuto. Painel
 solar corta R$ 10/min por nível e pode virar crédito.
- **Turnos**: dia x1, tarde x1,1, noite x1,25 com equipe (≥3 operadores)
 ou x0,85 sem.
- **Quebras / ordens de serviço (OS) por especialidade**: cada quebra abre
  uma **OS classificada** (número, máquina, falha coerente com a máquina,
  prioridade baixa/normal/alta/crítica — crítica na quebra grande, na linha
  completa/planta e nos gargalos com a linha completa montada). Três
  especialidades, contratadas separadas no menu Upgrades (após a injetora,
  máx. 6 cada, crescimento 2,2): **eletricista** (R$ 400; curto-circuito,
  disjuntor, sensor, motor, inversor), **mecânico** (R$ 350; esteira
  travada, rolamento, correia, vazamento, injetora) e **programador de
  automação** (R$ 650; erro de programa, IHM travada, rede Profinet, robô
  descalibrado). A OS vai pro **primeiro especialista livre da área**; sem
  especialista contratado, **ninguém vai** — a OS fica aguardando, o HUD
  destaca (chip de OS + badge no menu Equipe/OS + alerta com a OS e a
  especialidade necessária) e o conserto é manual/puzzle do jogador.
  Especialistas ocupados: OS aguardando na fila (crítica primeiro),
  reatribuída ao fechar outra OS ou ao contratar. Salário/min = salário do
  grau × multiplicador da especialidade (elétrica 1,0; mecânica 0,95;
  software 1,35), arredondado. Menu **Equipe/OS**: fila aberta (número,
  máquina, falha, tipo, prioridade, tempo aberta, responsável/status) +
  histórico recente (cap 30) e equipe **agrupada por especialidade** com
  grau, salário, consertos, XP e promoção. **Graus de formação**
  individuais: Aprendiz, Técnico, Técnico Sênior, Especialista em
  Automação, Engenheiro de Manutenção — conserto mais rápido e quebra
  maior por grau, salário maior; promoção paga + XP creditado a **quem
  realmente consertou** (`maquinaConsertada(id, porManutentor, indice)`).
  **Quebra grande** abre minigame (ligar fios, sequência do painel,
  válvulas na ordem, achar o componente defeituoso), dificuldade sobe com
  as construções, timer de 60s, bônus por rapidez; 3 erros/fechar =
  conserto normal; botão "Deixar pro especialista" **só se houver
  especialista da área**; resolver o puzzle fecha a OS como `puzzle`.
- **Pedido urgente de clínica**: periódico, venda X em 2 min pagando
 **dobrado**, timer no HUD; entregar gira a **roleta** (grana, buff x2 ou
 produtos grátis).
- **Eventos aleatórios** (máx. 1 ativo, nunca no início): queda de energia,
 tempestade, incêndio, curto-circuito, vazamento, falta de matéria-prima,
 greve do fornecedor, auditoria de qualidade (multa ou certificação/
 bônus conforme o refugo), funcionário doente, demanda viral (preço
 +50%) e guerra de preço (preço −30%, opção de baixar preço pra manter
 volume). Preventivos reduzem/anulam; resolver no ponto da cena (ou pagar
 na loja) dá recompensa.
- **Ravena mascote**: carinho dá +50% no valor por 2 min (buff no HUD).
- **Missões sequenciais** (18, com recompensa), **missões diárias** (3/dia
 geradas por data), **conquistas** com troféus , **baús** por
 marcos de produção (100/500/2.000/10.000/50.000), **streak** de retorno
 diário, **nível da empresa** (XP por vender/construir/missões, barra no
 HUD, prêmio ao subir) e popup de recompensa reutilizável com fila.
- **Contratos progressivos**: escada de clientes — farmácia do bairro →
 lojinha → clínica pequena → rede de clínicas → hospital → distribuidora
 nacional → empresa internacional renomada. Propostas com volume, refugo
 máximo, prazo, bônus e multa; aceitar/recusar; toda venda conta pro
 contrato ativo (progresso no HUD); concluir paga bônus e sobe a
 **reputação** (0–5, afeta preço e propostas), atrasar multa e derruba.
 Aviso de capacidade estima se a produção atual dá conta (// risco).
 **Certificação de qualidade** (R$ 3.000, testes + refugo ≤4%) destrava
 hospital/distribuidora. Contrato é acelerador, não obrigação.
- **P&D**: acessório básico → biofeedback v1 → eletroestimulação → app
 conectado → linha premium (x1 → x3,6 no valor), cada pesquisa custa
 grana + tempo e exige construção/refugo máximo.
- **Marketing**: rede social (+30% preço/5 min), feira de saúde (+50%/10
 min e +0,2) e parceria com clínicas (permanente, +8%/nível e +0,1).
- **Empréstimo bancário**: limite conforme construções/reputação/nível
 (após o galpão), juros 1,2%/min, parcela automática de 3%/min, quitar
 quando quiser; atraso sobe juros e derruba reputação. Dívida no HUD.
- **Prestígio "Nova planta"**: após a planta Fernanda Care (ou R$ 60 mil
 no ciclo), reseta construções/melhorias/grana por **chips permanentes**
 (+10% valor/produção cada). Mantém conquistas, nível, estatísticas,
 reputação, certificação, P&D e parcerias.
- **Estatísticas** na loja: produtos, grana total, construções, tempo
 jogado, OEE, refugo, quebras/consertos/puzzles, eventos, contratos,
 reputação, produto atual, dívida e prestígios.

## Balanceamento (curva testada em simulação)
Produção líquida teórica por estágio (sem melhorias): alimentador+esteira
≈ R$ 65/min → solda R$ 84 → sala limpa R$ 99 → montagem R$ 170 → testes
R$ 202 → embalagem R$ 430 → AGV R$ 546 → expansão R$ 826 → linha completa
R$ 1.714 → planta Fernanda Care ≈ R$ 2.666/min. Somando venda manual,
missões, contratos, pedidos urgentes e P&D, cada obra leva ~2–12 min de
jogo ativo: do terreno vazio à planta completa em ~1h30 de jogo ativo
(menos com empréstimo/marketing), **sem parede morta** — e o idle/offline
(cap 8h) carrega o resto. Energia+salários ficam abaixo de ~5% da receita
em todos os estágios; empréstimo acelera sem quebrar (juros > retorno de
ficar parado).

## Interface com a cena (`cena3d.js`, não editado aqui)
- Hooks: `tentarPegarChapa()`, `entregarChapas(max)`, `tentarPegar()`,
  `venderCarregadas()`, `vendaAutomatica(origem, qtd)`,
  `maquinaQuebrou(idNome)`, `maquinaConsertada(idNome, porManutentor,
  manutentorIndice)` (3º arg = índice em `manutentores` de quem consertou,
  pode ser `null`), `quebraGrande(idNome)`, `osAtribuida(numero,
  manutentorIndice)` (cena avisa quando o NPC certo parte pra máquina; a OS
  vira "em atendimento"), `ravenaBonus()`, `eventoResolvido(tipo)`.
- A cena só manda NPC da **especialidade certa** da OS; sem especialista,
  ninguém vai (jogador conserta manual/puzzle).
- `Cena3D.iniciar(container, hooks)`, `Cena3D.definirMovimento(x, z)`,
  `Cena3D.ajustarZoom(-1|1)` (botões +/−).
- `Cena3D.sincronizar(estadoVisual)` e, ao construir,
  `Cena3D.construir(id, estadoVisual)` (animação de obra), com
  `estadoVisual = {niveis, construcoes, proxima, carregando, chapas,
  prestigio, contratoNivel, reputacao, certificacao, produtoNivel,
  jogador: {mochila, botas, luvas, capacete, exoesqueleto, patinete, ceo,
    veiculo /* 0 nenhum, 1 van, 2 caminhão */, nivel, xp, pontos,
    atributos: {forca, agilidade, tecnica, carisma}, talentos: [ids],
    raridades: {slot: 0..3}, raridadeMaxima,
    equipamentos: {slot: {nivel, raridade}}},
  estacao: 'primavera'|'verao'|'outono'|'inverno',
  escritorio: {nivel: 0..4, noEscritorio: bool},
  boss: null | {tipo, hp, hpMax, fase},
  manutentores: [{nome, especialidade, grau: 0..4,
    equipamentos: {ferramentas, tablet, curso, epi, patinete, maleta},
    raridades: {mesmas chaves: 0..3}, multiplicador, velocidade,
    qualidade, xpMult}],
  ordensServico: [{numero, maquinaId, tipo, prioridade, responsavelIndice}]}`
  (`chapas` = componentes; `ordensServico` só as abertas, `responsavelIndice`
  é índice em `manutentores` ou `null`; `niveis` inclui
  `eletricista/mecanico/programador`, `manutentorTotal` e o legado
  `manutentorSenior` = maior grau da equipe). Construções novas da v8 vão em
  `construcoes` com ids estáveis (`centroPD`, `planta2`, `centroExportacao`,
  `planta3`, `campusFernandaCare`, `hubGlobal`): a cena desenha o que
  conhecer e usa fallback genérico bonito pro resto.
- Opcionais chamados se existirem: `Cena3D.eventoVisual(tipo, ativo)`
  (pedido urgente, eventos aleatórios e `'boss'`), `Cena3D.puzzleResolvido(bool)`
  e `Cena3D.capturarFoto()` (modo foto: devolver dataURL PNG do canvas;
  sem ele o app tenta `canvas.toDataURL` e, se falhar, pede print da tela).
- **Callbacks que a cena chama no app** (`window.JogoCallbacks`, alias
  `window.Jogo`):
  - `JogoCallbacks.noEscritorio(dentro, distancia, angulo)` — escritório
    físico: evoluções do personagem só dentro dele. A cena chama ao
    entrar/sair da área (e pode mandar distância em metros e ângulo em rad
    pra seta do menu Você). Estado inicial: fora. Anti-trava do app: se a
    cena nunca chamar, após 90s de sessão (ou sem 3D) aparece botão discreto
    "Já estou no escritório da Fernanda" que libera manualmente até a cena
    dizer o contrário. O escritório da CEO evolui com as construções
    (`estadoVisual.escritorio.nivel` 0 terreno → 4 campus).
  - `JogoCallbacks.carinhoRavena(dormindo)` — carinho na mascote: acordada
    +50%/2min; dormindo (`dormindo=true`) +20%/90s, texto "Ela está
    dormindo... bônus menor". Equivale a `hooks.ravenaBonus(dormindo)`.

## Arquivos
`index.html` (loading/erro/interação + CSS crítico inline), `style.css`
(cartoon vibrante), `core.js` (fundação v12: save/migração/backup,
loading, erro visível, performance adaptativa, interação contextual,
input puro, barramento), `app.js` (economia, loja, HUD,
missões/recompensas, contratos, P&D, marketing, banco, eventos,
puzzles, menus/painéis, ícones SVG), `cena3d.js` (mundo 3D + camada de
detalhe industrial v12), `manifest.webmanifest`, `sw.js` (network-first,
cache `usina-automacao-v12`, assets `?v=12`). Ordem de carga:
Three.js (CDN) → `core.js` → `cena3d.js` → `app.js`.
Publicar igual aos outros apps: repo público no GitHub + Pages. Falta o
`image.png` (ícone) subir pelo Sidney, pois o conector não sobe binário.
Se o Three.js (CDN unpkg three@0.149.0) ou o WebGL falhar, aparece uma
mensagem clara com botão de tentar de novo.

## v7 — correção do bug grave da v6
Causa raiz: mistura de versões em cache no iPhone (HTML novo + style.css/app.js
velhos do cache HTTP/SW). Sem o CSS novo, os SVGs sem tamanho explícito
esticavam (HUD/menus gigantes sobrepostos) e a cena não iniciava (tela preta,
botões mortos). Correções: CSS crítico inline no index, width/height explícitos
em todos os SVGs, assets com ?v=7, SW network-first com cache:'no-store',
update+reload único ao trocar de SW, iniciar() da cena e init do app em
try/catch (fallback em vez de tela preta), render imediato e resize forçado.
Save continua na chave v6 (progresso preservado).

## v8 — Você, equipe equipada, RPG, história, mapa e longevidade
- **Menu Você (Sidney)**: mochila e botas (mesmos níveis/compra do menu
  Upgrades, sem duplicar), luvas de precisão (chance de pegar +1 extra),
  capacete com lanterna (refugo menor, +tempo no puzzle), exoesqueleto
  (+6 de capacidade/nível), patinete/empilhadeira (velocidade na cena,
  venda manual +), uniforme de gerente sênior (valor e bônus de contrato +;
  id `ceo` mantido no save/contrato) e **veículo**
  (0 nenhum → 1 van → 2 caminhão: clínica do mapa e contratos maiores).
  Nível atual, próximo custo e efeito sempre visíveis. **Só compra dentro
  do escritório da Fernanda, CEO** (ver callbacks acima); fora, o menu
  mostra "Vá ao escritório da Fernanda (CEO)" com distância/seta quando a
  cena informa. O menu Você mostra o cargo: gerente de manutenção e
  operações.
- **Funcionários com nome e evoluções por pessoa** (menu Equipe/OS, card
  expansível "Evoluções"): ferramentas melhores, tablet, curso/treinamento,
  EPI premium, patinete interno e maleta profissional — níveis com custo
  crescente e efeito real (velocidade de conserto/deslocamento, XP por
  conserto e qualidade/refugo da equipe), expostos pra cena em
  `manutentores[].equipamentos/multiplicador/velocidade/qualidade/xpMult`.
  Promoção de grau mantida.
- **RPG do Sidney**: nível/XP próprios (vender, consertar, construir,
  missões, contratos, chefes), 2 pontos por nível pra distribuir em
  **Força** (capacidade/venda manual), **Agilidade** (velocidade/entrega),
  **Técnica** (puzzle/pegar extra/conserto) e **Carisma** (valor/contratos),
  tudo com efeito real. **Árvore de talentos** com pré-requisitos: Mãos de
  Ouro, Olho Clínico, Maratonista, Negociador, Líder Nato e
  Engenheiro-Chefe. RPG/história/colecionáveis **ficam no prestígio**;
  equipamentos de nível resetam com as melhorias.
- **Raridades** comum/raro/épico/lendário (cor + nome) nos equipamentos do
  Sidney e da equipe, integradas às evoluções (nível = evolução, raridade
  = qualidade): drops de baú (60%), pedido urgente (40%) e chefe (2 drops
  garantidos), ou refino pago por item.
- **História em capítulos** (menu Missões): 8 capítulos com diálogos da
  Fernanda (CEO, retrato SVG desenhado — cabelo longo ondulado
  castanho com mechas loiras bem visíveis, óculos, kimono floral claro, top vermelho), do Sidney,
  de clientes e da equipe; objetivo, recompensa e progresso salvo, sem
  travar o gameplay (dá pra fechar e voltar).
- **Chefes de evento**: auditoria final e quebra catastrófica (após a
  Planta Fernanda Care ou reputação 4/5; automáticos a cada ~12 min ou pelo
  botão "Enfrentar agora"), barra de vida/fases no HUD, produção reduzida
  por fase, dano vendendo/consertando/resolvendo puzzle/entregando
  contrato, recompensa grande + drops; expirar multa e derruba reputação.
- **Mapa da cidade** (botão no menu Contratos): clínica parceira (vender
  carregado com bônus, veículo aumenta), fornecedor (encher a mochila de
  componentes pagando, desconto na primavera) e banco (negociar juros ou
  pegar empréstimo), integrados a contratos/pedido urgente/economia.
- **Estações do ano suecas** pela data real (`estadoVisual.estacao`):
  verão demanda +8%, inverno entregas manuais −15% e demanda −3%,
  primavera fornecedor −20% no mapa, outono neutro.
- **Escritório da Fernanda — troféus** (menu Missões): prateleira de conquistas +
  12 colecionáveis acháveis (chave do galpão, foto da Ravena, miniatura da
  van, crachá de gerente sênior...).
- **Longevidade**: 6 fases após a Planta Fernanda Care (tabela acima),
  melhorias endgame (laboratório, linha da Planta 2, logística, automação
  do campus), 3 tiers novos de contrato (rede hospitalar, saúde pública,
  Global Care) e 3 de P&D (sensor inteligente, plataforma de dados, linha
  hospitalar, até x7,2). **Meta sempre visível** no HUD (próxima obra e
  quanto falta). Prestígio com bônus que mudam o jogo: 1º −10% nas obras,
  2º começa com eletricista+mecânico, 3º offline até 12h, 4º −20% nas
  obras + mochila/botas de largada; chips com teto de 25 por prestígio.
  Simulação de economia (renda teórica no teto, sem quebras): cada fase
  nova leva ~11–68 min só de renda teórica crescente; com quebras, custos
  e o jogador real, e maxando melhorias endgame/prestígios, são dezenas de
  horas de idle — curva crescente, sem parede morta.
- **Áudio refeito** (WebAudio): pop macio ao pegar, moedinhas ao vender,
  martelada abafada + brilho ao construir, arpejo em conquista/promoção,
  tick de menu, erro grave gentil, alarme discreto; volume baixo, envelope
  suave, filtro passa-baixas, variação de pitch, throttle por tipo, máx. 6
  vozes, nada antes da primeira interação. Ambiente de fábrica opcional
  (ruído filtrado + hum bem baixinho) com toggle próprio, desligado por
  padrão. Sem onda quadrada estridente.
- **Polimento**: transições com easing, botão pressionado, item comprável
  pulsando discreto, números flutuantes, barra de XP animada, sombras
  suaves nos cards, paleta rosa/roxo coesa; **acessibilidade** persistida
  (tamanho de fonte, reduzir animações, modo daltonismo) e respeito a
  `prefers-reduced-motion`. **Modo foto** no Config esconde HUD/menus e
  tenta baixar o canvas (ver `Cena3D.capturarFoto`).
- **Ranking online: futuro** — precisa de servidor (contas, anti-cheat e
  sincronização); não implementado na v8 de propósito.
- Assets `?v=8`, cache `usina-automacao-v8`, CSS crítico inline mantido,
  ícones SVG de tamanho fixo e **zero emojis** (inclusive os relógios que
  restavam em toasts/fila de OS).

## v9 — remodelagem visual semi-realista (interface tycoon moderna)
- **Só visual, jogabilidade intacta**: economia, construções, OS, RPG,
  história, contratos, puzzles e contrato com a cena 3D sem mudança.
  A cena 3D semi-realista acompanha em `cena3d.js` (outro agente).
- **HUD de vidro escuro saturado**: gradiente roxo profundo com brilho
  superior (inset highlight), borda rosa/roxo mais viva, sombra externa
  e halo neon contido; chips de alerta/meta/evento no mesmo material,
  cada um com sua cor de borda. Texto sempre por cima do vidro, nada
  cobre texto (sem overlays/pseudo-elementos sobre o conteúdo).
- **Menu com profundidade**: barra de vidro escuro com borda rosa,
  botões em gradiente com "lábio" inferior (sombra 3D), ícone SVG com
  drop-shadow, estado ativo rosa/roxo saturado com brilho, badge de OS
  com contorno e sombra; pressionar afunda o botão (translateY).
- **Joystick e zoom polidos**: base com anéis concêntricos e marcas
  cardinais em gradiente, bolinha glossy rosa/roxo com brilho e sombra;
  botões de zoom de vidro ciano/roxo com profundidade, mesmo tamanho.
- **Painéis e cards ricos**: folha do painel em vidro escuro com borda
  rosa e sombra, topo fixo translúcido, categorias com linha gradiente,
  cards com gradiente/sombra interna, tiles de ícone saturados,
  botões de compra/ação com lábio 3D e brilho, barras de progresso
  glossy, popups/diálogo/toast/mapa no mesmo material.
- **Responsivo mantido**: retrato com menu no rodapé e paisagem com
  menu lateral (compacto em paisagem baixa), safe-areas respeitadas,
  HUD em fluxo sem sobreposição; modo daltonismo, fonte maior, reduzir
  animações e `prefers-reduced-motion` continuam valendo por cima.
- Assets `?v=9`, cache `usina-automacao-v9`, CSS crítico inline mantido
  (já no material v9, mesma geometria), ícones SVG de tamanho fixo em
  px e **zero emojis**. Save v9 migrando da v8/v6/v5 sem perder nada.

### Animações v9

Personagens andam/correm com balanço de braços e pernas, respiram no
idle, acenam, gesticulam ao falar, consertam com ferramenta e fazem
gestos de pegar/entregar/comemorar com easing. Fernanda gesticula ao
conversar; Ravena trota em diagonal, abana o rabo e dorme respirando.
Robôs articulados, esteiras com produtos/roletes, empilhadeira e AGV
com rodas girando, van com suspensão/esterço, árvores e nuvens em
movimento, obra subindo com assentamento elástico, baú abrindo a tampa
com gemas e partículas, level-up com salto e explosão de partículas.
Menus/painéis têm transições suaves e respeitam redução de animações.
