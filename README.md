# 🏭 Usina de Automação 3D

Jogo idle 3D do Sidney: você é o operador de capacete andando pela fábrica.
Começa pegando peça na mão e vendendo no balcão; termina com esteiras,
robôs, caminhão e PLC automatizando tudo.

## Como joga (v3)
- **Ande** com o joystick na tela (celular) ou **WASD/setas** (PC). A câmera segue você.
- Peças douradas (engrenagens) surgem nas estações. **Ande por cima pra pegar** —
  elas empilham na sua cabeça. Capacidade inicial: 3.
- **Leve até o balcão verde de VENDA** pra vender tudo por grana (R$).
- Com a grana, abra **🛠️ Evoluções** e compre. Cada compra aparece animada em 3D:
  - 🎒 Mochila maior (+3 de capacidade) · 🥾 Botas rápidas · 🔧 Ferramentas boas (peça vale mais)
  - 🎢 **Esteira**: caixas andam sozinhas da Estação 1 até a venda
  - 🤖 **Robô coletor**: pega peça e vende sozinho (até 3 robôs visíveis; depois ficam mais rápidos)
  - 🦾 **Robô soldador**: braço articulado soldando com faísca, renda automática
  - 🏭 **Segunda estação**: dobro de peças no chão
  - 🚚 **Caminhão**: entrega lote de 10 peças a cada viagem
  - 🧠 **PLC**: coordena tudo, automação rende 50% mais por nível
  - 🏢 **Fábrica Scania**: planta inteira com chaminés e renda pesada
- O que ainda não foi comprado aparece como holograma na fábrica, pra você ver onde vai ficar.
- **Idle de verdade**: automações geram grana mesmo com você parado — e com o jogo
  fechado, até **8h** de produção offline (popup ao voltar).
- HUD: grana, carregando x/capacidade, produção em R$/min. Botão de evoluções
  pulsa dourado quando dá pra comprar algo.
- Progresso salvo automaticamente no aparelho (`localStorage`, chave `usina-automacao-v3`).
  **Save novo na v3**: o progresso do idle de clicar (v1/v2) não é migrado — começa do zero,
  porque o gameplay mudou completamente.
- Som (toggle na loja), vibração ao pegar/vender/comprar.
- Se o Three.js (CDN unpkg three@0.149.0) ou o WebGL falhar, aparece uma mensagem
  clara com botão de tentar de novo (sem 3D não há jogo nesta versão).

## Arquivos
`index.html`, `style.css`, `app.js` (economia, loja, controles, save),
`cena3d.js` (mundo 3D: personagem, peças, esteira, robôs, caminhão, PLC, Scania),
`manifest.webmanifest`, `sw.js` (network-first, cache `usina-automacao-v3`).
Publicar igual aos outros apps: repo público no GitHub + Pages. Falta o `image.png`
(ícone) subir pelo Sidney, pois o conector não sobe binário.
