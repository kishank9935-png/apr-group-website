'use client';

import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  PauseCircle,
  Trash2,
  Sparkles,
  BadgeCheck,
  FileText,
  Pencil,
  Save,
  EyeOff,
  Upload,
} from 'lucide-react';
import { AREA_UNITS, LISTING_TYPES, formatINR } from '@/lib/constants';
import { createClient } from '@/lib/supabase/client';

interface AdminPropertyInspectorProps {
  property: Record<string, unknown> | null;
  privateDetail: Record<string, unknown> | null;
  images: Array<Record<string, unknown>>;
  documents: Array<Record<string, unknown>>;
  notes: Array<Record<string, unknown>>;
  categories: Array<Record<string, unknown>>;
  locations: Array<Record<string, unknown>>;
  onPropertyAction: (
    propertyId: string,
    subAction: string,
    payload?: Record<string, unknown>
  ) => Promise<void>;
  onOpenDocument: (storagePath: string, documentId: string) => Promise<void>;
  onClearSelection: () => void;
}

export default function AdminPropertyInspector({
  property,
  privateDetail,
  images,
  documents,
  notes,
  categories,
  locations,
  onPropertyAction,
  onOpenDocument,
  onClearSelection,
}: AdminPropertyInspectorProps) {
  const [manualPublicPrice, setManualPublicPrice] = useState('');
  const [approveFeatured, setApproveFeatured] = useState(false);
  const [approveVerified, setApproveVerified] = useState(false);
  const [feedbackNote, setFeedbackNote] = useState('');
  const [internalNote, setInternalNote] = useState('');
  const [uploadingImg, setUploadingImg] = useState(false);

  // Full property edit state
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editCategoryId, setEditCategoryId] = useState('');
  const [editListingType, setEditListingType] = useState('sale');
  const [editLocality, setEditLocality] = useState('');
  const [editPinCode, setEditPinCode] = useState('');
  const [editLocationSummary, setEditLocationSummary] = useState('');
  const [editAreaValue, setEditAreaValue] = useState('');
  const [editAreaUnit, setEditAreaUnit] = useState('Sq. Ft.');
  const [editDescription, setEditDescription] = useState('');
  const [editAskingPrice, setEditAskingPrice] = useState('');
  const [editPublicPrice, setEditPublicPrice] = useState('');

  useEffect(() => {
    if (!property) return;
    setManualPublicPrice(
      property.public_price !== null && property.public_price !== undefined
        ? String(property.public_price)
        : ''
    );
    setApproveFeatured(Boolean(property.is_featured));
    setApproveVerified(Boolean(property.is_apr_verified));
    setFeedbackNote('');
    setInternalNote('');
    setEditing(false);

    setEditTitle(String(property.title || ''));
    setEditCategoryId(String(property.category_id || ''));
    setEditListingType(String(property.listing_type || 'sale'));
    setEditLocality(String(property.locality || ''));
    setEditPinCode(String(property.pin_code || ''));
    setEditLocationSummary(String(property.public_location_summary || ''));
    setEditAreaValue(String(property.area_value || ''));
    setEditAreaUnit(String(property.area_unit || 'Sq. Ft.'));
    setEditDescription(String(property.description || ''));
    setEditAskingPrice(String(privateDetail?.original_asking_price || ''));
    setEditPublicPrice(
      property.public_price !== null && property.public_price !== undefined
        ? String(property.public_price)
        : ''
    );
  }, [property, privateDetail]);

  if (!property) {
    return (
      <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm sticky top-20 text-center py-12 text-xs text-slate-500">
        Select any property on the left to inspect Seller Asking Price vs Admin Updated Price, manage photos/documents, edit details, and control public visibility.
      </div>
    );
  }

  const propId = String(property.id);
  const status = String(property.status || '');
  const askingNum = Number(privateDetail?.original_asking_price || 0);
  const effectiveUpdatedPrice =
    property.public_price !== null && property.public_price !== undefined
      ? Number(property.public_price)
      : askingNum;

  async function handleSaveEdit(e: React.FormEvent) {
    e.preventDefault();
    const matchedLoc = locations.find(
      (l) => String(l.locality_name).toLowerCase() === editLocality.trim().toLowerCase()
    );
    await onPropertyAction(propId, 'edit_property', {
      title: editTitle.trim(),
      category_id: editCategoryId || undefined,
      listing_type: editListingType,
      locality: editLocality.trim(),
      pin_code: editPinCode.trim() || null,
      location_id: matchedLoc ? matchedLoc.id : undefined,
      public_location_summary:
        editLocationSummary.trim() || `${editLocality.trim()}, Bhadohi, Uttar Pradesh`,
      area_value: Number(editAreaValue),
      area_unit: editAreaUnit,
      description: editDescription.trim(),
      original_asking_price: editAskingPrice ? Number(editAskingPrice) : undefined,
      public_price: editPublicPrice.trim() ? Number(editPublicPrice) : null,
    });
    setEditing(false);
  }

  async function handleAddImages(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploadingImg(true);
    try {
      const supabase = createClient();
      const { data: userData } = await supabase.auth.getUser();
      const uid = userData?.user?.id || 'admin';
      const imgs: Array<{ storage_path: string; public_url: string }> = [];
      for (let i = 0; i < files.length; i++) {
        const f = files[i];
        const ext = (f.name.split('.').pop() || 'jpg').toLowerCase();
        const path = `${uid}/admin-${Date.now()}-${i}.${ext}`;
        const { error: upErr } = await supabase.storage
          .from('property-images')
          .upload(path, f, { cacheControl: '3600', upsert: false });
        if (upErr) throw new Error(upErr.message);
        const { data: pub } = supabase.storage.from('property-images').getPublicUrl(path);
        imgs.push({ storage_path: path, public_url: pub.publicUrl });
      }
      await onPropertyAction(propId, 'add_images', { images: imgs });
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Unable to upload photos');
    } finally {
      setUploadingImg(false);
    }
  }

  return (
    <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm sticky top-20 space-y-4 max-h-[calc(100vh-6rem)] overflow-y-auto">
      <div className="border-b border-slate-100 pb-3 flex items-start justify-between gap-2">
        <div>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-mono text-xs font-bold text-[#2785A8]">
              {String(property.property_code)}
            </span>
            <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-slate-100 text-[#123B68]">
              {status.replace('_', ' ')}
            </span>
            {Boolean(property.is_admin_created) && (
              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-purple-100 text-purple-800">
                Admin Created
              </span>
            )}
          </div>
          <h3 className="text-lg font-extrabold text-[#123B68] mt-1">
            {String(property.title)}
          </h3>
          <p className="text-xs text-slate-500">
            {String(property.public_location_summary || `${property.locality}, Bhadohi`)} ·{' '}
            {String(property.area_value)} {String(property.area_unit)}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setEditing((v) => !v)}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-[#123B68] hover:text-white text-xs font-bold text-[#123B68] shrink-0 transition"
        >
          <Pencil className="w-3.5 h-3.5" />
          <span>{editing ? 'Close Edit' : 'Edit Details'}</span>
        </button>
      </div>

      {/* Both Prices Clearly Visible to Admin Only */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs">
          <div className="text-[10px] font-bold uppercase text-amber-800">
            1. Seller Asking Price
          </div>
          <div className="text-base font-extrabold text-amber-950 mt-0.5">
            {formatINR(askingNum)}
          </div>
          <div className="text-[10px] text-amber-700 mt-0.5">Visible to Seller &amp; Admin only</div>
        </div>
        <div className="p-3 rounded-xl bg-teal-50 border border-teal-200 text-xs">
          <div className="text-[10px] font-bold uppercase text-teal-800">
            2. Admin Updated Price
          </div>
          <div className="text-base font-extrabold text-[#123B68] mt-0.5">
            {formatINR(effectiveUpdatedPrice)}
          </div>
          <div className="text-[10px] text-teal-700 mt-0.5">
            {property.public_price ? 'Live Buyer Price' : 'Defaults to Asking Price'}
          </div>
        </div>
      </div>

      {/* Quick Manual Updated Price Box */}
      <div className="p-3.5 rounded-xl bg-sky-50 border border-sky-200 space-y-2.5 text-xs">
        <div className="font-extrabold text-[#123B68]">Manual Public Price Control (No Fixed %)</div>
        <div className="flex gap-2">
          <input
            type="number"
            min="1"
            step="1"
            value={manualPublicPrice}
            onChange={(e) => setManualPublicPrice(e.target.value)}
            placeholder={askingNum > 0 ? `Default: ${askingNum} (Asking Price)` : 'Enter any public price'}
            className="flex-1 h-9 px-3 rounded-lg border border-slate-300 bg-white text-sm"
          />
          <button
            type="button"
            onClick={() =>
              onPropertyAction(propId, 'edit_property', {
                public_price: manualPublicPrice.trim() ? Number(manualPublicPrice) : null,
              })
            }
            className="px-3.5 h-9 rounded-lg bg-[#123B68] hover:bg-[#2785A8] text-white font-bold shrink-0"
          >
            Save Price
          </button>
        </div>
        <p className="text-[11px] text-slate-600">
          Enter any amount higher, equal, or lower than Seller Asking Price. Leave empty to use Asking Price.
        </p>
      </div>

      {/* Full Property Edit Form */}
      {editing && (
        <form
          onSubmit={handleSaveEdit}
          className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3 text-xs"
        >
          <div className="font-extrabold text-[#123B68]">Edit Property Details &amp; Prices</div>
          <div>
            <label className="block font-bold text-slate-600 mb-1">Property Title *</label>
            <input
              type="text"
              required
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              className="w-full h-9 px-3 rounded-lg border border-slate-300 bg-white"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-bold text-slate-600 mb-1">Property Type *</label>
              <select
                value={editCategoryId}
                onChange={(e) => setEditCategoryId(e.target.value)}
                className="w-full h-9 px-2.5 rounded-lg border border-slate-300 bg-white"
              >
                {categories.map((c) => (
                  <option key={String(c.id)} value={String(c.id)}>
                    {String(c.name)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-600 mb-1">Listing Type *</label>
              <select
                value={editListingType}
                onChange={(e) => setEditListingType(e.target.value)}
                className="w-full h-9 px-2.5 rounded-lg border border-slate-300 bg-white"
              >
                {LISTING_TYPES.map((lt) => (
                  <option key={lt.value} value={lt.value}>
                    {lt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-bold text-slate-600 mb-1">Bhadohi Locality *</label>
              <input
                type="text"
                required
                list="admin-bhadohi-locs"
                value={editLocality}
                onChange={(e) => setEditLocality(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-slate-300 bg-white"
              />
              <datalist id="admin-bhadohi-locs">
                {locations.map((l) => (
                  <option key={String(l.id)} value={String(l.locality_name)} />
                ))}
              </datalist>
            </div>
            <div>
              <label className="block font-bold text-slate-600 mb-1">PIN Code</label>
              <input
                type="text"
                maxLength={6}
                value={editPinCode}
                onChange={(e) => setEditPinCode(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-slate-300 bg-white"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-bold text-slate-600 mb-1">Area / Plot Size *</label>
              <input
                type="number"
                step="0.01"
                min="1"
                required
                value={editAreaValue}
                onChange={(e) => setEditAreaValue(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-slate-300 bg-white"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-600 mb-1">Area Unit *</label>
              <select
                value={editAreaUnit}
                onChange={(e) => setEditAreaUnit(e.target.value)}
                className="w-full h-9 px-2.5 rounded-lg border border-slate-300 bg-white"
              >
                {AREA_UNITS.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-bold text-amber-800 mb-1">Seller Asking Price (₹)</label>
              <input
                type="number"
                min="1"
                value={editAskingPrice}
                onChange={(e) => setEditAskingPrice(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-amber-300 bg-white"
              />
            </div>
            <div>
              <label className="block font-bold text-[#168C91] mb-1">Admin Updated Price (₹)</label>
              <input
                type="number"
                min="1"
                value={editPublicPrice}
                onChange={(e) => setEditPublicPrice(e.target.value)}
                placeholder="Blank = Asking Price"
                className="w-full h-9 px-3 rounded-lg border border-teal-300 bg-white"
              />
            </div>
          </div>
          <div>
            <label className="block font-bold text-slate-600 mb-1">Public Location Summary</label>
            <input
              type="text"
              value={editLocationSummary}
              onChange={(e) => setEditLocationSummary(e.target.value)}
              className="w-full h-9 px-3 rounded-lg border border-slate-300 bg-white"
            />
          </div>
          <div>
            <label className="block font-bold text-slate-600 mb-1">Description *</label>
            <textarea
              rows={3}
              required
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
              className="w-full p-2.5 rounded-lg border border-slate-300 bg-white"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2.5 rounded-lg bg-[#123B68] hover:bg-[#2785A8] text-white font-bold inline-flex items-center justify-center gap-1.5"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Property Changes</span>
          </button>
        </form>
      )}

      {/* Property Description */}
      {!editing && Boolean(property.description) && (
        <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
          {String(property.description)}
        </p>
      )}

      {/* Private Seller Info */}
      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
        <div className="font-bold text-[#123B68] uppercase">Private Contact Info (Admin Only)</div>
        <div>
          <strong>Name:</strong> {String(privateDetail?.seller_full_name || 'N/A')}
        </div>
        <div>
          <strong>Mobile:</strong> {String(privateDetail?.seller_mobile || 'N/A')}
        </div>
        <div>
          <strong>Email:</strong> {String(privateDetail?.seller_email || 'N/A')}
        </div>
      </div>

      {/* Images + Admin Image Upload */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <div className="text-xs font-bold text-[#123B68]">Property Images ({images.length})</div>
          <label className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-[11px] font-bold text-[#123B68] cursor-pointer">
            <Upload className="w-3 h-3" />
            <span>{uploadingImg ? 'Uploading...' : '+ Add Photos'}</span>
            <input
              type="file"
              multiple
              accept="image/*"
              className="hidden"
              onChange={(e) => handleAddImages(e.target.files)}
            />
          </label>
        </div>
        {images.length === 0 ? (
          <p className="text-xs text-slate-400">No images uploaded.</p>
        ) : (
          <div className="grid grid-cols-3 gap-2">
            {images.map((img) => (
              <div key={String(img.id)} className="relative h-16 rounded-lg overflow-hidden border border-slate-200 group">
                <a href={String(img.public_url)} target="_blank" rel="noopener noreferrer" className="block w-full h-full">
                  <img src={String(img.public_url)} alt="" className="w-full h-full object-cover" />
                </a>
                <button
                  type="button"
                  onClick={() => onPropertyAction(propId, 'delete_image', { imageId: img.id })}
                  className="absolute top-0.5 right-0.5 bg-red-600/90 text-white rounded-full w-4 h-4 text-[10px] leading-none opacity-85 hover:opacity-100"
                  title="Remove photo"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Private Ownership Documents */}
      <div>
        <div className="text-xs font-bold text-[#123B68] mb-2">
          Private Ownership Documents ({documents.length})
        </div>
        {documents.length === 0 ? (
          <p className="text-xs text-slate-400">No verification documents uploaded.</p>
        ) : (
          <div className="space-y-1.5">
            {documents.map((doc) => (
              <div
                key={String(doc.id)}
                className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-200 text-xs gap-2"
              >
                <span className="truncate flex-1">
                  <FileText className="w-3.5 h-3.5 inline mr-1 text-[#168C91]" />
                  {String(doc.file_name)} ({String(doc.document_type)})
                </span>
                <button
                  type="button"
                  onClick={() => onOpenDocument(String(doc.storage_path), String(doc.id))}
                  className="px-2 py-1 rounded bg-[#123B68] text-white text-[11px] font-bold shrink-0"
                >
                  View Signed
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Status & Visibility Controls */}
      <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
        <div className="text-xs font-extrabold text-[#123B68]">Visibility &amp; Status Controls</div>
        <div className="flex flex-wrap gap-4 text-xs">
          <label className="flex items-center gap-1.5 font-semibold">
            <input
              type="checkbox"
              checked={approveFeatured}
              onChange={(e) => setApproveFeatured(e.target.checked)}
            />
            Featured
          </label>
          <label className="flex items-center gap-1.5 font-semibold">
            <input
              type="checkbox"
              checked={approveVerified}
              onChange={(e) => setApproveVerified(e.target.checked)}
            />
            APR Verified Badge
          </label>
        </div>
        <input
          type="text"
          value={feedbackNote}
          onChange={(e) => setFeedbackNote(e.target.value)}
          placeholder="Rejection reason or note to seller..."
          className="w-full h-9 px-3 rounded-lg border border-slate-300 text-xs bg-white"
        />

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() =>
              onPropertyAction(propId, 'approve', {
                public_price: manualPublicPrice.trim() ? Number(manualPublicPrice) : undefined,
                is_featured: approveFeatured,
                is_apr_verified: approveVerified,
                admin_feedback: feedbackNote || undefined,
              })
            }
            className="py-2 px-3 rounded-lg bg-emerald-600 text-white text-xs font-bold inline-flex items-center justify-center gap-1"
          >
            <CheckCircle2 className="w-3.5 h-3.5" /> Publish / Approve
          </button>
          <button
            type="button"
            onClick={() =>
              onPropertyAction(propId, 'unpublish', {
                admin_feedback: feedbackNote || 'Unpublished by Admin.',
              })
            }
            className="py-2 px-3 rounded-lg bg-slate-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1"
          >
            <EyeOff className="w-3.5 h-3.5" /> Unpublish
          </button>
          <button
            type="button"
            onClick={() =>
              onPropertyAction(propId, 'on_hold', {
                admin_feedback: feedbackNote || 'Placed on hold by Admin.',
              })
            }
            className="py-2 px-3 rounded-lg bg-amber-500 text-white text-xs font-bold inline-flex items-center justify-center gap-1"
          >
            <PauseCircle className="w-3.5 h-3.5" /> On Hold
          </button>
          <button
            type="button"
            onClick={() =>
              onPropertyAction(propId, 'reject', {
                rejection_reason: feedbackNote || 'Listing did not meet marketplace criteria.',
              })
            }
            className="py-2 px-3 rounded-lg bg-red-600 text-white text-xs font-bold inline-flex items-center justify-center gap-1"
          >
            <XCircle className="w-3.5 h-3.5" /> Reject
          </button>
          <button
            type="button"
            onClick={() => onPropertyAction(propId, 'mark_sold')}
            className="py-2 px-3 rounded-lg bg-[#123B68] text-white text-xs font-bold"
          >
            Mark Sold
          </button>
          <button
            type="button"
            onClick={() => onPropertyAction(propId, 'mark_rented')}
            className="py-2 px-3 rounded-lg bg-[#168C91] text-white text-xs font-bold"
          >
            Mark Rented
          </button>
          <button
            type="button"
            onClick={() => onPropertyAction(propId, 'toggle_featured')}
            className="py-2 px-3 rounded-lg border border-amber-300 bg-amber-50 text-amber-800 text-xs font-bold inline-flex items-center justify-center gap-1"
          >
            <Sparkles className="w-3.5 h-3.5" /> Toggle Feature
          </button>
          <button
            type="button"
            onClick={() => onPropertyAction(propId, 'toggle_verified')}
            className="py-2 px-3 rounded-lg border border-emerald-300 bg-emerald-50 text-emerald-800 text-xs font-bold inline-flex items-center justify-center gap-1"
          >
            <BadgeCheck className="w-3.5 h-3.5" /> Toggle Verify
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            if (confirm('Delete this property permanently?')) {
              onPropertyAction(propId, 'delete_property');
              onClearSelection();
            }
          }}
          className="w-full py-2 rounded-lg border border-red-200 text-red-700 text-xs font-bold hover:bg-red-50 inline-flex items-center justify-center gap-1"
        >
          <Trash2 className="w-3.5 h-3.5" /> Delete Property
        </button>
      </div>

      {/* Internal Notes */}
      <div className="space-y-2">
        <div className="text-xs font-bold text-[#123B68]">Internal Admin Notes (Private)</div>
        <div className="flex gap-2">
          <input
            type="text"
            value={internalNote}
            onChange={(e) => setInternalNote(e.target.value)}
            placeholder="Add internal note..."
            className="flex-1 h-9 px-3 rounded-lg border border-slate-300 text-xs"
          />
          <button
            type="button"
            onClick={async () => {
              if (!internalNote.trim()) return;
              await onPropertyAction(propId, 'add_note', { note: internalNote });
              setInternalNote('');
            }}
            className="px-3 rounded-lg bg-[#123B68] text-white text-xs font-bold"
          >
            Add
          </button>
        </div>
        <div className="space-y-1 max-h-32 overflow-y-auto">
          {notes.map((n) => (
            <div key={String(n.id)} className="text-xs bg-slate-50 p-2 rounded border border-slate-200">
              {String(n.note)}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
