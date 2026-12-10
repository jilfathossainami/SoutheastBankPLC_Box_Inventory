import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { StorageService } from '../services/storageService';
import { CardRequest } from '../types';
import { 
  Check, 
  X, 
  Plus, 
  AlertCircle 
} from 'lucide-react';

interface MakerCheckerQueueProps {
  onOpenNewRequestModal: () => void;
}

export const MakerCheckerQueue: React.FC<MakerCheckerQueueProps> = ({ onOpenNewRequestModal }) => {
  const { requests, cards, currentUser, t, refreshData, showToast } = useApp();
  const [filterStatus, setFilterStatus] = useState<string>('PENDING');
  const [selectedReqForAction, setSelectedReqForAction] = useState<CardRequest | null>(null);
  const [actionType, setActionType] = useState<'APPROVE' | 'REJECT' | null>(null);
  const [remarks, setRemarks] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const filteredRequests = requests.filter(r => {
    if (filterStatus === 'ALL') return true;
    return r.status === filterStatus;
  });

  const handleProcess = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReqForAction || !actionType) return;

    if (!remarks.trim()) {
      showToast('error', 'Remarks Required', 'Please provide authorization remarks.');
      return;
    }

    setIsProcessing(true);
    try {
      const decision = actionType === 'APPROVE' ? 'APPROVED' : 'REJECTED';
      const result = StorageService.processRequest(
        selectedReqForAction.id,
        decision,
        remarks,
        currentUser
      );

      if (result.success) {
        showToast('success', `Request ${decision}`, result.message);
        refreshData();
        setSelectedReqForAction(null);
        setActionType(null);
        setRemarks('');
      } else {
        showToast('error', 'Action Blocked', result.message);
      }
    } catch (err: any) {
      showToast('error', 'Error', err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  const getRequestTypeLabel = (type: CardRequest['type']) => {
    switch (type) {
      case 'CARD_REPLACEMENT': return 'Replace a card';
      case 'PIN_RESET': return 'Reset a PIN';
      case 'LIMIT_CHANGE': return 'Change a card limit';
      case 'UNBLOCK_REQUEST': return 'Card Unblock Request';
      default: return type;
    }
  };

  return (
    <div className="space-y-4">
      
      {/* Title & Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold text-slate-900 tracking-tight">
            Review requests
          </h1>
          <p className="text-sm text-slate-600">
            Requests that change a card are reviewed by a different officer before they take effect.
          </p>
        </div>

        {currentUser.role !== 'CUSTOMER' && (
          <button
            onClick={onOpenNewRequestModal}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#006747] hover:bg-[#005238] text-white text-xs font-medium transition self-start sm:self-auto"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Start a request</span>
          </button>
        )}
      </div>

      {/* Role Notice */}
      <div className="p-3 rounded-lg bg-slate-100 text-xs text-slate-700 flex items-start gap-2">
        <span className="font-semibold text-slate-900">Your access:</span>
        <span>
          {currentUser.role === 'OFFICER_MAKER' && (
            <>You can submit requests, but another officer must approve them. Requests you submit cannot be approved by you.</>
          )}
          {currentUser.role === 'OFFICER_CHECKER' && (
            <>You can review and approve or reject requests submitted by other officers.</>
          )}
          {currentUser.role === 'ADMIN' && (
            <>As an administrator, you can review and approve or reject requests.</>
          )}
        </span>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1 border-b border-slate-200 pb-2">
        {['PENDING', 'APPROVED', 'REJECTED', 'ALL'].map(st => (
          <button
            key={st}
            onClick={() => setFilterStatus(st)}
            className={`px-3 py-1 rounded-md text-xs font-medium transition ${
              filterStatus === st
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {st === 'PENDING' ? 'Pending Approval' : st}
            {st === 'PENDING' && (
              <span className="ml-1.5 text-[10px] font-mono">
                ({requests.filter(r => r.status === 'PENDING').length})
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Requests List */}
      <div className="space-y-3">
        {filteredRequests.length === 0 ? (
          <div className="p-10 text-center bg-white rounded-xl border border-slate-200 text-xs text-slate-400">
            No requests in this queue.
          </div>
        ) : (
          filteredRequests.map(req => {
            const card = cards.find(c => c.id === req.cardId);
            const isSelf = req.requestedByUserId === currentUser.id;

            return (
              <div
                key={req.id}
                className="bg-white rounded-xl p-4 border border-slate-200 space-y-3 text-xs"
              >
                {/* Header */}
                <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-medium text-slate-900">{req.id}</span>
                    <span className="font-medium text-slate-700">• {getRequestTypeLabel(req.type)}</span>
                    <span className={`text-[10px] px-1.5 py-0.2 rounded font-medium ${
                      req.status === 'PENDING' ? 'bg-amber-50 text-amber-700' :
                      req.status === 'APPROVED' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                    }`}>
                      {req.status}
                    </span>
                  </div>

                  <span className="text-slate-400 font-mono text-[11px]">
                    {new Date(req.requestedAt).toLocaleString()}
                  </span>
                </div>

                {/* Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                    <span className="text-slate-400 text-[10px] block">Target Card</span>
                    <p className="font-mono font-medium text-slate-900 mt-0.5">{card?.cardNoMasked || req.cardId}</p>
                    <p className="text-slate-500 text-[11px]">{card?.cardholderName}</p>
                  </div>

                  <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                    <span className="text-slate-400 text-[10px] block">Initiated By (Maker)</span>
                    <p className="font-medium text-slate-900 mt-0.5">{req.requestedByUserName}</p>
                    <p className="text-slate-500 text-[11px]">{req.requestedByUserRole.replace('_', ' ')}</p>
                  </div>

                  <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                    <span className="text-slate-400 text-[10px] block">Requested Modification</span>
                    {req.type === 'LIMIT_CHANGE' && (
                      <p className="font-medium text-emerald-700 mt-0.5">
                        New Limit: BDT {req.details.newLimit?.toLocaleString()}
                      </p>
                    )}
                    {req.type === 'CARD_REPLACEMENT' && (
                      <p className="font-medium text-slate-800 mt-0.5">
                        Issue replacement ({req.details.newProduct || 'Classic'})
                      </p>
                    )}
                    {req.type === 'UNBLOCK_REQUEST' && (
                      <p className="font-medium text-amber-700 mt-0.5">
                        Unblock card to Active
                      </p>
                    )}
                    {req.type === 'PIN_RESET' && (
                      <p className="font-medium text-blue-700 mt-0.5">
                        Dispatch Green PIN
                      </p>
                    )}
                  </div>
                </div>

                {/* Justification note */}
                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100 text-slate-700">
                  <span className="font-medium text-slate-500 block text-[10px] mb-0.5">Maker Case Notes:</span>
                  <p>{req.details.reason}</p>
                </div>

                {/* Resolution note if already decided */}
                {req.approvedByUserName && (
                  <div className="p-2.5 rounded-lg bg-emerald-50/50 border border-emerald-100 text-slate-700">
                    <span className="text-emerald-800 font-medium block text-[10px] mb-0.5">
                      Decision by {req.approvedByUserName} ({req.approvedByUserRole}) at {new Date(req.approvedAt || '').toLocaleString()}:
                    </span>
                    <p>{req.checkerRemarks}</p>
                  </div>
                )}

                {/* Action buttons (Pending only) */}
                {req.status === 'PENDING' && (
                  <div className="flex items-center justify-between pt-1">
                    {currentUser.role === 'OFFICER_MAKER' ? (
                      <span className="text-slate-500 text-xs flex items-center gap-1.5 font-medium">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                        Request sent. Waiting for review by another officer.
                      </span>
                    ) : isSelf ? (
                      <span className="text-amber-700 text-xs flex items-center gap-1 font-medium">
                        <AlertCircle className="w-3.5 h-3.5" />
                        A different officer must review this request.
                      </span>
                    ) : (
                      <span className="text-slate-400 text-xs">
                          Another officer must review this request.
                      </span>
                    )}

                    {(currentUser.role === 'OFFICER_CHECKER' || currentUser.role === 'ADMIN') && (
                      <div className="flex items-center gap-2">
                        <button
                          disabled={isSelf}
                          onClick={() => {
                            setSelectedReqForAction(req);
                            setActionType('REJECT');
                          }}
                          className="px-3 py-1.5 rounded-lg border border-slate-200 text-rose-700 hover:bg-rose-50 disabled:opacity-40 text-xs font-medium transition"
                        >
                          Reject
                        </button>
                        <button
                          disabled={isSelf}
                          onClick={() => {
                            setSelectedReqForAction(req);
                            setActionType('APPROVE');
                          }}
                          className="px-3 py-1.5 rounded-lg bg-[#006747] hover:bg-[#005238] text-white disabled:opacity-40 text-xs font-medium transition"
                        >
                          Approve
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Decision Remarks Modal */}
      {selectedReqForAction && actionType && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-900/40 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-xl max-w-md w-full p-4 sm:p-5 border border-slate-200 shadow-xl space-y-4 max-h-[calc(100dvh-1rem)] overflow-y-auto">
            <h3 className="font-semibold text-sm text-slate-900">
              {actionType === 'APPROVE' ? 'Approve' : 'Reject'} request {selectedReqForAction.id}
            </h3>

            <form onSubmit={handleProcess} className="space-y-3">
              <div>
                <label className="text-xs font-medium text-slate-700 block mb-1">
                  Review notes *
                </label>
                <textarea
                  rows={3}
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="Add a note explaining your decision."
                  className="w-full p-2.5 rounded-lg border border-slate-200 text-xs text-slate-900 outline-none focus:border-slate-400"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedReqForAction(null);
                    setActionType(null);
                  }}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isProcessing}
                  className={`px-4 py-1.5 rounded-lg text-white text-xs font-medium ${
                    actionType === 'APPROVE' ? 'bg-[#006747] hover:bg-[#005238]' : 'bg-rose-600 hover:bg-rose-700'
                  }`}
                >
                  Confirm {actionType}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
