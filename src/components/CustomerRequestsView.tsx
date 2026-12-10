import React from 'react';
import { useApp } from '../context/AppContext';
import { 
  FileText, 
  Plus, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  CreditCard 
} from 'lucide-react';

interface CustomerRequestsViewProps {
  onOpenNewRequestModal: () => void;
}

export const CustomerRequestsView: React.FC<CustomerRequestsViewProps> = ({ onOpenNewRequestModal }) => {
  const { requests, cards, currentUser } = useApp();

  const customerId = currentUser.customerId || 'CUST-001';
  const myCards = cards.filter(c => c.customerId === customerId);
  const myCardIds = myCards.map(c => c.id);

  // Customer's requests
  const myRequests = requests.filter(r => r.customerId === customerId || myCardIds.includes(r.cardId));

  const getRequestTypeTitle = (type: string) => {
    switch (type) {
      case 'LIMIT_CHANGE': return 'Change card limit';
      case 'CARD_REPLACEMENT': return 'Replace a card';
      case 'UNBLOCK_REQUEST': return 'Unfreeze a card';
      case 'PIN_RESET': return 'Reset card PIN';
      default: return type;
    }
  };

  return (
    <div className="space-y-4">
      
      {/* Title & Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold text-slate-900 tracking-tight">
            My requests
          </h1>
          <p className="text-sm text-slate-600">
            Check the progress of card replacement, spending limit, and PIN requests.
          </p>
        </div>

        <button
          onClick={onOpenNewRequestModal}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#006747] hover:bg-[#005238] text-white text-xs font-medium transition self-start sm:self-auto"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Make a request</span>
        </button>
      </div>

      {/* Requests List */}
      <div className="space-y-3">
        {myRequests.length === 0 ? (
          <div className="p-12 text-center bg-white rounded-xl border border-slate-200 space-y-2">
            <FileText className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="text-sm text-slate-600 font-medium">You have not made any requests yet.</p>
            <p className="text-[11px] text-slate-400">
              Need a different card, a limit change, or PIN help? Choose "Make a request" to get started.
            </p>
          </div>
        ) : (
          myRequests.map(req => {
            const card = myCards.find(c => c.id === req.cardId);
            return (
              <div key={req.id} className="p-4 rounded-xl bg-white border border-slate-200 space-y-3 text-xs">
                
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-100 pb-2.5">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-medium text-slate-900">{req.id}</span>
                    <span className="font-medium text-slate-700">• {getRequestTypeTitle(req.type)}</span>
                    <span className={`text-[10px] px-2 py-0.5 rounded font-medium ${
                      req.status === 'PENDING' ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                      req.status === 'APPROVED' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                      'bg-rose-50 text-rose-700 border border-rose-200'
                    }`}>
                      {req.status === 'PENDING' ? 'Under Bank Review' : req.status}
                    </span>
                  </div>

                  <span className="text-[11px] text-slate-400 font-mono">
                    Submitted: {new Date(req.requestedAt).toLocaleDateString()}
                  </span>
                </div>

                {/* Details */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                    <span className="text-[10px] text-slate-400 block font-medium">Target Card</span>
                    <p className="font-mono font-medium text-slate-900 mt-0.5">
                      {card?.cardNoMasked || req.cardId}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {card ? `${card.type} ${card.product} (${card.category})` : ''}
                    </p>
                  </div>

                  <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                    <span className="text-[10px] text-slate-400 block font-medium">Request details</span>
                    {req.type === 'LIMIT_CHANGE' && (
                      <p className="font-mono font-semibold text-emerald-700 mt-0.5">
                        New card limit: BDT {req.details.newLimit?.toLocaleString()}
                      </p>
                    )}
                    {req.type === 'CARD_REPLACEMENT' && (
                      <p className="font-medium text-slate-800 mt-0.5">
                        Delivery Product: {req.details.newProduct || 'Same Tier'}
                      </p>
                    )}
                    {req.type === 'UNBLOCK_REQUEST' && (
                      <p className="font-medium text-amber-700 mt-0.5">
                        Unblock & Restore Active Status
                      </p>
                    )}
                    {req.type === 'PIN_RESET' && (
                      <p className="font-medium text-blue-700 mt-0.5">
                        Send a new PIN to your phone
                      </p>
                    )}
                  </div>
                </div>

                {/* Case Note */}
                <div className="text-slate-600">
                  <span className="text-[10px] text-slate-400 block font-medium">Request Notes:</span>
                  <p className="mt-0.5">{req.details.reason}</p>
                </div>

                {/* Officer Resolution */}
                {req.approvedByUserName && (
                  <div className="p-2.5 rounded-lg bg-emerald-50/60 border border-emerald-100 text-slate-700">
                    <span className="text-[10px] text-emerald-800 font-semibold block">
                      Southeast Bank Decision by {req.approvedByUserName} ({(req.approvedByUserRole || '').replace('_', ' ')}) on {new Date(req.approvedAt || '').toLocaleDateString()}:
                    </span>
                    <p className="mt-0.5 text-slate-800">{req.checkerRemarks}</p>
                  </div>
                )}

              </div>
            );
          })
        )}
      </div>

    </div>
  );
};
