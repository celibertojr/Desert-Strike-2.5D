# Desert Strike - Status

## Visao geral

Desert Strike e um jogo de combate aereo 2.5D feito em HTML5 Canvas com JavaScript puro.
O projeto usa modulos ES nativos, sem framework e sem bundler.

## Estado atual do jogo

- Loop principal funcionando com update e render separados.
- Terreno procedural infinito com objetos estaticos desenhados por codigo.
- Jogo com pausa, respawn, vidas, HUD, tela inicial e game over.
- Suporte a teclado no desktop e joystick virtual + botao FIRE no mobile.
- Sons gerados via Web Audio API.
- Musica de abertura na intro com botao de mute.
- Sistema de pickups de cura e armamento.
- Sistema de niveis de arma do aviao.

## Inimigos atuais

- `soldier`
  - Infantaria inimiga.
  - Se move de forma simples.
  - Atira projeteis leves.
  - Visual atualizado para parecer claramente um soldado armado.

- `tank`
  - Tanque comum.
  - Mira no jogador com a torre.
  - Dispara tiro de canhao mais grosso que o tiro dos soldados.
  - Agora e uma entidade visual separada em `src/entities/DefaultTank.js`.

- `missileTank`
  - Tanque com plataforma de missil no topo.
  - Dispara misseis teleguiados simples.
  - O missil pode inicialmente ir na direcao do aviao, mas perde o alvo com facilidade.
  - Se sair da area util ou expirar, explode sozinho.
  - Nao usa boca de canhao.
  - Agora e uma entidade visual separada em `src/entities/MissileTank.js`.

## Pickups e itens de mapa

- `healthPack`
  - Caixa de cura com cruz.
  - Restaura o HP para `100`.
  - So pode ser coletada se o aviao estiver com `hp < 100`.
  - Pode ser destruida por tiros do jogador.

- `armamentPack`
  - Caixa de armamento com icone de bala.
  - Ao coletar, sobe o nivel da arma do aviao em `+1`.
  - Serve para recuperar upgrade perdido ao receber dano.

## Jogabilidade atual

- O aviao sobe na tela ao acelerar.
- O aviao desce ao desacelerar.
- A velocidade minima foi aumentada para evitar a sensacao de quase parar.
- A faixa vertical do aviao foi ajustada para usar melhor a area do jogo.
- Inimigos e objetos entram na tela com sensacao de zonas, sem aparecer como teleporte abrupto.

## Armamento do aviao

- Nivel 0
  - Metralhadora de baixa cadencia no bico do aviao.

- Nivel 1
  - Metralhadoras de baixa cadencia nas asas.

- Nivel 2
  - Metralhadoras de alta cadencia nas asas.

- Nivel 3
  - Metralhadora de alta cadencia no bico.
  - Misseis laterais com cadencia baixa.

- Nivel 4
  - Metralhadoras de alta cadencia nas asas.
  - Missil pesado de area saindo de baixo do aviao, com cadencia muito baixa.

- Nivel 5
  - Metralhadoras de alta cadencia nas asas.
  - Missil teleguiado que busca o inimigo mais proximo.

## Regras atuais de dano e upgrade

- Cada pickup de armamento sobe `+1` nivel, ate o maximo atual.
- Cada tiro recebido pelo aviao reduz `1` nivel de arma.
- Se o jogador levar muitos tiros, o armamento volta ate o nivel `0`.

## Assets visuais

Atualmente, quase todos os assets do jogo sao desenhados por codigo.

Assets de gameplay:

- Soldado
- Tanque comum
- Tanque com missil
- Health pack
- Caixa de armamento

Arquivo de imagem real no projeto:

- `public/favicon.svg`

Arquivo de audio real no projeto:

- `public/sounds/intro-war-horn-and-drums.mp3`

## Atualizacoes recentes

### Estrutura e correcoes

- Corrigido o posicionamento inicial dos inimigos.
- Corrigido movimento dependente de FPS no scroll e no deslocamento do jogador.
- Corrigido problema de joystick touch que podia ficar preso em mobile.

### Voo e controle

- Aumentada a velocidade minima ao frear.
- Ajustado o mapeamento da velocidade para a posicao vertical do aviao.

### Combate

- Adicionado o inimigo `missileTank`.
- Adicionado o missil teleguiado com comportamento propositalmente limitado.
- Ajustado o disparo de soldados e tanques comuns para ficar mais perceptivel.
- A bala do canhao do tanque ficou visualmente mais grossa que a bala do soldado.
- Adicionado sistema de niveis de arma para o aviao.
- Adicionado downgrade de armamento quando o aviao recebe dano.
- Adicionado missil pesado em area e missil teleguiado do jogador.

### Pickups

- Adicionado `healthPack` que cura o jogador.
- Adicionado bloqueio de coleta do `healthPack` quando o HP ja esta em `100`.
- Adicionado `armamentPack` que sobe o nivel da arma.
- Permite destruir pickups com tiros, especialmente o `healthPack`.

### Visual

- Melhorado o visual do soldado para leitura mais clara de postura de combate.
- Separado o tanque comum e o tanque com missil em entidades e arquivos diferentes.
- Melhorado o comportamento visual do tanque para que o casco fique fixo e a torre gire separadamente.
- Adicionado visual do missil com corpo, ponta e rastro.
- Melhorado o aparecimento de inimigos e objetos para dar sensacao de voo por zonas.

### Audio

- Adicionada musica de abertura.
- Adicionado botao de mute na interface.
- O jogo agora abre com som ligado por padrao.

## Como rodar

Comando validado neste ambiente:

```powershell
python -m http.server 8001 --bind 127.0.0.1
```

Abrir no navegador:

```text
http://127.0.0.1:8001
```

## Proximos passos sugeridos

- Refinar ainda mais os visuais de `DefaultTank` e `MissileTank`.
- Balancear spawn, pickups e progressao dos niveis de arma.
- Melhorar feedback visual de impacto, destruicao e coleta.
- Criar documentacao separada para roadmap e backlog.
