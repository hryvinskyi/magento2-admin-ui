/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

/**
 * A panel in the middle of the page, over a scrim: a modal dialog named by its title. It behaves like the drawer does:
 * Escape, a click on the scrim and Close leave without saving, focus stays inside while it is open and goes back on
 * closing.
 *
 * `alert` asks before something that cannot be taken back: 480 px wide, announced as an alert, without a head line,
 * its actions at the right end and no Close of its own, so one of the actions has to leave. Any other dialog shows
 * something of a size a drawer cannot hold: its head (a glyph's tile, the title, a line under it, Close), its bar and
 * its footer stay in place while the body scrolls. A page sets its width through `--hui-dialog-width`.
 */
import type { ComponentChildren, JSX } from 'preact';
import { useId } from 'preact/hooks';
import { Icon } from './icons.tsx';
import { useKit } from './kit-context.tsx';
import { useModal } from './use-modal.ts';

export interface DialogProps {
    /** Names the dialog; translated. */
    readonly title: string;
    /** `code` sets the title in monospace, for a file name or an identifier. */
    readonly titleStyle?: 'text' | 'code' | undefined;
    /** Asks before something that cannot be taken back. */
    readonly alert?: boolean | undefined;
    /** The glyph in the head's tile; not drawn in an alert. */
    readonly icon?: string | undefined;
    /** A line under the title; translated. Not drawn in an alert. */
    readonly subtitle?: ComponentChildren | undefined;
    /** A row between the head and the body that stays in place: a choice of views, a note. */
    readonly bar?: ComponentChildren | undefined;
    /** Escape, the scrim and Close: leave without doing anything. */
    readonly onClose: () => void;
    /** The footer. In an alert the actions run from the gentlest to the one that cannot be taken back. */
    readonly actions: ComponentChildren;
    /** The id of the element focus returns to on closing. */
    readonly returnFocusId?: string | undefined;
    readonly children: ComponentChildren;
}

export function Dialog({
    title,
    titleStyle = 'text',
    alert = false,
    icon,
    subtitle,
    bar,
    onClose,
    actions,
    returnFocusId,
    children,
}: DialogProps): JSX.Element {
    const { t } = useKit().translator;
    const titleId = useId();
    const bodyId = useId();
    const { panel, onKeyDown, close } = useModal({ onClose, returnFocusId });
    const heading = <h2 id={titleId} class={`hui-dialog__title hui-dialog__title--${titleStyle}`}>{title}</h2>;

    return (
        <div class={`hui-dialog${alert ? ' hui-dialog--alert' : ''}`}>
            <div class="hui-dialog__scrim" aria-hidden="true" onClick={close} />
            <div
                ref={panel}
                role={alert ? 'alertdialog' : 'dialog'}
                aria-modal="true"
                aria-labelledby={titleId}
                aria-describedby={alert ? bodyId : undefined}
                class="hui-dialog__panel"
                tabIndex={-1}
                onKeyDown={onKeyDown}
            >
                {alert ? null : (
                    <div class="hui-dialog__head">
                        {icon === undefined ? null : (
                            <span class="hui-dialog__tile" aria-hidden="true"><Icon name={icon} size={20} /></span>
                        )}
                        <div class="hui-dialog__heading">
                            {heading}
                            {subtitle === undefined ? null : <span class="hui-dialog__subtitle">{subtitle}</span>}
                        </div>
                        <button
                            type="button"
                            class="hui-dialog__close"
                            aria-label={t('kit.drawer.close')}
                            onClick={close}
                        >
                            <Icon name="close" size={22} />
                        </button>
                    </div>
                )}
                {bar === undefined ? null : <div class="hui-dialog__bar">{bar}</div>}
                <div id={bodyId} class="hui-dialog__body">
                    {alert ? heading : null}
                    {children}
                </div>
                <div class="hui-dialog__foot">{actions}</div>
            </div>
        </div>
    );
}
