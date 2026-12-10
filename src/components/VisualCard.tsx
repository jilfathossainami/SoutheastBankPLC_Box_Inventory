import React from 'react';
import { Card } from '../types';
import { Wifi } from 'lucide-react';
import logoImg from '../assets/southeast-bank-logo.png';

interface VisualCardProps {
  card: Card;
  className?: string;
}

export const VisualCard: React.FC<VisualCardProps> = ({ card, className = '' }) => {
  // Real bank card aesthetics: matte, textured, elegant
  const getTheme = () => {
    switch (card.product) {
      case 'PLATINUM':
        return {
          bg: 'bg-[#181a1f]',
          text: 'text-slate-100',
          sub: 'text-slate-400',
          border: 'border-slate-800',
          accent: 'from-slate-700/20 to-transparent',
        };
      case 'GOLD':
      case 'TITANIUM':
        return {
          bg: 'bg-[#2b2416]',
          text: 'text-amber-100',
          sub: 'text-amber-300/70',
          border: 'border-amber-900/40',
          accent: 'from-amber-600/10 to-transparent',
        };
      case 'WORLD':
        return {
          bg: 'bg-[#0f172a]',
          text: 'text-slate-100',
          sub: 'text-slate-400',
          border: 'border-slate-800',
          accent: 'from-cyan-600/10 to-transparent',
        };
      default:
        // Southeast Bank signature deep forest green
        if (card.type === 'NEXUS') {
          return {
            bg: 'bg-[#0c2340]',
            text: 'text-blue-50',
            sub: 'text-blue-300/70',
            border: 'border-blue-900/40',
            accent: 'from-blue-600/10 to-transparent',
          };
        }
        return {
          bg: 'bg-[#00422c]',
          text: 'text-emerald-50',
          sub: 'text-emerald-200/70',
          border: 'border-emerald-900/50',
          accent: 'from-emerald-600/15 to-transparent',
        };
    }
  };

  const theme = getTheme();

  const formatExpiry = (dateStr: string) => {
    if (!dateStr) return '12/28';
    const parts = dateStr.split('-');
    return `${parts[1]}/${parts[0]?.slice(2) || '28'}`;
  };

  return (
    <div
      className={`relative w-full max-w-[340px] aspect-[1.586/1] rounded-xl p-5 ${theme.bg} ${theme.border} border shadow-lg flex flex-col justify-between overflow-hidden select-none transition-transform hover:scale-[1.01] ${className}`}
    >
      {/* Subtle realistic lighting gradient */}
      <div className={`absolute inset-0 bg-gradient-to-br ${theme.accent} pointer-events-none`} />

      {/* Top Header: Bank Name & Card Type */}
      <div className="relative z-10 flex items-start justify-between">
        <div className="flex items-center gap-2">
          {/* Authentic Southeast Bank Logo */}
          <div className="w-7 h-7 rounded bg-white p-0.5 flex items-center justify-center shadow-xs">
            <img 
              src={logoImg} 
              alt="Southeast Bank Logo" 
              className="w-full h-full object-contain"
              onError={(e) => {
                (e.target as HTMLImageElement).src = '/southeast-bank-logo.png';
              }}
            />
          </div>
          <div>
            <span className="text-[11px] font-bold tracking-wider uppercase text-white leading-none block">
              Southeast Bank
            </span>
            <span className="text-[8px] tracking-widest text-white/60 uppercase font-medium">
              PLC • BANGLADESH
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="text-[9px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded bg-white/10 text-white/90 border border-white/10">
            {card.category}
          </span>
        </div>
      </div>

      {/* Middle Row: Chip & Contactless */}
      <div className="relative z-10 flex items-center justify-between mt-1">
        <div className="flex items-center gap-3">
          {/* Authentic EMV Chip */}
          <div className="w-10 h-7 rounded bg-[#d4af37] border border-[#a68623] shadow-inner flex flex-col justify-around p-1">
            <div className="w-full h-[0.5px] bg-[#7a6015]" />
            <div className="w-full h-[0.5px] bg-[#7a6015]" />
            <div className="w-full h-[0.5px] bg-[#7a6015]" />
          </div>
          <Wifi className="w-4 h-4 text-white/60 transform rotate-90" />
        </div>

        <span className="text-[10px] tracking-widest font-semibold uppercase text-white/70">
          {card.product}
        </span>
      </div>

      {/* Masked Card Number */}
      <div className="relative z-10 my-0.5">
        <span className="font-mono text-[17px] font-semibold tracking-[0.16em] text-white/95">
          {card.cardNoMasked}
        </span>
      </div>

      {/* Bottom Bar: Holder Name, Expiry & Network Brand */}
      <div className="relative z-10 flex items-end justify-between">
        <div>
          <span className="text-[7.5px] uppercase tracking-wider text-white/50 block font-medium">
            Cardholder
          </span>
          <span className="font-medium text-xs tracking-wider uppercase text-white truncate max-w-[170px] block">
            {card.cardholderName}
          </span>
        </div>

        <div>
          <span className="text-[7.5px] uppercase tracking-wider text-white/50 block font-medium">
            Expires
          </span>
          <span className="font-mono text-xs font-semibold text-white/90">
            {formatExpiry(card.expiryDate)}
          </span>
        </div>

        {/* Network Logo */}
        <div className="flex items-center">
          {card.type === 'VISA' && (
            <span className="font-black italic text-lg tracking-tighter text-white">
              VISA
            </span>
          )}
          {card.type === 'MASTERCARD' && (
            <div className="flex -space-x-1.5">
              <div className="w-5 h-5 rounded-full bg-[#eb001b]" />
              <div className="w-5 h-5 rounded-full bg-[#f79e1b] opacity-90" />
            </div>
          )}
          {card.type === 'NEXUS' && (
            <span className="font-extrabold text-[11px] tracking-tight px-1.5 py-0.5 rounded bg-white/10 text-white border border-white/20">
              NEXUS
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
