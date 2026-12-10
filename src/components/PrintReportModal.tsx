import React from 'react';
import { useApp } from '../context/AppContext';
import { StorageService } from '../services/storageService';
import { X, Printer, Building2 } from 'lucide-react';
import logoImg from '../assets/southeast-bank-logo.png';

interface PrintReportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PrintReportModal: React.FC<PrintReportModalProps> = ({ isOpen, onClose }) => {
  const { cards, currentUser } = useApp();

  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  const activeCount = cards.filter(c => c.status === 'ACTIVATED').length;
  const blockedCount = cards.filter(c => c.status === 'BLOCKED').length;
  const expiringCount = cards.filter(c => StorageService.isExpiringIn30Days(c.expiryDate)).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-900/40 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-xl max-w-4xl w-full border border-slate-200 shadow-xl my-2 sm:my-8 overflow-hidden flex flex-col max-h-[calc(100dvh-1rem)] sm:max-h-[90vh]">
        
        {/* Top Controls (Hidden on print) */}
        <div className="no-print flex items-center justify-between px-5 py-3 border-b border-slate-200 bg-white">
          <span className="font-semibold text-xs text-slate-800">
            Card Portfolio Audit Report Preview
          </span>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#006747] hover:bg-[#005238] text-white text-xs font-medium transition"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Save PDF</span>
            </button>
            <button
              onClick={onClose}
              className="p-1 rounded text-slate-400 hover:text-slate-600 hover:bg-slate-100"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable Canvas */}
        <div className="p-4 sm:p-8 overflow-y-auto bg-white text-slate-900 font-sans space-y-6">
          
          {/* Bank Letterhead */}
          <div className="flex items-start justify-between border-b-2 border-slate-800 pb-4">
            <div className="flex items-center gap-3">
              <img 
                src={logoImg} 
                alt="Southeast Bank PLC" 
                className="w-12 h-12 object-contain rounded-lg"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = '/southeast-bank-logo.png';
                }}
              />
              <div>
                <h1 className="text-xl font-bold tracking-tight text-slate-900 uppercase">
                  Southeast Bank PLC
                </h1>
                <p className="text-xs text-slate-500 font-medium">
                  Card Division • Principal Branch, Dilkusha C/A, Dhaka
                </p>
              </div>
            </div>

            <div className="text-right text-xs text-slate-500 space-y-0.5">
              <p>Reference: SEB-CRD-{Date.now().toString().slice(-6)}</p>
              <p>Date: {new Date().toLocaleDateString()}</p>
              <p>Officer: {currentUser.name}</p>
            </div>
          </div>

          {/* Summary Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs">
            <div>
              <span className="text-slate-500 block">Total Cards</span>
              <span className="font-mono font-semibold text-slate-900">{cards.length}</span>
            </div>
            <div>
              <span className="text-slate-500 block">Active Status</span>
              <span className="font-mono font-semibold text-emerald-700">{activeCount}</span>
            </div>
            <div>
              <span className="text-slate-500 block">Blocked Cards</span>
              <span className="font-mono font-semibold text-rose-700">{blockedCount}</span>
            </div>
            <div>
              <span className="text-slate-500 block">Expiring (30 Days)</span>
              <span className="font-mono font-semibold text-amber-700">{expiringCount}</span>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
          <table className="responsive-table w-full text-left text-xs border border-slate-200">
            <thead className="bg-slate-50 border-b border-slate-200 font-medium text-slate-600">
              <tr>
                <th className="py-2 px-3">Card Ref</th>
                <th className="py-2 px-3">Masked Number</th>
                <th className="py-2 px-3">Cardholder</th>
                <th className="py-2 px-3">Network & Tier</th>
                <th className="py-2 px-3">Status</th>
                <th className="py-2 px-3">Expiry</th>
                <th className="py-2 px-3 text-right">Available Balance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {cards.map(c => (
                <tr key={c.id}>
                  <td className="py-2 px-3 font-mono">{c.id}</td>
                  <td className="py-2 px-3 font-mono font-medium">{c.cardNoMasked}</td>
                  <td className="py-2 px-3 font-medium text-slate-800">{c.cardholderName}</td>
                  <td className="py-2 px-3">{c.type} {c.product}</td>
                  <td className="py-2 px-3">{c.status}</td>
                  <td className="py-2 px-3 font-mono">{c.expiryDate}</td>
                  <td className="py-2 px-3 text-right font-mono font-medium">
                    BDT {(c.availableBalance ?? c.creditLimit ?? 0).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>

          {/* Signatures */}
          <div className="pt-10 grid grid-cols-1 sm:grid-cols-3 gap-6 text-center text-xs text-slate-500">
            <div>
              <div className="border-t border-slate-300 pt-1 font-medium">Prepared By (Maker)</div>
              <span>{currentUser.name}</span>
            </div>
            <div>
              <div className="border-t border-slate-300 pt-1 font-medium">Verified By (Checker)</div>
              <span>Authorizations In-Charge</span>
            </div>
            <div>
              <div className="border-t border-slate-300 pt-1 font-medium">Approved By</div>
              <span>Head of Card Division</span>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
