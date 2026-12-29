export type TournamentId = 'wpl' | 'india' | 'ipl';
export type TicketStatus = 'live' | 'coming_soon';

export type TeamId =
  | 'RCB'
  | 'MI'
  | 'DC'
  | 'GG'
  | 'UPW'
  | 'CSK'
  | 'KKR'
  | 'SRH'
  | 'RR'
  | 'PBKS'
  | 'LSG'
  | 'GT'
  | 'IND'
  | 'AUS'
  | 'ZIM'
  | 'TBD';

export type VenueId =
  | 'vadodara'
  | 'mumbai'
  | 'kolkata'
  | 'hyderabad'
  | 'nagpur'
  | 'chennai'
  | 'guwahati'
  | 'ranchi'
  | 'ahmedabad'
  | 'bengaluru'
  | 'delhi'
  | 'jaipur'
  | 'lucknow'
  | 'mullanpur';

export interface TeamInfo {
  id: TeamId;
  name: string;
  shortName: string;
  city: string;
  primary: string;
  secondary: string;
  accent: string;
  ribbonHex: number;
  monogram: string;
}

export const TEAMS: Record<TeamId, TeamInfo> = {
  // WPL & Shared IPL Franchises
  RCB: {
    id: 'RCB',
    name: 'Royal Challengers Bengaluru',
    shortName: 'RCB',
    city: 'Bengaluru',
    primary: '#C8102E',
    secondary: '#111827',
    accent: '#F59E0B',
    ribbonHex: 0xe11d48,
    monogram: 'RCB',
  },
  MI: {
    id: 'MI',
    name: 'Mumbai Indians',
    shortName: 'MI',
    city: 'Mumbai',
    primary: '#004BA0',
    secondary: '#0B1F44',
    accent: '#38BDF8',
    ribbonHex: 0x0ea5e9,
    monogram: 'MI',
  },
  DC: {
    id: 'DC',
    name: 'Delhi Capitals',
    shortName: 'DC',
    city: 'New Delhi',
    primary: '#17479E',
    secondary: '#B91C1C',
    accent: '#60A5FA',
    ribbonHex: 0x2563eb,
    monogram: 'DC',
  },
  GG: {
    id: 'GG',
    name: 'Gujarat Giants',
    shortName: 'GG',
    city: 'Ahmedabad',
    primary: '#F97316',
    secondary: '#7C2D12',
    accent: '#FBBF24',
    ribbonHex: 0xf97316,
    monogram: 'GG',
  },
  UPW: {
    id: 'UPW',
    name: 'UP Warriorz',
    shortName: 'UPW',
    city: 'Lucknow',
    primary: '#6D28D9',
    secondary: '#2E1065',
    accent: '#FACC15',
    ribbonHex: 0x9333ea,
    monogram: 'UPW',
  },
  // Additional IPL Franchises
  CSK: {
    id: 'CSK',
    name: 'Chennai Super Kings',
    shortName: 'CSK',
    city: 'Chennai',
    primary: '#EAB308',
    secondary: '#713F12',
    accent: '#38BDF8',
    ribbonHex: 0xfacc15,
    monogram: 'CSK',
  },
  KKR: {
    id: 'KKR',
    name: 'Kolkata Knight Riders',
    shortName: 'KKR',
    city: 'Kolkata',
    primary: '#581C87',
    secondary: '#1E1B4B',
    accent: '#FBBF24',
    ribbonHex: 0x9333ea,
    monogram: 'KKR',
  },
  SRH: {
    id: 'SRH',
    name: 'Sunrisers Hyderabad',
    shortName: 'SRH',
    city: 'Hyderabad',
    primary: '#EA580C',
    secondary: '#18181B',
    accent: '#FB923C',
    ribbonHex: 0xf97316,
    monogram: 'SRH',
  },
  RR: {
    id: 'RR',
    name: 'Rajasthan Royals',
    shortName: 'RR',
    city: 'Jaipur',
    primary: '#DB2777',
    secondary: '#1E3A8A',
    accent: '#F472B6',
    ribbonHex: 0xec4899,
    monogram: 'RR',
  },
  PBKS: {
    id: 'PBKS',
    name: 'Punjab Kings',
    shortName: 'PBKS',
    city: 'Mullanpur',
    primary: '#DC2626',
    secondary: '#7F1D1D',
    accent: '#FDE047',
    ribbonHex: 0xef4444,
    monogram: 'PBKS',
  },
  LSG: {
    id: 'LSG',
    name: 'Lucknow Super Giants',
    shortName: 'LSG',
    city: 'Lucknow',
    primary: '#0284C7',
    secondary: '#172554',
    accent: '#F97316',
    ribbonHex: 0x38bdf8,
    monogram: 'LSG',
  },
  GT: {
    id: 'GT',
    name: 'Gujarat Titans',
    shortName: 'GT',
    city: 'Ahmedabad',
    primary: '#1E293B',
    secondary: '#0F172A',
    accent: '#FBBF24',
    ribbonHex: 0xd97706,
    monogram: 'GT',
  },
  // International Teams
  IND: {
    id: 'IND',
    name: 'India',
    shortName: 'IND',
    city: 'India',
    primary: '#1D4ED8',
    secondary: '#0B1E5B',
    accent: '#FF9933',
    ribbonHex: 0x2563eb,
    monogram: 'IND',
  },
  AUS: {
    id: 'AUS',
    name: 'Australia',
    shortName: 'AUS',
    city: 'Australia',
    primary: '#CA8A04',
    secondary: '#14532D',
    accent: '#FDE047',
    ribbonHex: 0xeab308,
    monogram: 'AUS',
  },
  ZIM: {
    id: 'ZIM',
    name: 'Zimbabwe',
    shortName: 'ZIM',
    city: 'Zimbabwe',
    primary: '#B91C1C',
    secondary: '#14532D',
    accent: '#FACC15',
    ribbonHex: 0xdc2626,
    monogram: 'ZIM',
  },
  TBD: {
    id: 'TBD',
    name: 'To Be Decided',
    shortName: 'TBD',
    city: 'Playoffs',
    primary: '#334155',
    secondary: '#0F172A',
    accent: '#F59E0B',
    ribbonHex: 0xf59e0b,
    monogram: 'T20',
  },
};

export interface VenueInfo {
  id: VenueId;
  name: string;
  shortName: string;
  city: string;
  state: string;
  capacity: number;
  ends: [string, string];
  exteriorGlow: number;
  roofTint: number;
  seatTint: number;
  transitTip: string;
  standsMeta: Array<{
    name: string;
    shortName: string;
    prefix: string;
    gate: string;
    tierLabel: string;
    category: 'General' | 'Premium' | 'Hospitality' | 'Pavilion';
  }>;
}

const DEFAULT_BOWL_STANDS: VenueInfo['standsMeta'] = [
  { name: 'North Pavilion Stand', shortName: 'North Pavilion', prefix: 'NP', gate: 'G1', tierLabel: 'Lower & Upper · Corporate', category: 'Pavilion' },
  { name: 'East Terrace Stand', shortName: 'East Terrace', prefix: 'ET', gate: 'G2', tierLabel: 'Lower & Upper · Mid-wicket', category: 'Premium' },
  { name: 'East Bowl General', shortName: 'East Bowl', prefix: 'EB', gate: 'G3', tierLabel: 'Lower & Upper · General', category: 'General' },
  { name: 'Media End Stand', shortName: 'Media End', prefix: 'ME', gate: 'G4', tierLabel: 'Lower & Upper · Straight', category: 'Premium' },
  { name: 'South Corporate Box', shortName: 'South Box', prefix: 'SC', gate: 'G5', tierLabel: 'Lower & Upper · Hospitality', category: 'Hospitality' },
  { name: 'West Terrace Stand', shortName: 'West Terrace', prefix: 'WT', gate: 'G6', tierLabel: 'Lower & Upper · Covers', category: 'Premium' },
  { name: 'West General Stand', shortName: 'West Stand', prefix: 'WG', gate: 'G7', tierLabel: 'Lower & Upper · General', category: 'General' },
  { name: 'Heritage End Stand', shortName: 'Heritage End', prefix: 'HE', gate: 'G8', tierLabel: 'Lower & Upper · Straight', category: 'General' },
];

export const VENUES: Record<VenueId, VenueInfo> = {
  vadodara: {
    id: 'vadodara',
    name: 'BCA Stadium (Kotambi)',
    shortName: 'BCA Stadium, Vadodara',
    city: 'Vadodara',
    state: 'Gujarat',
    capacity: 40000,
    ends: ['BCA Media End', 'Heritage Pavilion End'],
    exteriorGlow: 0x9e7d62,
    roofTint: 0x262a36,
    seatTint: 0x45608a,
    transitTip: 'Kotambi Ring Road · Shuttle buses from Vadodara Junction',
    standsMeta: DEFAULT_BOWL_STANDS,
  },
  mumbai: {
    id: 'mumbai',
    name: 'Wankhede Stadium',
    shortName: 'Wankhede Stadium, Mumbai',
    city: 'Mumbai',
    state: 'Maharashtra',
    capacity: 33108,
    ends: ['Tata End', 'Garware Pavilion End'],
    exteriorGlow: 0x6280ab,
    roofTint: 0x1e293b,
    seatTint: 0x355382,
    transitTip: 'D Road, Churchgate · 5 min walk from Churchgate Station & Metro Line 3',
    standsMeta: [
      { name: 'North Stand', shortName: 'North Stand', prefix: 'N', gate: 'G4', tierLabel: 'Tata End · Lower & Upper', category: 'Premium' },
      { name: 'Sachin Tendulkar Stand', shortName: 'Sachin Stand', prefix: 'ST', gate: 'G3', tierLabel: 'Mid-Wicket · Iconic Bowl', category: 'Premium' },
      { name: 'Vithal Divecha Stand', shortName: 'Divecha Stand', prefix: 'VD', gate: 'G2', tierLabel: 'Lower & Upper · Fan Zone', category: 'General' },
      { name: 'Garware Pavilion', shortName: 'Garware Pav.', prefix: 'GP', gate: 'G1', tierLabel: 'Garware End · Hospitality', category: 'Hospitality' },
      { name: 'Sunil Gavaskar Stand', shortName: 'Gavaskar Stand', prefix: 'SG', gate: 'G7', tierLabel: 'Square Leg · Lower & Upper', category: 'General' },
      { name: 'Vijay Merchant Pavilion', shortName: 'Merchant Pav.', prefix: 'VM', gate: 'G6', tierLabel: 'West Side · Classic View', category: 'Pavilion' },
      { name: 'MCA Pavilion', shortName: 'MCA Pavilion', prefix: 'MCA', gate: 'G5', tierLabel: 'Players Wing · Premium', category: 'Pavilion' },
      { name: 'Dilip Vengsarkar Stand', shortName: 'Vengsarkar Stand', prefix: 'DV', gate: 'G8', tierLabel: 'Lower & Upper · Straight', category: 'Premium' },
    ],
  },
  kolkata: {
    id: 'kolkata',
    name: 'Eden Gardens',
    shortName: 'Eden Gardens, Kolkata',
    city: 'Kolkata',
    state: 'West Bengal',
    capacity: 68000,
    ends: ['High Court End', 'Club House End'],
    exteriorGlow: 0x7e6d99,
    roofTint: 0x201d30,
    seatTint: 0x4c4680,
    transitTip: 'Maidan Metro Station · 4 min walk to Eden Gardens Gates',
    standsMeta: [
      { name: 'Club House Pavilion', shortName: 'Club House', prefix: 'CH', gate: 'G1', tierLabel: 'VIP & Corporate Tier', category: 'Hospitality' },
      { name: 'Block B Premium', shortName: 'Block B', prefix: 'B', gate: 'G2', tierLabel: 'Lower & Upper · Mid-Wicket', category: 'Premium' },
      { name: 'Block C & D Stand', shortName: 'Block C/D', prefix: 'CD', gate: 'G4', tierLabel: 'Lower & Upper · General', category: 'General' },
      { name: 'High Court End (E/F)', shortName: 'High Court', prefix: 'HC', gate: 'G6', tierLabel: 'Straight Bowlers Arm View', category: 'General' },
      { name: 'Block G Hospitality', shortName: 'Block G', prefix: 'G', gate: 'G8', tierLabel: 'Club Lounge & Boxes', category: 'Pavilion' },
      { name: 'Block H & J Stand', shortName: 'Block H/J', prefix: 'HJ', gate: 'G10', tierLabel: 'Square Leg · Fan Zone', category: 'General' },
      { name: 'Block K Lower/Upper', shortName: 'Block K', prefix: 'K', gate: 'G12', tierLabel: 'Covers · Classic View', category: 'Premium' },
      { name: 'Block L Pavilion', shortName: 'Block L', prefix: 'L', gate: 'G14', tierLabel: 'Adjacent to Club House', category: 'Pavilion' },
    ],
  },
  hyderabad: {
    id: 'hyderabad',
    name: 'Rajiv Gandhi Intl. Stadium',
    shortName: 'Uppal Stadium, Hyderabad',
    city: 'Hyderabad',
    state: 'Telangana',
    capacity: 55000,
    ends: ['Pavilion End', 'North End'],
    exteriorGlow: 0xaa7354,
    roofTint: 0x262121,
    seatTint: 0x5c4c70,
    transitTip: 'Uppal Metro Station · Blue Line direct connectivity',
    standsMeta: [
      { name: 'North Pavilion', shortName: 'North Pavilion', prefix: 'NP', gate: 'G1', tierLabel: 'Corporate & Hospitality', category: 'Hospitality' },
      { name: 'East Stand Lower/Upper', shortName: 'East Stand', prefix: 'E', gate: 'G2', tierLabel: 'Mid-wicket · General', category: 'General' },
      { name: 'South East Terrace', shortName: 'SE Terrace', prefix: 'SE', gate: 'G3', tierLabel: 'Fan Zone · Elevated', category: 'General' },
      { name: 'Pavilion End Stand', shortName: 'Pavilion End', prefix: 'PE', gate: 'G4', tierLabel: 'Straight View · Premium', category: 'Premium' },
      { name: 'South Stand (VVS)', shortName: 'VVS Stand', prefix: 'VVS', gate: 'G5', tierLabel: 'Classic Straight View', category: 'Pavilion' },
      { name: 'West Stand Terrace', shortName: 'West Stand', prefix: 'W', gate: 'G6', tierLabel: 'Square Leg · General', category: 'General' },
      { name: 'North West Stand', shortName: 'NW Stand', prefix: 'NW', gate: 'G7', tierLabel: 'Covers · Premium', category: 'Premium' },
      { name: 'Club House Box', shortName: 'Club Box', prefix: 'CB', gate: 'G8', tierLabel: 'AC Lounge & Deck', category: 'Hospitality' },
    ],
  },
  nagpur: {
    id: 'nagpur',
    name: 'VCA Stadium (Jamtha)',
    shortName: 'VCA Stadium, Nagpur',
    city: 'Nagpur',
    state: 'Maharashtra',
    capacity: 45000,
    ends: ['Secretary End', 'Pavilion End'],
    exteriorGlow: 0x8f7963,
    roofTint: 0x252630,
    seatTint: 0x45608a,
    transitTip: 'Wardha Road, Jamtha · Dedicated match-day Metro shuttle from Khapri',
    standsMeta: DEFAULT_BOWL_STANDS,
  },
  chennai: {
    id: 'chennai',
    name: 'M. A. Chidambaram Stadium',
    shortName: 'Chepauk Stadium, Chennai',
    city: 'Chennai',
    state: 'Tamil Nadu',
    capacity: 38200,
    ends: ['Anna Pavilion End', 'V Pattabhiraman End'],
    exteriorGlow: 0x9c8856,
    roofTint: 0x262930,
    seatTint: 0x3b6594,
    transitTip: 'Chepauk MRTS Station · 3 min walk to Bells Road Gates',
    standsMeta: [
      { name: 'Anna Pavilion', shortName: 'Anna Pavilion', prefix: 'AP', gate: 'G1', tierLabel: 'VIP & Hospitality', category: 'Hospitality' },
      { name: 'C / D / E Lower & Upper', shortName: 'C/D/E Stand', prefix: 'CDE', gate: 'G2', tierLabel: 'Mid-wicket · Fan Bowl', category: 'General' },
      { name: 'F / G / H Stand', shortName: 'F/G/H Stand', prefix: 'FGH', gate: 'G4', tierLabel: 'Elevated · Classic Chepauk', category: 'General' },
      { name: 'I / J / K Stand', shortName: 'I/J/K Stand', prefix: 'IJK', gate: 'G6', tierLabel: 'Straight View · Popular', category: 'Premium' },
      { name: 'KMK Terrace', shortName: 'KMK Terrace', prefix: 'KMK', gate: 'G7', tierLabel: 'Upper Deck Lounge', category: 'Pavilion' },
      { name: 'MCC Pavilion', shortName: 'MCC Pavilion', prefix: 'MCC', gate: 'G8', tierLabel: 'Members & Corporate', category: 'Pavilion' },
      { name: 'A / B Stand', shortName: 'A/B Stand', prefix: 'AB', gate: 'G3', tierLabel: 'Square View · Premium', category: 'Premium' },
      { name: 'V Pattabhiraman End', shortName: 'VP End', prefix: 'VP', gate: 'G5', tierLabel: 'Straight · Bowlers Arm', category: 'General' },
    ],
  },
  guwahati: {
    id: 'guwahati',
    name: 'Barsapara Cricket Stadium',
    shortName: 'ACA Stadium, Guwahati',
    city: 'Guwahati',
    state: 'Assam',
    capacity: 40000,
    ends: ['East End', 'West End'],
    exteriorGlow: 0x738a85,
    roofTint: 0x1d292d,
    seatTint: 0x3b638a,
    transitTip: 'Barsapara Road · Early 9:00 AM start for Tests',
    standsMeta: DEFAULT_BOWL_STANDS,
  },
  ranchi: {
    id: 'ranchi',
    name: 'JSCA International Stadium',
    shortName: 'JSCA Stadium, Ranchi',
    city: 'Ranchi',
    state: 'Jharkhand',
    capacity: 50000,
    ends: ['Amitabh Choudhary End', 'MS Dhoni Pavilion End'],
    exteriorGlow: 0x6f7f94,
    roofTint: 0x202736,
    seatTint: 0x3c5f8c,
    transitTip: 'Dhurwa Sector · Match-day shuttle buses from Ranchi Station',
    standsMeta: [
      { name: 'MS Dhoni Pavilion', shortName: 'Dhoni Pavilion', prefix: 'MSD', gate: 'G1', tierLabel: 'Iconic Wing · Hospitality', category: 'Hospitality' },
      { name: 'East Hill Stand', shortName: 'East Hill', prefix: 'EH', gate: 'G2', tierLabel: 'Lower & Upper · General', category: 'General' },
      { name: 'South East Stand', shortName: 'SE Stand', prefix: 'SE', gate: 'G3', tierLabel: 'Mid-wicket View', category: 'General' },
      { name: 'Amitabh Choudhary End', shortName: 'North End', prefix: 'AC', gate: 'G4', tierLabel: 'Straight View · Premium', category: 'Premium' },
      { name: 'West Hill Stand', shortName: 'West Hill', prefix: 'WH', gate: 'G5', tierLabel: 'Budget Fan Zone', category: 'General' },
      { name: 'Wing A Lower/Upper', shortName: 'Wing A', prefix: 'WA', gate: 'G6', tierLabel: 'Covers · Classic View', category: 'Premium' },
      { name: 'Wing B Corporate', shortName: 'Wing B', prefix: 'WB', gate: 'G7', tierLabel: 'Corporate Suites', category: 'Pavilion' },
      { name: 'Wing D General', shortName: 'Wing D', prefix: 'WD', gate: 'G8', tierLabel: 'Square Leg · General', category: 'General' },
    ],
  },
  ahmedabad: {
    id: 'ahmedabad',
    name: 'Narendra Modi Stadium',
    shortName: 'Narendra Modi Stadium',
    city: 'Ahmedabad',
    state: 'Gujarat',
    capacity: 132000,
    ends: ['Adani Pavilion End', 'GMDC End'],
    exteriorGlow: 0x8e99ad,
    roofTint: 0x1e2536,
    seatTint: 0x3b67a8,
    transitTip: 'Motera Stadium Metro · Direct Red Line termination',
    standsMeta: [
      { name: 'Adani Pavilion', shortName: 'Adani Pavilion', prefix: 'AP', gate: 'G1', tierLabel: 'Players & VIP Suites', category: 'Hospitality' },
      { name: 'Reliance Stand (A/B)', shortName: 'Stand A/B', prefix: 'AB', gate: 'G2', tierLabel: 'Lower & Upper · Mid-Wicket', category: 'Premium' },
      { name: 'Stand C & D', shortName: 'Stand C/D', prefix: 'CD', gate: 'G3', tierLabel: 'East Bowl · General', category: 'General' },
      { name: 'GMDC End (E/F)', shortName: 'GMDC End', prefix: 'EF', gate: 'G4', tierLabel: 'Straight View · Iconic', category: 'Premium' },
      { name: 'Stand G & H', shortName: 'Stand G/H', prefix: 'GH', gate: 'G5', tierLabel: 'West Bowl · General', category: 'General' },
      { name: 'Stand J & K', shortName: 'Stand J/K', prefix: 'JK', gate: 'G6', tierLabel: 'Covers · Fan Bowl', category: 'General' },
      { name: 'Corporate Box South', shortName: 'South Boxes', prefix: 'SB', gate: 'G7', tierLabel: 'Club & Hospitality', category: 'Pavilion' },
      { name: 'Club Terrace North', shortName: 'North Club', prefix: 'NC', gate: 'G8', tierLabel: 'Elevated Lounge Deck', category: 'Pavilion' },
    ],
  },
  bengaluru: {
    id: 'bengaluru',
    name: 'M. Chinnaswamy Stadium',
    shortName: 'Chinnaswamy, Bengaluru',
    city: 'Bengaluru',
    state: 'Karnataka',
    capacity: 40000,
    ends: ['Pavilion End', 'BEML End'],
    exteriorGlow: 0xa65c5c,
    roofTint: 0x291d24,
    seatTint: 0x455880,
    transitTip: 'Cubbon Park Metro Station · 2 min walk to Queens Road Gates',
    standsMeta: [
      { name: 'P1 Corporate Pavilion', shortName: 'P1 Pavilion', prefix: 'P1', gate: 'G1', tierLabel: 'Corporate & VIP Lounge', category: 'Hospitality' },
      { name: 'Stand A Lower/Upper', shortName: 'Stand A', prefix: 'A', gate: 'G2', tierLabel: 'Mid-wicket · Loud Fan Zone', category: 'General' },
      { name: 'Stand B & C', shortName: 'Stand B/C', prefix: 'BC', gate: 'G4', tierLabel: 'Square Leg · Popular', category: 'General' },
      { name: 'BEML End (D/E)', shortName: 'BEML End', prefix: 'DE', gate: 'G6', tierLabel: 'Straight View · Premium', category: 'Premium' },
      { name: 'Stand G & H', shortName: 'Stand G/H', prefix: 'GH', gate: 'G9', tierLabel: 'Covers · Electric Atmosphere', category: 'Premium' },
      { name: 'Grand Terrace', shortName: 'Grand Terrace', prefix: 'GT', gate: 'G11', tierLabel: 'Elevated Club Deck', category: 'Pavilion' },
      { name: 'P2 Terrace Box', shortName: 'P2 Terrace', prefix: 'P2', gate: 'G12', tierLabel: 'Hospitality Lounge', category: 'Hospitality' },
      { name: 'Stand N Lower/Upper', shortName: 'Stand N', prefix: 'N', gate: 'G14', tierLabel: 'Members End Wing', category: 'General' },
    ],
  },
  delhi: {
    id: 'delhi',
    name: 'Arun Jaitley Stadium',
    shortName: 'Arun Jaitley, Delhi',
    city: 'New Delhi',
    state: 'Delhi',
    capacity: 41842,
    ends: ['Gautam Gambhir End', 'Stadium End'],
    exteriorGlow: 0x62739e,
    roofTint: 0x1d2233,
    seatTint: 0x3b5891,
    transitTip: 'Delhi Gate Metro (Violet Line) · 3 min walk',
    standsMeta: DEFAULT_BOWL_STANDS,
  },
  jaipur: {
    id: 'jaipur',
    name: 'Sawai Mansingh Stadium',
    shortName: 'SMS Stadium, Jaipur',
    city: 'Jaipur',
    state: 'Rajasthan',
    capacity: 30000,
    ends: ['Garh Ganesh End', 'Jaipur End'],
    exteriorGlow: 0xb06389,
    roofTint: 0x2d1f2b,
    seatTint: 0x4f5685,
    transitTip: 'Janpath Road, Rambagh · Accessible via Jaipur Metro & city buses',
    standsMeta: DEFAULT_BOWL_STANDS,
  },
  lucknow: {
    id: 'lucknow',
    name: 'BRSABV Ekana Stadium',
    shortName: 'Ekana Stadium, Lucknow',
    city: 'Lucknow',
    state: 'Uttar Pradesh',
    capacity: 50000,
    ends: ['North End', 'South End'],
    exteriorGlow: 0x5c8fa8,
    roofTint: 0x1b2736,
    seatTint: 0x34628f,
    transitTip: 'Shaheed Path, Gomti Nagar · Match-day shuttle from Transport Nagar Metro',
    standsMeta: DEFAULT_BOWL_STANDS,
  },
  mullanpur: {
    id: 'mullanpur',
    name: 'Maharaja Yadavindra Stadium',
    shortName: 'Mullanpur, Chandigarh',
    city: 'Mullanpur',
    state: 'Punjab',
    capacity: 38000,
    ends: ['Pavilion End', 'Harbhajan Singh End'],
    exteriorGlow: 0x9e5e54,
    roofTint: 0x292020,
    seatTint: 0x475e8a,
    transitTip: 'New Chandigarh Expressway · Match parking zones at Sector 39',
    standsMeta: DEFAULT_BOWL_STANDS,
  },
};

export interface CricketMatch {
  id: string;
  tournament: TournamentId;
  formatLabel: string; // e.g., "T20", "ODI", "Test"
  matchNumber: number;
  stageLabel: string;
  isPlayoff?: boolean;
  ticketStatus: TicketStatus;
  ticketPartnerName: string;
  homeTeam: TeamId;
  awayTeam: TeamId;
  homeLabel?: string;
  awayLabel?: string;
  dateISO: string;
  displayDate: string;
  dayShort: string;
  timeIST: string;
  venueId: VenueId;
  minPrice: number;
  maxPrice: number;
  /** Verified or estimated real stand slabs: [GeneralU, GeneralL, PremiumU, PremiumL, PavilionU, PavilionL, HospU, HospL] */
  priceTiers: [number, number, number, number, number, number, number, number];
  priceIsEstimate?: boolean;
  demand: number;
  officialUrl: string;
  fallbackPortalUrl: string;
  statusNote?: string;
}

const WPL_TIERS: [number, number, number, number, number, number, number, number] = [99, 149, 149, 299, 149, 299, 299, 299];
const IND_KOL_TIERS: [number, number, number, number, number, number, number, number] = [500, 900, 900, 1200, 1200, 1500, 1200, 1500];
const IND_HYD_TIERS: [number, number, number, number, number, number, number, number] = [500, 800, 800, 1200, 1200, 1500, 1500, 2000];
const IND_MUM_TIERS: [number, number, number, number, number, number, number, number] = [600, 1015, 1015, 1500, 1015, 2030, 1500, 2030];
const IND_TEST_TIERS: [number, number, number, number, number, number, number, number] = [200, 350, 350, 500, 500, 750, 750, 1000];
const IND_TEST_GHY_TIERS: [number, number, number, number, number, number, number, number] = [100, 200, 200, 350, 350, 500, 500, 1000];
const IPL_EST_TIERS: [number, number, number, number, number, number, number, number] = [800, 1200, 1200, 1800, 1800, 2500, 2500, 3500];
const IPL_FINAL_EST_TIERS: [number, number, number, number, number, number, number, number] = [1500, 2000, 2000, 3000, 3000, 4500, 4500, 6000];

export const WPL_OFFICIAL_URL = 'https://thumpn.com/hub/YMYE9M/tata-wpl-2027/tickets';
export const WPL_PORTAL_URL = 'https://www.wplt20.com';
export const BCCI_PORTAL_URL = 'https://www.bcci.tv';
export const DISTRICT_URL = 'https://www.district.in';
export const IPL_PORTAL_URL = 'https://www.iplt20.com';

// 1. TATA WPL 2027 (Exact verified official tiers: ₹99 / ₹149 / ₹299 & direct thumpn.com booking pages)
const WPL_MATCHES: CricketMatch[] = [
  { id: 'wpl-27-m01', tournament: 'wpl', formatLabel: 'T20', matchNumber: 1, stageLabel: 'Opener · Match 1', ticketStatus: 'live', ticketPartnerName: 'thumpN', homeTeam: 'RCB', awayTeam: 'MI', dateISO: '2027-01-14T19:30:00+05:30', displayDate: 'Thu 14 Jan 2027', dayShort: '14 Jan', timeIST: '7:30 PM IST', venueId: 'vadodara', minPrice: 99, maxPrice: 299, priceTiers: WPL_TIERS, demand: 0.78, officialUrl: 'https://thumpn.com/event/YPSGTE/tata-wpl-2027-match-1-royal-challengers-bengaluru-vs-mumbai-indians', fallbackPortalUrl: WPL_OFFICIAL_URL },
  { id: 'wpl-27-m02', tournament: 'wpl', formatLabel: 'T20', matchNumber: 2, stageLabel: 'Match 2', ticketStatus: 'live', ticketPartnerName: 'thumpN', homeTeam: 'GG', awayTeam: 'UPW', dateISO: '2027-01-15T19:30:00+05:30', displayDate: 'Fri 15 Jan 2027', dayShort: '15 Jan', timeIST: '7:30 PM IST', venueId: 'vadodara', minPrice: 99, maxPrice: 299, priceTiers: WPL_TIERS, demand: 0.42, officialUrl: 'https://thumpn.com/event/E2U22V/tata-wpl-2027-match-2-gujarat-giants-vs-up-warriorz', fallbackPortalUrl: WPL_OFFICIAL_URL },
  { id: 'wpl-27-m03', tournament: 'wpl', formatLabel: 'T20', matchNumber: 3, stageLabel: 'Match 3', ticketStatus: 'live', ticketPartnerName: 'thumpN', homeTeam: 'DC', awayTeam: 'RCB', dateISO: '2027-01-16T19:30:00+05:30', displayDate: 'Sat 16 Jan 2027', dayShort: '16 Jan', timeIST: '7:30 PM IST', venueId: 'vadodara', minPrice: 99, maxPrice: 299, priceTiers: WPL_TIERS, demand: 0.66, officialUrl: 'https://thumpn.com/event/9VZ2CD/tata-wpl-2027-match-3-delhi-capitals-vs-royal-challengers-bengaluru', fallbackPortalUrl: WPL_OFFICIAL_URL },
  { id: 'wpl-27-m04', tournament: 'wpl', formatLabel: 'T20', matchNumber: 4, stageLabel: 'Match 4', ticketStatus: 'live', ticketPartnerName: 'thumpN', homeTeam: 'UPW', awayTeam: 'MI', dateISO: '2027-01-17T19:30:00+05:30', displayDate: 'Sun 17 Jan 2027', dayShort: '17 Jan', timeIST: '7:30 PM IST', venueId: 'vadodara', minPrice: 99, maxPrice: 299, priceTiers: WPL_TIERS, demand: 0.58, officialUrl: 'https://thumpn.com/event/VWHCAD/tata-wpl-2027-match-4-up-warriorz-vs-mumbai-indians', fallbackPortalUrl: WPL_OFFICIAL_URL },
  { id: 'wpl-27-m05', tournament: 'wpl', formatLabel: 'T20', matchNumber: 5, stageLabel: 'Match 5', ticketStatus: 'live', ticketPartnerName: 'thumpN', homeTeam: 'GG', awayTeam: 'DC', dateISO: '2027-01-18T19:30:00+05:30', displayDate: 'Mon 18 Jan 2027', dayShort: '18 Jan', timeIST: '7:30 PM IST', venueId: 'vadodara', minPrice: 99, maxPrice: 299, priceTiers: WPL_TIERS, demand: 0.38, officialUrl: 'https://thumpn.com/event/S7BNJ8/tata-wpl-2027-match-5-gujarat-giants-vs-delhi-capitals', fallbackPortalUrl: WPL_OFFICIAL_URL },
  { id: 'wpl-27-m06', tournament: 'wpl', formatLabel: 'T20', matchNumber: 6, stageLabel: 'Match 6', ticketStatus: 'live', ticketPartnerName: 'thumpN', homeTeam: 'RCB', awayTeam: 'UPW', dateISO: '2027-01-19T19:30:00+05:30', displayDate: 'Tue 19 Jan 2027', dayShort: '19 Jan', timeIST: '7:30 PM IST', venueId: 'vadodara', minPrice: 99, maxPrice: 299, priceTiers: WPL_TIERS, demand: 0.54, officialUrl: 'https://thumpn.com/event/QXHBQS/tata-wpl-2027-match-6-royal-challengers-bengaluru-vs-up-warriorz', fallbackPortalUrl: WPL_OFFICIAL_URL },
  { id: 'wpl-27-m07', tournament: 'wpl', formatLabel: 'T20', matchNumber: 7, stageLabel: 'Match 7', ticketStatus: 'live', ticketPartnerName: 'thumpN', homeTeam: 'GG', awayTeam: 'MI', dateISO: '2027-01-20T19:30:00+05:30', displayDate: 'Wed 20 Jan 2027', dayShort: '20 Jan', timeIST: '7:30 PM IST', venueId: 'vadodara', minPrice: 99, maxPrice: 299, priceTiers: WPL_TIERS, demand: 0.56, officialUrl: 'https://thumpn.com/event/L9TM84/tata-wpl-2027-match-7-gujarat-giants-vs-mumbai-indians', fallbackPortalUrl: WPL_OFFICIAL_URL },
  { id: 'wpl-27-m08', tournament: 'wpl', formatLabel: 'T20', matchNumber: 8, stageLabel: 'Match 8', ticketStatus: 'live', ticketPartnerName: 'thumpN', homeTeam: 'UPW', awayTeam: 'DC', dateISO: '2027-01-21T19:30:00+05:30', displayDate: 'Thu 21 Jan 2027', dayShort: '21 Jan', timeIST: '7:30 PM IST', venueId: 'vadodara', minPrice: 99, maxPrice: 299, priceTiers: WPL_TIERS, demand: 0.36, officialUrl: 'https://thumpn.com/event/X6U68T/tata-wpl-2027-match-8-up-warriorz-vs-delhi-capitals', fallbackPortalUrl: WPL_OFFICIAL_URL },
  { id: 'wpl-27-m09', tournament: 'wpl', formatLabel: 'T20', matchNumber: 9, stageLabel: 'Match 9', ticketStatus: 'live', ticketPartnerName: 'thumpN', homeTeam: 'GG', awayTeam: 'RCB', dateISO: '2027-01-22T19:30:00+05:30', displayDate: 'Fri 22 Jan 2027', dayShort: '22 Jan', timeIST: '7:30 PM IST', venueId: 'vadodara', minPrice: 99, maxPrice: 299, priceTiers: WPL_TIERS, demand: 0.62, officialUrl: 'https://thumpn.com/event/B47G7P/tata-wpl-2027-match-9-gujarat-giants-vs-royal-challengers-bengaluru', fallbackPortalUrl: WPL_OFFICIAL_URL },
  { id: 'wpl-27-m10', tournament: 'wpl', formatLabel: 'T20', matchNumber: 10, stageLabel: 'Match 10', ticketStatus: 'live', ticketPartnerName: 'thumpN', homeTeam: 'DC', awayTeam: 'MI', dateISO: '2027-01-23T19:30:00+05:30', displayDate: 'Sat 23 Jan 2027', dayShort: '23 Jan', timeIST: '7:30 PM IST', venueId: 'vadodara', minPrice: 99, maxPrice: 299, priceTiers: WPL_TIERS, demand: 0.64, officialUrl: 'https://thumpn.com/event/4UY8B2/tata-wpl-2027-match-10-delhi-capitals-vs-mumbai-indians', fallbackPortalUrl: WPL_OFFICIAL_URL },
  { id: 'wpl-27-m11', tournament: 'wpl', formatLabel: 'T20', matchNumber: 11, stageLabel: 'Match 11', ticketStatus: 'live', ticketPartnerName: 'thumpN', homeTeam: 'UPW', awayTeam: 'GG', dateISO: '2027-01-24T19:30:00+05:30', displayDate: 'Sun 24 Jan 2027', dayShort: '24 Jan', timeIST: '7:30 PM IST', venueId: 'vadodara', minPrice: 99, maxPrice: 299, priceTiers: WPL_TIERS, demand: 0.44, officialUrl: 'https://thumpn.com/event/P9GTTY/tata-wpl-2027-match-11-up-warriorz-vs-gujarat-giants', fallbackPortalUrl: WPL_OFFICIAL_URL },
  { id: 'wpl-27-m12', tournament: 'wpl', formatLabel: 'T20', matchNumber: 12, stageLabel: 'Mumbai Opener · M12', ticketStatus: 'live', ticketPartnerName: 'thumpN', homeTeam: 'MI', awayTeam: 'RCB', dateISO: '2027-01-26T19:30:00+05:30', displayDate: 'Tue 26 Jan 2027', dayShort: '26 Jan', timeIST: '7:30 PM IST', venueId: 'mumbai', minPrice: 99, maxPrice: 299, priceTiers: WPL_TIERS, demand: 0.81, officialUrl: 'https://thumpn.com/event/2GVFFK/tata-wpl-2027-match-12-mumbai-indians-vs-royal-challengers-bengaluru', fallbackPortalUrl: WPL_OFFICIAL_URL },
  { id: 'wpl-27-m13', tournament: 'wpl', formatLabel: 'T20', matchNumber: 13, stageLabel: 'Match 13', ticketStatus: 'live', ticketPartnerName: 'thumpN', homeTeam: 'DC', awayTeam: 'GG', dateISO: '2027-01-27T19:30:00+05:30', displayDate: 'Wed 27 Jan 2027', dayShort: '27 Jan', timeIST: '7:30 PM IST', venueId: 'mumbai', minPrice: 99, maxPrice: 299, priceTiers: WPL_TIERS, demand: 0.42, officialUrl: 'https://thumpn.com/event/9HZDCH/tata-wpl-2027-match-13-delhi-capitals-vs-gujarat-giants', fallbackPortalUrl: WPL_OFFICIAL_URL },
  { id: 'wpl-27-m14', tournament: 'wpl', formatLabel: 'T20', matchNumber: 14, stageLabel: 'Match 14', ticketStatus: 'live', ticketPartnerName: 'thumpN', homeTeam: 'MI', awayTeam: 'UPW', dateISO: '2027-01-28T19:30:00+05:30', displayDate: 'Thu 28 Jan 2027', dayShort: '28 Jan', timeIST: '7:30 PM IST', venueId: 'mumbai', minPrice: 99, maxPrice: 299, priceTiers: WPL_TIERS, demand: 0.62, officialUrl: 'https://thumpn.com/event/3CLCVL/tata-wpl-2027-match-14-mumbai-indians-vs-up-warriorz', fallbackPortalUrl: WPL_OFFICIAL_URL },
  { id: 'wpl-27-m15', tournament: 'wpl', formatLabel: 'T20', matchNumber: 15, stageLabel: 'Match 15', ticketStatus: 'live', ticketPartnerName: 'thumpN', homeTeam: 'RCB', awayTeam: 'DC', dateISO: '2027-01-29T19:30:00+05:30', displayDate: 'Fri 29 Jan 2027', dayShort: '29 Jan', timeIST: '7:30 PM IST', venueId: 'mumbai', minPrice: 99, maxPrice: 299, priceTiers: WPL_TIERS, demand: 0.69, officialUrl: 'https://thumpn.com/event/G6MY6J/tata-wpl-2027-match-15-royal-challengers-bengaluru-vs-delhi-capitals', fallbackPortalUrl: WPL_OFFICIAL_URL },
  { id: 'wpl-27-m16', tournament: 'wpl', formatLabel: 'T20', matchNumber: 16, stageLabel: 'Match 16', ticketStatus: 'live', ticketPartnerName: 'thumpN', homeTeam: 'MI', awayTeam: 'GG', dateISO: '2027-01-30T19:30:00+05:30', displayDate: 'Sat 30 Jan 2027', dayShort: '30 Jan', timeIST: '7:30 PM IST', venueId: 'mumbai', minPrice: 99, maxPrice: 299, priceTiers: WPL_TIERS, demand: 0.67, officialUrl: 'https://thumpn.com/event/7K8GZT/tata-wpl-2027-match-16-mumbai-indians-vs-gujarat-giants', fallbackPortalUrl: WPL_OFFICIAL_URL },
  { id: 'wpl-27-m17', tournament: 'wpl', formatLabel: 'T20', matchNumber: 17, stageLabel: 'Match 17', ticketStatus: 'live', ticketPartnerName: 'thumpN', homeTeam: 'UPW', awayTeam: 'RCB', dateISO: '2027-01-31T19:30:00+05:30', displayDate: 'Sun 31 Jan 2027', dayShort: '31 Jan', timeIST: '7:30 PM IST', venueId: 'mumbai', minPrice: 99, maxPrice: 299, priceTiers: WPL_TIERS, demand: 0.65, officialUrl: 'https://thumpn.com/event/Y2EA4P/tata-wpl-2027-match-17-up-warriorz-vs-royal-challengers-bengaluru', fallbackPortalUrl: WPL_OFFICIAL_URL },
  { id: 'wpl-27-m18', tournament: 'wpl', formatLabel: 'T20', matchNumber: 18, stageLabel: 'Match 18', ticketStatus: 'live', ticketPartnerName: 'thumpN', homeTeam: 'MI', awayTeam: 'DC', dateISO: '2027-02-01T19:30:00+05:30', displayDate: 'Mon 01 Feb 2027', dayShort: '01 Feb', timeIST: '7:30 PM IST', venueId: 'mumbai', minPrice: 99, maxPrice: 299, priceTiers: WPL_TIERS, demand: 0.72, officialUrl: 'https://thumpn.com/event/JXMK9L/tata-wpl-2027-match-18-mumbai-indians-vs-delhi-capitals', fallbackPortalUrl: WPL_OFFICIAL_URL },
  { id: 'wpl-27-m19', tournament: 'wpl', formatLabel: 'T20', matchNumber: 19, stageLabel: 'Match 19', ticketStatus: 'live', ticketPartnerName: 'thumpN', homeTeam: 'RCB', awayTeam: 'GG', dateISO: '2027-02-02T19:30:00+05:30', displayDate: 'Tue 02 Feb 2027', dayShort: '02 Feb', timeIST: '7:30 PM IST', venueId: 'mumbai', minPrice: 99, maxPrice: 299, priceTiers: WPL_TIERS, demand: 0.59, officialUrl: 'https://thumpn.com/event/JXCELF/tata-wpl-2027-match-19-royal-challengers-bengaluru-vs-gujarat-giants', fallbackPortalUrl: WPL_OFFICIAL_URL },
  { id: 'wpl-27-m20', tournament: 'wpl', formatLabel: 'T20', matchNumber: 20, stageLabel: 'Match 20', ticketStatus: 'live', ticketPartnerName: 'thumpN', homeTeam: 'DC', awayTeam: 'UPW', dateISO: '2027-02-03T19:30:00+05:30', displayDate: 'Wed 03 Feb 2027', dayShort: '03 Feb', timeIST: '7:30 PM IST', venueId: 'mumbai', minPrice: 99, maxPrice: 299, priceTiers: WPL_TIERS, demand: 0.48, officialUrl: 'https://thumpn.com/event/M3CHKZ/tata-wpl-2027-match-20-delhi-capitals-vs-up-warriorz', fallbackPortalUrl: WPL_OFFICIAL_URL },
  { id: 'wpl-27-elim', tournament: 'wpl', formatLabel: 'T20', matchNumber: 21, stageLabel: 'Eliminator', isPlayoff: true, ticketStatus: 'coming_soon', ticketPartnerName: 'thumpN', homeTeam: 'TBD', awayTeam: 'TBD', homeLabel: '2nd Place', awayLabel: '3rd Place', dateISO: '2027-02-05T19:30:00+05:30', displayDate: 'Fri 05 Feb 2027', dayShort: '05 Feb', timeIST: '7:30 PM IST', venueId: 'mumbai', minPrice: 99, maxPrice: 299, priceTiers: WPL_TIERS, priceIsEstimate: true, demand: 0.76, officialUrl: WPL_OFFICIAL_URL, fallbackPortalUrl: WPL_OFFICIAL_URL, statusNote: 'Eliminator tickets are not yet listed on thumpN (only Matches 1–20 are currently open). Set an alert to get notified!' },
  { id: 'wpl-27-final', tournament: 'wpl', formatLabel: 'T20', matchNumber: 22, stageLabel: 'Grand Final', isPlayoff: true, ticketStatus: 'coming_soon', ticketPartnerName: 'thumpN', homeTeam: 'TBD', awayTeam: 'TBD', homeLabel: '1st Place', awayLabel: 'Elim. Winner', dateISO: '2027-02-07T19:30:00+05:30', displayDate: 'Sun 07 Feb 2027', dayShort: '07 Feb', timeIST: '7:30 PM IST', venueId: 'mumbai', minPrice: 99, maxPrice: 299, priceTiers: WPL_TIERS, priceIsEstimate: true, demand: 0.85, officialUrl: WPL_OFFICIAL_URL, fallbackPortalUrl: WPL_OFFICIAL_URL, statusNote: 'Grand Final tickets are not yet listed on thumpN (only Matches 1–20 are currently open). Set an alert to get notified!' },
];

// 2. TEAM INDIA HOME MATCHES IN INDIA (Jan – Mar 2027)
const INDIA_MATCHES: CricketMatch[] = [
  {
    id: 'ind-zim-odi-1',
    tournament: 'india',
    formatLabel: 'ODI',
    matchNumber: 1,
    stageLabel: '1st ODI · ZIM Tour',
    ticketStatus: 'live',
    ticketPartnerName: 'District',
    homeTeam: 'IND',
    awayTeam: 'ZIM',
    dateISO: '2027-01-03T14:00:00+05:30',
    displayDate: 'Sun 03 Jan 2027',
    dayShort: '03 Jan',
    timeIST: '2:00 PM IST',
    venueId: 'kolkata',
    minPrice: 500,
    maxPrice: 1500,
    priceTiers: IND_KOL_TIERS,
    demand: 0.72,
    officialUrl: 'https://www.district.in/events/muthoot-fincorp-series-1st-odi--india-vs-zimbabwe--kolkata-buy-tickets',
    fallbackPortalUrl: BCCI_PORTAL_URL,
  },
  {
    id: 'ind-zim-odi-2',
    tournament: 'india',
    formatLabel: 'ODI',
    matchNumber: 2,
    stageLabel: '2nd ODI · ZIM Tour',
    ticketStatus: 'coming_soon',
    ticketPartnerName: 'District / HCA',
    homeTeam: 'IND',
    awayTeam: 'ZIM',
    dateISO: '2027-01-06T14:00:00+05:30',
    displayDate: 'Wed 06 Jan 2027',
    dayShort: '06 Jan',
    timeIST: '2:00 PM IST',
    venueId: 'hyderabad',
    minPrice: 500,
    maxPrice: 2000,
    priceTiers: IND_HYD_TIERS,
    priceIsEstimate: true,
    demand: 0.64,
    officialUrl: DISTRICT_URL,
    fallbackPortalUrl: BCCI_PORTAL_URL,
    statusNote: 'Direct stadium ticket page for Hyderabad 2nd ODI is not yet live on District. Set an alert to get notified when released!',
  },
  {
    id: 'ind-zim-odi-3',
    tournament: 'india',
    formatLabel: 'ODI',
    matchNumber: 3,
    stageLabel: '3rd ODI · ZIM Tour',
    ticketStatus: 'live',
    ticketPartnerName: 'District',
    homeTeam: 'IND',
    awayTeam: 'ZIM',
    dateISO: '2027-01-09T14:00:00+05:30',
    displayDate: 'Sat 09 Jan 2027',
    dayShort: '09 Jan',
    timeIST: '2:00 PM IST',
    venueId: 'mumbai',
    minPrice: 600,
    maxPrice: 2030,
    priceTiers: IND_MUM_TIERS,
    demand: 0.78,
    officialUrl: 'https://www.district.in/events/muthoot-fincorp-series-3rd-odi--india-vs-zimbabwe--mumbai-buy-tickets',
    fallbackPortalUrl: BCCI_PORTAL_URL,
  },
  {
    id: 'ind-aus-test-1',
    tournament: 'india',
    formatLabel: 'Test',
    matchNumber: 1,
    stageLabel: '1st Test · BGT 2027',
    isPlayoff: true,
    ticketStatus: 'coming_soon',
    ticketPartnerName: 'BCCI / VCA',
    homeTeam: 'IND',
    awayTeam: 'AUS',
    dateISO: '2027-01-21T09:30:00+05:30',
    displayDate: '21–25 Jan 2027',
    dayShort: '21 Jan',
    timeIST: '9:30 AM IST',
    venueId: 'nagpur',
    minPrice: 200,
    maxPrice: 1000,
    priceTiers: IND_TEST_TIERS,
    priceIsEstimate: true,
    demand: 0.68,
    officialUrl: BCCI_PORTAL_URL,
    fallbackPortalUrl: BCCI_PORTAL_URL,
    statusNote: 'Tickets for the Border-Gavaskar Trophy have not been released yet by BCCI/VCA. Prices shown are typical per-day Test slabs.',
  },
  {
    id: 'ind-aus-test-2',
    tournament: 'india',
    formatLabel: 'Test',
    matchNumber: 2,
    stageLabel: '2nd Test · BGT 2027',
    isPlayoff: true,
    ticketStatus: 'coming_soon',
    ticketPartnerName: 'BCCI / TNCA',
    homeTeam: 'IND',
    awayTeam: 'AUS',
    dateISO: '2027-01-29T09:30:00+05:30',
    displayDate: '29 Jan – 02 Feb',
    dayShort: '29 Jan',
    timeIST: '9:30 AM IST',
    venueId: 'chennai',
    minPrice: 200,
    maxPrice: 1000,
    priceTiers: IND_TEST_TIERS,
    priceIsEstimate: true,
    demand: 0.74,
    officialUrl: BCCI_PORTAL_URL,
    fallbackPortalUrl: BCCI_PORTAL_URL,
    statusNote: 'Chepauk Test tickets are not yet open. Set an alert to get notified first.',
  },
  {
    id: 'ind-aus-test-3',
    tournament: 'india',
    formatLabel: 'Test',
    matchNumber: 3,
    stageLabel: '3rd Test · BGT 2027',
    isPlayoff: true,
    ticketStatus: 'coming_soon',
    ticketPartnerName: 'BCCI / ACA',
    homeTeam: 'IND',
    awayTeam: 'AUS',
    dateISO: '2027-02-11T09:00:00+05:30',
    displayDate: '11–15 Feb 2027',
    dayShort: '11 Feb',
    timeIST: '9:00 AM IST',
    venueId: 'guwahati',
    minPrice: 100,
    maxPrice: 1000,
    priceTiers: IND_TEST_GHY_TIERS,
    priceIsEstimate: true,
    demand: 0.62,
    officialUrl: BCCI_PORTAL_URL,
    fallbackPortalUrl: BCCI_PORTAL_URL,
    statusNote: 'Guwahati Test tickets are awaiting release by ACA/BCCI (budget/student stands typically start near ₹50–₹100/day).',
  },
  {
    id: 'ind-aus-test-4',
    tournament: 'india',
    formatLabel: 'Test',
    matchNumber: 4,
    stageLabel: '4th Test · BGT 2027',
    isPlayoff: true,
    ticketStatus: 'coming_soon',
    ticketPartnerName: 'BCCI / JSCA',
    homeTeam: 'IND',
    awayTeam: 'AUS',
    dateISO: '2027-02-19T09:30:00+05:30',
    displayDate: '19–23 Feb 2027',
    dayShort: '19 Feb',
    timeIST: '9:30 AM IST',
    venueId: 'ranchi',
    minPrice: 200,
    maxPrice: 1000,
    priceTiers: IND_TEST_TIERS,
    priceIsEstimate: true,
    demand: 0.66,
    officialUrl: BCCI_PORTAL_URL,
    fallbackPortalUrl: BCCI_PORTAL_URL,
    statusNote: 'Ranchi Test ticket window opens closer to match week.',
  },
  {
    id: 'ind-aus-test-5',
    tournament: 'india',
    formatLabel: 'Test',
    matchNumber: 5,
    stageLabel: '5th Test · BGT 2027',
    isPlayoff: true,
    ticketStatus: 'coming_soon',
    ticketPartnerName: 'BCCI / GCA',
    homeTeam: 'IND',
    awayTeam: 'AUS',
    dateISO: '2027-02-27T09:30:00+05:30',
    displayDate: '27 Feb – 03 Mar',
    dayShort: '27 Feb',
    timeIST: '9:30 AM IST',
    venueId: 'ahmedabad',
    minPrice: 200,
    maxPrice: 1000,
    priceTiers: IND_TEST_TIERS,
    priceIsEstimate: true,
    demand: 0.79,
    officialUrl: BCCI_PORTAL_URL,
    fallbackPortalUrl: BCCI_PORTAL_URL,
    statusNote: 'Series finale tickets at Narendra Modi Stadium are not yet released.',
  },
];

// 3. TATA IPL 2027 (Window Confirmed: Mar 27 – May 30, 2027 · Tickets Not Yet Released)
const IPL_MATCHES: CricketMatch[] = [
  { id: 'ipl-27-opener', tournament: 'ipl', formatLabel: 'T20', matchNumber: 1, stageLabel: 'Season Opener · TBA', isPlayoff: true, ticketStatus: 'coming_soon', ticketPartnerName: 'Official IPL Partner', homeTeam: 'RCB', awayTeam: 'TBD', awayLabel: 'Opponent TBA', dateISO: '2027-03-27T19:30:00+05:30', displayDate: 'Sat 27 Mar 2027 (Est.)', dayShort: '27 Mar', timeIST: '7:30 PM IST', venueId: 'bengaluru', minPrice: 800, maxPrice: 3500, priceTiers: IPL_EST_TIERS, priceIsEstimate: true, demand: 0.86, officialUrl: IPL_PORTAL_URL, fallbackPortalUrl: IPL_PORTAL_URL, statusNote: 'IPL 2027 runs Mar 27 – May 30, 2027 (74 matches). Match-by-match fixtures & tickets are not yet released by BCCI.' },
  { id: 'ipl-27-mi-home', tournament: 'ipl', formatLabel: 'T20', matchNumber: 2, stageLabel: 'MI Home Venue · TBA', ticketStatus: 'coming_soon', ticketPartnerName: 'BookMyShow / District', homeTeam: 'MI', awayTeam: 'CSK', awayLabel: 'Fixture TBA', dateISO: '2027-03-29T19:30:00+05:30', displayDate: 'Mar – May 2027', dayShort: 'TBA', timeIST: '7:30 PM IST', venueId: 'mumbai', minPrice: 800, maxPrice: 3500, priceTiers: IPL_EST_TIERS, priceIsEstimate: true, demand: 0.88, officialUrl: IPL_PORTAL_URL, fallbackPortalUrl: IPL_PORTAL_URL, statusNote: 'Wankhede IPL 2027 tickets are not yet released. Explore the 3D stands & set an alert!' },
  { id: 'ipl-27-csk-home', tournament: 'ipl', formatLabel: 'T20', matchNumber: 3, stageLabel: 'CSK Home Venue · TBA', ticketStatus: 'coming_soon', ticketPartnerName: 'CSK Official', homeTeam: 'CSK', awayTeam: 'TBD', awayLabel: 'Fixture TBA', dateISO: '2027-04-02T19:30:00+05:30', displayDate: 'Mar – May 2027', dayShort: 'TBA', timeIST: '7:30 PM IST', venueId: 'chennai', minPrice: 800, maxPrice: 3500, priceTiers: IPL_EST_TIERS, priceIsEstimate: true, demand: 0.85, officialUrl: IPL_PORTAL_URL, fallbackPortalUrl: IPL_PORTAL_URL, statusNote: 'Chepauk IPL 2027 tickets will go live after BCCI publishes the full fixture list.' },
  { id: 'ipl-27-kkr-home', tournament: 'ipl', formatLabel: 'T20', matchNumber: 4, stageLabel: 'KKR Home Venue · TBA', ticketStatus: 'coming_soon', ticketPartnerName: 'Official IPL Partner', homeTeam: 'KKR', awayTeam: 'TBD', awayLabel: 'Fixture TBA', dateISO: '2027-04-04T19:30:00+05:30', displayDate: 'Mar – May 2027', dayShort: 'TBA', timeIST: '7:30 PM IST', venueId: 'kolkata', minPrice: 800, maxPrice: 3500, priceTiers: IPL_EST_TIERS, priceIsEstimate: true, demand: 0.78, officialUrl: IPL_PORTAL_URL, fallbackPortalUrl: IPL_PORTAL_URL, statusNote: 'Eden Gardens IPL 2027 tickets have not been released yet.' },
  { id: 'ipl-27-srh-home', tournament: 'ipl', formatLabel: 'T20', matchNumber: 5, stageLabel: 'SRH Home Venue · TBA', ticketStatus: 'coming_soon', ticketPartnerName: 'Official IPL Partner', homeTeam: 'SRH', awayTeam: 'TBD', awayLabel: 'Fixture TBA', dateISO: '2027-04-06T19:30:00+05:30', displayDate: 'Mar – May 2027', dayShort: 'TBA', timeIST: '7:30 PM IST', venueId: 'hyderabad', minPrice: 800, maxPrice: 3500, priceTiers: IPL_EST_TIERS, priceIsEstimate: true, demand: 0.74, officialUrl: IPL_PORTAL_URL, fallbackPortalUrl: IPL_PORTAL_URL, statusNote: 'Uppal Stadium IPL 2027 tickets have not been released yet.' },
  { id: 'ipl-27-gt-home', tournament: 'ipl', formatLabel: 'T20', matchNumber: 6, stageLabel: 'GT Home Venue · TBA', ticketStatus: 'coming_soon', ticketPartnerName: 'Official IPL Partner', homeTeam: 'GT', awayTeam: 'TBD', awayLabel: 'Fixture TBA', dateISO: '2027-04-08T19:30:00+05:30', displayDate: 'Mar – May 2027', dayShort: 'TBA', timeIST: '7:30 PM IST', venueId: 'ahmedabad', minPrice: 800, maxPrice: 3500, priceTiers: IPL_EST_TIERS, priceIsEstimate: true, demand: 0.7, officialUrl: IPL_PORTAL_URL, fallbackPortalUrl: IPL_PORTAL_URL, statusNote: 'Narendra Modi Stadium IPL 2027 tickets are awaiting release.' },
  { id: 'ipl-27-dc-home', tournament: 'ipl', formatLabel: 'T20', matchNumber: 7, stageLabel: 'DC Home Venue · TBA', ticketStatus: 'coming_soon', ticketPartnerName: 'Official IPL Partner', homeTeam: 'DC', awayTeam: 'TBD', awayLabel: 'Fixture TBA', dateISO: '2027-04-10T19:30:00+05:30', displayDate: 'Mar – May 2027', dayShort: 'TBA', timeIST: '7:30 PM IST', venueId: 'delhi', minPrice: 800, maxPrice: 3500, priceTiers: IPL_EST_TIERS, priceIsEstimate: true, demand: 0.73, officialUrl: IPL_PORTAL_URL, fallbackPortalUrl: IPL_PORTAL_URL, statusNote: 'Arun Jaitley Stadium IPL 2027 tickets are not yet released.' },
  { id: 'ipl-27-rr-home', tournament: 'ipl', formatLabel: 'T20', matchNumber: 8, stageLabel: 'RR Home Venue · TBA', ticketStatus: 'coming_soon', ticketPartnerName: 'Official IPL Partner', homeTeam: 'RR', awayTeam: 'TBD', awayLabel: 'Fixture TBA', dateISO: '2027-04-12T19:30:00+05:30', displayDate: 'Mar – May 2027', dayShort: 'TBA', timeIST: '7:30 PM IST', venueId: 'jaipur', minPrice: 800, maxPrice: 3500, priceTiers: IPL_EST_TIERS, priceIsEstimate: true, demand: 0.71, officialUrl: IPL_PORTAL_URL, fallbackPortalUrl: IPL_PORTAL_URL, statusNote: 'SMS Stadium Jaipur IPL 2027 tickets are not yet released.' },
  { id: 'ipl-27-lsg-home', tournament: 'ipl', formatLabel: 'T20', matchNumber: 9, stageLabel: 'LSG Home Venue · TBA', ticketStatus: 'coming_soon', ticketPartnerName: 'Official IPL Partner', homeTeam: 'LSG', awayTeam: 'TBD', awayLabel: 'Fixture TBA', dateISO: '2027-04-14T19:30:00+05:30', displayDate: 'Mar – May 2027', dayShort: 'TBA', timeIST: '7:30 PM IST', venueId: 'lucknow', minPrice: 800, maxPrice: 3500, priceTiers: IPL_EST_TIERS, priceIsEstimate: true, demand: 0.68, officialUrl: IPL_PORTAL_URL, fallbackPortalUrl: IPL_PORTAL_URL, statusNote: 'Ekana Stadium IPL 2027 tickets are not yet released.' },
  { id: 'ipl-27-pbks-home', tournament: 'ipl', formatLabel: 'T20', matchNumber: 10, stageLabel: 'PBKS Home Venue · TBA', ticketStatus: 'coming_soon', ticketPartnerName: 'Official IPL Partner', homeTeam: 'PBKS', awayTeam: 'TBD', awayLabel: 'Fixture TBA', dateISO: '2027-04-16T19:30:00+05:30', displayDate: 'Mar – May 2027', dayShort: 'TBA', timeIST: '7:30 PM IST', venueId: 'mullanpur', minPrice: 800, maxPrice: 3500, priceTiers: IPL_EST_TIERS, priceIsEstimate: true, demand: 0.65, officialUrl: IPL_PORTAL_URL, fallbackPortalUrl: IPL_PORTAL_URL, statusNote: 'Mullanpur IPL 2027 tickets are not yet released.' },
  { id: 'ipl-27-final', tournament: 'ipl', formatLabel: 'T20', matchNumber: 74, stageLabel: 'IPL Final · Venue TBA', isPlayoff: true, ticketStatus: 'coming_soon', ticketPartnerName: 'Official IPL Partner', homeTeam: 'TBD', awayTeam: 'TBD', homeLabel: 'Finalist 1', awayLabel: 'Finalist 2', dateISO: '2027-05-30T19:30:00+05:30', displayDate: 'Sun 30 May 2027 (Est.)', dayShort: '30 May', timeIST: '7:30 PM IST', venueId: 'ahmedabad', minPrice: 1500, maxPrice: 6000, priceTiers: IPL_FINAL_EST_TIERS, priceIsEstimate: true, demand: 0.9, officialUrl: IPL_PORTAL_URL, fallbackPortalUrl: IPL_PORTAL_URL, statusNote: 'IPL 2027 Grand Final venue & tickets will be confirmed by BCCI during the season.' },
];

export const ALL_MATCHES: CricketMatch[] = [...WPL_MATCHES, ...INDIA_MATCHES, ...IPL_MATCHES];

export const TOURNAMENTS: Array<{
  id: TournamentId;
  label: string;
  shortLabel: string;
  subtitle: string;
  count: number;
  liveCount: number;
}> = [
  {
    id: 'wpl',
    label: 'WPL 2027',
    shortLabel: 'WPL',
    subtitle: 'Jan 14 – Feb 7 · Tickets Live',
    count: WPL_MATCHES.length,
    liveCount: WPL_MATCHES.length,
  },
  {
    id: 'india',
    label: 'Team India',
    shortLabel: 'India',
    subtitle: 'Jan – Mar 2027 · Home Season',
    count: INDIA_MATCHES.length,
    liveCount: INDIA_MATCHES.filter((m) => m.ticketStatus === 'live').length,
  },
  {
    id: 'ipl',
    label: 'IPL 2027',
    shortLabel: 'IPL',
    subtitle: 'Mar 27 – May 30 · Notify Me',
    count: IPL_MATCHES.length,
    liveCount: IPL_MATCHES.filter((m) => m.ticketStatus === 'live').length,
  },
];

export interface BlockConfig {
  id: string;
  label: string;
  tier: 'Lower' | 'Upper';
  standId: string;
  angleIndex: number;
  rowStart: number;
  rows: number;
  seatsPerRow: number;
  price: number;
  gate: string;
}

export interface StandConfig {
  id: string;
  name: string;
  shortName: string;
  gate: string;
  tierLabel: string;
  startAngle: number;
  endAngle: number;
  priceMin: number;
  priceMax: number;
  category: 'General' | 'Premium' | 'Hospitality' | 'Pavilion';
  blocks: BlockConfig[];
}

export interface SeatData {
  id: string;
  standId: string;
  blockId: string;
  row: number;
  seatNumber: number;
  localRowIndex: number;
  localSeatIndex: number;
  price: number;
  status: 'available' | 'taken';
  worldX: number;
  worldY: number;
  worldZ: number;
  facingYaw: number;
  facingPitch: number;
}

export function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h) + 1;
}

export function getVenueStands(venueId: VenueId, match: CricketMatch): StandConfig[] {
  const venue = VENUES[venueId];
  const list = venue.standsMeta;
  const standSpan = (Math.PI * 2) / list.length;
  const gap = 0.045;
  const [genU, genL, premU, premL, pavU, pavL, hospU, hospL] = match.priceTiers;

  return list.map((meta, idx) => {
    const startAngle = -Math.PI / 2 - standSpan / 2 + idx * standSpan + gap / 2;
    const endAngle = startAngle + standSpan - gap;

    const upperPrice =
      meta.category === 'Hospitality'
        ? hospU
        : meta.category === 'Pavilion'
        ? pavU
        : meta.category === 'Premium'
        ? premU
        : genU;
    const lowerPrice =
      meta.category === 'Hospitality'
        ? hospL
        : meta.category === 'Pavilion'
        ? pavL
        : meta.category === 'Premium'
        ? premL
        : genL;

    const blocks: BlockConfig[] = [];
    const upperCodes = ['201', '202', '203'];
    const lowerCodes = ['101', '102', '103'];

    upperCodes.forEach((code, bIdx) => {
      blocks.push({
        id: `${meta.prefix}-${idx}-U-${code}`,
        label: `Block ${meta.prefix}-${code}`,
        tier: 'Upper',
        standId: `${venueId}-s${idx}`,
        angleIndex: bIdx,
        rowStart: 1,
        rows: 7,
        seatsPerRow: 14,
        price: upperPrice,
        gate: meta.gate,
      });
    });

    lowerCodes.forEach((code, bIdx) => {
      blocks.push({
        id: `${meta.prefix}-${idx}-L-${code}`,
        label: `Block ${meta.prefix}-${code}`,
        tier: 'Lower',
        standId: `${venueId}-s${idx}`,
        angleIndex: bIdx,
        rowStart: 8,
        rows: 7,
        seatsPerRow: 14,
        price: lowerPrice,
        gate: meta.gate,
      });
    });

    return {
      id: `${venueId}-s${idx}`,
      name: meta.name,
      shortName: meta.shortName,
      gate: meta.gate,
      tierLabel: meta.tierLabel,
      startAngle,
      endAngle,
      priceMin: Math.min(upperPrice, lowerPrice),
      priceMax: Math.max(upperPrice, lowerPrice),
      category: meta.category,
      blocks,
    };
  });
}

export const STADIUM_METRICS = {
  fieldRadiusX: 31,
  fieldRadiusZ: 27,
  boundaryRx: 27.2,
  boundaryRz: 23.6,
  lowerInnerRx: 32.5,
  lowerInnerRz: 28.5,
  lowerOuterRx: 41.2,
  lowerOuterRz: 36.8,
  lowerBaseY: 1.5,
  lowerTopY: 8.4,
  upperInnerRx: 41.8,
  upperInnerRz: 37.4,
  upperOuterRx: 50.6,
  upperOuterRz: 45.8,
  upperBaseY: 9.8,
  upperTopY: 17.6,
};

export function computeSeatGridForBlock(
  stand: StandConfig,
  block: BlockConfig,
  match: CricketMatch
): SeatData[] {
  const rand = seededRandom(hashString(`${match.id}-${block.id}`));
  const seats: SeatData[] = [];

  const isLower = block.tier === 'Lower';
  const rInX = isLower ? STADIUM_METRICS.lowerInnerRx : STADIUM_METRICS.upperInnerRx;
  const rInZ = isLower ? STADIUM_METRICS.lowerInnerRz : STADIUM_METRICS.upperInnerRz;
  const rOutX = isLower ? STADIUM_METRICS.lowerOuterRx : STADIUM_METRICS.upperOuterRx;
  const rOutZ = isLower ? STADIUM_METRICS.lowerOuterRz : STADIUM_METRICS.upperOuterRz;
  const baseY = isLower ? STADIUM_METRICS.lowerBaseY : STADIUM_METRICS.upperBaseY;
  const topY = isLower ? STADIUM_METRICS.lowerTopY : STADIUM_METRICS.upperTopY;

  const standAngleSpan = stand.endAngle - stand.startAngle;
  const blockMargin = 0.025;
  const blockSpan = (standAngleSpan - blockMargin * 4) / 3;
  const bStart = stand.startAngle + blockMargin + block.angleIndex * (blockSpan + blockMargin);
  const bEnd = bStart + blockSpan;

  const demandBoost = block.angleIndex === 1 ? 0.1 : -0.04;
  const takenProb = Math.min(0.88, Math.max(0.18, match.demand + demandBoost));

  for (let r = 0; r < block.rows; r++) {
    const t = (r + 0.5) / block.rows;
    const rx = rInX + (rOutX - rInX) * t;
    const rz = rInZ + (rOutZ - rInZ) * t;
    const y = baseY + (topY - baseY) * t + 0.35;

    let clusterTaken = false;
    for (let s = 0; s < block.seatsPerRow; s++) {
      const st = (s + 0.5) / block.seatsPerRow;
      const angle = bStart + (bEnd - bStart) * st;
      const x = Math.cos(angle) * rx;
      const z = Math.sin(angle) * rz;
      const facingYaw = Math.atan2(-x, -z);

      const roll = rand();
      let isTaken = roll < takenProb;
      if (s % 2 === 1 && clusterTaken && rand() < 0.72) isTaken = true;
      else if (s % 2 === 1 && !clusterTaken && rand() < 0.65) isTaken = false;
      clusterTaken = isTaken;

      if (block.angleIndex === 1 && r === 2 && (s === 6 || s === 7)) {
        isTaken = false;
      }

      seats.push({
        id: `${block.id}-R${r + 1}-S${s + 1}`,
        standId: stand.id,
        blockId: block.id,
        row: r + 1,
        seatNumber: s + 1,
        localRowIndex: r,
        localSeatIndex: s,
        price: block.price,
        status: isTaken ? 'taken' : 'available',
        worldX: x,
        worldY: y,
        worldZ: z,
        facingYaw,
        facingPitch: -0.18,
      });
    }
  }

  return seats;
}

export function buildOfficialRedirectUrl(
  match: CricketMatch,
  _stand: StandConfig,
  _block: BlockConfig,
  _seats: SeatData[],
  _bookingRef: string
): string {
  // Always return the clean direct match booking page URL so external SPA routers
  // never bounce back to the homepage due to unrecognized query parameters.
  return match.officialUrl;
}

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export interface SavedAlert {
  id: string;
  matchId: string;
  matchTitle: string;
  venueName: string;
  dateText: string;
  contact: string;
  preferredStand?: string;
  createdAt: string;
}

export interface SavedPass {
  bookingRef: string;
  matchId: string;
  matchTitle: string;
  venueName: string;
  dateText: string;
  standName: string;
  blockLabel: string;
  seatsText: string;
  totalPrice: number;
  redirectUrl: string;
  createdAt: string;
}
