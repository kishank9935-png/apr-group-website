'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Plus,
  Bell,
  Settings,
  Building2,
  Edit3,
  LogOut,
  Check,
  X,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { AREA_UNITS, formatINR } from '@/lib/constants';
import type { PublicPropertyCategory } from '@/lib/marketplace-queries';

export interface SellerPropertyItem {
  id: string;
  property_code: string;
  slug: string;
  title: string;
  category_id: string;
  listing_type: 'sale' | 'rent' | 'lease';
  description: string;
  area_value: number;
  area_unit: string;
  public_price: number | null;
  locality: string;
  pin_code: string;
  public_location_summary: string;
  status: string;
  availability: string;
  rejection_reason: string | null;
  admin_feedback: string | null;
  submitted_at: string;
  approved_at: string | null;
  category: { name: string } | null;
  images: Array<{ public_url: string; is_primary: boolean }>;
  private_details: {
    original_asking_price: number;
    verification_status: string;
  } | null;
}

export interface SellerNotificationItem {
  id: string;
  title: string;
  message: string;
  type: string;
  is_read: boolean;
  created_at: string;
}

interface SellerDashboardClientProps {
  user: { id: string; email?: string };
  initialProfile: { full_name: string; phone: string; city: string; is_blocked: boolean };
  initialProperties: SellerPropertyItem[];
  initialNotifications: SellerNotificationItem[];
  categories: PublicPropertyCategory[];
}

export default function SellerDashboardClient({
  user,
  initialProfile,
  initialProperties,
  initialNotifications,
  categories,
}: SellerDashboardClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'properties' | 'notifications' | 'settings'>('properties');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [properties, setProperties] = useState<SellerPropertyItem[]>(initialProperties);
  const [notifications, setNotifications] = useState<SellerNotificationItem[]>(initialNotifications);

  // Edit modal state
  const [editingProp, setEditingProp] = useState<SellerPropertyItem | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editListingType, setEditListingType] = useState<'sale' | 'rent' | 'lease'>('sale');
  const [editAreaVal, setEditAreaVal] = useState('');
  const [editAreaUnit, setEditAreaUnit] = useState('Sq. Ft.');
  const [editAskingPrice, setEditAskingPrice] = useState('');
  const [editLocality, setEditLocality] = useState('');
  const [editPin, setEditPin] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editSaving, setEditSaving] = useState(false);
  const [editMsg, setEditMsg] = useState('');

  // Account settings state
  const [profName, setProfName] = useState(initialProfile.full_name);
  const [profPhone, setProfPhone] = useState(initialProfile.phone);
  const [profSaving, setProfSaving] = useState(false);
  const [profMsg, setProfMsg] = useState('');

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  const filteredProps = properties.filter((p) => {
    if (statusFilter === 'all') return true;
    if (statusFilter === 'sold_rented') return ['sold', 'rented'].includes(p.status);
    return p.status === statusFilter;
  });

  function openEditModal(p: SellerPropertyItem) {
    setEditingProp(p);
    setEditTitle(p.title);
    setEditCategory(p.category_id);
    setEditListingType(p.listing_type);
    setEditAreaVal(String(p.area_value));
    setEditAreaUnit(p.area_unit);
    setEditAskingPrice(String(p.private_details?.original_asking_price || ''));
    setEditLocality(p.locality);
    setEditPin(p.pin_code);
    setEditDesc(p.description);
    setEditMsg('');
  }

  async function savePropertyEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editingProp) return;
    setEditSaving(true);
    setEditMsg('');

    try {
      const res = await fetch(`/api/properties/${editingProp.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: editTitle,
          category_id: editCategory,
          listing_type: editListingType,
          area_value: Number(editAreaVal),
          area_unit: editAreaUnit,
          original_asking_price: Number(editAskingPrice),
          locality: editLocality,
          pin_code: editPin,
          public_location_summary: `${editLocality.trim()}, Bhadohi, Uttar Pradesh - ${editPin.trim()}`,
          description: editDesc,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setEditMsg(data.error || 'Update failed.');
      } else {
        setProperties((prev) =>
          prev.map((item) =>
            item.id === editingProp.id
              ? {
                  ...item,
                  title: editTitle,
                  category_id: editCategory,
                  listing_type: editListingType,
                  area_value: Number(editAreaVal),
                  area_unit: editAreaUnit,
                  locality: editLocality,
                  pin_code: editPin,
                  description: editDesc,
                  status: data.property.status,
                  private_details: item.private_details
                    ? { ...item.private_details, original_asking_price: Number(editAskingPrice) }
                    : null,
                }
              : item
          )
        );
        setEditingProp(null);
        router.refresh();
      }
    } catch {
      setEditMsg('Network error.');
    } finally {
      setEditSaving(false);
    }
  }

  async function markAllNotificationsRead() {
    const supabase = createClient();
    await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('recipient_id', user.id)
      .eq('recipient_role', 'seller')
      .eq('is_read', false);
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
  }

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    setProfSaving(true);
    setProfMsg('');
    const supabase = createClient();
    const { error } = await supabase
      .from('profiles')
      .update({ full_name: profName.trim(), phone: profPhone.trim() })
      .eq('id', user.id);
    setProfSaving(false);
    setProfMsg(error ? error.message : 'Profile settings updated!');
  }

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/property-bazaar/login/');
    router.refresh();
  }

  const counts = {
    all: properties.length,
    pending: properties.filter((p) => p.status === 'pending').length,
    approved: properties.filter((p) => p.status === 'approved').length,
    rejected: properties.filter((p) => p.status === 'rejected').length,
    on_hold: properties.filter((p) => p.status === 'on_hold').length,
    sold_rented: properties.filter((p) => ['sold', 'rented'].includes(p.status)).length,
  };

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
        <div>
          <span className="text-xs font-bold uppercase text-[#168C91]">Seller Dashboard</span>
          <h1 className="text-2xl font-extrabold text-[#123B68]">
            Welcome, {profName || user.email || 'Seller'}
          </h1>
          <p className="text-xs text-slate-500 font-mono mt-0.5">Account ID: {user.id}</p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/property-bazaar/sell/"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#168C91] hover:bg-[#43877D] text-white font-bold text-xs transition"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Property</span>
          </Link>
          <button
            onClick={handleSignOut}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-bold text-xs hover:bg-slate-50"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Main Dashboard Tabs */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setActiveTab('properties')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition ${
            activeTab === 'properties' ? 'bg-[#123B68] text-white' : 'bg-white border border-slate-200 text-slate-700'
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>My Properties ({properties.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('notifications')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition ${
            activeTab === 'notifications' ? 'bg-[#123B68] text-white' : 'bg-white border border-slate-200 text-slate-700'
          }`}
        >
          <Bell className="w-4 h-4" />
          <span>Notifications {unreadCount > 0 && `(${unreadCount} New)`}</span>
        </button>

        <button
          onClick={() => setActiveTab('settings')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition ${
            activeTab === 'settings' ? 'bg-[#123B68] text-white' : 'bg-white border border-slate-200 text-slate-700'
          }`}
        >
          <Settings className="w-4 h-4" />
          <span>Account Settings</span>
        </button>
      </div>

      {/* TAB 1: My Properties */}
      {activeTab === 'properties' && (
        <div className="space-y-4">
          {/* Status Filter Pills */}
          <div className="flex flex-wrap gap-2">
            {[
              { key: 'all', label: `All (${counts.all})` },
              { key: 'pending', label: `Pending (${counts.pending})` },
              { key: 'approved', label: `Approved (${counts.approved})` },
              { key: 'rejected', label: `Rejected (${counts.rejected})` },
              { key: 'on_hold', label: `On Hold (${counts.on_hold})` },
              { key: 'sold_rented', label: `Sold / Rented (${counts.sold_rented})` },
            ].map((s) => (
              <button
                key={s.key}
                onClick={() => setStatusFilter(s.key)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition ${
                  statusFilter === s.key
                    ? 'bg-[#2785A8] text-white border-[#2785A8]'
                    : 'bg-white text-slate-600 border-slate-200'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          {filteredProps.length === 0 ? (
            <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center space-y-3">
              <p className="text-sm font-semibold text-slate-600">No properties in this category yet.</p>
              <Link
                href="/property-bazaar/sell/"
                className="inline-block px-5 py-2.5 rounded-xl bg-[#168C91] text-white text-xs font-bold"
              >
                Submit a Property Now
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredProps.map((p) => {
                const statusColors: Record<string, string> = {
                  pending: 'bg-amber-100 text-amber-800',
                  approved: 'bg-emerald-100 text-emerald-800',
                  rejected: 'bg-red-100 text-red-800',
                  on_hold: 'bg-orange-100 text-orange-800',
                  sold: 'bg-sky-100 text-sky-800',
                  rented: 'bg-sky-100 text-sky-800',
                  unavailable: 'bg-slate-200 text-slate-700',
                };
                return (
                  <div key={p.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col md:flex-row gap-5">
                    <div className="w-full md:w-44 h-32 rounded-xl overflow-hidden bg-slate-100 shrink-0">
                      {p.images?.[0]?.public_url ? (
                        <img src={p.images[0].public_url} alt={p.title} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-xs text-slate-400">No Image</div>
                      )}
                    </div>

                    <div className="flex-1 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded bg-slate-100 text-[#123B68]">
                            {p.property_code}
                          </span>
                          <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full uppercase ${statusColors[p.status] || 'bg-slate-100'}`}>
                            {p.status.replace('_', ' ')}
                          </span>
                        </div>
                        <span className="text-xs text-slate-400">
                          Submitted {new Date(p.submitted_at).toLocaleDateString('en-IN')}
                        </span>
                      </div>

                      <h3 className="text-lg font-extrabold text-[#123B68]">{p.title}</h3>
                      <p className="text-xs text-slate-600">
                        {p.category?.name} · {p.area_value} {p.area_unit} · {p.public_location_summary}
                      </p>

                      <div className="flex flex-wrap gap-4 text-xs pt-1">
                        <div>
                          <span className="text-slate-400">Your Asking Price: </span>
                          <strong className="text-[#123B68]">
                            {formatINR(p.private_details?.original_asking_price)}
                          </strong>
                        </div>
                        {p.status === 'approved' && p.public_price && (
                          <div>
                            <span className="text-slate-400">Published Public Price: </span>
                            <strong className="text-[#168C91]">{formatINR(p.public_price)}</strong>
                          </div>
                        )}
                      </div>

                      {(p.rejection_reason || p.admin_feedback) && (
                        <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
                          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                          <div>
                            <strong>Admin Feedback: </strong>
                            {p.rejection_reason || p.admin_feedback}
                          </div>
                        </div>
                      )}

                      <div className="flex flex-wrap gap-2 pt-2">
                        <button
                          onClick={() => openEditModal(p)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-slate-300 text-xs font-bold text-[#123B68] hover:bg-slate-50"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit My Property</span>
                        </button>

                        {p.status === 'approved' && p.availability === 'available' && (
                          <Link
                            href={`/property-bazaar/property/${p.slug}/`}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-teal-50 text-[#168C91] border border-teal-200 text-xs font-bold"
                          >
                            <span>View Live Listing</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: Notifications */}
      {activeTab === 'notifications' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-[#123B68]">Notifications</h2>
            {unreadCount > 0 && (
              <button
                onClick={markAllNotificationsRead}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#2785A8]"
              >
                <Check className="w-4 h-4" />
                <span>Mark all read</span>
              </button>
            )}
          </div>
          {notifications.length === 0 ? (
            <p className="text-sm text-slate-500">No notifications yet.</p>
          ) : (
            <div className="space-y-2.5">
              {notifications.map((n) => (
                <div
                  key={n.id}
                  className={`p-4 rounded-xl border text-sm ${
                    n.is_read ? 'bg-slate-50 border-slate-200' : 'bg-sky-50 border-sky-200'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <strong className="text-[#123B68] text-sm">{n.title}</strong>
                    <span className="text-[11px] text-slate-400">
                      {new Date(n.created_at).toLocaleString('en-IN')}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1">{n.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: Account Settings */}
      {activeTab === 'settings' && (
        <form onSubmit={handleSaveSettings} className="bg-white rounded-2xl border border-slate-200 p-6 max-w-lg space-y-4">
          <h2 className="text-lg font-extrabold text-[#123B68]">Seller Account Settings</h2>
          <div>
            <label className="block text-xs font-bold text-[#123B68] mb-1">Full Name</label>
            <input
              type="text"
              required
              value={profName}
              onChange={(e) => setProfName(e.target.value)}
              className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#123B68] mb-1">Mobile Number</label>
            <input
              type="tel"
              required
              value={profPhone}
              onChange={(e) => setProfPhone(e.target.value)}
              className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#123B68] mb-1">Email</label>
            <input type="text" value={user.email || ''} disabled className="w-full h-11 px-3.5 rounded-lg border border-slate-200 bg-slate-100 text-sm text-slate-500" />
          </div>
          {profMsg && <p className="text-xs font-semibold text-[#168C91]">{profMsg}</p>}
          <button
            type="submit"
            disabled={profSaving}
            className="px-6 py-2.5 rounded-xl bg-[#123B68] text-white font-bold text-xs"
          >
            {profSaving ? 'Saving...' : 'Save Account Settings'}
          </button>
        </form>
      )}

      {/* Edit Property Modal */}
      {editingProp && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4" onClick={() => setEditingProp(null)}>
          <div className="bg-white rounded-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-4 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 className="text-lg font-extrabold text-[#123B68]">
                Edit Property ({editingProp.property_code})
              </h3>
              <button onClick={() => setEditingProp(null)}><X className="w-5 h-5 text-slate-500" /></button>
            </div>
            {editingProp.status === 'approved' && (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                Note: Updating major details (title, category, size, price, location, or description) on an approved listing will automatically submit it for Admin re-approval.
              </div>
            )}
            <form onSubmit={savePropertyEdit} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-[#123B68] mb-1">Title</label>
                <input type="text" required value={editTitle} onChange={(e) => setEditTitle(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#123B68] mb-1">Category</label>
                  <select value={editCategory} onChange={(e) => setEditCategory(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm bg-white">
                    {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#123B68] mb-1">Listing Type</label>
                  <select value={editListingType} onChange={(e) => setEditListingType(e.target.value as 'sale' | 'rent' | 'lease')} className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm bg-white">
                    <option value="sale">For Sale</option>
                    <option value="rent">For Rent</option>
                    <option value="lease">For Lease</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#123B68] mb-1">Area</label>
                  <input type="number" step="0.01" required value={editAreaVal} onChange={(e) => setEditAreaVal(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#123B68] mb-1">Unit</label>
                  <select value={editAreaUnit} onChange={(e) => setEditAreaUnit(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm bg-white">
                    {AREA_UNITS.map((u) => <option key={u} value={u}>{u}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#123B68] mb-1">Asking Price (₹)</label>
                  <input type="number" required value={editAskingPrice} onChange={(e) => setEditAskingPrice(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#123B68] mb-1">Bhadohi Locality</label>
                  <input type="text" required value={editLocality} onChange={(e) => setEditLocality(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#123B68] mb-1">Bhadohi PIN Code</label>
                  <input type="text" required maxLength={6} value={editPin} onChange={(e) => setEditPin(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#123B68] mb-1">Description</label>
                <textarea rows={3} required value={editDesc} onChange={(e) => setEditDesc(e.target.value)} className="w-full p-3 rounded-lg border border-slate-300 text-sm" />
              </div>
              {editMsg && <p className="text-xs font-semibold text-red-600">{editMsg}</p>}
              <button
                type="submit"
                disabled={editSaving}
                className="w-full py-2.5 rounded-xl bg-[#123B68] text-white font-bold text-sm"
              >
                {editSaving ? 'Saving Changes...' : 'Save Property Changes'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
