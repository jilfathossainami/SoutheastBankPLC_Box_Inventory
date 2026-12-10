import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { CardDispute, DisputeType, DisputeStatus } from '../types';
import { 
  AlertOctagon, 
  Search, 
  Plus, 
  Filter, 
  CheckCircle2, 
  Clock, 
  XCircle, 
  FileText, 
  ShieldAlert, 
  CreditCard, 
  Building2,
  DollarSign,
  ArrowRight,
  Download,
  X
} from 'lucide-react';

export const DisputesView: React.FC = () => {
  const { disputes, cards, accounts, customers, currentUser, createDispute, updateDisputeStatus, showToast } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTypeFilter, setSelectedTypeFilter] = useState<string>('ALL');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>('ALL');

  // Modals
  const [isNewDisputeModalOpen, setIsNewDisputeModalOpen] = useState(false);
  const [selectedDisputeForAction, setSelectedDisputeForAction] = useState<CardDispute | null>(null);

  // New Dispute Form State
  const [targetCardId, setTargetCardId] = useState(cards[0]?.id || '');
  const [disputeType, setDisputeType] = useState<DisputeType>('ATM_CASH_NOT_DISPENSED');
  const [claimedAmount, setClaimedAmount] = useState<number>(5000);
  const [terminalId, setTerminalId] = useState('ATM-MOTIJHEEL-01');
  const [rrn, setRrn] = useState('489201' + Math.floor(100000 + Math.random() * 900000));
  const [claimantRemarks, setClaimantRemarks] = useState('');

  // Action Form State
  const [actionStatus, setActionStatus] = useState<DisputeStatus>('UNDER_INVESTIGATION');
  const [actionNotes, setActionNotes] = useState('');
  const [provisionalCreditAmount, setProvisionalCreditAmount] = useState<number>(0);

  // Filtered List
  const filteredDisputes = useMemo(() => {
    return disputes.filter(d => {
      if (selectedTypeFilter !== 'ALL' && d.disputeType !== selectedTypeFilter) return false;
      if (selectedStatusFilter !== 'ALL' && d.status !== selectedStatusFilter) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const rrnMatch = d.rrn.toLowerCase().includes(q);
        const nameMatch = d.customerName.toLowerCase().includes(q);
        const cardMatch = d.cardNoMasked.toLowerCase().includes(q);
        const accMatch = d.accountNo.toLowerCase().includes(q);
        const phoneMatch = d.customerPhone.toLowerCase().includes(q);
        const idMatch = d.id.toLowerCase().includes(q);
        if (!rrnMatch && !nameMatch && !cardMatch && !accMatch && !phoneMatch && !idMatch) {
          return false;
        }
      }

      return true;
    });
  }, [disputes, selectedTypeFilter, selectedStatusFilter, searchQuery]);

  // Handle New Dispute Submission
  const handleCreateDispute = (e: React.FormEvent) => {
    e.preventDefault();
    const card = cards.find(c => c.id === targetCardId);
    if (!card) {
      showToast('error', 'Card Missing', 'Please select a valid card.');
      return;
    }

    const customer = customers.find(c => c.id === card.customerId);
    const account = accounts.find(a => a.id === card.accountId);

    createDispute({
      cardId: card.id,
      cardNoMasked: card.cardNoMasked,
      customerName: card.cardholderName,
      accountNo: account?.accountNo || '1110002345678',
      customerPhone: customer?.phone || '+880 1712-000000',
      disputeType,
      claimedAmount: Number(claimedAmount),
      currency: 'BDT',
      transactionDate: new Date().toISOString().replace('T', ' ').slice(0, 19),
      terminalId,
      rrn,
      status: 'CLAIM_FILED',
      claimantRemarks: claimantRemarks || 'Customer reported dispute at branch counter.',
    });

    setIsNewDisputeModalOpen(false);
    setClaimantRemarks('');
  };

  // Handle Action Submission
  const handleUpdateAction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDisputeForAction) return;

    updateDisputeStatus(
      selectedDisputeForAction.id,
      actionStatus,
      actionNotes || undefined,
      provisionalCreditAmount > 0 ? Number(provisionalCreditAmount) : undefined
    );

    setSelectedDisputeForAction(null);
    setActionNotes('');
    setProvisionalCreditAmount(0);
  };

  const handleExportCSV = () => {
    const headers = ['Dispute ID', 'Customer Name', 'Account No', 'Card No', 'Type', 'Amount (BDT)', 'RRN', 'Terminal', 'Status', 'Filed Date'];
    const rows = filteredDisputes.map(d => [
      d.id,
      `"${d.customerName}"`,
      d.accountNo,
      d.cardNoMasked,
      d.disputeType,
      d.claimedAmount,
      d.rrn,
      d.terminalId,
      d.status,
      d.filedAt.slice(0, 10),
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `SEB_Card_Disputes_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Format Helper
  const getDisputeTypeLabel = (type: DisputeType) => {
    switch (type) {
      case 'ATM_CASH_NOT_DISPENSED': return 'ATM Cash Not Dispensed';
      case 'POS_DOUBLE_SWIPE': return 'POS Double Swipe';
      case 'UNAUTHORIZED_ONLINE_TXN': return 'Unauthorized E-Commerce';
      case 'NPSB_SWITCH_TIMEOUT': return 'NPSB Network Timeout';
      case 'INCORRECT_BILLING_AMOUNT': return 'Incorrect Billing Amount';
      default: return type;
    }
  };

  const getStatusBadge = (status: DisputeStatus) => {
    switch (status) {
      case 'CLAIM_FILED':
        return <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">Claim Filed</span>;
      case 'UNDER_INVESTIGATION':
        return <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">Investigating (EJ/NPSB)</span>;
      case 'PROVISIONAL_CREDIT_ISSUED':
        return <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-purple-50 text-purple-700 border border-purple-200">Provisional Credit Posted</span>;
      case 'MERCHANT_REFUNDED':
        return <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">Reversal Settled</span>;
      case 'REJECTED_BY_SWITCH':
        return <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">Claim Declined</span>;
      default:
        return <span className="px-2 py-0.5 rounded text-[10px] bg-slate-100 text-slate-700">{status}</span>;
    }
  };

  return (
    <div className="space-y-5">
      
      {/* Top Banner & Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-base font-semibold text-slate-900 tracking-tight">
              Transaction disputes
            </h1>
            <span className="text-[10px] px-2 py-0.5 rounded font-mono font-medium bg-slate-100 text-slate-700">
              Staff review queue
            </span>
          </div>
          <p className="text-sm text-slate-600 mt-0.5">
            Record and review problems such as cash not received, duplicate payments, or a payment that needs to be reversed.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-medium transition"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download dispute list</span>
          </button>

          <button
            onClick={() => setIsNewDisputeModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#006747] hover:bg-[#005238] text-white text-xs font-medium transition shadow-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Report a dispute</span>
          </button>
        </div>
      </div>

      {/* KPI Stats Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-xl bg-white border border-slate-200">
          <span className="text-[11px] text-slate-500 block">Total Claims Registered</span>
          <span className="text-xl font-mono font-bold text-slate-900 mt-0.5 block">{disputes.length}</span>
        </div>

        <div className="p-3.5 rounded-xl bg-white border border-slate-200">
          <span className="text-[11px] text-slate-500 block">Under Investigation</span>
          <span className="text-xl font-mono font-bold text-amber-600 mt-0.5 block">
            {disputes.filter(d => d.status === 'UNDER_INVESTIGATION' || d.status === 'CLAIM_FILED').length}
          </span>
        </div>

        <div className="p-3.5 rounded-xl bg-white border border-slate-200">
          <span className="text-[11px] text-slate-500 block">Provisional Credit Posted</span>
          <span className="text-xl font-mono font-bold text-purple-600 mt-0.5 block">
            {disputes.filter(d => d.status === 'PROVISIONAL_CREDIT_ISSUED').length}
          </span>
        </div>

        <div className="p-3.5 rounded-xl bg-white border border-slate-200">
          <span className="text-[11px] text-slate-500 block">Disputed Volume (BDT)</span>
          <span className="text-xl font-mono font-bold text-slate-900 mt-0.5 block">
            BDT {disputes.reduce((acc, d) => acc + d.claimedAmount, 0).toLocaleString()}
          </span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-3 bg-white rounded-xl border border-slate-200 flex flex-col md:flex-row gap-2.5 items-center justify-between text-xs">
        
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by RRN, Account, Phone, Card or Name..."
            className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-900 outline-none focus:border-[#006747]"
          />
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
          <select
            value={selectedTypeFilter}
            onChange={(e) => setSelectedTypeFilter(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-700 bg-white outline-none focus:border-[#006747]"
          >
            <option value="ALL">All Dispute Types</option>
            <option value="ATM_CASH_NOT_DISPENSED">ATM Cash Not Dispensed</option>
            <option value="POS_DOUBLE_SWIPE">POS Double Swipe</option>
            <option value="UNAUTHORIZED_ONLINE_TXN">Unauthorized E-Commerce</option>
            <option value="NPSB_SWITCH_TIMEOUT">NPSB Switch Timeout</option>
          </select>

          <select
            value={selectedStatusFilter}
            onChange={(e) => setSelectedStatusFilter(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-700 bg-white outline-none focus:border-[#006747]"
          >
            <option value="ALL">All Dispute Statuses</option>
            <option value="CLAIM_FILED">Claim Filed</option>
            <option value="UNDER_INVESTIGATION">Under Investigation</option>
            <option value="PROVISIONAL_CREDIT_ISSUED">Provisional Credit Issued</option>
            <option value="MERCHANT_REFUNDED">Merchant Refunded</option>
            <option value="REJECTED_BY_SWITCH">Rejected</option>
          </select>

          {(searchQuery || selectedTypeFilter !== 'ALL' || selectedStatusFilter !== 'ALL') && (
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedTypeFilter('ALL');
                setSelectedStatusFilter('ALL');
              }}
              className="text-xs text-slate-500 hover:text-slate-800 underline px-1 whitespace-nowrap"
            >
              Reset
            </button>
          )}
        </div>

      </div>

      {/* Disputes Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="responsive-table w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-600 uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">Dispute ID & Date</th>
                <th className="py-3 px-4">Cardholder & Account</th>
                <th className="py-3 px-4">Dispute Reason</th>
                <th className="py-3 px-4 text-right">Claim Amount</th>
                <th className="py-3 px-4">RRN & Terminal</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredDisputes.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-xs text-slate-400">
                    No dispute claims matching your search criteria.
                  </td>
                </tr>
              ) : (
                filteredDisputes.map(d => (
                  <tr key={d.id} className="hover:bg-slate-50/70 transition">
                    
                    {/* ID & Date */}
                    <td className="py-3 px-4">
                      <span className="font-mono font-semibold text-slate-900 block">{d.id}</span>
                      <span className="text-[10px] text-slate-400 block">{d.filedAt.slice(0, 16).replace('T', ' ')}</span>
                    </td>

                    {/* Customer & Account */}
                    <td className="py-3 px-4">
                      <span className="font-medium text-slate-900 block truncate max-w-[180px]">{d.customerName}</span>
                      <div className="flex items-center gap-2 text-[10px] text-slate-500 font-mono">
                        <span>{d.cardNoMasked}</span>
                        <span>•</span>
                        <span>{d.accountNo}</span>
                      </div>
                    </td>

                    {/* Type & Remarks */}
                    <td className="py-3 px-4">
                      <span className="font-medium text-slate-800 block">{getDisputeTypeLabel(d.disputeType)}</span>
                      <p className="text-[11px] text-slate-500 truncate max-w-[220px]" title={d.claimantRemarks}>
                        {d.claimantRemarks}
                      </p>
                    </td>

                    {/* Claim Amount */}
                    <td className="py-3 px-4 text-right">
                      <span className="font-mono font-bold text-slate-900 block">
                        BDT {d.claimedAmount.toLocaleString()}
                      </span>
                      {d.provisionalCreditAmount ? (
                        <span className="text-[10px] text-purple-700 font-medium block">
                          Prov: BDT {d.provisionalCreditAmount.toLocaleString()}
                        </span>
                      ) : null}
                    </td>

                    {/* RRN & Terminal */}
                    <td className="py-3 px-4 font-mono text-[11px]">
                      <span className="text-slate-900 font-medium block">RRN: {d.rrn}</span>
                      <span className="text-slate-400 block text-[10px]">{d.terminalId}</span>
                    </td>

                    {/* Status */}
                    <td className="py-3 px-4 text-center whitespace-nowrap">
                      {getStatusBadge(d.status)}
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => {
                          setSelectedDisputeForAction(d);
                          setActionStatus(d.status);
                          setActionNotes(d.investigationNotes || '');
                          setProvisionalCreditAmount(d.provisionalCreditAmount || 0);
                        }}
                        className="px-2.5 py-1 rounded bg-slate-100 hover:bg-[#006747] hover:text-white text-slate-700 font-medium text-[11px] transition"
                      >
                        Action / Audit
                      </button>
                    </td>

                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL 1: Log New Dispute Claim */}
      {isNewDisputeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center overflow-y-auto p-2 sm:p-3 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-xl max-w-lg w-full max-h-[calc(100dvh-1rem)] shadow-xl border border-slate-200 overflow-hidden flex flex-col my-auto">
            
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200 bg-slate-50">
              <div className="flex items-center gap-2">
                <AlertOctagon className="w-4 h-4 text-[#006747]" />
                <h3 className="text-sm font-semibold text-slate-900">
                  Register ATM / POS Dispute Claim
                </h3>
              </div>
              <button
                onClick={() => setIsNewDisputeModalOpen(false)}
                className="p-1 rounded text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateDispute} className="p-4 sm:p-5 space-y-4 text-xs overflow-y-auto">
              
              {/* Card Selection */}
              <div className="space-y-1">
                <label className="text-slate-700 font-medium">Select Disputed Card & Account</label>
                <select
                  value={targetCardId}
                  onChange={(e) => setTargetCardId(e.target.value)}
                  className="w-full p-2 rounded-lg border border-slate-200 text-xs text-slate-900 outline-none focus:border-[#006747]"
                  required
                >
                  {cards.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.cardNoMasked} - {c.cardholderName} ({c.type} {c.product})
                    </option>
                  ))}
                </select>
              </div>

              {/* Dispute Type */}
              <div className="space-y-1">
                <label className="text-slate-700 font-medium">Nature of Dispute (Reason Code)</label>
                <select
                  value={disputeType}
                  onChange={(e) => setDisputeType(e.target.value as DisputeType)}
                  className="w-full p-2 rounded-lg border border-slate-200 text-xs text-slate-900 outline-none focus:border-[#006747]"
                  required
                >
                  <option value="ATM_CASH_NOT_DISPENSED">ATM Cash Not Dispensed (Account Debited)</option>
                  <option value="POS_DOUBLE_SWIPE">POS Merchant Terminal Swiped Twice</option>
                  <option value="UNAUTHORIZED_ONLINE_TXN">Unauthorized E-Commerce / Online Fraud</option>
                  <option value="NPSB_SWITCH_TIMEOUT">NPSB Interbank Switch Timeout</option>
                  <option value="INCORRECT_BILLING_AMOUNT">Incorrect Billing Amount Charged</option>
                </select>
              </div>

              {/* Amount & RRN */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-slate-700 font-medium">Claimed Amount (BDT)</label>
                  <input
                    type="number"
                    min={100}
                    step={100}
                    value={claimedAmount}
                    onChange={(e) => setClaimedAmount(Number(e.target.value))}
                    className="w-full p-2 rounded-lg border border-slate-200 text-xs font-mono font-medium outline-none focus:border-[#006747]"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-slate-700 font-medium">RRN (Retrieval Ref No)</label>
                  <input
                    type="text"
                    value={rrn}
                    onChange={(e) => setRrn(e.target.value)}
                    placeholder="e.g. 489201889912"
                    className="w-full p-2 rounded-lg border border-slate-200 text-xs font-mono outline-none focus:border-[#006747]"
                    required
                  />
                </div>
              </div>

              {/* Terminal ID */}
              <div className="space-y-1">
                <label className="text-slate-700 font-medium">Terminal ID / Merchant Identifier</label>
                <input
                  type="text"
                  value={terminalId}
                  onChange={(e) => setTerminalId(e.target.value)}
                  placeholder="e.g. ATM-MOTIJHEEL-02 or POS-SHWAPNO-01"
                  className="w-full p-2 rounded-lg border border-slate-200 text-xs outline-none focus:border-[#006747]"
                  required
                />
              </div>

              {/* Customer Remarks */}
              <div className="space-y-1">
                <label className="text-slate-700 font-medium">Claimant Written Statement / Counter Remarks</label>
                <textarea
                  rows={2}
                  value={claimantRemarks}
                  onChange={(e) => setClaimantRemarks(e.target.value)}
                  placeholder="Describe the exact incident reported by customer..."
                  className="w-full p-2 rounded-lg border border-slate-200 text-xs outline-none focus:border-[#006747]"
                  required
                />
              </div>

              {/* Regulatory Notice */}
              <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-[11px] text-amber-900">
                Notice: In accordance with Bangladesh Bank PSD Directive on Card Disputes, ATM dispense claims must be settled within 7 working days upon Electronic Journal (EJ) audit.
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsNewDisputeModalOpen(false)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 font-medium text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-[#006747] hover:bg-[#005238] text-white font-medium text-xs shadow-xs"
                >
                  File Claim Ticket
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* MODAL 2: Dispute Investigation & Reversal Action */}
      {selectedDisputeForAction && (
        <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center overflow-y-auto p-2 sm:p-3 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-xl max-w-lg w-full max-h-[calc(100dvh-1rem)] shadow-xl border border-slate-200 overflow-hidden flex flex-col my-auto">
            
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200 bg-slate-50">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Dispute Case Audit: {selectedDisputeForAction.id}
                </h3>
                <p className="text-[11px] text-slate-500 font-mono">
                  RRN: {selectedDisputeForAction.rrn} • {selectedDisputeForAction.customerName}
                </p>
              </div>
              <button
                onClick={() => setSelectedDisputeForAction(null)}
                className="p-1 rounded text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleUpdateAction} className="p-4 sm:p-5 space-y-4 text-xs overflow-y-auto">
              
              {/* Summary Card */}
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 grid grid-cols-2 gap-2 text-slate-600">
                <div>
                  <span className="text-[10px] text-slate-400 block">Claim Amount</span>
                  <span className="font-mono font-bold text-slate-900">BDT {selectedDisputeForAction.claimedAmount.toLocaleString()}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">Dispute Type</span>
                  <span className="font-medium text-slate-900">{getDisputeTypeLabel(selectedDisputeForAction.disputeType)}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">Terminal Identifier</span>
                  <span className="font-mono text-slate-800">{selectedDisputeForAction.terminalId}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">Filed On</span>
                  <span className="text-slate-800">{selectedDisputeForAction.filedAt.slice(0, 10)}</span>
                </div>
                <div className="col-span-2 pt-1 border-t border-slate-200">
                  <span className="text-[10px] text-slate-400 block">Customer Statement:</span>
                  <p className="text-slate-700 italic">"{selectedDisputeForAction.claimantRemarks}"</p>
                </div>
              </div>

              {/* Status Update */}
              <div className="space-y-1">
                <label className="text-slate-700 font-medium">Update Investigation / Settlement Status</label>
                <select
                  value={actionStatus}
                  onChange={(e) => setActionStatus(e.target.value as DisputeStatus)}
                  className="w-full p-2 rounded-lg border border-slate-200 text-xs text-slate-900 outline-none focus:border-[#006747]"
                  required
                >
                  <option value="UNDER_INVESTIGATION">Under Investigation (EJ Pull / Acquirer Query)</option>
                  <option value="PROVISIONAL_CREDIT_ISSUED">Post Provisional Credit to Customer GL Account</option>
                  <option value="MERCHANT_REFUNDED">Acquirer Settlement Accepted / Resolved</option>
                  <option value="REJECTED_BY_SWITCH">Decline Claim (ATM Purge Balanced / Valid OTP Verified)</option>
                </select>
              </div>

              {/* Provisional Credit Field */}
              {actionStatus === 'PROVISIONAL_CREDIT_ISSUED' && (
                <div className="space-y-1 p-3 rounded-lg bg-purple-50 border border-purple-200">
                  <label className="text-purple-900 font-medium block">Provisional Credit Amount (BDT)</label>
                  <input
                    type="number"
                    value={provisionalCreditAmount || selectedDisputeForAction.claimedAmount}
                    onChange={(e) => setProvisionalCreditAmount(Number(e.target.value))}
                    className="w-full p-2 rounded-lg border border-purple-300 bg-white text-xs font-mono font-bold text-purple-950 outline-none"
                    required
                  />
                  <span className="text-[10px] text-purple-700 block">
                    CBS Entry: Credit Customer A/C #{selectedDisputeForAction.accountNo} | Debit Card Dispute Suspense GL #2104-008
                  </span>
                </div>
              )}

              {/* Investigation Notes */}
              <div className="space-y-1">
                <label className="text-slate-700 font-medium">Officer Investigation Notes & Reconciliation Findings</label>
                <textarea
                  rows={3}
                  value={actionNotes}
                  onChange={(e) => setActionNotes(e.target.value)}
                  placeholder="e.g. Electronic Journal (EJ) inspected. Acquirer confirms cash purge discrepancy..."
                  className="w-full p-2 rounded-lg border border-slate-200 text-xs outline-none focus:border-[#006747]"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setSelectedDisputeForAction(null)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 font-medium text-xs"
                >
                  Close
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-[#006747] hover:bg-[#005238] text-white font-medium text-xs shadow-xs"
                >
                  Save Dispute Audit
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
};
