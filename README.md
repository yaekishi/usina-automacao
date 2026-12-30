# 🏭 Usina de Automação

Jogo idle/incremental do Sidney: do relé clicado na mão até a fábrica autônoma.

## Como joga
- Toque no relé grande pra produzir ⚡ (5% de chance de crítico x10).
- Compre geradores: Relé → Sensor → Contator → Inversor → PLC S7-1200 → IHM WinCC → Servo → Robô → Esteira inteligente → Linha de montagem → Fábrica Scania → IA preditiva → Fábrica autônoma. Custo sobe 1,15x por unidade.
- Upgrades: chave de fenda, multímetro, TIA Portal V20, Profinet, WinCC Unified, gêmeo digital.
- Produção offline até 8h, com popup ao voltar.
- Prestígio "Nova planta": reseta por chips (+10% produção cada, permanente).
- Conquistas, estatísticas, som (toggle), vibração, progresso salvo no aparelho.
- **Cena 3D (v2)**: fábrica neon em Three.js (CDN unpkg three@0.149.0) no topo — geradores comprados aparecem em 3D (relé com LED, sensor com feixe, PLC, IHM, robô articulado, esteira com caixas, Fábrica Scania com fumaça, IA, cúpula autônoma), faíscas ao clicar (explosão no crítico) e velocidade das animações proporcional à produção/s. Se o CDN falhar, o jogo continua jogável sem o 3D.

## Arquivos
`index.html`, `style.css`, `app.js`, `cena3d.js`, `manifest.webmanifest`, `sw.js` (network-first, cache v2).
Publicar igual aos outros apps: repo público no GitHub + Pages. Falta o `image.png` (ícone) subir pelo Sidney, pois o conector não sobe binário.
