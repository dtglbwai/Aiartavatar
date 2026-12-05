import {
  IPhoneTrack,
  IPhoneNote,
  IPhoneReminder,
  IPhoneStock,
  IPhoneContact,
  IPhoneNotification,
  IPhoneShortcut
} from './types';

export const INITIAL_TRACKS: IPhoneTrack[] = [
  {
    id: 't-1',
    title: 'Starboy (Spatial Audio)',
    artist: 'The Weeknd ft. Daft Punk',
    album: 'Starboy • Dolby Atmos',
    cover: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=600&auto=format&fit=crop&q=80',
    duration: '3:50',
    lyrics: [
      "I'm tryna put you in the worst mood, ah",
      'P1 cleaner than your church shoes, ah',
      'Milli point two just to hurt you, ah',
      'All red Lamb’ just to tease you, ah',
      'Look what you’ve done, I’m a starboy.'
    ]
  },
  {
    id: 't-2',
    title: 'Cruel Summer',
    artist: 'Taylor Swift',
    album: 'Lover (TrueArt Lossless)',
    cover: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=600&auto=format&fit=crop&q=80',
    duration: '2:58',
    lyrics: [
      'Fever dream high in the quiet of the night',
      'You know that I caught it',
      'Bad, bad boy, shiny toy with a price',
      'You know that I bought it',
      'And it’s new, the shape of your body, it’s blue...'
    ]
  },
  {
    id: 't-3',
    title: 'Blinding Lights',
    artist: 'The Weeknd',
    album: 'After Hours • Spatial Atmos',
    cover: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=600&auto=format&fit=crop&q=80',
    duration: '3:20',
    lyrics: [
      'Yeah, I’ve been tryna call',
      'I’ve been on my own for long enough',
      'Maybe you can show me how to love, maybe',
      'I’m going through withdrawals',
      'You don’t even have to do too much.'
    ]
  }
];

export const INITIAL_CONTACTS: IPhoneContact[] = [
  {
    id: 'c-1',
    name: 'Aarav Mehta',
    role: 'Chief Executive, TrueArtAvatar Labs',
    phone: '+1 (408) 996-1010',
    email: 'aarav@trueartavatar.studio',
    avatarColor: 'from-blue-600 to-indigo-700',
    posterBg: 'from-slate-900 via-blue-950 to-black',
    favorite: true
  },
  {
    id: 'c-2',
    name: 'Rohan Kapoor',
    role: 'VP Software Architecture',
    phone: '+1 (408) 555-0199',
    email: 'rohan@trueartavatar.studio',
    avatarColor: 'from-amber-500 to-orange-600',
    posterBg: 'from-amber-950 via-slate-900 to-black',
    favorite: true
  },
  {
    id: 'c-3',
    name: 'Devika Nair',
    role: 'VP Hardware Systems',
    phone: '+1 (408) 555-0144',
    email: 'devika@trueartavatar.studio',
    avatarColor: 'from-emerald-500 to-teal-700',
    posterBg: 'from-emerald-950 via-slate-900 to-black',
    favorite: true
  },
  {
    id: 'c-4',
    name: 'Kabir Verma',
    role: 'VP Global Creative Production',
    phone: '+1 (408) 555-0182',
    email: 'kabir@trueartavatar.studio',
    avatarColor: 'from-purple-600 to-pink-600',
    posterBg: 'from-purple-950 via-slate-900 to-black',
    favorite: false
  }
];

export const INITIAL_STOCKS: IPhoneStock[] = [
  {
    symbol: 'TAAV',
    name: 'TrueArtAvatar Labs Inc.',
    price: 232.45,
    change: 3.18,
    changePercent: 1.39,
    history: [226, 227.5, 229, 228.4, 230.1, 231.8, 232.45],
    marketCap: '$3.54T',
    peRatio: 34.2,
    high52: 237.23,
    low52: 164.08
  },
  {
    symbol: 'TAIG',
    name: 'TrueArt Compute Systems',
    price: 128.92,
    change: 4.82,
    changePercent: 3.88,
    history: [119, 121, 123.5, 122, 125, 127.2, 128.92],
    marketCap: '$3.16T',
    peRatio: 68.5,
    high52: 140.76,
    low52: 39.23
  },
  {
    symbol: 'TACL',
    name: 'TrueArt Cloud Core',
    price: 448.15,
    change: -1.25,
    changePercent: -0.28,
    history: [452, 451, 449.5, 450, 448.8, 447.9, 448.15],
    marketCap: '$3.32T',
    peRatio: 37.1,
    high52: 468.35,
    low52: 309.45
  },
  {
    symbol: 'TANE',
    name: 'TrueArt Neural Search',
    price: 182.60,
    change: 2.14,
    changePercent: 1.19,
    history: [178, 179, 180.2, 179.8, 181.5, 182.1, 182.60],
    marketCap: '$2.27T',
    peRatio: 26.8,
    high52: 191.75,
    low52: 120.21
  },
  {
    symbol: 'TAAV-E',
    name: 'TrueArt Robotics & Motion',
    price: 218.80,
    change: -4.35,
    changePercent: -1.95,
    history: [228, 226, 224.2, 221.5, 219, 217.4, 218.80],
    marketCap: '$698B',
    peRatio: 61.4,
    high52: 271.00,
    low52: 138.80
  }
];

export const INITIAL_NOTES: IPhoneNote[] = [
  {
    id: 'n-1',
    title: 'Math Notes: Keynote Physics & Launch Velocity',
    content: 'Math Notes Solver Enabled:\nv0 = 45 m/s\ntheta = 35 deg\nrange = (v0^2 * sin(2*theta)) / 9.81 = 194.27 m\n\nNotes: Titanium chassis heat dissipation meets all continuous performance thresholds.',
    date: 'Today, 9:41 AM',
    folder: 'Math Notes',
    isMathNote: true
  },
  {
    id: 'n-2',
    title: 'WWDC25 Spatial Video Specifications',
    content: '1. Dual 48MP Fusion and Ultra Wide sensor alignment.\n2. Audio beamforming with 4 studio-quality microphones.\n3. HEVC MV-HEVC 3D stereo compression with Dolby Vision HDR profile 8.4.',
    date: 'Yesterday',
    folder: 'Work'
  },
  {
    id: 'n-3',
    title: 'Weekly Grocery & Essentials',
    content: '- Organic Honeycrisp Apples\n- Almond Milk (Unsweetened)\n- Cold Brew Coffee Beans\n- Greek Yogurt & Blueberries',
    date: 'Sep 1',
    folder: 'Personal'
  }
];

export const INITIAL_REMINDERS: IPhoneReminder[] = [
  {
    id: 'r-1',
    title: 'Review TrueArtOS 18 Titanium chassis thermal telemetry',
    completed: false,
    list: 'Today',
    priority: 'high',
    dueDate: 'Today, 2:00 PM'
  },
  {
    id: 'r-2',
    title: 'Test TrueArt Intelligence & Assist Writing Tools integration',
    completed: false,
    list: 'Today',
    priority: 'medium',
    dueDate: 'Today, 4:30 PM'
  },
  {
    id: 'r-3',
    title: 'Finalize Keynote demo rehearsal with Rohan Kapoor',
    completed: true,
    list: 'Scheduled',
    priority: 'high',
    dueDate: 'Tomorrow, 10:00 AM'
  },
  {
    id: 'r-4',
    title: 'Sync TrueArt Health 3-Ring activity and sleep data',
    completed: false,
    list: 'All',
    priority: 'low',
    dueDate: 'Sep 5, 8:00 PM'
  }
];

export const INITIAL_NOTIFICATIONS: IPhoneNotification[] = [
  {
    id: 'notif-1',
    title: 'Messages • Aarav Mehta',
    message: 'The new T18 Pro Neural benchmark results are outstanding. Great work team!',
    time: '2m ago',
    app: 'messages',
    iconBg: 'bg-emerald-500'
  },
  {
    id: 'notif-2',
    title: 'Fitness • Activity Rings',
    message: 'You closed your Move ring today! 650/600 kcal burned 🔥',
    time: '15m ago',
    app: 'health',
    iconBg: 'bg-rose-500'
  },
  {
    id: 'notif-3',
    title: 'Stocks • TAAV',
    message: 'TrueArtAvatar Labs Inc. is up +1.39% to $232.45 in active afternoon trading.',
    time: '1h ago',
    app: 'stocks',
    iconBg: 'bg-blue-600'
  }
];

export const INITIAL_SHORTCUTS: IPhoneShortcut[] = [
  {
    id: 'sc-1',
    name: 'Morning Briefing',
    description: 'Speaks today’s weather, calendar events, and plays TrueArt Music playlist.',
    icon: 'Sun',
    color: 'from-amber-500 to-orange-600',
    actionCount: 5
  },
  {
    id: 'sc-2',
    name: 'Extreme Battery Saver',
    description: 'Turns on Low Power Mode, dark theme, sets brightness to 20%, disables Wi-Fi.',
    icon: 'Battery',
    color: 'from-emerald-500 to-teal-700',
    actionCount: 4
  },
  {
    id: 'sc-3',
    name: 'Water Eject',
    description: 'Emits a low frequency 165Hz tone from the bottom speakers to expel moisture.',
    icon: 'Volume2',
    color: 'from-blue-500 to-cyan-600',
    actionCount: 2
  },
  {
    id: 'sc-4',
    name: 'Quick Expense Logger',
    description: 'Prompts for amount and category, writes directly to Numbers spreadsheet.',
    icon: 'CreditCard',
    color: 'from-purple-500 to-indigo-600',
    actionCount: 3
  }
];

export const WALLPAPERS = [
  { id: 'titanium_dune', name: 'Desert Titanium Dune', bgClass: 'bg-gradient-to-br from-amber-950 via-stone-900 to-black' },
  { id: 'natural_titanium', name: 'Natural Titanium Flow', bgClass: 'bg-gradient-to-br from-slate-900 via-stone-800 to-zinc-950' },
  { id: 'nebula_aurora', name: 'TrueArtOS 18 Dark Nebula', bgClass: 'bg-gradient-to-br from-indigo-950 via-purple-950 to-slate-950' },
  { id: 'cyber_cyan', name: 'ProMotion Azure Pulse', bgClass: 'bg-gradient-to-br from-sky-950 via-blue-900 to-black' }
];

export const PHOTOS_GALLERY = [
  {
    id: 'p-1',
    url: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&auto=format&fit=crop&q=80',
    title: 'Yosemite Valley Sunset',
    date: 'Sep 1, 2026',
    location: 'Yosemite National Park',
    exif: '48MP • 24mm ƒ/1.78 • ISO 64 • 1/250s'
  },
  {
    id: 'p-2',
    url: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=800&auto=format&fit=crop&q=80',
    title: 'Misty Redwood Forest',
    date: 'Aug 29, 2026',
    location: 'Big Sur, California',
    exif: '48MP • 13mm ƒ/2.2 • ISO 125 • 1/120s'
  },
  {
    id: 'p-3',
    url: 'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?w=800&auto=format&fit=crop&q=80',
    title: 'TrueArtAvatar Studio Campus',
    date: 'Aug 24, 2026',
    location: 'TrueArtAvatar Hub, CA',
    exif: '12MP • 120mm ƒ/2.8 5x • ISO 50 • 1/500s'
  },
  {
    id: 'p-4',
    url: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800&auto=format&fit=crop&q=80',
    title: 'Pacific Coast Highway',
    date: 'Aug 18, 2026',
    location: 'Monterey, CA',
    exif: '48MP • 48mm 2x ƒ/1.78 • ISO 80 • 1/320s'
  },
  {
    id: 'p-5',
    url: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&auto=format&fit=crop&q=80',
    title: 'Alpine Ridge Glow',
    date: 'Aug 10, 2026',
    location: 'Lake Tahoe, CA',
    exif: '48MP • 24mm ƒ/1.78 • ISO 100 • 1/160s'
  },
  {
    id: 'p-6',
    url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&auto=format&fit=crop&q=80',
    title: 'Carmel-by-the-Sea',
    date: 'Jul 28, 2026',
    location: 'Carmel, CA',
    exif: '48MP • 24mm ƒ/1.78 • ISO 64 • 1/1000s'
  }
];

export const INITIAL_PHOTOS = PHOTOS_GALLERY.map(p => p.url);

export const TITANIUM_FINISH_STYLES: Record<
  IPhoneTitaniumFinish,
  { outerRing: string; bezelGradient: string; name: string; hex: string }
> = {
  natural: {
    name: 'Natural Titanium',
    hex: '#9a978f',
    outerRing: 'border-[#a8a49c]/80 shadow-[0_0_50px_rgba(168,164,156,0.25)]',
    bezelGradient: 'from-[#8c8880] via-[#595752] to-[#2c2b29]'
  },
  desert: {
    name: 'Desert Titanium',
    hex: '#b89f8b',
    outerRing: 'border-[#cbb39e]/80 shadow-[0_0_50px_rgba(203,179,158,0.25)]',
    bezelGradient: 'from-[#aa917e] via-[#6e5b4e] to-[#362b24]'
  },
  white: {
    name: 'White Titanium',
    hex: '#e2e2e2',
    outerRing: 'border-[#ececec]/80 shadow-[0_0_50px_rgba(236,236,236,0.25)]',
    bezelGradient: 'from-[#d8d8d8] via-[#8c8c8c] to-[#404040]'
  },
  black: {
    name: 'Black Titanium',
    hex: '#2e2e30',
    outerRing: 'border-[#444447]/80 shadow-[0_0_50px_rgba(68,68,71,0.35)]',
    bezelGradient: 'from-[#3a3a3d] via-[#202022] to-[#0d0d0e]'
  }
};

