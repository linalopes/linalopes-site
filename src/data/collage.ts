/** Replace any `src` with an https photograph later. These files are graphic placeholders. */
export type CollagePiece = {
  id: string;
  src: string;
  alt: string;
  className: string;
};

const alt = 'Placeholder collage fragment. Not a photograph of Lina.';

export const collagePieces: CollagePiece[] = [
  { id: 'fragment-a', src: 'collage/fragment-a.svg', alt, className: 'piece piece--a' },
  { id: 'fragment-b', src: 'collage/fragment-b.svg', alt, className: 'piece piece--b' },
  { id: 'fragment-c', src: 'collage/fragment-c.svg', alt, className: 'piece piece--c' },
  { id: 'fragment-d', src: 'collage/fragment-d.svg', alt, className: 'piece piece--d' },
];
