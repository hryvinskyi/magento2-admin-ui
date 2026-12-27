# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.8.0] - 2026-12-27

### Added
- `PictureChoice` (`hui-pictures`): a choice of one among a few cards, each with a picture, a name with an optional badge
  and a line under it.
- `PositionGrid` (`hui-position`): one of the nine places of a box, chosen in a grid, with its name beside it.
- `ScreenValues` (`hui-screens`): one value for each of the desktop, the tablet and the phone, with a control of the
  page's own; `ScreenNumbers` is the same with number inputs held to their limits.
- `FocusPoint` (`hui-focus-point`): the point of a picture that stays in view when the picture is cut, set with the
  pointer or the arrow keys.
- `TextInput` takes the types `number` (with `min`, `max` and `step`) and `date`. A number beyond a limit is held back
  while it is typed and becomes the limit when the field is left.
- `createUploadClient`: sends one file to the admin, reports how much of it is up, stops when the caller aborts, and
  fails with the same kinds of `RequestError` as the JSON client.
- `useModal`, the behaviour of the drawer and the dialog for a window a module draws itself: focus inside while it is
  open and back where it was when it closes, Escape, and a page behind that does not scroll.
- `useElementId`, the id of an element a module draws, and `idPrefix` of the kit a `KitProvider` takes: a window mounted
  over a page as a tree of its own gives a prefix, so its ids are never those of the page.
- `PageShell` takes `titleAction`: the title is a button with a glyph after it, for a page that renames what it edits.
- The token `--hui-shadow-marker`, and the glyphs `smartphone` and `tablet_mac` among those every island page prints.
- `Api\Endpoint`: an endpoint's work runs through `EndpointInterface`, which answers its data, a refusal, a malformed
  request or a failure in the JSON the kit's clients read; a module registers its refusals by exception class.
  `RequestReaderInterface` reads a JSON body, form fields or an uploaded file and refuses what is wrong by its name.
- `Api\Settings`: `StatusField`, a read-only row of Stores › Configuration that prints status lines with a dot, and
  corrections, rules for typed settings with a sentence under the field and a banner over the page, checked in the
  browser and again before the save, where each sentence stands after the label of its field.

### Changed
- `hui-input--short` is 76 pixels wide on a number input (90 on any other).
- The module requires `magento/module-config`.

### Fixed
- `SegmentedControl` can be reached with the Tab key while its value is none of its options or out of reach.
- `ModuleNav`, and with it `PageShell`, draws nothing for a page without tabs, in place of an empty bar.
- `MenuButton` keeps the keys its open menu uses: Escape closes the menu and no longer the dialog or the drawer around it.

## [1.7.0] - 2026-12-27 (included in 1.8.0)

### Added
- `Dialog` (`hui-dialog`): a modal panel in the middle of the page, to ask before something that cannot be taken back
  (`alert`) or to show something wider than a drawer. It keeps focus, closes and hands focus back the way the drawer
  does.
- `Button` takes the variant `danger`, for the action of an alert that cannot be taken back.
- `Button` takes `idle`: dimmed and without effect like a disabled button, but focusable, for one that its own press turns
  off.

### Fixed
- `Drawer` and `Dialog` keep the keyboard inside when the control that has it goes away, such as a button that is replaced
  by its result.

## [1.6.0] - 2026-12-22

### Added
- Every phrase in the dictionaries of all 26 locales. The new rows are machine-translated.
- `Badge` takes `dot={false}`: a badge that counts something is drawn without the dot of a state.
- `Api\Page\LoadingRowsInterface`: an island, or the content of a module's page, that shows a list asks for grey rows,
  and the page draws them under its loading line with the first paint. Optional; a page that does not ask is printed
  as before.
- `Icon` accepts a `fallback` name. When the page lacks the requested glyph, the icon tries that name before
  the kit's default `tune`. If none is available, the icon keeps its space and draws nothing.
- `IconsProvider` and `parseGlyphLibrary`, for an island's tests to give its icons glyphs.
- `@hryvinskyi/admin-ui/testing`, the kit's test entry: `createTestGlyphs(names, filledNames?)` returns the glyph
  library an island's tests give its icons, a `Provider` that hands it to them, and a strict `glyphPath(name)` that
  fails the test for a name that was not listed. It is a source the tests load and the type declarations describe
  (`types/testing.d.ts`); no browser file contains it.
- `PageShell` takes `title` (the heading in place of the document's page name), `trail` (a link one step up after the
  module's name, "Module › Label") and `bar` (a row under the navigation). `FieldRow` takes `helpPlacement`
  (`'above'`, the default, or `'below'`: under the control). A page that passes none of them is drawn as before.
- `Skeleton`: the placeholder of a card while its content loads, with bars of given widths, an optional title bar and an
  optional block, announced as a busy region in the page's words.

### Changed
- Icons draw the glyphs the page prints instead of drawings bundled in the kit, which loses about 30 KB. Every admin
  island page prints the admin area's declared glyphs from `hryvinskyi/magento2-icons` in the island document's
  `kit.icons` (`ViewModel\IslandPage` takes `Hryvinskyi\Icons\Api\PageGlyphsInterface`), and `startIsland` gives them
  to every `Icon` through `IconsProvider`. The kit's own glyphs and the general ones admin screens draw are declared
  in `etc/adminhtml/di.xml`; a module declares more in its own. A glyph the page did not print draws the fallback
  glyph, and an icon outside any provider draws nothing. The module requires `hryvinskyi/magento2-icons`.
- `IconName` is any glyph name, since the page decides which glyphs it holds; `isIconName` tells whether a name has
  the form of one, `iconOr` keeps a well-formed name and replaces any other with the fallback, and `ICON_NAMES` lists
  the glyphs the kit's own parts draw.
- A press outside an open row menu (`MenuButton`) closes the menu and does nothing else: the control under the pointer
  takes the next press.
- An open row menu takes the keyboard before the page is painted, so a key pressed right after the menu opens is not
  lost, and a menu that has closed spends no press.
- A row menu is 220 pixels wide, and an action that destroys something is drawn in the error colour.
- A muted `Notice` draws its glyph outlined.
- Text inside `.hui` takes the line height of its typeface wherever it sets none, instead of the admin theme's 1.36, and
  1.2 in headings. A tab row, a page head and the title of a card or a panel stand a pixel or two higher.
- The icon of a `Panel` is drawn at 18 pixels, as a panel head written in markup already draws it.
- The line around a `PageShell` page is drawn outside its box, so the page has its whole width for what it holds.

### Fixed
- A `Drawer` opened from the keyboard no longer draws the focus ring around its whole panel, which takes the focus
  only so that Tab and Escape work in it.

## [1.5.0] - 2026-12-09

### Added
- An admin POST helper other modules share, as the RequireJS module `Hryvinskyi_AdminUi/js/admin-post`: it posts
  form fields to one of the admin's endpoints as an AJAX request, with a deadline and an optional abort signal, and
  answers what came back — the status and the JSON body, no answer, or aborted. Its promise always resolves.
- `Card` takes `subtitle`, a translated line under its title that says what the card holds, and `flush`, a body with no
  padding of its own for rows that run to the card's edges. In markup, `hui-card__body` inside `hui-card--flush`
  carries no padding.
- `PaneHead` and the `hui-pane__*` classes: the head of a region that has taken a list's place in its column and shows
  one thing out of that list, with the way back, the trail to what is open, its title and a badge for its kind. It
  calls `onBack` and decides nothing about what the column shows next.
- Five glyphs: `filter_alt`, `image`, `list`, `shopping_bag` and `view_column`.
- `MenuAction` takes `disabled`, for an action a row's menu shows that nobody can take: it is drawn in the disabled
  ink as a `button[disabled]`, the keys that walk the menu pass over it, focus opens on the first action that can be
  taken, and its `onSelect` never runs. It stays a menu item, so a menu keeps the same actions in the same order
  from row to row and a screen reader says the action is there and unavailable. Every action without the member is
  as it was.
- Four glyphs: `arrow_downward`, `arrow_upward`, `drag_indicator` and `more_horiz`.

## [1.4.1] - 2026-12-06

### Fixed
- A row's menu is whole again wherever its row stands. A card cuts what overflows it, to keep its rounded corners,
  and the open list stood inside that card, so the list of the card's last row was cut off at the card's edge: a
  menu of four actions showed one. The list is now fixed to the window and placed from the button's own box — under
  the button, over it where the window has no room under it, and moved left where the button's right edge would put
  it past the window's edge — so no card and no scrolling panel cuts any part of it. Where it stands is worked out
  again while it is open, each time the window is resized and anything on the page scrolls, so it follows its
  button. Nothing else about the menu changed: the same 210px list, the same markup and classes, the same keys and
  the same focus moves.

## [1.4.0] - 2026-12-02

### Added
- A colour picker on every `ColourInput`: the swatch is now a button, named by the kit's new phrase `kit.colour.pick`
  ("Pick a colour"), that opens BlossomColorPicker over it. A colour picked there reaches `onInput` as `#` and six
  lower-case digits. Escape, a press outside the picker or a second press on the swatch closes it, and focus goes back
  to the swatch. The picker is drawn fixed to the viewport at the swatch, so a card or a scrolling panel around the
  field does not cut it, and it follows the swatch while the page scrolls; it closes once the swatch is scrolled out
  of sight, since the picker keeps its bloom inside the viewport only when it opens. The picker's script is imported when a
  picker opens, never with the kit; a load that fails, or a picker the script cannot draw, is logged to the console,
  leaves the picker closed and the text input in use, and is tried again on the next open, under an address of its
  own (`?retry=<n>`), since a browser does not fetch a failed module again.
- Escape on the swatch closes its open picker and goes no further; disabling the input closes its open picker.
- `ColourInput` takes `fieldName`: the swatch is then named after the field (the kit's new phrase
  `kit.colour.pickFor`, "Pick a colour for %1"), so several colour inputs are told apart.
- The kit's adapter of the picker, built on its own for a page without the import map:
  `js/admin-ui/colour-picker-adapter.js` (`IslandPageInterface::COLOUR_PICKER_ADAPTER`), an ES module that imports
  nothing and exports `createColourPicker(load, report)`. The build takes outputs marked `standalone`, which leave
  nothing to the import map and may carry their own copy of a module another output bundles.
- `ColourInput` takes `optional`: an empty value is valid (no `aria-invalid`, no message), and a value can be cleared
  with a link button named by the kit's new phrase `kit.colour.clear` ("Clear colour"). A value that is neither empty nor a
  colour is still invalid.
- `ColourInput` takes `emptyLabel`, the input's placeholder while it is empty.
- The vendored picker: `@dayflow/blossom-color-picker` 2.5.1 (MIT License), built into
  `js/admin-ui/vendor/blossom-color-picker.js` with its licence beside it, and its stylesheet copied as is into
  `css/vendor/blossom-color-picker.css`. Every island page's import map names it as `@dayflow/blossom-color-picker`
  (`IslandPageInterface::KIT_IMPORTS`, with the new `COLOUR_PICKER_SPECIFIER`), and the island handle
  `hryvinskyi_admin_ui_island` links its stylesheet after the kit's.
- The kit's build copies files listed in `entries.mjs` (`copies`) beside what it builds, into the script directory or
  the stylesheet directory (`--css-out`); a file to copy that is missing fails the build. `verify-build` compares the
  stylesheet directory too.
- `kit.colour.pick`, `kit.colour.pickFor` and `kit.colour.clear` in `en_US` and the 25 other locales.

### Changed
- The colour input's swatch is a `<button>`, with its ring drawn as a border; a disabled input disables it and the
  clear button.
- Every island page's import map holds five entries before the island's own. A test that compares the printed map
  byte for byte gains the picker's entry.

## [1.3.0] - 2026-11-22

### Added
- A store-view bar: `StoreViewPicker` in the browser kit and `hui-storebar` (`__label`, `__line`) in the stylesheet. A
  labelled select of every store view together (unless the page leaves it out) and each view it is given, and a line
  the page words for the choice; the line goes under the select at 900 px.
- A code editor: `CodeEditor` in the browser kit and `hui-code-editor` in the stylesheet. A text area over a
  highlight layer built from elements and text nodes, a gutter of line numbers, a marked line, a status bar with a
  message and a hint, a pluggable tokenizer and completer, Tab and Shift+Tab indenting, and a read-only mode.
- The pure functions behind them: `storeViewOptions`, `storeViewOption`, `storeViewFromOption`, `storeViewOf`,
  `codeLines`, `sameSegments`, `visibleRows`, `indentSelection`, `outdentSelection`, `replaceRange`, `lineAt`,
  `usableCompletion` and `itemAfterKey`.
- `Badge` takes the `warn` variant (the stylesheet's `hui-badge--warn`), with a dot, or the given glyph in its place.
- `Button` takes the `control` variant (`hui-button--secondary hui-button--control`).
- A row menu: `MenuButton` in the browser kit and `hui-menu` (`__button`, `__list`, `__item`, `data-tone="danger"`) in
  the stylesheet. A glyph button that opens a named menu of actions under it; the page holds whether it is open, the
  arrow keys, Home and End move between the actions, Escape, Tab, a press outside and choosing an action close it.
- `Switch` takes `words`, the page's own words beside the track (On / Off) in place of the kit's yes and no.
- `MessageStrip` takes `onDismiss`: the strip ends in a close button (`hui-strip__dismiss`) named by the kit's new
  phrase `kit.strip.dismiss` ("Dismiss").
- `MessageStrip` takes `link` (`MessageLink`, a label and an address): a real link at the strip's end to the screen
  where the person goes on, drawn as a tertiary button with an arrow.
- `LinkButton` takes the `tertiary` variant, for a link inside a message or a card.
- `ModuleIsland` takes `styles`, the view files of stylesheets the page links beside the module's own (a widget's
  stylesheet another module ships), in the order given.
- `CardFrame` takes `aside`: content at the right end of the card's head (`hui-card__aside`), such as a search field.
- `JsonRequestOptions` takes `answered`: statuses outside the successes whose JSON body is the request's answer, such
  as a 409 that carries the version someone else saved first; other requests still report such a status as `server`.
- The module page: a module's admin pages share one header, one row of tabs, the store views, the screens they link
  to and the admin's permissions, built on the server into each page's island document and read and drawn by the
  browser kit.
  - Server: `Model\Page\ModuleIsland` (an `IslandInterface` a module configures by virtual types), and the ports it
    is built from, each with a default implementation a module configures in its `di.xml`:
    `Api\Page\KeyedAdminUrlInterface` (an admin address that always carries its secret key),
    `Api\Page\AdminRoutesInterface` (the screens the pages link to and the resource that opens each),
    `Api\Page\ModuleNavigationInterface` (the tabs), `Api\Page\PagePermissionsInterface` (named permissions and
    their resources) and `Api\Page\StoreViewListInterface` (the store views with their home pages); the page's own
    part is `Api\Page\PagePhrasesInterface` and `Api\Page\PageContentInterface`. The module now declares
    `Magento_Store`.
  - Browser kit: `parsePageDocument` with `ModuleShell`, `ModuleTab`, `PageStoreView`, `PageDocument` and
    `PageDocumentSpec`; links to other screens (`ScreenLink`, `linkTo`, `withParam`, `addressOf`, `resolveLink`, the
    `screenLink` reader); `createLatestRequest` and `settle`; `createPageClient` and `READ_DEADLINE_MS`;
    `createPageTranslator`; `PageProvider`, `usePage`, `MissingPageError`, `worded`, `phrase` and `Phrase`;
    `failureText` and `canRetry`; the components `PageShell`, `PageMain`, `CardFrame` and `LinkButton`.
  - Stylesheet: the frame `hui-page` (`__header`, `__brand`, `__tile`, `__heading`, `__module`, `__title`,
    `__actions`, `__main`), a size container named `hui-page` that is narrow at 900 px of its own width; and
    `hui-card--flush`, a card whose rows run edge to edge under its head.
  - The readers `wholeNumber`, `nullable` and `oneOf`.
  - `types/pure.d.ts`: the declarations of the kit's pure part, for an island's domain project to type-check against
    without the DOM.
  - The kit's phrases `kit.failure.expired` and `kit.failure.forbidden`, in all 26 locales.
- `StatePill` takes `filled`: an `ok` pill in the positive tint and a `muted` one in grey, with the filled variant of
  the glyph (`hui-pill--filled` in the stylesheet).
- A count on a module tab: a tab of `ModuleNavigation` takes `count`, an `Api\Page\ModuleTabCountInterface` whose
  number of things waiting on the tab's page each tab of the page document carries (`count`, 0 for none);
  `ModuleTab` reads it (left out when 0, and when an older document lacks it) and `PageShell` draws it beside the
  label. A counter that fails is logged and its tab counted as 0. `ModuleNavigation` now takes a logger.
- `SegmentedControl` options take `icon`: a kit glyph drawn before the label. `hui-segmented__option` lays a glyph
  and its label out in a row.
- `isAnsweredRefusal`: whether a request failed because the server refused it on purpose (`rejected`, `forbidden`).
- Count texts in every plural form of the admin's language: `Api\Page\PluralPhrasesInterface` (`forms()` for an
  island's document, `sentence()` for a sentence the server builds) and `Api\Page\PluralCategoriesInterface`, with
  `Model\Page\PluralPhrases` and `Model\Page\IcuPluralCategories` (CLDR rules from PHP's intl extension). A further
  category (`zero`, `two`, `few`, `many`) is the dictionary row keyed by the `other` text and ` [plural:<category>]`.
  The module now requires `ext-intl`.
- Glyphs: `add`, `apartment`, `article`, `assignment_return`, `category`, `code`, `code_blocks`, `code_off`,
  `content_copy`, `dashboard_customize`, `data_object`, `database`, `delete`, `download`, `draft`, `filter_alt_off`,
  `flag`, `format_list_numbered`, `format_quote`, `home`, `hourglass_top`, `inventory`, `inventory_2`, `lightbulb`,
  `local_shipping`, `location_on`, `more_vert`, `near_me`, `play_arrow`, `quiz`, `remove`, `remove_circle` (with its
  filled variant), `repeat`, `rule`, `search_off`, `style`, `swap_horiz`, `text_fields`, `travel_explore`, `upload`,
  `web` and `widgets`.
- An action of `Notice`, `MessageStrip` and `CardState` may be a real link to another screen (`href`) as well as a
  button on this screen (`onClick`), drawn as `LinkButton`'s tertiary look with an arrow after its words; a card
  state's link takes the kit's word for its kind as a button does. `MessageAction` is `MessageButtonAction` or
  `MessageLinkAction`, and `CardStateAction` is `CardStateButtonAction` or `CardStateLinkAction`; an action is one or
  the other, never both.
- `localeTag`: the admin's locale code as the BCP 47 tag an `Intl` formatter takes (`de_CH` → `de-CH`).
- The module declares `psr/log` (`^2 || ^3`, as the framework does), which `ModuleNavigation`'s logger comes from.
- Tokens: the code editor's colours (`--hui-code-key`, `--hui-code-string`, `--hui-code-field`,
  `--hui-code-directive`, `--hui-code-number`, `--hui-code-punctuation`, each at least 7:1 on `--hui-code-bg`), its
  line numbers, marked line, caret and selection (`--hui-code-gutter`, `--hui-code-mark`, `--hui-code-mark-ink`,
  `--hui-code-caret`, `--hui-code-selection`), and the shadow of its list (`--hui-shadow-popover`).
- `hui-icon--spin` in the stylesheet: the glyph turns once a second (`@keyframes hui-icon-spin`) and stands still
  for a person who asks for reduced motion (`prefers-reduced-motion: reduce`).

### Changed
- The progress glyph turns wherever it is drawn. `Icon` draws `progress_activity` with `hui-icon--spin`, so the
  glyph in a status tile, a busy button, a card state or a row turns without the caller asking; no other glyph
  carries the class.
- On a kit page that removes the platform's page title (an island that draws its own heading), the admin header's
  search, notifications and user menu stay at the right edge, where they sit beside a title; they no longer slide to
  the left. The header keeps the admin's own padding and height. Pages that print the title are unchanged.
- One shape for every button. `hui-button` has a 1px transparent border, the box radius (`--hui-radius-box`, 6px)
  in place of the pill radius, and a `8px 14px` padding; a variant sets only the colour of the border, the
  background and the text, never the border width or the radius.
  - `hui-button--primary`: `8px 14px 8px 20px` padding (was 9px top and bottom) and a 1px border (was 2px).
  - `hui-button--secondary`: the base padding and a 1px border (was 2px).
  - `hui-button--tertiary`: `7px 14px` padding (was `6px 14px`) and a 1px border (was 2px); it stays the compact
    size at 13px.
  - `hui-button--quiet`: unchanged in size; it takes the radius from the base.
  - `hui-button--control` keeps the fields' height and the control radius; the base already gives it the 1px border.
  - `hui-button--link` still has no border, no radius and no padding.

  Primary, secondary and quiet are now one height, so buttons of different weight line up in one row. The class
  names, the hover and colour rules, and the script's `Button` are unchanged.
- A notice's glyph sits on the first line of its text: a notice whose text wraps no longer centres the glyph beside
  the middle of the paragraph. Its text and its action share a baseline, and beside a tertiary action the first line
  and the glyph sit on the button's centre line, so a one-line notice keeps its height and its centred look. The
  notice's line height is `--hui-notice-leading` (1.5), which places the glyph. A browser without `:has()` keeps the
  earlier centred layout.
- `MessageAction` is now a union of a button and a link: code that only builds one is unchanged, code that reads
  `onClick` from one narrows it first (`action.href === undefined`). `Drawer`'s destructive action is a
  `MessageButtonAction`, the shape it always had.
- `createLatestRequest` no longer reports an answered refusal (`rejected`, `forbidden`) to its reporter: the page
  words it, and it is no fault. Network failures, timeouts, server failures, an ended session and anything else
  thrown are still reported.

Every export, selector and token of 1.2 is unchanged; apart from the button shape, the notice's glyph, the refusals
no longer reported and `MessageAction` becoming a union above, the kit and the stylesheet only grow.

## [1.2.0] - 2026-11-22 (never tagged on its own; released as part of 1.3.0)

### Added
- The kit's phrases in 25 more locales besides `en_US`, machine-translated.
- The browser kit: the kit's parts as Preact components, the kit's own wording (`kit.*` phrases translated by the
  server), a JSON client with the admin's request rules, the readers every parser of the server's answers is built
  from, and the island start (`startIsland`), built from `frontend/admin-ui/` into one ES module published to the page
  as `@hryvinskyi/admin-ui`, beside one copy of Preact. Its type declarations are published in
  `frontend/admin-ui/types/` for islands of other packages to type-check against.
- The island page host: the layout handle `hryvinskyi_admin_ui_island`, `Api\Page\IslandInterface` (what a page's
  island is), `Api\Page\IslandPageInterface` (the page a controller opens with its island), the import map and module
  script renderer, and the kit's phrases (`Api\Page\KitPhrasesInterface`). The page prints the island's root, its
  document and its scripts through the platform's secure renderer.
- The parts of list and report pages, each as a component of the browser kit and as plain `hui-*` classes for
  server-rendered markup: text area with a character count (`hui-input--area`, `hui-area`), segmented control
  (`hui-segmented`), filter chips (`hui-chips`, `hui-chip`), tabs with counts (`hui-tabs`, `hui-tabpanel`), module
  navigation (`hui-modnav`), data table with open, flagged, ticked, group and placeholder rows (`hui-table`), pager
  (`hui-pager`), drawer (`hui-drawer`), card states for nothing yet, could not load and nothing matches
  (`hui-cardstate`), state pill (`hui-pill`), progress bar (`hui-progress`), colour input (`hui-colour`), and a stacked
  bar and per-day bars with a table for screen readers (`hui-chart`, `hui-stackbar`, `hui-daybars`).
- The pure functions behind them, exported by the kit: `pageRange`, `parseHexColour`, `selectionState`,
  `afterSelectAll`, `afterToggle`, `sharesOf`, `heightsOf`, `fractionOf`, `characterCount`, `lengthState` and
  `tabAfterKey`.
- Tokens: the chart series (`--hui-series-1` … `--hui-series-4`), the drawer (`--hui-drawer-width`,
  `--hui-drawer-width-narrow`, `--hui-drawer-layer`, `--hui-scrim`, `--hui-shadow-drawer`, `--hui-shadow-foot`), the
  raised segment (`--hui-shadow-segment`) and the colour swatch's ring (`--hui-swatch-ring`).
- Glyphs `chevron_left` and `chevron_right`.

Every selector, token and value of 1.1 is unchanged; the stylesheet only grows.

## [1.1.0] - 2026-11-07

### Changed
- A brighter blue palette: the accent is `#3b63fb` (with its hover, ink, background and tile, the
  "own" row tokens, the switch's on track, the focus ring and links), and the positive colour is `#008f5d` with
  `#007a4d` for text.
- A notice (`hui-notice`) centres its icon, text and action on one line, so a one-line notice reads level with its
  button.

## [1.0.0] - 2026-11-06

### Added
- The admin UI kit: one stylesheet, `Hryvinskyi_AdminUi::css/admin-ui.css`, linked by the layout handle
  `hryvinskyi_admin_ui` on the pages that ask for it.
- Two roots: `hui` (tokens and base rules: typeface, `box-sizing`, the admin-theme button resets, the focus ring,
  headings, `[hidden]`) and `hui-tokens` (tokens only, for markup the module does not own).
- Components; a base component class is a single `hui-` class, while tones and states can weigh more, up to four
  (a consumer restyles a tone or a state through its tokens): buttons and links (primary, secondary, tertiary, quiet, link,
  anchor, and `control` for a button in a row of fields), card and panel, columns, stack and grid, notice and strip, field and origin, input, select, switch, radios
  and radio cards, badges (a state as a dot and a word: on, off and warn), status panel, code block with an actions
  slot, list of rows, disclosure (a native `<details>` or a link button), icon sizes and `hui-sr-only`.
- A card head's title with a muted line under it (`hui-card__heading`, `hui-card__subtitle`), a wrapping row of
  actions (`hui-actions`) and a grid of label and value pairs (`hui-facts`: `__item`, `__label`, `__value`).
- Every colour, radius, shadow and font stack as a `--hui-*` custom property on the outermost kit root, at no weight
  of its own, so a module restyles the kit by overriding properties.
- Source Sans 3 (latin subset, weights 400, 600 and 700, from `@fontsource/source-sans-3` 5.3.0, SIL Open Font
  License 1.1), served from the module's own static files.
