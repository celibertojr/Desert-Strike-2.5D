# Guia Visual de Pixel Art

## Objetivo

Este guia define o padrão visual para migrar os principais assets do jogo de desenho em `canvas code` para `pixel art` real.

Escopo principal da migração:

- `soldier`
- `tank`
- `missileLauncher`
- `healthPack`
- `armamentPack`

Escopo que pode continuar procedural por enquanto:

- `bullet`
- `explosion`
- fumaça
- trilhas
- flashes e impactos

## Direção visual

O jogo deve usar uma linguagem de `pixel art militar/deserto` com leitura rápida, silhuetas fortes e bom contraste contra o terreno.

Características desejadas:

- câmera `top-down` com leve inclinação, coerente com a jogabilidade atual
- leitura imediata em movimento
- poucas cores por asset
- sombras curtas e escuras, sem realismo pesado
- formas compactas e militarizadas
- visual mais arcade do que simulação

Evitar:

- excesso de detalhe fino
- muitos tons intermediários
- gradientes suaves
- outlines pretos muito grossos em tudo
- sprites grandes demais para a escala de jogo

## Grid e escala

### Regra geral

- trabalhar em múltiplos de `8`
- desenhar com grid base consistente
- manter centro visual alinhado com o pivô do asset no jogo

### Tamanhos recomendados

- `soldier`: `24x24`
- `healthPack`: `24x24`
- `armamentPack`: `24x24`
- `tank`: `40x40`
- `missileLauncher`: `48x48`

### Canvas lógico por tipo

- `soldier`
  - sprite compacto
  - pode usar área útil real de `16x20` dentro do `24x24`

- `healthPack`
  - área útil de `18x18` dentro do `24x24`
  - bordas livres para leitura da silhueta

- `armamentPack`
  - mesmo envelope do `healthPack`
  - ícone de munição centralizado

- `tank`
  - usar quase toda a largura
  - reservar área central para torre giratória, se for separada depois

- `missileLauncher`
  - sprite mais comprido
  - priorizar chassi, cabine e lançador com boa distinção

## Paleta principal

### Base do cenário militar/deserto

- areia clara: `#D8C495`
- areia média: `#B89B67`
- areia escura: `#8C6E42`
- sombra de areia: `#5A472F`

### Verdes militares

- verde claro: `#8AAA55`
- verde médio: `#6A8440`
- verde base: `#4A6230`
- verde escuro: `#38481E`
- verde muito escuro: `#283618`

### Neutros e metal

- metal claro: `#CDD1D8`
- metal médio: `#848E9A`
- metal escuro: `#545860`
- preto de roda/sombra: `#111111`
- cinza escuro técnico: `#333333`

### UI de pickup

- vermelho médico claro: `#E35A5A`
- vermelho médico escuro: `#A92F2F`
- branco de caixa: `#E7E1D2`
- oliva escuro de caixa: `#55643A`
- amarelo munição: `#D8B84D`
- amarelo escuro munição: `#8E6F1E`

### Tons especiais

- vidro escuro: `#1E2C46`
- brilho de vidro: `#B4DCFF`
- verde pronto: `#62E36D`
- vermelho recarga: `#D85A5A`

## Regras de uso da paleta

- cada asset deve ter entre `4` e `8` cores principais
- usar `1` tom de sombra dominante
- usar `1` tom de highlight dominante
- detalhes de estado, como míssil pronto/recarregando, podem usar cor extra
- não usar antialias manual espalhado; só onde realmente melhorar a silhueta

## Outline e shading

### Outline

- usar outline interno escuro ou semi-outline
- evitar preto puro em toda a borda
- preferir:
  - base escura do próprio material
  - preto puro só em rodas, bocas de canhão, fendas e sombras profundas

### Sombra

- sombra projetada curta, simples e escura
- opacidade sugerida no render final: `25%` a `35%`
- no sprite, só sugerir contato com o chão se necessário

### Luz

- assumir luz vinda do topo-esquerda
- highlight principal no canto superior esquerdo
- sombra principal no canto inferior direito

## Linguagem por asset

### Soldier

Meta:

- leitura imediata de “infantaria armada”
- silhueta forte mesmo pequeno

Regras:

- capacete visível
- tronco e pernas com contraste claro
- rifle precisa ser legível como rifle, não como linha solta
- cabeça e arma não podem se fundir visualmente

Paleta sugerida:

- uniforme claro
- colete/arma em tom mais escuro
- pele mínima e discreta

### Tank

Meta:

- tanque compacto, pesado, com torre distinta

Regras:

- corpo em cunha ou bloco militar
- lagartas claras na leitura lateral superior
- torre destacada do casco
- canhão mais grosso que uma linha simples

Partes obrigatórias:

- casco
- lagartas
- torre
- canhão

### MissileLauncher

Meta:

- parecer veículo diferente do tanque comum
- leitura imediata de lançador de míssil

Regras:

- cabine claramente separada
- chassi mais comprido
- rodas múltiplas ou eixos visíveis
- lançador no topo com míssil legível
- sem parecer tanque de lagarta

Partes obrigatórias:

- cabine
- corpo/chassi
- pelo menos `3` eixos ou grupos de roda
- plataforma giratória
- trilho/lançador
- míssil visível

### HealthPack

Meta:

- leitura instantânea de item de cura

Regras:

- caixa simples
- cruz médica grande e central
- contraste alto com o chão
- pode ter cantos arredondados discretos

### ArmamentPack

Meta:

- leitura instantânea de item de upgrade de arma

Regras:

- mesma família visual do `healthPack`
- ícone central de bala/cartucho
- diferenciar bem da caixa médica

## Animação e variações

### Soldier

- 2 a 4 frames opcionais para caminhada, se entrar animação depois

### Tank

- idealmente separar:
  - casco base
  - torre/canhão

### MissileLauncher

- idealmente separar:
  - base do veículo
  - plataforma lançadora
  - estado do míssil

### Pickups

- podem usar sprite único
- brilho/pulso pode ser procedural no jogo

## Pipeline recomendado

### Fase 1

- criar sprites base em pixel art
- validar leitura no `asset-viewer`

### Fase 2

- integrar render por imagem no jogo
- manter fallback em código até a migração estabilizar

### Fase 3

- decidir se torre/canhão/lançador vão girar por:
  - sprite separado
  - rotação por canvas
  - conjunto híbrido

## Estratégia técnica recomendada

### Soldier

- sprite único

### HealthPack

- sprite único

### ArmamentPack

- sprite único

### Tank

- preferir duas camadas:
  - `tank-body`
  - `tank-turret`

### MissileLauncher

- preferir duas camadas:
  - `launcher-body`
  - `launcher-top`

## Tabela de produção

| Asset | Tamanho | Tipo | Prioridade | Observação |
|---|---:|---|---|---|
| `soldier` | `24x24` | sprite único | alta | fecha a linguagem da infantaria |
| `healthPack` | `24x24` | sprite único | média | rápido de produzir |
| `armamentPack` | `24x24` | sprite único | média | deve seguir a mesma família do health pack |
| `tank` | `40x40` | corpo + torre | alta | define padrão de blindado |
| `missileLauncher` | `48x48` | corpo + lançador | muito alta | asset mais importante para fixar a linguagem |

## Ordem recomendada de produção

1. `missileLauncher`
2. `tank`
3. `soldier`
4. `healthPack`
5. `armamentPack`

## Critérios de aprovação

Um asset novo em pixel art só deve entrar quando:

- a silhueta estiver legível em tamanho real no jogo
- o contraste com o terreno estiver bom
- ele for identificável em menos de 1 segundo
- estiver coerente com a paleta deste guia
- não parecer deslocado dos outros sprites já aprovados

## Observação final

O objetivo não é “pixelizar” o código atual automaticamente.
O objetivo é usar o jogo atual como referência funcional e reconstruir os assets principais em uma linguagem visual única, consistente e própria.
