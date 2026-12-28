# stickbook

A dictionary of stick-figure actions: each one written once, reviewed once from a strip of frames, then reused.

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

## Body language (`src/gestures.js`)

How a person carries himself while he stands, as poses over time: `akimbo(t)`, `laugh(t)`, `waveOff(t)`, `pressPoint(t)`,
`holdBack(t)`. The five actions above each play one of them. They are poses, not drawings, so a scene can blend from one
into the next with `mix()` from the kit (a man laughs, waves the other off, then stands with his hands on his hips).
A hand that rests on the figure's own body (hip, belly) is solved to that point and measured like any other contact.
An arm may carry a fourth number, `[flex, out, bend, foreOut]`, which swings the forearm sideways on its own: that is what
lets a hand come back in to the hip while the elbow points out.

## Contact (`src/world.js`)

When two bodies touch, or a body touches a thing, the contact is declared and the bodies are solved from it. A world
holds entities with components. One entity is the root, placed by hand: the one who leads. Every other body is solved
backwards from the point where it holds something already solved: where it stands, how far it leans, where its arms
go. A dragged body hangs from its hands with its heels on the ground. Nobody types a distance between two people.

Every link is measured after solving. An action that uses contact reports `miss` (the worst gap, in body heights) and
declares `contactFrom` / `contactTo`; `npm run preview` samples it 30 times a second and fails above 2%.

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
