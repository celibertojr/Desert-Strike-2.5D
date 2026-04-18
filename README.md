# Desert Strike

Desert Strike e um jogo de combate aereo 2.5D feito com HTML5 Canvas e JavaScript puro.
O foco do projeto e gameplay arcade, assets desenhados por codigo e iteracao rapida.

## Estado atual

- Aviao do jogador com controle de velocidade e posicao vertical na tela
- Terreno procedural com scroll continuo
- Inimigos `soldier`, `tank` e `missileTank`
- Pickups de cura e armamento
- Sistema de niveis de arma do aviao
- HUD, intro, pausa, respawn, vidas e game over
- Controles para teclado e mobile
- Efeitos sonoros via Web Audio API
- Musica de abertura com botao de mute

## Inimigos

- `soldier`
  - Infantaria simples
  - Atira projeteis leves

- `tank`
  - Tanque comum
  - Torre gira para mirar
  - Dispara tiro de canhao mais pesado

- `missileTank`
  - Tanque com plataforma de missil
  - Nao usa boca de canhao
  - Dispara missil teleguiado limitado

## Pickups

- `healthPack`
  - Restaura o HP para `100`
  - So pode ser coletado se o jogador estiver com menos de `100` de HP
  - Pode ser destruido por tiros

- `armamentPack`
  - Sobe o nivel de arma do aviao em `+1`

## Niveis de arma

- Nivel 0: tiro simples no bico
- Nivel 1: metralhadoras lentas nas asas
- Nivel 2: metralhadoras rapidas nas asas
- Nivel 3: metralhadora rapida no bico + misseis laterais lentos
- Nivel 4: metralhadoras rapidas nas asas + missil pesado de area
- Nivel 5: metralhadoras rapidas nas asas + missil teleguiado no inimigo mais proximo

Cada tiro recebido pelo aviao reduz `1` nivel de arma, ate o minimo `0`.

## Como rodar

Na raiz do projeto:

```powershell
python -m http.server 8001 --bind 127.0.0.1
```

Depois abra no navegador:

```text
http://127.0.0.1:8001
```

## Controles

### Teclado

- `A` / `D` ou setas esquerda/direita: mover lateralmente
- `W` / seta para cima: acelerar
- `S` / seta para baixo: desacelerar
- `Espaco`: atirar
- `Esc`: pausar

### Mobile

- Joystick virtual para movimento e velocidade
- Botao `FIRE` para disparo
- Botao de pausa na interface

## Estrutura

```text
index.html
public/
  favicon.svg
  sounds/
    intro-war-horn-and-drums.mp3
src/
  assets/
    styles.css
  core/
    Audio.js
    Game.js
    Input.js
  entities/
    ArmamentPack.js
    Bullet.js
    DefaultTank.js
    Explosion.js
    HealthPack.js
    MissileTank.js
    Plane.js
    Soldier.js
  systems/
    Spawner.js
    StaticObjects.js
    Terrain.js
  ui/
    HUD.js
    IntroScreen.js
    PauseMenu.js
status.md
README.md
```

## Arquivos importantes

- [src/core/Game.js](src/core/Game.js): loop principal, estado do jogo, combate, pickups e render
- [src/core/Audio.js](src/core/Audio.js): efeitos, musica de abertura e mute
- [src/config.js](src/config.js): balanceamento e constantes globais
- [src/entities/Plane.js](src/entities/Plane.js): desenho do aviao
- [src/entities/DefaultTank.js](src/entities/DefaultTank.js): tanque comum
- [src/entities/MissileTank.js](src/entities/MissileTank.js): tanque com missil
- [status.md](status.md): resumo do estado atual e atualizacoes

## Observacoes

- Os assets principais do jogo sao desenhados por codigo.
- O jogo foi testado localmente com servidor Python simples.
- `localhost` pode variar conforme o ambiente; `127.0.0.1:8001` foi o endereco mais estavel aqui.

## Proximos passos sugeridos

- Refinar ainda mais os visuais dos tanques
- Balancear spawn e progressao dos pickups
- Melhorar feedback visual de dano, coleta e destruicao
- Expandir o roster de inimigos
