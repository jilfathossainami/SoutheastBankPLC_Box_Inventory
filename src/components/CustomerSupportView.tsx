import React from 'react';
import { useApp } from '../context/AppContext';
import { StorageService } from '../services/storageService';
import { 
  PhoneCall, 
  ShieldAlert, 
  AlertTriangle, 
  Lock, 
  HelpCircle, 
  CheckCircle2,
  ExternalLink
} from 'lucide-react';

export const CustomerSupportView: React.FC = () => {
  const { currentUser, cards, refreshData, showToast } = useApp();
  const supportInfo = StorageService.getCustomerHelpSafety<{
    id: string;
    supportPhone: string;
    internationalPhone: string;
    email: string;
    faqs: { question: string; answer: string }[];
  }>().find(record => record.id === 'CARD-SAFETY');

  const customerId = currentUser.customerId || 'CUST-001';
  const myCards = cards.filter(c => c.customerId === customerId);

  const handleEmergencyFreezeAll = () => {
    if (!confirm('Emergency Freeze: This will temporarily block all your active cards. Continue?')) return;
    myCards.forEach(c => {
      if (c.status === 'ACTIVATED') {
        StorageService.changeCardStatus(
          c.id,
          'BLOCKED',
          'CUSTOMER_REQUEST',
          'Emergency total freeze triggered by customer',
          currentUser
        );
      }
    });
    refreshData();
    showToast('error', 'All Cards Frozen', 'All cards have been blocked for security.');
  };

  return (
    <div className="space-y-4">
      
      {/* Title */}
      <div>
        <h1 className="text-lg font-semibold text-slate-900 tracking-tight">
          Help & card safety
        </h1>
        <p className="text-xs text-slate-500">
          Get help with your card, freeze it if needed, and find answers to common questions.
        </p>
      </div>

      {/* Emergency Contact & Quick Actions Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        
        {/* Call Center Card */}
        <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-emerald-50 text-emerald-700">
              <PhoneCall className="w-4 h-4" />
            </div>
            <div>
              <span className="font-semibold text-xs text-slate-900 block">
                Card support phone line
              </span>
              <span className="text-[11px] text-slate-400">Head Office, Dilkusha, Dhaka</span>
            </div>
          </div>

          <div className="p-3 rounded-lg bg-slate-50 border border-slate-100 space-y-1">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-500">Short Code (Local):</span>
              <span className="font-mono font-bold text-slate-900 text-sm">{supportInfo?.supportPhone}</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-500">International / Landline:</span>
              <span className="font-mono font-medium text-slate-800">{supportInfo?.internationalPhone}</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-500">Email:</span>
              <span className="font-mono text-slate-700">{supportInfo?.email}</span>
            </div>
          </div>
        </div>

        {/* Emergency Card Freeze Action */}
        <div className="p-4 rounded-xl bg-white border border-slate-200 flex flex-col justify-between space-y-3">
          <div>
            <div className="flex items-center gap-2 text-rose-700 font-semibold text-xs mb-1">
              <ShieldAlert className="w-4 h-4 text-rose-600" />
              <span>              Worried about card security?</span>
            </div>
            <p className="text-xs text-slate-600">
              If your card is lost or you notice a payment you do not recognize, freeze your active cards now.
            </p>
          </div>

          <button
            onClick={handleEmergencyFreezeAll}
            className="w-full py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-medium text-xs transition flex items-center justify-center gap-1.5"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Freeze all active cards</span>
          </button>
        </div>

      </div>

      {/* Frequently Asked Security Questions */}
      <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-3 text-xs">
        <span className="font-semibold text-slate-900 block">
          Common card questions
        </span>

        <div className="divide-y divide-slate-100">
          {supportInfo?.faqs.map(faq => (
            <div key={faq.question} className="py-2.5 space-y-1">
              <p className="font-medium text-slate-800">{faq.question}</p>
              <p className="text-slate-500 text-[11px]">{faq.answer}</p>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
