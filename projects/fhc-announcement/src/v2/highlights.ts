// Where the gold ellipse lands on each flyer: box = [x0, y0, x1, y1] as fractions
// of the flyer image, at/to in SOURCE seconds (on the spoken word).
// Key: flyer src, or `src#index` (index into FLYERS) when a flyer appears twice.
export type Highlight = {box: [number, number, number, number]; at: number; to: number};

export const HIGHLIGHTS: Record<string, Highlight[]> = {
  // first Family Night moment: date, then the title on "family night"
  'flyers/family-night.jpg#0': [
    {box: [0.19, 0.6, 0.79, 0.735], at: 12.0, to: 15.2},
    {box: [0.12, 0.27, 0.86, 0.41], at: 15.4, to: 19.3},
  ],
  // recap: "22nd of December at 4 p.m."
  'flyers/family-night.jpg#1': [{box: [0.19, 0.6, 0.62, 0.735], at: 47.8, to: 54.1}],
};
