import { AREA_UNITS, LISTING_TYPES } from './constants';

export function isValidIndianMobile(phone: string): boolean {
  const cleaned = phone.replace(/[\s\-+]/g, '').replace(/^91/, '');
  return /^[6-9]\d{9}$/.test(cleaned);
}

export function normalizePhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  return digits;
}

export function isValidBhadohiPin(pin: string): boolean {
  const trimmed = pin.trim();
  // Bhadohi (Sant Ravidas Nagar) PIN codes are 2213xx and 2214xx
  return /^221[34]\d{2}$/.test(trimmed);
}

export function isBhadohiLocationText(text: string): boolean {
  const lower = text.toLowerCase();
  const forbiddenDistricts = [
    'varanasi',
    'banaras',
    'kashi',
    'allahabad',
    'prayagraj',
    'mirzapur',
    'jaunpur',
    'lucknow',
    'kanpur',
    'delhi',
    'noida',
    'gurgaon',
    'mumbai',
    'bihar',
    'madhya pradesh',
  ];
  return !forbiddenDistricts.some((d) => lower.includes(d));
}

export function sanitizeText(input: unknown, maxLen = 2000): string {
  if (typeof input !== 'string') return '';
  return input.trim().slice(0, maxLen);
}

export interface PropertySubmissionInput {
  seller_full_name: string;
  seller_mobile: string;
  seller_email?: string;
  title: string;
  category_id: string;
  listing_type: string;
  description: string;
  area_value: number;
  area_unit: string;
  original_asking_price: number;
  state: string;
  district: string;
  location_id?: string | null;
  locality: string;
  pin_code: string;
  public_location_summary: string;
  features: Record<string, unknown>;
  ownership_declaration_accepted: boolean;
  agreement_id: string;
  agreement_version: string;
  consent_accepted: boolean;
}

export function validatePropertySubmission(input: PropertySubmissionInput): string | null {
  if (!input.seller_full_name || input.seller_full_name.trim().length < 2) {
    return 'Full name is required.';
  }
  if (!isValidIndianMobile(input.seller_mobile)) {
    return 'Please enter a valid 10-digit Indian mobile number.';
  }
  if (!input.consent_accepted) {
    return 'You must accept the Property Bazaar Seller Listing & Commission Agreement.';
  }
  if (!input.ownership_declaration_accepted) {
    return 'You must confirm the ownership / legal authorization declaration.';
  }
  if (!input.title || input.title.trim().length < 5) {
    return 'Property title must be at least 5 characters.';
  }
  if (!input.category_id) {
    return 'Please select a property category.';
  }
  if (!LISTING_TYPES.some((t) => t.value === input.listing_type)) {
    return 'Please select a valid listing type (Sale, Rent, or Lease).';
  }
  if (!input.description || input.description.trim().length < 15) {
    return 'Please provide a descriptive summary (at least 15 characters).';
  }
  if (!Number.isFinite(Number(input.area_value)) || Number(input.area_value) <= 0) {
    return 'Property area must be greater than zero.';
  }
  if (!AREA_UNITS.includes(input.area_unit as (typeof AREA_UNITS)[number])) {
    return 'Please select a valid area unit.';
  }
  if (!Number.isFinite(Number(input.original_asking_price)) || Number(input.original_asking_price) <= 0) {
    return 'Expected asking price must be greater than zero.';
  }
  if (input.state !== 'Uttar Pradesh' || input.district !== 'Bhadohi') {
    return 'Property Bazaar currently accepts listings exclusively in Bhadohi, Uttar Pradesh.';
  }
  if (!input.locality || input.locality.trim().length < 2) {
    return 'Please enter or select a Bhadohi locality or village.';
  }
  if (!isBhadohiLocationText(input.locality) || !isBhadohiLocationText(input.public_location_summary)) {
    return 'Only properties located inside Bhadohi district are permitted at this time.';
  }
  if (!isValidBhadohiPin(input.pin_code)) {
    return 'Please enter a valid 6-digit Bhadohi district PIN code (e.g., 221401, 221304, 221303, 221402).';
  }
  return null;
}
