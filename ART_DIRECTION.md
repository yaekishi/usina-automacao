# Fernanda Care — Art Direction

> Fase 0 · 2026-12-30 · Direção vigente: **cartoon 3D vibrante premium** (v11).
> Assets e produção: [ASSET_PIPELINE.md](ASSET_PIPELINE.md) ·
> Arquitetura: [GAME_ARCHITECTURE.md](GAME_ARCHITECTURE.md)

## 1. Referência de qualidade — sem cópia

A régua de qualidade é a de jogos mobile cartoon de arena bem produzidos
(Brawl Stars citado pelo Sidney como **inspiração de acabamento**): cores
saturadas e harmoniosas, silhuetas legíveis a distância, personagens
expressivos, UI chunky e suculenta, tudo com cara de brinquedo premium.
**Nada é copiado**: nenhum personagem, cenário, ícone, fonte ou asset de
terceiro entra no jogo. A identidade é própria — fábrica-miniatura de
equipamentos de fisioterapia pélvica, Fernanda CEO, Sidney gerente de
manutenção e operações, Ravena mascote — desenhada do zero em código
(procedural) e, no futuro, em modelos originais.

Histórico que vira regra: o neon rosa/roxo (v8/v9) e o "medical tech
premium" pálido/bege (v10) foram **rejeitados**. Não voltar para visual
lavado, bege dominante, vidro fosco pálido ou cinza corporativo. Mudança
visual grande só com referência aprovada pelo Sidney antes de publicar.

## 2. Pilares visuais

1. **Fábrica-miniatura**: o terreno 64×44 é um diorama — construções com
   telhados coloridos, letreiros, pisos por zona, árvores de copas redondas
   em camadas, nuvens fofas, rua com carros. Crescer obra a obra tem que ser
   visível de longe.
2. **Personagem-personagem**: gente chibi (cabeça grande, olhos enormes e
   brilhantes, bochechas rosas) e robôs com rosto (visor, olhos que piscam,
   antena). Máquina sem "cara" só quando for estrutura (galpão, sala limpa).
3. **Cor com função**: cada zona/sistema tem cor própria e consistente
   (produção, expedição, escritório, especialidades da equipe, raridades).
   Cor nunca é o único sinal — ícone, forma e texto acompanham
   (daltonismo).
4. **UI de jogo, não de app bancário**: pílulas saturadas, borda grossa
   tinta azul-marinho, sombra dura deslocada sem blur, botão com "lábio" 3D
   que afunda ao apertar, números grandes e redondos.
5. **Nada cobre texto**: HUD, setas, hologramas e decorações nunca ficam por
   cima de texto nem de alvo de toque. Regra absoluta do Sidney.

## 3. Paleta oficial (extraída da v11 vigente)

### Tinta e superfícies (UI)

| Nome | Hex | Uso |
|---|---|---|
| Tinta | `#15264D` | Bordas, texto, sombra dura |
| Tinta 2 | `#22386B` | Fundo de menu/barras |
| Texto | `#1B2C55` | Texto principal sobre claro |
| Muted | `#4A5B84` | Texto secundário |
| Creme | `#FFF7E6` | Fundo de painéis (acento quente, nunca dominante lavado) |
| Papel | `#FFFFFF` | Cards internos |

### Cores vibrantes (UI e mundo compartilham a mesma família)

| Nome | Hex | Escuro (fim de gradiente) | Uso principal |
|---|---|---|---|
| Céu | `#22A8F2` | `#0E7FD6` | Carregando, equipe, céu |
| Coral | `#FF5A5F` | `#E83A46` | Alerta, quebra, badge |
| Laranja | `#FF8A1E` | `#F26B0A` | Construir, mecânica |
| Ouro | `#FFC21C` | `#F59E0B` | Grana, upgrades, elétrica |
| Verde | `#22C55E` | `#12A150` | Produção/min, missões, grama viva |
| Teal | `#00BFA6` | `#00957F` | Contratos, expedição |
| Roxo | `#7C4DFF` | `#5E35D6` | Config, software, épico |
| Rosa | `#FF4FA3` | `#E02E86` | Você (Sidney), Ravena (coleira) |

### Mundo 3D (cena v11)

- Céu azul saturado (gradiente aprox. `#1E9BF0 → #4FC3F7`), fog azul claro
  `#AEE3FF` distante; noite vira azul-marinho rico, nunca preto lavado.
- Grama verde viva (família `#4FC93F`/`#58CC02`), pisos coloridos por zona
  (produção, doca, expedição teal, estacionamento, rua), creme quente
  `#FFF3D6` só como acento (kimono, paredes).
- Acentos de máquina: coral `#F8654B`, laranja `#F79034`, dourado `#FFC21C`,
  teal `#00BFA6`, azul `#2979FF`, roxo `#7C4DFF`. Pele pêssego saturada,
  loiro dourado, cargo bege como peça de figurino (não como paleta).
- Contorno/sombra do mundo em azul-marinho profundo (família `#123A4A`),
  coerente com a tinta da UI.

Regras de cor: saturação alta e harmoniosa; gradiente sempre do claro para o
escuro da mesma família; branco só como brilho/papel; cinza só em metal
pontual e asfalto, nunca como cor dominante de tela.

## 4. Silhuetas e proporções

- **Personagens chibi**: cabeça ≈ 40–45% da altura total, corpo curto e
  arredondado, membros grossos e curtos, mãos/mitten simples, olhos grandes
  com brilho branco, bochechas rosas, boca simples expressiva. Leitura da
  silhueta a 10 m no celular é o teste: se não dá para dizer quem é, refazer.
- **Robôs-personagem**: corpo arredondado (cápsula/esfera achatada), visor
  escuro com olhos luminosos que piscam, antena com ponta colorida, braços
  articulados simples, base com rodas ou pedestal. Cada robô da linha
  (solda, montagem, embalagem) tem cor e acessório próprios.
- **Máquinas**: formas grandes e simples (caixas de cantos arredondados,
  cilindros, toros), um elemento "herói" por máquina (bobina, braço, visor,
  esteira viva), letreiro/ícone legível. Nada de detalhe fino que some no
  celular.
- **Construções**: miniatura com telhado colorido, porta/janelas grandes,
  letreiro "Fernanda Care" e da ala; holograma da próxima obra translúcido
  com placa "PRÓXIMA OBRA" sem cobrir o caminho do jogador.
- **Vegetação/ambiente**: árvores de copas esféricas em 2–3 camadas, arbustos
  e flores instanciados, nuvens fofas agrupadas, montanhas/colinas suaves ao
  fundo se o enquadramento pedir.

## 5. Identidades (não descaracterizar)

- **Fernanda (CEO)**: cabelo longo ondulado castanho com mechas loiras bem
  visíveis, óculos, kimono floral claro, top vermelho, calça cargo bege.
  Retrato SVG dos diálogos segue a mesma descrição. Ela decide: escritório,
  missões de história e evoluções do Sidney acontecem com ela.
- **Sidney (jogador)**: gerente de manutenção e operações — capacete amarelo,
  colete laranja, equipamentos visíveis no corpo conforme o nível (mochila,
  botas, luvas, capacete com lanterna, exoesqueleto, patinete, uniforme de
  gerente sênior, van/caminhão).
- **Ravena (mascote)**: Bully cinza-azulada, peito branco, coleira rosa;
  trota em diagonal, abana o rabo, dorme respirando. Carinho = bônus.
- **Equipe por especialidade** (cor + acessório, nunca só cor):
  eletricista = amarelo/azul + ferramenta elétrica; mecânico = laranja +
  chave; programador de automação = roxo/teal + tablet. Grau e equipamentos
  aparecem no corpo (ferramentas, tablet, EPI, maleta, patinete).
- **Raridades**: comum (neutro), raro (azul), épico (roxo), lendário
  (dourado com brilho) — sempre com nome escrito junto da cor.

## 6. Materiais e luz

- **Materiais limpos e saturados, leve brilho**: `MeshStandardMaterial` com
  roughness baixa/média e metal ≈ 0 (metal escurece o cartoon); superfícies
  emissivas pontuais para visores, luzes e hologramas
  (`MeshBasicMaterial`/aditivo com parcimônia). Sem textura de ruído, sem
  sujeira realista: o mundo é brinquedo limpo. Placas e letreiros via
  `CanvasTexture` desenhada em código (texto nítido, fundo da paleta).
- **Contorno**: não usar inverted-hull em tudo (custo e sujeira visual);
  o "desenho" vem de trim escuro modelado (bordas, solas, visores), sombra
  dura na UI e contraste de cor no mundo. Outline seletivo só se um asset
  futuro pedir e a performance (Fase 14) permitir.
- **Luz cartoon quente**: sol direcional quente forte (`#FFE0B2`), hemisphere
  céu azul/grama verde, ambiente azul claro contido, pontos de luz locais
  quentes (escritório, lanterna do capacete). **Pipeline de cor (Fase A
  v13, decisão explícita)**: Three r149 pinado, `NoToneMapping`,
  exposição 1,0 e saída linear explícita — as cores hex são autorais/
  display-referred e foram validadas assim; ACES pastelava o cartoon
  (v12) e ligar sRGB sem converter a cor autoral lavaria a cena.
  Migração p/ sRGB+ACES exige conversão de cor + A/B no aparelho.
  Famílias de material: lit (Standard, mundo), display/emissivo
  (telas/LEDs/letreiros, legibilidade manda) e VFX transparente
  (feixes/anéís/partículas/céu). Sombras nítidas e suaves (PCFSoft) acompanhando a área de
  ação; sombra é leitura de posição, não drama.
- **Dia/noite e estações**: ciclo dia→tarde→noite muda luz e céu sem lavar a
  paleta; estações suecas tingem ambiente (inverno claro e azulado, verão
  verde vivo) mantendo saturação.

## 7. UI e tipografia

- **Tipografia**: pilha arredondada do sistema
  (`ui-rounded, "SF Pro Rounded", -apple-system, "Segoe UI", system-ui…`),
  pesos 800/900 em HUD e botões, números tabulares grandes. Sem webfont
  externa (canal texto + performance + cache). Fonte maior é opção de
  acessibilidade persistida.
- **Componentes**: pílula de HUD por recurso (ouro = grana, céu =
  carregando, verde = produção/min), chips de alerta escuros, menu inferior
  (retrato) / lateral direita (paisagem) com um botão colorido por seção —
  Construir laranja, Equipe/OS céu, Você rosa, Contratos teal, Upgrades
  ouro, Missões verde, Config roxo — badge coral de OS, painel creme com
  borda tinta e sombra dura, cards com tile de ícone saturado, barra de
  progresso glossy, popup de recompensa comemorativo.
- **Ícones**: SVG próprios inline, traço `currentColor`, tamanho fixo em px
  (nunca esticam — lição da v6), **zero emojis** na interface. Ícone novo
  segue a grade 24×24 e o traço 2,4 arredondado dos existentes.
- **Movimento**: transições com easing suave/mola, botão que afunda, item
  comprável pulsando discreto, números flutuantes, barra de XP animada.
  Tudo respeita "reduzir animações" e `prefers-reduced-motion`.
- **Acessibilidade visual**: contraste texto/fundo sempre alto (branco sobre
  cor saturada com sombra de texto, ou tinta sobre creme/ouro), modo
  daltonismo reforça ícone/texto, alvo de toque generoso, safe-areas do
  iPhone respeitadas em retrato e paisagem.

## 8. O que não fazer

- Copiar personagem, cenário, UI ou asset de Brawl Stars ou de qualquer
  jogo — inspiração é de **qualidade**, não de conteúdo.
- Voltar ao pálido/bege/vidro fosco (v10) ou ao neon rosa/roxo dominante
  (v8/v9) sem aprovação explícita do Sidney.
- Realismo: PBR sujo, textura fotográfica, proporção humana realista,
  iluminação dramática escura.
- Detalhe que só aparece em zoom de PC; o jogo é julgado no iPhone, em
  retrato e paisagem, com o HUD por cima das bordas.
- Emoji como ícone, fonte externa, imagem binária nova sem canal de upload.
