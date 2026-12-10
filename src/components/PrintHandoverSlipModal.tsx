import React from 'react';
import { Card, VaultInventoryItem } from '../types';
import logoImg from '../assets/southeast-bank-logo.png';
import { Printer, X, ShieldCheck } from 'lucide-react';

interface PrintHandoverSlipModalProps {
  isOpen: boolean;
  onClose: () => void;
  card?: Card | null;
  vaultItem?: VaultInventoryItem | null;
  officerName: string;
  officerDesignation: string;
  branchName: string;
}

export const PrintHandoverSlipModal: React.FC<PrintHandoverSlipModalProps> = ({
  isOpen,
  onClose,
  card,
  vaultItem,
  officerName,
  officerDesignation,
  branchName,
}) => {
  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  const voucherNo = `SEB-VCH-${Date.now().toString().slice(-6)}`;
  const currentDate = new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const currentTime = new Date().toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-2 sm:p-4 bg-slate-900/50 backdrop-blur-xs overflow-y-auto print:p-0 print:bg-white print:fixed print:inset-0">
      
      {/* Container */}
      <div className="bg-white rounded-xl max-w-2xl w-full max-h-[calc(100dvh-1rem)] shadow-2xl border border-slate-200 overflow-y-auto my-auto print:max-h-none print:overflow-visible print:m-0 print:border-none print:shadow-none">
        
        {/* Action Header (Hidden in Print) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 sm:px-5 py-3 border-b border-slate-200 bg-slate-50 print:hidden">
          <div className="flex items-center justify-end gap-2">
            <Printer className="w-4 h-4 text-[#006747]" />
            <span className="text-xs font-semibold text-slate-800">
              Official Branch Handover Voucher & Customer Acknowledgment
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#006747] hover:bg-[#005238] text-white text-xs font-medium transition shadow-xs"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Slip (2 Copies)</span>
            </button>
            <button
              onClick={onClose}
              className="p-1 rounded text-slate-400 hover:text-slate-600"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* PRINTABLE SLIP CONTENT */}
        <div className="p-4 sm:p-8 text-slate-900 space-y-6 text-xs print:p-6 print:text-[11px]">
          
          {/* Bank Letterhead */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b-2 border-slate-900 pb-4">
            <div className="flex items-center gap-3">
              <img 
                src={logoImg} 
                alt="Southeast Bank PLC" 
                className="h-12 w-12 object-contain"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = '/southeast-bank-logo.png';
                }}
              />
              <div>
                <h1 className="text-base font-bold text-slate-900 tracking-tight uppercase">
                  Southeast Bank PLC
                </h1>
                <p className="text-[10px] text-slate-600 font-medium">
                  Card Operations Division • Retail Banking Services
                </p>
                <p className="text-[9px] text-slate-500">
                  Head Office: Dilkusha Commercial Area, Dhaka-1000, Bangladesh
                </p>
              </div>
            </div>

            <div className="text-right">
              <span className="px-2 py-0.5 rounded bg-slate-100 border border-slate-300 font-mono text-[10px] font-bold block mb-1">
                FORM: SEB-CRD-07A
              </span>
              <span className="font-mono text-[11px] block font-semibold text-slate-800">
                {voucherNo}
              </span>
              <span className="text-[10px] text-slate-500 block">
                {currentDate} • {currentTime}
              </span>
            </div>
          </div>

          {/* Form Title */}
          <div className="text-center py-1 bg-slate-100 border border-slate-300 rounded font-semibold text-xs tracking-wider uppercase text-slate-800">
            Cardholder Handover & Security Acknowledgment Receipt
          </div>

          {/* Customer & Branch Details Table */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border border-slate-200 rounded p-3 bg-slate-50/50">
            <div>
              <span className="text-[10px] text-slate-500 uppercase tracking-wider block">Issuing Branch</span>
              <span className="font-semibold text-slate-900 block">{branchName}</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 uppercase tracking-wider block">Account Number</span>
              <span className="font-mono font-semibold text-slate-900 block">
                {vaultItem?.accountNo || card?.accountId || '1110002345678'}
              </span>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 uppercase tracking-wider block">Customer Name</span>
              <span className="font-semibold text-slate-900 block">
                {vaultItem?.customerName || card?.cardholderName || 'FARHAN AHMED'}
              </span>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 uppercase tracking-wider block">Contact Phone / Mobile</span>
              <span className="font-mono text-slate-900 block">
                {vaultItem?.customerPhone || '+880 1712-345678'}
              </span>
            </div>
          </div>

          {/* Physical Delivery Specifications */}
          <div className="border border-slate-200 rounded overflow-x-auto">
            <table className="responsive-table w-full text-left">
              <thead className="bg-slate-100 border-b border-slate-200 text-[10px] uppercase font-semibold text-slate-700">
                <tr>
                  <th className="py-1.5 px-3">Item Description</th>
                  <th className="py-1.5 px-3">Masked Card / Series No</th>
                  <th className="py-1.5 px-3">Vault Box Ref</th>
                  <th className="py-1.5 px-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
                <tr>
                  <td className="py-2 px-3 font-sans font-medium text-slate-900">
                    {card ? `${card.type} ${card.product} (${card.category})` : vaultItem?.itemType.replace('_', ' ')}
                  </td>
                  <td className="py-2 px-3 text-slate-800">
                    {card?.cardNoMasked || vaultItem?.cardNoMasked || '4532 •••• •••• 8821'}
                  </td>
                  <td className="py-2 px-3 font-sans text-slate-600">
                    {vaultItem?.location ? `${vaultItem.location.boxNo} (${vaultItem.location.slotOrEnvelopeNo})` : 'Physical Vault Box #06'}
                  </td>
                  <td className="py-2 px-3 text-right font-sans text-emerald-700 font-semibold">
                    Delivered
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Undertaking & Declaration */}
          <div className="p-3 rounded border border-slate-200 bg-slate-50 text-[10px] text-slate-600 space-y-1.5 leading-relaxed">
            <p className="font-semibold text-slate-800 uppercase tracking-wide">
              Customer Declaration & Security Undertaking:
            </p>
            <p>
              1. I confirm receipt of the aforementioned banking instrument in a sealed, tamper-evident envelope with PIN mailer / Green PIN dispatch.
            </p>
            <p>
              2. I understand that Southeast Bank PLC and its staff will NEVER request my 4-digit ATM PIN, CVV, or 6-digit SMS OTP over phone, email, or in person.
            </p>
            <p>
              3. I agree to keep my card and security parameters strictly confidential and immediately report any loss or theft to 16206 or +880 2-9556000.
            </p>
          </div>

          {/* Signature & Seal Blocks */}
          <div className="pt-8 grid grid-cols-1 sm:grid-cols-2 gap-8 items-end">
            
            {/* Customer Signature */}
            <div className="text-center space-y-2">
              <div className="border-b border-slate-400 w-4/5 mx-auto h-8" />
              <span className="text-[11px] font-semibold text-slate-800 block">
                Signature of Cardholder / Recipient
              </span>
              <span className="text-[9px] text-slate-400 block">
                (Verified against CBS specimen signature)
              </span>
            </div>

            {/* Delivering Officer & Stamp Box */}
            <div className="text-center space-y-2">
              <div className="border-b border-slate-400 w-4/5 mx-auto h-8 flex items-center justify-center">
                <span className="text-[10px] text-slate-500 font-mono">[{officerName}]</span>
              </div>
              <span className="text-[11px] font-semibold text-slate-800 block">
                {officerName}
              </span>
              <span className="text-[9px] text-slate-500 block">
                {officerDesignation} • Branch Seal / Stamp
              </span>
            </div>

          </div>

          {/* Footer Notice */}
          <div className="pt-4 border-t border-slate-200 text-center text-[9px] text-slate-400">
            Copy 1: Branch Operations Record | Copy 2: Cardholder Copy • Printed from Southeast Bank CBS Terminal Online
          </div>

        </div>

      </div>

    </div>
  );
};
