import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { StorageService } from '../services/storageService';
import { CardSecurityControls } from '../types';
import { VisualCard } from './VisualCard';
import { 
  CreditCard, 
  Lock, 
  Unlock, 
  AlertTriangle, 
  Save,
  ArrowUpRight,
  ShieldCheck,
  Sparkles,
  FileText,
  Receipt,
  CircleHelp,
  Clock3
} from 'lucide-react';

export const CustomerPortal: React.FC = () => {
  const { cards, currentUser, auditLogs, refreshData, showToast, setActiveTab } = useApp();

  const customerId = currentUser.customerId || 'CUST-001';
  const myCards = cards.filter(c => c.customerId === customerId);
  const dashboard = StorageService.getCustomerDashboard<{ customerId: string; welcomeMessage: string }>()
    .find(record => record.customerId === customerId);

  const [selectedCardId, setSelectedCardId] = useState<string>(myCards[0]?.id || '');
  const selectedCard = myCards.find(c => c.id === selectedCardId) || myCards[0];
  const latestBlock = auditLogs
    .filter(log => log.cardId === selectedCard?.id && log.newStatus === 'BLOCKED')
    .sort((a, b) => new Date(b.changedAt).getTime() - new Date(a.changedAt).getTime())[0];
  const requiresBankHelp = ['LOST', 'STOLEN', 'SUSPECTED_FRAUD'].includes(latestBlock?.reasonCode || '');

  const [controls, setControls] = useState<CardSecurityControls>(
    selectedCard?.controls || {
      eCommerceEnabled: true,
      internationalEnabled: false,
      contactlessEnabled: true,
      atmDailyLimit: 50000,
      posDailyLimit: 200000,
      ecommerceDailyLimit: 50000,
    }
  );

  React.useEffect(() => {
    if (selectedCard?.controls) {
      setControls(selectedCard.controls);
    }
  }, [selectedCardId]);

  if (!selectedCard) {
    return (
      <div className="space-y-5">
        <section className="relative isolate overflow-hidden rounded-2xl bg-gradient-to-br from-[#004b37] via-[#006747] to-[#0c8060] p-5 text-white shadow-sm sm:p-8">
          <div className="pointer-events-none absolute -right-14 -top-20 h-64 w-64 rounded-full border-[32px] border-white/5" />
          <div className="pointer-events-none absolute -bottom-28 right-24 h-64 w-64 rounded-full border-[28px] border-white/5" />
          <div className="relative max-w-2xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-medium text-emerald-50">
              <ShieldCheck className="h-3.5 w-3.5" />
              Your banking, made simpler
            </div>
            <p className="text-sm text-emerald-100">Welcome to your card dashboard</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">{currentUser.name}</h1>
            <p className="mt-2 max-w-lg text-sm leading-6 text-emerald-50/90">
              Your card controls, requests, statements, and support are all in one place. Once your bank links a card, its details will appear here.
            </p>
            <button
              type="button"
              onClick={() => setActiveTab('customer-support')}
              className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-lg bg-white px-4 py-2 text-xs font-semibold text-[#00543c] transition hover:bg-emerald-50"
            >
              Contact card support <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>
          <div className="relative mt-8 max-w-sm rotate-[-2deg] rounded-2xl border border-white/20 bg-gradient-to-br from-white/20 to-white/5 p-4 shadow-xl backdrop-blur-sm sm:absolute sm:bottom-7 sm:right-8 sm:mt-0 sm:w-[min(42%,320px)]">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-[0.18em] text-emerald-50/80">Southeast Bank</p>
                <p className="mt-1 text-xs font-medium text-white">Cardholder banking</p>
              </div>
              <CreditCard className="h-6 w-6 text-white/85" />
            </div>
            <div className="my-7 h-8 w-11 rounded-md border border-white/40 bg-gradient-to-br from-amber-100/80 to-amber-300/50" />
            <div className="flex items-end justify-between">
              <span className="font-mono text-sm tracking-[0.18em] text-white/80">••••  ••••  ••••  ••••</span>
              <Sparkles className="h-4 w-4 text-emerald-100" />
            </div>
          </div>
        </section>

        <section className="grid gap-3 sm:grid-cols-3">
          {[
            { label: 'Cards linked', value: 'No cards yet', detail: 'Your bank will link eligible cards', icon: CreditCard, color: 'bg-emerald-50 text-emerald-700' },
            { label: 'Account security', value: 'Protected', detail: 'Keep your sign-in details private', icon: ShieldCheck, color: 'bg-blue-50 text-blue-700' },
            { label: 'Support', value: 'Here to help', detail: 'Get assistance from card support', icon: CircleHelp, color: 'bg-violet-50 text-violet-700' },
          ].map(item => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4">
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${item.color}`}><Icon className="h-5 w-5" /></span>
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-slate-500">{item.label}</p>
                  <p className="mt-0.5 text-sm font-semibold text-slate-900">{item.value}</p>
                  <p className="mt-1 text-[11px] leading-4 text-slate-500">{item.detail}</p>
                </div>
              </div>
            );
          })}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
          <div className="mb-3">
            <h2 className="text-sm font-semibold text-slate-900">Your shortcuts</h2>
            <p className="mt-1 text-xs text-slate-500">Go directly to the services you use most.</p>
          </div>
          <div className="grid gap-2 sm:grid-cols-3">
            {[
              { label: 'Transactions & statements', description: 'Review your recent activity', tab: 'customer-transactions' as const, icon: Receipt },
              { label: 'Service requests', description: 'Track requests sent to the bank', tab: 'customer-requests' as const, icon: FileText },
              { label: 'Help & card safety', description: 'Find guidance and support', tab: 'customer-support' as const, icon: CircleHelp },
            ].map(item => {
              const Icon = item.icon;
              return (
                <button key={item.tab} type="button" onClick={() => setActiveTab(item.tab)} className="group flex items-center gap-3 rounded-xl border border-slate-100 p-3 text-left transition hover:border-emerald-200 hover:bg-emerald-50/50">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-50 text-slate-600 group-hover:bg-white group-hover:text-[#006747]"><Icon className="h-4 w-4" /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs font-semibold text-slate-800">{item.label}</span>
                    <span className="mt-1 block text-[10px] text-slate-500">{item.description}</span>
                  </span>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-300 group-hover:text-[#006747]" />
                </button>
              );
            })}
          </div>
        </section>

        <div className="flex items-center gap-2 rounded-xl border border-amber-100 bg-amber-50/70 px-4 py-3 text-xs text-amber-900">
          <Clock3 className="h-4 w-4 shrink-0 text-amber-700" />
          <p>Waiting for a card to appear? Please contact your branch to confirm it has been linked to your profile.</p>
        </div>
      </div>
    );
  }

  // Freeze/Unfreeze
  const handleToggleFreeze = () => {
    if (selectedCard.status === 'ACTIVATED') {
      if (!confirm('Temporarily freeze this card? Transactions will be blocked until unfrozen.')) return;
      StorageService.changeCardStatus(
        selectedCard.id,
        'BLOCKED',
        'CUSTOMER_REQUEST',
        'Cardholder temporary freeze via portal',
        currentUser
      );
      showToast('warning', 'Card Frozen', 'Transactions temporarily disabled.');
      refreshData();
    } else if (selectedCard.status === 'BLOCKED') {
      StorageService.changeCardStatus(
        selectedCard.id,
        'ACTIVATED',
        'CUSTOMER_REQUEST',
        'Cardholder self-service unfreeze',
        currentUser
      );
      showToast('success', 'Card Active', 'Your card is active.');
      refreshData();
    }
  };

  // Report Lost
  const handleReportLost = () => {
    const details = prompt('Tell us briefly what happened. Your card will be blocked immediately.');
    if (details === null) return;
    if (!confirm('Block this card now and send a replacement request to the bank for review?')) return;

    StorageService.changeCardStatus(
      selectedCard.id,
      'BLOCKED',
      'LOST',
      `CUSTOMER REPORT: ${details || 'Card reported lost/stolen by cardholder'}`,
      currentUser
    );

    StorageService.createRequest(
      selectedCard.id,
      selectedCard.customerId,
      'CARD_REPLACEMENT',
      {
        reason: `Reported lost/stolen: ${details || 'Card lost'}`,
        newProduct: selectedCard.product,
      },
      currentUser
    );

    showToast('warning', 'Card blocked', 'Your replacement request has been sent to the bank for review.');
    refreshData();
  };

  const handleSaveLimits = () => {
    StorageService.updateCardControls(selectedCard.id, controls, currentUser);
    showToast('success', 'Limits Saved', 'Daily limits updated.');
    refreshData();
  };

  const transactions = StorageService.getTransactionsByCardId(selectedCard.id);

  return (
    <div className="space-y-5">
      
      {/* Top Banner */}
      <div className="p-4 sm:p-5 rounded-xl bg-white border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span className="text-xs text-slate-500 font-medium block">Your card account</span>
          <h1 className="text-base sm:text-lg font-semibold text-slate-900">
            {dashboard?.welcomeMessage ?? `Welcome back, ${currentUser.name}`}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage your Southeast Bank cards, spending limits, and security settings.
          </p>
        </div>

        {!requiresBankHelp && (
          <button
            onClick={handleReportLost}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-rose-200 text-rose-700 hover:bg-rose-50 text-sm font-medium transition self-start sm:self-auto"
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Report a lost or stolen card</span>
          </button>
        )}
      </div>

      {/* Card Selector Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {myCards.map(c => (
          <button
            key={c.id}
            onClick={() => setSelectedCardId(c.id)}
            aria-pressed={selectedCard.id === c.id}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm transition whitespace-nowrap ${
              selectedCard.id === c.id
                ? 'bg-slate-900 text-white border-slate-900 font-medium'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${c.status === 'ACTIVATED' ? 'bg-emerald-400' : 'bg-rose-400'}`} />
            <span className="font-mono">{c.cardNoMasked}</span>
            <span className="opacity-70 text-[10px]">({c.type} {c.category})</span>
          </button>
        ))}
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* Left: Card & Quick State */}
        <div className="lg:col-span-5 space-y-3 flex flex-col items-center">
          <VisualCard card={selectedCard} />

          {/* Freeze / Status Panel */}
          <div className="w-full p-4 rounded-xl bg-white border border-slate-200 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-medium text-slate-900 block">
                  {selectedCard.status === 'ACTIVATED' ? 'Card is active' : selectedCard.status === 'BLOCKED' ? (requiresBankHelp ? 'Card is blocked for your protection' : 'Card is temporarily frozen') : `Card status: ${selectedCard.status.toLowerCase()}`}
                </span>
                <span className="text-xs text-slate-500">
                  {selectedCard.status === 'ACTIVATED' ? 'Purchases and withdrawals are available' : selectedCard.status === 'BLOCKED' ? requiresBankHelp ? 'Contact the bank to replace or reactivate this card.' : 'Purchases and withdrawals are blocked' : 'This card cannot be frozen or unfrozen here'}
                </span>
              </div>

              {(selectedCard.status === 'ACTIVATED' || (selectedCard.status === 'BLOCKED' && !requiresBankHelp)) && (
                <button
                  onClick={handleToggleFreeze}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition ${
                    selectedCard.status === 'ACTIVATED'
                      ? 'border border-slate-200 text-slate-700 hover:bg-slate-50'
                      : 'bg-[#006747] text-white hover:bg-[#005238]'
                  }`}
                >
                  {selectedCard.status === 'ACTIVATED' ? 'Freeze card' : 'Unfreeze card'}
                </button>
              )}
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
              <span className="text-slate-500">Available Limit</span>
              <span className="font-mono font-semibold text-slate-900">
                {selectedCard.currency === 'USD' ? '$' : 'BDT '}
                {(selectedCard.availableBalance ?? selectedCard.creditLimit ?? 0).toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Limits & Recent Transactions */}
        <div className="lg:col-span-7 space-y-4">
          
          {/* Daily Limits Controls */}
          <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-semibold text-slate-900 block">Daily spending limits</span>
                <span className="text-xs text-slate-500">Choose the maximum you can spend or withdraw each day, then save.</span>
              </div>
              <button
                onClick={handleSaveLimits}
                className="px-3 py-2 rounded-lg bg-[#006747] text-sm font-medium hover:bg-[#005238] transition"
              >
                Save Limits
              </button>
            </div>

            {/* Feature switches */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
              <label className="p-2.5 rounded-lg border border-slate-200 flex items-center justify-between cursor-pointer">
                <span className="text-slate-700 font-medium">Online purchases</span>
                <input
                  type="checkbox"
                  checked={controls.eCommerceEnabled}
                  onChange={(e) => setControls({ ...controls, eCommerceEnabled: e.target.checked })}
                  aria-label="Allow online purchases"
                  className="accent-[#006747]"
                />
              </label>

              <label className="p-2.5 rounded-lg border border-slate-200 flex items-center justify-between cursor-pointer">
                <span className="text-slate-700 font-medium">Overseas purchases</span>
                <input
                  type="checkbox"
                  checked={controls.internationalEnabled}
                  onChange={(e) => setControls({ ...controls, internationalEnabled: e.target.checked })}
                  aria-label="Allow overseas purchases"
                  className="accent-[#006747]"
                />
              </label>

              <label className="p-2.5 rounded-lg border border-slate-200 flex items-center justify-between cursor-pointer">
                <span className="text-slate-700 font-medium">Contactless payments</span>
                <input
                  type="checkbox"
                  checked={controls.contactlessEnabled}
                  onChange={(e) => setControls({ ...controls, contactlessEnabled: e.target.checked })}
                  aria-label="Allow contactless payments"
                  className="accent-[#006747]"
                />
              </label>
            </div>

            {/* Sliders */}
            <div className="space-y-2 pt-1">
              <div>
                <div className="flex justify-between text-slate-600 mb-1">
                  <label htmlFor="atm-limit">ATM cash withdrawal</label>
                  <span className="font-mono font-medium text-slate-900">BDT {controls.atmDailyLimit.toLocaleString()}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={200000}
                  step={5000}
                  value={controls.atmDailyLimit}
                  id="atm-limit"
                  aria-label={`Daily ATM cash withdrawal limit: BDT ${controls.atmDailyLimit.toLocaleString()}`}
                  onChange={(e) => setControls({ ...controls, atmDailyLimit: Number(e.target.value) })}
                  className="w-full accent-[#006747]"
                />
              </div>

              <div>
                <div className="flex justify-between text-slate-600 mb-1">
                  <label htmlFor="store-limit">In-store purchases</label>
                  <span className="font-mono font-medium text-slate-900">BDT {controls.posDailyLimit.toLocaleString()}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={500000}
                  step={10000}
                  value={controls.posDailyLimit}
                  id="store-limit"
                  aria-label={`Daily in-store purchase limit: BDT ${controls.posDailyLimit.toLocaleString()}`}
                  onChange={(e) => setControls({ ...controls, posDailyLimit: Number(e.target.value) })}
                  className="w-full accent-[#006747]"
                />
              </div>

              <div>
                <div className="flex justify-between text-slate-600 mb-1">
                  <label htmlFor="online-limit">Online purchases</label>
                  <span className="font-mono font-medium text-slate-900">BDT {controls.ecommerceDailyLimit.toLocaleString()}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={300000}
                  step={10000}
                  value={controls.ecommerceDailyLimit}
                  id="online-limit"
                  aria-label={`Daily online purchase limit: BDT ${controls.ecommerceDailyLimit.toLocaleString()}`}
                  onChange={(e) => setControls({ ...controls, ecommerceDailyLimit: Number(e.target.value) })}
                  className="w-full accent-[#006747]"
                />
              </div>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-2.5 text-xs">
            <span className="font-semibold text-slate-900 block">Recent Transactions</span>
            {transactions.length === 0 ? (
              <p className="text-slate-400 py-4 text-center">No recent activity.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {transactions.map(t => (
                  <div key={t.id} className="py-2 flex items-center justify-between">
                    <div>
                      <p className="font-medium text-slate-800">{t.merchantName}</p>
                      <p className="text-[10px] text-slate-400">{new Date(t.timestamp).toLocaleDateString()} • {t.category}</p>
                    </div>
                    <span className="font-mono font-medium text-slate-900">
                      {t.currency} {t.amount.toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

      </div>

    </div>
  );
};
