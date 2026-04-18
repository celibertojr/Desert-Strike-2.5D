# Arquitetura do Desert Strike

## Visão geral

O projeto usa **ES6 modules nativos** do navegador — sem bundler, sem compilação. Cada arquivo tem uma responsabilidade bem definida e exporta apenas o necessário.

## Diagrama de dependências

```
main.js
  ├── config.js
  ├── core/Game.js
  │     ├── core/Input.js ← config, Audio
  │     ├── core/Audio.js
  │     ├── systems/Terrain.js ← config
  │     ├── systems/StaticObjects.js ← config, Terrain
  │     ├── systems/Spawner.js ← config
  │     ├── entities/Plane.js
  │     ├── entities/Soldier.js
  │     ├── entities/Tank.js
  │     ├── entities/Bullet.js
  │     ├── entities/Explosion.js
  │     ├── ui/HUD.js
  │     ├── ui/PauseMenu.js
  │     └── ui/IntroScreen.js ← config, Plane
  └── core/Input.js
```

## Sistema de coordenadas

- **Mundo (wx, wy)**: posição absoluta. O eixo Y **decresce** conforme o jogo progride (câmera sobe).
- **Tela (sx, sy)**: posição na tela = `wx` e `wy - camY`.
- **Canvas interno**: 700×520 pixels fixos. O CSS escala para o tamanho do display.

A câmera (`state.camY`) sobe a `state.scrollSpeed` pixels por frame. A velocidade de scroll é proporcional à `player.speed`.

## Loop principal

A cada frame, o `loop(ts)` em `Game.js`:

1. **clearRect** do canvas
2. Calcula `dt` com cap de 3 (evita saltos grandes após troca de aba)
3. Despacha para o handler do estado atual:
   - `intro` → `drawIntro`
   - `playing` → `update(dt)` + `render()`
   - `paused` → `render()` + overlay escuro
   - `over` → `render()` estático

## Estado do jogo

Todo o estado vive em `this.state` dentro da classe `Game`:

```javascript
{
  score, kills, wave,           // Contadores
  camY, scrollSpeed,            // Câmera
  lives,                        // 0..3
  player: {
    wx, wy,                     // Posição no mundo
    vx, vy,                     // Velocidade
    lean, hp,                   // Inclinação e vida
    speed, thrust,              // Velocidade lógica (0..1) e chama
    screenY,                    // Posição Y na tela (função de speed)
    shootT, blinkT, flash       // Timers
  },
  bullets: [ {wx,wy,vx,vy,life,own,big?} ],
  enemies: [ {type,wx,wy,hp,...} ],
  exps: [ {parts,wx,wy,age,max,big} ],
  lastSpawn, spawnInterval,
  tick, over
}
```

## Gerenciamento de inputs

O módulo `Input.js` expõe 3 objetos **mutáveis**:

- `keys` — mapa de teclas pressionadas
- `joyState` — `{active, dx, dy}` para joystick virtual
- `btnState` — `{shoot}` para botão FIRE

O `Game.js` apenas **lê** esses objetos no `update`. Isso evita acoplamento entre inputs e lógica.

## Comportamento de velocidade do avião

A variável `player.speed` (0..1) controla três coisas simultaneamente:

1. **Scroll do mundo**: `scrollSpeed = 0.5 + speed * 4.5` px/frame
2. **Posição Y na tela**: `screenY = H * (0.80 - speed * 0.70)` (fundo → topo)
3. **Chama da turbina**: ativa quando `speed > 0.55`

Tudo com interpolação suave (`*= 0.05 * dt` ou `* 0.14`) para dar inércia.

## Sistema de spawn

O `Spawner.trySpawn(state)` é chamado todo frame mas respeita:

- `lastSpawn + spawnInterval > now` → não spawna
- Caps absolutos (`MAX_ENEMIES`, `MAX_TANKS`, `MAX_SOLDIERS`)
- Intervalo recalculado aleatoriamente entre 2.5s e 5.5s após cada spawn

Inimigos são removidos quando `wy > camY + H * 1.6` (muito atrás).

## Terreno procedural

`Terrain.js` gera chunks verticais de 200px usando LCG (linear congruential generator) com seed determinística. O cache guarda até 25 chunks — LRU simples remove o mais antigo ao exceder.

`StaticObjects.js` **não armazena** as árvores/pedras — elas são regeneradas a cada frame a partir de uma grade invisível e uma seed por posição. Memória constante, independente de quanto o jogador voou.

## Dicas para estender

### Adicionar novo tipo de inimigo

1. Criar `src/entities/NovoInimigo.js` com `drawNovoInimigo(ctx, ...)`
2. Criar `createNovoInimigo(wx, wy)` em `Spawner.js`
3. Adicionar lógica de IA no `_updateNovoInimigo()` dentro de `Game.js`
4. Incluir no switch de render (`if (e.type === 'novo') drawNovoInimigo(...)`)

### Adicionar power-ups

1. Criar `src/entities/PowerUp.js`
2. Adicionar array `state.powerups` em `Game.start()`
3. Spawnar aleatoriamente quando inimigos são destruídos
4. Checar colisão com player no `_updatePlayer()`

### Persistir high scores

Usar `localStorage`:

```javascript
// Ao final da partida
const high = parseInt(localStorage.getItem('desertStrike_high') || '0');
if (state.score > high) localStorage.setItem('desertStrike_high', state.score);

// Na intro, exibir:
const high = localStorage.getItem('desertStrike_high') || '0';
ctx.fillText('HIGH SCORE: ' + high, W/2, 240);
```

### Empacotar como app Android

Usar [PWA Builder](https://www.pwabuilder.com/) — cola a URL e ele gera um APK.
Pré-requisitos: criar `manifest.json` + service worker mínimo.

## Debug

No console do navegador:

```javascript
game.state                    // Estado completo
game.state.player.hp = 9999   // Tornar imortal
game.state.lives = 9          // Mais vidas
game.gameState                // Estado atual (intro/playing/paused/over)
```
