# Desert Strike

Desert Strike e um jogo de combate aereo 2.5D em HTML5 Canvas, feito com JavaScript puro
(ES modules, sem framework e sem bundler). O foco e gameplay arcade com iteracao rapida
e uma transicao gradual de assets desenhados por codigo para pixel art.

## Estado atual

- Aviao do jogador com controle de velocidade e posicao vertical acoplada a velocidade
- Terreno procedural com scroll continuo e objetos estaticos por chunk
- Inimigos: `soldier`, `tank` (torre giratoria) e `twinTank` (tanque de dois canhoes)
- Pickups de cura (`healthPack`) e armamento (`armamentPack`)
- Sistema de 5 niveis de arma do aviao, com downgrade ao tomar dano
- HUD, intro, pausa, respawn, vidas e game over
- Controles para teclado no desktop e joystick virtual + botao `FIRE` no mobile
- Efeitos sonoros gerados via Web Audio API
- Musica de abertura com botao de mute

## Pixel art

Os inimigos `soldier`, `tank` e `twinTank` ja usam pixel art real em vez de desenho
por codigo. A abordagem canonica para veiculos com torre giratoria e ter duas camadas
top-down separadas (base + turret), com o pivo e os offsets de canhao declarados em
um arquivo de meta ao lado do PNG. A rotacao da torre acontece em runtime via `ctx.rotate`.

- `src/entities/pixel-art/tank1_base_prepped.png` + `tank1_turret_prepped.png` + `tank1_parts_meta.txt`
- `src/entities/pixel-art/tank2_base_prepped.png` + `tank2_turret_prepped.png` + `tank2_parts_meta.txt`
  (inclui `cannon_left_offset` e `cannon_right_offset` para posicionar os tiros)
- `src/entities/pixel-art/soldier-walk-a.png` + `soldier-walk-b.png` (flipbook de 2 frames)

Para preparar um sprite bruto (remover fundo, remover halo e centralizar em canvas
quadrado) use o pipeline unificado:

```bash
python tools/prep_vehicle_sprite.py <arquivo.png> [canvas_size]
```

O script salva o resultado como `<nome>_prepped.png` no mesmo diretorio.

## Inimigos

- `soldier`
  - Infantaria simples, movimento curto e disparo leve
  - Renderizado via flipbook de 2 frames de pixel art

- `tank`
  - Tanque comum com torre giratoria que mira no aviao
  - Pixel art em duas camadas, torre rotaciona 360 graus
  - Dispara um tiro de canhao mais pesado que o do soldado

- `twinTank`
  - Tanque de dois canhoes (novo), substituiu temporariamente o `missileLauncher`
  - Torre gira seguindo o aviao; dispara dois tiros simultaneos, um de cada canhao
  - HP maior que o `tank` comum e score mais alto
  - Posicao de cada canhao vem dos offsets declarados no `*_parts_meta.txt`

## Pickups

- `healthPack`
  - Restaura o HP para `100`
  - So pode ser coletado quando o aviao estiver com `hp < 100`
  - Pode ser destruido por tiros do jogador

- `armamentPack`
  - Sobe o nivel de arma do aviao em `+1` (ate o maximo configurado)
  - Serve para recuperar upgrade perdido ao tomar dano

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

```bash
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
  config.js
  main.js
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
    MissileLauncher.js
    Plane.js
    Soldier.js
    pixel-art/
      tank1_base_prepped.png
      tank1_turret_prepped.png
      tank1_parts_meta.txt
      tank2_base_prepped.png
      tank2_turret_prepped.png
      tank2_parts_meta.txt
      soldier-walk-a.png
      soldier-walk-b.png
      health-pack.png
      armament-pack.png
      default-tank.png
      missile-launcher.png
  systems/
    Spawner.js
    StaticObjects.js
    Terrain.js
  ui/
    HUD.js
    IntroScreen.js
    PauseMenu.js
tools/
  asset-editor.html
  asset-viewer.html
  editor.py
  prep_vehicle_sprite.py
  clean_sprite_halo.py
  clean_turret_background.py
  generate_tank_rotations.py
docs/
  PIXEL_ART_GUIDE.md
README.md
```

## Arquivos importantes

- [src/core/Game.js](src/core/Game.js): loop principal, estado, combate, render (inclui
  `_drawTankComposite` e `_drawTwinTankComposite` que compoem base + torre rotacionada)
- [src/config.js](src/config.js): balanceamento e constantes globais (HP, score, caps, spawn)
- [src/systems/Spawner.js](src/systems/Spawner.js): spawn balanceado de inimigos e factories
- [src/core/Audio.js](src/core/Audio.js): efeitos, musica de abertura e mute
- [src/entities/Plane.js](src/entities/Plane.js): desenho do aviao
- [src/entities/DefaultTank.js](src/entities/DefaultTank.js): fallback procedural do tank
- [src/entities/MissileLauncher.js](src/entities/MissileLauncher.js): entidade do
  lançador de misseis (atualmente orfa no projeto, preservada para possivel retorno)
- [docs/PIXEL_ART_GUIDE.md](docs/PIXEL_ART_GUIDE.md): guia de migracao dos assets para pixel art
- [tools/prep_vehicle_sprite.py](tools/prep_vehicle_sprite.py): pipeline de limpeza e
  centralizacao de sprites brutos

## Ferramentas de desenvolvimento

- **Asset Viewer** (`tools/asset-viewer.html`): visualizador de todos os assets desenhados
  por codigo, com variacoes.
- **Asset Editor** (`tools/asset-editor.html` + `tools/editor.py`):
  editor visual com preview ao vivo; roda com `python tools/editor.py` e abre em
  `http://127.0.0.1:8002`.

## Observacoes

- O projeto esta em uma fase de migracao: parte dos assets ainda e desenhada por codigo,
  parte ja e pixel art. O plano e trocar todos os inimigos e pickups para pixel art.
- O `missileLauncher` foi temporariamente removido do roster ativo e substituido pelo
  `twinTank`. O codigo da entidade continua no projeto e pode voltar como inimigo
  adicional no futuro.
- `127.0.0.1:8001` tende a ser mais estavel que `localhost` em alguns ambientes.

## Proximos passos sugeridos

- Trazer o `missileLauncher` de volta como inimigo separado (alem do `twinTank`)
- Migrar os assets restantes (pickups, plane) para pixel art
- Balancear spawn, pickups e progressao dos niveis de arma
- Melhorar feedback visual de dano, coleta e destruicao
- Expandir o roster de inimigos (helicopteros, artilharia antiaerea, etc.)
