# Working on jpwilson.github.io

This is the personal home page of Jean-Paul "JP" Wilson, live at https://jpwilson.github.io/. GitHub Pages builds it from the root of `main` and the change is live within about a minute. Changes go straight to `main`; there are no pull requests.

## How it is built
- `index.html` holds the data, the layout, the card, input handling and the draw loop. There is no framework and no build step for the page itself.
- The module files (`fx.js`, `glue.js`, `antics.js`, `shapes.js`, `looks.js`, `run.js`, `globe.js`, `trip-map.js`) each register into `window.JPX` from inside an IIFE. A top-level name in a module that the inline script also declares blanks the whole page, so keep everything inside the IIFE.
- When you change a script file, bump its `?v=N` in the `<script src>` tag in `index.html` so browsers fetch the new copy.

## THE RULE: content and the text copy
> All content lives in the data section of `index.html`, between the `/* ---------- data ---------- */` and `/* ---------- vectors ---------- */` comments.
> After changing anything there, run `node _tools/build.mjs` and commit `index.html` and `llms.txt` together.
> The build rewrites the text copy that search engines and AI assistants read.
> A commit hook and a GitHub check (`.github/workflows/check.yml`) run `node _tools/build.mjs --check`. If the check fails, run the build and commit the result.
> The check also fails once an upcoming race's date has passed, because the text copy then needs rebuilding. The fix is the same.

One-time setup in each clone, so the commit hook runs: `git config core.hooksPath .githooks`

When the job title or employer changes, change it in four places, which the build checks against each other: the first Work entry and the root `bio` in the data section, and in the head the `<title>`, the meta description and the JSON-LD.

The share image (`og.png`) and the icon files are drawn from the real page by `_tools/art.js`; its header says how to run it. The share image carries the tagline "Lead AI Engineer at Nerdy. Founder. Marathon runner.", so a job change means editing that line in `_tools/art.js` and redrawing. The build does not check this one.

## Security
- Content-Security-Policy: the page loads nothing from other sites. Scripts, styles, fonts and images are all local. Anything new that loads from elsewhere will silently fail unless the policy on line 5 of `index.html` is widened, and it should not be.
- Values from the address (`location.hash`, query switches) must never index a plain object. Use `Object.hasOwn`, `findIndex` or objects made with `Object.create(null)`.

## Preview switches
`?shape=<name>`, `?play=<antic>`, `?look=molecule|goo|sticker|classic`, `?calm=<seconds>`

## Testing
Serve the folder with `python3 -m http.server` and drive it in headless Chrome. Collect console errors and any Content-Security-Policy "Refused" line. The phone layout starts at a width of 640px.

## Leave alone
The `review/` folder is another session's scratch space. Do not edit or delete it.

## What the owner has asked for, and must be kept
- No "Portfolio" label beside his name.
- A click on his name reloads the home view and toggles the About card.
- GitHub and LinkedIn icons sit under his name on phones.
- Family labels show the relation on line 1 and the place on line 2, and say "Mother", not "Mom".
- The tab icon is a bold "JP" stepping through the branch colours.
- The LinkedIn address is `https://www.linkedin.com/in/jeanpaulwilson/`. Never use `/in/jpwilson`, which is someone else.
