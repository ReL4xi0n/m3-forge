# Web page skeletons

Start every web page from the skeleton of its screen type: copy the structure, the classes and the
page CSS, then put the request's content in the `[bracketed]` slots and drop what it does not need.
Every value is a token, so `verify` passes them. The three ladders below hold on every page; they
fix what judges marked down on web: page titles set too small, one corner radius everywhere and an
uneven rhythm.

## Title ladder

Expressive roles; classic M3 gets the plain twins through `data-m3-style="classic"`.

| Level | Compact (below 840 wide) | Expanded and wider |
|---|---|---|
| Page title: one `h1` per view, at the top of the content | emphasized headline large | emphasized display small |
| Landing or hero title | emphasized display small | emphasized display large |
| Section title (`h2`) | headline small | headline medium on a landing page, else headline small |
| Container, card, group and dialog title | title large (title medium inside dense tiles) | same |
| Key number (KPI, price, total) | emphasized display small, or emphasized headline small beside a name | same |
| Intro line under a title, reading text | body large, `on-surface-variant` for the intro | same |
| Rows, table cells, helper text | body large in rows, body medium in tables and helper text | same |
| Metadata, captions, table headers | label large, `on-surface-variant` | same |

- The app bar title is the product or area name (title large). The page title is the `h1` in the
  content below it, never only the small bar title, so every view opens with one large title.
- Label small and body small only for badges, counts and timestamps: nothing people must read.
- Each step down changes size and color or weight; two neighbouring levels never share a role.

## Spacing ladder

| Distance | Compact | Expanded and wider |
|---|---|---|
| Inside a row, tile or card (icon to text, title to its line) | `space-100`, `space-150` | same |
| Between tiles, cards or fields of one group; container padding | `space-200` | `space-300` |
| Between sections (gap above a section title) | `space-600` | `space-800` |
| Below a section title | `space-200` | `space-200` |
| Page side margin | `space-200` | `space-300` |

- Content sits in one column with `max-inline-size` and `margin-inline: auto` (wide pages) or fills
  its pane: never a wide gutter on one side only.
- No `100vh` hero, spacer block or vertically centered message on a tall page: the first screen
  shows the title, the key facts and the main action.
- The navigation bar is the shell's last child with `position: sticky; inset-block-end: 0`: it
  takes its own row, so it covers no content in use or in a full-page capture.

## Shape ladder

| Element | Step (`--md-sys-shape-corner-*`) |
|---|---|
| Section blocks and panes (custom containers on `surface`) | `extra-large` |
| The one hero or focus container of a view (landing hero, form step, detail media) | `extra-extra-large` |
| Tiles in a collection (custom containers: KPI, feature, plan, product) | `large-increased` |
| Picture placeholder inside a padded tile | `medium` (outer step minus the padding) |
| Inline notice, info tile inside a block | `large` |
| `m3-*` components (card, chip, field, button, list) | their own sheet shape; never override it |
| Avatars, empty and success graphics, one hero visual | one library shape (`shapes` part) on a container role |

- Every screen shows at least three corner steps (block, tile, control) and two Expressive
  accents: the emphasized page title plus an `extra-extra-large` hero container or a library
  shape. Buttons stay full-round, so they contrast with the squarer tiles.
- Classic M3: the increased and extra-extra-large steps fall back on their own; drop library
  shapes.

## App shell (every app screen)

Rail from 840 wide, navigation bar below it, page title in the content.

```html
<div class="shell">
  <nav class="m3-navigation-rail" aria-label="Main">[rail items, aria-current on the active one]</nav>
  <div class="shell-main">
    <header class="m3-top-app-bar">
      <div class="m3-top-app-bar-text"><p class="m3-top-app-bar-title">[Product name]</p></div>
      <div class="m3-top-app-bar-actions">[search icon button, avatar]</div>
    </header>
    <main class="pane">
      <div class="content">
        <header class="page-head">
          <div>
            <h1 class="page-title m3-type-emphasized-headline-large">[Page title]</h1>
            <p class="page-intro m3-type-body-large">[What this page is for, one line]</p>
          </div>
          <div class="page-actions">[the one filled button of the view]</div>
        </header>
        [sections]
      </div>
    </main>
  </div>
  <nav class="m3-navigation-bar" aria-label="Main">[the same destinations]</nav>
</div>
```

```css
.shell { display: grid; grid-template-columns: auto minmax(0, 1fr); grid-template-rows: 1fr auto; min-block-size: 100dvh; }
.shell > .m3-navigation-rail { grid-row: 1 / -1; position: sticky; inset-block-start: 0; block-size: 100dvh; }
.shell-main { grid-column: 2; display: flex; flex-direction: column; min-inline-size: 0; }
.shell > .m3-navigation-bar { grid-column: 1 / -1; position: sticky; inset-block-end: 0; }
.pane { flex: 1; padding: var(--md-sys-space-200); }
.content { display: flex; flex-direction: column; gap: var(--md-sys-space-600); max-inline-size: 80rem; margin-inline: auto; }
.page-head { display: flex; flex-wrap: wrap; align-items: end; justify-content: space-between; gap: var(--md-sys-space-200); }
.page-title { margin: 0; }
.page-intro { margin: var(--md-sys-space-100) 0 0; color: var(--md-sys-color-on-surface-variant); }
.section-title { margin: 0 0 var(--md-sys-space-200); }
.block { background: var(--md-sys-color-surface-container-low); border-radius: var(--md-sys-shape-corner-extra-large); padding: var(--md-sys-space-200); }
@media (max-width: 839px) { /* [site:/foundations/layout/breakpoints/overview] */
  .shell > .m3-navigation-rail { display: none; }
}
@media (min-width: 840px) { /* [site:/foundations/layout/breakpoints/overview] */
  .shell > .m3-navigation-bar { display: none; }
  .pane { padding: var(--md-sys-space-300); }
  .content { gap: var(--md-sys-space-800); }
  .block { padding: var(--md-sys-space-300); }
  .page-title {
    font-size: var(--md-sys-typescale-emphasized-display-small-size);
    line-height: var(--md-sys-typescale-emphasized-display-small-line-height);
    letter-spacing: var(--md-sys-typescale-emphasized-display-small-tracking);
  }
}
```

Fixed and floating parts (the most common defects in judged web output):

- Anything always present (mini-player, cart total, bulk-action bar) sits in the shell at every width,
  directly above the navigation bar on compact and at the bottom of `.shell-main` from 840 wide. A
  mini-player that shows only in one state, or only below 840, counts as missing.
- A FAB or persistent bar never covers content: give `.pane` a bottom padding of its height plus
  `--md-sys-space-200`, and lift the FAB above the navigation bar. Below 600 wide use the plain FAB
  (icon only) instead of the extended FAB over a list.
- Chip rows and toolbars on compact either wrap or scroll inside the content with the last item
  fully visible; nothing ends cut at the viewport edge. A badge sits inside its icon's box.
- From 840 wide no pane is mostly empty: a single item view takes the list-detail layout (the list,
  queue or related items fill the other pane) or the content width shrinks to its column.

## Dashboard

Shell, then a row of key numbers, then blocks in a grid that fills the pane.

```html
<section class="kpis" aria-label="[Key numbers]">
  <article class="kpi">
    <p class="kpi-label m3-type-label-large">[Metric]</p>
    <p class="kpi-value m3-type-emphasized-display-small">[Value]</p>
    <p class="kpi-delta m3-type-label-large"><span class="m3-icon" aria-hidden="true">trending_up</span>[Change and period]</p>
  </article>
  [three more]
</section>
<div class="dash">
  <section class="block dash-wide"><h2 class="section-title m3-type-headline-small">[Chart title]</h2>[chart]</section>
  <section class="block"><h2 class="section-title m3-type-headline-small">[Top items]</h2><ul class="m3-list">[rows]</ul></section>
  <section class="block dash-full">
    <h2 class="section-title m3-type-headline-small">[Table title]</h2>
    <div class="m3-chip-set" role="group" aria-label="[Filter]">[filter chips, one selected]</div>
    <div class="table-scroll"><table class="data">[thead with th, tbody]</table></div>
  </section>
</div>
```

```css
.kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr)); gap: var(--md-sys-space-200); }
.kpi { display: grid; gap: var(--md-sys-space-100); padding: var(--md-sys-space-300); background: var(--md-sys-color-surface-container); border-radius: var(--md-sys-shape-corner-large-increased); }
.kpi p { margin: 0; }
.kpi-label, .kpi-delta { color: var(--md-sys-color-on-surface-variant); display: flex; align-items: center; gap: var(--md-sys-space-50); }
.kpi-value { font-variant-numeric: tabular-nums; }
.dash { display: grid; gap: var(--md-sys-space-200); }
.table-scroll { overflow-x: auto; margin-block-start: var(--md-sys-space-200); }
.data { inline-size: 100%; border-collapse: collapse; font-variant-numeric: tabular-nums; }
.data th { text-align: start; color: var(--md-sys-color-on-surface-variant); }
.data th, .data td { padding: var(--md-sys-space-150) var(--md-sys-space-200); border-block-end: 1px solid var(--md-sys-color-outline-variant); } /* [token:md.comp.divider.thickness] */
@media (min-width: 840px) { /* [site:/foundations/layout/breakpoints/overview] */
  .kpis, .dash { gap: var(--md-sys-space-300); }
  .dash { grid-template-columns: 2fr 1fr; }
  .dash-full { grid-column: 1 / -1; }
}
```

- Table text: body medium in cells, label large headers (classes on `th`, `td`). Status: a
  leading icon plus label large text, `on-surface-variant`, `primary` or `error` on the text and
  icon only; no saturated pill fills.

## Settings

Shell, then groups of segmented rows; two columns of groups from 1200 wide so no gutter stays.

```html
<div class="groups">
  <section class="group" aria-labelledby="g-1">
    <h2 class="group-title m3-type-title-small" id="g-1">[Group]</h2>
    <ul class="m3-list m3-list--segmented">
      <li class="m3-list-item">
        <span class="row-icon"><span class="m3-icon" aria-hidden="true">[icon]</span></span>
        <label class="m3-list-item-text" for="s-1">[Setting]<span class="m3-list-item-supporting-text">[Current value or effect]</span></label>
        <input class="m3-switch" id="s-1" type="checkbox" role="switch">
      </li>
    </ul>
  </section>
  <section class="group">[destructive actions: an outlined button, then a text button that opens an m3-dialog]</section>
</div>
```

```css
.groups { display: grid; gap: var(--md-sys-space-600); align-items: start; }
.group-title { margin: 0 0 var(--md-sys-space-150); padding-inline-start: var(--md-sys-space-200); color: var(--md-sys-color-primary); }
.row-icon { display: inline-grid; place-items: center; inline-size: 2.5rem; aspect-ratio: 1; border-radius: var(--md-sys-shape-corner-full); background: var(--md-sys-color-secondary-container); color: var(--md-sys-color-on-secondary-container); }
@media (min-width: 1200px) { /* [site:/foundations/layout/breakpoints/overview] */
  .groups { grid-template-columns: 1fr 1fr; column-gap: var(--md-sys-space-300); row-gap: var(--md-sys-space-800); }
}
```

- A row that opens a choice shows the current value as supporting text and a trailing
  `chevron_right`; the choice opens in a dialog or menu with radio items.

## Form or multi-step flow

Single pane: one focus container, centered. Title and explanation on the leading half, fields on
the trailing half from 840 wide; actions at the trailing bottom.

```html
<main class="pane">
  <div class="flow">
    <div class="m3-progress" role="progressbar" aria-label="[Step n of m]" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50" style="--m3-progress-value: 0.5"></div>
    <div class="flow-card">
      <div class="flow-intro">
        <p class="flow-step m3-type-label-large">[Step n of m]</p>
        <h1 class="page-title m3-type-emphasized-headline-large">[Step title]</h1>
        <p class="page-intro m3-type-body-large">[Why this is asked, one or two lines]</p>
      </div>
      <form class="flow-fields" novalidate>[text fields, radio or chip groups, switches]</form>
      <div class="flow-actions">[text button Back] [filled button m3-button--medium Next]</div>
    </div>
  </div>
</main>
```

```css
.flow { display: grid; gap: var(--md-sys-space-300); max-inline-size: 64rem; margin-inline: auto; }
.flow-card { display: grid; gap: var(--md-sys-space-400); padding: var(--md-sys-space-300); background: var(--md-sys-color-surface-container-low); border-radius: var(--md-sys-shape-corner-extra-large); }
.flow-step { margin: 0 0 var(--md-sys-space-100); color: var(--md-sys-color-primary); }
.flow-fields { display: grid; gap: var(--md-sys-space-300); }
.flow-actions { display: flex; justify-content: space-between; gap: var(--md-sys-space-200); }
@media (min-width: 840px) { /* [site:/foundations/layout/breakpoints/overview] */
  .flow-card { grid-template-columns: 1fr 1fr; column-gap: var(--md-sys-space-800); padding: var(--md-sys-space-600); border-radius: var(--md-sys-shape-corner-extra-extra-large); }
  .flow-actions { grid-column: 2; justify-content: end; }
}
```

- The final step uses the empty-state anatomy below with a success graphic and one filled button.

## Detail (item or product)

Supporting-pane layout: media and the buy or main column side by side from 840 wide, the rest
below.

```html
<div class="detail">
  <section class="detail-media" aria-label="[Images]">
    <div class="media-main" role="img" aria-label="[Picture description]"></div>
    <div class="media-thumbs">[buttons with aria-label, aria-pressed on the shown one]</div>
  </section>
  <section class="detail-main">
    <h1 class="page-title m3-type-emphasized-headline-large">[Name]</h1>
    <p class="detail-meta m3-type-label-large">[rating icon, value, count]</p>
    <p class="m3-type-emphasized-headline-small">[Price]</p>
    [option groups: h2 title-medium, then chips or a connected button group]
    <div class="detail-actions">[filled m3-button--large, full width on compact] [outlined icon button]</div>
    <div class="info-tile">[icon, delivery and returns lines, body medium]</div>
  </section>
</div>
[sections: description, specs, reviews, related tiles; each a block with a headline-small title]
```

```css
.detail { display: grid; gap: var(--md-sys-space-300); }
.media-main { aspect-ratio: 1; background: var(--md-sys-color-secondary-container); border-radius: var(--md-sys-shape-corner-extra-extra-large); }
.media-thumbs { display: flex; gap: var(--md-sys-space-100); margin-block-start: var(--md-sys-space-150); }
.detail-main { display: flex; flex-direction: column; gap: var(--md-sys-space-200); }
.detail-main > * { margin: 0; }
.detail-meta { color: var(--md-sys-color-on-surface-variant); }
.detail-actions { display: flex; gap: var(--md-sys-space-100); }
.detail-actions > .m3-button { flex: 1; }
.info-tile { padding: var(--md-sys-space-200); background: var(--md-sys-color-surface-container); border-radius: var(--md-sys-shape-corner-large); }
@media (min-width: 840px) { /* [site:/foundations/layout/breakpoints/overview] */
  .detail { grid-template-columns: 7fr 5fr; gap: var(--md-sys-space-600); align-items: start; }
  .detail-main { position: sticky; inset-block-start: var(--md-sys-space-300); }
}
```

## Landing page

No shell. A top app bar, an `extra-extra-large` hero container, then bands of tiles.

```html
<header class="m3-top-app-bar">[product name, the filled main action]</header>
<main class="landing">
  <section class="hero">
    <div class="hero-text">
      <h1 class="hero-title m3-type-emphasized-display-small">[Product]</h1>
      <p class="m3-type-headline-small">[One-line pitch]</p>
      <p class="hero-sub m3-type-body-large">[Supporting sentence]</p>
      <div class="hero-actions">[filled m3-button--large] [outlined m3-button--large]</div>
    </div>
    <div class="hero-visual m3-shape--cookie-9-sided"><span class="m3-icon" aria-hidden="true">[icon]</span></div>
  </section>
  <section class="band" aria-labelledby="b-1">
    <h2 class="section-title m3-type-headline-small" id="b-1">[Band title]</h2>
    <div class="tiles">
      <article class="tile"><span class="row-icon">[icon]</span><h3 class="m3-type-title-large">[Tile title]</h3><p class="m3-type-body-large">[Text]</p></article>
    </div>
  </section>
  [more bands: steps, quotes, plans (one tile on secondary-container as the recommended one), questions as a segmented list]
</main>
<footer class="site-footer">[links, newsletter text field and button]</footer>
```

```css
.landing { display: flex; flex-direction: column; gap: var(--md-sys-space-800); padding: var(--md-sys-space-200); max-inline-size: 80rem; margin-inline: auto; }
.hero { display: grid; gap: var(--md-sys-space-400); padding: var(--md-sys-space-400) var(--md-sys-space-300); background: var(--md-sys-color-surface-container); border-radius: var(--md-sys-shape-corner-extra-extra-large); }
.hero-text { display: flex; flex-direction: column; gap: var(--md-sys-space-200); }
.hero-text > * { margin: 0; }
.hero-sub { color: var(--md-sys-color-on-surface-variant); }
.hero-actions { display: flex; flex-wrap: wrap; gap: var(--md-sys-space-150); }
.hero-visual { display: grid; place-items: center; inline-size: min(100%, 20rem); aspect-ratio: 1; justify-self: center; background: var(--md-sys-color-primary-container); color: var(--md-sys-color-on-primary-container); }
.hero-visual .m3-icon { font-size: var(--md-sys-typescale-display-large-size); }
.tiles { display: grid; grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr)); gap: var(--md-sys-space-200); }
.tile { display: grid; align-content: start; gap: var(--md-sys-space-150); padding: var(--md-sys-space-300); background: var(--md-sys-color-surface-container-low); border-radius: var(--md-sys-shape-corner-large-increased); }
.tile > * { margin: 0; }
.site-footer { padding: var(--md-sys-space-600) var(--md-sys-space-300); background: var(--md-sys-color-surface-container); border-radius: var(--md-sys-shape-corner-extra-large-top); }
@media (min-width: 840px) { /* [site:/foundations/layout/breakpoints/overview] */
  .landing { gap: var(--md-sys-space-900); padding: var(--md-sys-space-300); }
  .hero { grid-template-columns: 3fr 2fr; align-items: center; padding: var(--md-sys-space-800); }
  .hero-title {
    font-size: var(--md-sys-typescale-emphasized-display-large-size);
    line-height: var(--md-sys-typescale-emphasized-display-large-line-height);
    letter-spacing: var(--md-sys-typescale-emphasized-display-large-tracking);
  }
  .tiles { gap: var(--md-sys-space-300); }
}
```

- Band titles on a landing page take headline medium from 840 wide (same media query as the hero
  title). A step number or a plan price in a tile: emphasized display small in `primary`.

## Collection with empty, loading and error states

Shell, page head, then one state region. Messages sit at the top of the region in a block, not
centered in the window.

```html
<section class="state" data-state="loaded">[tiles grid as on the landing page; picture placeholder at the top of each tile]</section>
<section class="state state-message block" data-state="empty" hidden>
  <div class="state-graphic m3-shape--sunny"><span class="m3-icon" aria-hidden="true">[icon]</span></div>
  <h2 class="m3-type-headline-small">[What is missing]</h2>
  <p class="m3-type-body-large">[What it is for and what to do]</p>
  <button class="m3-button m3-button--filled m3-button--medium">[Create the first one]</button>
</section>
<section class="state" data-state="loading" hidden aria-busy="true"><div class="m3-loading-indicator" role="progressbar" aria-label="[Loading]"></div></section>
<div class="notice" role="status" hidden>[cloud_off icon, one line, text button to retry; above the last saved list]</div>
```

```css
.state-message { display: flex; flex-direction: column; align-items: center; gap: var(--md-sys-space-200); padding-block: var(--md-sys-space-600); text-align: center; }
.state-message > * { margin: 0; max-inline-size: 36rem; }
.state-message p { color: var(--md-sys-color-on-surface-variant); }
.state-graphic { display: grid; place-items: center; inline-size: 8rem; aspect-ratio: 1; background: var(--md-sys-color-secondary-container); color: var(--md-sys-color-on-secondary-container); }
.state-graphic .m3-icon { font-size: var(--md-sys-typescale-display-medium-size); }
.notice { display: flex; align-items: center; gap: var(--md-sys-space-150); padding: var(--md-sys-space-150) var(--md-sys-space-200); background: var(--md-sys-color-surface-container-high); border-radius: var(--md-sys-shape-corner-large); }
.tile-picture { aspect-ratio: 4 / 3; background: var(--md-sys-color-secondary-container); border-radius: var(--md-sys-shape-corner-medium); }
```

- Error and no-result states reuse the message anatomy: the error icon in `error` on a
  `surface-container-high` graphic, at most one filled and one text button.
- A switch between states for review: a connected button group or chip row under the page head.
