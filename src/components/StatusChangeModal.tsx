import React, { useState } from 'react';
import { Card, CardStatus, StatusChangeReasonCode, STATE_TRANSITIONS } from '../types';
import { useApp } from '../context/AppContext';
import { StorageService } from '../services/storageService';
import { X, ArrowRight } from 'lucide-react';

interface StatusChangeModalProps {
  card: Card;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (updatedCard: Card) => void;
}

export const StatusChangeModal: React.FC<StatusChangeModalProps> = ({
  card,
  isOpen,
  onClose,
  onSuccess,
}) => {
  const { currentUser, t, refreshData, showToast } = useApp();
  const allowedNextStatuses = STATE_TRANSITIONS[card.status] || [];

  const [targetStatus, setTargetStatus] = useState<CardStatus>(
    allowedNextStatuses.length > 0 ? allowedNextStatuses[0] : card.status
  );
  const [reasonCode, setReasonCode] = useState<StatusChangeReasonCode>('CUSTOMER_REQUEST');
  const [remarks, setRemarks] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetStatus || targetStatus === card.status) {
      showToast('error', 'Invalid Transition', 'Please select a target status.');
      return;
    }

    if (!remarks.trim()) {
      showToast('error', 'Remarks Required', 'Please provide justification notes.');
      return;
    }

    setIsSubmitting(true);

    try {
      const result = StorageService.changeCardStatus(
        card.id,
        targetStatus,
        reasonCode,
        remarks,
        currentUser
      );

      if (result.success && result.card) {
        showToast('success', 'Lifecycle Updated', result.message);
        refreshData();
        onSuccess(result.card);
        onClose();
      } else {
        showToast('error', 'Transition Rejected', result.message);
      }
    } catch (err: any) {
      showToast('error', 'Error', err.message || 'Failed to update status');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-900/40 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-xl max-w-md w-full p-4 sm:p-5 border border-slate-200 shadow-xl space-y-4 max-h-[calc(100dvh-1rem)] overflow-y-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 className="font-semibold text-sm text-slate-900">
              Update Card Status
            </h3>
            <p className="text-xs text-slate-400 font-mono mt-0.5">
              {card.cardNoMasked} • {card.cardholderName}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          
          {/* Target Status Selection */}
          <div className="space-y-1.5">
            <label className="text-slate-700 font-medium block">
              Transition Path
            </label>
            <div className="flex items-center gap-2 p-2.5 rounded-lg bg-slate-50 border border-slate-200">
              <span className="font-semibold text-slate-700 px-2 py-0.5 rounded bg-white border border-slate-200">
                {card.status}
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
              {allowedNextStatuses.length > 0 ? (
                <div className="flex items-center gap-1.5 flex-wrap">
                  {allowedNextStatuses.map(st => (
                    <button
                      type="button"
                      key={st}
                      onClick={() => setTargetStatus(st)}
                      className={`px-2.5 py-0.5 rounded font-medium border transition ${
                        targetStatus === st
                          ? 'bg-[#006747] text-white border-[#006747]'
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              ) : (
                <span className="text-slate-400">Terminal state; no transitions allowed.</span>
              )}
            </div>
          </div>

          {/* Replacement notice */}
          {card.status === 'EXPIRED' && targetStatus === 'REPLACED' && (
            <div className="p-2.5 rounded-lg bg-blue-50 text-blue-800 border border-blue-100 text-[11px]">
              <strong>Note:</strong> Selecting <em>Replaced</em> will automatically generate a new card in <em>PENDING</em> status linked to this account.
            </div>
          )}

          {/* Reason Code */}
          <div className="space-y-1">
            <label className="text-slate-700 font-medium block">
              Reason Code *
            </label>
            <select
              value={reasonCode}
              onChange={(e) => setReasonCode(e.target.value as StatusChangeReasonCode)}
              className="w-full p-2 rounded-lg border border-slate-200 bg-white text-slate-900 outline-none"
              required
            >
              <option value="LOST">Card Lost by Customer</option>
              <option value="STOLEN">Card Stolen</option>
              <option value="SUSPECTED_FRAUD">Suspected Fraud</option>
              <option value="CUSTOMER_REQUEST">Customer Request</option>
              <option value="ROUTINE_ACTIVATION">Routine Activation</option>
              <option value="EXPIRED_REPLACEMENT">Expired Replacement</option>
              <option value="PIN_EXHAUSTED">PIN Retries Exhausted</option>
              <option value="ADMINISTRATIVE_BLOCK">Administrative Compliance Hold</option>
              <option value="CUSTOMER_RELINQUISHED">Customer Relinquished / Closed</option>
            </select>
          </div>

          {/* Remarks */}
          <div className="space-y-1">
            <label className="text-slate-700 font-medium block">
              Officer Case Notes *
            </label>
            <textarea
              rows={2}
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="e.g. Cardholder signed requisition at Principal Branch..."
              className="w-full p-2 rounded-lg border border-slate-200 text-slate-900 outline-none focus:border-slate-400"
              required
            />
          </div>

          {/* Submit */}
          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || allowedNextStatuses.length === 0}
              className="px-4 py-1.5 rounded-lg bg-[#006747] hover:bg-[#005238] text-white font-medium disabled:opacity-40 transition"
            >
              Apply Change
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
