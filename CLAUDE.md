# CLAUDE.md

stickbook is a dictionary of stick-figure actions for the "What It Cost" films: each action is written once, reviewed
once by the operator from a strip and a clip, then reused. `README.md` has the layout and the API.

Since 2027-01-02 it is also a skeleton with skins on top (operator: treat the original stickbook as the skeleton and
rigging, and add skins over it). `src/stick.js` is the skeleton and the stick figure; `src/skin.js` draws any skin on its
joints; `skins/<category>/` holds them, listed in `skins/index.js`. The first category besides the stick figure is the
shape character, and its first two skins are Hat and Heart, a pair for a separate channel of that name.

Rules set by the operator:

- Before drawing any new action, search the web for "<action> side view", study real examples, and record what they
  show in the action's `reference` field. The operator will not critique body mechanics action by action; an action
  that contradicts its references is not ready to show.
- Contact is solved, never typed. Two bodies, or a body and a thing, that touch go through `src/world.js`: one root
  (the one who leads), everything else solved backwards from the contact. No hand-set distances between people.
- `npm run preview` must pass before anything is shown: every new action has a reference, every declared contact
  holds within 2% of figure height.
- Compare the strip with the references yourself first. Show the operator a strip and a clip (`--clip`), once.
- Only the operator sets `status: 'approved'`. Changing an approved action puts it back to `unreviewed`.
- Actions lifted from the film keep their code unchanged; say so in `source`. New ones say `new`.
- The introduction sequence in `intro/sequence.js` is approved; change its beats only with a new review.
- A conversation is a volley (operator, 2026-12-28: "Conversations are like a tennis ball. The ball is in their court or
  yours."). Two people who talk go through `src/volley.js`: one has the ball and gestures, the other listens, then they
  change over. Never two people gesturing at once.
- No gesture is looped over and over (operator, 2026-12-28: the same frustrated shake, scene after scene, "reads as slop").
  A turn or a scene is a `phrase()` of different gestures, each played once, and a person keeps his whole character: the
  one who knows is frustrated, and also passionate, curious, patient and detail-minded, each shown as its own animation.
- Merge to main after every commit (deploy skill, `DEPLOY_VERIFY="npm run preview"`). Don't let finished work sit on
  a feature branch.

- Reference pictures come from `reference/lookup.mjs` (headed browser, `xvfb-run -a`) and are committed to `references/<action>/`; `reference/README.md` records which sources and wordings work. Text about an action is not a reference: preview fails a new action with no pictures. Look at the grid before drawing and again against the finished strip. If no source returns a usable grid, ask the operator for pictures.
- A skin draws; it does not pose. Poses, `reach()` and contact stay the skeleton's, at the skin's own proportions
  (`bones()`, `skinReach()` in `src/skin.js`). Don't change `src/stick.js` or an action to suit a skin: every film made so
  far draws through them.
- A skin has a `status` like an action, and only the operator sets it to `approved`. Hat and Heart follow the operator's
  drawing (`references/skins/hat_and_heart/models.jpg`) and the notes in `skins/shape_character/heart.js`; roundness is
  what makes them read as cute, so no points or straight edges on either.
