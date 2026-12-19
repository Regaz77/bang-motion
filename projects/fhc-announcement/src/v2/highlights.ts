// Where the gold ellipse lands on each flyer: box = [x0, y0, x1, y1] as fractions
// of the flyer image, at/to in SOURCE seconds (on the spoken word).
// Key: flyer src, or `src#index` (index into FLYERS) when a flyer appears twice.
export type Highlight = {box: [number, number, number, number]; at: number; to: number; color?: string};

export const HIGHLIGHTS: Record<string, Highlight[]> = {
  // first Family Night moment: date, then the title on "family night"
  'flyers/family-night.jpg#0': [
    {box: [0.19, 0.6, 0.79, 0.735], at: 12.0, to: 15.2},
    {box: [0.12, 0.27, 0.86, 0.41], at: 15.4, to: 19.3},
  ],
  // recap: "22nd of December at 4 p.m."
  'flyers/family-night.jpg#1': [{box: [0.19, 0.6, 0.62, 0.735], at: 47.8, to: 54.1}],
  // "The Great Hope" theme
  'flyers/december-schedule.jpg': [{box: [0.1, 0.12, 0.8, 0.3], at: 62.7, to: 67.9}],
  // "celebrating this Christmas with our Nagamese congregation ... mark your calendars"
  'flyers/christmas-day.jpg': [
    {box: [0.14, 0.4, 0.86, 0.51], at: 70.7, to: 71.95},
    {box: [0.27, 0.592, 0.74, 0.628], at: 72.0, to: 73.6},
    {box: [0.2, 0.555, 0.8, 0.66], at: 73.7, to: 75.85},
  ],
  // "United Campus and Dimapur ... JP Park and Banquets"
  'flyers/dimapur-christmas.jpg': [
    {box: [0.35, 0.84, 0.64, 0.905], at: 81.1, to: 86.2},
    {box: [0.24, 0.932, 0.77, 0.968], at: 86.4, to: 90.85},
  ],
  // "31st of December from 5 p.m. to 7 p.m."
  'flyers/prophetic-prayer-night.jpg': [
    {box: [0.37, 0.5, 0.64, 0.71], at: 101.2, to: 103.0},
    {box: [0.33, 0.722, 0.67, 0.758], at: 103.1, to: 109.2},
  ],
  // 20 Dec edit: refreshed flyer, new layout (date block top right)
  'flyers/prophetic-prayer-night-v2.jpg': [
    {box: [0.68, 0.17, 0.92, 0.345], at: 101.2, to: 103.0},
    {box: [0.655, 0.345, 0.935, 0.385], at: 103.1, to: 109.2},
  ],
  // 20 Dec edit, CLIP seconds (Dec20.tsx): "Harvest Prayer and Healing Home"
  'flyers/harvest-home.jpg': [{box: [0.18, 0.25, 0.82, 0.46], at: 8.8, to: 11.3}],
  // "as we step into 2027 ... prayer and fasting from 10 a.m. to 1 p.m."
  'flyers/prayer-fasting.jpg': [
    // light flyer: the logo's orange reads where gold would vanish
    {box: [0.19, 0.73, 0.81, 0.83], at: 114.9, to: 118.1, color: '#F2832B'},
    {box: [0.14, 0.17, 0.86, 0.5], at: 118.3, to: 119.8, color: '#F2832B'},
    {box: [0.25, 0.785, 0.76, 0.825], at: 119.9, to: 124.1, color: '#F2832B'},
  ],
};
