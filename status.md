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
  - Entidade visual em `src/entities/DefaultTank.js`.

- `missileLauncher` (era missileTank — renomeado)
  - Caminhao lançador de misseis com plataforma giratoria.
  - Dispara misseis teleguiados simples.
  - O missil pode inicialmente ir na direcao do aviao, mas perde o alvo com facilidade.
  - Se sair da area util ou expirar, explode sozinho.
  - Entidade visual em `src/entities/MissileLauncher.js`.
  - Visual de caminhao militar visto de cima: cabine, chassi, 3 eixos com rodas retangulares.
  - Missil sempre visivel: colorido quando pronto, acinzentado ao recarregar.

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

- Soldado (`src/entities/Soldier.js`)
- Tanque comum (`src/entities/DefaultTank.js`)
- Caminhao lancador de misseis (`src/entities/MissileLauncher.js`)
- Health pack (`src/entities/HealthPack.js`)
- Caixa de armamento (`src/entities/ArmamentPack.js`)
- Bala / Missil (`src/entities/Bullet.js`)
- Explosao (`src/entities/Explosion.js`)
- Aviao do jogador (`src/entities/Plane.js`)

Arquivo de imagem real no projeto:

- `public/favicon.svg`

Arquivo de audio real no projeto:

- `public/sounds/intro-war-horn-and-drums.mp3`

## Ferramentas de desenvolvimento

- **Asset Viewer**: `tools/asset-viewer.html`
  - Servido via `python -m http.server 8001 --bind 127.0.0.1`
  - Acessar em `http://127.0.0.1:8001/tools/asset-viewer.html`
  - Mostra todos os assets renderizados em cards com variacoes

- **Asset Editor**: `tools/asset-editor.html` + `tools/editor.py`
  - Rodar com: `python tools/editor.py`
  - Acessar em `http://127.0.0.1:8002`
  - Editor visual com preview ao vivo, salvar, backup, restore
  - Modo codigo: edita JS direto e ve o resultado no canvas
  - Modo visual: ferramentas de desenho que geram codigo automaticamente
  - Importa funcoes de desenho do JS para o modo visual
  - Reescreve o corpo da funcao editada no arquivo JS
  - Exporta formas visuais para SVG
  - Tem borracha, handles de resize e edicao de vertices

## Marco atual

- Repo: `git@github.com:LuKe-Software/Desert-Strike.git`
- Branch: `main`

## Atualizacoes recentes

### Sessao 2026-04-19 (continuacao - asset editor)

- Corrigido o asset-editor que nao renderizava nada ao abrir arquivos:
  - API retornava 404 quando o nome nao tinha `.js`; agora `openFile` adiciona o sufixo e valida `res.ok`.
  - Substituida modal de abrir (datalist confusa) por **lista clicavel** dos arquivos.
  - `runCodeOnCanvas` agora remove `export` do codigo antes de executar (era erro de sintaxe).
  - Adicionada chamada de preview auto-detectada (ex: `drawMissileLauncher(ctx, 0, 0, Math.PI, false, true)`) com defaults inteligentes por nome de parametro.
  - Adicionado campo "Chamada:" no toolbar do canvas para editar a invocacao.
- editor.py agora serve `asset-viewer.html` na porta 8002 tambem.
- editor.py: trocado `→` por `->` no print (terminal Windows nao suporta unicode).

### Sessao 2026-04-19 (continuacao - fluxo visual/SVG)

- Adicionado seletor de funcao visual no editor.
- Adicionada importacao de funcoes do JS para o modo visual.
- O modo visual agora pode reescrever o corpo da funcao editada no arquivo JS.
- Adicionada exportacao `Converter para SVG`:
  - via menu `Arquivo`
  - via botao `SVG` no toolbar do canvas
  - com seletor nativo de salvar quando o navegador suportar
- Adicionada ferramenta `borracha` para apagar formas.
- Adicionados handles de resize nas formas selecionadas.
- Adicionada edicao de vertices para `line` e `polygon`.
- Adicionado controle de tamanho dos pontos/handles no toolbar.

### Bugs e pendencias do editor

- Ainda existem bugs no `asset-editor` que precisam ser verificados em uso real.
- O fluxo `JS -> visual -> JS` ainda precisa de validacao com assets complexos.
- A exportacao para SVG foi adicionada, mas o fluxo completo `SVG -> voltar para JS` ainda nao esta pronto.
- A borracha atual apaga formas vetoriais inteiras; ainda nao existe borracha em nivel de pixel.
- Algumas funcoes de desenho mais complexas podem nao importar perfeitamente para o modo visual.
- O editor ainda precisa de mais testes praticos com `MissileLauncher.js` e outros assets reais.

### Sessao 2026-04-19

- Renomeado `missileTank` -> `missileLauncher` em todo o projeto.
- Removidos arquivos mortos: `MissileTank.js` e `Tank.js`.
- Criado `MissileLauncher.js`: visual de caminhao militar com missil visto de cima.
  - Rodas retangulares (perspectiva top-down correta).
  - Missil sempre visivel; apenas muda de cor ao recarregar.
- Adicionado HUD de arma: nome da arma atual + barras de nivel com animacao flash ao mudar.
- Corrigidos corações de vida (CSS clipping resolvido).
- Adicionado `tools/asset-viewer.html`: vizualizador de todos os assets.
- Adicionado `tools/asset-editor.html` + `tools/editor.py`: editor visual completo de assets.
- Adicionado `status.md` e `server.py` ao `.gitignore`.

### Sessao anterior

- Corrigido o posicionamento inicial dos inimigos.
- Corrigido movimento dependente de FPS no scroll e no deslocamento do jogador.
- Corrigido problema de joystick touch que podia ficar preso em mobile.
- Aumentada a velocidade minima ao frear.
- Ajustado o mapeamento da velocidade para a posicao vertical do aviao.
- Adicionado o inimigo `missileTank` (agora `missileLauncher`).
- Adicionado o missil teleguiado com comportamento propositalmente limitado.
- Ajustado o disparo de soldados e tanques comuns para ficar mais perceptivel.
- A bala do canhao do tanque ficou visualmente mais grossa que a bala do soldado.
- Adicionado sistema de niveis de arma para o aviao.
- Adicionado downgrade de armamento quando o aviao recebe dano.
- Adicionado missil pesado em area e missil teleguiado do jogador.
- Adicionado `healthPack` e `armamentPack`.
- Adicionada musica de abertura e botao de mute.

## Como rodar

Jogo:
```
python -m http.server 8001 --bind 127.0.0.1
```
Abrir: `http://127.0.0.1:8001`

Editor de assets:
```
python tools/editor.py
```
Abrir: `http://127.0.0.1:8002`

## Proximos passos sugeridos

- Continuar refinando o visual do `MissileLauncher` (cabine, proporcoes do chassi).
- Balancear spawn, pickups e progressao dos niveis de arma.
- Melhorar feedback visual de impacto, destruicao e coleta.
- Testar o asset editor na pratica e iterar no fluxo de edicao.
- Corrigir bugs conhecidos do editor e estabilizar a edicao visual.
- Implementar o caminho `SVG -> importar -> voltar para JS`.
