import React, { useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { StorageService } from '../services/storageService';
import { 
  CreditCard, 
  CheckSquare, 
  AlertCircle, 
  ArrowRight,
  Shield,
  Clock,
  Package,
  AlertOctagon,
  CheckCircle2,
  Truck
} from 'lucide-react';
import { Card } from '../types';

interface DashboardProps {
  onSelectCard: (card: Card) => void;
  onOpenNewCardModal: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onSelectCard, onOpenNewCardModal }) => {
  const { cards, requests, auditLogs, t, setActiveTab, consignments, disputes, vaultItems, acknowledgeConsignment } = useApp();

  const metrics = useMemo(() => {
    const total = cards.length;
    const active = cards.filter(c => c.status === 'ACTIVATED').length;
    const blocked = cards.filter(c => c.status === 'BLOCKED').length;
    const pending = cards.filter(c => c.status === 'PENDING').length;
    const expired = cards.filter(c => c.status === 'EXPIRED').length;
    const expiringSoon = cards.filter(c => StorageService.isExpiringIn30Days(c.expiryDate));
    const pendingRequests = requests.filter(r => r.status === 'PENDING');

    return {
      total,
      active,
      blocked,
      pending,
      expired,
      expiringSoon,
      pendingRequests,
    };
  }, [cards, requests]);

  const visaCount = cards.filter(c => c.type === 'VISA').length;
  const mcCount = cards.filter(c => c.type === 'MASTERCARD').length;
  const nexusCount = cards.filter(c => c.type === 'NEXUS').length;

  return (
    <div className="space-y-6">
      
      {/* Page Title & Breadcrumb */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold text-slate-900 tracking-tight">
            {t.dashboard}
          </h1>
          <p className="text-sm text-slate-600">
            See card activity, cards nearing expiry, and requests waiting for approval.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => setActiveTab('cards')}
            className="px-3 py-2 rounded-lg border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 transition"
          >
            All Cards ({metrics.total})
          </button>
          <button
            onClick={onOpenNewCardModal}
            className="px-3 py-2 rounded-lg bg-[#006747] hover:bg-[#005238] text-sm font-medium transition"
          >
            {t.issueNewCard}
          </button>
        </div>
      </div>

      {/* KPI Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        
        {/* Active Cards */}
        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span>{t.activeCards}</span>
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
          </div>
          <div className="text-2xl font-semibold text-slate-900 font-mono">
            {metrics.active}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            {Math.round((metrics.active / (metrics.total || 1)) * 100)}% of total {metrics.total} cards
          </div>
        </div>

        {/* Blocked Cards */}
        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span>{t.blockedCards}</span>
            <span className="w-2 h-2 rounded-full bg-rose-500" />
          </div>
          <div className="text-2xl font-semibold text-slate-900 font-mono">
            {metrics.blocked}
          </div>
          <div className="text-[11px] text-rose-600 mt-1 font-medium">
            Requires customer review
          </div>
        </div>

        {/* Expiring in 30 Days */}
        <button
          onClick={() => setActiveTab('cards')}
          aria-label={`${metrics.expiringSoon.length} cards expiring within 30 days. View card list.`}
          className="text-left p-4 rounded-xl bg-white border border-slate-200 shadow-2xs hover:border-amber-400 focus-visible:ring-2 focus-visible:ring-amber-500 transition"
        >
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span>Expiring in 30 days</span>
            <span className="w-2 h-2 rounded-full bg-amber-500" />
          </div>
          <div className="text-2xl font-semibold text-amber-600 font-mono">
            {metrics.expiringSoon.length}
          </div>
          <div className="text-[11px] text-slate-400 mt-1 flex items-center justify-between">
            <span>View cards to renew</span>
            <ArrowRight className="w-3 h-3 text-slate-400" />
          </div>
        </button>

        {/* Pending Approvals */}
        <button
          onClick={() => setActiveTab('maker-checker')}
          aria-label={`${metrics.pendingRequests.length} requests waiting for approval. View requests.`}
          className="text-left p-4 rounded-xl bg-white border border-slate-200 shadow-2xs hover:border-slate-300 focus-visible:ring-2 focus-visible:ring-[#006747] transition"
        >
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span>Requests to review</span>
            <span className="w-2 h-2 rounded-full bg-blue-500" />
          </div>
          <div className="text-2xl font-semibold text-slate-900 font-mono">
            {metrics.pendingRequests.length}
          </div>
          <div className="text-[11px] text-slate-400 mt-1 flex items-center justify-between">
            <span>Review submitted requests</span>
            <ArrowRight className="w-3 h-3 text-slate-400" />
          </div>
        </button>

      </div>

      {/* Portfolio Status Distribution Strip */}
      <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-3">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-900">Portfolio Distribution</span>
          <span className="text-slate-400 font-mono">{metrics.total} Total Cards</span>
        </div>

        {/* Clean Segmented Bar */}
        <div className="h-2 w-full rounded-full bg-slate-100 flex overflow-hidden">
          <div 
            style={{ width: `${(metrics.active / (metrics.total || 1)) * 100}%` }}
            className="bg-emerald-500 h-full" 
            title={`Active: ${metrics.active}`}
          />
          <div 
            style={{ width: `${(metrics.pending / (metrics.total || 1)) * 100}%` }}
            className="bg-amber-400 h-full" 
            title={`Pending: ${metrics.pending}`}
          />
          <div 
            style={{ width: `${(metrics.blocked / (metrics.total || 1)) * 100}%` }}
            className="bg-rose-500 h-full" 
            title={`Blocked: ${metrics.blocked}`}
          />
          <div 
            style={{ width: `${(metrics.expired / (metrics.total || 1)) * 100}%` }}
            className="bg-slate-400 h-full" 
            title={`Expired: ${metrics.expired}`}
          />
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 pt-1">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>Active ({metrics.active})</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-amber-400" />
            <span>Pending ({metrics.pending})</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-rose-500" />
            <span>Blocked ({metrics.blocked})</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-slate-400" />
            <span>Expired ({metrics.expired})</span>
          </div>
          <div className="ml-auto text-[11px] text-slate-400 hidden sm:block">
            Visa: {visaCount} • Mastercard: {mcCount} • Nexus: {nexusCount}
          </div>
        </div>
      </div>

      {/* Two Column Grid: Expiring Soon & Recent Audit Trail */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        
        {/* Expiring in 30 Days Card List */}
        <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-xs text-slate-900">
                Cards Expiring Within 30 Days
              </span>
              <span className="text-[10px] font-semibold px-1.5 py-0.2 rounded bg-amber-50 text-amber-700 border border-amber-200">
                {metrics.expiringSoon.length} Action Needed
              </span>
            </div>
            <button
              onClick={() => setActiveTab('cards')}
              className="text-xs text-[#006747] hover:underline font-medium"
            >
              View directory
            </button>
          </div>

          {metrics.expiringSoon.length === 0 ? (
            <p className="text-xs text-slate-400 py-6 text-center">
              No cards expiring in the next 30 days.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {metrics.expiringSoon.map(c => (
                <div
                  key={c.id}
                  onClick={() => onSelectCard(c)}
                  className="py-2.5 flex items-center justify-between hover:bg-slate-50 px-2 rounded-lg cursor-pointer transition"
                >
                  <div className="space-y-0.5">
                    <p className="text-xs font-mono font-medium text-slate-900">
                      {c.cardNoMasked}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {c.cardholderName} • {c.type} {c.product}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-mono font-medium text-amber-600 block">
                      Expires {c.expiryDate}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      Click to process
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Audit Stream */}
        <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-xs text-slate-900">
              Recent Activity & State Transitions
            </span>
            <button
              onClick={() => setActiveTab('audit')}
              className="text-xs text-[#006747] hover:underline font-medium"
            >
              Full log
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {auditLogs.slice(0, 5).map(log => (
              <div key={log.id} className="py-2.5 px-2 space-y-0.5">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono font-medium text-slate-900">
                      {log.oldStatus} ➔ {log.newStatus}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      • {log.reasonCode}
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono">
                    {new Date(log.changedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 truncate">
                  {log.reasonDescription}
                </p>
                <p className="text-[10px] text-slate-400">
                  By {log.changedByUserName} ({log.changedByUserRole.replace('_', ' ')})
                </p>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* CPPC Personalization Centre Consignment & Dispute Operations Strip */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* CPPC Consignments Inward Desk */}
        <div className="lg:col-span-7 p-4 rounded-xl bg-white border border-slate-200 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Package className="w-4 h-4 text-[#006747]" />
              <span className="font-semibold text-xs text-slate-900">
                Incoming card deliveries
              </span>
            </div>
            <span className="text-[10px] px-2 py-0.5 rounded font-mono bg-slate-100 text-slate-600">
              Delivery tracking
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {consignments.map(c => (
              <div key={c.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-slate-900">{c.manifestNo}</span>
                    <span className={`text-[10px] px-2 py-0.2 rounded font-semibold ${
                      c.status === 'RECEIVED_VERIFIED' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {c.status === 'RECEIVED_VERIFIED' ? 'Vault Verified' : 'In Transit via Van'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Tracking number: {c.courierAwb} • Sent: {c.dispatchDate} • {c.totalCardsCount} cards and {c.totalChequesCount} cheque books
                  </p>
                  <p className="text-[10px] text-slate-400">
                    {c.notes}
                  </p>
                </div>

                {c.status === 'IN_TRANSIT' && (
                  <button
                    onClick={() => acknowledgeConsignment(c.id)}
                    className="flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#006747] hover:bg-[#005238] text-white text-[11px] font-medium transition shadow-xs"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Confirm delivery received</span>
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* ATM / POS Dispute Operations Glance */}
        <div className="lg:col-span-5 p-4 rounded-xl bg-white border border-slate-200 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertOctagon className="w-4 h-4 text-purple-600" />
              <span className="font-semibold text-xs text-slate-900">
                Recent transaction disputes
              </span>
            </div>
            <button
              onClick={() => setActiveTab('disputes')}
              className="text-xs text-[#006747] hover:underline font-medium"
            >
              Manage ({disputes.length})
            </button>
          </div>

          <div className="space-y-2 text-xs">
            {disputes.slice(0, 3).map(d => (
              <div 
                key={d.id}
                onClick={() => setActiveTab('disputes')}
                className="p-2.5 rounded-lg border border-slate-100 hover:border-slate-300 hover:bg-slate-50 transition cursor-pointer space-y-1"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono font-semibold text-slate-900">{d.id}</span>
                  <span className="font-mono font-bold text-slate-900">BDT {d.claimedAmount.toLocaleString()}</span>
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span>{d.customerName}</span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded bg-purple-50 text-purple-700 font-medium">
                    {d.status.replace(/_/g, ' ')}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
};
