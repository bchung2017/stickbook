# Reference lookup

Before a new action is drawn, look at pictures of it from the side. `lookup.mjs` fetches a grid of them:

    NODE_PATH=$(npm root -g) xvfb-run -a node reference/lookup.mjs climb_ladder "climbing a ladder"
    node reference/lookup.mjs --mark bing junk "why"

It writes `references/<action>/<source>.png` and `source.json` (source, query, date). Commit both with the action.

## What changes without code

`sources.json` holds the query wordings and the sources. A source is a results page to screenshot (`page`) or a JSON
search API whose thumbnails are laid out in a grid (`api`, with `thumbs` the path to the thumbnail URLs). Sources are
tried in order of `state`: good, untried, junk, failing. A run that fails marks the source `failing` with the date and
the error; `--mark` records what a grid was worth when looked at. So a source that dies sinks, and a new provider or a
new wording is one more entry in the file.

## What was found (2026-12-21, cloud session, no key)

A headed browser on Brave's image page works. Run the lookup under `xvfb-run -a`.

| Source | Headless | Headed |
|---|---|---|
| Brave images page | HTTP 429 | Clean grid of relevant pictures |
| DuckDuckGo images page | Error page | Results load, but a bot challenge covers them |
| Google images page | No images | No images |
| Bing images page | Unrelated pictures (portraits, a dog, eardrums) | Not looked at |
| Yahoo images page | HTTP 500 | Not tried |
| Wikimedia Commons API, Openverse API | HTTP 429 | n/a |
| Brave Search API | HTTP 422 without a key | n/a; costs credits, not needed |

Not allowed: changing the user agent or hiding automation flags, or solving a bot challenge.

Wording matters more than the source: "man turning a hand crank winch" returned product shots, "man winding well
windlass crank handle bucket" returned people and engravings. Name the scene, not just the verb, and retry with another
wording before settling for a weak grid.

If every source fails, a new action needs pictures from the operator, and its `reference.from` must say what was
actually seen.
