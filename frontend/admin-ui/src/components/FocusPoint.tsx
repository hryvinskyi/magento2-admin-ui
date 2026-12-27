/**
 * Copyright (c) 2026. Volodymyr Hryvinskyi. All rights reserved.
 * Author: Volodymyr Hryvinskyi <volodymyr@hryvinskyi.com>
 * GitHub: https://github.com/hryvinskyi
 */

/**
 * The point of a picture that stays in view when the picture is cut to another shape: the whole picture in its own
 * shape, with a ring around the point. Pressing a spot moves the point there; the arrow keys move it one percent.
 *
 * The picture is one stop of the Tab key, named by where the point is, and a move is announced in the same words.
 * Nothing is announced before the first move, and nothing is said to the caller when the point stays where it is.
 */
import type { JSX } from 'preact';
import { useState } from 'preact/hooks';
import { pointAfterKey, pointAt, type PicturePoint } from '../domain/focus-point.ts';

export interface FocusPointProps {
    /** The address of the picture. */
    readonly src: string;
    /** The picture's own width and height in pixels, which keep its place on the page while it loads. */
    readonly width?: number | undefined;
    readonly height?: number | undefined;
    readonly value: PicturePoint;
    /** Where a point is, in words ("Focus point, 40% from the left, 60% from the top"); translated. */
    readonly describe: (point: PicturePoint) => string;
    readonly onChange: (point: PicturePoint) => void;
    /** Locked: dimmed, and the point cannot be moved. */
    readonly disabled?: boolean | undefined;
    readonly describedBy?: string | undefined;
}

export function FocusPoint({
    src,
    width,
    height,
    value,
    describe,
    onChange,
    disabled = false,
    describedBy,
}: FocusPointProps): JSX.Element {
    const [moved, setMoved] = useState(false);
    const words = describe(value);
    const moveTo = (point: PicturePoint | null): void => {
        if (disabled || point === null || (point.x === value.x && point.y === value.y)) {
            return;
        }
        setMoved(true);
        onChange(point);
    };
    return (
        <div class="hui-focus-point">
            <div
                role="button"
                class="hui-focus-point__picture"
                tabIndex={disabled ? -1 : 0}
                aria-label={words}
                aria-describedby={describedBy}
                aria-disabled={disabled ? true : undefined}
                onClick={(event) =>
                    moveTo(pointAt(event.currentTarget.getBoundingClientRect(), event.clientX, event.clientY))}
                onKeyDown={(event) => {
                    const point = pointAfterKey(value, event.key);
                    if (point !== null) {
                        event.preventDefault();
                        moveTo(point);
                    }
                }}
            >
                <img
                    class="hui-focus-point__image"
                    src={src}
                    width={width}
                    height={height}
                    alt=""
                    draggable={false}
                />
                <span class="hui-focus-point__ring" style={{ left: `${value.x}%`, top: `${value.y}%` }} />
            </div>
            <span role="status" class="hui-sr-only">{moved ? words : ''}</span>
        </div>
    );
}
