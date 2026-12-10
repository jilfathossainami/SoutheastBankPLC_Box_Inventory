import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { StorageService } from '../services/storageService';
import { 
  Receipt, 
  Search, 
  Filter, 
  Download, 
  CreditCard,
  Calendar,
  ArrowDownLeft,
  ArrowUpRight
} from 'lucide-react';

export const CustomerTransactionsView: React.FC = () => {
  const { cards, currentUser } = useApp();

  const customerId = currentUser.customerId || 'CUST-001';
  const myCards = cards.filter(c => c.customerId === customerId);

  const [selectedCardId, setSelectedCardId] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  // Load all transactions for customer's cards
  const allTransactions = useMemo(() => {
    const cardIds = myCards.map(c => c.id);
    return StorageService.getTransactions().filter(t => cardIds.includes(t.cardId));
  }, [myCards]);

  const filteredTransactions = useMemo(() => {
    return allTransactions.filter(t => {
      if (selectedCardId !== 'ALL' && t.cardId !== selectedCardId) {
        return false;
      }
      if (selectedCategory !== 'ALL' && t.category !== selectedCategory) {
        return false;
      }
      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase();
        const matchMerchant = t.merchantName.toLowerCase().includes(q);
        const matchCategory = t.category.toLowerCase().includes(q);
        const matchLocation = t.location.toLowerCase().includes(q);
        if (!matchMerchant && !matchCategory && !matchLocation) return false;
      }
      return true;
    });
  }, [allTransactions, selectedCardId, selectedCategory, searchTerm]);

  // Spending Stats
  const totalSpentBdt = useMemo(() => {
    return filteredTransactions
      .filter(t => t.currency === 'BDT' && t.status === 'SETTLED')
      .reduce((sum, t) => sum + t.amount, 0);
  }, [filteredTransactions]);

  const totalSpentUsd = useMemo(() => {
    return filteredTransactions
      .filter(t => t.currency === 'USD' && t.status === 'SETTLED')
      .reduce((sum, t) => sum + t.amount, 0);
  }, [filteredTransactions]);

  const handleDownloadStatement = () => {
    const headers = ['Date', 'Card Reference', 'Merchant', 'Terminal', 'Category', 'Currency', 'Amount', 'Status'];
    const rows = filteredTransactions.map(t => [
      new Date(t.timestamp).toLocaleDateString(),
      t.cardId,
      `"${t.merchantName}"`,
      t.terminalType,
      `"${t.category}"`,
      t.currency,
      t.amount,
      t.status
    ].join(','));

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows].join('\n');
    const encoded = encodeURI(csvContent);
    const link = document.createElement('a');
    link.href = encoded;
    link.download = `southeast_bank_statement_${currentUser.name.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-4">
      
      {/* Title & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold text-slate-900 tracking-tight">
            Transactions & statements
          </h1>
          <p className="text-sm text-slate-600">
            Review your card purchases and cash withdrawals, or download the transactions shown below.
          </p>
        </div>

        <button
          onClick={handleDownloadStatement}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-medium transition self-start sm:self-auto"
        >
          <Download className="w-3.5 h-3.5 text-slate-500" />
          <span>Download e-Statement</span>
        </button>
      </div>

      {/* Spending Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-3.5 rounded-xl bg-white border border-slate-200">
          <span className="text-[11px] text-slate-500 font-medium block">Total spending in BDT</span>
          <span className="text-xl font-bold font-mono text-slate-900 mt-0.5 block">
            BDT {totalSpentBdt.toLocaleString()}
          </span>
          <span className="text-[10px] text-slate-400">Settled transactions in Bangladesh</span>
        </div>

        <div className="p-3.5 rounded-xl bg-white border border-slate-200">
          <span className="text-[11px] text-slate-500 font-medium block">Total spending in USD</span>
          <span className="text-xl font-bold font-mono text-emerald-700 mt-0.5 block">
            $ {totalSpentUsd.toLocaleString()}
          </span>
          <span className="text-[10px] text-slate-400">Settled international transactions</span>
        </div>

        <div className="p-3.5 rounded-xl bg-white border border-slate-200">
          <span className="text-[11px] text-slate-500 font-medium block">Transactions shown</span>
          <span className="text-xl font-bold font-mono text-slate-900 mt-0.5 block">
            {filteredTransactions.length}
          </span>
          <span className="text-[10px] text-slate-400">In-store, ATM and online</span>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="p-3 rounded-xl bg-white border border-slate-200 flex flex-col sm:flex-row items-center gap-2 text-xs">
        {/* Search */}
        <div className="relative flex-1 w-full">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by merchant name, category, or location..."
            className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-900 outline-none focus:border-slate-400"
          />
        </div>

        {/* Card Selector */}
        <select
          value={selectedCardId}
          onChange={(e) => setSelectedCardId(e.target.value)}
          className="w-full sm:w-auto px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-700 bg-white outline-none"
        >
          <option value="ALL">All My Cards</option>
          {myCards.map(c => (
            <option key={c.id} value={c.id}>
              {c.type} {c.product} ({c.cardNoMasked.slice(-4)})
            </option>
          ))}
        </select>

        {/* Category Selector */}
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="w-full sm:w-auto px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-700 bg-white outline-none"
        >
          <option value="ALL">All Categories</option>
          <option value="Groceries & Household">Groceries</option>
          <option value="Electronics & Retail">Electronics & Retail</option>
          <option value="Cash Withdrawal">Cash Withdrawal</option>
          <option value="Travel & Hotels">Travel & Hotels</option>
          <option value="Superstore">Superstore</option>
        </select>
      </div>

      {/* Transactions Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="responsive-table w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-4">Date</th>
                <th className="py-2.5 px-4">Merchant / ATM</th>
                <th className="py-2.5 px-4">Card Used</th>
                <th className="py-2.5 px-4">Channel</th>
                <th className="py-2.5 px-4">Category</th>
                <th className="py-2.5 px-4 text-right">Amount</th>
                <th className="py-2.5 px-4 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredTransactions.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-400">
                    No transactions match the selected filters.
                  </td>
                </tr>
              ) : (
                filteredTransactions.map(t => {
                  const card = myCards.find(c => c.id === t.cardId);
                  return (
                    <tr key={t.id} className="hover:bg-slate-50">
                      <td className="py-3 px-4 font-mono text-slate-500 whitespace-nowrap">
                        {new Date(t.timestamp).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-medium text-slate-900 block">{t.merchantName}</span>
                        <span className="text-[10px] text-slate-400">{t.location}</span>
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-600 whitespace-nowrap">
                        {card?.cardNoMasked || t.cardId}
                      </td>
                      <td className="py-3 px-4 text-slate-500 whitespace-nowrap">
                        {t.terminalType}
                      </td>
                      <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                        {t.category}
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-medium text-slate-900 whitespace-nowrap">
                        {t.currency} {t.amount.toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-center whitespace-nowrap">
                        <span className={`text-[10px] px-2 py-0.5 rounded font-medium ${
                          t.status === 'SETTLED' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                        }`}>
                          {t.status}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
