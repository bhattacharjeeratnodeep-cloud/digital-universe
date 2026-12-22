import { assetUrl } from '../utils/assets';

export type TreasureCategory =
  | 'All'
  | 'Appreciation Cards'
  | 'Digital Posters'
  | 'Special Wallpapers'
  | 'Inspirational Messages'
  | 'Friendship Treasures'
  | 'Creative Surprises'
  | 'Mini Puzzles'
  | 'Hidden Treasures';

export const TREASURE_CATEGORIES: readonly TreasureCategory[] = [
  'All',
  'Appreciation Cards',
  'Digital Posters',
  'Special Wallpapers',
  'Inspirational Messages',
  'Friendship Treasures',
  'Creative Surprises',
  'Mini Puzzles',
  'Hidden Treasures',
];

export interface TreasureItem {
  id: string;
  number: number;
  title: string;
  category: Exclude<TreasureCategory, 'All'>;
  subtitle: string;
  message: string;
  accent: string;
  gradient: string;
  downloadUrl?: string;
  downloadFilename?: string;
  puzzle?: {
    question: string;
    options: string[];
    correctIndex: number;
    successText: string;
  };
  isHidden?: boolean;
  secretClue?: string;
}

export const DIGITAL_TREASURES: readonly TreasureItem[] = [
  // 1. Appreciation Cards (3)
  {
    id: 'app-1',
    number: 1,
    title: 'Golden Hour Gratitude',
    category: 'Appreciation Cards',
    subtitle: 'A quiet note of thanks',
    message:
      'Thank you for remembering my special day. A thoughtful wish can turn an ordinary moment into a memory that lingers like warm evening light.',
    accent: '#f5d694',
    gradient: 'linear-gradient(135deg, #2d2212 0%, #5c3f18 55%, #19130c 100%)',
  },
  {
    id: 'app-2',
    number: 2,
    title: 'Lantern of Kindness',
    category: 'Appreciation Cards',
    subtitle: 'For showing up with warmth',
    message:
      'Some people carry a quiet light that makes every room feel calmer and brighter. Thank you for being that kind of presence.',
    accent: '#f7c58a',
    gradient: 'linear-gradient(135deg, #26181f 0%, #5e3135 55%, #140f17 100%)',
  },
  {
    id: 'app-3',
    number: 3,
    title: 'Royal Seal of Thanks',
    category: 'Appreciation Cards',
    subtitle: 'Honoring your thoughtfulness',
    message:
      'If appreciation had a castle treasury, your wishes would be placed right at the center—genuine, rare, and deeply valued.',
    accent: '#e8d09a',
    gradient: 'linear-gradient(135deg, #1b182d 0%, #3d315c 55%, #0e0d18 100%)',
  },

  // 2. Digital Posters (3)
  {
    id: 'pos-1',
    number: 4,
    title: 'Crown of Starlight',
    category: 'Digital Posters',
    subtitle: 'Minimalist fantasy poster',
    message:
      '“Keep building worlds that feel like home to your imagination.” — Edition I, Ratno’s Universe Collection.',
    accent: '#ffd996',
    gradient: 'linear-gradient(160deg, #101326 0%, #2a244f 45%, #7a5228 100%)',
  },
  {
    id: 'pos-2',
    number: 5,
    title: 'Bridge Beyond Dusk',
    category: 'Digital Posters',
    subtitle: 'Architectural horizon print',
    message:
      '“Every great journey begins with a single courageous step across the bridge.” — Edition II, Golden Horizon Series.',
    accent: '#f4c78e',
    gradient: 'linear-gradient(160deg, #1f171c 0%, #6b412e 50%, #1c2238 100%)',
  },
  {
    id: 'pos-3',
    number: 6,
    title: 'Midnight Observatory',
    category: 'Digital Posters',
    subtitle: 'Celestial typography poster',
    message:
      '“Look up often. Even the quietest nights are filled with light traveling just to reach you.” — Edition III.',
    accent: '#c9d7ff',
    gradient: 'linear-gradient(160deg, #090d1f 0%, #1f2b57 55%, #0b0d19 100%)',
  },

  // 3. Special Wallpapers (3) — only the real uploaded castle image gets a downloadUrl
  {
    id: 'wal-1',
    number: 7,
    title: 'Golden-Hour Castle',
    category: 'Special Wallpapers',
    subtitle: 'Actual castle artwork (downloadable)',
    message:
      'The official golden-hour castle overlook from Ratno’s Universe. Yours to keep as a desktop or tablet backdrop.',
    accent: '#f7d58e',
    gradient: 'linear-gradient(145deg, #2e2012 0%, #7d5324 52%, #181420 100%)',
    downloadUrl: assetUrl('/assets/media_1796477307229_2789a6f3.jpg'),
    downloadFilename: 'ratnos-universe-castle.jpg',
  },
  {
    id: 'wal-2',
    number: 8,
    title: 'Amber Twilight Mist',
    category: 'Special Wallpapers',
    subtitle: 'Atmospheric gradient preview',
    message:
      'A serene layered horizon inspired by sunset over the misty valley. Preview artwork rendered cleanly in pure CSS.',
    accent: '#ffbd7a',
    gradient: 'linear-gradient(180deg, #241936 0%, #6e3b3e 45%, #d68b4b 82%, #1b1218 100%)',
  },
  {
    id: 'wal-3',
    number: 9,
    title: 'Obsidian Nebula',
    category: 'Special Wallpapers',
    subtitle: 'Deep cosmos preview',
    message:
      'Velvet midnight sky dusted with gold and violet light. Pure CSS cosmic artwork crafted for calm evenings.',
    accent: '#d6c7ff',
    gradient: 'radial-gradient(circle at 28% 30%, #4b3880 0%, #18142f 46%, #070710 100%)',
  },

  // 4. Inspirational Messages (3)
  {
    id: 'ins-1',
    number: 10,
    title: 'Quiet Strength',
    category: 'Inspirational Messages',
    subtitle: 'For days that ask a lot',
    message:
      'You do not have to rush every chapter. Growth happens quietly, like dawn moving across a valley—steady, unstoppable, and right on time.',
    accent: '#f0d7a2',
    gradient: 'linear-gradient(135deg, #161d29 0%, #2c3e52 58%, #10141c 100%)',
  },
  {
    id: 'ins-2',
    number: 11,
    title: 'Unwritten Horizons',
    category: 'Inspirational Messages',
    subtitle: 'A reminder of possibility',
    message:
      'The best memories ahead of you haven’t even happened yet. Stay curious, stay kind, and keep leaving space for wonder.',
    accent: '#9ee6d4',
    gradient: 'linear-gradient(135deg, #0d2124 0%, #1d4a4d 58%, #0a1417 100%)',
  },
  {
    id: 'ins-3',
    number: 12,
    title: 'Keep Your Spark',
    category: 'Inspirational Messages',
    subtitle: 'Celebrating your light',
    message:
      'Never dim what makes you genuinely happy. The laughter you share and the energy you bring ripple far further than you know.',
    accent: '#ffd38c',
    gradient: 'linear-gradient(135deg, #2b1d12 0%, #6b451f 58%, #17100c 100%)',
  },

  // 5. Friendship Treasures (3)
  {
    id: 'fri-1',
    number: 13,
    title: 'Unspoken Understanding',
    category: 'Friendship Treasures',
    subtitle: 'The best kind of company',
    message:
      'Here’s to the rare friendships where even silence feels comfortable, jokes land instantly, and support never needs a dramatic announcement.',
    accent: '#f8cba6',
    gradient: 'linear-gradient(135deg, #281b21 0%, #593946 58%, #150e12 100%)',
  },
  {
    id: 'fri-2',
    number: 14,
    title: 'Shared Laughter Token',
    category: 'Friendship Treasures',
    subtitle: 'Redeemable anytime',
    message:
      'This golden token stands for one unhurried catch-up, plenty of laughs, and remembering all the good moments that got us here.',
    accent: '#ffe0a3',
    gradient: 'linear-gradient(135deg, #1d1c2e 0%, #44406e 58%, #11111d 100%)',
  },
  {
    id: 'fri-3',
    number: 15,
    title: 'Compass of Loyalty',
    category: 'Friendship Treasures',
    subtitle: 'Always pointing true',
    message:
      'No matter how busy seasons get, true friends stay on the map. Grateful to have you in my corner.',
    accent: '#a9e2ff',
    gradient: 'linear-gradient(135deg, #102030 0%, #244a6e 58%, #0a121c 100%)',
  },

  // 6. Creative Surprises (3)
  {
    id: 'cre-1',
    number: 16,
    title: 'Pocket Constellation',
    category: 'Creative Surprises',
    subtitle: 'A tiny sky of your own',
    message:
      'Three golden stars aligned for you tonight: one for health, one for joy, and one for every dream you’ve kept close to your heart.',
    accent: '#ffe8ad',
    gradient: 'radial-gradient(circle at 70% 25%, #5c4375 0%, #191633 55%, #090814 100%)',
  },
  {
    id: 'cre-2',
    number: 17,
    title: 'Time-Capsule Wish',
    category: 'Creative Surprises',
    subtitle: 'Open mentally a year from now',
    message:
      'Pause for five seconds and think of one thing you hope is true next year. Consider it officially sealed inside the castle vault.',
    accent: '#f5b89a',
    gradient: 'linear-gradient(135deg, #2b1824 0%, #633447 58%, #170d14 100%)',
  },
  {
    id: 'cre-3',
    number: 18,
    title: 'The Golden Ticket',
    category: 'Creative Surprises',
    subtitle: 'Unlimited replays included',
    message:
      'Admit One to Ratno’s Universe—valid for endless high scores, peaceful music loops, and every upcoming realm beyond the bridge.',
    accent: '#ffd878',
    gradient: 'linear-gradient(135deg, #241b0e 0%, #73521e 52%, #1a120a 100%)',
  },

  // 7. Mini Puzzles (2)
  {
    id: 'puz-1',
    number: 19,
    title: 'Riddle of the Watchtower',
    category: 'Mini Puzzles',
    subtitle: 'Interactive castle riddle',
    message: 'Solve the watchtower keeper’s riddle to unlock the hidden blessing.',
    accent: '#f6d591',
    gradient: 'linear-gradient(135deg, #1b182e 0%, #3d3560 58%, #100e1c 100%)',
    puzzle: {
      question: 'I have keys that open no locks, space without a room, and you can enter yet never go outside. What am I?',
      options: ['A castle gate', 'A keyboard', 'A compass', 'A lantern'],
      correctIndex: 1,
      successText: 'Correct! May every path you type and build open doors to something wonderful.',
    },
  },
  {
    id: 'puz-2',
    number: 20,
    title: 'Alchemist’s Sequence',
    category: 'Mini Puzzles',
    subtitle: 'Pattern memory mini-puzzle',
    message: 'Follow the glowing sequence of the castle courtyard to crack the code.',
    accent: '#b8e8d8',
    gradient: 'linear-gradient(135deg, #102422 0%, #24524c 58%, #0a1413 100%)',
    puzzle: {
      question: 'Which number comes next in the starlight sequence: 2, 6, 12, 20, 30, __ ?',
      options: ['36', '40', '42', '48'],
      correctIndex: 2,
      successText: 'Brilliant! (+4, +6, +8, +10, +12 = 42). The vault chimes in approval!',
    },
  },

  // 8. Hidden Treasures (2)
  {
    id: 'hid-1',
    number: 21,
    title: 'Secret Under the Arch',
    category: 'Hidden Treasures',
    subtitle: 'Tap to break the wax seal',
    isHidden: true,
    secretClue: 'A sealed envelope tucked beneath the castle bridge.',
    message:
      'You found a hidden gem! Life moves quickly, so here’s a gentle reminder: you are doing much better than you give yourself credit for.',
    accent: '#f7c9d4',
    gradient: 'linear-gradient(135deg, #2b1622 0%, #5c2842 58%, #140a10 100%)',
  },
  {
    id: 'hid-2',
    number: 22,
    title: 'The Twenty-Second Star',
    category: 'Hidden Treasures',
    subtitle: 'Final hidden keepsake',
    isHidden: true,
    secretClue: 'The quietest star above the highest spire.',
    message:
      'Thank you for exploring all the way to treasure #22. Creating this little universe was a joy—and sharing it with you makes it complete.',
    accent: '#ffe29c',
    gradient: 'linear-gradient(135deg, #1f1a0d 0%, #5e471a 55%, #0d0b08 100%)',
  },
];
