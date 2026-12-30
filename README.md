# Fernanda Care — Usina de Automação 3D (v6)

Jogo idle 3D do Sidney, homenagem à Fernanda: você começa num **terreno
vazio** com uma bancada manual e constrói, obra por obra, a **Fernanda Care**
— fábrica de equipamentos de fisioterapia pélvica (dispositivos de
biofeedback/eletroestimulação e acessórios) para clínicas parceiras.
Tom respeitoso e profissional, visual rosa/roxo suave com neon.

**Save v6** (`localStorage`, chave `usina-automacao-v6`). Se só existir o
save da v5 (`usina-automacao-v5`), ele **migra automaticamente sem perder
progresso**: grana, construções e melhorias ficam; os manutentores antigos
ganham especialidade em rodízio (elétrica, mecânica, software) e grau mínimo
conforme o antigo treinamento; as contagens viram
`niveis.eletricista/mecanico/programador`. Reset volta ao terreno vazio.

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

A **interface é por menus discretos**: Construir, Equipe/OS, Contratos,
Upgrades, Missões e Config — barra no rodapé no retrato e lateral direita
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
  manutentores: [{especialidade: 'eletrica'|'mecanica'|'software', grau: 0..4}],
  ordensServico: [{numero, maquinaId, tipo, prioridade, responsavelIndice}]}`
  (`chapas` = componentes; `ordensServico` só as abertas, `responsavelIndice`
  é índice em `manutentores` ou `null`; `niveis` inclui
  `eletricista/mecanico/programador`, `manutentorTotal` e o legado
  `manutentorSenior` = maior grau da equipe).
- Opcionais chamados se existirem: `Cena3D.eventoVisual(tipo, ativo)`
  (pedido urgente e eventos aleatórios) e `Cena3D.puzzleResolvido(bool)`.

## Arquivos
`index.html`, `style.css` (rosa/roxo + neon), `app.js` (economia, loja,
HUD, missões/recompensas, contratos, P&D, marketing, banco, eventos,
puzzles, menus/painéis, ícones SVG, save v6 com migração do v5), `cena3d.js` (mundo 3D), `manifest.webmanifest`,
`sw.js` (network-first, cache `usina-automacao-v6`).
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
