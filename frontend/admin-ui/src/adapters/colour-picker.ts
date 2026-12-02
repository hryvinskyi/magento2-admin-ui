/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

/**
 * The colour picker a colour field opens: the one place that knows the picker library's API. The kit's colour input
 * opens it over the library the page's import map names; the build also publishes this module on its own, importing
 * nothing, for a page that has no import map and hands it a loader of its own.
 *
 * The library is loaded on an open, never before: a page whose colour fields stay closed never fetches it. A load
 * that fails, and a library that cannot draw the picker, are reported and draw nothing, so the field's text input stays
 * the way to enter a colour; the next open loads again. The loader is told how many loads failed before it, so it can
 * ask for the library under an address of its own each time: a browser answers a second import of an address that
 * failed with the same failure, without fetching it again. The field ends a picker through the signal it opened it
 * with — on close, and when the field goes away. An open whose signal was aborted before the library arrived draws
 * nothing, so a late load never puts a picker on a closed field, and a picker the field closed hands on nothing more.
 *
 * The picker hands on every colour it shows as picked, in lower case. It opens on the field's colour when the field
 * holds one, and on the library's own start otherwise.
 *
 * The library's own types stay out of this file: the kit's published declarations describe the part of it the kit
 * uses in the kit's own terms, so an island type-checks against them without the library installed.
 */
import { parseHexColour, type HexColour } from '../domain/hex-colour.ts';

/** A colour the library reports. */
export interface PickerColour {
    readonly hex: string;
}

/** Where the library's picker starts: a hue, a shade on its slider, and the colour's lightness and saturation. */
export interface PickerStart {
    readonly hue: number;
    readonly saturation: number;
    readonly lightness: number;
    readonly originalSaturation: number;
    readonly alpha: number;
    readonly layer: 'outer';
}

/** What the kit hands the library's picker. */
export interface PickerOptions {
    readonly defaultValue?: PickerStart;
    readonly onChange: (colour: PickerColour) => void;
    readonly onCollapse: () => void;
}

/** A picker the library drew. */
export interface PickerWidget {
    /** Opens the bloom, placing it inside the viewport. */
    expand(): void;
    destroy(): void;
}

/** The part of the library's module the kit uses. */
export interface PickerLibrary {
    readonly BlossomColorPicker: new (container: HTMLElement, options: PickerOptions) => PickerWidget;
    readonly hexToHsl: (hex: string) => { readonly h: number; readonly s: number; readonly l: number };
    readonly lightnessToSliderValue: (lightness: number) => number;
}

/** One open of a picker. */
export interface ColourPickerRequest {
    /** The element the picker is drawn into. */
    readonly host: HTMLElement;
    /** The field's colour, or null when it holds none. */
    readonly colour: HexColour | null;
    readonly onPick: (colour: HexColour) => void;
    /** The person closed the picker (Escape, a press outside it). */
    readonly onClose: () => void;
    /** Aborted when the field closes the picker or goes away. */
    readonly signal: AbortSignal;
}

export interface ColourPicker {
    /**
     * Draws the picker; true once it is drawn, false when the library could not be loaded or could not draw, or the
     * field closed it first. Never rejects.
     */
    open(request: ColourPickerRequest): Promise<boolean>;
}

/** The picker's start from the field's colour. */
function startOf(library: PickerLibrary, colour: HexColour): PickerStart {
    const { h, s, l } = library.hexToHsl(colour);
    return {
        hue: h,
        saturation: library.lightnessToSliderValue(l),
        lightness: l,
        originalSaturation: s,
        alpha: 100,
        layer: 'outer',
    };
}

/**
 * Draws the picker for one open.
 *
 * @throws {unknown} Whatever the library throws while it draws.
 */
function draw(library: PickerLibrary, request: ColourPickerRequest): void {
    const onChange = (picked: PickerColour): void => {
        const colour = parseHexColour(picked.hex);
        if (colour !== null && !request.signal.aborted) {
            request.onPick(colour);
        }
    };
    const common = { onChange, onCollapse: request.onClose };
    const options: PickerOptions = request.colour === null
        ? common
        : { ...common, defaultValue: startOf(library, request.colour) };
    const widget = new library.BlossomColorPicker(request.host, options);
    request.signal.addEventListener('abort', () => widget.destroy(), { once: true });
    // Drawn closed, then opened: the library keeps an open bloom inside the viewport only when it opens one, not
    // when it draws one already open.
    widget.expand();
}

/**
 * @param load Imports the library; called on every open with the number of loads that failed before it, so a load
 *     that failed is tried again under an address of its own.
 * @param report Told why the library could not be loaded or could not draw the picker.
 */
export function createColourPicker(
    load: (attempt: number) => Promise<PickerLibrary>,
    report: (error: unknown) => void,
): ColourPicker {
    let failures = 0;
    return Object.freeze({
        async open(request: ColourPickerRequest): Promise<boolean> {
            let library: PickerLibrary;
            try {
                library = await load(failures);
            } catch (error) {
                failures += 1;
                report(error);
                return false;
            }
            if (request.signal.aborted) {
                return false;
            }
            try {
                draw(library, request);
            } catch (error) {
                report(error);
                return false;
            }
            return true;
        },
    });
}
