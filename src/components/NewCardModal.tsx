import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { StorageService } from '../services/storageService';
import { Card, CardType, CardProduct, CardCategory } from '../types';
import { X } from 'lucide-react';

interface NewCardModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCardCreated: (newCard: Card) => void;
}

export const NewCardModal: React.FC<NewCardModalProps> = ({ isOpen, onClose, onCardCreated }) => {
  const { customers, accounts, branches, currentUser, t, refreshData, showToast } = useApp();

  const [selectedCustomerId, setSelectedCustomerId] = useState(customers[0]?.id || '');
  const [selectedAccountId, setSelectedAccountId] = useState(accounts[0]?.id || '');
  const [selectedBranchId, setSelectedBranchId] = useState(branches[0]?.id || '');
  const [cardType, setCardType] = useState<CardType>('VISA');
  const [category, setCategory] = useState<CardCategory>('CREDIT');
  const [product, setProduct] = useState<CardProduct>('PLATINUM');
  const [creditLimit, setCreditLimit] = useState<number>(300000);
  const [initialStatus, setInitialStatus] = useState<'PENDING' | 'ACTIVATED'>('PENDING');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const customer = customers.find(c => c.id === selectedCustomerId);
      if (!customer) {
        showToast('error', 'Validation Error', 'Please select a customer.');
        return;
      }

      const randomLast4 = Math.floor(1000 + Math.random() * 9000);
      const prefix = cardType === 'VISA' ? '4532' : cardType === 'MASTERCARD' ? '5421' : '5234';
      const maskedNumber = `${prefix} •••• •••• ${randomLast4}`;

      const today = new Date().toISOString().split('T')[0];
      const expiry = new Date();
      expiry.setFullYear(expiry.getFullYear() + 4);
      const expiryDate = expiry.toISOString().split('T')[0];

      const newCard: Card = {
        id: `CRD-${Date.now().toString().slice(-4)}`,
        cardNoMasked: maskedNumber,
        cardholderName: customer.name.toUpperCase(),
        type: cardType,
        product,
        category,
        status: initialStatus,
        issueDate: today,
        expiryDate,
        accountId: selectedAccountId,
        customerId: customer.id,
        branchId: selectedBranchId,
        creditLimit: category === 'CREDIT' ? creditLimit : undefined,
        availableBalance: category === 'CREDIT' ? creditLimit : (accounts.find(a => a.id === selectedAccountId)?.balance || 50000),
        currency: cardType === 'NEXUS' ? 'BDT' : 'DUAL',
        controls: {
          eCommerceEnabled: true,
          internationalEnabled: cardType !== 'NEXUS',
          contactlessEnabled: true,
          atmDailyLimit: 50000,
          posDailyLimit: 200000,
          ecommerceDailyLimit: 100000,
        },
        notes: `Card issued by ${currentUser.name}`,
      };

      StorageService.createCard(newCard, currentUser, `New ${cardType} ${product} issuance`);
      refreshData();
      showToast('success', 'Card Issued', `Card ${maskedNumber} issued for ${customer.name}.`);
      onCardCreated(newCard);
      onClose();
    } catch (err: any) {
      showToast('error', 'Failed', err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-900/40 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-xl max-w-lg w-full p-4 sm:p-5 border border-slate-200 shadow-xl my-2 sm:my-8 space-y-4 max-h-[calc(100dvh-1rem)] overflow-y-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 className="font-semibold text-sm text-slate-900">
              {t.issueNewCard}
            </h3>
            <p className="text-xs text-slate-400">
              Create a new debit, credit, or prepaid card in CBS.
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
          
          {/* Cardholder */}
          <div className="space-y-1">
            <label className="text-slate-700 font-medium block">
              Customer / Cardholder *
            </label>
            <select
              value={selectedCustomerId}
              onChange={(e) => setSelectedCustomerId(e.target.value)}
              className="w-full p-2 rounded-lg border border-slate-200 bg-white text-slate-900 outline-none"
              required
            >
              {customers.map(c => (
                <option key={c.id} value={c.id}>
                  {c.name} — NID: {c.nid}
                </option>
              ))}
            </select>
          </div>

          {/* Account & Branch */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-slate-700 font-medium block">
                Settlement Account *
              </label>
              <select
                value={selectedAccountId}
                onChange={(e) => setSelectedAccountId(e.target.value)}
                className="w-full p-2 rounded-lg border border-slate-200 bg-white text-slate-900 outline-none"
                required
              >
                {accounts.map(a => (
                  <option key={a.id} value={a.id}>
                    {a.accountNo} ({a.accountType})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-slate-700 font-medium block">
                Branch *
              </label>
              <select
                value={selectedBranchId}
                onChange={(e) => setSelectedBranchId(e.target.value)}
                className="w-full p-2 rounded-lg border border-slate-200 bg-white text-slate-900 outline-none"
                required
              >
                {branches.map(b => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Type, Category & Product */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div className="space-y-1">
              <label className="text-slate-700 font-medium block">Network</label>
              <select
                value={cardType}
                onChange={(e) => setCardType(e.target.value as CardType)}
                className="w-full p-2 rounded-lg border border-slate-200 bg-white text-slate-900 outline-none"
              >
                <option value="VISA">Visa</option>
                <option value="MASTERCARD">Mastercard</option>
                <option value="NEXUS">Nexus</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-slate-700 font-medium block">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as CardCategory)}
                className="w-full p-2 rounded-lg border border-slate-200 bg-white text-slate-900 outline-none"
              >
                <option value="DEBIT">Debit</option>
                <option value="CREDIT">Credit</option>
                <option value="PREPAID">Prepaid</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-slate-700 font-medium block">Tier</label>
              <select
                value={product}
                onChange={(e) => setProduct(e.target.value as CardProduct)}
                className="w-full p-2 rounded-lg border border-slate-200 bg-white text-slate-900 outline-none"
              >
                <option value="CLASSIC">Classic</option>
                <option value="GOLD">Gold</option>
                <option value="PLATINUM">Platinum</option>
                <option value="TITANIUM">Titanium</option>
                <option value="WORLD">World</option>
              </select>
            </div>
          </div>

          {/* Credit Limit */}
          {category === 'CREDIT' && (
            <div className="space-y-1">
              <div className="flex justify-between">
                <label className="text-slate-700 font-medium">Sanctioned Limit (BDT)</label>
                <span className="font-mono font-medium text-slate-900">BDT {creditLimit.toLocaleString()}</span>
              </div>
              <input
                type="number"
                min={50000}
                max={2000000}
                step={25000}
                value={creditLimit}
                onChange={(e) => setCreditLimit(Number(e.target.value))}
                className="w-full p-2 rounded-lg border border-slate-200 font-mono text-slate-900 outline-none"
                required
              />
            </div>
          )}

          {/* Initial Status */}
          <div className="space-y-1 pt-1">
            <label className="text-slate-700 font-medium block">Initial State</label>
            <div className="flex items-center gap-4 text-xs">
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  name="initialStatus"
                  value="PENDING"
                  checked={initialStatus === 'PENDING'}
                  onChange={() => setInitialStatus('PENDING')}
                  className="accent-[#006747]"
                />
                <span>Pending Activation</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  name="initialStatus"
                  value="ACTIVATED"
                  checked={initialStatus === 'ACTIVATED'}
                  onChange={() => setInitialStatus('ACTIVATED')}
                  className="accent-[#006747]"
                />
                <span>Immediate Activation</span>
              </label>
            </div>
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
              Issue Card
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
