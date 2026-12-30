# Desert Strike

Desert Strike e um jogo de combate aereo 2.5D em HTML5 Canvas, feito com JavaScript puro
(ES modules, sem framework e sem bundler). O foco atual e gameplay arcade com iteracao
rapida, progressao de fase e migracao gradual de assets desenhados por codigo para pixel art.

## Estado atual

- **Versao 1.0 em preparacao para distribuicao: campanha com a fase `Saara` completa.**
  As fases Atacama, Patagonia e Mojave aparecem no mapa como "EM BREVE".
- Fase 1 (`Saara`) jogavel do inicio ao fim (rejogavel apos concluida)
- Progresso de fases salvo no navegador (`localStorage`)
- Aviao do jogador com controle de velocidade e posicao vertical acoplada a velocidade
- Terreno procedural com scroll continuo e objetos estaticos por chunk
- Inimigos: `soldier`, `tank`, `twinTank` e `bossTank` provisiorio
- Pickups de cura (`healthPack`) e armamento (`armamentPack`)
- Sistema de 5 niveis de arma do aviao, com downgrade ao tomar dano
- HUD, intro, mapa, pausa, respawn, vidas, game over e missao cumprida
- Controles para teclado no desktop e joystick virtual + botao `FIRE` no mobile
- Efeitos sonoros via Web Audio API
- Musica de abertura com botao de mute

## Fase atual: Saara

No momento o desenvolvimento esta focado em uma unica fase completa: `Saara`.

Objetivo atual:

- destruir forcas inimigas ao longo do avanco
- atingir a meta de destruicao da fase
- enfrentar o chefe provisiorio
- resgatar um prisioneiro
- concluir a missao

Fluxo atual da fase:

1. O jogador avanca combatendo inimigos comuns.
2. Ao atingir `PHASE_1_KILL_TARGET = 22`, o chefe da fase aparece.
3. O chefe bloqueia a progressao e permanece em combate ate ser destruido.
4. Depois da destruicao do chefe, o prisioneiro aparece para resgate.
5. Ao aproximar o aviao do prisioneiro, a fase termina com `MISSAO CUMPRIDA`.

## Pixel art

Os inimigos `soldier`, `tank` e `twinTank` ja usam pixel art real em vez de desenho
por codigo. A abordagem canonica para veiculos com torre giratoria e ter duas camadas
top-down separadas (base + turret), com pivo e offsets de canhao declarados em um
arquivo de meta ao lado do PNG. A rotacao da torre acontece em runtime via `ctx.rotate`.

- `src/entities/pixel-art/tank1_base_prepped.png` + `tank1_turret_prepped.png` + `tank1_parts_meta.txt`
- `src/entities/pixel-art/tank2_base_prepped.png` + `tank2_turret_prepped.png` + `tank2_parts_meta.txt`
- `src/entities/pixel-art/soldier-walk-a.png` + `soldier-walk-b.png`

Para preparar um sprite bruto (remover fundo, remover halo e centralizar em canvas
quadrado) use o pipeline:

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
  - Tanque de dois canhoes
  - Torre gira seguindo o aviao
  - Dispara dois tiros simultaneos, um de cada canhao
  - HP maior que o `tank` comum e score mais alto

- `bossTank`
  - Chefe provisiorio da fase `Saara`
  - Usa a base visual do tanque atual como placeholder de gameplay
  - Tamanho `2x` o tanque comum
  - HP 120 (`BOSS_TANK_HP` em `config.js`)
  - 3 fases por HP restante (`BOSS_PHASES`): tiro mirado; a 66% adiciona leque e míssil teleguiado; a 33% fica mais rápido, com leque de 5 e 2 mísseis. Mísseis inimigos podem ser abatidos a tiro
  - Fica na frente do aviao, funcionando como bloqueio de progressao

## Objetivo de resgate

- O prisioneiro e a condicao real de vitoria da fase atual
- Depois do chefe ser destruido, o prisioneiro aparece em solo
- O resgate acontece por proximidade
- Ao resgatar, o jogo entra em estado de missao concluida

## Pickups

- `healthPack`
  - Restaura o HP para `100`
  - So pode ser coletado quando o aviao estiver com `hp < 100`
  - Pode ser destruido por tiros do jogador

- `armamentPack`
  - Sobe o nivel de arma do aviao em `+1`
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

O jogo usa modulos ES nativos, entao precisa ser servido por HTTP (nao abre via `file://`).

**Windows:** duplo clique em `iniciar.bat` (sobe `server.py` na porta 8001 sem cache e abre o navegador).

**Qualquer sistema**, na raiz do projeto:

```bash
python server.py            # porta 8001, sem cache (recomendado para desenvolvimento)
# ou
python -m http.server 8001 --bind 127.0.0.1
```

Depois abra `http://127.0.0.1:8001`.

### Modo de testes (GOD)

O botao `★ GOD` na tela inicial da invencibilidade para testes. Sua visibilidade e controlada
por `SHOW_GOD_MODE` em `src/config.js`:

- `true` (atual): botao sempre visivel.
- `false` (release): botao oculto; ainda pode ser liberado abrindo o jogo com `?debug=1` na URL.

Para zerar o progresso salvo, no console do navegador:
`(await import('./src/ui/MapScreen.js')).resetProgress()`.

## Distribuicao

- **Web (GitHub Pages):** o workflow `.github/workflows/pages.yml` publica `index.html`, `src/` e
  `public/` a cada push na `main`. Ative uma vez em *Settings → Pages → Source: GitHub Actions*.
- **Desktop (Windows):** planejado — empacotar a mesma pasta web com Electron ou Tauri.

Antes de distribuir: `SHOW_GOD_MODE = false` e resolver a licenca da arte do refem (ver `status.md`).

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
  data/
    worldLand.js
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
    Hostage.js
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
    Pool.js
    Spawner.js
    StaticObjects.js
    Terrain.js
  ui/
    HUD.js
    IntroScreen.js
    MapScreen.js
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
status.md
```

## Arquivos importantes

- `src/core/Game.js`: loop principal, estado, combate, render e logica da fase atual
- `src/config.js`: balanceamento e constantes globais
- `src/systems/Spawner.js`: spawn balanceado de inimigos e factories
- `src/systems/Pool.js`: object pool de bullets para reduzir alocacao/GC
- `src/ui/MapScreen.js`: mapa de missao e progressao visual entre fases
- `src/entities/Hostage.js`: prisioneiro resgatavel da fase atual
- `src/core/Audio.js`: efeitos, musica de abertura e mute
- `docs/PIXEL_ART_GUIDE.md`: guia de migracao dos assets para pixel art

## Ferramentas de desenvolvimento

- **Asset Viewer** (`tools/asset-viewer.html`): visualizador de todos os assets desenhados por codigo, com variacoes.
- **Asset Editor** (`tools/asset-editor.html` + `tools/editor.py`): editor visual com preview ao vivo; roda com `python tools/editor.py` e abre em `http://127.0.0.1:8002`.

## Observacoes

- O projeto esta em uma fase de migracao: parte dos assets ainda e desenhada por codigo, parte ja e pixel art.
- A fase `Saara` ja possui objetivo, chefe provisiorio e condicao de vitoria.
- As outras fases do mapa ainda sao preparacao de campanha futura; o foco atual e uma fase por vez.
- O `missileLauncher` foi temporariamente removido do roster ativo e substituido pelo `twinTank`. O codigo da entidade continua no projeto e pode voltar no futuro.
- `127.0.0.1:8001` tende a ser mais estavel que `localhost` em alguns ambientes.

## Proximos passos sugeridos

- Fechar a versao 1.0 (Saara): balancear, feedback visual, licenca do refem, `SHOW_GOD_MODE = false`
- Balancear a fase `Saara` (meta de destruicao, chefe, pickups e ritmo)
- Refinar o chefe provisiorio ou substitui-lo por um chefe dedicado
- Migrar os assets restantes (pickups, plane, prisioneiro) para pixel art
- Melhorar feedback visual de dano, coleta e destruicao
- Expandir o roster de inimigos
- Integrar regras reais para as proximas fases do mapa
