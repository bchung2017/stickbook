# CLAUDE.md

stickbook is a dictionary of stick-figure actions for the "What It Cost" films: each action is written once, reviewed
once by the operator from a strip and a clip, then reused. `README.md` has the layout and the API.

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
- Merge to main after every commit (deploy skill, `DEPLOY_VERIFY="npm run preview"`). Don't let finished work sit on
  a feature branch.

- Reference pictures come from `reference/lookup.mjs` (headed browser, `xvfb-run -a`) and are committed to `references/<action>/`; `reference/README.md` records which sources and wordings work. Text about an action is not a reference: preview fails a new action with no pictures. Look at the grid before drawing and again against the finished strip. If no source returns a usable grid, ask the operator for pictures.
