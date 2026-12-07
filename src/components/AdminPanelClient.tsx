'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  LayoutDashboard,
  Building2,
  Handshake,
  PhoneCall,
  Users,
  MessageSquareHeart,
  FileBarChart2,
  Download,
  LogOut,
  RefreshCw,
  Bell,
  Search,
  Menu,
  X,
  ExternalLink,
  Trash2,
  PlusCircle,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { ENQUIRY_STATUSES, SITE_CONFIG, formatINR } from '@/lib/constants';
import AdminPropertyInspector from '@/components/AdminPropertyInspector';
import AdminAddPropertyModal from '@/components/AdminAddPropertyModal';

type AdminTab =
  | 'overview'
  | 'properties'
  | 'sellers'
  | 'enquiries'
  | 'deals'
  | 'feedback_reviews'
  | 'reports';

interface AdminDataset {
  properties: Array<Record<string, unknown>>;
  privateDetails: Array<Record<string, unknown>>;
  images: Array<Record<string, unknown>>;
  documents: Array<Record<string, unknown>>;
  adminNotes: Array<Record<string, unknown>>;
  enquiries: Array<Record<string, unknown>>;
  enquiryActivity?: Array<Record<string, unknown>>;
  deals: Array<Record<string, unknown>>;
  sellers: Array<Record<string, unknown>>;
  categories: Array<Record<string, unknown>>;
  locations: Array<Record<string, unknown>>;
  feedback: Array<Record<string, unknown>>;
  reports: Array<Record<string, unknown>>;
  notifications: Array<Record<string, unknown>>;
}

export default function AdminPanelClient({ adminEmail }: { adminEmail?: string }) {
  const router = useRouter();
  const [tab, setTab] = useState<AdminTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [data, setData] = useState<AdminDataset | null>(null);
  const [loading, setLoading] = useState(true);
  const [busyMsg, setBusyMsg] = useState('');
  const [error, setError] = useState('');

  // Property filters, inspector & Add modal
  const [propFilter, setPropFilter] = useState('all');
  const [propSearch, setPropSearch] = useState('');
  const [selectedPropId, setSelectedPropId] = useState<string | null>(null);
  const [addModalOpen, setAddModalOpen] = useState(false);

  // Sellers search & drill-down
  const [sellerSearch, setSellerSearch] = useState('');
  const [selectedSellerId, setSelectedSellerId] = useState<string | null>(null);

  // Enquiries search, filter & per-card note draft
  const [enqFilter, setEnqFilter] = useState('all');
  const [enqSearch, setEnqSearch] = useState('');
  const [enqNotesDraft, setEnqNotesDraft] = useState<Record<string, string>>({});

  // Deal Management state (Manual prices only — no commission calculator)
  const [dealId, setDealId] = useState<string>('');
  const [dealPropId, setDealPropId] = useState<string>('');
  const [dealBuyerName, setDealBuyerName] = useState('');
  const [dealBuyerMobile, setDealBuyerMobile] = useState('');
  const [dealAskingPrice, setDealAskingPrice] = useState('');
  const [dealUpdatedPublicPrice, setDealUpdatedPublicPrice] = useState('');
  const [dealFinalValue, setDealFinalValue] = useState('');
  const [dealStatus, setDealStatus] = useState<'active' | 'negotiation' | 'finalized' | 'cancelled'>('active');
  const [dealNotes, setDealNotes] = useState('');

  const callAdminApi = useCallback(async (payload: Record<string, unknown>) => {
    const res = await fetch('/api/admin/action', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (!res.ok) {
      throw new Error(json.error || 'Admin operation failed');
    }
    return json;
  }, []);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await callAdminApi({ action: 'get_dashboard_data' });
      const ds = res as AdminDataset;
      setData(ds);
      const drafts: Record<string, string> = {};
      (ds.enquiries || []).forEach((e) => {
        drafts[String(e.id)] = String(e.internal_notes || '');
      });
      setEnqNotesDraft(drafts);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load admin data');
    } finally {
      setLoading(false);
    }
  }, [callAdminApi]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/admin/property-bazaar/login/');
    router.refresh();
  }

  async function handlePropertyAction(
    propertyId: string,
    subAction: string,
    payload: Record<string, unknown> = {}
  ) {
    setBusyMsg(`Processing ${subAction.replace('_', ' ')}...`);
    setError('');
    try {
      await callAdminApi({ action: 'property_action', propertyId, subAction, payload });
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Action failed');
    } finally {
      setBusyMsg('');
    }
  }

  async function handleCreateAdminProperty(payload: {
    property: Record<string, unknown>;
    images: Array<{ storage_path: string; public_url: string }>;
  }) {
    const res = await callAdminApi({
      action: 'create_admin_property',
      property: payload.property,
      images: payload.images,
    });
    await loadAll();
    if (res?.property?.id) {
      setSelectedPropId(String(res.property.id));
    }
  }

  async function openPrivateDocument(storagePath: string, documentId: string) {
    try {
      const res = await callAdminApi({
        action: 'get_signed_document_url',
        storagePath,
        documentId,
      });
      if (res.signedUrl) {
        window.open(res.signedUrl, '_blank', 'noopener,noreferrer');
      }
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Unable to generate signed document link');
    }
  }

  async function handleExport(exportType: 'properties' | 'deals' | 'enquiries' | 'sellers') {
    try {
      const res = await callAdminApi({ action: 'export_csv', exportType });
      const blob = new Blob([res.csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = res.filename || `${exportType}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Export failed');
    }
  }

  function selectPropertyForDeal(propId: string) {
    setDealPropId(propId);
    const priv = data?.privateDetails.find((p) => p.property_id === propId);
    const prop = data?.properties.find((p) => p.id === propId);
    const existingDeal = data?.deals.find((d) => d.property_id === propId);

    if (existingDeal) {
      setDealId(String(existingDeal.id));
      setDealBuyerName(String(existingDeal.buyer_name || ''));
      setDealBuyerMobile(String(existingDeal.buyer_mobile || ''));
      setDealAskingPrice(String(existingDeal.seller_original_asking_price || ''));
      setDealUpdatedPublicPrice(String(existingDeal.final_public_selling_price || ''));
      setDealFinalValue(String(existingDeal.final_negotiated_deal_price || ''));
      setDealStatus(existingDeal.deal_status as typeof dealStatus);
      setDealNotes(String(existingDeal.internal_deal_notes || ''));
    } else {
      setDealId('');
      const ask = Number(priv?.original_asking_price || 0);
      setDealBuyerName('');
      setDealBuyerMobile('');
      setDealAskingPrice(String(ask));
      setDealUpdatedPublicPrice(
        prop?.public_price !== null && prop?.public_price !== undefined
          ? String(prop.public_price)
          : String(ask)
      );
      setDealFinalValue('');
      setDealStatus('active');
      setDealNotes('');
    }
  }

  async function saveDeal(e: React.FormEvent) {
    e.preventDefault();
    if (!dealPropId) return;
    setBusyMsg('Saving deal...');
    setError('');
    try {
      await callAdminApi({
        action: 'upsert_deal',
        deal: {
          id: dealId || undefined,
          property_id: dealPropId,
          buyer_name: dealBuyerName,
          buyer_mobile: dealBuyerMobile,
          seller_original_asking_price: Number(dealAskingPrice),
          final_public_selling_price: dealUpdatedPublicPrice.trim()
            ? Number(dealUpdatedPublicPrice)
            : Number(dealAskingPrice),
          final_negotiated_deal_price: dealFinalValue ? Number(dealFinalValue) : null,
          deal_status: dealStatus,
          internal_deal_notes: dealNotes,
        },
      });
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Deal save failed');
    } finally {
      setBusyMsg('');
    }
  }

  if (loading && !data) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center text-sm font-bold text-[#123B68]">
        Loading Secure Admin Workspace...
      </div>
    );
  }

  const props = (data?.properties || []).filter((p) => p.status !== 'deleted');
  const privMap = new Map((data?.privateDetails || []).map((p) => [String(p.property_id), p]));
  const propById = new Map(props.map((p) => [String(p.id), p]));
  const imgsByProp = new Map<string, Array<Record<string, unknown>>>();
  (data?.images || []).forEach((img) => {
    const pid = String(img.property_id);
    imgsByProp.set(pid, [...(imgsByProp.get(pid) || []), img]);
  });
  const docsByProp = new Map<string, Array<Record<string, unknown>>>();
  (data?.documents || []).forEach((doc) => {
    const pid = String(doc.property_id);
    docsByProp.set(pid, [...(docsByProp.get(pid) || []), doc]);
  });
  const notesByProp = new Map<string, Array<Record<string, unknown>>>();
  (data?.adminNotes || []).forEach((n) => {
    const pid = String(n.property_id);
    notesByProp.set(pid, [...(notesByProp.get(pid) || []), n]);
  });
  const actByEnq = new Map<string, Array<Record<string, unknown>>>();
  (data?.enquiryActivity || []).forEach((a) => {
    const eid = String(a.enquiry_id);
    actByEnq.set(eid, [...(actByEnq.get(eid) || []), a]);
  });

  const deals = data?.deals || [];
  const enquiries = data?.enquiries || [];
  const sellers = data?.sellers || [];
  const sellerById = new Map(sellers.map((s) => [String(s.id), s]));

  const metrics = {
    totalProps: props.length,
    pending: props.filter((p) => p.status === 'pending').length,
    approved: props.filter((p) => p.status === 'approved').length,
    rejected: props.filter((p) => p.status === 'rejected').length,
    sold: props.filter((p) => p.status === 'sold').length,
    rented: props.filter((p) => p.status === 'rented').length,
    onHold: props.filter((p) => p.status === 'on_hold').length,
    totalSellers: sellers.length,
    enquiries: enquiries.length,
    finalizedDeals: deals.filter((d) => d.deal_status === 'finalized').length,
  };

  const pSearch = propSearch.trim().toLowerCase();
  const filteredProperties = props.filter((p) => {
    const matchesStatus = propFilter === 'all' ? true : p.status === propFilter;
    if (!matchesStatus) return false;
    if (!pSearch) return true;
    const pv = privMap.get(String(p.id));
    return [p.property_code, p.title, p.locality, pv?.seller_full_name, pv?.seller_mobile]
      .filter(Boolean)
      .some((v) => String(v).toLowerCase().includes(pSearch));
  });

  const sSearch = sellerSearch.trim().toLowerCase();
  const filteredSellers = sellers.filter((s) =>
    !sSearch
      ? true
      : [s.full_name, s.phone, s.email, s.city]
          .filter(Boolean)
          .some((v) => String(v).toLowerCase().includes(sSearch))
  );

  const eSearch = enqSearch.trim().toLowerCase();
  const filteredEnquiries = enquiries.filter((e) => {
    const matchesStatus = enqFilter === 'all' ? true : e.status === enqFilter;
    if (!matchesStatus) return false;
    if (!eSearch) return true;
    const relProp = e.property_id ? propById.get(String(e.property_id)) : null;
    return [
      e.property_code,
      e.buyer_name,
      e.buyer_mobile,
      e.buyer_email,
      relProp?.title,
      relProp?.locality,
    ]
      .filter(Boolean)
      .some((v) => String(v).toLowerCase().includes(eSearch));
  });

  const inspectedProp = selectedPropId ? propById.get(selectedPropId) || null : null;
  const inspectedPriv = selectedPropId ? privMap.get(selectedPropId) || null : null;
  const selectedSeller = selectedSellerId ? sellerById.get(selectedSellerId) || null : null;
  const selectedSellerProps = selectedSellerId
    ? props.filter((p) => String(p.seller_id) === selectedSellerId)
    : [];

  const navItems: Array<{
    id: AdminTab;
    label: string;
    badge?: number;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
    { id: 'properties', label: 'Properties', badge: props.length, icon: Building2 },
    { id: 'sellers', label: 'Sellers', badge: sellers.length, icon: Users },
    { id: 'enquiries', label: 'Buyer Enquiries', badge: enquiries.length, icon: PhoneCall },
    { id: 'deals', label: 'Deals', badge: deals.length, icon: Handshake },
    { id: 'feedback_reviews', label: 'Feedback & Reviews', icon: MessageSquareHeart },
    { id: 'reports', label: 'Reports & CSV Export', icon: FileBarChart2 },
  ];

  function selectTab(next: AdminTab) {
    setTab(next);
    setSidebarOpen(false);
  }

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">
      {/* Admin Top Header */}
      <header className="bg-[#0a1f3d] text-white border-b border-white/10 sticky top-0 z-40">
        <div className="px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen((v) => !v)}
              className="lg:hidden p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white"
              aria-label="Toggle Admin Navigation"
            >
              {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <img
              src="/images/apr-group-of-company-logo.png"
              alt="APR Group Logo"
              className="h-9 w-auto bg-white rounded-lg px-2 py-1 hidden sm:block"
            />
            <div>
              <div className="font-extrabold text-sm">Property Bazaar — Admin Panel</div>
              <div className="text-[11px] text-teal-200 truncate max-w-[200px] sm:max-w-xs">
                {adminEmail || 'Authorized Admin'}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadAll}
              className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white"
              title="Refresh data"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <Link
              href="/property-bazaar/"
              className="hidden sm:inline-block px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold"
            >
              Public Marketplace
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-600/90 hover:bg-red-600 text-xs font-bold"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1 flex relative">
        {/* Responsive Sidebar */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-slate-900/50 z-30 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
        <aside
          className={`fixed lg:sticky top-16 left-0 z-30 h-[calc(100vh-4rem)] w-64 bg-white border-r border-slate-200 flex flex-col justify-between transition-transform duration-200 lg:translate-x-0 ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <nav className="p-3 space-y-1 overflow-y-auto" aria-label="Admin Sidebar">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectTab(item.id)}
                  className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold transition ${
                    active
                      ? 'bg-[#123B68] text-white shadow-sm'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className={`w-4 h-4 ${active ? 'text-teal-300' : 'text-[#2785A8]'}`} />
                    <span>{item.label}</span>
                  </span>
                  {item.badge !== undefined && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                        active ? 'bg-white/20 text-white' : 'bg-slate-100 text-[#123B68]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="p-4 border-t border-slate-100 text-[11px] text-slate-500 space-y-1 bg-slate-50/70">
            <div className="font-bold text-[#123B68]">Private Admin Workspace</div>
            <div>Bhadohi District Operations</div>
            <div>Manual property pricing enabled.</div>
          </div>
        </aside>

        {/* Main Workspace */}
        <main className="flex-1 p-4 sm:p-6 max-w-full overflow-x-hidden space-y-5">
          {(error || busyMsg) && (
            <div
              className={`p-3 rounded-xl text-xs font-bold ${
                error
                  ? 'bg-red-100 text-red-800 border border-red-200'
                  : 'bg-sky-100 text-[#123B68] border border-sky-200'
              }`}
            >
              {error || busyMsg}
            </div>
          )}

          {/* TAB 1: DASHBOARD OVERVIEW */}
          {tab === 'overview' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-xl font-extrabold text-[#123B68]">Marketplace Overview</h1>
                  <p className="text-xs text-slate-500">
                    Real-time snapshot of Bhadohi listings, sellers, buyer callback enquiries, and finalized deals.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    selectTab('properties');
                    setAddModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#168C91] hover:bg-[#123B68] text-white text-xs font-bold transition"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Add Property</span>
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-4">
                {[
                  { label: 'Total Properties', val: metrics.totalProps },
                  { label: 'Pending Approval', val: metrics.pending, highlight: 'text-amber-600' },
                  { label: 'Approved & Active', val: metrics.approved, highlight: 'text-emerald-600' },
                  { label: 'Rejected Listings', val: metrics.rejected, highlight: 'text-red-600' },
                  { label: 'Sold Properties', val: metrics.sold, highlight: 'text-[#123B68]' },
                  { label: 'Rented Properties', val: metrics.rented, highlight: 'text-[#2785A8]' },
                  { label: 'On-Hold Properties', val: metrics.onHold, highlight: 'text-amber-700' },
                  { label: 'Total Sellers', val: metrics.totalSellers },
                  { label: 'Buyer Enquiries', val: metrics.enquiries, highlight: 'text-[#2785A8]' },
                  { label: 'Finalized Deals', val: metrics.finalizedDeals, highlight: 'text-emerald-700' },
                ].map((m) => (
                  <div key={m.label} className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
                    <div className="text-[11px] font-bold uppercase text-slate-400">{m.label}</div>
                    <div className={`text-2xl font-extrabold mt-1 ${m.highlight || 'text-[#123B68]'}`}>
                      {m.val}
                    </div>
                  </div>
                ))}
              </div>

              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 font-extrabold text-[#123B68]">
                    <Bell className="w-4 h-4 text-[#168C91]" />
                    <h2>Recent Admin Notifications</h2>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await callAdminApi({ action: 'mark_notifications_read' });
                      await loadAll();
                    }}
                    className="text-xs font-bold text-[#2785A8] hover:underline"
                  >
                    Mark all read
                  </button>
                </div>
                <div className="space-y-2 max-h-72 overflow-y-auto">
                  {(data?.notifications || []).length === 0 ? (
                    <p className="text-xs text-slate-400">No admin notifications yet.</p>
                  ) : (
                    (data?.notifications || []).map((n) => (
                      <div
                        key={String(n.id)}
                        className={`p-3 rounded-xl border text-xs ${
                          n.is_read ? 'bg-slate-50 border-slate-200' : 'bg-sky-50 border-sky-200'
                        }`}
                      >
                        <div className="font-bold text-[#123B68]">{String(n.title)}</div>
                        <div className="text-slate-600 mt-0.5">{String(n.message)}</div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: PROPERTY MANAGEMENT */}
          {tab === 'properties' && (
            <div className="space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setAddModalOpen(true)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#168C91] hover:bg-[#123B68] text-white text-xs font-bold shadow-xs transition"
                  >
                    <PlusCircle className="w-4 h-4" />
                    <span>Add Property</span>
                  </button>
                  {['all', 'pending', 'approved', 'rejected', 'on_hold', 'sold', 'rented', 'unavailable'].map(
                    (st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setPropFilter(st)}
                        className={`px-3 py-1.5 rounded-full text-xs font-bold border uppercase ${
                          propFilter === st
                            ? 'bg-[#123B68] text-white border-[#123B68]'
                            : 'bg-white text-slate-600 border-slate-200'
                        }`}
                      >
                        {st.replace('_', ' ')}
                      </button>
                    )
                  )}
                </div>

                <div className="relative w-full md:w-72">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    value={propSearch}
                    onChange={(e) => setPropSearch(e.target.value)}
                    placeholder="Search code, title, locality, seller..."
                    className="w-full h-10 pl-9 pr-3 rounded-xl border border-slate-300 bg-white text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-7 space-y-3">
                  {filteredProperties.length === 0 ? (
                    <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-500">
                      No properties match your current filter/search. Click <strong>Add Property</strong> to create one directly.
                    </div>
                  ) : (
                    filteredProperties.map((p) => {
                      const pid = String(p.id);
                      const pv = privMap.get(pid);
                      const cat = p.category as { name?: string } | null;
                      const askingVal = Number(pv?.original_asking_price || 0);
                      const updatedVal =
                        p.public_price !== null && p.public_price !== undefined
                          ? Number(p.public_price)
                          : askingVal;
                      return (
                        <div
                          key={pid}
                          onClick={() => setSelectedPropId(pid)}
                          className={`bg-white p-4 rounded-2xl border cursor-pointer transition ${
                            selectedPropId === pid
                              ? 'border-[#2785A8] ring-2 ring-[#2785A8]/20'
                              : 'border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="font-mono text-xs font-bold text-[#2785A8]">
                              {String(p.property_code)}
                            </span>
                            <div className="flex flex-wrap items-center gap-1.5">
                              {Boolean(p.is_admin_created) && (
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-100 text-purple-800">
                                  ADMIN CREATED
                                </span>
                              )}
                              {Boolean(p.is_featured) && (
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                                  FEATURED
                                </span>
                              )}
                              {Boolean(p.is_apr_verified) && (
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                                  VERIFIED
                                </span>
                              )}
                              <span className="text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-slate-100 text-[#123B68]">
                                {String(p.status)}
                              </span>
                            </div>
                          </div>
                          <h3 className="font-bold text-[#123B68] text-sm">{String(p.title)}</h3>
                          <div className="text-xs text-slate-500 mt-1">
                            {cat?.name} · {String(p.area_value)} {String(p.area_unit)} · {String(p.locality)}
                          </div>
                          <div className="flex flex-wrap gap-4 text-xs mt-2 pt-2 border-t border-slate-100">
                            <span>
                              Seller: <strong>{String(pv?.seller_full_name || 'N/A')}</strong> ({String(pv?.seller_mobile || '')})
                            </span>
                            <span>
                              Seller Asking: <strong className="text-amber-800">{formatINR(askingVal)}</strong>
                            </span>
                            <span>
                              Admin Updated: <strong className="text-[#168C91]">{formatINR(updatedVal)}</strong>
                            </span>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                <AdminPropertyInspector
                  property={inspectedProp}
                  privateDetail={inspectedPriv}
                  images={inspectedProp ? imgsByProp.get(String(inspectedProp.id)) || [] : []}
                  documents={inspectedProp ? docsByProp.get(String(inspectedProp.id)) || [] : []}
                  notes={inspectedProp ? notesByProp.get(String(inspectedProp.id)) || [] : []}
                  categories={data?.categories || []}
                  locations={data?.locations || []}
                  onPropertyAction={handlePropertyAction}
                  onOpenDocument={openPrivateDocument}
                  onClearSelection={() => setSelectedPropId(null)}
                />
              </div>
            </div>
          )}

          {/* TAB 3: SELLERS MANAGEMENT */}
          {tab === 'sellers' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h1 className="text-lg font-extrabold text-[#123B68]">
                  Registered Sellers ({filteredSellers.length})
                </h1>
                <div className="relative w-full sm:w-72">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    value={sellerSearch}
                    onChange={(e) => setSellerSearch(e.target.value)}
                    placeholder="Search seller name, mobile, email..."
                    className="w-full h-10 pl-9 pr-3 rounded-xl border border-slate-300 bg-white text-xs"
                  />
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 border-b border-slate-200 text-[#123B68] uppercase">
                      <tr>
                        <th className="py-3 px-4">Seller Name</th>
                        <th className="py-3 px-4">Mandatory Phone</th>
                        <th className="py-3 px-4">Email</th>
                        <th className="py-3 px-4">City</th>
                        <th className="py-3 px-4">Properties</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredSellers.map((s) => {
                        const sid = String(s.id);
                        const count = props.filter((p) => String(p.seller_id) === sid).length;
                        const blocked = Boolean(s.is_blocked);
                        return (
                          <tr key={sid} className="border-b border-slate-100 hover:bg-slate-50/70">
                            <td className="py-3 px-4 font-bold text-[#123B68]">
                              {String(s.full_name || 'Unnamed')}
                            </td>
                            <td className="py-3 px-4 font-mono">{String(s.phone || 'N/A')}</td>
                            <td className="py-3 px-4">{String(s.email || 'N/A')}</td>
                            <td className="py-3 px-4">{String(s.city || 'Bhadohi')}</td>
                            <td className="py-3 px-4">
                              <button
                                type="button"
                                onClick={() =>
                                  setSelectedSellerId((cur) => (cur === sid ? null : sid))
                                }
                                className="px-2.5 py-1 rounded-lg bg-sky-50 text-[#2785A8] font-bold hover:bg-sky-100"
                              >
                                View ({count})
                              </button>
                            </td>
                            <td className="py-3 px-4">
                              <span
                                className={`px-2 py-0.5 rounded-full font-bold ${
                                  blocked ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'
                                }`}
                              >
                                {blocked ? 'Blocked' : 'Active'}
                              </span>
                            </td>
                            <td className="py-3 px-4">
                              <button
                                type="button"
                                onClick={async () => {
                                  await callAdminApi({
                                    action: 'manage_seller',
                                    sellerId: sid,
                                    is_blocked: !blocked,
                                    blocked_reason: !blocked ? 'Suspended by Admin' : null,
                                  });
                                  await loadAll();
                                }}
                                className={`px-3 py-1 rounded-lg font-bold text-white ${
                                  blocked ? 'bg-emerald-600' : 'bg-red-600'
                                }`}
                              >
                                {blocked ? 'Unblock' : 'Block'}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {selectedSeller && (
                <div className="bg-white rounded-2xl border border-[#2785A8]/40 p-5 shadow-xs space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-extrabold text-[#123B68]">
                      Submitted Properties for {String(selectedSeller.full_name || selectedSeller.email)} ({selectedSellerProps.length})
                    </h2>
                    <button
                      type="button"
                      onClick={() => setSelectedSellerId(null)}
                      className="text-xs font-bold text-slate-500 hover:text-[#123B68]"
                    >
                      Close
                    </button>
                  </div>
                  {selectedSellerProps.length === 0 ? (
                    <p className="text-xs text-slate-400">This seller has not submitted any properties yet.</p>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {selectedSellerProps.map((sp) => {
                        const pv = privMap.get(String(sp.id));
                        return (
                          <div
                            key={String(sp.id)}
                            className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2 text-xs"
                          >
                            <div>
                              <div className="font-mono font-bold text-[#2785A8]">{String(sp.property_code)}</div>
                              <div className="font-bold text-[#123B68]">{String(sp.title)}</div>
                              <div className="text-slate-500">
                                Status: <strong>{String(sp.status)}</strong> · Asking:{' '}
                                {formatINR(Number(pv?.original_asking_price || 0))} · Updated:{' '}
                                {formatINR((sp.public_price ?? pv?.original_asking_price) as number | null)}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedPropId(String(sp.id));
                                setPropFilter('all');
                                selectTab('properties');
                              }}
                              className="px-3 py-1.5 rounded-lg bg-[#123B68] text-white font-bold shrink-0"
                            >
                              Manage
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: BUYER ENQUIRIES */}
          {tab === 'enquiries' && (
            <div className="space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2">
                  {[{ value: 'all', label: 'All' }, ...ENQUIRY_STATUSES].map((s) => (
                    <button
                      key={s.value}
                      type="button"
                      onClick={() => setEnqFilter(s.value)}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold border ${
                        enqFilter === s.value
                          ? 'bg-[#123B68] text-white border-[#123B68]'
                          : 'bg-white text-slate-600 border-slate-200'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
                <div className="relative w-full md:w-72">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    value={enqSearch}
                    onChange={(e) => setEnqSearch(e.target.value)}
                    placeholder="Search buyer, mobile, property..."
                    className="w-full h-10 pl-9 pr-3 rounded-xl border border-slate-300 bg-white text-xs"
                  />
                </div>
              </div>

              <div className="space-y-3">
                {filteredEnquiries.length === 0 ? (
                  <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-500">
                    No buyer callback enquiries found.
                  </div>
                ) : (
                  filteredEnquiries.map((e) => {
                    const eid = String(e.id);
                    const relProp = e.property_id ? propById.get(String(e.property_id)) : null;
                    const history = actByEnq.get(eid) || [];
                    return (
                      <div key={eid} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-sky-50 text-[#2785A8]">
                                {String(e.property_code)}
                              </span>
                              <span className="text-sm font-extrabold text-[#123B68]">
                                {String(e.buyer_name)}
                              </span>
                              <a
                                href={`tel:${String(e.buyer_mobile || '')}`}
                                className="text-xs font-bold text-[#168C91] hover:underline"
                              >
                                {String(e.buyer_mobile)}
                              </a>
                            </div>
                            {relProp && (
                              <div className="text-xs font-semibold text-slate-700">
                                Related Property: {String(relProp.title)} ({String(relProp.locality)})
                              </div>
                            )}
                            <p className="text-xs text-slate-600">{String(e.message || 'Callback requested')}</p>
                            <div className="text-[11px] text-slate-400">
                              Preferred: {String(e.preferred_callback_time || 'Anytime')} · Email:{' '}
                              {String(e.buyer_email || 'N/A')} · {new Date(String(e.created_at)).toLocaleString('en-IN')}
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <select
                              value={String(e.status)}
                              onChange={async (ev) => {
                                await callAdminApi({
                                  action: 'update_enquiry',
                                  enquiryId: e.id,
                                  status: ev.target.value,
                                });
                                await loadAll();
                              }}
                              className="h-9 px-3 rounded-lg border border-slate-300 text-xs font-bold bg-white"
                            >
                              {ENQUIRY_STATUSES.map((s) => (
                                <option key={s.value} value={s.value}>
                                  {s.label}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row gap-2">
                          <input
                            type="text"
                            value={enqNotesDraft[eid] ?? ''}
                            onChange={(ev) =>
                              setEnqNotesDraft((prev) => ({ ...prev, [eid]: ev.target.value }))
                            }
                            placeholder="Internal follow-up note (site visit date, call feedback, negotiation status)..."
                            className="flex-1 h-9 px-3 rounded-lg border border-slate-300 text-xs"
                          />
                          <button
                            type="button"
                            onClick={async () => {
                              setBusyMsg('Saving enquiry note...');
                              try {
                                await callAdminApi({
                                  action: 'update_enquiry',
                                  enquiryId: eid,
                                  internal_notes: enqNotesDraft[eid] || '',
                                  activity_note: enqNotesDraft[eid] || '',
                                });
                                await loadAll();
                              } finally {
                                setBusyMsg('');
                              }
                            }}
                            className="px-4 h-9 rounded-lg bg-[#123B68] text-white text-xs font-bold shrink-0"
                          >
                            Save Note
                          </button>
                        </div>

                        {history.length > 0 && (
                          <div className="text-[11px] text-slate-500 space-y-1 bg-slate-50 p-2.5 rounded-lg">
                            <div className="font-bold text-slate-600">Follow-up History:</div>
                            {history.slice(0, 3).map((h) => (
                              <div key={String(h.id)}>
                                • {String(h.notes || h.action_type)} ({new Date(String(h.created_at)).toLocaleDateString('en-IN')})
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* TAB 5: DEAL MANAGEMENT (NO COMMISSION SECTION OR 2% RESTRICTION) */}
          {tab === 'deals' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <form
                onSubmit={saveDeal}
                className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4"
              >
                <h2 className="text-lg font-extrabold text-[#123B68]">Deal Management</h2>
                <p className="text-xs text-slate-500">
                  Track property deal stages, manual Updated Price, and buyer negotiation progress.
                </p>

                <div>
                  <label className="block text-xs font-bold text-[#123B68] mb-1">Select Property *</label>
                  <select
                    required
                    value={dealPropId}
                    onChange={(e) => selectPropertyForDeal(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm bg-white"
                  >
                    <option value="">-- Choose Property --</option>
                    {props.map((p) => (
                      <option key={String(p.id)} value={String(p.id)}>
                        {String(p.property_code)} — {String(p.title)}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-amber-800 mb-1">
                      Seller Asking Price (₹)
                    </label>
                    <input
                      type="number"
                      required
                      value={dealAskingPrice}
                      onChange={(e) => setDealAskingPrice(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg border border-amber-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#168C91] mb-1">
                      Admin Updated Price (₹)
                    </label>
                    <input
                      type="number"
                      value={dealUpdatedPublicPrice}
                      onChange={(e) => setDealUpdatedPublicPrice(e.target.value)}
                      placeholder="Blank = Asking Price"
                      className="w-full h-10 px-3 rounded-lg border border-teal-300 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-[#123B68] mb-1">
                      Final Deal Value (₹)
                    </label>
                    <input
                      type="number"
                      value={dealFinalValue}
                      onChange={(e) => setDealFinalValue(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#123B68] mb-1">Deal Status</label>
                    <select
                      value={dealStatus}
                      onChange={(e) => setDealStatus(e.target.value as typeof dealStatus)}
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm bg-white"
                    >
                      <option value="active">Active</option>
                      <option value="negotiation">Negotiation</option>
                      <option value="finalized">Finalized</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-[#123B68] mb-1">Buyer Name</label>
                    <input
                      type="text"
                      value={dealBuyerName}
                      onChange={(e) => setDealBuyerName(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#123B68] mb-1">Buyer Mobile</label>
                    <input
                      type="text"
                      value={dealBuyerMobile}
                      onChange={(e) => setDealBuyerMobile(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#123B68] mb-1">Internal Deal Notes</label>
                  <textarea
                    rows={2}
                    value={dealNotes}
                    onChange={(e) => setDealNotes(e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-slate-300 text-xs"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-[#123B68] hover:bg-[#2785A8] text-white font-bold text-sm transition"
                >
                  Save Deal Record
                </button>
              </form>

              <div className="lg:col-span-7 space-y-3">
                <h3 className="font-extrabold text-[#123B68]">Deals Ledger ({deals.length})</h3>
                {deals.length === 0 ? (
                  <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center text-xs text-slate-500">
                    No deals recorded yet. Select a property on the left to record a deal.
                  </div>
                ) : (
                  deals.map((d) => {
                    const prop = propById.get(String(d.property_id));
                    const seller = sellerById.get(String(d.seller_id));
                    return (
                      <div
                        key={String(d.id)}
                        onClick={() => selectPropertyForDeal(String(d.property_id))}
                        className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs cursor-pointer hover:border-[#2785A8] space-y-2"
                      >
                        <div className="flex flex-wrap justify-between items-center gap-2">
                          <div>
                            <span className="font-mono text-xs font-bold text-[#2785A8] mr-2">
                              {prop ? String(prop.property_code) : String(d.property_id).slice(0, 8)}
                            </span>
                            <span className="font-bold text-xs text-[#123B68]">
                              {prop ? String(prop.title) : 'Property Deal'}
                            </span>
                          </div>
                          <span className="text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-slate-100 text-[#123B68]">
                            {String(d.deal_status)}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500">
                          Seller: <strong>{seller ? String(seller.full_name || seller.email) : 'N/A'}</strong> · Buyer:{' '}
                          <strong>{String(d.buyer_name || 'N/A')}</strong> ({String(d.buyer_mobile || 'N/A')})
                        </div>
                        <div className="grid grid-cols-3 gap-2 text-xs pt-2 border-t border-slate-100">
                          <div>
                            <span className="text-slate-400">Asking:</span>{' '}
                            <strong>{formatINR(Number(d.seller_original_asking_price))}</strong>
                          </div>
                          <div>
                            <span className="text-slate-400">Updated:</span>{' '}
                            <strong className="text-[#168C91]">
                              {formatINR(Number(d.final_public_selling_price))}
                            </strong>
                          </div>
                          <div>
                            <span className="text-slate-400">Deal Value:</span>{' '}
                            <strong>{formatINR(d.final_negotiated_deal_price as number | null)}</strong>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* TAB 6: FEEDBACK & REVIEWS */}
          {tab === 'feedback_reviews' && (
            <div className="space-y-6">
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-base font-extrabold text-[#123B68]">
                    Google Reviews &amp; Reputation Integration
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Live Google Reviews remain synced via <code className="font-mono">/reviews/</code> and <code className="font-mono">/api/reviews/</code>.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <a
                    href="/reviews/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-[#123B68] hover:text-white text-xs font-bold text-[#123B68] transition"
                  >
                    <span>Open Live Reviews Page</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <a
                    href={SITE_CONFIG.googleReviewUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#168C91] hover:bg-[#123B68] text-white text-xs font-bold transition"
                  >
                    <span>Google Review Link</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-3">
                  <h3 className="font-extrabold text-[#123B68]">
                    Marketplace Customer Feedback ({(data?.feedback || []).length})
                  </h3>
                  <div className="space-y-2 max-h-96 overflow-y-auto text-xs">
                    {(data?.feedback || []).length === 0 ? (
                      <p className="text-slate-400">No marketplace feedback submitted yet.</p>
                    ) : (
                      (data?.feedback || []).map((f) => (
                        <div
                          key={String(f.id)}
                          className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-start justify-between gap-2"
                        >
                          <div>
                            <div className="font-bold text-amber-600">
                              {'★'.repeat(Number(f.rating || 5))} ({String(f.rating)}/5)
                            </div>
                            <div className="text-slate-700 mt-1">
                              {String(f.feedback_text || 'No written comments')}
                            </div>
                            <div className="text-slate-400 mt-1">
                              {String(f.listing_experience || '')} · {String(f.admin_support_experience || '')}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={async () => {
                              if (!confirm('Delete this feedback entry?')) return;
                              await callAdminApi({ action: 'delete_feedback', feedbackId: f.id });
                              await loadAll();
                            }}
                            className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                            title="Delete feedback"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-3">
                  <h3 className="font-extrabold text-[#123B68]">
                    Property Listing Reports ({(data?.reports || []).length})
                  </h3>
                  <div className="space-y-2 max-h-96 overflow-y-auto text-xs">
                    {(data?.reports || []).length === 0 ? (
                      <p className="text-slate-400">No listing reports filed.</p>
                    ) : (
                      (data?.reports || []).map((r) => (
                        <div
                          key={String(r.id)}
                          className="p-3 rounded-xl bg-red-50 border border-red-200 flex items-center justify-between gap-2"
                        >
                          <div>
                            <div className="font-bold text-red-900">{String(r.reason)}</div>
                            <div className="text-red-700">{String(r.details || '')}</div>
                          </div>
                          <select
                            value={String(r.status)}
                            onChange={async (ev) => {
                              await callAdminApi({
                                action: 'update_report',
                                reportId: r.id,
                                status: ev.target.value,
                              });
                              await loadAll();
                            }}
                            className="h-8 px-2 rounded border border-red-300 bg-white text-xs font-bold"
                          >
                            <option value="open">Open</option>
                            <option value="reviewed">Reviewed</option>
                            <option value="resolved">Resolved</option>
                            <option value="dismissed">Dismissed</option>
                          </select>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 7: REPORTS & CSV EXPORT (NO ACTIVITY LOGS) */}
          {tab === 'reports' && (
            <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-5">
              <div>
                <h2 className="text-base font-extrabold text-[#123B68]">
                  Business Reports &amp; CSV Export
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Download spreadsheet-ready CSV exports of properties, buyer enquiries, deals, and seller accounts.
                </p>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-slate-400 font-bold uppercase">Live Conversion Rate</div>
                  <div className="text-lg font-extrabold text-[#123B68] mt-1">
                    {metrics.enquiries > 0
                      ? `${Math.round((metrics.finalizedDeals / metrics.enquiries) * 100)}%`
                      : '0%'}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-slate-400 font-bold uppercase">Approved Active</div>
                  <div className="text-lg font-extrabold text-emerald-700 mt-1">
                    {metrics.approved}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-slate-400 font-bold uppercase">Sold / Rented</div>
                  <div className="text-lg font-extrabold text-[#2785A8] mt-1">
                    {metrics.sold} / {metrics.rented}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-slate-400 font-bold uppercase">Deals Finalized</div>
                  <div className="text-lg font-extrabold text-[#168C91] mt-1">
                    {metrics.finalizedDeals}
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap gap-3">
                {(['properties', 'enquiries', 'deals', 'sellers'] as const).map((ex) => (
                  <button
                    key={ex}
                    type="button"
                    onClick={() => handleExport(ex)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#123B68] hover:bg-[#2785A8] text-white text-xs font-bold transition"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download {ex.toUpperCase()} CSV</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>

      <AdminAddPropertyModal
        open={addModalOpen}
        categories={data?.categories || []}
        locations={data?.locations || []}
        onClose={() => setAddModalOpen(false)}
        onCreate={handleCreateAdminProperty}
      />
    </div>
  );
}
