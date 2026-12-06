'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  User,
  Home,
  MapPin,
  ImagePlus,
  FileCheck2,
  ArrowRight,
  ArrowLeft,
  Trash2,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { AREA_UNITS, LISTING_TYPES } from '@/lib/constants';
import { trackGaEvent } from '@/lib/analytics';
import { isValidBhadohiPin, isValidIndianMobile, isBhadohiLocationText } from '@/lib/validators';
import type { PublicLocation, PublicPropertyCategory } from '@/lib/marketplace-queries';

interface SellPropertyWizardProps {
  userId: string;
  initialProfile: {
    fullName: string;
    phone: string;
    email: string;
  };
  categories: PublicPropertyCategory[];
  locations: PublicLocation[];
  agreement: {
    id: string;
    version: string;
    title: string;
    summary: string;
    full_terms: string;
    default_commission_terms: string;
  };
}

interface UploadedImageItem {
  storage_path: string;
  public_url: string;
  name: string;
}

interface UploadedDocItem {
  document_type: string;
  file_name: string;
  storage_path: string;
}

export default function SellPropertyWizard({
  userId,
  initialProfile,
  categories,
  locations,
  agreement,
}: SellPropertyWizardProps) {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Step 1: Seller Info & Agreement Consent
  const [sellerName, setSellerName] = useState(initialProfile.fullName);
  const [sellerMobile, setSellerMobile] = useState(initialProfile.phone);
  const [sellerEmail, setSellerEmail] = useState(initialProfile.email);
  const [consentAccepted, setConsentAccepted] = useState(false);

  // Step 2: Property Info & Adaptive Fields
  const [title, setTitle] = useState('');
  const [categoryId, setCategoryId] = useState(categories[0]?.id || '');
  const [listingType, setListingType] = useState<'sale' | 'rent' | 'lease'>('sale');
  const [description, setDescription] = useState('');
  const [areaValue, setAreaValue] = useState('');
  const [areaUnit, setAreaUnit] = useState<string>('Sq. Ft.');
  const [askingPrice, setAskingPrice] = useState('');

  // Adaptive feature fields
  const [bedrooms, setBedrooms] = useState('');
  const [bathrooms, setBathrooms] = useState('');
  const [floors, setFloors] = useState('');
  const [facing, setFacing] = useState('');
  const [roadWidth, setRoadWidth] = useState('');
  const [furnishing, setFurnishing] = useState('');
  const [boundaryWall, setBoundaryWall] = useState('Yes');
  const [electricity, setElectricity] = useState('Available');
  const [waterSupply, setWaterSupply] = useState('Available');
  const [securityDeposit, setSecurityDeposit] = useState('');

  // Step 3: Bhadohi-Only Location
  const [selectedLocId, setSelectedLocId] = useState('');
  const [locality, setLocality] = useState('');
  const [pinCode, setPinCode] = useState('221401');

  // Step 4: Images, Ownership Declaration & Private Verification Docs
  const [uploadedImages, setUploadedImages] = useState<UploadedImageItem[]>([]);
  const [uploadingImg, setUploadingImg] = useState(false);
  const [ownershipDeclaration, setOwnershipDeclaration] = useState(false);

  const [docType, setDocType] = useState('khatauni');
  const [uploadedDocs, setUploadedDocs] = useState<UploadedDocItem[]>([]);
  const [uploadingDoc, setUploadingDoc] = useState(false);

  const selectedCat = categories.find((c) => c.id === categoryId);
  const catSlug = selectedCat?.slug || '';

  function handleLocationSelect(locId: string) {
    setSelectedLocId(locId);
    const found = locations.find((l) => l.id === locId);
    if (found) {
      setLocality(found.locality_name);
      if (found.pin_code) setPinCode(found.pin_code);
    }
  }

  function validateStep(currentStep: number): string | null {
    if (currentStep === 1) {
      if (sellerName.trim().length < 2) return 'Please enter your full name.';
      if (!isValidIndianMobile(sellerMobile)) return 'Please enter a valid 10-digit Indian mobile number.';
      if (!consentAccepted) return 'You must accept the Seller Listing & Commission Agreement to proceed.';
    }
    if (currentStep === 2) {
      if (title.trim().length < 5) return 'Please enter a descriptive property title (at least 5 characters).';
      if (!categoryId) return 'Please select a property category.';
      if (description.trim().length < 15) return 'Please enter a property description (at least 15 characters).';
      if (!Number(areaValue) || Number(areaValue) <= 0) return 'Please enter a valid property area.';
      if (!Number(askingPrice) || Number(askingPrice) <= 0) return 'Please enter your expected original asking price.';
    }
    if (currentStep === 3) {
      if (locality.trim().length < 2) return 'Please choose or enter a Bhadohi locality or village.';
      if (!isBhadohiLocationText(locality)) return 'Only properties within Bhadohi district are accepted.';
      if (!isValidBhadohiPin(pinCode)) return 'Please enter a valid 6-digit Bhadohi district PIN code (e.g., 221401, 221304, 221303, 221402).';
    }
    return null;
  }

  function nextStep() {
    const err = validateStep(step);
    if (err) {
      setError(err);
      return;
    }
    setError('');
    setStep((s) => Math.min(4, s + 1));
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setError('');
    setUploadingImg(true);

    const supabase = createClient();
    const newlyUploaded: UploadedImageItem[] = [];

    try {
      for (const file of Array.from(files)) {
        if (!file.type.startsWith('image/')) {
          throw new Error(`"${file.name}" is not a valid image file.`);
        }
        if (file.size > 5 * 1024 * 1024) {
          throw new Error(`"${file.name}" exceeds the 5 MB image limit.`);
        }
        const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
        const path = `${userId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
        const { error: upErr } = await supabase.storage
          .from('property-images')
          .upload(path, file, { cacheControl: '3600', upsert: false });

        if (upErr) throw new Error(upErr.message);

        const { data: pub } = supabase.storage.from('property-images').getPublicUrl(path);
        newlyUploaded.push({
          storage_path: path,
          public_url: pub.publicUrl,
          name: file.name,
        });
      }
      setUploadedImages((prev) => [...prev, ...newlyUploaded]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploadingImg(false);
      e.target.value = '';
    }
  }

  async function removeImage(path: string) {
    const supabase = createClient();
    await supabase.storage.from('property-images').remove([path]);
    setUploadedImages((prev) => prev.filter((img) => img.storage_path !== path));
  }

  async function handleDocUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setError('');
    setUploadingDoc(true);

    const supabase = createClient();
    try {
      for (const file of Array.from(files)) {
        if (file.size > 10 * 1024 * 1024) {
          throw new Error(`"${file.name}" exceeds the 10 MB document limit.`);
        }
        const ext = file.name.split('.').pop()?.toLowerCase() || 'pdf';
        const path = `${userId}/docs/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
        const { error: upErr } = await supabase.storage
          .from('property-documents')
          .upload(path, file, { upsert: false });

        if (upErr) throw new Error(upErr.message);

        setUploadedDocs((prev) => [
          ...prev,
          { document_type: docType, file_name: file.name, storage_path: path },
        ]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Document upload failed.');
    } finally {
      setUploadingDoc(false);
      e.target.value = '';
    }
  }

  async function handleSubmitAll(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (uploadedImages.length === 0) {
      setError('Please upload at least one clear photo of your property.');
      return;
    }
    if (!ownershipDeclaration) {
      setError('Please confirm the ownership / lawful authorization declaration.');
      return;
    }

    const features: Record<string, unknown> = {
      electricity,
      water_supply: waterSupply,
    };
    if (facing) features.facing = facing;
    if (roadWidth) features.road_width = roadWidth;
    if (['residential-house', 'flat-apartment'].includes(catSlug)) {
      if (bedrooms) features.bedrooms = bedrooms;
      if (bathrooms) features.bathrooms = bathrooms;
      if (floors) features.floors = floors;
      if (furnishing) features.furnishing = furnishing;
    }
    if (['residential-land-plot', 'agricultural-land'].includes(catSlug)) {
      features.boundary_wall = boundaryWall;
    }
    if (listingType !== 'sale' && securityDeposit) {
      features.security_deposit = securityDeposit;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/properties/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          seller_full_name: sellerName,
          seller_mobile: sellerMobile,
          seller_email: sellerEmail,
          title,
          category_id: categoryId,
          listing_type: listingType,
          description,
          area_value: Number(areaValue),
          area_unit: areaUnit,
          original_asking_price: Number(askingPrice),
          state: 'Uttar Pradesh',
          district: 'Bhadohi',
          location_id: selectedLocId || null,
          locality: locality.trim(),
          pin_code: pinCode.trim(),
          public_location_summary: `${locality.trim()}, Bhadohi, Uttar Pradesh - ${pinCode.trim()}`,
          features,
          ownership_declaration_accepted: ownershipDeclaration,
          agreement_id: agreement.id,
          agreement_version: agreement.version,
          consent_accepted: consentAccepted,
          images: uploadedImages.map((img, i) => ({
            storage_path: img.storage_path,
            public_url: img.public_url,
            is_primary: i === 0,
          })),
          documents: uploadedDocs,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || 'Submission failed. Please check all fields and try again.');
        setSubmitting(false);
        return;
      }

      // Redirect ONLY after verified DB success
      trackGaEvent('property_submission_success', {
        listing_type: listingType,
        locality: locality.trim(),
      });
      router.push(
        `/property-submitted/?code=${encodeURIComponent(data.propertyCode)}&pid=${encodeURIComponent(data.propertyId)}`
      );
    } catch {
      setError('Network error during submission. Nothing was lost—please retry.');
      setSubmitting(false);
    }
  }

  const publicLocationPreview = locality
    ? `${locality.trim()}, Bhadohi, Uttar Pradesh - ${pinCode}`
    : 'Bhadohi, Uttar Pradesh';

  return (
    <div className="max-w-3xl mx-auto">
      {/* Progress Bar */}
      <div className="grid grid-cols-4 gap-2 mb-6">
        {[
          { n: 1, label: 'Seller & Terms', icon: User },
          { n: 2, label: 'Property Info', icon: Home },
          { n: 3, label: 'Bhadohi Location', icon: MapPin },
          { n: 4, label: 'Photos & Docs', icon: ImagePlus },
        ].map((item) => {
          const Icon = item.icon;
          const active = step === item.n;
          const done = step > item.n;
          return (
            <div
              key={item.n}
              className={`p-3 rounded-xl border text-center transition ${
                active
                  ? 'bg-[#123B68] text-white border-[#123B68]'
                  : done
                  ? 'bg-teal-50 text-[#168C91] border-teal-200'
                  : 'bg-white text-slate-400 border-slate-200'
              }`}
            >
              <Icon className="w-4 h-4 mx-auto mb-1" />
              <div className="text-[11px] font-bold">
                {item.n}. {item.label}
              </div>
            </div>
          );
        })}
      </div>

      <form
        onSubmit={handleSubmitAll}
        className="bg-white rounded-2xl border border-slate-200 shadow-lg p-6 sm:p-8 space-y-6"
      >
        {error && (
          <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* STEP 1: Seller Information & Terms */}
        {step === 1 && (
          <div className="space-y-4">
            <div>
              <h2 className="text-xl font-extrabold text-[#123B68]">Step 1: Seller Information &amp; Agreement</h2>
              <p className="text-xs text-slate-500">
                Your contact information stays strictly private and is never shown publicly to buyers.
              </p>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600">
              <strong>Seller Account ID:</strong> <span className="font-mono">{userId}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#123B68] mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={sellerName}
                  onChange={(e) => setSellerName(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#123B68] mb-1">Mobile Number (Mandatory) *</label>
                <input
                  type="tel"
                  required
                  value={sellerMobile}
                  onChange={(e) => setSellerMobile(e.target.value)}
                  placeholder="10-digit mobile number"
                  className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#123B68] mb-1">Email Address (Optional)</label>
              <input
                type="email"
                value={sellerEmail}
                onChange={(e) => setSellerEmail(e.target.value)}
                className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm"
              />
            </div>

            {/* Seller Agreement & Commission Terms */}
            <div className="p-4 rounded-xl bg-sky-50 border border-sky-200 space-y-2.5">
              <div className="flex items-center gap-2 text-sm font-extrabold text-[#123B68]">
                <ShieldCheck className="w-4 h-4 text-[#168C91]" />
                <span>{agreement.title} ({agreement.version})</span>
              </div>
              <p className="text-xs font-semibold text-[#168C91]">{agreement.summary}</p>
              <div className="max-h-36 overflow-y-auto bg-white p-3 rounded-lg border border-slate-200 text-xs text-slate-600 whitespace-pre-line leading-relaxed">
                {agreement.full_terms}
                {'\n\n'}
                <strong>Commercial Terms:</strong> {agreement.default_commission_terms}
              </div>
              <label className="flex items-start gap-2.5 pt-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={consentAccepted}
                  onChange={(e) => setConsentAccepted(e.target.checked)}
                  className="mt-1 w-4 h-4 accent-[#168C91]"
                />
                <span className="text-xs font-semibold text-[#123B68]">
                  I have read and accept the Property Bazaar Seller Listing Terms &amp; Commission Agreement. I understand there is zero listing fee and commission applies only if my deal is successfully finalized. *
                </span>
              </label>
            </div>
          </div>
        )}

        {/* STEP 2: Property Info & Adaptive Fields */}
        {step === 2 && (
          <div className="space-y-4">
            <div>
              <h2 className="text-xl font-extrabold text-[#123B68]">Step 2: Property Specifications</h2>
              <p className="text-xs text-slate-500">
                Provide accurate details. Fields adapt based on your selected property category and listing type.
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#123B68] mb-1">Property Title *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. 1200 Sq Ft East-Facing Residential Plot near Rajpura"
                className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#123B68] mb-1">Property Category *</label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full h-11 px-3 rounded-lg border border-slate-300 text-sm bg-white"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#123B68] mb-1">Listing Type *</label>
                <select
                  value={listingType}
                  onChange={(e) => setListingType(e.target.value as 'sale' | 'rent' | 'lease')}
                  className="w-full h-11 px-3 rounded-lg border border-slate-300 text-sm bg-white"
                >
                  {LISTING_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>{t.label}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#123B68] mb-1">Property Area *</label>
                <input
                  type="number"
                  step="0.01"
                  min="1"
                  required
                  value={areaValue}
                  onChange={(e) => setAreaValue(e.target.value)}
                  placeholder="e.g. 1200"
                  className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#123B68] mb-1">Area Unit *</label>
                <select
                  value={areaUnit}
                  onChange={(e) => setAreaUnit(e.target.value)}
                  className="w-full h-11 px-3 rounded-lg border border-slate-300 text-sm bg-white"
                >
                  {AREA_UNITS.map((u) => (
                    <option key={u} value={u}>{u}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#123B68] mb-1">
                  {listingType === 'sale' ? 'Expected Asking Price (₹) *' : 'Expected Monthly Rent / Lease (₹) *'}
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  value={askingPrice}
                  onChange={(e) => setAskingPrice(e.target.value)}
                  placeholder="e.g. 1800000"
                  className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm"
                />
              </div>
            </div>

            {/* Adaptive Fields */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="text-xs font-bold text-[#2785A8] uppercase">
                Additional Details for {selectedCat?.name || 'Property'} ({listingType.toUpperCase()})
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {['residential-house', 'flat-apartment'].includes(catSlug) && (
                  <>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">Bedrooms (BHK)</label>
                      <input type="text" value={bedrooms} onChange={(e) => setBedrooms(e.target.value)} placeholder="e.g. 3 BHK" className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm bg-white" />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">Bathrooms</label>
                      <input type="text" value={bathrooms} onChange={(e) => setBathrooms(e.target.value)} placeholder="e.g. 2" className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm bg-white" />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">Floor / Storey</label>
                      <input type="text" value={floors} onChange={(e) => setFloors(e.target.value)} placeholder="e.g. 2 Floors" className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm bg-white" />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">Furnishing</label>
                      <select value={furnishing} onChange={(e) => setFurnishing(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm bg-white">
                        <option value="">Select</option>
                        <option value="Unfurnished">Unfurnished</option>
                        <option value="Semi-Furnished">Semi-Furnished</option>
                        <option value="Fully Furnished">Fully Furnished</option>
                      </select>
                    </div>
                  </>
                )}

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Facing Direction</label>
                  <select value={facing} onChange={(e) => setFacing(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm bg-white">
                    <option value="">Select</option>
                    <option value="East">East</option>
                    <option value="West">West</option>
                    <option value="North">North</option>
                    <option value="South">South</option>
                    <option value="Corner">Corner</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Approach Road Width</label>
                  <input type="text" value={roadWidth} onChange={(e) => setRoadWidth(e.target.value)} placeholder="e.g. 25 Ft" className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm bg-white" />
                </div>

                {['residential-land-plot', 'agricultural-land'].includes(catSlug) && (
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">Boundary Wall</label>
                    <select value={boundaryWall} onChange={(e) => setBoundaryWall(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm bg-white">
                      <option value="Yes">Yes</option>
                      <option value="No">No</option>
                      <option value="Partial">Partial</option>
                    </select>
                  </div>
                )}

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Electricity</label>
                  <select value={electricity} onChange={(e) => setElectricity(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm bg-white">
                    <option value="Available">Available</option>
                    <option value="Nearby Pole">Nearby Pole</option>
                    <option value="Not Connected">Not Connected</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Water Supply</label>
                  <select value={waterSupply} onChange={(e) => setWaterSupply(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm bg-white">
                    <option value="Available">Available</option>
                    <option value="Borewell Ready">Borewell Ready</option>
                    <option value="Municipal Line">Municipal Line</option>
                  </select>
                </div>

                {listingType !== 'sale' && (
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">Security Deposit (₹)</label>
                    <input type="number" value={securityDeposit} onChange={(e) => setSecurityDeposit(e.target.value)} placeholder="e.g. 20000" className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm bg-white" />
                  </div>
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#123B68] mb-1">Property Description *</label>
              <textarea
                rows={4}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe nearby landmarks, schools, railway station distance, construction quality, or plot dimensions..."
                className="w-full p-3.5 rounded-lg border border-slate-300 text-sm"
              />
            </div>
          </div>
        )}

        {/* STEP 3: Bhadohi Location */}
        {step === 3 && (
          <div className="space-y-4">
            <div>
              <h2 className="text-xl font-extrabold text-[#123B68]">Step 3: Property Location (Bhadohi Only)</h2>
              <p className="text-xs text-slate-500">
                Property Bazaar currently accepts properties located exclusively within Bhadohi district, Uttar Pradesh.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#123B68] mb-1">State (Fixed)</label>
                <input type="text" value="Uttar Pradesh" disabled className="w-full h-11 px-3.5 rounded-lg border border-slate-200 bg-slate-100 text-slate-600 text-sm font-semibold" />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#123B68] mb-1">District (Fixed)</label>
                <input type="text" value="Bhadohi" disabled className="w-full h-11 px-3.5 rounded-lg border border-slate-200 bg-slate-100 text-slate-600 text-sm font-semibold" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#123B68] mb-1">Select Known Bhadohi Locality / Village</label>
              <select
                value={selectedLocId}
                onChange={(e) => handleLocationSelect(e.target.value)}
                className="w-full h-11 px-3 rounded-lg border border-slate-300 text-sm bg-white"
              >
                <option value="">-- Choose or enter custom Bhadohi locality below --</option>
                {locations.map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {loc.locality_name} ({loc.area_type}) - {loc.pin_code}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-[#123B68] mb-1">Locality / Village / Area Name *</label>
                <input
                  type="text"
                  required
                  value={locality}
                  onChange={(e) => setLocality(e.target.value)}
                  placeholder="e.g. Rajpura Phase 1, Gyanpur, Gopiganj..."
                  className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#123B68] mb-1">Bhadohi PIN Code *</label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={pinCode}
                  onChange={(e) => setPinCode(e.target.value)}
                  placeholder="e.g. 221401"
                  className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm"
                />
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-teal-50 border border-teal-200 text-xs">
              <span className="font-bold text-teal-900">Public Location Preview (visible to buyers): </span>
              <span className="text-[#123B68] font-semibold">{publicLocationPreview}</span>
            </div>
          </div>
        )}

        {/* STEP 4: Photos, Ownership Declaration & Private Verification Docs */}
        {step === 4 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-xl font-extrabold text-[#123B68]">Step 4: Photos, Ownership &amp; Verification</h2>
              <p className="text-xs text-slate-500">
                Upload clear property images. Optionally upload ownership papers privately for Admin review.
              </p>
            </div>

            {/* Public Property Images */}
            <div className="p-4 rounded-xl border border-slate-200 space-y-3">
              <label className="block text-sm font-bold text-[#123B68]">
                Property Photos (Multiple allowed, max 5 MB each) *
              </label>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                multiple
                onChange={handleImageUpload}
                disabled={uploadingImg}
                className="block w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-[#123B68] file:text-white hover:file:bg-[#2785A8]"
              />
              {uploadingImg && <p className="text-xs text-[#2785A8] font-semibold">Uploading images...</p>}

              {uploadedImages.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                  {uploadedImages.map((img, i) => (
                    <div key={img.storage_path} className="relative rounded-xl overflow-hidden border border-slate-200 h-24">
                      <img src={img.public_url} alt={img.name} className="w-full h-full object-cover" />
                      {i === 0 && (
                        <span className="absolute bottom-1 left-1 px-1.5 py-0.5 bg-[#123B68] text-white text-[9px] font-bold rounded">
                          Primary
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => removeImage(img.storage_path)}
                        className="absolute top-1 right-1 p-1 rounded-full bg-red-600 text-white"
                        title="Remove"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Private Verification Documents */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex items-center gap-2">
                <FileCheck2 className="w-4 h-4 text-[#168C91]" />
                <span className="text-sm font-bold text-[#123B68]">
                  Optional Ownership Documents (Private Admin Review Only)
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Files uploaded here are stored in a private encrypted bucket and are NEVER shown to buyers or public users.
              </p>

              <div className="flex flex-wrap gap-3 items-center">
                <select
                  value={docType}
                  onChange={(e) => setDocType(e.target.value)}
                  className="h-10 px-3 rounded-lg border border-slate-300 text-xs bg-white"
                >
                  <option value="khatauni">Khatauni / Land Record</option>
                  <option value="registry_deed">Sale / Registry Deed</option>
                  <option value="map_layout">Site Map / Layout</option>
                  <option value="id_proof">Owner ID Proof</option>
                  <option value="other">Other Document</option>
                </select>

                <input
                  type="file"
                  accept="application/pdf,image/jpeg,image/png,image/webp"
                  multiple
                  onChange={handleDocUpload}
                  disabled={uploadingDoc}
                  className="text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-[#168C91] file:text-white"
                />
              </div>
              {uploadingDoc && <p className="text-xs text-[#168C91]">Uploading private document...</p>}

              {uploadedDocs.length > 0 && (
                <ul className="space-y-1 text-xs text-slate-700 pt-1">
                  {uploadedDocs.map((d) => (
                    <li key={d.storage_path} className="flex items-center justify-between bg-white px-3 py-1.5 rounded-lg border border-slate-200">
                      <span>📄 {d.file_name} ({d.document_type})</span>
                      <span className="text-emerald-700 font-semibold">Uploaded Privately</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Ownership Declaration */}
            <label className="flex items-start gap-2.5 p-4 rounded-xl bg-amber-50 border border-amber-200 cursor-pointer">
              <input
                type="checkbox"
                checked={ownershipDeclaration}
                onChange={(e) => setOwnershipDeclaration(e.target.checked)}
                className="mt-1 w-4 h-4 accent-[#123B68]"
              />
              <span className="text-xs font-semibold text-slate-800 leading-relaxed">
                <strong>Ownership Declaration:</strong> I declare that I am the lawful owner (or legally authorized representative) of this property located in Bhadohi, Uttar Pradesh, and all information and images provided are genuine. I understand my listing will remain Pending until approved by the APR Admin team. *
              </span>
            </label>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-200">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => {
                setError('');
                setStep((s) => s - 1);
              }}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-[#123B68] hover:bg-slate-50"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>
          ) : (
            <div />
          )}

          {step < 4 ? (
            <button
              type="button"
              onClick={nextStep}
              className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-xl bg-[#123B68] hover:bg-[#2785A8] text-white text-sm font-bold transition"
            >
              <span>Next Step</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={submitting || uploadingImg || uploadingDoc}
              className="px-7 py-3 rounded-xl bg-[#168C91] hover:bg-[#123B68] text-white text-sm font-extrabold transition disabled:opacity-60 shadow"
            >
              {submitting ? 'Submitting Property...' : 'Submit Property for Approval'}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
