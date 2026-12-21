# Reference lookup

Before a new action is drawn, look at pictures of it from the side. `lookup.mjs` fetches a grid of them:

    NODE_PATH=$(npm root -g) node reference/lookup.mjs climb_ladder "climbing a ladder"
    node reference/lookup.mjs --mark bing junk "why"

It writes `references/<action>/<source>.png` and `source.json` (source, query, date). Commit both with the action.

## What changes without code

`sources.json` holds the query wordings and the sources. A source is a results page to screenshot (`page`) or a JSON
search API whose thumbnails are laid out in a grid (`api`, with `thumbs` the path to the thumbnail URLs). Sources are
tried in order of `state`: good, untried, junk, failing. A run that fails marks the source `failing` with the date and
the error; `--mark` records what a grid was worth when looked at. So a source that dies sinks, and a new provider or a
new wording is one more entry in the file.

## What was found (2026-12-21, cloud session, no key)

Nothing works yet. A grid has to come from a keyed API.

| Source | Result |
|---|---|
| Bing images page | Loads, but answers a headless browser with unrelated pictures (portraits, a dog, eardrums) |
| DuckDuckGo images page | "Unexpected error" page |
| Google images page | Loads with no images |
| Brave images page | HTTP 429 |
| Yahoo images page | HTTP 500 |
| Wikimedia Commons API | HTTP 429 |
| Openverse API | HTTP 429 |
| Brave Search API | Reachable; HTTP 422 without a key. Untested with one |
| Session's own web search | Text and links only, no pictures |

Not allowed: making the headless browser pass for a person's (changed user agent, hidden automation flags).

Until a source is `good`, a new action needs pictures from the operator, and its `reference.from` must say what was
actually seen.
