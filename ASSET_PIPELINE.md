# Fernanda Care — Asset Pipeline

> Fase 0 · 2026-12-30 · Como os assets nascem hoje, como nascerão com GLB,
> e o catálogo completo. Direção visual: [ART_DIRECTION.md](ART_DIRECTION.md) ·
> Arquitetura: [GAME_ARCHITECTURE.md](GAME_ARCHITECTURE.md)

## 1. Realidade do canal (o pipeline que existe de verdade)

- **Deploy**: GitHub Pages estático, repo `yaekishi/usina-automacao`, sem
  build server. O que sobe é o que roda.
- **Conector GitHub só sobe texto**: `.glb`, `.png`, `.mp3` e qualquer
  binário **não sobem** por esse canal. É por isso que o `image.png` do
  manifest não está na pasta e que **não existe nenhum asset binário no
  jogo hoje** — tudo é código (geometria procedural, `CanvasTexture`, SVG
  inline, áudio sintetizado).
- **Blender não existe no ambiente** (`which blender` vazio, verificado em
  2026-12-30). Modelar em Blender hoje é impossível neste fluxo; o pipeline
  abaixo fica **documentado e pronto** para quando houver Blender + canal
  binário (upload manual do Sidney pelo GitHub web, por exemplo).
- **Node v24.22.1 disponível** localmente: serve para testes, validação de
  catálogo e scripts de conferência — não gera o deploy.

Conclusão honesta: **geometria procedural caprichada é o asset oficial
interino**, não um quebra-galho envergonhado. O rebuild investe em helpers
de formas arredondadas, materiais/paleta compartilhados e fábrica de
personagens/máquinas parametrizada. GLB entra depois, asset a asset, atrás
da mesma interface — sem reescrever a cena e sem bloquear nenhuma fase.

## 2. Interface de assets (procedural hoje, GLB amanhã)

A cena nunca constrói asset "na mão" espalhado pelo código; ela pede ao
registro:

```js
// src/assets/catalogo.js — definição (espelho deste documento)
// src/assets/procedural.js — implementação atual (código)
// src/assets/glb.js — implementação futura (GLTFLoader + cache)
const obj = await assets.obter('maquina_injetora', { nivel, raridade });
```

- Cada asset tem **nome estável** no catálogo (§5), categoria, escala e pivô
  definidos **antes** de existir em qualquer formato. Trocar procedural →
  GLB é trocar a implementação daquele nome, mantendo escala/pivô/colisor.
- Variações por estado (nível de melhoria, raridade, quebrado, construindo)
  são parâmetros, não assets separados — no procedural são cor/acessório/
  animação; no GLB serão materiais/morphs/clipes nomeados.
- Fallback obrigatório: asset desconhecido ou que falhar ao carregar vira
  placeholder bonito da paleta (como hoje a construção desconhecida ganha
  prédio genérico com placa) — nunca buraco invisível nem tela preta.

## 3. Convenções (valem para procedural e para o futuro GLB)

- **Unidade**: 1 unidade Three.js = 1 metro. Terreno atual: 64×44.
  Personagem chibi adulto: ~1,35–1,5 u de altura visual (cabeça grande);
  porta de galpão ~2,2 u; máquina de linha 1,2–2,0 u; construção 4–10 u de
  largura. Escala final de cada item está no catálogo e deve ser conferida
  contra câmera/colisão atuais antes de modelar qualquer GLB.
- **Pivô**: centro da base no chão (y=0 no piso), frente voltada para +Z,
  salvo veículo/personagem (frente +Z, pivô entre os pés/rodas).
- **Nome**: `FC_<categoria>_<nome>_<variante>_vNN` para arquivo GLB futuro
  (ex.: `FC_maquina_injetora_base_v01.glb`); no código, o nome do catálogo
  em `snake_case` (`maquina_injetora`). Nome de catálogo nunca muda depois
  de publicado; versão sobe no sufixo do arquivo.
- **Materiais**: paleta da [ART_DIRECTION.md](ART_DIRECTION.md), roughness
  baixa/média, metal ≈ 0, emissivo só em visor/luz/holograma. No GLB:
  materiais nomeados pela paleta (`FC_ceu`, `FC_tinta`, `FC_ouro`…) para
  remapear para os materiais compartilhados da cena e não duplicar shader.
- **Texturas**: hoje só `CanvasTexture` (placas/letreiros desenhados em
  código). No GLB futuro: atlas único por categoria, 512×512 (props) a
  1024×1024 (construções/personagens-herói), sem textura fotográfica;
  KTX2/Draco dependem de transcoder/decoder binário (wasm) — **fora** até
  haver canal binário; GLB sem compressão pesada primeiro, geometria enxuta
  na origem.
- **Animação**: hoje procedural por código (andar, acenar, consertar,
  piscar, obra subindo com easing). No GLB: clipes nomeados em inglês
  simples (`idle`, `walk`, `work`, `celebrate`, `broken`) com loop limpo;
  a cena continua dona do estado, o clipe só executa.
- **Colisor**: todo asset físico declara AABB (largura × profundidade) no
  catálogo; a cena usa o mesmo colisor no procedural e no GLB.

### Orçamento (alvo da Fase 14; medir antes de apertar)

| Categoria | Triângulos/asset | Observação |
|---|---:|---|
| Personagem | ≤ 8 mil | Sidney/Fernanda no teto; NPC comum ≤ 5 mil |
| Máquina | ≤ 10 mil | Robô-personagem conta como personagem + máquina |
| Construção | ≤ 20 mil | Estática: candidata a merge |
| Prop | ≤ 2 mil | Repetidos viram `InstancedMesh` |
| Ambiente | instanciado | Árvores/flores/caixas: 1 draw call por tipo |

Draw calls e FPS são medidos na planta completa no aparelho (Fase 14);
orçamento sem medição é chute — estes números são teto de produção, não
promessa de performance.

## 4. Pipeline Blender-ready (quando houver Blender + canal binário)

1. **Brief pelo catálogo**: nome, categoria, escala, pivô, paleta, estados
   (normal/quebrado/níveis), colisor e orçamento de triângulos — tudo já
   está na §5; modelar sem brief é retrabalho.
2. **Modelagem** no Blender com as proporções da ART_DIRECTION (chibi,
   formas arredondadas, silhueta legível), origem no pivô combinado,
   escala aplicada (1 u = 1 m), frente +Z.
3. **Materiais nomeados pela paleta**; UV só onde houver atlas; sem textura
   fotográfica.
4. **Rig/clipes** apenas onde o catálogo pede (personagens, robôs, Ravena);
   máquina estática não ganha esqueleto à toa.
5. **Export GLB** (glTF binário), um asset por arquivo, nome
   `FC_<categoria>_<nome>_<variante>_vNN.glb`; conferir no visualizador
   (escala, pivô, materiais, clipes) antes de subir.
6. **Upload pelo canal binário disponível** (manual/GitHub web); o conector
   de texto continua cuidando do código que referencia o arquivo.
7. **Ativação asset a asset**: registrar no `catalogo.js` a fonte GLB
   daquele nome, manter o procedural como fallback, comparar lado a lado no
   aparelho, só então marcar o item como GLB no catálogo.
8. **Fonte `.blend`** guardada fora do repo de Pages (é binário e pesado);
   o repo recebe só o GLB final e o registro no catálogo.

Enquanto 1–8 não forem possíveis, o passo equivalente é melhorar o
procedural do item (forma, material, animação) — o catálogo marca o status
real de cada um sem fingir que GLB existe.

## 5. Catálogo de assets

Status: **PROC** = procedural implementado na v11 · **PROC+** = procedural
existe, rebuild deve caprichar/portar · **GLB-ready** = especificado aqui,
aguardando canal binário · nenhum item é GLB hoje.
Fonte: `cena3d.js` (procedural atual) salvo indicação contrária.
Otimização: **INST** instancing · **MERGE** fundir estático · **MAT**
material compartilhado · **LOD** só se a Fase 14 pedir.

### Personagens

| Nome | Categoria | Escala aprox. | Propósito | Fonte | Otimização | Status |
|---|---|---|---|---|---|---|
| `personagem_sidney` | personagem-herói | 1,45 u | Jogador; equipamentos por nível visíveis | cena3d.js | MAT | PROC+ / GLB-ready |
| `personagem_fernanda` | personagem-herói | 1,45 u | CEO; NPC do escritório e diálogos | cena3d.js | MAT | PROC+ / GLB-ready |
| `mascote_ravena` | mascote | 0,55 u | Bônus de carinho; dorme/trota | cena3d.js | MAT | PROC+ / GLB-ready |
| `npc_operador` | NPC | 1,4 u | Operadores da linha (pool) | cena3d.js | INST/MAT | PROC |
| `npc_eletricista` | NPC equipe | 1,4 u | OS elétrica; amarelo/azul | cena3d.js | MAT | PROC |
| `npc_mecanico` | NPC equipe | 1,4 u | OS mecânica; laranja | cena3d.js | MAT | PROC |
| `npc_programador` | NPC equipe | 1,4 u | OS software; roxo/teal + tablet | cena3d.js | MAT | PROC |
| `npc_cliente` | NPC | 1,4 u | Clientes na recepção/expedição | cena3d.js | INST/MAT | PROC |
| `retrato_fernanda_svg` | UI | 72 px | Avatar dos diálogos de história | app.js/index | — | PROC |
| `retrato_sidney_svg` | UI | 72 px | Avatar em diálogos/menus | app.js | — | PROC+ |

### Construções (19, na ordem do jogo) e máquinas

| Nome | Categoria | Escala aprox. | Propósito | Fonte | Otimização | Status |
|---|---|---|---|---|---|---|
| `prop_bancada_manual` | máquina inicial | 1,6 u larg. | Fase 0: montar acessório | cena3d.js | MAT | PROC |
| `prop_pilha_componentes` | prop | 1,2 u | Pegar componentes do fornecedor | cena3d.js | INST | PROC |
| `prop_mesa_venda` | prop | 1,4 u | Vender pra clínica (início) | cena3d.js | MAT | PROC |
| `construcao_galpao` | construção | 10 u | Obra 1; sai do terreno vazio | cena3d.js | MERGE/MAT | PROC+ / GLB-ready |
| `maquina_injetora` | máquina | 2,0 u | Silicone médico; produto +35% | cena3d.js | MAT | PROC+ / GLB-ready |
| `maquina_esteira` | máquina | linha | Liga etapas; produtos/roletes animados | cena3d.js | INST/MAT | PROC |
| `maquina_alimentador` | máquina | 1,6 u | Produção automática com a esteira | cena3d.js | MAT | PROC |
| `robo_solda_placa` | robô-personagem | 1,6 u | Placa eletrônica; olhos que piscam | cena3d.js | MAT | PROC+ / GLB-ready |
| `construcao_sala_limpa` | construção | 6 u | Refugo 12% → 6% | cena3d.js | MERGE/MAT | PROC |
| `robo_montagem` | robô-personagem | 1,6 u | Montagem precisa | cena3d.js | MAT | PROC+ / GLB-ready |
| `maquina_testes` | máquina | 2,0 u | Testes/calibração; gráfico biofeedback | cena3d.js | MAT | PROC |
| `robo_embalagem` | robô-personagem | 1,6 u | Embalagem; captura venda | cena3d.js | MAT | PROC+ / GLB-ready |
| `veiculo_agv` | veículo | 1,2 u | Lotes de 5 pra expedição | cena3d.js | MAT | PROC |
| `construcao_expansao` | construção | 12 u | Linha +40%; libera PLC | cena3d.js | MERGE/MAT | PROC |
| `construcao_linha_completa` | construção | 14 u | Valor do produto dobra | cena3d.js | MERGE/MAT | PROC |
| `construcao_fernanda_care` | construção-herói | 16 u | Planta principal; letreiro | cena3d.js | MERGE/MAT | PROC+ / GLB-ready |
| `construcao_centro_pd` | construção | 10 u | P&D endgame | cena3d.js | MERGE/MAT | PROC |
| `construcao_planta2` | construção | 14 u | Segunda planta | cena3d.js | MERGE/MAT | PROC |
| `construcao_centro_exportacao` | construção | 12 u | Exportação | cena3d.js | MERGE/MAT | PROC |
| `construcao_planta3` | construção | 14 u | Escala industrial | cena3d.js | MERGE/MAT | PROC |
| `construcao_campus` | construção | 16 u | Campus + clínica-escola | cena3d.js | MERGE/MAT | PROC |
| `construcao_hub_global` | construção-herói | 18 u | Topo da curva | cena3d.js | MERGE/MAT | PROC+ / GLB-ready |
| `construcao_generica` | fallback | 8 u | Prédio com placa p/ id desconhecido | cena3d.js | MAT | PROC |
| `efeito_holograma_obra` | efeito | footprint da obra | "PRÓXIMA OBRA" translúcido | cena3d.js | MAT | PROC |
| `efeito_obra_animada` | efeito | footprint da obra | Construção subindo ~1,2 s | cena3d.js | — | PROC |

### Escritório, veículos e props de sistema

| Nome | Categoria | Escala aprox. | Propósito | Fonte | Otimização | Status |
|---|---|---|---|---|---|---|
| `escritorio_fernanda` | construção | 6–10 u (nível 0–4) | Evoluções do Sidney; troféus | cena3d.js | MERGE/MAT | PROC+ |
| `veiculo_empilhadeira` | veículo | 1,8 u | Ambiente/expedição; rodas giram | cena3d.js | MAT | PROC |
| `veiculo_van` | veículo | 3,2 u | Equipamento do Sidney nível 1 | cena3d.js | MAT | PROC |
| `veiculo_caminhao` | veículo | 4,5 u | Equipamento do Sidney nível 2 | cena3d.js | MAT | PROC |
| `veiculo_carro_rua` | veículo ambiente | 3,0 u | Tráfego da rua | cena3d.js | INST/MAT | PROC |
| `prop_bau` | prop interativo | 0,9 u | Baús de marco; tampa + gemas | cena3d.js | MAT | PROC |
| `prop_caixas_produto` | prop | 0,5 u | Pilhas de produto/componente | cena3d.js | INST | PROC |
| `prop_painel_solar` | prop | 2,0 u | Melhoria de energia | cena3d.js | INST/MAT | PROC |
| `prop_gerador_nobreak` | prop | 1,4 u | Preventivos de energia | cena3d.js | MAT | PROC |
| `prop_para_raios_sprinklers` | prop | — | Preventivos de evento | cena3d.js | MAT | PROC |
| `prop_cortina_luz` | prop | 2,2 u | Scanner de segurança dos robôs | cena3d.js | MAT | PROC |
| `prop_painel_plc` | prop | 1,2 u | PLC pós-expansão (IHM) | cena3d.js | MAT | PROC |
| `prop_portao` | prop | 3,0 u | Portões que abrem | cena3d.js | MAT | PROC |
| `prop_placas_letreiros` | textura canvas | vários | Nomes de alas/zonas | cena3d.js | MAT | PROC |

### Ambiente

| Nome | Categoria | Escala aprox. | Propósito | Fonte | Otimização | Status |
|---|---|---|---|---|---|---|
| `ambiente_terreno` | cenário | 64×44 u | Chão com zonas coloridas | cena3d.js | MERGE/MAT | PROC+ |
| `ambiente_rua_calcada` | cenário | faixa | Rua, calçada, estacionamento | cena3d.js | MERGE | PROC |
| `ambiente_arvore` | vegetação | 2,5–4 u | Copas redondas em camadas | cena3d.js | INST | PROC |
| `ambiente_arbusto_flor` | vegetação | 0,4 u | Flores já instanciadas | cena3d.js | INST | PROC |
| `ambiente_nuvem` | céu | 4–8 u | Nuvens fofas em movimento | cena3d.js | INST/MAT | PROC |
| `ambiente_ceu_dia_noite` | céu/luz | — | Gradiente, sol, noite azul-marinho | cena3d.js | — | PROC |
| `ambiente_estacoes` | céu/luz | — | Tint sueco por estação real | cena3d.js | — | PROC |
| `efeito_particulas` | efeito | — | Level-up, baú, poeira dourada, feedback | cena3d.js | Points | PROC |
| `efeito_numeros_flutuantes` | efeito/UI 3D | — | +R$ e feedback no mundo | cena3d.js/app.js | Sprite | PROC |
| `efeito_boss` | efeito | 3 u | Destaque do chefe de evento | cena3d.js | MAT | PROC |
| `efeito_eventos` | efeito | vários | Incêndio, tempestade, vazamento etc. | cena3d.js | MAT | PROC |

### UI e áudio (sem binário, por desenho)

| Nome | Categoria | Escala | Propósito | Fonte | Otimização | Status |
|---|---|---|---|---|---|---|
| `ui_icones_svg` | UI | 18–25 px | 96 ícones próprios, zero emoji | app.js/index | — | PROC |
| `ui_mapa_cidade_svg` | UI | painel | Clínica/fornecedor/banco | index.html | — | PROC |
| `ui_icone_pwa` | UI/binário | 512×512 | Ícone da PWA (`image.png`) | — | — | **AUSENTE** (canal binário) |
| `audio_sfx_sintetizados` | áudio | — | Pop, moeda, martelada, conquista… | app.js WebAudio | throttle/vozes | PROC |
| `audio_ambiente_fabrica` | áudio | — | Ruído filtrado + hum, opcional | app.js WebAudio | desligado padrão | PROC |

## 6. Manutenção do catálogo

- Asset novo entra no catálogo **antes** de entrar no código, com escala,
  pivô, colisor e orçamento preenchidos.
- Mudança de status (PROC → PROC caprichado → GLB) é registrada aqui e em
  [IMPLEMENTATION_STATUS.md](IMPLEMENTATION_STATUS.md) na mesma publicação.
- Nenhum item vira "GLB" no papel sem arquivo publicado e conferido no
  aparelho; enquanto isso, o status honesto é GLB-ready.
