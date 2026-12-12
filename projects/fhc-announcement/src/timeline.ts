// Every time below is in SECONDS of the source video (ANNVID.mp4) and was taken
// from the word-level transcript, so overlays land on the word being spoken.
// Shot cuts in the source: 6.4, 16.55, 19.75–26.4 (stage b-roll), 30.9, 54.35,
// 56.2, 129.7 (existing "Connect with us" end card — left untouched).

export type Side = 'left' | 'right';

export type Chip = {at: number; text: string; date?: boolean};

export type FlyerMoment = {
  from: number;
  to: number;
  src: string;
  aspect: number; // width / height
  side: Side; // where the flyer sits; the speaker is pushed to the other side
  push: number; // how far (px) the footage slides away from the flyer
  chips: Chip[];
};

export type Word = {at: number; text: string; accent?: boolean};

export type Headline = {from: number; to: number; words: Word[]};

export type SideStatement = {
  from: number;
  to: number;
  side: Side; // side the TEXT sits on
  kicker?: Word[]; // small gold lead-in line
  lines: Word[][];
};

export type BigWord = {from: number; to: number; text: string};

export const FLYERS: FlyerMoment[] = [
  {
    // "families from all our campuses are coming together ... family night"
    from: 11.45,
    to: 19.35,
    src: 'flyers/family-night.jpg',
    aspect: 820 / 1024,
    side: 'left',
    push: 400,
    chips: [
      {at: 12.4, text: 'All campuses together'},
      {at: 15.4, text: 'Family Night'},
    ],
  },
  {
    // "see you on the 22nd of December at 4 p.m. here at Faith Harvest Church"
    from: 46.9,
    to: 54.15,
    src: 'flyers/family-night.jpg',
    aspect: 820 / 1024,
    side: 'right',
    push: 380,
    chips: [
      {at: 47.8, text: '22 Dec', date: true},
      {at: 49.4, text: '4:00 PM', date: true},
      {at: 50.6, text: 'PWD Colony, Kohima'},
    ],
  },
  {
    // "mark your calendars ... all that God has for us in this season"
    from: 62.55,
    to: 67.95,
    src: 'flyers/december-schedule.jpg',
    aspect: 1080 / 1350,
    side: 'left',
    push: 380,
    chips: [{at: 62.8, text: 'Mark your calendars'}],
  },
  {
    // "celebrating this Christmas with our Nagamese congregation"
    from: 68.05,
    to: 75.9,
    src: 'flyers/christmas-day.jpg',
    aspect: 1080 / 1350,
    side: 'right',
    push: 380,
    chips: [
      {at: 70.8, text: '25 Dec · 10:30 AM', date: true},
      {at: 72.0, text: 'English + Nagamese'},
      {at: 74.0, text: 'Feast follows'},
    ],
  },
  {
    // "spending your Christmas this year in Dimapur ... JP Park and Banquets"
    from: 76.3,
    to: 90.9,
    src: 'flyers/dimapur-christmas.jpg',
    aspect: 1080 / 1350,
    side: 'left',
    push: 380,
    chips: [
      {at: 79.1, text: 'Dimapur & United Campus'},
      {at: 86.4, text: 'JP Park & Banquets'},
      {at: 88.5, text: '25 Dec · 10:30 AM', date: true},
    ],
  },
  {
    // "join us on the 31st of December from 5 p.m. to 7 p.m. Save the date"
    from: 95.1,
    to: 109.25,
    src: 'flyers/prophetic-prayer-night.jpg',
    aspect: 1080 / 1350,
    side: 'right',
    push: 380,
    chips: [
      {at: 101.2, text: '31 Dec', date: true},
      {at: 103.1, text: '5 – 7 PM', date: true},
      {at: 105.0, text: 'Save the date'},
    ],
  },
  {
    // "as we step into 2027 ... prayer and fasting from 10 a.m. to 1 p.m."
    from: 113.3,
    to: 124.2,
    src: 'flyers/prayer-fasting.jpg',
    aspect: 1279 / 1600,
    side: 'left',
    push: 380,
    chips: [
      {at: 114.9, text: '1 Jan 2027', date: true},
      {at: 119.9, text: '10 AM – 1 PM', date: true},
    ],
  },
];

export const HEADLINES: Headline[] = [
  {
    from: 0.6,
    to: 6.2,
    words: [
      {at: 0.9, text: 'So'},
      {at: 1.1, text: 'much'},
      {at: 1.5, text: 'happening'},
      {at: 1.9, text: 'this', accent: true},
      {at: 2.2, text: 'season', accent: true},
    ],
  },
  {
    // date callout before the first flyer
    from: 9.0,
    to: 11.3,
    words: [
      {at: 9.2, text: '22', accent: true},
      {at: 9.6, text: 'December', accent: true},
      {at: 10.0, text: '·'},
      {at: 10.0, text: 'Family'},
      {at: 10.1, text: 'Night'},
    ],
  },
  {
    from: 27.2,
    to: 30.7,
    words: [
      {at: 27.5, text: 'Snacks,', accent: true},
      {at: 28.1, text: 'coffee', accent: true},
      {at: 28.3, text: '&'},
      {at: 28.7, text: 'plenty'},
      {at: 29.2, text: 'of'},
      {at: 29.5, text: 'fun'},
    ],
  },
  {
    from: 42.0,
    to: 46.5,
    words: [
      {at: 42.0, text: 'Bring'},
      {at: 42.2, text: 'your'},
      {at: 42.4, text: 'family', accent: true},
      {at: 43.0, text: '·'},
      {at: 43.0, text: 'invite'},
      {at: 43.3, text: 'your'},
      {at: 43.5, text: 'friends', accent: true},
    ],
  },
  {
    from: 57.4,
    to: 60.9,
    words: [
      {at: 57.6, text: 'An'},
      {at: 57.7, text: 'exciting'},
      {at: 58.1, text: 'December', accent: true},
    ],
  },
  {
    from: 61.0,
    to: 62.6,
    words: [
      {at: 61.2, text: 'The', accent: true},
      {at: 61.5, text: 'Great', accent: true},
      {at: 61.7, text: 'Hope', accent: true},
    ],
  },
  {
    from: 91.3,
    to: 95.0,
    words: [
      {at: 91.6, text: 'Step'},
      {at: 92.0, text: 'into'},
      {at: 92.3, text: 'the'},
      {at: 92.3, text: 'New', accent: true},
      {at: 92.6, text: 'Year', accent: true},
      {at: 94.2, text: 'in'},
      {at: 94.5, text: 'prayer'},
    ],
  },
  {
    from: 109.5,
    to: 112.9,
    words: [
      {at: 109.8, text: 'New', accent: true},
      {at: 110.9, text: 'beginnings,', accent: true},
      {at: 111.7, text: 'new'},
      {at: 111.9, text: 'opportunities'},
    ],
  },
];

// Big statement beside the speaker (camera pushes the speaker away from the text).
export const SIDE_STATEMENTS: SideStatement[] = [
  {
    from: 31.0,
    to: 38.7,
    side: 'right',
    kicker: [
      {at: 31.1, text: "Here's"},
      {at: 31.4, text: 'the'},
      {at: 31.5, text: 'best'},
      {at: 31.7, text: 'part'},
    ],
    lines: [
      [
        {at: 33.6, text: 'Come'},
        {at: 33.9, text: 'dressed'},
        {at: 34.2, text: 'as'},
        {at: 34.6, text: 'your'},
      ],
      [
        {at: 34.8, text: 'favourite'},
        {at: 35.1, text: 'Bible', accent: true},
        {at: 35.3, text: 'character', accent: true},
      ],
    ],
  },
  {
    from: 38.85,
    to: 41.85,
    side: 'right',
    lines: [
      [
        {at: 39.5, text: 'A'},
        {at: 39.8, text: 'special'},
        {at: 40.1, text: 'gift', accent: true},
        {at: 40.4, text: 'for'},
        {at: 40.6, text: 'the'},
      ],
      [
        {at: 40.7, text: 'best', accent: true},
        {at: 41.0, text: 'costume', accent: true},
      ],
    ],
  },
  {
    from: 124.3,
    to: 129.45,
    side: 'right',
    lines: [
      [
        {at: 126.2, text: 'Place'},
        {at: 126.8, text: 'everything'},
      ],
      [
        {at: 127.7, text: 'in'},
        {at: 128.0, text: "God's", accent: true},
        {at: 128.4, text: 'mighty', accent: true},
        {at: 128.6, text: 'hands', accent: true},
      ],
    ],
  },
];

// Fast word beats over the stage b-roll (cuts every ~0.67 s).
export const BIG_WORDS: BigWord[] = [
  {from: 19.1, to: 20.5, text: 'Special performances'},
  {from: 20.5, to: 21.45, text: 'Joyful carols'},
  {from: 21.45, to: 22.45, text: 'Testimony'},
  {from: 22.45, to: 23.0, text: 'Fun'},
  {from: 23.0, to: 24.6, text: 'Beautiful moments'},
  {from: 24.6, to: 26.35, text: 'One church family'},
];
