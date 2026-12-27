/**
 * How the pictures of a highlight are shown:
 * - split:   half and half, the side you point at stretches
 * - pulse:   the table demo, played by a moving cursor
 * - stock:   the inventory demo, played by a moving cursor
 * - curtain: the next picture wipes across
 * - read:    changes in the reading direction, and can be dragged sideways
 * - grow:    one picture that draws itself from the top, once
 * - up:      slides up, and can be dragged up or down
 * - dive:    zooms from the first picture into the second, then on click
 * - group:   a row of pictures that work as buttons, each with its own text
 * - still:   one picture that doesn't move
 */
export type Motion = "split" | "pulse" | "stock" | "curtain" | "read" | "grow" | "up" | "dive" | "group" | "still";

export interface Picture {
  src: string;
  /** Width divided by height */
  ratio: number;
  caption: string;
  /** Only for "group": the text shown when this picture is chosen */
  text?: string;
}

/** Texts may use <b> for bold. */
export interface Highlight {
  title: string;
  summary: string;
  text: string[];
  motion: Motion;
  pictures: Picture[];
  /** What screen readers hear when the picture itself can be operated */
  hint?: string;
}

export interface Project {
  name: string;
  color: string;
  /** White text instead of navy */
  dark?: boolean;
  graduation?: boolean;
  video?: string;
  overview: string[];
  highlights: Highlight[];
}
