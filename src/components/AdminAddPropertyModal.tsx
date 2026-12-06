'use client';

import React, { useState } from 'react';
import { X, Upload, PlusCircle } from 'lucide-react';
import { AREA_UNITS, LISTING_TYPES } from '@/lib/constants';
import { createClient } from '@/lib/supabase/client';

interface AdminAddPropertyModalProps {
  open: boolean;
  categories: Array<Record<string, unknown>>;
  locations: Array<Record<string, unknown>>;
  onClose: () => void;
  onCreate: (payload: {
    property: Record<string, unknown>;
    images: Array<{ storage_path: string; public_url: string }>;
  }) => Promise<void>;
}

export default function AdminAddPropertyModal({
  open,
  categories,
  locations,
  onClose,
  onCreate,
}: AdminAddPropertyModalProps) {
  const [title, setTitle] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [listingType, setListingType] = useState('sale');
  const [locality, setLocality] = useState('');
  const [pinCode, setPinCode] = useState('221401');
  const [locationSummary, setLocationSummary] = useState('');
  const [areaValue, setAreaValue] = useState('');
  const [areaUnit, setAreaUnit] = useState('Sq. Ft.');
  const [askingPrice, setAskingPrice] = useState('');
  const [updatedPrice, setUpdatedPrice] = useState('');
  const [status, setStatus] = useState('approved');
  const [ownershipType, setOwnershipType] = useState<'apr_owned' | 'third_party'>('apr_owned');
  const [isFeatured, setIsFeatured] = useState(false);
  const [isAprVerified, setIsAprVerified] = useState(true);
  const [description, setDescription] = useState('');
  const [sellerName, setSellerName] = useState('APR Group Official');
  const [sellerMobile, setSellerMobile] = useState('6392199296');
  const [uploadedImages, setUploadedImages] = useState<Array<{ storage_path: string; public_url: string }>>([]);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  if (!open) return null;

  async function handleImageFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploading(true);
    setError('');
    try {
      const supabase = createClient();
      const { data: userData } = await supabase.auth.getUser();
      const uid = userData?.user?.id || 'admin';
      const added: Array<{ storage_path: string; public_url: string }> = [];

      for (let i = 0; i < files.length; i++) {
        const f = files[i];
        const ext = (f.name.split('.').pop() || 'jpg').toLowerCase();
        const path = `${uid}/admin-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
        const { error: upErr } = await supabase.storage
          .from('property-images')
          .upload(path, f, { cacheControl: '3600', upsert: false });
        if (upErr) throw new Error(upErr.message);
        const { data: pub } = supabase.storage.from('property-images').getPublicUrl(path);
        added.push({ storage_path: path, public_url: pub.publicUrl });
      }
      setUploadedImages((prev) => [...prev, ...added]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Image upload failed');
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    const matchedLoc = locations.find(
      (l) => String(l.locality_name).toLowerCase() === locality.trim().toLowerCase()
    );
    const chosenCat = categoryId || (categories[0] ? String(categories[0].id) : '');
    if (!chosenCat) {
      setError('Please select a property category.');
      return;
    }

    setSaving(true);
    try {
      await onCreate({
        property: {
          title: title.trim(),
          category_id: chosenCat,
          listing_type: listingType,
          locality: locality.trim(),
          pin_code: pinCode.trim() || '221401',
          location_id: matchedLoc ? matchedLoc.id : null,
          public_location_summary:
            locationSummary.trim() || `${locality.trim()}, Bhadohi, Uttar Pradesh - ${pinCode.trim() || '221401'}`,
          area_value: Number(areaValue),
          area_unit: areaUnit,
          original_asking_price: Number(askingPrice),
          public_price: updatedPrice.trim() ? Number(updatedPrice) : null,
          status,
          ownership_type: ownershipType,
          is_featured: isFeatured,
          is_apr_verified: isAprVerified,
          description: description.trim(),
          seller_full_name: sellerName.trim(),
          seller_mobile: sellerMobile.trim(),
        },
        images: uploadedImages,
      });

      setTitle('');
      setAreaValue('');
      setAskingPrice('');
      setUpdatedPrice('');
      setDescription('');
      setLocationSummary('');
      setUploadedImages([]);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create property');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-lg font-extrabold text-[#123B68]">Add Property Directly (Admin)</h2>
            <p className="text-xs text-slate-500">
              Create and publish a listing directly in Property Bazaar without a seller submission.
            </p>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div>
            <label className="block font-bold text-[#123B68] mb-1">Property Title *</label>
            <input
              type="text"
              required
              minLength={4}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Residential Corner Plot near Station Road, Bhadohi"
              className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-bold text-[#123B68] mb-1">Property Type *</label>
              <select
                value={categoryId || (categories[0] ? String(categories[0].id) : '')}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white"
              >
                {categories.map((c) => (
                  <option key={String(c.id)} value={String(c.id)}>
                    {String(c.name)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-bold text-[#123B68] mb-1">Listing Type *</label>
              <select
                value={listingType}
                onChange={(e) => setListingType(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white"
              >
                {LISTING_TYPES.map((lt) => (
                  <option key={lt.value} value={lt.value}>
                    {lt.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-bold text-[#123B68] mb-1">Publish Status *</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white"
              >
                <option value="approved">Available (Publish Live)</option>
                <option value="pending">Unpublished (Draft / Pending)</option>
                <option value="on_hold">On Hold (Hidden)</option>
                <option value="sold">Sold</option>
                <option value="rented">Rented</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block font-bold text-[#123B68] mb-1">Bhadohi Location / Locality *</label>
              <input
                type="text"
                required
                list="admin-add-locs"
                value={locality}
                onChange={(e) => {
                  setLocality(e.target.value);
                  const found = locations.find(
                    (l) => String(l.locality_name).toLowerCase() === e.target.value.trim().toLowerCase()
                  );
                  if (found?.pin_code) setPinCode(String(found.pin_code));
                }}
                placeholder="Select or enter Bhadohi locality"
                className="w-full h-10 px-3 rounded-lg border border-slate-300"
              />
              <datalist id="admin-add-locs">
                {locations.map((l) => (
                  <option key={String(l.id)} value={String(l.locality_name)} />
                ))}
              </datalist>
            </div>
            <div>
              <label className="block font-bold text-[#123B68] mb-1">PIN Code *</label>
              <input
                type="text"
                maxLength={6}
                required
                value={pinCode}
                onChange={(e) => setPinCode(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-300"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-[#123B68] mb-1">Plot Size / Area *</label>
              <input
                type="number"
                step="0.01"
                min="1"
                required
                value={areaValue}
                onChange={(e) => setAreaValue(e.target.value)}
                placeholder="e.g. 1200"
                className="w-full h-10 px-3 rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label className="block font-bold text-[#123B68] mb-1">Area Unit *</label>
              <select
                value={areaUnit}
                onChange={(e) => setAreaUnit(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white"
              >
                {AREA_UNITS.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-xl bg-sky-50 border border-sky-200">
            <div>
              <label className="block font-bold text-amber-900 mb-1">Seller Asking Price (₹) *</label>
              <input
                type="number"
                min="1"
                required
                value={askingPrice}
                onChange={(e) => setAskingPrice(e.target.value)}
                placeholder="Original asking amount"
                className="w-full h-10 px-3 rounded-lg border border-amber-300 bg-white text-sm"
              />
            </div>
            <div>
              <label className="block font-bold text-[#168C91] mb-1">Admin Updated Price (₹)</label>
              <input
                type="number"
                min="1"
                value={updatedPrice}
                onChange={(e) => setUpdatedPrice(e.target.value)}
                placeholder="Leave blank to use Asking Price"
                className="w-full h-10 px-3 rounded-lg border border-teal-300 bg-white text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-bold text-slate-600 mb-1">Ownership Type</label>
              <select
                value={ownershipType}
                onChange={(e) => setOwnershipType(e.target.value as 'apr_owned' | 'third_party')}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white"
              >
                <option value="apr_owned">APR Group Owned</option>
                <option value="third_party">Third-Party (Admin Listed)</option>
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-600 mb-1">Internal Contact Name</label>
              <input
                type="text"
                value={sellerName}
                onChange={(e) => setSellerName(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-600 mb-1">Internal Contact Mobile</label>
              <input
                type="text"
                value={sellerMobile}
                onChange={(e) => setSellerMobile(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-300"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-[#123B68] mb-1">Public Location Summary</label>
            <input
              type="text"
              value={locationSummary}
              onChange={(e) => setLocationSummary(e.target.value)}
              placeholder="Optional display location (defaults to Locality, Bhadohi, UP)"
              className="w-full h-10 px-3 rounded-lg border border-slate-300"
            />
          </div>

          <div>
            <label className="block font-bold text-[#123B68] mb-1">Description *</label>
            <textarea
              rows={3}
              required
              minLength={10}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Road width, nearby landmarks, facing, amenities, registry readiness..."
              className="w-full p-3 rounded-lg border border-slate-300"
            />
          </div>

          <div className="flex flex-wrap gap-5 pt-1">
            <label className="flex items-center gap-2 font-semibold text-[#123B68]">
              <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} />
              Featured Listing
            </label>
            <label className="flex items-center gap-2 font-semibold text-[#123B68]">
              <input type="checkbox" checked={isAprVerified} onChange={(e) => setIsAprVerified(e.target.checked)} />
              APR Verified Badge
            </label>
          </div>

          <div>
            <label className="block font-bold text-[#123B68] mb-1">Upload Property Images</label>
            <label className="flex items-center justify-center gap-2 p-4 rounded-xl border-2 border-dashed border-slate-300 hover:border-[#2785A8] cursor-pointer bg-slate-50">
              <Upload className="w-4 h-4 text-[#2785A8]" />
              <span className="font-semibold text-slate-600">
                {uploading ? 'Uploading images...' : 'Click to select one or more property photos'}
              </span>
              <input
                type="file"
                multiple
                accept="image/*"
                className="hidden"
                onChange={(e) => handleImageFiles(e.target.files)}
              />
            </label>
            {uploadedImages.length > 0 && (
              <div className="grid grid-cols-4 gap-2 mt-2">
                {uploadedImages.map((img, idx) => (
                  <div key={img.storage_path} className="relative h-16 rounded-lg overflow-hidden border border-slate-200">
                    <img src={img.public_url} alt="" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setUploadedImages((prev) => prev.filter((_, i) => i !== idx))}
                      className="absolute top-0.5 right-0.5 bg-red-600 text-white rounded-full w-4 h-4 text-[10px] leading-none"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-300 font-bold text-slate-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || uploading}
              className="px-5 py-2.5 rounded-xl bg-[#168C91] hover:bg-[#123B68] text-white font-bold inline-flex items-center gap-1.5 disabled:opacity-50"
            >
              <PlusCircle className="w-4 h-4" />
              <span>{saving ? 'Saving Listing...' : 'Create Listing'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
