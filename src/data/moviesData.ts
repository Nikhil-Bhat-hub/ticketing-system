export interface MovieItem {
  id: string;
  title: string;
  language: string;
  genre: string;
  releaseDate: string;
  duration: string;
  rating: string;
  accentFrom: string;
  accentTo: string;
  ticketStatus: 'live' | 'coming_soon';
  partnerName: string;
  bookingUrl: string;
  tagline: string;
}

export type TheaterLayoutId =
  | 'prasads-pcx'
  | 'raj-mandir'
  | 'pvr-imax-mumbai'
  | 'sathyam-chennai'
  | 'inox-insignia-delhi'
  | 'pvr-4dx-bengaluru';

export interface RealTheater {
  id: TheaterLayoutId;
  name: string;
  shortName: string;
  city: string;
  architectureNote: string;
  screenLabel: string;
  screenSizeText: string;
  soundSystem: string;
  capacity: number;
  rows: number;
  seatsPerRow: number;
  hasBalcony: boolean;
  reclinerRows: number[];
  aisleCols: number[]; // indices where aisle gap occurs
  wallColor: number;
  seatColor: number;
  accentColor: number;
  ceilingStyle: 'domed-chandelier' | 'imax-dark' | 'pcx-tower' | 'heritage-cove' | 'neon-fins' | 'acoustic-clouds';
  priceTiers: {
    front: number;
    middle: number;
    balconyOrPrime: number;
    recliner: number;
  };
  bookingUrl: string;
}

export const REAL_THEATERS: RealTheater[] = [
  {
    id: 'prasads-pcx',
    name: 'Prasads Multiplex — PCX Screen 6',
    shortName: 'Prasads PCX',
    city: 'Hyderabad',
    architectureNote: 'India’s iconic towering 98.6 × 64 ft PCX giant screen with steep stadium rake and upper balcony wing.',
    screenLabel: 'PCX GIANT LASER SCREEN',
    screenSizeText: '98.6 ft × 64 ft',
    soundSystem: 'Dolby Atmos · Dual 4K Laser',
    capacity: 616,
    rows: 16,
    seatsPerRow: 22,
    hasBalcony: true,
    reclinerRows: [15, 16],
    aisleCols: [5, 17],
    wallColor: 0x201916,
    seatColor: 0x6b1d28,
    accentColor: 0xe69f5c,
    ceilingStyle: 'pcx-tower',
    priceTiers: { front: 150, middle: 295, balconyOrPrime: 350, recliner: 495 },
    bookingUrl: 'https://in.bookmyshow.com',
  },
  {
    id: 'raj-mandir',
    name: 'Raj Mandir Cinema — Main Palace Hall',
    shortName: 'Raj Mandir',
    city: 'Jaipur',
    architectureNote: 'Historic 1976 pink Art Deco movie palace with sculpted cream ceiling domes, grand chandeliers & sweeping curved balcony.',
    screenLabel: 'GRAND PROSCENIUM SCREEN',
    screenSizeText: '66 ft × 32 ft',
    soundSystem: 'Dolby 7.1 Heritage Hall',
    capacity: 1100,
    rows: 14,
    seatsPerRow: 20,
    hasBalcony: true,
    reclinerRows: [13, 14],
    aisleCols: [6, 14],
    wallColor: 0x4b2b39,
    seatColor: 0x9b2c4e,
    accentColor: 0xf7c59f,
    ceilingStyle: 'domed-chandelier',
    priceTiers: { front: 160, middle: 260, balconyOrPrime: 400, recliner: 550 },
    bookingUrl: 'https://in.bookmyshow.com',
  },
  {
    id: 'pvr-imax-mumbai',
    name: 'PVR ICON: IMAX with Laser (Lower Parel)',
    shortName: 'PVR ICON IMAX',
    city: 'Mumbai',
    architectureNote: 'Steep floor-to-ceiling curved IMAX bowl in midnight cobalt with dual glowing blue aisle strips and ultra-deep rake.',
    screenLabel: 'IMAX WITH LASER',
    screenSizeText: '74 ft × 42 ft Curved',
    soundSystem: 'IMAX 12-Channel Precision Audio',
    capacity: 368,
    rows: 12,
    seatsPerRow: 18,
    hasBalcony: false,
    reclinerRows: [12],
    aisleCols: [3, 15],
    wallColor: 0x0d1526,
    seatColor: 0x1e3a6e,
    accentColor: 0x38bdf8,
    ceilingStyle: 'imax-dark',
    priceTiers: { front: 450, middle: 650, balconyOrPrime: 790, recliner: 1250 },
    bookingUrl: 'https://in.bookmyshow.com',
  },
  {
    id: 'sathyam-chennai',
    name: 'PVR Sathyam Cinemas — Main Screen',
    shortName: 'Sathyam Main',
    city: 'Chennai',
    architectureNote: 'Legendary Chennai single-level wide hall with layered acoustic ceiling clouds, warm champagne wall sconces & giant fan center block.',
    screenLabel: 'SATHYAM DOLBY ATMOS',
    screenSizeText: '70 ft × 34 ft',
    soundSystem: 'Dolby Atmos · RDX 4K',
    capacity: 600,
    rows: 15,
    seatsPerRow: 20,
    hasBalcony: false,
    reclinerRows: [14, 15],
    aisleCols: [5, 15],
    wallColor: 0x261f1e,
    seatColor: 0x5c242b,
    accentColor: 0xf4a261,
    ceilingStyle: 'acoustic-clouds',
    priceTiers: { front: 120, middle: 190, balconyOrPrime: 240, recliner: 390 },
    bookingUrl: 'https://in.bookmyshow.com',
  },
  {
    id: 'inox-insignia-delhi',
    name: 'INOX Insignia — Luxury Boutique Hall',
    shortName: 'INOX Insignia',
    city: 'New Delhi',
    architectureNote: 'Intimate 6-row luxury screening room with burgundy velvet walls, warm brass ceiling coves & ultra-wide leather recliners.',
    screenLabel: 'INSIGNIA LASER 4K',
    screenSizeText: '46 ft × 22 ft',
    soundSystem: 'Dolby Atmos Boutique',
    capacity: 78,
    rows: 6,
    seatsPerRow: 10,
    hasBalcony: false,
    reclinerRows: [1, 2, 3, 4, 5, 6],
    aisleCols: [2, 8],
    wallColor: 0x2e131d,
    seatColor: 0x6f1f2b,
    accentColor: 0xd4a373,
    ceilingStyle: 'heritage-cove',
    priceTiers: { front: 750, middle: 950, balconyOrPrime: 1150, recliner: 1450 },
    bookingUrl: 'https://in.bookmyshow.com',
  },
  {
    id: 'pvr-4dx-bengaluru',
    name: 'PVR Orion Mall — 4DX Motion Auditorium',
    shortName: 'PVR 4DX Orion',
    city: 'Bengaluru',
    architectureNote: 'Futuristic cyan-lit diagonal acoustic wall fins framing clustered 4-seat motion-pod rows facing a floating curved screen.',
    screenLabel: '4DX MOTION SCREEN',
    screenSizeText: '56 ft × 26 ft',
    soundSystem: '4DX Wind · Motion · Atmos',
    capacity: 144,
    rows: 9,
    seatsPerRow: 12,
    hasBalcony: false,
    reclinerRows: [],
    aisleCols: [4, 8],
    wallColor: 0x0b1622,
    seatColor: 0x164e63,
    accentColor: 0x22d3ee,
    ceilingStyle: 'neon-fins',
    priceTiers: { front: 520, middle: 680, balconyOrPrime: 750, recliner: 750 },
    bookingUrl: 'https://in.bookmyshow.com',
  },
];

export const MOVIES_2027: MovieItem[] = [
  {
    id: 'mov-jumanji-ow',
    title: 'Jumanji: Open World',
    language: 'English / Hindi / Telugu / Tamil',
    genre: 'Action · Adventure',
    releaseDate: '31 Dec 2026',
    duration: '2h 18m',
    rating: 'UA 13+',
    accentFrom: '#15803d',
    accentTo: '#b45309',
    ticketStatus: 'live',
    partnerName: 'BookMyShow',
    bookingUrl: 'https://in.bookmyshow.com',
    tagline: 'Now in IMAX, PCX & 4DX across India',
  },
  {
    id: 'mov-mysaa',
    title: 'Mysaa',
    language: 'Telugu / Tamil / Hindi',
    genre: 'Action · Drama',
    releaseDate: '1 Jan 2027',
    duration: '2h 34m',
    rating: 'UA 16+',
    accentFrom: '#b91c1c',
    accentTo: '#581c87',
    ticketStatus: 'live',
    partnerName: 'BookMyShow',
    bookingUrl: 'https://in.bookmyshow.com',
    tagline: 'Starring Rashmika Mandanna · Now Playing',
  },
  {
    id: 'mov-golmaal-5',
    title: 'Golmaal 5',
    language: 'Hindi',
    genre: 'Comedy · Blockbuster',
    releaseDate: '8 Jan 2027',
    duration: '2h 26m',
    rating: 'UA 13+',
    accentFrom: '#d97706',
    accentTo: '#dc2626',
    ticketStatus: 'live',
    partnerName: 'BookMyShow',
    bookingUrl: 'https://in.bookmyshow.com',
    tagline: 'Rohit Shetty · Ajay Devgn & Akshay Kumar',
  },
  {
    id: 'mov-angry-birds-3',
    title: 'The Angry Birds Movie 3',
    language: 'English / Hindi',
    genre: 'Animation · Family',
    releaseDate: '8 Jan 2027',
    duration: '1h 42m',
    rating: 'U',
    accentFrom: '#ef4444',
    accentTo: '#0ea5e9',
    ticketStatus: 'live',
    partnerName: 'BookMyShow',
    bookingUrl: 'https://in.bookmyshow.com',
    tagline: 'Fun 4DX family ride in theaters',
  },
  {
    id: 'mov-syg',
    title: 'SYG: Sambarala Yeti Gattu',
    language: 'Telugu',
    genre: 'Period Action · Sankranti',
    releaseDate: '12 Jan 2027',
    duration: '2h 40m',
    rating: 'UA 16+',
    accentFrom: '#ea580c',
    accentTo: '#713f12',
    ticketStatus: 'coming_soon',
    partnerName: 'BookMyShow / District',
    bookingUrl: 'https://www.district.in',
    tagline: 'Sankranti mega release · Advance bookings soon',
  },
  {
    id: 'mov-love-and-war',
    title: 'Love & War',
    language: 'Hindi',
    genre: 'Epic Romance · Drama',
    releaseDate: '21 Jan 2027',
    duration: '2h 55m',
    rating: 'UA 16+',
    accentFrom: '#9d174d',
    accentTo: '#1e3a8a',
    ticketStatus: 'coming_soon',
    partnerName: 'BookMyShow',
    bookingUrl: 'https://in.bookmyshow.com',
    tagline: 'Sanjay Leela Bhansali · Ranbir, Alia & Vicky',
  },
];
