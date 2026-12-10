import React, { useState } from 'react';
import { Card, CardSecurityControls, StatusChangeReasonCode } from '../types';
import { useApp } from '../context/AppContext';
import { VisualCard } from './VisualCard';
import { StatusChangeModal } from './StatusChangeModal';
import { PrintHandoverSlipModal } from './PrintHandoverSlipModal';
import { StorageService } from '../services/storageService';
import { 
  X, 
  ArrowRightLeft, 
  FileSignature,
  Archive,
  Printer,
  KeyRound,
  RotateCcw,
  ShieldAlert,
  Smartphone,
  CheckCircle2
} from 'lucide-react';

interface CardDetailModalProps {
  card: Card | null;
  isOpen: boolean;
  onClose: () => void;
  onOpenServiceRequest?: (card: Card) => void;
}

export const CardDetailModal: React.FC<CardDetailModalProps> = ({
  card: initialCard,
  isOpen,
  onClose,
  onOpenServiceRequest,
}) => {
  const { 
    customers, 
    accounts, 
    branches, 
    t, 
    currentUser, 
    refreshData, 
    showToast, 
    vaultItems,
    resetPinCounter,
    generateGreenPin,
    hotlistCardWithIncident
  } = useApp();
  const [activeTab, setActiveTab] = useState<'overview' | 'transactions' | 'limits' | 'audit'>('overview');
  const [currentCard, setCurrentCard] = useState<Card | null>(initialCard);
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [isPrintSlipOpen, setIsPrintSlipOpen] = useState(false);
  const [isHotlistModalOpen, setIsHotlistModalOpen] = useState(false);
  const [policeGdInput, setPoliceGdInput] = useState('');
  const [hotlistReasonInput, setHotlistReasonInput] = useState<StatusChangeReasonCode>('STOLEN');
  const [hotlistNotesInput, setHotlistNotesInput] = useState('');

  const [controls, setControls] = useState<CardSecurityControls>(
    initialCard?.controls || {
      eCommerceEnabled: true,
      internationalEnabled: false,
      contactlessEnabled: true,
      atmDailyLimit: 50000,
      posDailyLimit: 200000,
      ecommerceDailyLimit: 50000,
    }
  );

  React.useEffect(() => {
    setCurrentCard(initialCard);
    if (initialCard?.controls) {
      setControls(initialCard.controls);
    }
  }, [initialCard]);

  if (!isOpen || !currentCard) return null;

  const customer = customers.find(c => c.id === currentCard.customerId);
  const account = accounts.find(a => a.id === currentCard.accountId);
  const branch = branches.find(b => b.id === currentCard.branchId);
  const cardAuditLogs = StorageService.getAuditLogsByCardId(currentCard.id);
  const cardTransactions = StorageService.getTransactionsByCardId(currentCard.id);
  const linkedVaultItem = vaultItems.find(
    v => v.cardId === currentCard.id || (account && v.accountNo === account.accountNo && v.itemType.includes('CARD'))
  );

  const handleSaveControls = () => {
    const success = StorageService.updateCardControls(currentCard.id, controls, currentUser);
    if (success) {
      showToast('success', 'Security Limits Updated', 'Card parameters updated in CBS.');
      refreshData();
      const updated = StorageService.getCardById(currentCard.id);
      if (updated) setCurrentCard(updated);
    } else {
      showToast('error', 'Update Failed', 'Could not update controls.');
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-900/40 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-xl max-w-3xl w-full shadow-xl border border-slate-200 my-2 sm:my-8 overflow-hidden flex flex-col max-h-[calc(100dvh-1rem)] sm:max-h-[88vh]">
          
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-3 sm:px-5 py-3.5 border-b border-slate-200 bg-white">
            <div className="flex items-center gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-semibold text-slate-900 font-mono">
                    {currentCard.cardNoMasked}
                  </h2>
                  <span className="text-[11px] font-medium px-2 py-0.2 rounded bg-slate-100 text-slate-700">
                    {currentCard.type} {currentCard.product}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  Cardholder: {currentCard.cardholderName} • Ref: {currentCard.id}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {currentUser.role !== 'CUSTOMER' && (
                <button
                  onClick={() => setIsPrintSlipOpen(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 font-medium text-xs transition"
                  title="Print official branch delivery acknowledgment slip"
                >
                  <Printer className="w-3.5 h-3.5 text-slate-500" />
                  <span>Print Slip</span>
                </button>
              )}

              {currentUser.role !== 'CUSTOMER' && (
                <button
                  onClick={() => setIsStatusModalOpen(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#006747] hover:bg-[#005238] text-white font-medium text-xs transition"
                >
                  <ArrowRightLeft className="w-3.5 h-3.5" />
                  <span>Change Status</span>
                </button>
              )}

              {currentUser.role !== 'CUSTOMER' && onOpenServiceRequest && (
                <button
                  onClick={() => onOpenServiceRequest(currentCard)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 font-medium text-xs transition"
                >
                  <FileSignature className="w-3.5 h-3.5 text-slate-500" />
                  <span>Service Request</span>
                </button>
              )}

              <button
                onClick={onClose}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Clean Segmented Tabs */}
          <div className="flex items-center border-b border-slate-200 px-3 sm:px-5 gap-4 sm:gap-6 bg-slate-50/50 overflow-x-auto">
            {[
              { id: 'overview', label: t.tabOverview },
              { id: 'transactions', label: `${t.tabTransactions} (${cardTransactions.length})` },
              { id: 'limits', label: t.tabLimits },
              { id: 'audit', label: `${t.tabAuditLog} (${cardAuditLogs.length})` },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`py-2.5 text-xs font-medium border-b-2 transition whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'border-[#006747] text-[#006747]'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Content Area */}
          <div className="p-3 sm:p-5 overflow-y-auto space-y-5">

            {/* TAB 1: OVERVIEW */}
            {activeTab === 'overview' && (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
                
                {/* Visual Card */}
                <div className="md:col-span-5 flex flex-col items-center">
                  <VisualCard card={currentCard} />

                  {/* Financial Balance Summary */}
                  <div className="w-full mt-3 p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-2 text-xs">
                    <div className="flex justify-between items-center">
                      <span className="text-slate-500">Available Balance</span>
                      <span className="font-mono font-semibold text-emerald-700">
                        {currentCard.currency === 'USD' ? '$' : 'BDT '}
                        {(currentCard.availableBalance ?? currentCard.creditLimit ?? 0).toLocaleString()}
                      </span>
                    </div>
                    {currentCard.creditLimit && (
                      <div className="flex justify-between items-center pt-1 border-t border-slate-200">
                        <span className="text-slate-500">Sanctioned Limit</span>
                        <span className="font-mono font-medium text-slate-800">
                          BDT {currentCard.creditLimit.toLocaleString()}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Dossier Information */}
                <div className="md:col-span-7 space-y-4 text-xs">
                  
                  {/* Card Specifications */}
                  <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-2.5">
                    <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                      Card Specifications
                    </span>
                    <div className="grid grid-cols-2 gap-2 text-slate-600">
                      <div>
                        <span className="text-slate-400 block text-[10px]">Status</span>
                        <span className="font-medium text-slate-900">{currentCard.status}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px]">Category</span>
                        <span className="font-medium text-slate-900">{currentCard.category}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px]">Issue Date</span>
                        <span className="font-mono text-slate-900">{currentCard.issueDate}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px]">Expiry Date</span>
                        <span className="font-mono text-slate-900">{currentCard.expiryDate}</span>
                      </div>
                    </div>
                  </div>

                  {/* Customer Information */}
                  {customer && (
                    <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-2.5">
                      <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                        Cardholder Profile
                      </span>
                      <div className="grid grid-cols-2 gap-2 text-slate-600">
                        <div>
                          <span className="text-slate-400 block text-[10px]">Full Name</span>
                          <span className="font-medium text-slate-900">{customer.name}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[10px]">National ID (NID)</span>
                          <span className="font-mono text-slate-900">{customer.nid}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[10px]">Phone</span>
                          <span className="text-slate-900">{customer.phone}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[10px]">Home Branch</span>
                          <span className="text-slate-900">{branch?.name || 'Principal'}</span>
                        </div>
                        <div className="col-span-2">
                          <span className="text-slate-400 block text-[10px]">Mailing Address</span>
                          <span className="text-slate-800">{customer.address}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Account */}
                  <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between">
                    <div>
                      <span className="text-slate-400 block text-[10px]">Linked Settlement Account</span>
                      <span className="font-mono font-medium text-slate-900">
                        {account?.accountNo || 'N/A'}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-slate-400 block text-[10px]">Account Type</span>
                      <span className="font-medium text-slate-800">{account?.accountType || 'SAVINGS'}</span>
                    </div>
                  </div>

                  {/* Physical Vault & Box Location (Branch Custody Feature) */}
                  {linkedVaultItem && (
                    <div className="p-3.5 rounded-lg bg-amber-50/70 border border-amber-200 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold text-amber-900 uppercase tracking-wider flex items-center gap-1.5">
                          <Archive className="w-3.5 h-3.5 text-amber-700" />
                          Branch Vault & Box Tracking
                        </span>
                        <span className={`text-[10px] px-2 py-0.5 rounded font-semibold ${
                          linkedVaultItem.status === 'IN_VAULT' 
                            ? 'bg-amber-100 text-amber-900 border border-amber-300' 
                            : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                        }`}>
                          {linkedVaultItem.status === 'IN_VAULT' ? 'In Physical Vault Box' : 'Handed Over to Customer'}
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-slate-700 text-xs">
                        <div>
                          <span className="text-amber-800/80 block text-[10px]">Box No</span>
                          <span className="font-semibold text-slate-900">{linkedVaultItem.location.boxNo}</span>
                        </div>
                        <div>
                          <span className="text-amber-800/80 block text-[10px]">Slot / Envelope</span>
                          <span className="font-mono font-semibold text-slate-900">{linkedVaultItem.location.slotOrEnvelopeNo}</span>
                        </div>
                        <div>
                          <span className="text-amber-800/80 block text-[10px]">Locker & Shelf</span>
                          <span className="text-slate-800 truncate block">{linkedVaultItem.location.lockerOrCabinet}, {linkedVaultItem.location.shelfNo}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ATM Security & Green PIN Operations (Real Banking Operation) */}
                  {currentUser.role !== 'CUSTOMER' && (
                    <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                          <KeyRound className="w-3.5 h-3.5 text-[#006747]" />
                          ATM PIN & Security Operations
                        </span>
                        <div className="flex items-center gap-1.5 text-[10px]">
                          <span className="text-slate-400">PIN Status:</span>
                          <span className={`font-mono font-semibold px-1.5 py-0.2 rounded ${
                            currentCard.isPinLocked || (currentCard.pinRetryCount && currentCard.pinRetryCount >= 3)
                              ? 'bg-rose-100 text-rose-700 border border-rose-300'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}>
                            {currentCard.isPinLocked || (currentCard.pinRetryCount && currentCard.pinRetryCount >= 3)
                              ? 'LOCKED (3/3 Failed)'
                              : `${currentCard.pinRetryCount || 0}/3 Attempts (Normal)`}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            resetPinCounter(currentCard.id);
                            const updated = StorageService.getCardById(currentCard.id);
                            if (updated) setCurrentCard(updated);
                          }}
                          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-[11px] font-medium transition"
                        >
                          <RotateCcw className="w-3 h-3 text-slate-500" />
                          <span>Reset PIN Counter</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            generateGreenPin(currentCard.id);
                            const updated = StorageService.getCardById(currentCard.id);
                            if (updated) setCurrentCard(updated);
                          }}
                          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#006747] hover:bg-[#005238] text-white text-[11px] font-medium transition"
                        >
                          <Smartphone className="w-3 h-3" />
                          <span>Dispatch Green PIN SMS</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setIsHotlistModalOpen(true)}
                          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-[11px] font-medium transition ml-auto"
                        >
                          <ShieldAlert className="w-3 h-3 text-rose-600" />
                          <span>Emergency Hotlist</span>
                        </button>
                      </div>

                      {currentCard.greenPinToken && (
                        <div className="p-2 rounded bg-emerald-50 border border-emerald-200 text-[11px] text-emerald-800 flex items-center justify-between">
                          <span>Latest Green PIN OTP: <strong className="font-mono tracking-widest text-emerald-950 font-bold">{currentCard.greenPinToken}</strong></span>
                          <span className="text-[10px] text-emerald-600">Dispatched via Southeast Bank SMS Gateway</span>
                        </div>
                      )}

                      {currentCard.policeGdNo && (
                        <div className="p-2 rounded bg-rose-50 border border-rose-200 text-[11px] text-rose-800 flex items-center justify-between">
                          <span>Police GD Reference: <strong className="font-mono">{currentCard.policeGdNo}</strong></span>
                          <span className="text-[10px] text-rose-600 font-mono">Case: {currentCard.hotlistCaseNo}</span>
                        </div>
                      )}
                    </div>
                  )}

                </div>

              </div>
            )}

            {/* TAB 2: TRANSACTIONS */}
            {activeTab === 'transactions' && (
              <div className="space-y-3">
                {cardTransactions.length === 0 ? (
                  <p className="text-center py-10 text-xs text-slate-400">
                    No transactions on this card.
                  </p>
                ) : (
                  <div className="border border-slate-200 rounded-lg overflow-x-auto">
                    <table className="responsive-table w-full text-left text-xs">
                      <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-200">
                        <tr>
                          <th className="py-2.5 px-3">Date</th>
                          <th className="py-2.5 px-3">Merchant</th>
                          <th className="py-2.5 px-3">Channel</th>
                          <th className="py-2.5 px-3 text-right">Amount</th>
                          <th className="py-2.5 px-3 text-center">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {cardTransactions.map(t => (
                          <tr key={t.id} className="hover:bg-slate-50">
                            <td className="py-2.5 px-3 font-mono text-slate-500">
                              {new Date(t.timestamp).toLocaleDateString()}
                            </td>
                            <td className="py-2.5 px-3 font-medium text-slate-800">
                              {t.merchantName}
                            </td>
                            <td className="py-2.5 px-3 text-slate-500">
                              {t.terminalType}
                            </td>
                            <td className="py-2.5 px-3 text-right font-mono font-medium text-slate-900">
                              {t.currency} {t.amount.toLocaleString()}
                            </td>
                            <td className="py-2.5 px-3 text-center">
                              <span className={`text-[10px] px-1.5 py-0.2 rounded font-medium ${
                                t.status === 'SETTLED' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                              }`}>
                                {t.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: LIMITS & CONTROLS */}
            {activeTab === 'limits' && (
              <div className="space-y-4 text-xs">
                
                {/* Channel Toggles */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-3 rounded-lg border border-slate-200 flex items-center justify-between">
                    <div>
                      <span className="font-medium text-slate-800 block">E-Commerce</span>
                      <span className="text-[10px] text-slate-400">Online payments</span>
                    </div>
                    <input
                      type="checkbox"
                      checked={controls.eCommerceEnabled}
                      onChange={(e) => setControls({ ...controls, eCommerceEnabled: e.target.checked })}
                      className="accent-[#006747] w-4 h-4"
                    />
                  </div>

                  <div className="p-3 rounded-lg border border-slate-200 flex items-center justify-between">
                    <div>
                      <span className="font-medium text-slate-800 block">International</span>
                      <span className="text-[10px] text-slate-400">Dual currency</span>
                    </div>
                    <input
                      type="checkbox"
                      checked={controls.internationalEnabled}
                      onChange={(e) => setControls({ ...controls, internationalEnabled: e.target.checked })}
                      className="accent-[#006747] w-4 h-4"
                    />
                  </div>

                  <div className="p-3 rounded-lg border border-slate-200 flex items-center justify-between">
                    <div>
                      <span className="font-medium text-slate-800 block">Contactless</span>
                      <span className="text-[10px] text-slate-400">NFC Tap to Pay</span>
                    </div>
                    <input
                      type="checkbox"
                      checked={controls.contactlessEnabled}
                      onChange={(e) => setControls({ ...controls, contactlessEnabled: e.target.checked })}
                      className="accent-[#006747] w-4 h-4"
                    />
                  </div>
                </div>

                {/* Spending Sliders */}
                <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-3.5">
                  <span className="font-semibold text-slate-700 block">
                    Daily Maximum Spending Limits
                  </span>

                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-600">ATM Withdrawal Limit</span>
                      <span className="font-mono font-semibold text-slate-900">BDT {controls.atmDailyLimit.toLocaleString()}</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={200000}
                      step={5000}
                      value={controls.atmDailyLimit}
                      onChange={(e) => setControls({ ...controls, atmDailyLimit: Number(e.target.value) })}
                      className="w-full accent-[#006747]"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-600">POS Merchant Limit</span>
                      <span className="font-mono font-semibold text-slate-900">BDT {controls.posDailyLimit.toLocaleString()}</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={500000}
                      step={10000}
                      value={controls.posDailyLimit}
                      onChange={(e) => setControls({ ...controls, posDailyLimit: Number(e.target.value) })}
                      className="w-full accent-[#006747]"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-600">E-Commerce Limit</span>
                      <span className="font-mono font-semibold text-slate-900">BDT {controls.ecommerceDailyLimit.toLocaleString()}</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={300000}
                      step={10000}
                      value={controls.ecommerceDailyLimit}
                      onChange={(e) => setControls({ ...controls, ecommerceDailyLimit: Number(e.target.value) })}
                      className="w-full accent-[#006747]"
                    />
                  </div>

                  <div className="pt-2 flex justify-end">
                    <button
                      onClick={handleSaveControls}
                      className="px-4 py-1.5 rounded-lg bg-[#006747] hover:bg-[#005238] text-white text-xs font-medium transition"
                    >
                      Save Security Limits
                    </button>
                  </div>
                </div>

              </div>
            )}

            {/* TAB 4: AUDIT LOG */}
            {activeTab === 'audit' && (
              <div className="space-y-3">
                {cardAuditLogs.length === 0 ? (
                  <p className="text-center py-10 text-xs text-slate-400">
                    No status events recorded for this card.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
                    {cardAuditLogs.map(log => (
                      <div key={log.id} className="p-3 space-y-1 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-mono font-semibold text-slate-900">
                            {log.oldStatus} ➔ {log.newStatus}
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono">
                            {new Date(log.changedAt).toLocaleString()}
                          </span>
                        </div>
                        <p className="text-slate-600">
                          {log.reasonDescription}
                        </p>
                        <p className="text-[10px] text-slate-400">
                          Officer: {log.changedByUserName} ({log.changedByUserRole.replace('_', ' ')}) • Code: {log.reasonCode}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

          </div>

        </div>
      </div>

      {/* State Machine Transition Dialog */}
      {isStatusModalOpen && (
        <StatusChangeModal
          card={currentCard}
          isOpen={isStatusModalOpen}
          onClose={() => setIsStatusModalOpen(false)}
          onSuccess={(updated) => {
            setCurrentCard(updated);
            refreshData();
          }}
        />
      )}

      {/* Emergency Hotlisting / Police GD Modal */}
      {isHotlistModalOpen && (
        <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center overflow-y-auto p-2 sm:p-3 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-xl max-w-md w-full max-h-[calc(100dvh-1rem)] shadow-xl border border-slate-200 overflow-y-auto my-auto">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200 bg-rose-50">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-rose-600" />
                <h3 className="text-sm font-semibold text-rose-950">
                  Emergency Card Hotlist / Police Incident
                </h3>
              </div>
              <button
                onClick={() => setIsHotlistModalOpen(false)}
                className="p-1 rounded text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const caseNo = `INC-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
                hotlistCardWithIncident(
                  currentCard.id,
                  hotlistReasonInput,
                  policeGdInput,
                  caseNo,
                  hotlistNotesInput || `Emergency hotlist reported by cardholder. GD: ${policeGdInput || 'N/A'}`
                );
                setIsHotlistModalOpen(false);
                const updated = StorageService.getCardById(currentCard.id);
                if (updated) setCurrentCard(updated);
              }}
              className="p-5 space-y-4 text-xs"
            >
              <div className="space-y-1">
                <label className="text-slate-700 font-medium">Incident Reason</label>
                <select
                  value={hotlistReasonInput}
                  onChange={(e) => setHotlistReasonInput(e.target.value as StatusChangeReasonCode)}
                  className="w-full p-2 rounded-lg border border-slate-200 text-xs text-slate-900 outline-none focus:border-rose-500"
                >
                  <option value="STOLEN">Stolen / Snatched (Theft)</option>
                  <option value="LOST">Lost / Misplaced by Cardholder</option>
                  <option value="SUSPECTED_FRAUD">Skimming / Suspected Fraudulent Charge</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-slate-700 font-medium">Police Station (Thana) & General Diary (GD) No.</label>
                <input
                  type="text"
                  value={policeGdInput}
                  onChange={(e) => setPoliceGdInput(e.target.value)}
                  placeholder="e.g. GD No: 1482/2026, Gulshan Thana"
                  className="w-full p-2 rounded-lg border border-slate-200 text-xs font-mono outline-none focus:border-rose-500"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-700 font-medium">Officer Remarks / Incident Brief</label>
                <textarea
                  rows={2}
                  value={hotlistNotesInput}
                  onChange={(e) => setHotlistNotesInput(e.target.value)}
                  placeholder="e.g. Cardholder reported snatching near Gulshan 2 circle at 8 PM..."
                  className="w-full p-2 rounded-lg border border-slate-200 text-xs outline-none focus:border-rose-500"
                  required
                />
              </div>

              <div className="p-2.5 rounded bg-rose-50 border border-rose-200 text-[11px] text-rose-800">
                Action: Card will be immediately broadcast as BLOCKED to Visa Base-I, Mastercard IPM, and NPSB switches.
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsHotlistModalOpen(false)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 font-medium text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-medium text-xs shadow-xs"
                >
                  Confirm Emergency Block
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Official Printable Handover Slip Modal */}
      {isPrintSlipOpen && (
        <PrintHandoverSlipModal
          isOpen={isPrintSlipOpen}
          onClose={() => setIsPrintSlipOpen(false)}
          card={currentCard}
          vaultItem={linkedVaultItem}
          officerName={currentUser.name}
          officerDesignation={currentUser.designation || currentUser.role}
          branchName={branch?.name || 'Principal Branch (Dilkusha)'}
        />
      )}
    </>
  );
};
