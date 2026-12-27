/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */
/**
 * What every page of a module draws around its content (`hui-page`): the header — the module's glyph tile, its name
 * above the page's name, and the page's own actions at the right — then the module navigation with the current page
 * marked and each tab's count of things waiting beside its label, then whatever the page puts under it (a bar, its
 * main column, `PageMain`). Every word comes from the page's document, except what the page words itself: a title
 * that replaces the document's page name (the name of the thing being edited), what a press of that title does, a link one step up after the module's
 * name, and the bar's content.
 *
 * The frame is a size container named `hui-page`: it is narrow when its own box is 900 px wide or less, whatever the
 * window, so the admin's side menu does not decide the layout. A page's stylesheet asks
 * `@container hui-page (max-width: 900px)` for its own narrow rules.
 */
import type { ComponentChildren, JSX } from 'preact';
import type { ModuleShell } from '../domain/page-document.ts';
/** A link one step up from the page, drawn after the module's name: "Module › Label". */
export interface PageTrail {
    /** Translated. */
    readonly label: string;
    readonly href: string;
}
/** What a press of the page's title does, such as renaming the thing the page edits. */
export interface PageTitleAction {
    /** Says what the press does; translated. It describes the button, whose name stays the title. */
    readonly label: string;
    /** The glyph after the title. */
    readonly icon: string;
    readonly onClick: () => void;
    readonly id?: string | undefined;
}
export interface PageShellProps {
    readonly shell: ModuleShell;
    /** The heading in place of the document's page name; translated. */
    readonly title?: string | undefined;
    /** Makes the title a button. */
    readonly titleAction?: PageTitleAction | undefined;
    /** Follows the module's name above the heading with a separator and a link. */
    readonly trail?: PageTrail | undefined;
    /** A row under the navigation, as wide as the page (a version and store-view bar); the page fills it. */
    readonly bar?: ComponentChildren | undefined;
    /** The module's glyph, in the header's tile. */
    readonly icon: string;
    /** The page's actions in the header. */
    readonly actions?: ComponentChildren | undefined;
    readonly children: ComponentChildren;
}
export declare function PageShell({ shell, icon, title, titleAction, trail, bar, actions, children }: PageShellProps): JSX.Element;
/** The page's main column, under the navigation and any bar. */
export declare function PageMain({ children }: {
    readonly children: ComponentChildren;
}): JSX.Element;
