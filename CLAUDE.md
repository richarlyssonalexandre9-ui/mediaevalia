# CLAUDE.md — Mediaevalia

Guia para o Claude (e para humanos) trabalharem neste repositório. Leia antes de mudar qualquer coisa.

## O jogo

- **Gênero:** RPG **narrativo** de **alta fantasia medieval**, em **primeira pessoa**, focado em exploração e leitura do ambiente (inspecionar objetos, portas, pistas). Sem combate por enquanto.
- **Idioma do jogo:** **inglês**. Todo texto visto pelo jogador (prompts, descrições, menus, nomes) é escrito em inglês. Código, identificadores e comentários também em inglês. Este arquivo é em português.
- **Controles:** **teclado e mouse** (pointer lock). Não há suporte a gamepad nem touch — não adicione sem pedido.

| Tecla | Ação |
|---|---|
| W A S D / setas | Mover (usa `event.code`, então funciona em AZERTY etc.) |
| Mouse | Olhar |
| E ou clique esquerdo | Interagir (inspecionar / abrir / fechar) e fechar o painel de texto |
| Shift | Andar mais rápido |
| Espaço | Pular |
| Esc | Pausar (solta o mouse) |

- **Cenário atual (e único, por enquanto):** a taverna **The Crooked Lantern**, um nível contínuo de dois andares:
  1. **Andar de cima** — o **quarto do jogador (Stag room**, porta pintada com um cervo): cama, baú de viagem, arca de roupa de cama, cabideiro com capa, bacia e jarro num banquinho, mesa com vela e carta, janela com as duas luas. A **porta** abre para dentro e leva ao **corredor**: portas trancadas dos quartos Boar, Owl e Swan (placas pintadas, não números), regras da casa, tapeçaria, vaso de lavanda e a escada.
  2. **Escada** — desce ao longo da parede norte (12 degraus de 25 cm), aberta para o salão do lado sul, com corrimão e um `blocker` invisível.
  3. **Térreo: o salão** — lareira com salamandra e crânio de wyvern, mesas de cavalete com bancos, dois candelabros de roda, balcão com a lanterna torta (com um fogo-fátuo dentro), garrafas, barris, alçapão do porão, quadro de avisos, janelas com venezianas, porta da rua (barrada) e porta da cozinha (trancada).
  - **Não crie a rua, a cozinha, o porão, os outros quartos nem outros cenários** até ser pedido — por isso essas portas estão trancadas.
- Os textos narrativos atuais são **placeholders** do começo da história; podem ser reescritos à vontade (os IDs não).

### Cenário e tom

- **Alta fantasia medieval.** Magia, raças (elfos, anões...) e criaturas (wyverns, grifos, salamandras, fogos-fátuos) existem e são parte do cotidiano — uma taverna guarda uma salamandra na lareira "para dar sorte".
- Nível tecnológico da **Baixa Idade Média**: velas, lanternas, lareiras, madeira, ferro, estanho, pergaminho, venezianas. **Evite anacronismos**: nada de guarda-roupa com cabides, lavatório com encanamento, quadros a óleo emoldurados, tapetes persas, quartos numerados, relógios, vidro em toda janela.
- O céu tem **duas luas** (uma grande e prateada, uma pequena e avermelhada) — mantenha consistente em textos e texturas.
- Nomes e lugares são **originais**: não use nomes, personagens nem lugares de franquias existentes.
- Tom dos textos: narrativo, frases curtas, um toque de humor seco; mistério sobre o que aconteceu na taverna esta noite.

## Stack e comandos

- **three.js** (`three` 0.187) + **TypeScript** (7.x, `strict`) + **Vite** 8 + **Vitest** 5. Node 22.
- Sem assets externos: geometria por caixas e **texturas procedurais em canvas** (`src/render/textures.ts`).

```bash
npm install
npm run dev        # servidor de desenvolvimento (http://localhost:5173)
npm run build      # typecheck + build de produção em dist/
npm run check      # typecheck (2 configs) + checagem de arquitetura + testes — rode antes de todo commit
npm run test       # só os testes (Vitest, ambiente node, sem navegador)
npm run lint:arch  # só a checagem de dependências entre camadas
```

Em `npm run dev`, o objeto `window.game` fica exposto no console (`game.world`, `game.renderer`) para depuração (não existe no build de produção).

## Publicação (GitHub Pages)

- O jogo é publicado em **https://richarlyssonalexandre9-ui.github.io/mediaevalia/** pelo workflow `.github/workflows/deploy.yml`.
- A cada push no `main`: `npm ci` → `npm run check` → `vite build` → publica `dist/`. Em pull requests para o `main` roda só o build/checks (não publica).
- No repositório, **Settings → Pages → Source** deve estar em **GitHub Actions**.
- O site fica numa subpasta (`/mediaevalia/`), por isso:
  - mantenha `base: './'` em `vite.config.ts`;
  - nunca use caminhos absolutos para arquivos (`/assets/...`); importe-os pelo código (Vite resolve) ou use caminhos relativos;
  - o jogo precisa continuar 100% estático (sem servidor, sem rotas no backend).

## Arquitetura: lógica separada da renderização

A regra central do projeto: **a simulação (física, colisão, interação, estado do jogo) não sabe que o three.js existe.** A renderização só lê o estado da lógica e desenha.

```
src/
  main.ts            ponto de entrada: monta o Game com o nível e os textos
  app/Game.ts        raiz de composição + loop (tick fixo + interpolação)
  data/              DADOS puros (sem three, sem DOM)
    schema.ts          contrato compartilhado: LevelDefinition, SolidDef, DoorDef, InspectableDef...
    prefabs.ts         construtores de móveis (bed, chest, trestleTable, keg, candleWheel...) e helpers part/slab/place/tag
    levelBuilder.ts    buildLevel(): junta seções (LevelSection) num LevelDefinition
    levels/tavern/     o nível da taverna, em seções:
      dimensions.ts      cotas compartilhadas (pisos, tetos, escada, limites do prédio)
      upstairs.ts        quarto do jogador + corredor
      stairs.ts          escada entre os andares
      groundFloor.ts     salão (térreo)
      index.ts           `tavern`: cabeçalho (spawn, fundo), luz global e as seções
    inspectables/      textos dos objetos inspecionáveis, por ID (tavernUpstairs.ts, tavernGroundFloor.ts; tavern.ts junta os dois)
  logic/             SIMULAÇÃO pura (sem three, sem DOM, determinística, testável em Node)
    constants.ts       tick, medidas e velocidades do jogador, alcance de interação
    input.ts           TickInput: a entrada já traduzida (sem eventos DOM)
    math/vec3.ts       vetores simples {x,y,z}
    physics/           AABB, raycast, PhysicsWorld (colisão cinemática eixo a eixo)
    player/Player.ts   movimento, gravidade, pulo, olhar
    interaction/       InspectableRegistry (IDs) e InteractionSystem (mira, prompt, inspeção)
    world/             Door, GameWorld (orquestra tudo), validação de nível
    events/            EventBus tipado + GameEvents
  render/            three.js — ÚNICO lugar onde three pode ser importado
    GameRenderer.ts    WebGLRenderer, cena, câmera em primeira pessoa
    LevelView.ts       constrói meshes/luzes a partir do LevelDefinition; portas; destaque por ID
    materials.ts       biblioteca de materiais por MaterialKey; UVs em escala de mundo
    textures.ts        texturas procedurais (canvas) com PRNG com seed
  input/             teclado/mouse/pointer lock → TickInput
  ui/                HUD em DOM (mira, prompt, painel de inspeção, tela de pausa) + CSS
tests/               testes Vitest da lógica e dos dados (headless)
scripts/check-architecture.mjs   valida as regras de import abaixo
```

### Regras de dependência (verificadas automaticamente)

| Camada | Pode importar | Nunca importa |
|---|---|---|
| `data/` | só `data/` | three, DOM, logic, render, ui, input, app |
| `logic/` | `logic/` e **`import type`** de `data/schema.ts` | three, DOM, conteúdo concreto de `data/` (é injetado), render, ui, input, app |
| `render/` | three, `data/`, `logic/` (somente leitura) | ui, input, app |
| `input/` | `logic/` (tipos de entrada) | three, render, ui |
| `ui/` | `logic/` (eventos e views), `data/` | three, render, input, app |
| `app/`, `main.ts` | tudo | — |

Como é garantido:
- `tsconfig.logic.json` compila `src/logic` e `src/data` **sem a lib DOM** — usar `window`, `document`, `requestAnimationFrame`, `console`, etc. ali quebra o typecheck.
- `scripts/check-architecture.mjs` falha se `three` for importado fora de `render/` ou se uma camada importar outra proibida.
- A renderização recebe `WorldView` / `PlayerView` / `DoorView` (interfaces `readonly`), não o `GameWorld` mutável.

### Fluxo de um frame

1. `InputController` acumula teclas/mouse. Pressionamentos (E, Espaço) ficam "travados" até um tick consumi-los — nunca se perdem nem contam duas vezes.
2. `Game` aplica o **olhar do mouse uma vez por frame** (`world.look`, em radianos; sensibilidade em `app/Game.ts`).
3. A lógica avança em **ticks fixos de 1/60 s** (`world.step(TICK_SECONDS, input)`): portas → jogador (física) → interação.
4. `GameRenderer.render(alpha)` interpola posição do jogador e ângulo das portas entre o tick anterior e o atual, suaviza a altura da câmera nos degraus (só visual), atualiza destaque e chamas, e desenha.
5. A UI reage a **eventos** da lógica (`targetChanged`, `inspectionOpened`, `inspectionClosed`, `doorStateChanged`). A lógica nunca chama a UI.

Pausado (sem pointer lock) a lógica não avança; a renderização continua.

### Convenções espaciais

- Unidades em **metros**; **+Y para cima**; mão direita.
- **Yaw** gira em torno de +Y, positivo = anti-horário visto de cima — igual a `object.rotation.y` do three. **Yaw 0 olha para −Z** ("norte"). Frente = `(-sin yaw, 0, -cos yaw)`.
- **Pitch** positivo olha para cima; limitado a ±(π/2 − 0,01).
- `Player.position` é o **centro dos pés**; olhos em `position.y + 1.62`. Corpo do jogador: caixa de raio 0,3 m e altura 1,75 m.
- Câmera com `rotation.order = 'YXZ'`.

### Física e colisão

- Tudo que colide é **AABB (caixa alinhada aos eixos)**. Não há rotação livre em colliders; prefabs só giram em **quartos de volta** (`place(parts, at, turns)`).
- Movimento cinemático, resolvido **eixo a eixo (Y, X, Z)** com sub-passos de no máximo 0,1 m (evita atravessar paredes finas).
- **Degraus:** no chão, o jogador sobe automaticamente obstáculos de até `PLAYER.stepHeight` (0,3 m) — *step-up* em `PhysicsWorld.moveBody(..., { stepHeight })` — e, ao descer, "gruda" no degrau de baixo (*snap-down* em `Player`) em vez de cair. No ar não há step-up. Escadas são só caixas em degraus (espelho ≤ 0,3 m); não há rampas.
- O salto de 25 cm por tick ao subir/descer degraus é suavizado **só na câmera** (`GameRenderer.smoothSteps`); a física continua exata.
- Tipos de collider (`ColliderKind`): `structure` (paredes, piso — bloqueiam o raio de interação), `inspectable` (móveis com ID — não escondem a si mesmos), `blocker` (invisíveis, não bloqueiam o raio), `door`.
- Visual ≠ colisão quando necessário: `collide: false` para decoração (tapete, molduras, chamas). Para bloquear sem desenhar, use `blockers`.
- Portas: só colidem **totalmente fechadas ou totalmente abertas** (painel alinhado aos eixos); durante o giro são intangíveis. Uma porta **se recusa a girar** se o destino do painel ocupar o espaço do jogador.

## Sistema de objetos inspecionáveis (IDs)

Cada objeto inspecionável — e cada porta — tem um **ID próprio, único e permanente**. Tudo se liga por esse ID: texto, posição no nível, volume de interação, destaque visual, eventos e (futuramente) save/quests.

### Formato do ID

`<área>.<objeto>` em `lower_snake_case`, dois ou mais segmentos: `tavern_room.letter`, `tavern_hall.door_room_3`.
Regex: `^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$` (`INSPECTABLE_ID_PATTERN`).

- **Nunca renomeie nem reutilize** um ID que já existe — saves e flags de história vão depender dele. Crie um novo.
- Objetos iguais em lugares diferentes têm IDs diferentes (ex.: as três portas trancadas do corredor).

### Onde cada coisa vive

| O quê | Onde |
|---|---|
| Nome + textos (inglês) | `src/data/inspectables/<nivel>.ts` → `InspectableDef { id, name, text[], repeatText? }` |
| Posição no nível | `src/data/levels/<nivel>.ts` → `interactables: [{ id, bounds? }]` ou `doors: [{ id, ... }]` |
| Visual do objeto | sólidos marcados com `inspectableId` (via `place(..., id)` ou `tag(id, [...])`) |
| Registro e estado por ID | `logic/interaction/InspectableRegistry.ts` (duplicado ou ID inválido → erro; ID desconhecido → erro; conta inspeções; `serializeState`/`restoreState`) |
| Mira e interação | `logic/interaction/InteractionSystem.ts` (raio dos olhos, alcance 2,2 m, paredes bloqueiam) |
| Destaque visual | `render/LevelView.ts` (`meshesOf(id)`; cada mesh inspecionável tem material próprio) |

`text` aparece na primeira inspeção; `repeatText` (opcional) nas seguintes. Se `bounds` for omitido, o volume de interação é a união dos sólidos marcados com o ID, inflada em 4 cm. Use `bounds` explícito para objetos pequenos/finos ou sem geometria própria (ex.: a escada, a janela, o alçapão) e para objetos grandes que têm outros objetos em cima (ex.: o balcão — senão o volume dele engole a caneca).

### Validação

`GameWorld` roda `validateLevel()` ao carregar e **lança `LevelValidationError`** se: um ID colocado não existe no registro; um ID é colocado duas vezes; um sólido marcado aponta para um ID que não está em `interactables` nem em `doors` (marcar peças com o ID de uma porta é permitido — ex.: a tranca de carvalho da porta da rua); um interagível sem `bounds` não tem sólido marcado; um ângulo de porta não é múltiplo de π/2; um sólido com `rotation` colide; `axis` é usado fora de cilindro/cone. O teste `tests/tavern.test.ts` também exige que **todo `InspectableDef` do conteúdo seja colocado exatamente uma vez** no nível, e que cada objeto do térreo seja mirável de um ponto válido.

### Receita: adicionar um objeto inspecionável

1. Escolha um ID novo (`tavern_room.mirror`).
2. Adicione o `InspectableDef` em `src/data/inspectables/tavernUpstairs.ts` ou `tavernGroundFloor.ts`, conforme o andar (texto em inglês).
3. Na seção do nível (`levels/tavern/upstairs.ts`, `groundFloor.ts`...), adicione a geometria marcada: `...tag('tavern_room.mirror', [part(...), ...])` ou `...place(prefab(), at, turns, 'tavern_room.mirror')`.
4. Adicione `{ id: 'tavern_room.mirror' }` (ou com `bounds`) em `interactables`.
5. `npm run check`. Se possível, adicione um teste mirando no objeto (veja `lookAt` em `tests/helpers.ts`).

Para uma porta: adicione um `DoorDef` em `doors` (o `id` também precisa de `InspectableDef`; `locked: true` mostra o texto em vez de abrir).

## Níveis e conteúdo

- Um nível é **só dados** (`LevelDefinition`): `solids` (visual + colisão), `blockers`, `doors`, `interactables`, `lights`, `spawn`, `background`.
- Níveis grandes são montados por **seções** (`LevelSection`, um arquivo por área) com `buildLevel(header, sections)`. Cotas compartilhadas entre seções (alturas dos pisos, escada) ficam em `dimensions.ts` — não repita números.
- Use os helpers de `prefabs.ts`: `slab(min, max)` para paredes/pisos, `part(center, size)` para peças, `place()` para posicionar prefabs, `tag()` para marcar peças avulsas.
- Formas: `box` (padrão), `cylinder`, `cone`, `sphere`. `axis: 'x' | 'z'` deita cilindros/cones (barris, toras); `size` continua sendo a caixa no mundo. `rotation` (radianos, ordem Y-X-Z) é **só visual** e exige `collide: false` (corrimão inclinado, chifres, a lanterna torta).
- Andares: o piso de cima (y ∈ [−0,3, 0]) é o teto do térreo; o térreo fica em `GROUND.floor` (−3,25).
- Paredes sobem até dentro da laje do teto (`W = H + 0.2`) para não vazar luz na emenda.
- Materiais são chaves (`MaterialKey` em `schema.ts`); para criar um novo, adicione a chave no schema **e** a entrada em `render/materials.ts`.
- Luzes são dados visuais (a lógica ignora). `flicker: true` faz a cintilação de vela/tocha no render. A sombra da luz direcional (luar) é ajustada automaticamente aos limites do nível.
- **Luz atravessa pisos e paredes** se a luz não projetar sombra. Uma luz forte embaixo de um cômodo construído (ex.: candelabros e lareira do salão, sob o quarto e o corredor) precisa de `castShadow: true`; luzes fracas e de alcance curto, ou sob áreas não construídas, podem ficar sem sombra.
- Sombras são **estáticas**: cada mapa é desenhado uma vez e só é redesenhado enquanto uma porta gira ao alcance da luz (`LevelView.refreshShadowsNear`). Peças minúsculas (< 12 cm) não projetam sombra; velas e correntes também não (ao lado da luz, fariam sombras gigantes) — use `castShadow: false` em peças que ficam junto de uma luz.
- Seja comedido com luzes pontuais: cada uma pesa em todo o shader. Hoje são 11 (5 com sombra).
- O mapa ASCII no topo de cada seção (`upstairs.ts`, `groundFloor.ts`) deve ser atualizado quando o layout mudar.

## Testes e verificação

- `npm run check` precisa passar antes de qualquer commit.
- A lógica é testada **sem navegador** (Vitest, ambiente `node`): física (incluindo degraus), portas, registro de IDs, validação e um teste de integração que anda do quarto ao corredor, desce a escada até o salão e sobe de volta, além de mirar em cada objeto do térreo.
- Toda mudança em lógica/colisão/interação deve vir com teste em `tests/`. Use `run(world, segundos, input)` e `lookAt(world, ponto)` de `tests/helpers.ts`.
- Mudanças visuais: rode `npm run dev` e confira no navegador (ou screenshot com Playwright usando `window.game` para posicionar a câmera).

## Faça / não faça

- ✅ Mantenha a lógica determinística e livre de three/DOM; injete dados pelo construtor.
- ✅ Toda comunicação lógica → UI/áudio por `GameEvents`. Novos eventos vão em `logic/events/gameEvents.ts`.
- ✅ Constantes de gameplay em `logic/constants.ts`; nada de números mágicos espalhados.
- ✅ Textos do jogador em inglês, tom narrativo, frases curtas.
- ❌ Não importe `three` fora de `src/render/`.
- ❌ Não leia meshes do three para decidir gameplay (colisão, mira, gatilhos) — isso é papel da lógica.
- ❌ Não mude estado da simulação a partir de `render/` ou `ui/`.
- ❌ Não use `Math.random()` na lógica (quebra o determinismo); se precisar, injete um PRNG com seed.
- ❌ Não renomeie IDs de inspecionáveis existentes.
- ❌ Não adicione cenários além dos dois andares da taverna sem pedido explícito (rua, cozinha, porão e os outros quartos continuam fechados).
- ❌ Não use anacronismos nem nomes de franquias existentes (veja "Cenário e tom").
