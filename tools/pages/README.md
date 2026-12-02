# Component pages

The pages beside the library, built with Astro: the landing page at `/` (`src/pages/index.astro`), a page per component
(`/components/composer`), a Markdown copy of each (`/components/composer.md`) for AI tools, the docs (`/docs/introduction`
and its `.md`), the sitemap and `_redirects`. The library (`/library`) lists every component, so there is no separate list:
`/components` redirects to it, and each old section page (`/components/status`) to its section there (`/library#s-status`).
The library used to be the home page: the landing page sends its old addresses (`/#/changelog`, `/#s-status`) on to it.
Only the live components (`tools/site/live.js`) get a page; the others redirect to `/library` (302) until they go live, and
their thumbnails, share images and wall pictures stay out of the published `components/` folder (`publish.mjs`).

The library itself is still built by `tools/site`, as `library.html`. These pages read what that build writes, so build it
first:

```sh
cd ../site && npm run build      # writes ../pages/data/site.json, the sections and cards in page order
cd ../pages && npm install
npm run build                    # builds into dist/, then copies index.html, components/ and sitemap.xml to the repository root and writes _redirects
```

(or `npm run pages` from `tools/site`). Cloudflare Pages serves the repository as it is, so the built pages are committed,
like `library.html`.

## The landing page

`src/pages/index.astro` is the page at `/`: full width, with the site's header and footer and no sidebar. It shows what
the library is with the components themselves: a centred title, one line and two buttons; right under them, a bento of
twelve of the library's most distinctive components playing live, each its own card on the page in one of three stacks
(two from 1100px, placed by a small script; no row of metric cards). A card is as tall as it is right now and grows and
shrinks as it plays, pushing only what is under it in its stack, so no card has room left empty under it; the cards and
their stacks are chosen, from each candidate's height sampled live over a full run in every style, so the stacks' feet stay
close to level. Then the templates' views (the Sales CRM's Accounts, Pipeline, Calendar, Forecast and Reports, the
Workflow editor, the Dashboard builder and the Whiteboard), live in one frame on the site's grey with a switch over it, taking turns (`src/device/frame.js`, with
`?embed=1`, which hides the site's header, `nav=0`, which hides the app's sidebar and the header button that opens it, and
`view=`, which picks the CRM's view; another view of an open app is switched to in place; the Workflow editor opens on its
last test run). The apps never trap the page's scrolling (`passWheel`):
a mouse wheel over the frame scrolls the page until the reader clicks inside, and the app has it from then until the pointer
leaves the frame; a swipe up or down over it always scrolls the page, and a tap reaches the app; a wall of every component on the grey, rows of pictures
that drift in turn left and right and fade out at both sides, each linking to its page; Light or Dark and Blueprint, Soft
or Studio as two switches beside a demo (a pick restyles the whole page, the templates and the wall's pictures included);
how to install, with the files `npx designme add` writes in an editor (each file's name, length and first lines, read from
the registry, beside the component they make, live); questions, the heading kept in view beside the list; and DesignMe's
Book a call. Its section headings are large and centred (the landing page's exception to the 14px type rule;
`/?headings=small` shows them at 14px). There are no gradients: the page is white, with the site's grey behind the
templates, the wall and the styles demo. Nothing the reader is looking at
moves: the page does its own scroll anchoring, the same in every browser (a block wholly above the view that changes height
moves the view by as much, and a pick of style or theme keeps the control picked where it was), and the styles demo keeps
one height in every style. Each demo is the installed HTML, CSS and JS on the shared core, as on a component
page, loaded from the registry (`/r/<name>.json`) when it comes within a screen of the view; outside the bento, each stage
fits the tallest its component gets in the style on screen (`tools/site/card-heights.json`), so nothing below it moves
while it plays. Its counts come from the library's sections.

## What each page shows

- The live demo: the same HTML, CSS and JS that `npx designme add` installs, on the shared core. Blueprint's square
  corners stay inside the demo, so the page around it keeps the site's rounded controls (`demoCoreCss` in `src/lib/data.mjs`).
  The demo keeps the tallest the component gets (`tools/site/card-heights.json`), so nothing below it moves.
- Install commands, the written copy, usage in React, the props table (read from the component's TypeScript interfaces and
  their doc comments), the code, questions, the other components in its section, and previous and next.
- JSON-LD: the component as source code, its breadcrumbs, and its questions.

## Device views

The pages of full-screen components (the ones in `FULL_SCREEN`, `src/lib/templates.mjs`) have a Desktop / Tablet / Mobile
switch beside the demo. Desktop is the page itself; Tablet and Mobile show it with `?embed=1` (only the demo, filling the
window) in a frame 820 or 390 CSS px wide, scaled to fit (`src/device/frame.js` and `frame.css`).

The templates (whole app pages made of the components, and a showcase of them on the homepage) are parked on the
`templates` branch until they're picked up again; `src/lib/templates.mjs` and `templates-list.json` are their data.

`/templates/sales-crm` (`src/pages/templates/sales-crm.astro`) is a whole sales CRM screen made of the components, with an
agent working beside the rep: an accounts table (next step, health and the agent's suggestion per account), an agent inbox,
a week calendar, a deals board, a forecast and a details sheet, drawn with the components' installed CSS and classes, in
both styles and themes. Its layout is `src/templates/sales-crm/crm.css` and its data and interactions
`src/templates/sales-crm/crm.js`. It is noindex (a meta tag and `_headers`), and stays out of the sitemap, `llms.txt` and the
site's navigation until the owner decides where to link it. `publish.mjs` copies `templates/` to the repository root.

`/templates/workflow-editor` (`src/pages/templates/workflow-editor.astro`) is an agent workflow editor made the same way: a
sidebar of workflows, a canvas of steps that pans and zooms, a step inspector, test runs with a trace, a log and each step's
data, run history and versions. Its layout is `src/templates/workflow-editor/wf.css` and its data and interactions
`src/templates/workflow-editor/wf.js`. The parts the library doesn't have yet are written inside it with a `wfx-` prefix
(the step node and the + on a wire, the step picker, the data picker, the step inspector, the run drawer, the agent's fix
card and the version history), each self-contained so it can be promoted to a component later. Noindex, like the Sales CRM.

`/templates/dashboard-builder` (`src/pages/templates/dashboard-builder.astro`) is a store's dashboards (Overview, Sales and
Customers) and the builder that arranges them, made the same way. Edit widgets opens the builder: a palette of widgets on
the left, each a small drawing of the component it adds, and the dashboard's grid on a grey canvas, with its empty cells
showing. A widget is dragged from the palette onto the grid (a mouse or pen drag starts after 6px), or added to the end with
Enter, a click or a tap; a widget on the grid is dragged to move it (a finger holds it for a moment first), or picked up from
its move button with Space or Enter and moved with the arrow keys, each move read out to screen readers. Its toolbar sets its
width (one, two or three columns of a three-column grid) or removes it, with Undo. Cancel goes back to the last saved layout
and Save changes keeps the new one. On phones the canvas is one column and the palette opens as a sheet from the bottom (Add
widget). A dashboard is an ordered list of widgets and their widths; the grid places them in order, row by row, each in the
first place where it fits, and takes two columns, then one, on narrower screens. The widgets are the library's Stat cards, Line
chart, Bar chart, Donut chart, Funnel, Activity heatmap, Top pages, Account table and Notifications, drawn with their classes,
and a note. A short scripted demo opens the builder, drags a bar chart onto the dashboard, makes it full width and saves, on
the controller's waits: a mouse resting on the app holds it, the first click, key or touch ends it, and with reduced motion
(or `?demo=0`) it doesn't play. Its layout is `src/templates/dashboard-builder/db.css` and its data and interactions
`src/templates/dashboard-builder/db.js`; the parts the library doesn't have yet have a `dbb-` prefix.

`/templates/whiteboard` (`src/pages/templates/whiteboard.astro`) is a shared whiteboard made the same way: a dotted canvas
that pans and zooms (drag with the Pan tool, Space or the middle button, scroll, pinch, or ⌘ and scroll to zoom), sticky notes
in the core tag colours, text, shapes, connectors between items and a pen, on a tool rail whose tools all work and have keys
(V, H, S, P, E, R, A, T and C; a bar along the bottom on phones), a selection that moves, resizes, duplicates, reorders,
recolours and deletes (with its own right-click menu), and undo and redo of every change you make. The people on the board
have live cursors with their names in their own colour; a click on one in the bar follows their view (the canvas is edged in
their colour, and Stop or moving the view yourself ends it). Comments are pins on the board that open a thread (Comments),
listed from the bar. Ask the agent (⌘K, the Command palette) groups the notes into labelled frames by what they say and
writes a summary beside them, or redraws pen sketches that look like boxes, ellipses or arrows as shapes and connectors; its
run shows in Status pill, with Stop (the board goes back as it was) and, when it is done, Undo. A short scripted session
plays on its own, on the controller's waits (a mouse resting on the app holds it; the agent's own run keeps going): Jon adds
a note, you follow Ari while Ari sketches, the agent groups the notes and Sam comments on a frame, then it loops. The first
click, key, touch or scroll in the app ends it for good; Replay demo (in the site header, and in the board's menu) plays it
again; with reduced motion or `?demo=0` it doesn't play. Its layout is `src/templates/whiteboard/wb.css` and its data and
interactions `src/templates/whiteboard/wb.js`; the parts the library doesn't have yet have a `wbx-` prefix.

## Pictures

`shots.mjs` photographs every component from its own page once its demo has played, in the Soft style: a 640×400
thumbnail in light and dark for the cards (`public/components/thumbs`) and a 1200×630 picture for shared links
(`public/components/og`). They are committed. Take them again after a component's look changes, then build:

```sh
npm run build                                       # the pages the pictures are taken from
PW=$(npm root -g)/playwright node shots.mjs [names] # about 15 minutes for all 80; or npm i playwright and leave PW out
npm run build
```

`wall.mjs` takes the landing page's wall pictures: every component, framed as `shots.mjs` frames the thumbnails, in each
style and theme, 480×300, in `public/components/wall/<style>-<theme>/`. A page plays 25 components at once and stops each
at `shots.mjs`'s moment, so the six sets take minutes. A component that moment catches thin (an answer not yet written, a
closed picker) is taken again with `BEST=1`: it plays alone, and its picture is the moment it showed the most text. Take them
again after a component's look changes:

```sh
PW=$(npm root -g)/playwright node wall.mjs [names]    # needs ffmpeg
PW=$(npm root -g)/playwright BEST=1 node wall.mjs live-answer response-versions rich-text-editor answer-action-bar toast-stack status-pill thinking-states web-search agent-harness date-picker context-switcher step-loader toast thinking
```

`og.mjs` draws the site's share image, `og.png` at the repository root (1200×630), which a link to the landing page or the
library shows: the count and the title beside a wall of real agent components in Blueprint dark, each the installed
component on the shared core, stopped at a moment that shows it whole. Draw it again when the count changes or one of its
components changes its look:

```sh
PW=$(npm root -g)/playwright node og.mjs            # needs ffmpeg
```

## The written copy

`content/<name>.json` holds each page's own text: a summary, when to use it, what it does, accessibility facts and
questions. Every claim has to be true of the component's code; edit these files to change the text. A component without a
file still gets a page, with its one-line description.

## Files

- `src/lib/data.mjs` reads everything the pages show.
- `src/layouts/Page.astro` is the frame: head, header, footer, light and dark. The header has no links, like the
  homepage's: the logo leads home, and the site's pages are in the sidebar.
- `src/components/SiteShell.astro` lays out a docs page and a component page the same way: the sidebar (`SideNav.astro`:
  Library, Docs, Changelog, Roadmap and FAQ with the homepage's icons, then every component group) and the page, in the
  homepage's 1400px row and as wide as its library column. The page you're on gets a light fill and a short segment on the
  rail its list hangs from. Below 960px the sidebar becomes a menu above the page.
- `src/components/SectionBar.astro` is the row of links to a page's sections that sticks under the header (under the demo on
  a component page, under the lead on a docs page), with the section you're reading marked.
- `src/components/ComponentPage.astro` is the page under `/components/<name>`.
- `src/components/DocsPage.astro` is a docs page under `/docs/<page>`. Its text and visuals are blocks in `src/lib/docs.mjs`
  (titles and order in `src/lib/docs-list.json`, which `tools/site/build.js` also reads for `llms.txt`), drawn by
  `DocsBlocks.astro`: steps, tabs, file trees, the groups, live previews of a component in both styles, and the accent's
  roles (read from the shared core, so they match the code). Every claim there has to be true of the code, as with the
  written copy. `src/pages/docs/[slug].md.ts` writes their Markdown copies.
- `src/pages/components/[slug].md.ts` writes the Markdown copies;
  `src/pages/components/assets/` the shared core for the demos; `src/pages/sitemap.xml.ts` the sitemap.
- `shots.mjs` takes the pictures, `wall.mjs` the landing page's wall and `og.mjs` draws the share image (see above).
- `publish.mjs` copies the build (`index.html`, `components/`, `docs/` and `sitemap.xml`) to the repository root and stops if the build holds
  anything it doesn't expect.

Astro is pinned to 7.3.8, the newest release that runs on Node 22.12.
