# stickbook

A dictionary of stick-figure actions: each one written once, reviewed once from a strip of frames, then reused.

The first twelve are lifted from the long Rouse film (`cs2-content-pipeline`, `three_studio/src/rouse_2d.js` and
`stick2d.js`) with their scenery removed. The drawing and motion code is unchanged.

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
issues). `npm run preview` rewrites it and renders `previews/<name>.png`, 8 frames per action.

| Action | From scene | What it is |
|---|---|---|
| `swing_maul` | rush | Two-handed overhead swing onto a stake |
| `shovel_dig` | stoker, bury | Dig at the feet and throw |
| `fall` | falls | Running figure pitches onto its face |
| `get_up` | falls | Prone, through one knee, to standing |
| `crouch` | (helper) | Held pose, bent over work |
| `kneel` | falls | Held pose. Known issue: reads as a lunge |
| `hand_over` | father | Seated man slides a paper across a table, standing man takes it |
| `point` | worried | Standing, one arm held out |
| `roll_barrel` | celebrate | Walking, pushing a barrel along the ground |
| `pump_lever` | pump | Working a long lever. Known issue: hands leave it on the down-stroke |
| `drag_person` | drag | Two men drag a third by the hands |
| `carry_person` | carried | Two men carry a third and lay him down |

Not in the film, so not here yet: climbing a ladder, turning a crank, recoiling with the face shielded, and a
standing hand-to-hand pass.

## Adding an action

1. Write `actions/<name>.js` in the coordinates of the scene it comes from (ground line y = 1090), with `film: { x, H }`
   naming its anchor and figure height. `play()` does the placing, scaling and mirroring.
2. List it in `actions/index.js`.
3. `npm run preview`, look at the strip, and set `status: 'approved'` once the operator has passed it.

`status` starts as `unreviewed`. Only approved actions should be offered to a script.

## Needs

Node 22 and Playwright with Chromium, for the previews only (`NODE_PATH=$(npm root -g) npm run preview` where
Playwright is installed globally).
