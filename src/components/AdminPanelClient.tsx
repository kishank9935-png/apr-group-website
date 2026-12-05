'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  LayoutDashboard,
  Building2,
  Calculator,
  PhoneCall,
  Users,
  MapPin,
  MessageSquareWarning,
  Download,
  LogOut,
  CheckCircle2,
  XCircle,
  PauseCircle,
  Trash2,
  Sparkles,
  BadgeCheck,
  FileText,
  RefreshCw,
  Bell,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { ENQUIRY_STATUSES, formatINR } from '@/lib/constants';

type AdminTab =
  | 'overview'
  | 'properties'
  | 'deals'
  | 'enquiries'
  | 'sellers'
  | 'catalog'
  | 'feedback_logs';

interface AdminDataset {
  properties: Array<Record<string, unknown>>;
  privateDetails: Array<Record<string, unknown>>;
  images: Array<Record<string, unknown>>;
  documents: Array<Record<string, unknown>>;
  adminNotes: Array<Record<string, unknown>>;
  enquiries: Array<Record<string, unknown>>;
  deals: Array<Record<string, unknown>>;
  commissionRecords: Array<Record<string, unknown>>;
  sellers: Array<Record<string, unknown>>;
  categories: Array<Record<string, unknown>>;
  locations: Array<Record<string, unknown>>;
  feedback: Array<Record<string, unknown>>;
  reports: Array<Record<string, unknown>>;
  notifications: Array<Record<string, unknown>>;
  activityLogs: Array<Record<string, unknown>>;
  consents: Array<Record<string, unknown>>;
}

export default function AdminPanelClient({ adminEmail }: { adminEmail?: string }) {
  const router = useRouter();
  const [tab, setTab] = useState<AdminTab>('overview');
  const [data, setData] = useState<AdminDataset | null>(null);
  const [loading, setLoading] = useState(true);
  const [busyMsg, setBusyMsg] = useState('');
  const [error, setError] = useState('');

  // Property filters & inspection
  const [propFilter, setPropFilter] = useState('all');
  const [selectedPropId, setSelectedPropId] = useState<string | null>(null);
  const [approvePrice, setApprovePrice] = useState('');
  const [approveFeatured, setApproveFeatured] = useState(false);
  const [approveVerified, setApproveVerified] = useState(false);
  const [feedbackNote, setFeedbackNote] = useState('');
  const [internalNote, setInternalNote] = useState('');

  // Deal & Commission Calculator state
  const [dealId, setDealId] = useState<string>('');
  const [dealPropId, setDealPropId] = useState<string>('');
  const [dealBuyerName, setDealBuyerName] = useState('');
  const [dealBuyerMobile, setDealBuyerMobile] = useState('');
  const [dealOriginalPrice, setDealOriginalPrice] = useState('');
  const [dealCommType, setDealCommType] = useState<'percentage' | 'fixed' | 'manual'>('percentage');
  const [dealRatePct, setDealRatePct] = useState('2');
  const [dealManualComm, setDealManualComm] = useState('');
  const [dealFinalPublicPrice, setDealFinalPublicPrice] = useState('');
  const [dealNegotiatedPrice, setDealNegotiatedPrice] = useState('');
  const [dealStatus, setDealStatus] = useState<'active' | 'negotiation' | 'finalized' | 'cancelled'>('active');
  const [dealPayStatus, setDealPayStatus] = useState<'not_due' | 'pending' | 'partially_paid' | 'paid' | 'waived'>('not_due');
  const [dealPayDate, setDealPayDate] = useState('');
  const [dealNotes, setDealNotes] = useState('');
  const [dealPayAmount, setDealPayAmount] = useState('');

  // Catalog forms
  const [newLocName, setNewLocName] = useState('');
  const [newLocType, setNewLocType] = useState('Locality');
  const [newLocPin, setNewLocPin] = useState('221401');
  const [newCatName, setNewCatName] = useState('');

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
      setData(res as AdminDataset);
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
    router.refresh();
  }

  async function handlePropertyAction(
    propertyId: string,
    subAction: string,
    payload: Record<string, unknown> = {}
  ) {
    setBusyMsg(`Processing ${subAction}...`);
    setError('');
    try {
      await callAdminApi({ action: 'property_action', propertyId, subAction, payload });
      await loadAll();
      setFeedbackNote('');
      setInternalNote('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Action failed');
    } finally {
      setBusyMsg('');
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

  // Commission Auto-Calc Preview
  const origNum = Number(dealOriginalPrice) || 0;
  const negNum = Number(dealNegotiatedPrice) || 0;
  const pctNum = Number(dealRatePct) || 0;
  const basisAmount = negNum > 0 ? negNum : origNum;
  const computedCommission =
    dealCommType === 'percentage'
      ? Math.round((basisAmount * pctNum) / 100)
      : Number(dealManualComm) || 0;
  const suggestedPublicPrice = origNum + computedCommission;

  function selectPropertyForDeal(propId: string) {
    setDealPropId(propId);
    const priv = data?.privateDetails.find((p) => p.property_id === propId);
    const prop = data?.properties.find((p) => p.id === propId);
    const existingDeal = data?.deals.find((d) => d.property_id === propId);

    if (existingDeal) {
      setDealId(String(existingDeal.id));
      setDealBuyerName(String(existingDeal.buyer_name || ''));
      setDealBuyerMobile(String(existingDeal.buyer_mobile || ''));
      setDealOriginalPrice(String(existingDeal.seller_original_asking_price || ''));
      setDealCommType(existingDeal.commission_type as 'percentage' | 'fixed' | 'manual');
      setDealRatePct(String(existingDeal.commission_rate_percent || '2'));
      setDealManualComm(String(existingDeal.apr_commission_amount || '0'));
      setDealFinalPublicPrice(String(existingDeal.final_public_selling_price || ''));
      setDealNegotiatedPrice(String(existingDeal.final_negotiated_deal_price || ''));
      setDealStatus(existingDeal.deal_status as typeof dealStatus);
      setDealPayStatus(existingDeal.commission_payment_status as typeof dealPayStatus);
      setDealPayDate(String(existingDeal.commission_payment_date || ''));
      setDealNotes(String(existingDeal.internal_deal_notes || ''));
    } else {
      setDealId('');
      const ask = Number(priv?.original_asking_price || 0);
      setDealOriginalPrice(String(ask));
      setDealFinalPublicPrice(String(prop?.public_price || Math.round(ask * 1.02)));
      setDealNegotiatedPrice('');
      setDealManualComm('');
      setDealStatus('active');
      setDealPayStatus('not_due');
      setDealPayDate('');
      setDealNotes('');
    }
  }

  async function saveDeal(e: React.FormEvent) {
    e.preventDefault();
    if (!dealPropId) return;
    setBusyMsg('Saving deal & commission...');
    setError('');
    try {
      await callAdminApi({
        action: 'upsert_deal',
        deal: {
          id: dealId || undefined,
          property_id: dealPropId,
          buyer_name: dealBuyerName,
          buyer_mobile: dealBuyerMobile,
          seller_original_asking_price: Number(dealOriginalPrice),
          commission_type: dealCommType,
          commission_rate_percent: pctNum,
          apr_commission_amount: computedCommission,
          final_public_selling_price: Number(dealFinalPublicPrice) || suggestedPublicPrice,
          final_negotiated_deal_price: dealNegotiatedPrice ? Number(dealNegotiatedPrice) : null,
          commission_earned_payable: dealStatus === 'finalized' ? computedCommission : 0,
          deal_status: dealStatus,
          commission_payment_status: dealStatus === 'finalized' ? dealPayStatus : 'not_due',
          commission_payment_date: dealPayDate || null,
          internal_deal_notes: dealNotes,
          record_payment_amount: dealPayAmount ? Number(dealPayAmount) : 0,
        },
      });
      setDealPayAmount('');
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

  const props = data?.properties || [];
  const privMap = new Map((data?.privateDetails || []).map((p) => [String(p.property_id), p]));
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

  const deals = data?.deals || [];
  const enquiries = data?.enquiries || [];
  const sellers = data?.sellers || [];

  const metrics = {
    totalSellers: sellers.length,
    totalProps: props.length,
    pending: props.filter((p) => p.status === 'pending').length,
    approved: props.filter((p) => p.status === 'approved').length,
    rejected: props.filter((p) => p.status === 'rejected').length,
    onHold: props.filter((p) => p.status === 'on_hold').length,
    soldRented: props.filter((p) => ['sold', 'rented'].includes(String(p.status))).length,
    enquiries: enquiries.length,
    activeDeals: deals.filter((d) => ['active', 'negotiation'].includes(String(d.deal_status))).length,
    finalizedDeals: deals.filter((d) => d.deal_status === 'finalized').length,
    commissionEarned: deals
      .filter((d) => d.deal_status === 'finalized')
      .reduce((acc, d) => acc + Number(d.commission_earned_payable || 0), 0),
    commissionPending: deals
      .filter((d) => d.deal_status === 'finalized' && d.commission_payment_status !== 'paid')
      .reduce((acc, d) => acc + Number(d.commission_earned_payable || 0), 0),
    commissionReceived: deals
      .filter((d) => d.deal_status === 'finalized' && d.commission_payment_status === 'paid')
      .reduce((acc, d) => acc + Number(d.commission_earned_payable || 0), 0),
  };

  const filteredProperties = props.filter((p) =>
    propFilter === 'all' ? true : p.status === propFilter
  );

  const inspectedProp = selectedPropId ? props.find((p) => p.id === selectedPropId) : null;
  const inspectedPriv = selectedPropId ? privMap.get(selectedPropId) : null;

  return (
    <div className="min-h-screen bg-slate-100">
      {/* Admin Top Header */}
      <header className="bg-[#0a1f3d] text-white border-b border-white/10 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#168C91] flex items-center justify-center font-extrabold text-sm">
              APR
            </div>
            <div>
              <div className="font-extrabold text-sm">Property Bazaar — Admin Panel</div>
              <div className="text-[11px] text-slate-300">{adminEmail}</div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={loadAll}
              className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white"
              title="Refresh data"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <Link
              href="/property-bazaar/"
              className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold"
            >
              Public Marketplace
            </Link>
            <button
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-600/90 hover:bg-red-600 text-xs font-bold"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Nav Pills */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'overview', label: 'Overview & Export', icon: LayoutDashboard },
            { id: 'properties', label: `Properties (${props.length})`, icon: Building2 },
            { id: 'deals', label: `Deals & Commission (${deals.length})`, icon: Calculator },
            { id: 'enquiries', label: `Buyer Enquiries (${enquiries.length})`, icon: PhoneCall },
            { id: 'sellers', label: `Sellers (${sellers.length})`, icon: Users },
            { id: 'catalog', label: 'Categories & Bhadohi Areas', icon: MapPin },
            { id: 'feedback_logs', label: 'Feedback, Reports & Logs', icon: MessageSquareWarning },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id as AdminTab)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition ${
                  tab === item.id
                    ? 'bg-[#123B68] text-white shadow'
                    : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {(error || busyMsg) && (
          <div className={`p-3 rounded-xl text-xs font-bold ${error ? 'bg-red-100 text-red-800' : 'bg-sky-100 text-[#123B68]'}`}>
            {error || busyMsg}
          </div>
        )}

        {/* TAB 1: OVERVIEW & REPORTS */}
        {tab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
              {[
                { label: 'Total Sellers', val: metrics.totalSellers },
                { label: 'Total Submitted', val: metrics.totalProps },
                { label: 'Pending Approval', val: metrics.pending, highlight: 'text-amber-600' },
                { label: 'Approved & Live', val: metrics.approved, highlight: 'text-emerald-600' },
                { label: 'Rejected / On Hold', val: `${metrics.rejected} / ${metrics.onHold}` },
                { label: 'Sold / Rented', val: metrics.soldRented },
                { label: 'Buyer Enquiries', val: metrics.enquiries, highlight: 'text-[#2785A8]' },
                { label: 'Active Deals', val: metrics.activeDeals },
                { label: 'Finalized Deals', val: metrics.finalizedDeals },
                { label: 'Commission Earned', val: formatINR(metrics.commissionEarned), highlight: 'text-[#168C91]' },
                { label: 'Commission Pending', val: formatINR(metrics.commissionPending), highlight: 'text-amber-700' },
                { label: 'Commission Received', val: formatINR(metrics.commissionReceived), highlight: 'text-emerald-700' },
              ].map((m) => (
                <div key={m.label} className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
                  <div className="text-[11px] font-bold uppercase text-slate-400">{m.label}</div>
                  <div className={`text-2xl font-extrabold mt-1 ${m.highlight || 'text-[#123B68]'}`}>{m.val}</div>
                </div>
              ))}
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <h2 className="text-base font-extrabold text-[#123B68]">Export Marketplace Reports (CSV / Excel)</h2>
              <div className="flex flex-wrap gap-3">
                {(['properties', 'enquiries', 'deals', 'sellers'] as const).map((ex) => (
                  <button
                    key={ex}
                    onClick={() => handleExport(ex)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-[#123B68] hover:text-white text-xs font-bold text-[#123B68] transition"
                  >
                    <Download className="w-4 h-4" />
                    <span>Export {ex.toUpperCase()} CSV</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-extrabold text-[#123B68]">
                  <Bell className="w-4 h-4 text-[#168C91]" />
                  <h2>Recent Admin Notifications</h2>
                </div>
                <button
                  onClick={async () => {
                    await callAdminApi({ action: 'mark_notifications_read' });
                    await loadAll();
                  }}
                  className="text-xs font-bold text-[#2785A8]"
                >
                  Mark all read
                </button>
              </div>
              <div className="space-y-2 max-h-72 overflow-y-auto">
                {(data?.notifications || []).map((n) => (
                  <div key={String(n.id)} className={`p-3 rounded-xl border text-xs ${n.is_read ? 'bg-slate-50 border-slate-200' : 'bg-sky-50 border-sky-200'}`}>
                    <div className="font-bold text-[#123B68]">{String(n.title)}</div>
                    <div className="text-slate-600 mt-0.5">{String(n.message)}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: PROPERTY MANAGEMENT */}
        {tab === 'properties' && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {['all', 'pending', 'approved', 'rejected', 'on_hold', 'sold', 'rented', 'unavailable'].map((st) => (
                <button
                  key={st}
                  onClick={() => setPropFilter(st)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold border uppercase ${
                    propFilter === st ? 'bg-[#123B68] text-white border-[#123B68]' : 'bg-white text-slate-600 border-slate-200'
                  }`}
                >
                  {st.replace('_', ' ')}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 space-y-3">
                {filteredProperties.map((p) => {
                  const pid = String(p.id);
                  const pv = privMap.get(pid);
                  const cat = p.category as { name?: string } | null;
                  return (
                    <div
                      key={pid}
                      onClick={() => {
                        setSelectedPropId(pid);
                        setApprovePrice(String(p.public_price || pv?.original_asking_price || ''));
                        setApproveFeatured(Boolean(p.is_featured));
                        setApproveVerified(Boolean(p.is_apr_verified));
                      }}
                      className={`bg-white p-4 rounded-2xl border cursor-pointer transition ${
                        selectedPropId === pid ? 'border-[#2785A8] ring-2 ring-[#2785A8]/20' : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-mono text-xs font-bold text-[#2785A8]">{String(p.property_code)}</span>
                        <span className="text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-slate-100 text-[#123B68]">
                          {String(p.status)}
                        </span>
                      </div>
                      <h3 className="font-bold text-[#123B68] text-sm">{String(p.title)}</h3>
                      <div className="text-xs text-slate-500 mt-1">
                        {cat?.name} · {String(p.area_value)} {String(p.area_unit)} · {String(p.locality)}
                      </div>
                      <div className="flex flex-wrap gap-4 text-xs mt-2 pt-2 border-t border-slate-100">
                        <span>Seller: <strong>{String(pv?.seller_full_name || 'N/A')}</strong> ({String(pv?.seller_mobile || '')})</span>
                        <span>Asking: <strong>{formatINR(Number(pv?.original_asking_price || 0))}</strong></span>
                        <span>Public: <strong className="text-[#168C91]">{formatINR(p.public_price as number | null)}</strong></span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Property Detail & Action Drawer */}
              <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm sticky top-20 space-y-4">
                {!inspectedProp ? (
                  <p className="text-xs text-slate-500 text-center py-8">
                    Select any property on the left to inspect private details, documents, and approve/manage it.
                  </p>
                ) : (
                  <>
                    <div className="border-b border-slate-100 pb-3">
                      <div className="font-mono text-xs font-bold text-[#2785A8]">{String(inspectedProp.property_code)}</div>
                      <h3 className="text-lg font-extrabold text-[#123B68]">{String(inspectedProp.title)}</h3>
                      <p className="text-xs text-slate-500">{String(inspectedProp.public_location_summary)}</p>
                    </div>

                    {/* Private Seller Info */}
                    <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs space-y-1">
                      <div className="font-bold text-amber-900 uppercase">Private Seller Details (Admin Only)</div>
                      <div><strong>Name:</strong> {String(inspectedPriv?.seller_full_name || '')}</div>
                      <div><strong>Mobile:</strong> {String(inspectedPriv?.seller_mobile || '')}</div>
                      <div><strong>Email:</strong> {String(inspectedPriv?.seller_email || 'N/A')}</div>
                      <div><strong>Seller Original Asking Price:</strong> {formatINR(Number(inspectedPriv?.original_asking_price || 0))}</div>
                    </div>

                    {/* Images */}
                    <div>
                      <div className="text-xs font-bold text-[#123B68] mb-2">
                        Property Images ({(imgsByProp.get(String(inspectedProp.id)) || []).length})
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        {(imgsByProp.get(String(inspectedProp.id)) || []).map((img) => (
                          <a key={String(img.id)} href={String(img.public_url)} target="_blank" rel="noopener noreferrer" className="h-16 rounded-lg overflow-hidden border border-slate-200">
                            <img src={String(img.public_url)} alt="" className="w-full h-full object-cover" />
                          </a>
                        ))}
                      </div>
                    </div>

                    {/* Private Ownership Documents */}
                    <div>
                      <div className="text-xs font-bold text-[#123B68] mb-2">
                        Private Ownership Documents ({(docsByProp.get(String(inspectedProp.id)) || []).length})
                      </div>
                      {(docsByProp.get(String(inspectedProp.id)) || []).length === 0 ? (
                        <p className="text-xs text-slate-400">No verification documents uploaded.</p>
                      ) : (
                        <div className="space-y-1.5">
                          {(docsByProp.get(String(inspectedProp.id)) || []).map((doc) => (
                            <div key={String(doc.id)} className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-200 text-xs">
                              <span className="truncate max-w-[170px]">
                                <FileText className="w-3.5 h-3.5 inline mr-1 text-[#168C91]" />
                                {String(doc.file_name)} ({String(doc.document_type)})
                              </span>
                              <button
                                onClick={() => openPrivateDocument(String(doc.storage_path), String(doc.id))}
                                className="px-2 py-1 rounded bg-[#123B68] text-white text-[11px] font-bold"
                              >
                                View Signed
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Approval & Pricing Form */}
                    <div className="p-4 rounded-xl bg-sky-50 border border-sky-200 space-y-3">
                      <div className="text-xs font-extrabold text-[#123B68]">Approval &amp; Public Pricing Controls</div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">
                          Final Public Selling Price (₹) *
                        </label>
                        <input
                          type="number"
                          value={approvePrice}
                          onChange={(e) => setApprovePrice(e.target.value)}
                          placeholder="Public price visible to buyers"
                          className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm bg-white"
                        />
                      </div>
                      <div className="flex flex-wrap gap-4 text-xs">
                        <label className="flex items-center gap-1.5 font-semibold">
                          <input type="checkbox" checked={approveFeatured} onChange={(e) => setApproveFeatured(e.target.checked)} />
                          Featured
                        </label>
                        <label className="flex items-center gap-1.5 font-semibold">
                          <input type="checkbox" checked={approveVerified} onChange={(e) => setApproveVerified(e.target.checked)} />
                          APR Verified Badge
                        </label>
                      </div>
                      <input
                        type="text"
                        value={feedbackNote}
                        onChange={(e) => setFeedbackNote(e.target.value)}
                        placeholder="Rejection reason or feedback to seller..."
                        className="w-full h-10 px-3 rounded-lg border border-slate-300 text-xs bg-white"
                      />

                      <div className="grid grid-cols-2 gap-2">
                        <button
                          onClick={() =>
                            handlePropertyAction(String(inspectedProp.id), 'approve', {
                              public_price: Number(approvePrice),
                              is_featured: approveFeatured,
                              is_apr_verified: approveVerified,
                              admin_feedback: feedbackNote || undefined,
                            })
                          }
                          className="py-2 px-3 rounded-lg bg-emerald-600 text-white text-xs font-bold inline-flex items-center justify-center gap-1"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                        </button>
                        <button
                          onClick={() =>
                            handlePropertyAction(String(inspectedProp.id), 'reject', {
                              rejection_reason: feedbackNote || 'Listing did not meet marketplace criteria.',
                            })
                          }
                          className="py-2 px-3 rounded-lg bg-red-600 text-white text-xs font-bold inline-flex items-center justify-center gap-1"
                        >
                          <XCircle className="w-3.5 h-3.5" /> Reject
                        </button>
                        <button
                          onClick={() =>
                            handlePropertyAction(String(inspectedProp.id), 'on_hold', {
                              admin_feedback: feedbackNote || 'Placed on hold by Admin.',
                            })
                          }
                          className="py-2 px-3 rounded-lg bg-amber-500 text-white text-xs font-bold inline-flex items-center justify-center gap-1"
                        >
                          <PauseCircle className="w-3.5 h-3.5" /> On Hold
                        </button>
                        <button
                          onClick={() => handlePropertyAction(String(inspectedProp.id), 'mark_sold')}
                          className="py-2 px-3 rounded-lg bg-[#123B68] text-white text-xs font-bold"
                        >
                          Mark Sold
                        </button>
                        <button
                          onClick={() => handlePropertyAction(String(inspectedProp.id), 'mark_rented')}
                          className="py-2 px-3 rounded-lg bg-[#168C91] text-white text-xs font-bold"
                        >
                          Mark Rented
                        </button>
                        <button
                          onClick={() => handlePropertyAction(String(inspectedProp.id), 'restore')}
                          className="py-2 px-3 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs font-bold"
                        >
                          Restore Pending
                        </button>
                        <button
                          onClick={() => handlePropertyAction(String(inspectedProp.id), 'toggle_featured')}
                          className="py-2 px-3 rounded-lg border border-amber-300 bg-amber-50 text-amber-800 text-xs font-bold inline-flex items-center justify-center gap-1"
                        >
                          <Sparkles className="w-3.5 h-3.5" /> Toggle Feature
                        </button>
                        <button
                          onClick={() => handlePropertyAction(String(inspectedProp.id), 'toggle_verified')}
                          className="py-2 px-3 rounded-lg border border-emerald-300 bg-emerald-50 text-emerald-800 text-xs font-bold inline-flex items-center justify-center gap-1"
                        >
                          <BadgeCheck className="w-3.5 h-3.5" /> Toggle Verify
                        </button>
                      </div>

                      <button
                        onClick={() => {
                          if (confirm('Delete this property permanently?')) {
                            handlePropertyAction(String(inspectedProp.id), 'delete_property');
                            setSelectedPropId(null);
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
                          onClick={() =>
                            handlePropertyAction(String(inspectedProp.id), 'add_note', { note: internalNote })
                          }
                          className="px-3 rounded-lg bg-[#123B68] text-white text-xs font-bold"
                        >
                          Add
                        </button>
                      </div>
                      <div className="space-y-1 max-h-32 overflow-y-auto">
                        {(notesByProp.get(String(inspectedProp.id)) || []).map((n) => (
                          <div key={String(n.id)} className="text-xs bg-slate-50 p-2 rounded border border-slate-200">
                            {String(n.note)}
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: COMMISSION & DEAL MANAGEMENT (ADMIN ONLY) */}
        {tab === 'deals' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form onSubmit={saveDeal} className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
              <h2 className="text-lg font-extrabold text-[#123B68]">
                Admin Commission Calculator &amp; Deal Manager
              </h2>
              <p className="text-xs text-slate-500">
                Commission is earned ONLY when Deal Status is set to <strong>Finalized</strong>. Never exposed publicly.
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
                  <label className="block text-xs font-bold text-[#123B68] mb-1">1. Original Asking Price (₹)</label>
                  <input type="number" required value={dealOriginalPrice} onChange={(e) => setDealOriginalPrice(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#123B68] mb-1">Commission Mode</label>
                  <select value={dealCommType} onChange={(e) => setDealCommType(e.target.value as typeof dealCommType)} className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm bg-white">
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Fixed Amount (₹)</option>
                    <option value="manual">Manual Override</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {dealCommType === 'percentage' ? (
                  <div>
                    <label className="block text-xs font-bold text-[#123B68] mb-1">Commission Rate (%)</label>
                    <input type="number" step="0.1" value={dealRatePct} onChange={(e) => setDealRatePct(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm" />
                  </div>
                ) : (
                  <div>
                    <label className="block text-xs font-bold text-[#123B68] mb-1">2. APR Commission (₹)</label>
                    <input type="number" value={dealManualComm} onChange={(e) => setDealManualComm(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm" />
                  </div>
                )}
                <div>
                  <label className="block text-xs font-bold text-[#123B68] mb-1">3. Final Public Selling Price (₹)</label>
                  <input
                    type="number"
                    value={dealFinalPublicPrice}
                    onChange={(e) => setDealFinalPublicPrice(e.target.value)}
                    placeholder={String(suggestedPublicPrice)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div className="p-3 rounded-xl bg-teal-50 border border-teal-200 text-xs space-y-1">
                <div>Computed APR Commission: <strong>{formatINR(computedCommission)}</strong></div>
                <div>Suggested Final Public Price: <strong>{formatINR(suggestedPublicPrice)}</strong></div>
                <div>Commission Payable (if finalized now): <strong>{formatINR(dealStatus === 'finalized' ? computedCommission : 0)}</strong></div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#123B68] mb-1">4. Negotiated Deal Price (₹)</label>
                  <input type="number" value={dealNegotiatedPrice} onChange={(e) => setDealNegotiatedPrice(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#123B68] mb-1">6. Deal Status</label>
                  <select value={dealStatus} onChange={(e) => setDealStatus(e.target.value as typeof dealStatus)} className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm bg-white">
                    <option value="active">Active</option>
                    <option value="negotiation">Negotiation</option>
                    <option value="finalized">Finalized (Earns Commission)</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#123B68] mb-1">7. Payment Status</label>
                  <select value={dealPayStatus} onChange={(e) => setDealPayStatus(e.target.value as typeof dealPayStatus)} className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm bg-white">
                    <option value="not_due">Not Due</option>
                    <option value="pending">Pending</option>
                    <option value="partially_paid">Partially Paid</option>
                    <option value="paid">Paid</option>
                    <option value="waived">Waived</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#123B68] mb-1">8. Payment Date</label>
                  <input type="date" value={dealPayDate} onChange={(e) => setDealPayDate(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#123B68] mb-1">Buyer Name</label>
                  <input type="text" value={dealBuyerName} onChange={(e) => setDealBuyerName(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#123B68] mb-1">Buyer Mobile</label>
                  <input type="text" value={dealBuyerMobile} onChange={(e) => setDealBuyerMobile(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm" />
                </div>
              </div>

              {dealStatus === 'finalized' && (
                <div>
                  <label className="block text-xs font-bold text-[#123B68] mb-1">Record Commission Payment Amount (₹)</label>
                  <input type="number" value={dealPayAmount} onChange={(e) => setDealPayAmount(e.target.value)} placeholder="Optional installment amount" className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm" />
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-[#123B68] mb-1">Internal Deal Notes</label>
                <textarea rows={2} value={dealNotes} onChange={(e) => setDealNotes(e.target.value)} className="w-full p-2.5 rounded-lg border border-slate-300 text-xs" />
              </div>

              <button type="submit" className="w-full py-3 rounded-xl bg-[#123B68] text-white font-bold text-sm">
                Save Deal &amp; Commission Record
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              <h3 className="font-extrabold text-[#123B68]">Deal &amp; Commission Ledger ({deals.length})</h3>
              {deals.map((d) => (
                <div key={String(d.id)} onClick={() => selectPropertyForDeal(String(d.property_id))} className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs cursor-pointer hover:border-[#2785A8]">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs font-bold uppercase px-2.5 py-0.5 rounded-full bg-slate-100 text-[#123B68]">
                      Deal: {String(d.deal_status)} · Payment: {String(d.commission_payment_status)}
                    </span>
                    <span className="text-xs text-slate-400">{new Date(String(d.created_at)).toLocaleDateString('en-IN')}</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                    <div><span className="text-slate-400">Asking:</span> <strong>{formatINR(Number(d.seller_original_asking_price))}</strong></div>
                    <div><span className="text-slate-400">Public:</span> <strong>{formatINR(Number(d.final_public_selling_price))}</strong></div>
                    <div><span className="text-slate-400">Negotiated:</span> <strong>{formatINR(d.final_negotiated_deal_price as number | null)}</strong></div>
                    <div><span className="text-slate-400">Payable Comm:</span> <strong className="text-[#168C91]">{formatINR(Number(d.commission_earned_payable))}</strong></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: BUYER ENQUIRIES */}
        {tab === 'enquiries' && (
          <div className="space-y-3">
            {enquiries.map((e) => (
              <div key={String(e.id)} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-sky-50 text-[#2785A8]">{String(e.property_code)}</span>
                    <span className="text-sm font-extrabold text-[#123B68]">{String(e.buyer_name)}</span>
                    <span className="text-xs font-bold text-[#168C91]">{String(e.buyer_mobile)}</span>
                  </div>
                  <p className="text-xs text-slate-600">{String(e.message || 'Callback requested')}</p>
                  <div className="text-[11px] text-slate-400">
                    Preferred: {String(e.preferred_callback_time || 'Anytime')} · Email: {String(e.buyer_email || 'N/A')} · {new Date(String(e.created_at)).toLocaleString('en-IN')}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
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
                      <option key={s.value} value={s.value}>{s.label}</option>
                    ))}
                  </select>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB 5: SELLERS MANAGEMENT */}
        {tab === 'sellers' && (
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 border-b border-slate-200 text-[#123B68] uppercase">
                  <tr>
                    <th className="py-3 px-4">Seller Name</th>
                    <th className="py-3 px-4">Phone</th>
                    <th className="py-3 px-4">Email</th>
                    <th className="py-3 px-4">Listings</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {sellers.map((s) => {
                    const sid = String(s.id);
                    const count = props.filter((p) => p.seller_id === sid).length;
                    const blocked = Boolean(s.is_blocked);
                    return (
                      <tr key={sid} className="border-b border-slate-100">
                        <td className="py-3 px-4 font-bold text-[#123B68]">{String(s.full_name || 'Unnamed')}</td>
                        <td className="py-3 px-4">{String(s.phone || 'N/A')}</td>
                        <td className="py-3 px-4">{String(s.email || 'N/A')}</td>
                        <td className="py-3 px-4 font-bold">{count}</td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-0.5 rounded-full font-bold ${blocked ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'}`}>
                            {blocked ? 'Blocked' : 'Active'}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <button
                            onClick={async () => {
                              await callAdminApi({
                                action: 'manage_seller',
                                sellerId: sid,
                                is_blocked: !blocked,
                                blocked_reason: !blocked ? 'Suspended by Admin' : null,
                              });
                              await loadAll();
                            }}
                            className={`px-3 py-1 rounded-lg font-bold text-white ${blocked ? 'bg-emerald-600' : 'bg-red-600'}`}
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
        )}

        {/* TAB 6: CATEGORIES & BHADOHI LOCATIONS */}
        {tab === 'catalog' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
              <h2 className="font-extrabold text-[#123B68]">Bhadohi Localities &amp; PIN Codes</h2>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await callAdminApi({
                    action: 'manage_location',
                    locAction: 'create',
                    location: {
                      state: 'Uttar Pradesh',
                      district: 'Bhadohi',
                      locality_name: newLocName,
                      area_type: newLocType,
                      pin_code: newLocPin,
                      is_active: true,
                    },
                  });
                  setNewLocName('');
                  await loadAll();
                }}
                className="flex flex-wrap gap-2"
              >
                <input type="text" required value={newLocName} onChange={(e) => setNewLocName(e.target.value)} placeholder="Locality / Village name" className="flex-1 h-10 px-3 rounded-lg border border-slate-300 text-xs" />
                <input type="text" value={newLocType} onChange={(e) => setNewLocType(e.target.value)} placeholder="Type" className="w-24 h-10 px-3 rounded-lg border border-slate-300 text-xs" />
                <input type="text" maxLength={6} value={newLocPin} onChange={(e) => setNewLocPin(e.target.value)} placeholder="PIN" className="w-24 h-10 px-3 rounded-lg border border-slate-300 text-xs" />
                <button type="submit" className="px-4 h-10 rounded-lg bg-[#123B68] text-white text-xs font-bold">Add</button>
              </form>
              <div className="max-h-72 overflow-y-auto space-y-1.5 text-xs">
                {(data?.locations || []).map((loc) => (
                  <div key={String(loc.id)} className="flex items-center justify-between p-2 rounded bg-slate-50 border border-slate-200">
                    <span><strong>{String(loc.locality_name)}</strong> ({String(loc.pin_code)})</span>
                    <button
                      onClick={async () => {
                        await callAdminApi({
                          action: 'manage_location',
                          locAction: 'update',
                          location: { id: loc.id, is_active: !loc.is_active },
                        });
                        await loadAll();
                      }}
                      className={`px-2 py-0.5 rounded font-bold ${loc.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'}`}
                    >
                      {loc.is_active ? 'Active' : 'Inactive'}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
              <h2 className="font-extrabold text-[#123B68]">Property Categories</h2>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const slug = newCatName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
                  await callAdminApi({
                    action: 'manage_category',
                    catAction: 'create',
                    category: { name: newCatName, slug, is_active: true },
                  });
                  setNewCatName('');
                  await loadAll();
                }}
                className="flex gap-2"
              >
                <input type="text" required value={newCatName} onChange={(e) => setNewCatName(e.target.value)} placeholder="New category name" className="flex-1 h-10 px-3 rounded-lg border border-slate-300 text-xs" />
                <button type="submit" className="px-4 h-10 rounded-lg bg-[#168C91] text-white text-xs font-bold">Add</button>
              </form>
              <div className="space-y-1.5 text-xs">
                {(data?.categories || []).map((cat) => (
                  <div key={String(cat.id)} className="flex items-center justify-between p-2.5 rounded bg-slate-50 border border-slate-200">
                    <span className="font-bold text-[#123B68]">{String(cat.name)}</span>
                    <button
                      onClick={async () => {
                        await callAdminApi({
                          action: 'manage_category',
                          catAction: 'update',
                          category: { id: cat.id, is_active: !cat.is_active },
                        });
                        await loadAll();
                      }}
                      className={`px-2 py-0.5 rounded font-bold ${cat.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'}`}
                    >
                      {cat.is_active ? 'Active' : 'Disabled'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 7: FEEDBACK, REPORTS & ACTIVITY LOGS */}
        {tab === 'feedback_logs' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-3">
              <h2 className="font-extrabold text-[#123B68]">Private Website Feedback ({(data?.feedback || []).length})</h2>
              <div className="space-y-2 max-h-72 overflow-y-auto text-xs">
                {(data?.feedback || []).map((f) => (
                  <div key={String(f.id)} className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="font-bold text-amber-600">{'★'.repeat(Number(f.rating || 5))} ({String(f.rating)}/5)</div>
                    <div className="text-slate-700 mt-1">{String(f.feedback_text || 'No written comments')}</div>
                    <div className="text-slate-400 mt-1">{String(f.listing_experience || '')} · {String(f.admin_support_experience || '')}</div>
                  </div>
                ))}
              </div>

              <h2 className="font-extrabold text-[#123B68] pt-4">Listing Reports ({(data?.reports || []).length})</h2>
              <div className="space-y-2 max-h-64 overflow-y-auto text-xs">
                {(data?.reports || []).map((r) => (
                  <div key={String(r.id)} className="p-3 rounded-xl bg-red-50 border border-red-200 flex items-center justify-between gap-2">
                    <div>
                      <div className="font-bold text-red-900">{String(r.reason)}</div>
                      <div className="text-red-700">{String(r.details || '')}</div>
                    </div>
                    <select
                      value={String(r.status)}
                      onChange={async (ev) => {
                        await callAdminApi({ action: 'update_report', reportId: r.id, status: ev.target.value });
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
                ))}
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-3">
              <h2 className="font-extrabold text-[#123B68]">Admin Activity Audit Logs</h2>
              <div className="space-y-2 max-h-[500px] overflow-y-auto text-xs">
                {(data?.activityLogs || []).map((log) => (
                  <div key={String(log.id)} className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                    <div className="flex justify-between font-bold text-[#123B68]">
                      <span>{String(log.action)} ({String(log.entity_type)})</span>
                      <span className="text-slate-400 font-normal">{new Date(String(log.created_at)).toLocaleString('en-IN')}</span>
                    </div>
                    <div className="text-slate-500 font-mono text-[11px] truncate">{JSON.stringify(log.details)}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
