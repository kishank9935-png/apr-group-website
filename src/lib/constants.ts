export const BRAND_COLORS = {
  primaryNavy: '#123B68',
  oceanBlue: '#2785A8',
  teal: '#168C91',
  sageTeal: '#43877D',
} as const;

export const SITE_CONFIG = {
  companyName: 'APR GROUP OF COMPANY',
  marketplaceName: 'Property Bazaar',
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || 'https://aprgroupbhadohi.com',
  phone: '+91 63921 99296',
  whatsappPhone: '916392199296',
  address: 'Siddhi Vinayak Colony, Rajpura Phase 1, Bhadohi, Uttar Pradesh 221401',
  googleMapsUrl: 'https://maps.app.goo.gl/owrQCi8ETdcdfo9V7',
  googleReviewUrl: 'https://g.page/r/CUNndIdTFafPEBM/review',
  operatingState: 'Uttar Pradesh',
  operatingDistrict: 'Bhadohi',
} as const;

export const AREA_UNITS = [
  'Sq. Ft.',
  'Sq. Yard',
  'Sq. Meter',
  'Acre',
  'Bigha',
  'Biswa',
] as const;

export type AreaUnit = (typeof AREA_UNITS)[number];

export const AREA_UNIT_TO_SQFT: Record<AreaUnit, number> = {
  'Sq. Ft.': 1,
  'Sq. Yard': 9,
  'Sq. Meter': 10.7639,
  Acre: 43560,
  Bigha: 27225,
  Biswa: 1361.25,
};

export const LISTING_TYPES = [
  { value: 'sale', label: 'For Sale' },
  { value: 'rent', label: 'For Rent' },
  { value: 'lease', label: 'For Lease' },
] as const;

export type ListingType = 'sale' | 'rent' | 'lease';

export const PROPERTY_STATUSES = [
  'pending',
  'approved',
  'rejected',
  'on_hold',
  'sold',
  'rented',
  'unavailable',
  'deleted',
] as const;

export type PropertyStatus = (typeof PROPERTY_STATUSES)[number];

export const ENQUIRY_STATUSES = [
  { value: 'new', label: 'New' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'follow_up', label: 'Follow-up' },
  { value: 'site_visit_scheduled', label: 'Site Visit Scheduled' },
  { value: 'negotiation', label: 'Negotiation' },
  { value: 'deal_closed', label: 'Deal Closed' },
  { value: 'not_interested', label: 'Not Interested' },
] as const;

export const BHADOHI_PIN_PREFIXES = ['2213', '2214'];

// APR Group Company-Owned Projects (Preserved from original APR website)
export const APR_COMPANY_PROJECTS = [
  {
    id: 'rajpura-phase-1',
    href: '/projects/rajpura-phase-1/',
    name: 'Rajpura Phase 1 (Siddhi Vinayak Colony)',
    shortName: 'Rajpura Phase 1',
    location: 'Siddhi Vinayak Colony, Rajpura, Bhadohi',
    rate: 2500,
    badge: 'Flagship & Prime',
    badgeClass: 'hot',
    category: 'premium',
    roadWidth: '30 Ft Wide Pitched Road',
    electricity: 'Installed (Transformer & Poles Ready)',
    water: 'Groundwater / Pipeline Connection Available',
    registry: 'Immediate Registry & Mutation (Dakhil Kharij)',
    highlights: [
      'Close to Bhadohi Railway Station (approx. 3.5 KM)',
      'Gated community ambience in Siddhi Vinayak Colony',
      'Direct connectivity to Main Rajpura Highway',
      'Highest capital appreciation and rental yield in Bhadohi',
    ],
    description:
      'Our most prestigious residential development in Siddhi Vinayak Colony, Rajpura Phase 1. Features wide pitched roads, rapid home construction, and prime urban convenience.',
  },
  {
    id: 'kanshraipur',
    href: '/projects/kanshraipur/',
    name: 'Kanshraipur Township Project',
    shortName: 'Kanshraipur',
    location: 'Kanshraipur, Near Bhadohi City Link',
    rate: 2300,
    badge: 'High Appreciation',
    badgeClass: 'hot',
    category: 'premium',
    roadWidth: '25 Ft Internal Roads',
    electricity: 'Pole Line & Supply Ready',
    water: 'Groundwater Ready',
    registry: 'Immediate Registry Available',
    highlights: [
      'Near the Bhadohi-Gyanpur 4-lane Highway link',
      'Ideal for immediate private residence construction',
      'Surrounded by upscale residential developments',
      '100% Freehold Land with Clear Title Deeds',
    ],
    description:
      'A premium planned plotting project in Kanshraipur. An emerging residential hotspot with clean surroundings, wide avenues, and quick access to top schools and markets.',
  },
  {
    id: 'ugapur',
    href: '/projects/ugapur-bhadohi/',
    name: 'Ugapur Greens Plotting',
    shortName: 'Ugapur, Bhadohi',
    location: 'Ugapur Main Road, Bhadohi',
    rate: 1300,
    badge: 'Best Value',
    badgeClass: '',
    category: 'budget',
    roadWidth: '25 Ft Wide Road Network',
    electricity: 'Electrified Sector',
    water: 'Submersible Ready',
    registry: 'Immediate Registry Available',
    highlights: [
      'Smooth connectivity to Carpet City Bhadohi',
      'Tranquil green environment with pollution-free living',
      'Attractive, affordable entry price for families & first-time buyers',
      'Exceptional long-term capital appreciation',
    ],
    description:
      'Ugapur Greens offers peaceful residential living with excellent road connectivity at very attractive rates. Designed with spacious internal lanes and demarcated boundaries.',
  },
  {
    id: 'chauri-bazar',
    href: '/projects/chauri-bazar/',
    name: 'Chauri Bazar Commercial & Residential',
    shortName: 'Chauri Bazar',
    location: 'Chauri Bazar, Bhadohi Highway',
    rate: 1300,
    badge: 'Commercial & Living',
    badgeClass: 'budget',
    category: 'budget',
    roadWidth: '30 Ft Main & 22 Ft Internal Roads',
    electricity: 'Line Connected',
    water: 'Available',
    registry: 'Immediate Registry Available',
    highlights: [
      'Walking distance to Chauri Railway Station and local market',
      'Commercial road frontage and peaceful inner residential plots',
      'High daily transit flow and public transport connectivity',
      'Ideal for mixed-use shop-cum-residence construction',
    ],
    description:
      'Chauri Bazar is one of the busiest commercial corridors in Bhadohi district. Plots here are ideally suited for both business establishments and convenient residential living.',
  },
  {
    id: 'parjapatpur',
    href: '/projects/parjapatpur-bhadohi/',
    name: 'Parjapatpur City Extension',
    shortName: 'Parjapatpur, Bhadohi',
    location: 'Parjapatpur, Bhadohi',
    rate: 1200,
    badge: 'Fast Developing',
    badgeClass: 'budget',
    category: 'budget',
    roadWidth: '22 Ft Wide Internal Roads',
    electricity: 'Connected',
    water: 'Available',
    registry: 'Immediate Registry Available',
    highlights: [
      'Rapidly expanding residential layout near the town',
      'Highly economical per-square-foot pricing',
      'Clear legal documentation and transparent freehold ownership',
      'Excellent option for safe, high-return land investment',
    ],
    description:
      'Parjapatpur provides outstanding value for home builders and investors seeking steady land appreciation at an unbeatable per-square-foot rate.',
  },
  {
    id: 'gosai-bazar',
    href: '/projects/gosai-bazar-gyanpur/',
    name: 'Gosai Bazar Enclave (Gyanpur)',
    shortName: 'Gosai Bazar, Gyanpur',
    location: 'Gosai Bazar, Near Gyanpur District HQ',
    rate: 1000,
    badge: 'Most Affordable',
    badgeClass: 'budget',
    category: 'gyanpur',
    roadWidth: '25 Ft Wide Road',
    electricity: 'Electric Poles Erected',
    water: 'Available',
    registry: 'Immediate Registry Available',
    highlights: [
      'Only ₹1,000 / Sq. Ft. — Lowest Entry Rate in the District',
      'Close to Gyanpur District Administrative Headquarters',
      'Colleges, district courts, and healthcare facilities nearby',
      'High return potential as Gyanpur corridor expands',
    ],
    description:
      'Located in the prominent Gosai Bazar zone near Gyanpur, this project offers the most affordable entry rate in the district without compromising on connectivity or legal security.',
  },
] as const;

export function formatINR(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || Number.isNaN(Number(amount))) {
    return 'Price on Request';
  }
  return '₹' + Math.round(Number(amount)).toLocaleString('en-IN');
}

export function formatShortINR(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || Number.isNaN(Number(amount))) {
    return 'On Request';
  }
  const n = Number(amount);
  if (n >= 10000000) return `₹${(n / 10000000).toFixed(2)} Cr`;
  if (n >= 100000) return `₹${(n / 100000).toFixed(2)} Lakh`;
  return '₹' + Math.round(n).toLocaleString('en-IN');
}
