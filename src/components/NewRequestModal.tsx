import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { StorageService } from '../services/storageService';
import { Card, RequestType, CardProduct } from '../types';
import { X } from 'lucide-react';

interface NewRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  preSelectedCard?: Card | null;
}

export const NewRequestModal: React.FC<NewRequestModalProps> = ({
  isOpen,
  onClose,
  preSelectedCard,
}) => {
  const { cards, branches, currentUser, refreshData, showToast, setActiveTab } = useApp();

  const isCustomer = currentUser.role === 'CUSTOMER';
  const availableCards = isCustomer
    ? cards.filter(c => c.customerId === (currentUser.customerId || 'CUST-001'))
    : cards;

  const [selectedCardId, setSelectedCardId] = useState(preSelectedCard?.id || availableCards[0]?.id || '');
  const [requestType, setRequestType] = useState<RequestType>('LIMIT_CHANGE');
  const [reason, setReason] = useState('');
  const [newLimit, setNewLimit] = useState<number>(450000);
  const [newProduct, setNewProduct] = useState<CardProduct>('PLATINUM');
  const [deliveryBranchId, setDeliveryBranchId] = useState(branches[0]?.id || '');
  const [isSubmitting, setIsSubmitting] = useState(false);

  React.useEffect(() => {
    if (preSelectedCard) {
      setSelectedCardId(preSelectedCard.id);
    } else if (availableCards[0] && !selectedCardId) {
      setSelectedCardId(availableCards[0].id);
    }
  }, [preSelectedCard, availableCards]);

  if (!isOpen) return null;

  const selectedCard = availableCards.find(c => c.id === selectedCardId) || availableCards[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCard) {
      showToast('error', 'Select Card', 'Please select a card.');
      return;
    }

    if (!reason.trim()) {
      showToast('error', 'Reason Required', 'Please explain the request rationale.');
      return;
    }

    setIsSubmitting(true);

    try {
      StorageService.createRequest(
        selectedCard.id,
        selectedCard.customerId,
        requestType,
        {
          reason,
          newLimit: requestType === 'LIMIT_CHANGE' ? newLimit : undefined,
          newProduct: requestType === 'CARD_REPLACEMENT' ? newProduct : undefined,
          deliveryBranchId: requestType === 'CARD_REPLACEMENT' ? deliveryBranchId : undefined,
        },
        currentUser
      );

      refreshData();
      showToast(
        'success',
        'Request Submitted',
        `Your request was sent to the bank for review. Card: ${selectedCard.cardNoMasked}`
      );
      if (isCustomer) {
        setActiveTab('customer-requests');
      } else {
        setActiveTab('maker-checker');
      }
      onClose();
    } catch (err: any) {
      showToast('error', 'Failed', err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-900/40 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-xl max-w-md w-full p-4 sm:p-5 border border-slate-200 shadow-xl my-2 sm:my-8 space-y-4 max-h-[calc(100dvh-1rem)] overflow-y-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 className="font-semibold text-sm text-slate-900">
              Make a request
            </h3>
            <p className="text-xs text-slate-400">
              The bank will review your request before it takes effect.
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
        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
          
          {/* Card Selection */}
          <div className="space-y-1">
            <label className="text-slate-700 font-medium block">
              Which card is this about? *
            </label>
            <select
              value={selectedCardId}
              onChange={(e) => setSelectedCardId(e.target.value)}
              className="w-full p-2 rounded-lg border border-slate-200 bg-white font-mono text-slate-900 outline-none"
              required
            >
              {availableCards.map(c => (
                <option key={c.id} value={c.id}>
                  {c.cardNoMasked} — {c.cardholderName} ({c.type} {c.status})
                </option>
              ))}
            </select>
          </div>

          {/* Request Type */}
          <div className="space-y-1">
            <label className="text-slate-700 font-medium block">
              What do you need? *
            </label>
            <select
              value={requestType}
              onChange={(e) => setRequestType(e.target.value as RequestType)}
              className="w-full p-2 rounded-lg border border-slate-200 bg-white text-slate-900 outline-none"
            >
              <option value="LIMIT_CHANGE">Change spending limit</option>
              <option value="CARD_REPLACEMENT">Replace a lost, damaged, or expired card</option>
              <option value="UNBLOCK_REQUEST">Unfreeze a card</option>
              <option value="PIN_RESET">Reset card PIN</option>
            </select>
          </div>

          {/* Conditional limit */}
          {requestType === 'LIMIT_CHANGE' && (
            <div className="space-y-1">
              <div className="flex justify-between">
                <label className="text-slate-700 font-medium">New card limit (BDT) *</label>
                <span className="font-mono font-medium text-slate-900">BDT {newLimit.toLocaleString()}</span>
              </div>
              <input
                type="number"
                min={50000}
                max={2000000}
                step={25000}
                value={newLimit}
                onChange={(e) => setNewLimit(Number(e.target.value))}
                className="w-full p-2 rounded-lg border border-slate-200 font-mono text-slate-900 outline-none"
                required
              />
            </div>
          )}

          {/* Conditional replacement */}
          {requestType === 'CARD_REPLACEMENT' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <label className="text-slate-700 font-medium block">Replacement Tier</label>
                <select
                  value={newProduct}
                  onChange={(e) => setNewProduct(e.target.value as CardProduct)}
                  className="w-full p-2 rounded-lg border border-slate-200 bg-white text-slate-900 outline-none"
                >
                  <option value="CLASSIC">Classic</option>
                  <option value="GOLD">Gold</option>
                  <option value="PLATINUM">Platinum</option>
                  <option value="TITANIUM">Titanium</option>
                  <option value="WORLD">World</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-slate-700 font-medium block">Delivery Branch</label>
                <select
                  value={deliveryBranchId}
                  onChange={(e) => setDeliveryBranchId(e.target.value)}
                  className="w-full p-2 rounded-lg border border-slate-200 bg-white text-slate-900 outline-none"
                >
                  {branches.map(b => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* Reason */}
          <div className="space-y-1">
            <label className="text-slate-700 font-medium block">
              Tell us why you need this *
            </label>
            <textarea
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Add a short explanation to help us review your request."
              className="w-full p-2 rounded-lg border border-slate-200 text-slate-900 outline-none focus:border-slate-400"
              required
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-1.5 rounded-lg bg-[#006747] hover:bg-[#005238] text-white font-medium disabled:opacity-40 transition"
            >
              Send request
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
