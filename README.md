# stickbook

A skeleton, a dictionary of actions for it, and skins to draw on it.

- **Skeleton** (`src/stick.js`): a figure posed from joint angles and projected to the screen, with its contacts solved
  (`reach()`, `src/world.js`). It can return its joints without drawing anything.
- **Actions** (`actions/`): each one written once, reviewed once from a strip of frames, then reused.
- **Skins** (`skins/`): what is drawn on the joints. The stick figure is one; the shape characters Hat and Heart are the
  first two others. See "Skins" below.

The first twelve are lifted from the long Rouse film (the studio repo, `bchung2017/content-factory`:
`production/src/rouse_2d.js`) with their scenery removed. The drawing and motion code is unchanged.

## Where it is used

The studio repo carries this one as a git submodule at `production/stickbook`, pinned to a commit. It is part of
Production, one of the departments a story passes through there.

- `python -m line actions` in the studio repo lists the approved actions from `registry.json`. Scripts name them in
  their visual notes and scenes play them.
- A scene plays an action with `act()` (`production/src/actions.js` for a film built from a script,
  `production/src/rouse_2d.js` for the Rouse film). `act()` refuses an action that is not approved.
- The studio's line runs unattended and never adds or changes an action. A motion with no entry is posed in the
  film from `src/kit.js` and named in that session's closing message: those are the candidates for new entries here,
  made by the rules below and reviewed by the operator.
- After a change here is merged, the studio repo moves its pin:
  `git -C production/stickbook fetch origin main && git -C production/stickbook checkout origin/main`, then commits
  `production/stickbook`.

## Use

```js
import { ACTIONS } from './actions/index.js';
import { play } from './src/play.js';

// g: a 2D canvas context. t: seconds into the action. x, y: where its anchor stands. H: figure height in px.
const out = play(g, ACTIONS.swing_maul, t, { x: 400, y: 900, H: 300, mirror: false, looks: [look] });
// out.toolTip, out.impact, out.handR ... in your coordinates, for whatever the action touches.
```

Every action is a pure function of `t`, so any frame can be drawn on its own. `looks` dresses the actors (see the
comment at the top of `src/stick.js`); leave it out for plain figures. `mirror` flips an action left to right.

## The dictionary

`registry.json` is the machine-readable list (name, description, actors, props, parameters, duration, status, known
issues). `npm run preview` rewrites it and renders `previews/<name>.png`, 8 frames per action. Add `--clip` for
`previews/<name>.mp4`, the action in motion.

| Action | Status | From | What it is |
|---|---|---|---|
| `swing_maul` | approved | new, from references | Two-handed overhead swing onto a stake: hands from above the head down to hip height |
| `shovel_dig` | approved | film: stoker, bury | Dig at the feet and throw |
| `fall` | approved | film: falls | Running figure pitches onto its face |
| `get_up` | approved | film: falls | Prone, through one knee, to standing |
| `crouch` | approved | film helper | Held pose, bent over work |
| `kneel` | approved | film: falls | Held pose. Known issue: reads as a lunge |
| `hand_over` | approved | film: father | Seated man slides a paper across a table, standing man takes it |
| `point` | approved | film: worried | Standing, one arm held out |
| `roll_barrel` | approved | film: celebrate | Walking, pushing a barrel along the ground |
| `pump_lever` | approved | film: pump | Working a long lever. Known issue: hands leave it on the down-stroke |
| `carry_person` | approved | film: carried | Two men carry a third and lay him down |
| `drag_person` | approved | new, contact-solved | Two men take a prone man by the hands and drag him |
| `handshake` | approved | new, contact-solved | Two standing men shake hands |
| `talk` | approved | film: talk() | Standing and talking |
| `climb_ladder` | approved | new, contact-solved | Climbing a leaning ladder at arm's length, one limb at a time |
| `turn_crank` | approved | new, hands held on the handle | Turning a hand crank on a windlass, loops |
| `recoil` | approved | new | Flinching back from heat or a blast: one arm out, the other over the eyes |
| `hands_on_hips` | unreviewed | new: gesture | Both hands on the hips, elbows out, chin up, rocking on the heels |
| `laugh` | unreviewed | new: gesture | Laughing at someone: head thrown back, one hand on the belly, one on the hip, bouncing |
| `wave_off` | unreviewed | new: gesture | Waving someone off: elbow low, forearm flicked out at him twice, the other hand on the hip |
| `press_point` | unreviewed | new: gesture | Pressing a point on someone who is not listening: leaning in, one hand beating out the words, checking himself, starting again |
| `hold_back` | unreviewed | new: gesture | Holding it in: rigid, arms straight and away from the body, fists shaking, one slow breath |
| `enthuse` | unreviewed | new: gesture | Explaining something he loves: arms thrown open wide, palms up, gathered in and opened again |
| `examine` | unreviewed | new: gesture | Looking closely at a thing in the hand: held up before the eyes, head bowed to it, a finger run along it |
| `count_off` | unreviewed | new: gesture | Counting points off: one hand held flat, the other coming down on it three times, then a look up |
| `wait_patiently` | unreviewed | new: gesture | Waiting his turn: upright, hands clasped in front, a slow breath, a nod now and then |
| `ponder` | unreviewed | new: gesture | Wondering: hand at the chin, the other forearm across the body, the hand coming away with a thought |
| `converse` | unreviewed | new: volley | Two people talking in turn: one speaks with his hands, the other listens, then they change over |

## Skins (`src/skin.js`, `skins/`)

The skeleton and the drawing are separate (operator, 2027-01-02). `stick.js` works out where the joints are; a skin draws
a character on them. A skin may carry its own proportions (`bones`), so the same pose gives a tall thin figure or a short
round one, and its own `height` beside other figures.

```js
import { SKINS } from './skins/index.js';
import { dress, bones, skinReach } from './src/skin.js';

// Same placement as stick(): the lowest foot on the ground line y at x. Give both the same H; Heart comes out 0.94 of Hat.
let hat = { yaw: 4, legR: [0, 4, 0], legL: [0, 4, 0], armR: [0, 20, 10], armL: [0, 20, 10] };
hat = skinReach(SKINS.hat, hat, 'R', [520, 610], 300, 800, 400);      // reach() at the skin's proportions
const j = dress(g, SKINS.hat, 300, 800, 400, hat, { mood: 'smile' });   // j.handR, j.body ... in your coordinates
const m = bones(SKINS.heart, 620, 800, 400, pose);                      // joints only, nothing drawn
```

| Category | Skin | Status | What it is |
|---|---|---|---|
| stick figure | `stick` | approved | The original figure, drawn by `stick.js` unchanged; a `look` dresses it |
| shape character | `hat` | unreviewed | A pale blue egg whose body is also his head: small hat with a pink band, bow tie, dot eyes |
| shape character | `heart` | unreviewed | A slim pale pink heart whose body is also her head: side-swept hair, side bunch, flower, large eyes, pink shoes |

A **shape character** (`skins/shape_character/kit.js`) is one closed, outlined, flat-filled shape that is head and body at
once, with short tube limbs, mitten hands and a face on the shape. It is told apart by its silhouette. It uses only the
skeleton's hip, hip-to-neck line, elbows, hands and feet. Moods: `smile`, `happy`, `shy`, `oh`. Its arms join the shape below
the face (Heart's shoulders are set low for that), and `points()` in `src/skin.js` gives the eyes and mouth on screen for
a pose that has to find them. A new one is a file in
that folder: its outline (`path`), sizes, colours, face and its own parts (hair, hat), then a line in `skins/index.js`.

`skins.json` is the machine-readable list. `npm run preview` renders `previews/skins/<skin>.png` (six poses, the same for
every skin, with the skeleton drawn over the first) and a sheet for each pair (`previews/skins/hat_and_heart.png`), and
fails if the pair's held hands miss by more than 2% of figure height. `npm run preview -- --skins` renders only these.
The operator's drawing of Hat and Heart is `references/skins/hat_and_heart/models.jpg`.

What a shape character cannot do yet:

- **Play the actions.** `play()` still draws every action as stick figures. The actions solve their contacts at the stick
  figure's proportions, and a shape character's arms are shorter than its body is wide, so most of them would not reach.
  An action for shape characters is written against `dress()` and `skinReach()`.
- **Turn past profile.** Up to profile the shape turns as a solid: its outline changes with the turn where it should
  (Heart is a heart from the front and a thinner teardrop from the side), the far eye narrows and goes, the far arm is
  hidden behind the shape, and a character's own parts hide or come forward (Heart's bunch and flower). There is no back view;
  beyond about 90 degrees either way the face is still drawn.
- **Act with the body.** No squash and stretch, no blinking, no hair or hat that lags behind a move. Those belong in the
  shape character kit when they are made; `swing()` (below) is what a lagging part is driven by.
- **Reach far.** Two of them hold hands facing front, not in profile.

## Loose parts (`src/swing.js`)

A hat's lid, hair, a flap or a strap is a weight on a spring, never a switch between two positions. `swing(rest, events)`
returns its position as a function of t alone:

```js
import { swing } from './src/swing.js';
const lid = swing(16, [[1.1, 78], [1.55, 'kick', 14], [6.95, 16]], { stop: [12, 170] });   // degrees
lid(t)   // flung open at 1.1 s (past 78, then settling), flapped by a jolt at 1.55 s, swung shut at 6.95 s
```

An event is `[when, new rest]`, `[when, 'kick', size]` or `[from, 'tremble', size, until]` (an irregular shake for as long
as the wearer is frightened or cold, so the part is never held pointing one way). `hz` is swings a second, `damp` how soon it dies away, `stop` what
the part bounces off, and after `settle` seconds an event is exactly over, so a loop closes if its last event is that long
before the end. When a figure turns round, move the part's hinge across with a number that goes from one side to the
other; don't flip it with the face.

## Body language (`src/gestures.js`)

How a person carries himself while he stands, as poses over time. For the arrogant: `akimbo(t)`, `laugh(t)`, `waveOff(t)`.
For the one who knows: `pressPoint(t)` and `holdBack(t)` when he is frustrated, and `enthuse(t)` (passion), `examine(t)`
and `ponder(t)` (curiosity), `countOff(t)` (detail), `waitFor(t)` (patience) when he is not. For anyone: `listen(t)`.
Each gesture action above plays one of them. They are poses, not drawings, so a scene can blend from one
into the next with `mix()` from the kit (a man laughs, waves the other off, then stands with his hands on his hips).
A hand that rests on the figure's own body (hip, belly) is solved to that point and measured like any other contact.
An arm may carry a fourth number, `[flex, out, bend, foreOut]`, which swings the forearm sideways on its own: that is what
lets a hand come back in to the hip while the elbow points out.

## Conversation (`src/volley.js`)

A conversation is a volley: the ball is in one court at a time (operator, 2026-12-28). Whoever has it speaks with his
body; the other listens, nearly still, and answers only when it comes over. Two people gesturing at once is not a
conversation.

```js
import { volley, converse, phrase } from './src/volley.js';

// [who has the ball, until when (s), his gesture for that turn]; `from`: the first turn began before the cut.
const V = volley([[0, 1.0, enthuse], [1, 2.7, laugh], [0, 5.0, countOff]], { from: -0.6 });
const [a, b] = converse(t, V, [{ hear: (t) => waitFor(t) }, { hear: (t) => akimbo(t) }]);
```

- `volley()` works out who has the ball at `t`. A hand-over takes `pass` seconds (0.36): the one giving the ball up
  finishes first, and the one taking it starts a moment later, so for an instant both are still.
- `converse()` returns everyone's pose: the speaker's gesture, timed from the start of his own turn, and the others'
  `hear` pose. How a person listens is part of his character: the arrogant listen with their hands on their hips, the
  patient with their hands clasped.
- `phrase(u, [[until, gesture], ...])` plays one person's gestures in order, each once from its own beginning. No
  gesture is looped for a whole scene, and a person does not make the same gesture in scene after scene: a man who only
  ever presses his point and shakes is a man with one feeling.

## Contact (`src/world.js`)

When two bodies touch, or a body touches a thing, the contact is declared and the bodies are solved from it. A world
holds entities with components. One entity is the root, placed by hand: the one who leads. Every other body is solved
backwards from the point where it holds something already solved: where it stands, how far it leans, where its arms
go. A dragged body hangs from its hands with its heels on the ground. Nobody types a distance between two people.

Every link is measured after solving. An action that uses contact reports `miss` (the worst gap, in body heights) and
declares `contactFrom` / `contactTo`; `npm run preview` samples it 30 times a second and fails above 2%.


## The stage (`src/stage.js`)

Nothing spawns, and going behind a thing is part of the thing. The rules are in `CLAUDE.md`; this is the code.

- `route(u, [[until, (k, u) => place], ...])`: where a thing is over a cut, one leg after another, each beginning where the last
  one ended. Draw it with `interact()` while it is held and `loose(g, thing, z)` (`src/depth.js`) while it is not, with the same
  `id`. `carry(parts, side, thing, g)` is for a second thing in the other hand.
- `passage(g, door, [{ parts, where }])`: a door and everyone who goes through it. `where` is `'here'` (in front of the wall),
  `'beyond'` (in the opening only, behind the leaf, and not at all once it is shut), or `'left'` / `'right'` (coming out past
  that jamb). Returns layers for `paint()`.
- `mound(n, { x, floor, w, h })`: where each of a great many things lies in a heap, in the order to paint them. Only for a scene that is already a mess.
- `audit(frames)`: set `globalThis.STAGE = []` before each frame, draw, keep the list; it says what appeared, went, jumped, had no
  `id`, changed sides of a door outside its opening, or went from in front of a thing to behind it without being one with it.

`previews/stage.png` shows both, and `node checks.mjs` runs the made-up stages `audit()` has to judge right.

## Hands (`src/hand.js`)

Two sizes. A hand filling the frame: `closeHand(g, 'point' | 'fist' | 'flat' | 'grip', { x, y, s, rot, flip, press, skin,
sleeve })`, placed by the point it touches; `grip` is drawn in two, `part: 'back'` before the thing and `part: 'front'` after
it. The same hand on a whole figure, a few pixels across: `round` by default, or the pose asks for `handR: 'point'` or
`handL: 'flat'`, and `stick()` draws it. `previews/hands.png` shows all of them. The rules are in `CLAUDE.md`, "Hands and
fingers".

## Depth: a person and a thing (`src/depth.js`)

`world.js` says where a hand goes; `depth.js` says what is in front of what. `stick()` paints a figure in one go, so a
thing he handles could only go over all of him or under all of him. Here he comes apart into layers (each arm, the body,
the head), each with a `z` in px toward the viewer, and so does the thing:

```js
import { interact, figureParts, layer, paint } from './src/depth.js';

const page = { x: 540, y: 720, w: 128, h: 92, rot: -0.03, draw: (g) => { /* about its own middle, upright */ } };
const hold = interact(g, page, [{
  x: 430, y: 1010, H: 500, pose, look,
  hands: { far: { how: 'grip', at: [-0.1, 0.5] }, near: { how: 'touch', at: [0.02, -0.06] } },   // at: in the page's width and height
  over: { body: drawSkirt, head: drawFace },   // what a film draws on a figure, put in at the right depth
}]);
paint(layer(-500, drawRoom), figureParts(g, { ...helper, z: -40 }).parts, hold.parts);          // far to near
```

- `near` is the arm on the viewer's side (his left when he faces right), `far` the other; `R` and `L` also work.
- `grip` is by the edge: the hand behind, its outer half showing. No thumb is drawn over it. `touch` is on the front: the whole arm is in front. `fist` is
  closed round it, or an arm round it: in front.
- Several figures can have hands on one thing: handing it over, two reading one page.
- Arms are solved with `reach()`, and swung in across the body only where their own plane will not get there. `hold.figures`
  gives each one's joints and `gap`, how far each hand is from its point as a share of his height. Keep it under 2%.
- `carry(parts, side, thing, g)` puts a second thing in his other hand, just under that arm: a lamp, a spike.
- `z` on a figure says how near he stands; everything of his moves with it.
- `stick(..., { parts: [] })` is the same drawing in layers. Without `parts` nothing about `stick()` changed.

`npm run preview` draws `previews/holds.png`: eight ways of holding a thing, facing right and left, each checked from its
pixels (a hand on the front is seen, a gripping hand is behind with its outer half showing) and for reach. Only the stick figure
comes apart so far: a skin (`dress()`) is still painted in one go.

## Introductions (`intro/`)

- `intro/detect.js`: which people in a brief are major. No model: share of narration words, sections present, with
  pronouns carried to the last person named. `node intro/detect.js brief.md "Name One" "Name Two"`.
- `intro/sequence.js`: `INTRO`, the sequence every introduction follows, as data (per beat: seconds, cut, camera,
  light, action, text), and `drawIntro()`, which plays it for one person with one stickbook action.
- The sequence (three beats: detail, work, hold) is approved by the operator as the shape of every introduction.
- `node intro/render.mjs` renders the two samples to `previews/intro_*.mp4` and a strip each.

## Adding an action

1. Look first. Search the web for "<action> side view" and study at least three pictures or clips of real people
   doing it. Write what they show into the action's `reference` field: where the hands are at each end of the motion,
   which way any tool points, how the feet and body are set. Draw from that, not from imagination.
2. Write `actions/<name>.js` in film coordinates (ground line y = 1090), with `film: { x, H }` naming its anchor and
   figure height. `play()` does the placing, scaling and mirroring.
3. Anything that touches (hands on a tool, a person, a rung) goes through `src/world.js` or reports `miss`, and
   declares `contactFrom` / `contactTo`.
4. List it in `actions/index.js` and run `npm run preview -- --clip <name>`. It fails if a new action has no
   reference or a contact misses by more than 2% of figure height.
5. Compare the strip against the references yourself before showing it. Then the operator reviews the strip and clip
   once; set `status: 'approved'` when they pass it. A later change puts it back to `unreviewed`.

`status` starts as `unreviewed`. Only approved actions should be offered to a script.

## Needs

Node 22 and Playwright with Chromium, for the previews only (`NODE_PATH=$(npm root -g) npm run preview` where
Playwright is installed globally).
