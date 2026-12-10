import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { StorageService } from '../services/storageService';
import { 
  Plane, 
  Sparkles, 
  QrCode, 
  X,
  ShoppingBag,
  Utensils
} from 'lucide-react';

export const CustomerRewardsView: React.FC = () => {
  const { currentUser, cards } = useApp();
  const [showQrPass, setShowQrPass] = useState(false);

  const customerId = currentUser.customerId || 'CUST-001';
  const myCards = cards.filter(c => c.customerId === customerId);
  const primaryCard = myCards[0];
  const rewards = StorageService.getCustomerRewards<{
    customerId: string;
    points: number;
    cashValueBdt: number;
    loungeName: string;
    loungeVisitsRemaining: number;
    offers: { merchant: string; location: string; offer: string; validity: string }[];
  }>().find(record => record.customerId === customerId);

  const offerIcons = [Plane, ShoppingBag, Sparkles, Utensils];
  const offerColors = ['bg-blue-50 text-blue-700', 'bg-emerald-50 text-emerald-700', 'bg-purple-50 text-purple-700', 'bg-amber-50 text-amber-700'];

  return (
    <div className="space-y-4">
      
      {/* Title */}
      <div>
        <h1 className="text-lg font-semibold text-slate-900 tracking-tight">
          Rewards & airport lounge access
        </h1>
        <p className="text-xs text-slate-500">
          See your reward points, lounge visits, and current cardholder offers.
        </p>
      </div>

      {/* Rewards Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        
        {/* Points Balance */}
        <div className="p-4 rounded-xl bg-white border border-slate-200">
          <span className="text-[11px] text-slate-500 font-medium block">Your reward points</span>
          <span className="text-2xl font-bold font-mono text-slate-900 mt-1 block">
            {(rewards?.points ?? 0).toLocaleString()} <span className="text-xs text-slate-400 font-sans font-normal">pts</span>
          </span>
          <span className="text-[11px] text-emerald-700 font-medium mt-1 block">
            ≈ BDT {(rewards?.cashValueBdt ?? 0).toLocaleString()} Cash Value
          </span>
        </div>

        {/* Airport Lounge Passes */}
        <div className="p-4 rounded-xl bg-white border border-slate-200 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
              <span>{rewards?.loungeName ?? 'Lounge Access'}</span>
              <Plane className="w-3.5 h-3.5 text-blue-600" />
            </div>
            <span className="text-2xl font-bold font-mono text-slate-900 block">
              {rewards?.loungeVisitsRemaining ?? 0} <span className="text-xs text-slate-400 font-sans font-normal">Visits Left</span>
            </span>
            <span className="text-[10px] text-slate-400">Hazrat Shahjalal Int'l Airport</span>
          </div>

          <button
            onClick={() => setShowQrPass(true)}
            className="mt-3 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 transition"
          >
            <QrCode className="w-3.5 h-3.5 text-slate-600" />
            <span>Digital Lounge Pass</span>
          </button>
        </div>

        {/* Card Tier Privilege */}
        <div className="p-4 rounded-xl bg-white border border-slate-200">
          <span className="text-[11px] text-slate-500 font-medium block">Active Tier Status</span>
          <span className="text-lg font-bold text-slate-900 mt-1 block">
            {primaryCard ? `${primaryCard.type} ${primaryCard.product}` : 'Visa Platinum'}
          </span>
          <span className="text-[10px] text-slate-400">
            Priority Banking Customer • Concierge Support
          </span>
        </div>

      </div>

      {/* Featured Partner Offers */}
      <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-3">
        <span className="font-semibold text-xs text-slate-900 block">
          Current Partner Discounts & Privileges
        </span>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {(rewards?.offers ?? []).map((offer, idx) => {
            const Icon = offerIcons[idx % offerIcons.length];
            return (
              <div key={idx} className="p-3.5 rounded-lg border border-slate-100 bg-slate-50/50 space-y-1.5 text-xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={`p-1.5 rounded-md ${offerColors[idx % offerColors.length]}`}>
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <span className="font-semibold text-slate-900">{offer.merchant}</span>
                  </div>
                </div>

                <p className="font-medium text-slate-800 text-[11px]">{offer.offer}</p>
                <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1">
                  <span>{offer.location}</span>
                  <span className="text-slate-500 font-medium">{offer.validity}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Digital Lounge QR Modal */}
      {showQrPass && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-900/40 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-xl max-w-sm w-full p-4 sm:p-5 border border-slate-200 shadow-xl space-y-4 text-center max-h-[calc(100dvh-1rem)] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-slate-100 pb-2">
              <span className="font-semibold text-xs text-slate-900">Digital Lounge Entry Pass</span>
              <button onClick={() => setShowQrPass(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="py-2 space-y-3">
              <div className="w-40 h-40 mx-auto bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-center p-3">
                {/* Simulated QR matrix */}
                <div className="grid grid-cols-6 gap-1 w-full h-full p-2 bg-white rounded">
                  {Array.from({ length: 36 }).map((_, i) => (
                    <div 
                      key={i} 
                      className={`rounded-xs ${
                        (i % 2 === 0 || i % 5 === 0 || i < 6 || i > 30) ? 'bg-slate-900' : 'bg-slate-100'
                      }`} 
                    />
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-bold text-slate-900">{currentUser.name}</p>
                <p className="text-[11px] text-slate-500 font-mono">
                  Card: {primaryCard?.cardNoMasked || '4532 •••• •••• 8821'}
                </p>
                <p className="text-[10px] text-emerald-700 font-semibold mt-1">
                  ✓ Valid for Balaka Executive Lounge Access (1 Guest permitted)
                </p>
              </div>
            </div>

            <p className="text-[10px] text-slate-400 border-t border-slate-100 pt-2">
              Present this QR screen along with your boarding pass at the lounge reception desk.
            </p>
          </div>
        </div>
      )}

    </div>
  );
};
