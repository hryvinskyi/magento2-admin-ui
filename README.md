# Admin UI kit for Magento 2

One look for Magento admin screens. The module ships a single stylesheet of small components (buttons, cards,
notices, fields, controls, badges, a status panel, code blocks, lists, facts and disclosures, and the parts of list
and report pages: tabs, filter chips, data tables, a pager, a drawer, a dialog, charts, a store-view bar, a code editor) and the
typeface they are drawn in. A
module that wants the look composes these classes in its own markup. A page that does not ask for the kit never loads
it.

The module has six parts:

- **The stylesheet** (`hui-*` classes) and its typeface, linked by a layout handle. Server-rendered markup draws every
  part with the classes alone.
- **The browser kit**: the same parts as Preact components, with the kit's own wording, a JSON client and the readers
  every parser of the server's answers is built from, published to the page as one ES module
  (`@hryvinskyi/admin-ui`).
- **The island page host**: a layout handle and a view model that print one Preact island on an admin page — its
  document, the import map that resolves the kit and the UI library, and its entry module — and the module page: a
  module's header, tabs, store views, links, permissions and wording built into that document on the server and read
  and drawn by the browser kit.
- **The endpoint contracts** (`Api\Endpoint`): read what a page sends, strictly, and answer it in the JSON the browser
  kit's clients understand.
- **The settings kit** (`Api\Settings`): a read-only status row for Stores › Configuration, and rules for typed settings
  that are checked in the browser and again before anything is saved.
- **The POST helper** (`Hryvinskyi_AdminUi/js/admin-post`): a RequireJS module that posts form fields to an admin
  endpoint for the scripts of pages that are not islands.

## Screenshots

The kit on three admin screens of other modules: a connection page, a setup wizard and a configuration field.

![A connection page drawn with the kit: connection and install cards](docs/images/mcp-server.png)

![A setup wizard drawn with the kit](docs/images/setup-wizard.png)

![A tag-list configuration field drawn with the kit](docs/images/configuration-fields.png)

## Requirements

- PHP 8.1 or higher
- Magento 2.4.x (Open Source or Adobe Commerce)

## Installation

### Via Composer (recommended)
```bash
composer require hryvinskyi/magento2-admin-ui
bin/magento module:enable Hryvinskyi_AdminUi
bin/magento setup:upgrade
bin/magento cache:flush
```

### Manual Installation
1. Download the module from GitHub.
2. Place it in `app/code/Hryvinskyi/AdminUi`.
3. Run:
```bash
bin/magento module:enable Hryvinskyi_AdminUi
bin/magento setup:upgrade
bin/magento cache:flush
```

A module that uses the kit requires it: `hryvinskyi/magento2-admin-ui` in its `composer.json` and
`Hryvinskyi_AdminUi` in the `<sequence>` of its `etc/module.xml`.

## Using the kit on a page

1. In the page's layout file, add the kit's handle in the same file as the page's own stylesheet:

   ```xml
   <page xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:noNamespaceSchemaLocation="urn:magento:framework:View/Layout/etc/page_configuration.xsd">
       <update handle="hryvinskyi_admin_ui"/>
       <head>
           <css src="Vendor_Module::css/page.css"/>
       </head>
       …
   </page>
   ```

   Magento merges a file's `<update>` handles before the file's own content, so the kit's `<link>` comes before the
   page's. A page rule then overrides a kit rule of the same weight by order alone. Keep the `<update>` in the same
   file as the `<css>`: declared elsewhere, the order is not guaranteed.

2. Put `class="hui"` on the element that encloses everything you want styled:

   ```html
   <div class="hui">
       …kit components…
   </div>
   ```

### Two roots

| Class | Carries | Use it for |
|-------|---------|------------|
| `hui` | the tokens and the base rules: the typeface, `box-sizing`, the resets of the admin theme's button shadows, the focus ring, headings, `[hidden]` | the module's own markup |
| `hui-tokens` | the tokens only | markup the module does not own, such as a Magento UI listing: its buttons and controls keep the admin theme's behaviour, while a skin of your own reads `var(--hui-*)` |

The roots nest. `hui-tokens` can wrap a block whose own root carries `hui`.

### Specificity

A base component class is a single class (`.hui-button`, `.hui-card`), and only the tokens and the base rules hang on
the root. Tones and states can weigh more — up to four classes, attributes and pseudo-classes
(`[data-tone='warning'].hui-notice`, `.hui-switch[aria-checked='true'] .hui-switch__track`, the primary anchor
button's link states). A page's own rule of one class, loaded after the kit, wins over a base class by order, and a
rule of two classes (`.my-footer .hui-button--secondary`) wins over a base class anywhere; to restyle a tone or a
state, a consumer overrides the part's tokens rather than out-weighing the kit's selector.

### `hidden`

Kit components set `display` on a class, and a class beats the browser's own `[hidden]` rule. The kit ends with
`.hui [hidden] { display: none; }`, so inside a `hui` root an element with the `hidden` attribute stays hidden,
whatever kit class it carries. Pages that show and hide server-rendered parts with `hidden` rely on this rule. Inside
a `hui-tokens` root without `hui`, the rule does not apply.

## Components

Icons are inline SVG drawn from the glyphs the page prints, which come from the icon sets of
`hryvinskyi/magento2-icons` (Material Symbols, outlined and filled); the kit's bundle carries no drawing. The kit
sizes them with `hui-icon hui-icon--14` … `hui-icon--30` (in steps of two) and colours them with `currentColor`.

Every admin island page prints the glyphs the admin area declares, in the island document's `kit.icons`, and
`startIsland` hands them to every `Icon` inside the island. The kit declares its own glyphs and the general ones admin
screens draw in `etc/adminhtml/di.xml`. A module whose screens draw a glyph the page does not print yet declares it in
its own `etc/adminhtml/di.xml`, as an item of the `names` argument of `Hryvinskyi\Icons\Model\PageGlyphs` (set code,
then name), or provides names known only at run time with a glyph names provider (`providers`); a name the icon sets
lack is logged. `<Icon name="…">` draws the outlined glyph, `filled` the filled one where the page printed it, and a
name the page did not print draws the fallback glyph (`tune`). An island's own tests wrap what they render in
`IconsProvider` with a library made by `parseGlyphLibrary(…)`, so an icon draws a glyph there too; the kit's test
entry, `@hryvinskyi/admin-ui/testing`, makes one from a list of names (`createTestGlyphs(names)`, with its `Provider` and a
`glyphPath(name)` that fails the test for a name the list lacks). It is a source the tests of a package load (a resolve
hook maps the specifier to `frontend/admin-ui/src/testing.ts`, and the package's tsconfig maps it to
`types/testing.d.ts`) and no browser file contains it. `hui-icon--spin` turns a glyph once a second and holds it still for a
person who asks for reduced motion; the script's `Icon` puts it on the progress glyph (`progress_activity`) wherever
that glyph is drawn, because it only ever means "working", and on no other. `hui-sr-only` hides a text visually and keeps it for screen readers.

### Buttons and links

```html
<button type="button" class="hui-button hui-button--primary">Save</button>
<button type="button" class="hui-button hui-button--secondary">Test connection</button>
<button type="button" class="hui-button hui-button--tertiary">Copy</button>
<button type="button" class="hui-button hui-button--quiet">Reset</button>
<button type="button" class="hui-button hui-button--link">Show details</button>
<a class="hui-button hui-button--anchor hui-button--primary" href="…">Open</a>
```

Every button has one shape: a 1px border and the box radius (`--hui-radius-box`). A variant changes only the colours
of the border, the background and the text, so buttons of different weight read as one family in one row. Primary,
secondary and quiet are one height; tertiary is the compact size. The link button has no border and no radius.

A button in a row of fields adds `hui-button--control`: it takes the fields' height and radius, so it lines up with
the input or select beside it, and keeps its variant's colours, border colour included. It is the one button that
does not take the box radius.

```html
<div class="hui-input-row">
    <div class="hui-select hui-select--long">…</div>
    <a class="hui-button hui-button--anchor hui-button--secondary hui-button--control" href="…">New integration</a>
</div>
```

A link drawn as a button adds `hui-button--anchor`, so it keeps the variant's text colour against the admin theme's
link colours. A busy button sets `aria-busy="true"` and stays in the focus order; `disabled` dims it. An idle one (`idle`, `hui-button--idle`) is dimmed and stays in the focus order, for a button that its own press turns off. The script's
`Button` draws the control button as `variant="control"` (`hui-button--secondary hui-button--control`), and the button of a step that cannot be taken back as
`variant="danger"` (`hui-button--primary hui-button--danger`).

### Card and panel

```html
<section class="hui-card">
    <header class="hui-card__head">
        <span class="hui-card__tile"><svg class="hui-icon hui-icon--18" aria-hidden="true">…</svg></span>
        <h2 class="hui-card__title">Connection</h2>
        <div class="hui-card__aside"><span class="hui-badge hui-badge--on"><span class="hui-badge__dot"></span>On</span></div>
    </header>
    <div class="hui-card__body">…</div>
</section>
```

A card head draws its own divider. For a line under the title, wrap the title and a `hui-card__subtitle` in
`hui-card__heading`:

```html
<header class="hui-card__head">
    <span class="hui-card__tile"><svg class="hui-icon hui-icon--18" aria-hidden="true">…</svg></span>
    <div class="hui-card__heading">
        <h2 class="hui-card__title">Sections</h2>
        <p class="hui-card__subtitle">Areas of the store; while one is off, nothing in it runs.</p>
    </div>
</header>
```

`hui-card__subtitle` is muted and sets its own margin, so a `<p>` keeps no paragraph margin from the admin theme. Out
of a heading it sits on the title's line, as in a disclosure's summary or a heading above a listing.

A card whose rows run edge to edge straight under its head takes `hui-card--flush`: the head keeps no rule of its
own, the rows draw theirs, and `hui-card__body` — which the card may equally leave out — carries no padding. The
script's `CardFrame` is that card with a title and a subtitle; its `Card` takes `flush` for the same look around a
body.

`hui-panel` (`__head`, `__icon`, `__title`, `__body`) is the smaller sibling for an aside.

A **pane** is a region that has taken a list's place in its column and shows one thing out of that list — the
settings of one part, what may be added. Its head goes at the top of the card that holds it:

```html
<section class="hui-card">
    <div class="hui-pane__head">
        <button type="button" class="hui-pane__back" aria-label="Back to the items">
            <svg class="hui-icon hui-icon--22" aria-hidden="true">…</svg>
        </button>
        <div class="hui-pane__heading">
            <span class="hui-pane__path">Shop / Women</span>
            <h3 class="hui-pane__title">Dresses</h3>
        </div>
        <span class="hui-pane__badge"><span class="hui-badge hui-badge--neutral">Category</span></span>
    </div>
    …the pane's groups, each drawing its own top rule…
</section>
```

The head draws no rule of its own, the trail is cut with an ellipsis where the column is too narrow, the title breaks
inside a word rather than widen the column, and the badge sits level with the title's first line. The script's
`PaneHead` draws it.

### Layout

```html
<div class="hui-stack">        <!-- cards one under another -->
    <div class="hui-grid">     <!-- two equal columns -->
        <section class="hui-card">…</section>
        <section class="hui-card">…</section>
        <section class="hui-card hui-grid__full">…spans both columns…</section>
    </div>
</div>

<div class="hui-columns">      <!-- a main column beside a 340px aside -->
    <div class="hui-columns__main">…</div>
    <aside class="hui-columns__aside">…</aside>
</div>
```

`hui-grid` and `hui-columns` fall to one column below 900px of viewport; `hui-columns--single` is one column always.

### Actions

```html
<div class="hui-actions">
    <a class="hui-button hui-button--anchor hui-button--primary" href="…">Download</a>
    <button type="button" class="hui-button hui-button--secondary">Add to the editor</button>
    <button type="button" class="hui-button hui-button--link">More options</button>
</div>
```

Buttons, links or small controls in one row, with the kit's gap between them; the row wraps when the width runs out.

### Notice and strip

```html
<div class="hui-notice" data-tone="warning" role="status">
    <svg class="hui-icon hui-icon--16 hui-notice__icon" aria-hidden="true">…</svg>
    <div class="hui-notice__text">The connection has not been tested yet.</div>
    <a class="hui-notice__action hui-button hui-button--anchor hui-button--tertiary" href="…">Settings</a>
</div>
```

`data-tone` is `success`, `warning` or `error`; without it the notice is neutral. `hui-notice--muted` is an
informational notice on a grey ground. `hui-strip` (`__icon`, `__text`) is the wider, one-line form for the top of a
page.

A notice's glyph sits on the first line of its text however far the text wraps, and the text shares a baseline with
the action; beside a tertiary action the first line sits on the button's centre line. The notice's line height is
`--hui-notice-leading` (1.5), which places the glyph. A browser without `:has()` centres the glyph, the text and the
action on one line.

The script's `Notice` and `MessageStrip` take one `action` (`MessageAction`): a button done on this screen
(`{ label, onClick, busy }`) or a real link to another screen (`{ label, href }`), drawn as `LinkButton`'s tertiary
look with an arrow after its words. An action is one or the other, never both.

### Field

```html
<div class="hui-field">
    <div class="hui-field__head">
        <label class="hui-field__label" for="api-key">API key</label>
        <span class="hui-field__tag">Required</span>
    </div>
    <div class="hui-field__help">Found in your account settings.</div>
    <input id="api-key" class="hui-input hui-input--long hui-input--mono" type="text">
    <div class="hui-field__error">Enter a key.</div>
    <div class="hui-origin-line"><span class="hui-origin">Default</span></div>
</div>
```

`hui-origin` shows where a value comes from; `hui-origin--own` marks a value set at this level.

The script's `FieldRow` draws the help line between the label and the control, or under the control and above the
problems with `helpPlacement="below"`; a row that passes nothing is unchanged.

### Input and select

```html
<div class="hui-input-row">
    <input class="hui-input hui-input--short" type="number" aria-invalid="false">
    <span class="hui-input-row__suffix">seconds</span>
    <span class="hui-input-row__note">Between 1 and 60</span>
</div>

<div class="hui-select hui-select--medium">
    <select class="hui-select__control">…</select>
    <svg class="hui-icon hui-icon--20 hui-select__chevron" viewBox="0 0 20 20" aria-hidden="true">
        <path d="M5.5 7.5 10 12l4.5-4.5"/>
    </svg>
</div>
```

Widths: `--short` (90px, 76px on a number input), `--medium` (240px), `--long` (340px), `--full`, `--auto`. `hui-input--mono` sets the
monospace stack; `hui-input--masked` draws a value that is shown but not editable. `aria-invalid="true"` draws the
error border. `hui-select--strong` sets the value in bold; `hui-select--compact` is a small native select for a table
cell.

The script's `TextInput` takes the `type` `text`, `search`, `number` or `date`. A number has `min`, `max` and `step`:

```tsx
<TextInput id="stay" type="number" width="short" suffix={t('seconds')} min={1} max={60} step={0.5}
    value={stay} onInput={setStay} />
```

`onInput` hears a number within the limits as it is typed, and `''` for an emptied field. A number beyond a limit is
held back while it is typed and is handed on as the limit when the field is left; a text that is no number is never
handed on, and the field then shows `value` again. `step` moves the field's arrows only, so 1.3 can be typed beside a
step of 0.5. A date is the browser's own field; its value is `YYYY-MM-DD`, or `''` while none is set.

### Switch

```html
<button type="button" class="hui-switch" role="switch" aria-checked="true">
    <span class="hui-switch__track"><span class="hui-switch__knob"></span></span>
    <span class="hui-switch__text">Enabled</span>
</button>
```

`aria-checked` draws the state; `hui-switch--small` is the compact size.

### Row menu

```html
<span class="hui-menu">
    <button type="button" class="hui-menu__button" aria-label="More for Product" aria-haspopup="menu"
            aria-expanded="true" aria-controls="m1">…</button>
    <div id="m1" role="menu" class="hui-menu__list" aria-label="Product">
        <button type="button" role="menuitem" class="hui-menu__item" data-tone="neutral">… Duplicate</button>
        <button type="button" role="menuitem" class="hui-menu__item" data-tone="neutral" disabled>… Move up</button>
        <button type="button" role="menuitem" class="hui-menu__item" data-tone="danger">… Delete</button>
    </div>
</span>
```

The list is 210px wide; `data-tone="danger"` draws an action that destroys something in the error colour. An action
the row cannot take carries `disabled` (`MenuAction.disabled`): it is drawn in the disabled ink, nothing happens
under the pointer, and it is still a menu item, so a menu keeps the same actions in the same order from row to row
and a screen reader says the action is there and unavailable.

The list is fixed to the window and the script (`MenuButton`) places it from the button's own box: at the button's
right edge, under the button, or above the button when the window has no room for the whole list under it, and
moved left when the button's right edge would put it past the window's edge. The placement is worked out again
while the list is open whenever the window is resized and whenever anything scrolls, so the list follows its row;
and since the list is outside the flow of the page, a card (`hui-card` cuts what overflows it) or a scrolling panel
around the row cuts no part of it. Markup alone draws an open list in the window's top left corner: where it
stands is the script's. With the script the page holds whether the menu is open; focus moves to the first action
that can be taken, the arrow keys, Home and End move between those actions, and Escape, Tab, a press outside or a
choice close it.

### Radios

```html
<div class="hui-radios hui-radios--cards hui-radios--column" role="radiogroup">
    <label class="hui-radio" data-checked="true">
        <span class="hui-radio__tile"><svg class="hui-icon hui-icon--20" aria-hidden="true">…</svg></span>
        <span class="hui-radio__text">
            <span class="hui-radio__label">Automatic</span>
            <span class="hui-radio__description">The store decides.</span>
        </span>
        <input class="hui-radio__input" type="radio" name="mode" checked>
    </label>
</div>
```

Without `hui-radios--cards` the radios are plain. `aria-disabled="true"` on the group dims it once;
`data-disabled="true"` on one option dims only that one.

### Badge

```html
<span class="hui-badge">12 items</span>
<span class="hui-badge hui-badge--on"><span class="hui-badge__dot"></span>On</span>
<span class="hui-badge hui-badge--off"><span class="hui-badge__dot"></span>Off</span>
<span class="hui-badge hui-badge--warn"><span class="hui-badge__dot"></span>On · read-only</span>
<span class="hui-badge hui-badge--override">Overridden</span>
<span class="hui-badge hui-badge--fixed">Fixed</span>
<span class="hui-badge hui-badge--recommended">Recommended</span>
<span class="hui-badge hui-badge--code">Vendor_Module::resource</span>
```

`hui-badge--on`, `hui-badge--off` and `hui-badge--warn` with `hui-badge__dot` draw a state as a dot and a word:
on in green, off in grey, and in the warning tone a state that is on with a reservation. `hui-badge--source` makes
room for a leading icon. The script's `Badge` with `variant="warn"` draws the dot, or the glyph given as `icon` in its
place (`<Badge variant="warn" icon="warning">2 warnings</Badge>`), or neither for a count that is not a state
(`<Badge variant="warn" dot={false}>3 changes</Badge>`).

### Status panel

```html
<div class="hui-status" data-state="ok">
    <div class="hui-status__summary">
        <span class="hui-status__tile"><svg class="hui-icon hui-icon--20" aria-hidden="true">…</svg></span>
        <span class="hui-status__words">
            <span class="hui-status__word">Connected</span>
            <span class="hui-status__note">Checked a minute ago</span>
        </span>
    </div>
    <div class="hui-status__line">
        <span class="hui-status__label">Last answer</span>
        <div class="hui-status__box">
            <span class="hui-status__dot"></span>
            <span class="hui-status__text">200 OK</span>
        </div>
    </div>
    <button type="button" class="hui-button hui-button--secondary">Check again</button>
</div>
```

`data-state` is `ok` or `invalid`; without it the panel is neutral. `data-tone="muted"` or `"error"` on
`hui-status__text` changes the text's colour alone.

### Code

```html
<div class="hui-code">
    <pre class="hui-code__block" tabindex="0"><code><span class="hui-code__prompt">$ </span>bin/magento cache:flush</code></pre>
    <div class="hui-code__actions">
        <button type="button" class="hui-button hui-button--tertiary">Copy</button>
    </div>
</div>
```

A dark block for a command or a configuration. The text never wraps: a long line scrolls inside the block and never
widens the page. Give the block `tabindex="0"` so a keyboard can scroll it. `hui-code__actions` is optional and holds
buttons in the block's top right corner, beside the text. `hui-code__prompt` draws a prompt that a selection leaves
out.

### List

```html
<section class="hui-card">
    <header class="hui-card__head"><h2 class="hui-card__title">Feeds</h2></header>
    <ul class="hui-list">
        <li class="hui-list__row">
            <div class="hui-list__main">
                <span class="hui-list__title">Product feed</span>
                <span class="hui-list__meta">Daily at 02:00 · 3 store views</span>
            </div>
            <div class="hui-list__aside">
                <span class="hui-list__badges"><span class="hui-badge">42</span></span>
                <button type="button" class="hui-button hui-button--tertiary">Switch off</button>
            </div>
        </li>
        <li class="hui-list__row hui-list__row--muted">…</li>
    </ul>
</section>
```

A plain list of rows: a title with muted meta on the left, badges and an action on the right. Put it directly in a
card (not in its body) and the rows run edge to edge. `hui-list__row--muted` marks a row that is switched off.

### Facts

```html
<dl class="hui-facts">
    <div class="hui-facts__item">
        <dt class="hui-facts__label">Protocol</dt>
        <dd class="hui-facts__value">2025-06-18</dd>
    </div>
    <div class="hui-facts__item">
        <dt class="hui-facts__label">Abilities</dt>
        <dd class="hui-facts__value">42</dd>
    </div>
</dl>
```

Label and value pairs, each in a box of its own: the label muted, the value strong. The boxes fill the row, each at
least 150px wide, and wrap as the width runs out. The label and the value carry their classes, so the admin theme's
`<dt>` and `<dd>` margins never reach them.

### Disclosure

```html
<details class="hui-disclosure hui-disclosure--boxed">
    <summary class="hui-disclosure__summary">Manual configuration</summary>
    <div class="hui-disclosure__body">…</div>
</details>
```

A native `<details>`: the browser keeps the open state, the keyboard and the announcement; the kit draws a chevron
that turns when the part is open, and the focus ring. Without `hui-disclosure--boxed` the summary is a link-coloured
line. `hui-disclosure` on a link button (`hui-button hui-button--link hui-disclosure`) draws a toggle that the
module's script drives.

### Text area

```html
<div class="hui-area">
    <textarea id="message" class="hui-input hui-input--area hui-input--full" rows="6"
              aria-describedby="message-count"></textarea>
    <div id="message-count" class="hui-area__count" data-state="near">380 of 400 characters</div>
</div>
```

A text of several lines, as high as its `rows`; the person may drag it higher. The count line takes the warning tone
in the limit's last tenth (`data-state="near"`) and the error tone past it (`over`), where the text area also carries
`aria-invalid="true"`. Nothing is cut (no `maxlength`): whether a text past the limit can be saved is the page's
decision. The script's `TextArea` counts by code point, as the server does, and words the line in the kit's phrase.

### Segmented control

```html
<div role="group" class="hui-segmented" aria-label="Period">
    <button type="button" class="hui-segmented__option" aria-pressed="true">7 days</button>
    <button type="button" class="hui-segmented__option" aria-pressed="false" tabindex="-1">30 days</button>
    <button type="button" class="hui-segmented__option" aria-pressed="false" tabindex="-1">90 days</button>
</div>
```

One choice among two to four short options. A locked group carries `aria-disabled="true"` (dimmed) and disables its
buttons. An option may start with a glyph (`<svg class="hui-icon hui-icon--18" aria-hidden="true">`); the label still
names it. With the script (`SegmentedControl`) the group is one Tab stop and the arrow keys choose the neighbour,
wrapping and passing over an option out of reach; an option's `icon` names the kit glyph drawn before its label.

### Filter chips

```html
<div role="group" class="hui-chips" aria-label="Filter">
    <button type="button" class="hui-chip" data-tone="neutral" aria-pressed="true">
        All<span class="hui-chip__count">19</span>
    </button>
    <button type="button" class="hui-chip" data-tone="warning" aria-pressed="false">
        Needs a category<span class="hui-chip__count">3</span>
    </button>
    <button type="button" class="hui-chip hui-chip--control" data-tone="error" aria-pressed="true">
        <svg class="hui-icon hui-icon--16" aria-hidden="true">…</svg>Failed<span class="hui-chip__count">4</span>
    </button>
</div>
```

Idle chips are white; a pressed one takes the accent tint. `data-tone="warning"` tints an idle chip in the warning
colours, `data-tone="error"` a pressed one in the error colours, with the error glyph (the script's `FilterChip` draws
it). `hui-chip--control` is as high as an input, for a chip beside a search field.

### Tabs

```html
<div role="tablist" class="hui-tabs" aria-label="Catalogue">
    <button type="button" role="tab" id="cat-tab-products" class="hui-tabs__tab" aria-selected="true"
            aria-controls="cat-panel-products">Products<span class="hui-tabs__count">19</span></button>
    <button type="button" role="tab" id="cat-tab-categories" class="hui-tabs__tab" aria-selected="false"
            aria-controls="cat-panel-categories" tabindex="-1">Categories<span class="hui-tabs__count">4</span></button>
</div>
<div role="tabpanel" id="cat-panel-products" class="hui-tabpanel" aria-labelledby="cat-tab-products" tabindex="0">…</div>
```

Tabs switch parts of one card. `data-tone="accent"` on a count fills it, for things waiting for the person. The
keyboard needs the script (`Tabs`, `TabPanel`): the arrow keys, Home and End select a tab and focus follows. Moving
between a module's pages is module navigation, not tabs.

### Module navigation

```html
<nav class="hui-modnav" aria-label="Feeds">
    <a class="hui-modnav__link" href="…" aria-current="page">Overview</a>
    <a class="hui-modnav__link" href="…">Waiting<span class="hui-modnav__count">7</span></a>
    <a class="hui-modnav__link" href="…">History</a>
</nav>
```

Real links between a module's admin pages under its page header; the current page is underlined in the accent colour.
The page gives the bar its padding and background.

### Module page

```html
<div class="hui-page">
    <header class="hui-page__header">
        <div class="hui-page__brand">
            <span class="hui-page__tile"><svg class="hui-icon hui-icon--26" aria-hidden="true">…</svg></span>
            <div class="hui-page__heading">
                <p class="hui-page__module">Feeds</p>
                <h1 class="hui-page__title">Overview</h1>
            </div>
        </div>
        <div class="hui-actions hui-page__actions">…</div>
    </header>
    <nav class="hui-modnav" aria-label="Feeds">…</nav>
    <main class="hui-page__main">…</main>
</div>
```

The frame every page of a module draws: the module's glyph tile, its name above the page's, the page's actions at the
right, the module navigation, then the main column (a store-view bar may sit between the navigation and the main
column). The frame is a size container named `hui-page`: it is narrow at 900 px or less of its own width, whatever
the window, and then the main column's padding shrinks and `hui-columns` stack. A page's stylesheet asks
`@container hui-page (max-width: 900px)` for its own narrow rules. The script's `PageShell` and `PageMain` draw it
from a module page's document.

`PageShell` takes three optional parts for a page that edits one thing: `title` is the heading in place of the
document's page name, `trail` (`{ label, href }`) follows the module's name above the heading with a `›` and a link
one step up, and `bar` is a row under the navigation (`hui-page__bar`, as wide as the page, wrapping its controls).
A page that passes none draws the frame as before. `titleAction` (`{ label, icon, onClick, id }`) makes the title a
button with a glyph after it (`hui-page__title-action`), for a page that renames the thing it edits; the heading still
reads as the title alone, and `label` describes what the press does.

### Data table

```html
<div role="table" class="hui-table" aria-label="Records"
     style="--hui-table-columns: 176px minmax(0,1.5fr) 150px 40px; --hui-table-columns-narrow: 132px minmax(0,1fr) 128px 30px">
    <div role="row" class="hui-table__row hui-table__row--head">
        <div role="columnheader" class="hui-table__cell">Date and time</div>
        <div role="columnheader" class="hui-table__cell">Order</div>
        <div role="columnheader" class="hui-table__cell">Status</div>
        <div class="hui-table__chevron" aria-hidden="true"></div>
    </div>
    <div role="row" class="hui-table__row" data-target="true" data-flag="error">
        <div role="cell" class="hui-table__cell">
            <button type="button" id="records-open-1" class="hui-table__open" aria-label="Record 1">14 Nov, 13:40</button>
        </div>
        <div role="cell" class="hui-table__cell">7f2c…91ab</div>
        <div role="cell" class="hui-table__cell"><span class="hui-pill" data-tone="error">…Not sent</span></div>
        <div class="hui-table__chevron" aria-hidden="true"><svg class="hui-icon hui-icon--20">…</svg></div>
    </div>
</div>
```

ARIA table roles on a grid. The tracks are declared once, on the table, in `--hui-table-columns`, and in
`--hui-table-columns-narrow` for a container under 960 px. A row that opens a drawer (`data-target="true"`) holds a
plain-looking button in its first cell and a chevron at its end, and takes the accent tint on hover, while its drawer
is open (`data-open="true"`) and while it is ticked (`data-selected="true"`). `data-flag="error"` or `"warning"`
draws an edge on a row that needs action; a cell says the same in words. A first column of checkboxes
(`hui-table__cell--check`, `hui-table__check`) ticks rows. A group row (`hui-table__group` holding a
`hui-table__group-toggle` with `aria-expanded`) heads the rows after it. Placeholder rows
(`hui-table__row--skeleton`, bars `hui-table__bone`) stand in while the rows load, inside an `aria-hidden` wrapper,
with `aria-busy="true"` on the table.

The script's `DataTable` takes the columns (heading, width, narrow width, alignment, how a cell is drawn) and the
items (rows and group rows), and adds what markup cannot: a click anywhere on a row presses its button (a control in a
cell keeps its own job), the select-all box shows checked, mixed or clear, and the loading table says "Loading" in a
status. The pure `selectionState`, `afterSelectAll` and `afterToggle` hold the selection rules.

### Pager

```html
<div class="hui-pager">
    <span class="hui-pager__range" role="status">13–24 of 48,210</span>
    <button type="button" class="hui-pager__button" aria-label="Previous page">…chevron_left…</button>
    <button type="button" class="hui-pager__button" aria-label="Next page" aria-disabled="true">…chevron_right…</button>
</div>
```

The range is a polite status. At either end the button that leads nowhere is `aria-disabled="true"`, dimmed, and
stays focusable, so focus is not lost on the last press. The script's `Pager` takes the page (from 1), the page size
and the total; `pageRange` is the arithmetic.

### Drawer

```html
<div class="hui-drawer">
    <div class="hui-drawer__scrim" aria-hidden="true"></div>
    <div role="dialog" aria-modal="true" aria-labelledby="drawer-title" class="hui-drawer__panel" tabindex="-1">
        <div class="hui-drawer__head">
            <div class="hui-drawer__heading">
                <span class="hui-drawer__eyebrow">Order</span>
                <h2 id="drawer-title" class="hui-drawer__title hui-drawer__title--code">7f2c…91ab</h2>
            </div>
            <button type="button" class="hui-drawer__close" aria-label="Close">…</button>
        </div>
        <div class="hui-drawer__body">…</div>
        <div class="hui-drawer__foot">
            <button type="button" class="hui-button hui-button--primary">Save</button>
            <button type="button" class="hui-button hui-button--secondary">Cancel</button>
            <button type="button" class="hui-button hui-button--link hui-drawer__destructive">Remove</button>
        </div>
    </div>
</div>
```

A panel over the right edge of the page, full height over a scrim, `--hui-drawer-width` wide (460 px;
`--hui-drawer-width-narrow`, 420 px, on a screen under 1100 px; the whole width under 560 px). The head and the foot
stay while the body scrolls; the primary action comes first in the foot, a destructive one is a link at its far end in
the error colour. The behaviour needs the script (`Drawer`): Escape, a click on the scrim and Close call one
`onClose`; focus moves in on opening and Tab cycles inside; the page behind does not scroll; on closing, focus returns
to the element named by `returnFocusId` — `rowOpenerId(tableId, rowKey)` for a table row, found again even when the row
was drawn anew — or else to the element that had focus when the drawer opened.

### Dialog

```html
<div class="hui-dialog hui-dialog--alert">
    <div class="hui-dialog__scrim" aria-hidden="true"></div>
    <div role="alertdialog" aria-modal="true" aria-labelledby="ask-title" aria-describedby="ask-text"
         class="hui-dialog__panel" tabindex="-1">
        <div id="ask-text" class="hui-dialog__body">
            <h2 id="ask-title" class="hui-dialog__title">Delete the record?</h2>
            <p>The orders it names stay as they are.</p>
        </div>
        <div class="hui-dialog__foot">
            <button type="button" class="hui-button hui-button--quiet">Cancel</button>
            <button type="button" class="hui-button hui-button--primary hui-button--danger">Delete</button>
        </div>
    </div>
</div>
```

A panel in the middle of the page over the drawer's scrim, for the two things a drawer is wrong for. An alert
(`hui-dialog--alert`, the script's `alert`) asks before something that cannot be taken back: 480 px wide, its actions
at the right end from the gentlest to the last, which is the `danger` button. Any other dialog shows something wider
than a drawer (`--hui-dialog-width`, 980 px): a head with a glyph's tile (`icon`), the title, a line under it
(`subtitle`) and Close, a row that stays in place (`bar`), a body that scrolls and has no padding of its own, and a
foot. The behaviour is the drawer's (`Dialog`): Escape, the scrim and Close call one `onClose`, focus stays inside
while it is open and goes back when it closes.

A module that draws a window of its own takes the same behaviour from the hook `useModal({ onClose, returnFocusId? })`.
It returns `panel` (the `ref` of the panel, which needs `tabIndex={-1}`), `onKeyDown` for the panel, and `close` for the
scrim and a Close button. Call it in a component that is drawn only while the window is open:

```tsx
function Picker({ onClose }: { readonly onClose: () => void }): JSX.Element {
    const { panel, onKeyDown, close } = useModal({ onClose });
    return (
        <div ref={panel} role="dialog" aria-modal="true" aria-labelledby="picker-title" tabIndex={-1} onKeyDown={onKeyDown}>
            …<button type="button" onClick={close}>{t('Close')}</button>
        </div>
    );
}
```

A window that is mounted into another module's page is a tree of its own, and the UI library counts ids anew in each
tree. Give the kit of its `KitProvider` an `idPrefix` that nothing else on the page has, a new one for each mount, and
take the ids of your elements from `useElementId()` in place of `useId()`. Otherwise two elements get one id, and the
window can lose the name that a screen reader says.

### Skeleton

```html
<section class="hui-card hui-skeleton" role="status" aria-busy="true" aria-label="Loading the menu">
    <div class="hui-skeleton__title"><span class="hui-skeleton__head" style="width: 38%"></span></div>
    <div class="hui-skeleton__row"><span class="hui-skeleton__box"></span><span class="hui-skeleton__bar" style="width: 62%"></span></div>
    <div class="hui-skeleton__block" style="height: 420px"></div>
</section>
```

What a card shows while its content loads. The script's `Skeleton` takes the region's `label` (the words a screen
reader hears, translated by the page), `bars` (one row for each width, in percent), and optionally `head` (a title
bar's width in percent) and `block` (a block's height in pixels). It draws no text.

### Card states

```html
<div class="hui-cardstate" data-tone="error" role="alert">
    <span class="hui-cardstate__tile"><svg class="hui-icon hui-icon--26" aria-hidden="true">…</svg></span>
    <span class="hui-cardstate__title">The records could not be loaded</span>
    <span class="hui-cardstate__text">New orders still arrive.</span>
    <div class="hui-cardstate__action"><button type="button" class="hui-button hui-button--tertiary">Try again</button></div>
</div>
```

What a card shows where its content would be when there is none: nothing yet, could not load (`data-tone="error"`,
`role="alert"`; the line says what still works), or nothing matches the filters. The script's `CardState` takes the
kind; "Try again" and "Clear filters" are the kit's words for the failed and the unmatched kinds, and an empty state's
action brings its own label. An action is a button (`onClick`, with the kind's glyph) or a real link to another screen
(`href`, drawn as `LinkButton`'s tertiary look with an arrow in place of the glyph).

### State pill

```html
<span class="hui-pill" data-tone="error"><svg class="hui-icon hui-icon--14 hui-pill__icon">…</svg>Not sent</span>
<span class="hui-pill" data-tone="ok"><svg class="hui-icon hui-icon--14 hui-pill__icon">…</svg>Sent</span>
<span class="hui-pill" data-tone="muted"><svg class="hui-icon hui-icon--14 hui-pill__icon">…</svg>Not seen</span>
```

A short state in a table cell, always a glyph and a word: `error` is a filled pill, `ok` and `muted` plain muted lines.
For "on with a reservation", the `warn` badge is the part to use.

```html
<span class="hui-pill hui-pill--filled" data-tone="ok"><svg class="hui-icon hui-icon--14 hui-pill__icon">…</svg>Met</span>
<span class="hui-pill hui-pill--filled" data-tone="muted"><svg class="hui-icon hui-icon--14 hui-pill__icon">…</svg>No result</span>
```

Where verdicts stand side by side in a list, `hui-pill--filled` gives `ok` a pill in the positive tint and `muted` a
grey one, so each verdict weighs the same as an `error` pill. The script's `StatePill` takes `filled` and then draws
the filled variant of its glyph; an `error` pill is filled either way.

### Progress bar

```html
<div class="hui-progress" data-tone="warning" role="progressbar" aria-label="Budget used"
     aria-valuemin="0" aria-valuemax="5" aria-valuenow="4.1">
    <div class="hui-progress__fill" style="width: 82%"></div>
</div>
```

A filled track; `data-tone` is `accent` (or none), `warning` or `error`, chosen by the page, with the words beside the
bar saying the same. The script's `ProgressBar` keeps the value within the range, shows a value above nothing as at
least a sliver and a maximum of nothing as an empty track.

### Colour input

```html
<div class="hui-colour">
    <div class="hui-input-row">
        <button type="button" class="hui-colour__swatch" data-empty="false" style="background-color: #8c4a2b"
                aria-label="Pick a colour for Accent" aria-expanded="false"></button>
        <input id="accent" class="hui-input hui-input--mono hui-colour__input" value="#8c4a2b">
    </div>
    <div class="hui-colour__picker"></div>
</div>
```

A colour typed as `#` and six digits, beside a swatch that shows it once the text is one and a hatched blank
(`data-empty="true"`) until then. The script's `ColourInput` marks anything else `aria-invalid` and shows the kit's
message under it as the input's description; `parseHexColour` is the check. The server that stores the colour checks it
again and stays the authority on what is kept.

The swatch is a button (`<button class="hui-colour__swatch">`) that opens a colour picker over it, drawn into
`hui-colour__picker`. Its accessible name is the kit's phrase `kit.colour.pick` ("Pick a colour"), or, when the input
is given `fieldName`, `kit.colour.pickFor` ("Pick a colour for %1", the field's name in place of `%1`), so several
colour inputs on one form are told apart. A colour picked there reaches `onInput` as `#` and six lower-case digits, as
if typed. The picker's host is fixed to the viewport, centred on the swatch and moved with it while the page scrolls
or resizes, so a card (`hui-card` cuts what overflows it) or a scrolling panel around the field never cuts the bloom.
The picker shifts the bloom to keep it inside the viewport when it opens, not while it follows the swatch; so once a
scroll or a resize takes the swatch out of sight (out of the viewport, or out of a panel around it that scrolls), the
picker closes, and focus is left where it is. Escape (on the swatch or in the picker), a press outside the picker
or a second press on the swatch closes it; focus stays on or goes back to the swatch, and the Escape that closed the
picker reaches nothing around it (a drawer the field sits in stays open). Disabling the input closes an open picker,
and a picker that was closed hands on nothing more.

The picker's script is loaded when a picker opens, never with the kit, so a page whose colour fields stay closed never
fetches it. When it cannot be loaded, or cannot draw the picker, the cause goes to the console, the picker stays
closed, the text input stays the way to enter a colour, and the next open tries again. A browser keeps a failed module
fetch, so an import of the same address would fail again without fetching: the first load asks for the bare specifier,
each later one for the address the import map gives it (`import.meta.resolve`) with `?retry=<n>` added, `n` being the
number of loads that failed before.

```tsx
<ColourInput
    id="background"
    label="Background"
    value={background}
    onInput={setBackground}
    optional
    emptyLabel="Theme default"
/>
```

- `optional`: empty is a valid value — no `aria-invalid`, no message. A value that is neither empty nor a colour is
  still invalid. While the input holds a value it ends in a link button, the kit's phrase `kit.colour.clear`
  ("Clear colour"), that calls `onInput('')`. Without `optional` an empty value is invalid, and there is nothing to
  clear.
- `emptyLabel`: the input's placeholder while it is empty — what the empty value stands for.
- `fieldName` (`string`, optional): the field's name as a person reads it, named by the swatch's accessible name.
  Without it the swatch is named "Pick a colour".
- `disabled` disables the input, the swatch's picker and the clear button, and closes a picker that is open.

The picker is [BlossomColorPicker](https://github.com/dayflow-js/BlossomColorPicker) (`@dayflow/blossom-color-picker`
2.5.1, MIT License), vendored by the kit's build:

| What | File id | Import-map specifier |
|---|---|---|
| Script (a re-export of the package's ES module) | `Hryvinskyi_AdminUi::js/admin-ui/vendor/blossom-color-picker.js` | `@dayflow/blossom-color-picker` |
| Stylesheet (the package's `dist/styles.css`, as it is) | `Hryvinskyi_AdminUi::css/vendor/blossom-color-picker.css` | — |
| Licence | `Hryvinskyi_AdminUi::js/admin-ui/vendor/blossom-color-picker.LICENSE` | — |
| The kit's adapter of the picker, for a page without the import map | `Hryvinskyi_AdminUi::js/admin-ui/colour-picker-adapter.js` (`IslandPageInterface::COLOUR_PICKER_ADAPTER`) | — |

Every island page's import map names the script (it is in `IslandPageInterface::KIT_IMPORTS`), and the island handle
`hryvinskyi_admin_ui_island` links the stylesheet after the kit's. A page that is not an island and opens the same
picker links the stylesheet itself, and draws the picker through the kit's adapter rather than the library's API: the
adapter is the one piece of code that knows that API. It is an ES module that imports nothing and exports one
function:

```ts
createColourPicker(
    load: (attempt: number) => Promise<PickerLibrary>,
    report: (error: unknown) => void,
): { open(request: { host: HTMLElement; colour: string | null; onPick(colour: string): void; onClose(): void; signal: AbortSignal }): Promise<boolean> }
```

`load` imports the picker's script (its address from the asset repository, `KIT_IMPORTS[COLOUR_PICKER_SPECIFIER]`);
`attempt` is the number of loads that failed before, so a page that adds `?retry=<attempt>` to the address when it is
above 0 gets a fresh fetch. `open` draws the picker into `host`, opened on `colour` (or the picker's own start), hands
every colour shown as picked to `onPick` in lower case, calls `onClose` when the person closes it, and takes it away
when `signal` aborts; it resolves `true` once the picker is drawn and `false` when the script could not be loaded or
could not draw, after telling `report` why, or when `signal` aborted first. It never rejects.

### Picture choice

```html
<div role="radiogroup" id="type" class="hui-pictures" aria-label="Shown as">
    <button type="button" role="radio" class="hui-picture" aria-checked="true"
            aria-labelledby="type-0-label" aria-describedby="type-0-badge type-0-description">
        <span class="hui-picture__image" aria-hidden="true"><svg class="hui-icon hui-icon--26">…</svg></span>
        <span class="hui-picture__text">
            <span class="hui-picture__head">
                <span id="type-0-label" class="hui-picture__label">Slideshow</span>
                <span id="type-0-badge"><span class="hui-badge hui-badge--neutral">In use</span></span>
            </span>
            <span id="type-0-description" class="hui-picture__description">One at a time, over the whole width.</span>
        </span>
    </button>
    <button type="button" role="radio" class="hui-picture" aria-checked="false" tabindex="-1" …>…</button>
</div>
```

One choice among a few, each a card with a picture: a glyph or an inline SVG in a box of 60 by 48 pixels, in
`currentColor`, so it takes the accent when its card is chosen. The script's `PictureChoice` takes `id`, `label`,
`value`, `onChange` and `options` (`value`, `label`, `picture`, and optionally `description`, `badge` and `disabled`).
The group is one Tab stop; the arrow keys choose the neighbour, wrapping and passing over a card out of reach. A card is
announced by its name, with its badge and its line as the description. `disabled` locks the whole group.

### Position grid

```html
<div class="hui-position">
    <div role="radiogroup" class="hui-position__grid" aria-label="Where the text stands">
        <button type="button" role="radio" class="hui-position__place" aria-checked="true" aria-label="Top left"
                title="Top left"></button>
        <!-- eight more, row by row, each aria-checked="false" tabindex="-1" -->
    </div>
    <span class="hui-position__name">Top left</span>
</div>
```

One of the nine places of a box. The script's `PositionGrid` takes `label`, `value`, `onChange` and `names`, the
translated name of each place. A `Position` is `top-left`, `top-center`, `top-right`, `middle-left`, `middle`,
`middle-right`, `bottom-left`, `bottom-center` or `bottom-right` (`POSITIONS` lists them); a module that stores other
codes maps them. The arrow keys go across and down, no further than the edge. The grid is drawn from left to right in a
page of either direction, because it stands for the box.

### Screen values

```html
<div role="group" class="hui-screens" aria-label="Items in view">
    <div class="hui-screens__screen">
        <label class="hui-screens__name" for="columns-desktop">
            <svg class="hui-icon hui-icon--14" aria-hidden="true">…</svg>Desktop
        </label>
        <div class="hui-input-row">
            <input id="columns-desktop" class="hui-input hui-input--full" type="number" aria-label="Items in view, Desktop">
        </div>
    </div>
    <!-- the tablet and the phone -->
</div>
```

One value for each screen. A value is a `ByScreen<T>`, `{ desktop, tablet, phone }`, and a change hands on a new one
with the other two screens as they were. `ScreenNumbers` draws number inputs held to `min` and `max`; an emptied field
goes back to the number its screen had. `ScreenValues` draws a control of the page's own from a function, once for each
screen, with the `id`, the accessible name (`label`), the `value` and the `onChange` of that screen:

```tsx
<ScreenNumbers id="columns" label={t('Items in view')} names={screenNames} value={columns} onChange={setColumns}
    min={1} max={8} step={0.5} />

<ScreenValues id="shape" label={t('Shape of the picture')} names={screenNames} value={shape} onChange={setShape}>
    {(cell) => <SelectInput id={cell.id} label={cell.label} value={cell.value} options={shapes} width="full"
        disabled={cell.disabled} onChange={cell.onChange} />}
</ScreenValues>
```

### Focus point

```html
<div class="hui-focus-point">
    <div role="button" class="hui-focus-point__picture" tabindex="0"
         aria-label="Focus point, 40% from the left, 60% from the top">
        <img class="hui-focus-point__image" src="…" width="1600" height="900" alt="" draggable="false">
        <span class="hui-focus-point__ring" style="left: 40%; top: 60%"></span>
    </div>
    <span role="status" class="hui-sr-only"></span>
</div>
```

The point of a picture that stays in view when the picture is cut to another shape. The script's `FocusPoint` takes
`src`, the picture's own `width` and `height`, `value` (`{ x, y }`, whole percents from the left and from the top),
`describe` (a point in translated words) and `onChange`. A press moves the point to the pressed spot, an arrow key by
one percent, never outside the picture; each move is announced in the words of `describe`. The ring's shadow is
`--hui-shadow-marker`.

### Charts

```html
<div class="hui-chart">
    <div class="hui-stackbar" role="img" aria-label="Paid 62%, pending 12%, failed 18%, cancelled 8%">
        <span class="hui-stackbar__part" data-series="1" style="flex-grow: 620"></span>
        <span class="hui-stackbar__part" data-series="2" style="flex-grow: 120"></span>
        …
    </div>
    <div class="hui-chart__legend" aria-hidden="true">…</div>
    <table class="hui-sr-only"><caption>Values of the chart: Orders by status</caption>…</table>
</div>
```

`hui-stackbar` splits one bar into the parts of a whole, with a legend of each part's share and value;
`hui-daybars` draws a bar per day or week (`hui-daybars__bar`, its height the share of the highest, its `title` shown on
hover), split from the bottom up into series (`hui-daybars__part`), with the labels under the bars. The series take
`--hui-series-1` … `--hui-series-4` (`data-series`); with one series, `data-highlighting="true"` on the chart and
`data-highlight="true"` on a day make that day stand out. Each chart is an image named by its summary and is followed
by the same numbers in a table only a screen reader sees. The script's `StackedBar` and `DayBars` compute the
proportions (`sharesOf`, whole percent that add up to 100; `heightsOf`) — a whole of nothing draws an empty track,
never NaN — and format the values with the locale's numbers or a `format` the page passes (money).

### Store-view bar

```html
<div class="hui-storebar">
    <label class="hui-storebar__label" for="scope"><svg class="hui-icon hui-icon--18" aria-hidden="true">…</svg>Store view</label>
    <div class="hui-select hui-select--auto hui-select--strong">
        <select id="scope" class="hui-select__control" aria-describedby="scope-line">
            <option value="all">All store views</option>
            <option value="1">English</option>
        </select>
        <svg class="hui-icon hui-icon--20 hui-select__chevron" aria-hidden="true">…</svg>
    </div>
    <span id="scope-line" class="hui-storebar__line">Every store view together.</span>
</div>
```

A bar under a page's navigation that chooses the store view the page shows, and a muted line saying what the choice
means there. On a screen 900 px wide or less the line goes under the select. The script's `StoreViewPicker` draws it
from the views it is given; every word is the page's:

```tsx
<StoreViewPicker
    id="scope"
    label={t('Store view')}
    allLabel={t('All store views')}
    stores={stores}               // [{ id: 1, name: 'English', website?, locale? }, …]
    value={storeId}               // null: every store view together
    onChange={setStoreId}
    line={(view) => view === null ? t('Every store view together.') : t('What %1 outputs.', view.name)}
/>
```

`allowAll={false}` leaves out the "every store view" choice (then `value` is always a listed view's id); without
`line` the bar has no line. The pure functions behind it (`storeViewOptions`, `storeViewOption`,
`storeViewFromOption`, `storeViewOf`) are exported too.

### Code editor

```tsx
<CodeEditor
    id="template"
    label={t('Template')}
    value={template}
    onChange={setTemplate}
    tokenize={tokenizeTemplate}   // (text) => [{ kind: 'key', from: 2, to: 9 }, …]
    complete={completeField}      // (text, caret) => { from, to, items: [{ value, label, detail? }] } | null
    completionLabel={t('Fields')}
    completionFooter={t('↑ ↓ to move, Enter to insert')}
    markedLine={problem?.line ?? null}
    status={problem === null
        ? { tone: 'ok', message: t('Valid. %1 lines.', lines) }
        : { tone: 'error', message: problem.words }}
    hint={t('Type {{ to pick a field')}
/>
```

A code editor on the code block's dark ground (`hui-code-editor`): a real text area — its caret, selection and copy
are the browser's — over a highlight layer that draws the same text in colour, beside a gutter of line numbers.
The language is the page's: `tokenize` names the kind of each range of the text — `key`, `string`, `field`,
`directive`, `number`, `punctuation` or `plain`, in the colours `--hui-code-key` … `--hui-code-punctuation`, each at
least 7:1 on `--hui-code-bg` — and `complete`, when given, offers choices at the caret after each change. The
highlight is built from elements and text nodes, never from HTML, so a text that looks like markup shows as typed;
each line is redrawn only when its own text or colours change.

- **Keys.** Tab inserts two spaces, or indents every line of a selection over several lines; Shift+Tab outdents.
  Escape and then Tab leave the editor, so the keyboard is never trapped; say so in `hint` where it helps. The
  editor makes these edits, and inserts a completion, by setting the text, so the browser's own undo does not step
  back through them.
- **Completion.** An answer with items opens a list (`role="listbox"`, named by `completionLabel`) under the place the
  choice goes: ↑ and ↓ move, Enter or Tab inserts the item's `value` in place of the answer's range, Escape closes the
  list (and goes no further, so a drawer around the editor stays open), a click inserts too. The list is placed once
  each time it opens. An answer with no items, or a range outside the text, opens nothing.
- **A problem** marks its line (`markedLine`, from 1: the line's background and its number) and is said in words in
  the status bar (`status`), so colour is never the only signal. The status is read as an alert when its tone is
  `error` (the text area is then `aria-invalid`) and as a status for `ok` and `pending`; the text area is described
  by it. `hint` sits on the bar's right.
- **Size.** At least `rows` rows (4), growing with the text; `maxRows` caps it and the text scrolls, the highlight and
  the numbers with it.
- **Read-only** (`readOnly`, or no `onChange`): the text can be read, selected and copied, Tab moves on, nothing is
  offered.

The pure functions behind it are exported: `codeLines` (a text and its tokens into lines of coloured segments),
`indentSelection`, `outdentSelection`, `replaceRange`, `lineAt`, `usableCompletion` and `itemAfterKey`.

## Theming

Every colour, radius, shadow and font stack is a custom property (`--hui-*`) declared on the outermost kit root of the
page. The declaration has no weight of its own, so any rule that sets a property overrides it:

```css
.hui,
.hui-tokens {
    --hui-accent: #0b7a5a;
    --hui-accent-hover: #075c43;
    --hui-accent-hover-line: #075c43;
    --hui-switch-on: #0b7a5a;
}
```

A root nested inside another inherits the outer root's properties instead of declaring them again, so an override
set on the outer root reaches everything inside it.

Main groups: text (`--hui-ink`, `--hui-ink-soft`, `--hui-muted`, `--hui-faint`), surfaces (`--hui-surface`,
`--hui-canvas`, `--hui-subtle`, `--hui-well`, `--hui-neutral`), lines (`--hui-line`, `--hui-line-faint`,
`--hui-line-mid`, `--hui-line-strong`), the accent (`--hui-accent*`), tones (`--hui-ok*`, `--hui-warn*`,
`--hui-error*`), focus and links (`--hui-focus`, `--hui-focus-glow`, `--hui-link`), buttons and the switch
(`--hui-button-*`, `--hui-switch-*`), code (`--hui-code-bg`, `--hui-code-ink`, `--hui-code-muted`, `--hui-code-line`;
the editor's `--hui-code-key`, `--hui-code-string`, `--hui-code-field`, `--hui-code-directive`, `--hui-code-number`,
`--hui-code-punctuation`, `--hui-code-gutter`, `--hui-code-mark`, `--hui-code-mark-ink`, `--hui-code-caret`,
`--hui-code-selection`),
shapes (`--hui-radius-*`, `--hui-shadow-*`), the chart series (`--hui-series-1` … `--hui-series-4`), the drawer
(`--hui-drawer-width`, `--hui-drawer-width-narrow`, `--hui-drawer-layer`, `--hui-scrim`), the dialog
(`--hui-dialog-width`, `--hui-dialog-width-alert`, `--hui-shadow-dialog`), the colour swatch's ring
(`--hui-swatch-ring`), the focus point's ring (`--hui-shadow-marker`), the code editor's list (`--hui-shadow-popover`) and the font stacks (`--hui-font`, `--hui-mono`). The stylesheet's token block lists them all.

## The browser kit

The kit's components, wording, JSON client, readers and island start are one ES module, published to the page under
the bare specifier `@hryvinskyi/admin-ui` (`Hryvinskyi_AdminUi::js/admin-ui/kit.js`), beside the UI library's three
entry points (`preact`, `preact/hooks`, `preact/jsx-runtime`, from `js/admin-ui/vendor/`) and the colour picker the kit
imports on demand (`@dayflow/blossom-color-picker`, see *Colour input*). The sources and the build live in
`frontend/admin-ui/`; the built files under `view/adminhtml/web/js/admin-ui/` and `view/adminhtml/web/css/vendor/` and
the declarations under `frontend/admin-ui/types/` are committed, and `npm run verify-build` proves they match the
sources.

### One copy of the kit and of Preact

An island imports the kit and Preact **only through their bare specifiers** and leaves all four out of its own bundle
(external, by exact name). The page's import map resolves them to the one copy the page loads, so the `KitProvider` the
island start sets up is the one the kit's components read, and the island's hooks share the kit's Preact. A file that
bundled its own copy of either would leave its components without a provider. Errors crossing the boundary are
recognised by name and shape (`isRequestError`, `isContractError`), never by `instanceof`.

### Type-checking an island against the kit

An island of another package type-checks against the kit's published declarations alone, by mapping the specifier in
its own `tsconfig.json`:

```json
{
    "compilerOptions": {
        "jsx": "react-jsx",
        "jsxImportSource": "preact",
        "paths": {
            "@hryvinskyi/admin-ui": ["<path to Hryvinskyi/AdminUi>/frontend/admin-ui/types/index.d.ts"]
        }
    }
}
```

### Putting an island on an admin page

1. The page's layout takes the island handle, which links the kit's stylesheet and places the island's block in the
   content:

   ```xml
   <page xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:noNamespaceSchemaLocation="urn:magento:framework:View/Layout/etc/page_configuration.xsd">
       <update handle="hryvinskyi_admin_ui_island"/>
   </page>
   ```

   The admin's page title stays. A page whose island draws its own heading removes it in the same layout
   (`<referenceBlock name="page.title" remove="true"/>`); the kit's stylesheet then keeps the header's search,
   notifications and user menu at the right edge, with the admin's own padding.

2. The module describes its island with `Hryvinskyi\AdminUi\Api\Page\IslandInterface`: its name (the root's
   `data-role`), its root class, its entry module's file id, its own modules imported by bare specifier, its
   stylesheets, the page's part of the island's document (plain JSON data, built on the server and translated there),
   and the translated lines shown while it loads and when it cannot start.

3. The page's controller opens the page with the island before it returns the page result:

   ```php
   public function execute(): ResultInterface
   {
       $this->islandPage->open($this->recordsIsland); // IslandPageInterface, injected
       return $this->pageFactory->create();
   }
   ```

   Everything that can be wrong with the island fails here, so the request fails rather than a block the layout would
   leave out of the page. One page holds one island.

4. The island's entry module starts it:

   ```tsx
   import { startIsland } from '@hryvinskyi/admin-ui';

   startIsland({ name: 'vendor-records', mount: (root, page) => <RecordsPage {...parseRecordsPage(page)} /> });
   ```

   The page prints the root with its loading line — and, under it, the grey rows an island that implements
   `Api\Page\LoadingRowsInterface` asks for —, the island's document
   `{"kit": {"locale": …, "phrases": {…}, "icons": {…}}, "page": …}` in a JSON script block, then the import map (the kit's modules
   first) and the entry module. `startIsland` mounts each root once, whenever it runs, reads the kit's part strictly and
   hands the page's part to `mount` unread, for the island's own parser; a document that cannot be read or a mount that
   throws shows the root's failure line and logs the details.

### A module's pages on the kit's frame

A module whose admin pages share a header, tabs and store views builds each page's island document with the kit's
module page, and draws it with the kit's frame. On the server, the module configures virtual types in its
`etc/adminhtml/di.xml`:

```xml
<virtualType name="VendorFeedsAdminRoutes" type="Hryvinskyi\AdminUi\Model\Page\AdminRoutes">
    <arguments>
        <argument name="resources" xsi:type="array">
            <item name="vendor_feeds/overview/index" xsi:type="string">Vendor_Feeds::view</item>
            <item name="vendor_feeds/failed/index" xsi:type="string">Vendor_Feeds::view</item>
            <item name="adminhtml/system_config/edit" xsi:type="string">Vendor_Feeds::config</item>
        </argument>
    </arguments>
</virtualType>
<virtualType name="VendorFeedsNavigation" type="Hryvinskyi\AdminUi\Model\Page\ModuleNavigation">
    <arguments>
        <argument name="routes" xsi:type="object">VendorFeedsAdminRoutes</argument>
        <argument name="items" xsi:type="array">
            <item name="overview" xsi:type="array">
                <item name="label" xsi:type="string">Overview</item>
                <item name="route" xsi:type="string">vendor_feeds/overview/index</item>
                <item name="sortOrder" xsi:type="number">10</item>
            </item>
            <item name="failed" xsi:type="array">
                <item name="label" xsi:type="string">Failed</item>
                <item name="route" xsi:type="string">vendor_feeds/failed/index</item>
                <item name="sortOrder" xsi:type="number">20</item>
                <item name="count" xsi:type="object">Vendor\Feeds\Model\Admin\FailedFeedsCount</item>
            </item>
        </argument>
    </arguments>
</virtualType>
<virtualType name="VendorFeedsPermissions" type="Hryvinskyi\AdminUi\Model\Page\PagePermissions">
    <arguments>
        <argument name="resources" xsi:type="array">
            <item name="edit" xsi:type="string">Vendor_Feeds::edit</item>
        </argument>
    </arguments>
</virtualType>
<virtualType name="VendorFeedsPageIsland" type="Hryvinskyi\AdminUi\Model\Page\ModuleIsland">
    <arguments>
        <argument name="navigation" xsi:type="object">VendorFeedsNavigation</argument>
        <argument name="routes" xsi:type="object">VendorFeedsAdminRoutes</argument>
        <argument name="permissions" xsi:type="object">VendorFeedsPermissions</argument>
        <argument name="module" xsi:type="string">Feeds</argument>
    </arguments>
</virtualType>
<virtualType name="VendorFeedsOverviewIsland" type="VendorFeedsPageIsland">
    <arguments>
        <argument name="phrases" xsi:type="object">Vendor\Feeds\Model\Admin\OverviewPhrases</argument>
        <argument name="content" xsi:type="object">Vendor\Feeds\Model\Admin\OverviewContent</argument>
        <argument name="name" xsi:type="string">vendor-feeds-overview</argument>
        <argument name="entry" xsi:type="string">Vendor_Feeds::js/admin-pages/overview.js</argument>
        <argument name="page" xsi:type="string">overview</argument>
    </arguments>
</virtualType>
```

- `AdminRoutes` lists the screens the module's pages link to, each with the ACL resource that opens it; a link to a
  screen the admin may not open gets no address, and a route the list lacks fails loudly.
- `ModuleNavigation` takes the tabs (`label` in source English, `route`, optional `params`, `sortOrder` and `count`);
  only the tabs the admin may open are listed. A tab's `count` is a `ModuleTabCountInterface`, read on every page of
  the module for a tab the admin may open, so it is one cheap read; its number goes beside the label
  (`hui-modnav__count`) and nothing is drawn while it is 0. A counter that fails is logged and its tab drawn without
  a count, so one broken counter never takes the page down.
- `PagePermissions` names the permissions the islands ask about, each with its ACL resource. Every endpoint checks
  the permission again.
- `ModuleIsland` is the page's `IslandInterface`; the page's own part is a `PagePhrasesInterface` (its translated
  wording) and a `PageContentInterface` (its endpoints, built with `KeyedAdminUrlInterface`, the routes it links to,
  its first data and its two lines). The store views come from `StoreViewListInterface`.
- `ModuleIsland` takes `styles` as well: view files (`Vendor_Widget::css/widget.css`) of stylesheets the page links
  in the given order, for a widget the island mounts that ships a stylesheet of its own.

The controller opens the page with the page's virtual type as described above. The document's page part is
`{"shell": {"module", "page", "nav": [{"code", "label", "url", "current", "count"}], "storefront"}, "stores",
"phrases", "urls", "routes", "formKey", "permissions", "data"}`; in the browser, the entry module reads it and draws the frame:

```tsx
import {
    createPageClient, createPageTranslator, PageMain, PageProvider, PageShell, parsePageDocument, startIsland, useKit,
} from '@hryvinskyi/admin-ui';

startIsland({
    name: 'vendor-feeds-overview',
    mount: (_root, page) => {
        const document = parsePageDocument(page, { urls: ['data'], permissions: ['edit'], data: parseOverview });
        const client = createPageClient({ formKey: document.formKey, baseUrl: window.location.href, fetch: window.fetch.bind(window) });
        return <Overview document={document} client={client} />;
    },
});

function Overview({ document }: OverviewProps) {
    const { locale } = useKit();
    const page = { translator: createPageTranslator(locale, document.phrases, console), link: document.link };
    return (
        <PageProvider page={page}>
            <PageShell shell={document.shell} icon="rss_feed"><PageMain>…</PageMain></PageShell>
        </PageProvider>
    );
}
```

- `parsePageDocument` reads every field and throws a `ContractError` at the first wrong one; a page names the
  endpoints it calls and the permissions it asks about (`document.allows('edit')`).
- `document.link(linkTo('vendor_feeds/rules/index'))` is the keyed address of a screen with its parameters as a
  query (`withParam`), or null when the admin may not open it; `screenLink` reads a link the server wrote.
- `usePage()` gives a page component its translator and links; `worded(translator, phrase('key', …))` words a
  sentence a pure module chose.
- `createLatestRequest` runs one kind of request where only the newest counts, and `settle` hands its outcome on;
  `failureText` and `canRetry` say what a failed request shows, in the kit's words for an ended session and a
  forbidden request (`kit.failure.*`).
- An answered refusal is not an error. A request the server refused on purpose — `rejected` (400, with the reason
  the page words, such as a file that is not an export) or `forbidden` (403) — is an outcome the page shows, and
  `createLatestRequest` does not report it. Network failures, timeouts, server failures (5xx), an ended session or an
  answer that is not data, and anything else thrown are faults, reported with their details to the page's logger.
  `isAnsweredRefusal(error)` tells the two apart for a page's own request runner.
- `LinkButton` is a link in a button's look; `CardFrame` a card whose rows run edge to edge.
- `Card` takes `subtitle`, a translated line under its title saying what it holds, and `flush`, a body with no
  padding of its own for rows that run to the card's edges. `PaneHead` is the head of a pane that has taken a list's
  place: `onBack` with a translated `backLabel` for the way back, a translated `path` and `title`, and a `badge` for
  the kind of thing open. It calls `onBack` and decides nothing else.

### Type-checking pure modules

An island's framework-free modules (its domain) import from the kit only what `types/pure.d.ts` declares: the
sentence a pure module chooses (`phrase`, `Phrase`) and a link to another screen (`ScreenLink`, `linkTo`,
`withParam`, `addressOf`, `resolveLink`). A domain project that maps the kit's specifier to that file, without the DOM
library, proves its pure modules reach nothing else; at run time they import the same bindings from the kit's entry
module.

### The JSON client

`createJsonClient({ formKey, baseUrl, fetch })` (and `createPageClient`, the same client for a module page) sends
`get(url, options)` and `post(url, body, options)` with the admin's request rules: every URL carries `isAjax=true`,
every POST URL the form key, every request a deadline (`timeoutMs`, `DEFAULT_DEADLINE_MS` when left out) and the
caller's `signal`. The answer comes back as `unknown`, for the caller's own parser; a failure is a `RequestError` of
one kind: `network`, `timeout`, `rejected` (400, with the server's reason), `forbidden` (403), `expired` (an ended
session, a refused form key, a redirect or a body that is not JSON) or `server` (any other status that is not a
success). Nothing is retried.

A request names in `answered` the statuses outside the successes whose JSON body is its answer, and gets that body as
data, like a success's; the caller tells the two apart by the body's shape. A 409 that carries the version someone
else saved first is one; a 404 whose body says what is missing is another:

```ts
const answer = await client.get(urls.snippet, { signal, query: { id }, answered: [404] });
// a 404 body ({"missing": "snippet"}) is returned here; without `answered`, the same 404 fails as `server`
```

A named status still fails as `expired` when the response was redirected, and as the status would fail had it not
been named when its body is not JSON or is the admin's expired answer.

### The upload client

`createUploadClient({ formKey, baseUrl, request })` sends one file with `send(url, file, options)`. It uses an
`XMLHttpRequest`, which `request` makes anew for each file, because `fetch` cannot tell how much of a body is up:

```ts
const uploads = createUploadClient({ formKey, baseUrl, request: () => new XMLHttpRequest() });

const answer = await uploads.send(urls.upload, file, { signal, onProgress: setPercent, field: 'image' });
```

The file goes as a form's file (`file` unless `field` names another) with `form_key` and `isAjax` in the query. The
answer comes back as `unknown` and a failure is a `RequestError` of the JSON client's kinds; `query` and `answered` work
as they do there. `onProgress` hears whole percents from 0 to 100, each once and never back; at 100 the bytes are up and
the server still has its own work to do. Aborting `signal` ends the request and rejects with the signal's own reason.
Without `timeoutMs` the deadline is 30 seconds and one more for every 128 KB of the file. Nothing is retried.

### An endpoint for the two clients

A controller answers through `Api\Endpoint\EndpointInterface` and reads the request through
`Api\Endpoint\RequestReaderInterface`:

```php
class Rename extends Action implements HttpPostActionInterface
{
    public const ADMIN_RESOURCE = 'Vendor_Module::pictures';

    public function __construct(
        Context $context,
        private readonly EndpointInterface $endpoint,
        private readonly RequestReaderInterface $requests,
        private readonly RenamePictureInterface $rename
    ) {
        parent::__construct($context);
    }

    public function execute(): ResultInterface
    {
        return $this->endpoint->answer('pictures.rename', function (): array {
            $body = $this->requests->body($this->getRequest(), 'id', 'name');

            return ['name' => $this->rename->execute($body->number('id'), $body->text('name'))];
        });
    }
}
```

`RenamePictureInterface` is the module's own service. Read the request inside the function: a request of the wrong shape
is answered only there. The admin's session is closed before the function runs, so store nothing in the session from it.

| What the work does | Status | Body | In the kit's client |
|---|---|---|---|
| returns data | 200 | the data | the answer |
| throws an exception a refusal is registered for | the refusal's | the refusal's | the answer, when the request names the status in `answered` |
| throws `InvalidRequestException` | 400 | `{"error": "<member>"}` | `rejected`, with the member's name as the reason |
| fails in any other way | 500 | `{"error": "error"}` | `server` |

Only a failure is logged, as `An admin endpoint failed.` with the endpoint's name and the exception.

**Say how a refusal is answered** in the module's global `etc/di.xml`. The name of the item is the class of the exception:

```xml
<virtualType name="VendorModulePictureInUse" type="Hryvinskyi\AdminUi\Model\Endpoint\SentenceRefusal">
    <arguments>
        <argument name="status" xsi:type="number">409</argument>
        <argument name="code" xsi:type="string">used</argument>
    </arguments>
</virtualType>
<type name="Hryvinskyi\AdminUi\Model\Endpoint\Endpoint">
    <arguments>
        <argument name="refusals" xsi:type="array">
            <item name="Vendor\Module\Api\Exception\PictureInUseException" xsi:type="object">VendorModulePictureInUse</item>
        </argument>
    </arguments>
</type>
```

`SentenceRefusal` answers `{"refused": "used", "message": "…"}` with the sentence of a `LocalizedException`; any other
exception gets no `message`. For another body, implement `Api\Endpoint\RefusalInterface`. An exception is answered by the
nearest item: its own class, then its parents, then its interfaces. Items for a class of the framework, such as
`LocalizedException`, hold for the endpoints of every module, so name your own classes. Keep the pool in `etc/di.xml`: an
array argument in `etc/adminhtml/di.xml` replaces the global one.

**What the reader reads:**

- `body($request, ...$known)`: a JSON object. A member that is not among `$known` is refused.
- `params($request)`: the address and form fields, all of them texts. A number is read from its digits, a flag from `1`
  or `0`, and a parameter nobody reads is passed over.
- `file($request, $name)`: the one file of an upload (`file` when `$name` is left out), as PHP describes it. Look at its
  `error` before using it: a file that broke off on its way is handed on. When the request was larger than
  `post_max_size`, PHP hands over nothing, and the file is refused as missing.

The first two give `Api\Endpoint\MembersInterface`: `text`, `number`, `decimal`, `flag`, `texts`, `numbers`,
`object($name, ...$known)`, `objects($name, ...$known)`, `map` and `has`. A member that is missing or of another kind is
refused by its name, with a dot for each level: `focus.x`, `items.1.title`. Ask `has()` first for a member that may be
left out. `refuse($name)` refuses a value of the right kind that the endpoint cannot take.

### The POST helper for RequireJS scripts

A RequireJS script of an admin page that is not an island posts through `Hryvinskyi_AdminUi/js/admin-post`.
`create({ fetch, AbortSignal, timeoutMs })` gives a `post(url, fields, signal)`. `fields` is a list of
`[name, value]` pairs, sent in that order, and the caller puts the form key among them. The fields go form-encoded with
`isAjax=true` and the `X-Requested-With` header, so an ended session is answered with the admin's expired JSON instead
of the sign-in page, and the request is cut off after `timeoutMs` (10 seconds when left out) or when `signal` aborts.
A wrong form key is not answered with JSON: the admin redirects, and the page it ends on comes back as `answered`
with status 200 and `json` `undefined`.
The promise always resolves, to `{ kind: 'answered', status, json }` (`json` is `undefined` when the body is not
JSON), `{ kind: 'failed' }` (no answer: the network, or the deadline) or `{ kind: 'aborted' }`; reading the answer is
the caller's. Nothing is retried. `Test/Js/types/admin-post.d.ts` declares the module for a caller's type check.

### The kit's wording

The kit's components word themselves through `kit.*` phrases (Close, Next page, Try again, the pager's range, the text
area's count …) that the server translates in the admin user's locale and prints into every island's document. The
list is `Test/_contract/kit-phrases.json`; the browser's and the server's tests both hold to it. Everything else a
component shows arrives as a translated prop.

The translator formats numbers and lists for the admin user's locale (`n`, `list`). A page that formats something
else itself (a date, an amount of money) builds its `Intl` formatter from `localeTag(locale)`: the admin's locale code
(`de_CH`) as a BCP 47 tag (`de-CH`), or undefined for a code that is no locale, which `Intl` reads as the runtime's
default.

The kit's phrases ship in `en_US` and 25 more locales: the official languages of the European Union, Norwegian
Bokmål and Ukrainian. The translations are machine-made; have them read by a native speaker before a store relies on
them.

### Count texts in every plural form

The browser's translator words a count with `tn('<key>', count, …)`: it takes the plural category of the count by
the CLDR rules of the admin's locale (`one`, `few`, `many` … through `Intl.PluralRules`), shows `<key>.<category>`,
and falls back to `<key>.other` when the document lacks that category. `count` fills `%1`, the other values `%2` on.

A dictionary row is keyed by the English text, and English has two forms, so a page cannot send Ukrainian's three or
Irish's five from two rows. `Api\Page\PluralPhrasesInterface` sends every form the admin's language has:

```php
public function __construct(private readonly PluralPhrasesInterface $plurals) {}

public function getPhrases(): array
{
    return [
        'feeds.title' => __('Feeds')->render(),
        ...$this->plurals->forms('feeds.count', __('%1 feed'), __('%1 feeds')),
    ];
}
```

- `forms(string $key, Phrase $one, Phrase $other): array<string, string>` returns `<key>.one`, `<key>.other`, and
  `<key>.<category>` for each further category the admin's language sorts whole numbers into (`zero`, `two`, `few`,
  `many`) and its dictionary translates.
- `sentence(int|float $count, Phrase $one, Phrase $other): string` is the same choice for a sentence the server
  builds: the form `$count` takes, filled with the phrase's own arguments, so the count need not be `%1`
  (`sentence($total, __('%1 of %2 feed checked', $done, $total), __('%1 of %2 feeds checked', $done, $total))`).
- The row of a further category is keyed by the `other` text, a space and the category in brackets
  (`PluralPhrasesInterface::CATEGORY_KEY`):

  ```csv
  "%1 feed","%1 стрічка"
  "%1 feeds","%1 стрічки"
  "%1 feeds [plural:few]","%1 стрічки"
  "%1 feeds [plural:many]","%1 стрічок"
  ```

  The marker `[plural:…]` never occurs in wording, so a marked key cannot collide with a real text. `en_US.csv` holds
  the marked rows of every category the module's other dictionaries need, each mapped to the `other` text, as the
  list a translator starts from; a dictionary holds the marked rows of exactly the categories its language has. A
  category whose row is missing is never shown as its key: the island falls back to `.other`, and `sentence()` says
  the `other` form.
- The marked keys are made at run time, so `bin/magento i18n:collect-phrases` lists the `one` and `other` texts (they
  are literal `__()` calls) but not the marked rows; keep them beside the `other` row by hand.
- The categories are those of the translator's locale, the language the rows are read from (the admin user's
  interface locale in the admin, the same locale the island's document carries for the browser). They come from
  `Api\Page\PluralCategoriesInterface`, answered by the CLDR rules of PHP's intl extension (ICU): the categories
  whole numbers take, so Ukrainian gets `few` and `many` but not `other`, which only fractions
  take, and French gets `many` for a whole million.
- Pass the `one` text with `%1` in it (`%1 feed`, never `1 feed`): in Ukrainian 21 takes the `one` form. A sentence
  that English words differently for exactly one ("a review") keeps that sentence for 1 and uses the two forms from 2
  on.

### Building the kit

From `frontend/admin-ui/` (Node 22.15 or newer): `npm ci`, then `npm run check` (TypeScript, strict), `npm test`,
`npm run build` (the browser files, the colour picker's stylesheet and licence copied from its package, and the
declarations) and `npm run verify-build`.

## A section of Stores › Configuration

The page of every section links the kit's `settings.css`, so a module adds no layout for the two parts below.

### A status row

A read-only row shows what holds in the scope the page is open for: lines in a box, each with a green dot, or a grey one
while something is missing. The row has no scope label and no box to inherit a value with.

1. Implement `Api\Settings\StatusLineInterface` for each line. Both methods get the website's and the store view's id from
   the page's address: both are `null` for the default configuration, and only the store view's is given for a store
   view.

   ```php
   class ImageFormats implements StatusLineInterface
   {
       public function __construct(private readonly FormatsInterface $formats) {}

       public function getSentences(?int $websiteId, ?int $storeId): array
       {
           return [
               $this->formats->hasAvif()
                   ? __('This server writes AVIF.')->render()
                   : __('This server cannot write AVIF.')->render(),
           ];
       }

       public function isComplete(?int $websiteId, ?int $storeId): bool
       {
           return $this->formats->hasAvif();
       }
   }
   ```

   `FormatsInterface` is the module's own service. A line that returns no sentences is left out. The sentences are
   printed as text, never as HTML.

2. Make a virtual type of the row in the global `etc/di.xml`:

   ```xml
   <virtualType name="VendorModuleServerStatus" type="Hryvinskyi\AdminUi\Block\Adminhtml\Settings\StatusField">
       <arguments>
           <argument name="lines" xsi:type="array">
               <item name="formats" xsi:type="object">Vendor\Module\Model\Settings\ImageFormats</item>
           </argument>
       </arguments>
   </virtualType>
   ```

3. Name it in `system.xml`:

   ```xml
   <field id="server" translate="label" type="text" sortOrder="20" showInDefault="1" showInWebsite="1" showInStore="1">
       <label>This Server</label>
       <frontend_model>VendorModuleServerStatus</frontend_model>
   </field>
   ```

### Corrections for typed settings

A correction is a rule for the value of one field and the sentence for a value that breaks it. The browser checks it when
the form is sent: the page is not left, each wrong field has its sentence under it in red, above the field's note, and a
banner says how many fields to correct. The server checks it again before anything of the form is stored. A module writes no script for this.

```xml
<virtualType name="VendorModuleTabletWidth" type="Hryvinskyi\AdminUi\Model\Settings\Correction">
    <arguments>
        <argument name="path" xsi:type="string">vendor_module/screens/tablet</argument>
        <argument name="check" xsi:type="string">whole_number</argument>
        <argument name="sentence" xsi:type="string">Enter a whole number of pixels.</argument>
        <argument name="terms" xsi:type="array">
            <item name="min" xsi:type="number">320</item>
            <item name="max" xsi:type="number">2000</item>
        </argument>
    </arguments>
</virtualType>
<virtualType name="VendorModuleDesktopAfterTablet" type="Hryvinskyi\AdminUi\Model\Settings\Correction">
    <arguments>
        <argument name="path" xsi:type="string">vendor_module/screens/desktop</argument>
        <argument name="check" xsi:type="string">greater_than</argument>
        <argument name="sentence" xsi:type="string">Desktop has to start after tablet, which starts at %1.</argument>
        <argument name="terms" xsi:type="array">
            <item name="field" xsi:type="string">vendor_module/screens/tablet</item>
        </argument>
    </arguments>
</virtualType>
<type name="Hryvinskyi\AdminUi\Model\Settings\CorrectionPool">
    <arguments>
        <argument name="corrections" xsi:type="array">
            <item name="vendor_module_tablet" xsi:type="object">VendorModuleTabletWidth</item>
            <item name="vendor_module_desktop" xsi:type="object">VendorModuleDesktopAfterTablet</item>
        </argument>
    </arguments>
</type>
```

| Check | Terms | The value is right when | `%1` |
|---|---|---|---|
| `whole_number` | `min` (0 when left out), `max`, both optional | it is a whole number within the limits | none |
| `greater_than` | `field`, the path of the other field | it is greater than the other field's value, or either is no whole number | the other field's value |

- `path` is `section/group/field` of `system.xml`. The field stands directly in a group and has no `config_path`.
- Several corrections of one field are checked in the order of their items, and the first one it breaks speaks. Give a
  field that has `greater_than` a `whole_number` as well.
- Spaces around a number are allowed and are stored as typed: trim the value where you read it.
- The sentence is English; its translation is a row of the module's own dictionaries, which
  `bin/magento i18n:collect-phrases` does not list.
- A field that is not in the form, because another setting hides it, is not checked.
- The browser does not check a field that inherits its value; the server does. When a store view raises the tablet's
  width over the desktop's inherited one, the form is sent, nothing is saved, and the sentences stand over the page, one
  for each wrong field after the field's label: "Tablet Starts At: Enter a whole number of pixels." The label is the one
  of `system.xml`, translated; a field without a label has the sentence alone.
- A check of your own implements `Api\Settings\CorrectionCheckInterface` and is an item of the argument `checks` of the same
  type. The server alone runs it.

## Browser support

Chrome and Edge 88, Firefox 84, Safari 14.1 or newer for the stylesheet. The kit uses custom
properties, grid, flex `gap`, `:is()`, `:where()` and `:not()` with a selector list. `text-wrap: pretty` is applied
where the browser knows it and ignored elsewhere. The data table's narrow tracks use a container query (Chrome and
Edge 105, Firefox 110, Safari 16); an older browser keeps the wide tracks.

An island page needs ES modules with import maps: Chrome and Edge 89, Firefox 108, Safari 16.4 or newer.

## Typeface

The kit is drawn in Source Sans 3, served from the module's own static
files (`view/adminhtml/web/fonts/source-sans-3/`): the latin subset in weights 400, 600 and 700, so the admin never
asks a font service. Any glyph outside the subset falls back to the next family in the stack (Open Sans, Helvetica,
Arial). The files come from `@fontsource/source-sans-3` 5.3.0. The typeface is licensed under the SIL Open Font
License 1.1; the licence text is `OFL.txt` beside the files.

## Author

**Volodymyr Hryvinskyi**
- Email: volodymyr@hryvinskyi.com
- GitHub: https://github.com/hryvinskyi

## License

This module is licensed under the [MIT License](LICENSE). The typeface keeps its own licence, the SIL Open Font
License 1.1. The browser kit ships Preact (MIT License) and BlossomColorPicker (MIT License, its licence text beside it
as `blossom-color-picker.LICENSE`) in `js/admin-ui/vendor/`, and its glyphs are path data from
Material Symbols by Google (Apache License 2.0), noted in the kit's source.

## Support

For issues, feature requests, or questions, please contact the author or submit an issue on GitHub.
