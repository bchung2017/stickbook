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
- Contact has a depth as well as a place (operator, 2027-01-02, of a girl whose hand was under the page she was reading,
  with a loose dot drawn on top for a finger: "we should have a pseudo z depth", "include proper z depth"). Anyone who
  grabs, holds, touches, wears or carries a thing goes through `interact()` in `src/depth.js`, which says for each hand
  how it is on the thing: `grip` (an edge: the hand behind, its outer half showing), `touch` (on the front: the whole arm in
  front) or `fist` (closed round it, or an arm round it: in front). It puts the hands there and the layers in order.
  Never paint a figure and then the thing he holds, or the other way round, and never draw a hand, a finger or a dot for
  one by itself: a hand is the end of an arm. `previews/holds.png` shows every way of holding, facing both ways.
- Hands and fingers (operator, 2027-01-02). Hands come from `src/hand.js`, at the two sizes they are seen; `previews/hands.png`
  shows all of them. Never draw one by hand in a film.
  - On a whole figure a hand is an approximation: `round` unless the pose says `handR: 'point'` (one short blunt nub at the
    side of the fist, along the arm, and never standing up out of the hand: `bodyHand()` keeps it near level) or `handR: 'flat'` (laid on a thing). "No need for accurate thumb to braille press - just a
    single nub if necessary": put it roughly where it belongs and don't line it up with a letter or a dot.
  - Nothing else sticks out of a figure's hand: no thumb, no second finger, nothing longer than the hand is wide. The thumbs
    first drawn on a grip: "are those fingers??", "they look like they're flipping me off".
  - Filling the frame it is a shaped hand with an outline and a sleeve, `closeHand()`: `point`, `fist`, `flat` or `grip`. The
    operator likes "the shaped fist over the 'missing hand' rendition", with "a much shorter index pointer finger" and the
    thumb "tucked under". The pointing finger is at the side of the fist, never in the middle, and short; fingers are never
    spread.
  - On one thing, keep the two hands about a hand's width apart, so that neither reads as the other's finger (the session's
    reading, not the operator's words).
  - `point` in close-up is approved ("much better!"). `fist`, `flat`, `grip` and the two body-size hands are drawn to match it
    from `references/hands` and `references/hands_grip`, and have not been reviewed.
- Nothing spawns (operator, 2027-01-02, of a man throwing books on a fire, a new one in his hands each time: "magically
  spawns new books in his hands", "breaks physics"). The same for a person and for a thing, and it lives here now:
  - What is in the picture was there when the cut began, came in over an edge of the frame or through a door, or was taken
    from where it lay. It goes the same ways. Nobody and nothing pops up, fades, is swapped for another or jumps.
  - A thing has one `id` from the start of the cut to its end, and is drawn at every moment of it: in the crate, in the
    hands, in the air, in the fire (`route()` in `src/stage.js`). Ask of every thing in a hand where he got it, and show that.
  - A heap things are taken from goes down by one each time, and what they are thrown on keeps them.
- A large quantity is exaggerated, where the scene is already a mess (operator, 2027-01-02: "instead of a neat line of book,
  have a giant pile"; then, `mound()` "should only be called upon if there is a certain level of mess/entropy already present
  in the environment, like a book burning"). In a burning, a wreck, a looting or a floor of thrown-away tries, draw a
  mountain of the things, taller than the person beside it and running off the frame if it can, never a row or a tidy stack.
  In a calm scene draw no pile: "a student trying to read an A is not that chaotic and the pile looks out of place". A big
  number there is words on the screen or nothing. Words and numbers stay exact; it is the picture that exaggerates.
- Going behind is part of the thing (operator, the same day, of a girl drawn on top of the door that had shut behind her:
  "non-physical contact occlusion"; "the door + girl should be its own 'thing'"). The flag: a character whose occlusion is
  different at the end of a cut from what it was at the start. Whatever changed it (a door, a curtain, a cart) is then one
  thing with that character and is drawn with them by `passage()` in `src/stage.js`, never painted by itself.
- `audit()` in `src/stage.js` checks both, frame by frame; `checks.mjs` holds the cases it must catch. A film runs it over
  every cut before its pictures are locked.
- `npm run preview` must pass before anything is shown: every new action has a reference, every declared contact
  holds within 2% of figure height, and every hold in `holds.html` is read back from its pixels: what should be in front is.
  A way of holding that is not on that sheet yet is added to it before a film uses it.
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
- A loose part swings (operator, 2027-01-02, of a top hat whose open top jumped between shut and open: "always lerp Lid's
  lid so that it swings instead of snapping, never have it snap"). Anything hinged or hanging on a figure (a hat's lid,
  hair, a flap, a strap) goes through `swing()` in `src/swing.js`: sent to a new position it goes past it and settles, a
  jolt sets it flapping, and it bounces off what it closes against. Never choose its position from a mood or a flag, and
  never let it jump when the figure turns round: carry it across.
  A frightened wearer's loose part trembles (operator, 2027-01-02: "when lid is scared, make the lid tremble while bouncing
  as needed, not pointed in a particular direction or up"): a `'tremble'` event for as long as the fear lasts, about a low
  rest position so that it chatters against its stop. Don't hold it raised or aimed anywhere while he is afraid.
- A skin draws; it does not pose. Poses, `reach()` and contact stay the skeleton's, at the skin's own proportions
  (`bones()`, `skinReach()` in `src/skin.js`). Don't change `src/stick.js` or an action to suit a skin: every film made so
  far draws through them.
- A skin has a `status` like an action, and only the operator sets it to `approved`. Hat and Heart follow the operator's
  drawing (`references/skins/hat_and_heart/models.jpg`) and the notes in `skins/shape_character/heart.js`; roundness is
  what makes them read as cute, so no points or straight edges on either.
