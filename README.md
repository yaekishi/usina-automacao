# 🏭 Usina de Automação 3D

Jogo idle 3D do Sidney: você é o operador de capacete andando pela fábrica.
Agora a fábrica tem **motivo pra produzir**: uma cadeia produtiva completa,
igual linha de montagem de verdade.

## A cadeia produtiva (v4)
```
📦 Doca (chapas de aço) → 🏭 Prensa → 🦾 Robô de solda → 🎨 Robô de pintura
→ 🔧 Robô de montagem + 🔍 Scanner de qualidade → ⚙️ Peça pronta → 💰 Venda
```
- O caminhão do fornecedor entrega **chapas de aço** na doca. No início,
  **você** pega as chapas, carrega até a prensa (anel laranja) e alimenta a linha.
- A prensa estampa a carroceria, que anda pela linha: solda, pintura
  (sai colorida), montagem (ganha rodas) e inspeção a laser.
- No fim, a **peça pronta** aparece na saída: pegue e venda no balcão verde.
- Sem robô, cada posto é uma **bancada manual** (lenta, peça vale menos).
  O holograma mostra onde o robô industrial vai nascer.

## Robôs industriais
Braço articulado de verdade — base giratória, ombro, cotovelo, pulso e
ferramenta — trabalhando em cada posto:
- 🦾 **Robô de solda**: tocha com faísca soldando a carroceria (+35% no valor/peça)
- 🎨 **Robô de pintura**: pistola com spray colorido na cabine (+45%)
- 🤖 **Robô de montagem**: parafusadeira montando rodas e acabamento (+35%)
- 🧱 **Robô paletizador**: garra empilhando caixas no palete e despachando
- 🛒 **AGV**: veículo guiado levando paletes de até 5 peças pra venda

## Como joga
- **Ande** com o joystick na tela (celular) ou **WASD/setas** (PC). A câmera segue você.
- HUD: grana, chapas/peças carregando (▭ x/cap · ⚙️ x/cap), produção em R$/min
  e a **barra do fluxo** (Chapa → Prensa → Solda → Pintura → Qualidade → Peça → Venda),
  com o valor atual da peça. Etapa automatizada acende em verde.
- **🛠️ Evoluções** por categoria: 🚶 Você (mochila, botas, ferramentas) ·
  🏭 Cadeia produtiva (alimentador de chapas, prensa maior, robôs de
  solda/pintura/montagem, scanner) · 📦 Logística (esteira, paletizador,
  AGV, caminhão) · 🏢 Planta inteira (segunda linha, PLC, linha completa,
  Fábrica Scania). Cada compra aparece animada em 3D.
- **Valor da peça** sobe com a qualidade: solda, pintura, montagem e scanner
  somam bônus; linha completa dobra o valor.
- **Idle de verdade**: com alimentador + esteira/paletizador/AGV a fábrica
  produz e vende sozinha — e com o jogo fechado, até **8h** offline (popup ao voltar).
- Progresso salvo automaticamente (`localStorage`, chave `usina-automacao-v4`).
  **Save da v3 é migrado**: robô coletor vira paletizador, soldador vira robô
  de solda, e quem já tinha automação ganha o alimentador pra linha não parar.
- Som (toggle na loja), vibração ao pegar/entregar/vender/comprar.
- Se o Three.js (CDN unpkg three@0.149.0) ou o WebGL falhar, aparece uma
  mensagem clara com botão de tentar de novo.

## Arquivos
`index.html`, `style.css`, `app.js` (economia, loja, controles, save/migração),
`cena3d.js` (mundo 3D: cadeia produtiva, robôs industriais, AGV, esteira…),
`manifest.webmanifest`, `sw.js` (network-first, cache `usina-automacao-v4`).
Publicar igual aos outros apps: repo público no GitHub + Pages. Falta o
`image.png` (ícone) subir pelo Sidney, pois o conector não sobe binário.
