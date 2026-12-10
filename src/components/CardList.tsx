import React, { useState, useMemo } from 'react';
import { Card, CardStatus } from '../types';
import { useApp } from '../context/AppContext';
import { StorageService } from '../services/storageService';
import { 
  Search, 
  ArrowUpDown, 
  Download, 
  Printer, 
  Eye, 
  ArrowRightLeft, 
  LayoutGrid, 
  Table as TableIcon,
  X,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { VisualCard } from './VisualCard';

interface CardListProps {
  onSelectCard: (card: Card) => void;
  onChangeStatus: (card: Card) => void;
  onPrintReport: () => void;
}

export const CardList: React.FC<CardListProps> = ({
  onSelectCard,
  onChangeStatus,
  onPrintReport,
}) => {
  const { cards, customers, accounts, branches, t, currentUser } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [selectedType, setSelectedType] = useState<string>('ALL');
  const [selectedBranch, setSelectedBranch] = useState<string>('ALL');
  const [onlyExpiringSoon, setOnlyExpiringSoon] = useState(false);

  const [sortBy, setSortBy] = useState<'expiry' | 'issue' | 'name' | 'balance'>('expiry');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');

  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;

  // Filter & Search Logic
  const filteredCards = useMemo(() => {
    return cards.filter(card => {
      const customer = customers.find(c => c.id === card.customerId);
      const account = accounts.find(a => a.id === card.accountId);

      if (searchTerm.trim()) {
        const query = searchTerm.toLowerCase();
        const last4 = card.cardNoMasked.slice(-4);
        const nameMatch = card.cardholderName.toLowerCase().includes(query);
        const cardNoMatch = card.cardNoMasked.toLowerCase().includes(query) || last4.includes(query);
        const accMatch = account?.accountNo.includes(query) || false;
        const phoneMatch = customer?.phone.includes(query) || false;
        const nidMatch = customer?.nid.includes(query) || false;

        if (!nameMatch && !cardNoMatch && !accMatch && !phoneMatch && !nidMatch) {
          return false;
        }
      }

      if (selectedStatus !== 'ALL' && card.status !== selectedStatus) {
        return false;
      }

      if (selectedType !== 'ALL' && card.type !== selectedType) {
        return false;
      }

      if (selectedBranch !== 'ALL' && card.branchId !== selectedBranch) {
        return false;
      }

      if (onlyExpiringSoon && !StorageService.isExpiringIn30Days(card.expiryDate)) {
        return false;
      }

      return true;
    }).sort((a, b) => {
      let comparison = 0;
      if (sortBy === 'expiry') {
        comparison = new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime();
      } else if (sortBy === 'issue') {
        comparison = new Date(a.issueDate).getTime() - new Date(b.issueDate).getTime();
      } else if (sortBy === 'name') {
        comparison = a.cardholderName.localeCompare(b.cardholderName);
      } else if (sortBy === 'balance') {
        comparison = (a.availableBalance || 0) - (b.availableBalance || 0);
      }
      return sortOrder === 'asc' ? comparison : -comparison;
    });
  }, [
    cards, 
    customers, 
    accounts, 
    searchTerm, 
    selectedStatus, 
    selectedType, 
    selectedBranch, 
    onlyExpiringSoon, 
    sortBy, 
    sortOrder
  ]);

  const totalPages = Math.ceil(filteredCards.length / pageSize) || 1;
  const paginatedCards = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredCards.slice(start, start + pageSize);
  }, [filteredCards, currentPage, pageSize]);

  // Export to CSV
  const handleExportCSV = () => {
    const headers = [
      'Card ID',
      'Masked Number',
      'Cardholder Name',
      'Network',
      'Category',
      'Tier',
      'Status',
      'Issue Date',
      'Expiry Date',
      'Account No',
      'Available Balance',
      'Branch',
    ];

    const rows = filteredCards.map(c => {
      const acc = accounts.find(a => a.id === c.accountId);
      const br = branches.find(b => b.id === c.branchId);
      return [
        c.id,
        `"${c.cardNoMasked}"`,
        `"${c.cardholderName}"`,
        c.type,
        c.category,
        c.product,
        c.status,
        c.issueDate,
        c.expiryDate,
        acc ? acc.accountNo : '',
        c.availableBalance || c.creditLimit || 0,
        br ? `"${br.name}"` : '',
      ].join(',');
    });

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `southeast_bank_cards_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getStatusIndicator = (st: CardStatus) => {
    switch (st) {
      case 'ACTIVATED':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs text-emerald-700 font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            Active
          </span>
        );
      case 'BLOCKED':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs text-rose-700 font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
            Blocked
          </span>
        );
      case 'PENDING':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs text-amber-700 font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
            Pending
          </span>
        );
      case 'EXPIRED':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
            Expired
          </span>
        );
      case 'CANCELLED':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs text-slate-400 font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-300" />
            Cancelled
          </span>
        );
      case 'REPLACED':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs text-purple-700 font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-purple-500" />
            Replaced
          </span>
        );
    }
  };

  return (
    <div className="space-y-4">
      
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold text-slate-900 tracking-tight">
            {t.cardManagement}
          </h1>
          <p className="text-sm text-slate-600">
            Find cards, check their details, and update their status.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50 transition"
            title="Download CSV report"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>Export</span>
          </button>

          <button
            onClick={onPrintReport}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50 transition"
            title="Print report"
          >
            <Printer className="w-3.5 h-3.5 text-slate-500" />
            <span>Print</span>
          </button>

          <div className="flex items-center border border-slate-200 rounded-lg p-0.5 bg-slate-50">
            <button
              onClick={() => setViewMode('table')}
              aria-label="Show cards in a table"
              aria-pressed={viewMode === 'table'}
              className={`p-1 rounded ${viewMode === 'table' ? 'bg-white shadow-2xs text-slate-900' : 'text-slate-400'}`}
              title="Table view"
            >
              <TableIcon className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setViewMode('grid')}
              aria-label="Show cards as tiles"
              aria-pressed={viewMode === 'grid'}
              className={`p-1 rounded ${viewMode === 'grid' ? 'bg-white shadow-2xs text-slate-900' : 'text-slate-400'}`}
              title="Grid view"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Segmented Status Tabs & Search Toolbar */}
      <div className="p-3 rounded-xl bg-white border border-slate-200 space-y-3">
        
        {/* Status Filter Tabs */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 overflow-x-auto gap-2">
          <div className="flex items-center gap-1">
            {[
              { id: 'ALL', label: 'All' },
              { id: 'ACTIVATED', label: 'Active' },
              { id: 'BLOCKED', label: 'Blocked' },
              { id: 'PENDING', label: 'Pending' },
              { id: 'EXPIRED', label: 'Expired' },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => {
                  setSelectedStatus(tab.id);
                  setCurrentPage(1);
                }}
                className={`px-3 py-1 text-xs font-medium rounded-md transition whitespace-nowrap ${
                  selectedStatus === tab.id
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Quick Filter: Expiring in 30 Days */}
          <button
            onClick={() => {
              setOnlyExpiringSoon(!onlyExpiringSoon);
              setCurrentPage(1);
            }}
            className={`text-xs px-2.5 py-1 rounded-md font-medium border transition flex items-center gap-1.5 whitespace-nowrap ${
              onlyExpiringSoon
                ? 'bg-amber-50 border-amber-300 text-amber-800'
                : 'border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${onlyExpiringSoon ? 'bg-amber-500' : 'bg-slate-300'}`} />
            <span>Expiring (30 Days)</span>
          </button>
        </div>

        {/* Search & Filter Dropdowns */}
        <div className="flex flex-col sm:flex-row items-center gap-2">
          <div className="relative flex-1 w-full">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search by name, last 4 digits, account no, phone, or NID..."
              className="w-full pl-9 pr-8 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-400"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            {/* Network Dropdown */}
            <select
              value={selectedType}
              onChange={(e) => {
                setSelectedType(e.target.value);
                setCurrentPage(1);
              }}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-700 bg-white outline-none flex-1 sm:flex-none"
            >
              <option value="ALL">All Networks</option>
              <option value="VISA">Visa</option>
              <option value="MASTERCARD">Mastercard</option>
              <option value="NEXUS">Nexus</option>
            </select>

            {/* Branch Dropdown */}
            <select
              value={selectedBranch}
              onChange={(e) => {
                setSelectedBranch(e.target.value);
                setCurrentPage(1);
              }}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-700 bg-white outline-none flex-1 sm:flex-none"
            >
              <option value="ALL">All Branches</option>
              {branches.map(b => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>
        </div>

      </div>

      {/* TABLE VIEW */}
      {viewMode === 'table' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="responsive-table w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-4 font-medium">Card Number</th>
                  <th className="py-2.5 px-4 font-medium">Cardholder</th>
                  <th className="py-2.5 px-4 font-medium">Product</th>
                  <th className="py-2.5 px-4 font-medium">Status</th>
                  <th className="py-2.5 px-4 font-medium">Expiry</th>
                  <th className="py-2.5 px-4 font-medium text-right">Available Limit</th>
                  <th className="py-2.5 px-4 font-medium text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginatedCards.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-400">
                      No cards found matching your search criteria.
                    </td>
                  </tr>
                ) : (
                  paginatedCards.map(card => {
                    const isExpiring = StorageService.isExpiringIn30Days(card.expiryDate);
                    return (
                      <tr 
                        key={card.id} 
                        className="hover:bg-slate-50 transition cursor-pointer"
                        onClick={() => onSelectCard(card)}
                      >
                        {/* Masked Card Number */}
                        <td className="py-3 px-4 font-mono font-medium text-slate-900 whitespace-nowrap">
                          {card.cardNoMasked}
                        </td>

                        {/* Cardholder */}
                        <td className="py-3 px-4 font-medium text-slate-800">
                          {card.cardholderName}
                        </td>

                        {/* Network & Product */}
                        <td className="py-3 px-4 text-slate-600">
                          <span className="font-medium text-slate-800">{card.type}</span>
                          <span className="text-slate-400 ml-1.5">• {card.product}</span>
                        </td>

                        {/* Status Indicator */}
                        <td className="py-3 px-4">
                          {getStatusIndicator(card.status)}
                        </td>

                        {/* Expiry Date */}
                        <td className="py-3 px-4 font-mono whitespace-nowrap">
                          <span className={isExpiring ? 'text-amber-700 font-semibold' : 'text-slate-600'}>
                            {card.expiryDate}
                          </span>
                          {isExpiring && (
                            <span className="ml-1.5 text-[10px] text-amber-700 font-sans font-medium">
                              (≤30d)
                            </span>
                          )}
                        </td>

                        {/* Available Balance / Limit */}
                        <td className="py-3 px-4 text-right font-mono font-medium text-slate-900 whitespace-nowrap">
                          {card.currency === 'USD' ? '$' : 'BDT '}
                          {(card.availableBalance ?? card.creditLimit ?? 0).toLocaleString()}
                        </td>

                        {/* Actions */}
                        <td className="py-3 px-4 text-center whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                          <div className="flex items-center justify-center gap-1">
                            <button
                              onClick={() => onSelectCard(card)}
                              className="px-2 py-1 rounded text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition text-xs font-medium"
                            >
                              View
                            </button>
                            {currentUser.role !== 'CUSTOMER' && (
                              <button
                                onClick={() => onChangeStatus(card)}
                                className="px-2 py-1 rounded text-[#006747] hover:bg-emerald-50 transition text-xs font-medium"
                              >
                                Status
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="px-4 py-2.5 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
            <span>
              Showing {filteredCards.length === 0 ? 0 : (currentPage - 1) * pageSize + 1} to {Math.min(currentPage * pageSize, filteredCards.length)} of {filteredCards.length} cards
            </span>
            {totalPages > 1 && (
              <div className="flex items-center gap-1">
                <button
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  className="p-1 rounded border border-slate-200 disabled:opacity-40 hover:bg-slate-50"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <span className="px-2 font-mono">{currentPage} / {totalPages}</span>
                <button
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  className="p-1 rounded border border-slate-200 disabled:opacity-40 hover:bg-slate-50"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* GRID VIEW */}
      {viewMode === 'grid' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {paginatedCards.length === 0 ? (
            <div className="col-span-full py-12 text-center text-slate-400 bg-white rounded-xl border border-slate-200">
              No cards match the specified filters.
            </div>
          ) : (
            paginatedCards.map(card => (
              <div
                key={card.id}
                onClick={() => onSelectCard(card)}
                className="bg-white rounded-xl p-4 border border-slate-200 hover:border-slate-300 transition cursor-pointer flex flex-col justify-between space-y-3"
              >
                <VisualCard card={card} />
                
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                  <div>
                    <span className="text-[10px] text-slate-400 block">Home Branch</span>
                    <span className="font-medium text-slate-700">
                      {branches.find(b => b.id === card.branchId)?.name.split(' ')[0] || 'Principal'}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectCard(card);
                      }}
                      className="px-2.5 py-1 rounded border border-slate-200 text-slate-700 font-medium hover:bg-slate-50"
                    >
                      Details
                    </button>
                    {currentUser.role !== 'CUSTOMER' && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onChangeStatus(card);
                        }}
                        className="px-2.5 py-1 rounded bg-[#006747] text-white font-medium hover:bg-[#005238]"
                      >
                        Status
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

    </div>
  );
};
