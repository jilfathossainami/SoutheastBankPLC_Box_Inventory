import React, { useEffect, useState } from 'react';
import { AppTab, useApp } from '../context/AppContext';
import { 
  LayoutDashboard, 
  CreditCard, 
  CheckSquare, 
  History, 
  Plus,
  Receipt,
  Gift,
  HelpCircle,
  Building2,
  FileText,
  Archive,
  AlertOctagon,
  Menu,
  X,
  UserPlus
} from 'lucide-react';

interface SidebarProps {
  onOpenNewCardModal: () => void;
  onOpenNewRequestModal?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ onOpenNewCardModal, onOpenNewRequestModal }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { 
    activeTab, 
    setActiveTab, 
    t, 
    currentUser, 
    cards, 
    requests,
    vaultItems,
    disputes
  } = useApp();

  const isCustomer = currentUser.role === 'CUSTOMER';
  const isMaker = currentUser.role === 'OFFICER_MAKER';
  const isChecker = currentUser.role === 'OFFICER_CHECKER';
  const pendingCount = requests.filter(r => r.status === 'PENDING').length;

  // --- Customer Navigation Items ---
  const customerNavItems = [
    {
      id: 'my-cards',
      label: 'My Cards & Spending Limits',
      icon: CreditCard,
      badge: null,
    },
    {
      id: 'customer-transactions',
      label: 'Transactions & Statements',
      icon: Receipt,
      badge: null,
    },
    {
      id: 'customer-requests',
      label: 'My Requests',
      icon: FileText,
      badge: null,
    },
    {
      id: 'customer-rewards',
      label: 'Rewards & Lounge Benefits',
      icon: Gift,
      badge: null,
    },
    {
      id: 'customer-support',
      label: 'Help & Card Safety',
      icon: HelpCircle,
      badge: null,
    },
  ];

  // --- Bank Staff Navigation Items ---
  const staffNavItems = [
    {
      id: 'dashboard',
      label: t.dashboard,
      icon: LayoutDashboard,
      badge: null,
    },
    {
      id: 'cards',
      label: t.cardManagement,
      icon: CreditCard,
      badge: cards.length,
    },
    {
      id: 'vault-inventory',
      label: t.vaultInventory || 'Secure Card Storage',
      icon: Archive,
      badge: vaultItems.filter(v => v.status === 'IN_VAULT').length || null,
      badgeColor: 'bg-amber-100 text-amber-800 font-semibold',
    },
    {
      id: 'disputes',
      label: t.disputesDesk || 'Transaction Disputes',
      icon: AlertOctagon,
      badge: disputes.filter(d => d.status === 'CLAIM_FILED' || d.status === 'UNDER_INVESTIGATION').length || null,
      badgeColor: 'bg-purple-100 text-purple-800 font-semibold',
    },
    {
      id: 'maker-checker',
      label: isChecker ? 'Requests to Review' : isMaker ? 'My Requests' : 'Requests & Approvals',
      icon: CheckSquare,
      badge: pendingCount > 0 ? pendingCount : null,
      badgeColor: 'bg-rose-100 text-rose-700 font-semibold',
    },
    {
      id: 'audit',
      label: t.auditTrail,
      icon: History,
      badge: null,
    },
    {
      id: 'branches-users',
      label: 'Branches & Staff',
      icon: Building2,
      badge: null,
    },
    {
      id: 'customer-accounts',
      label: 'Add Bank Account Holder',
      icon: UserPlus,
      badge: null,
    },
  ];

  const currentNav = isCustomer ? customerNavItems : staffNavItems;

  const openQuickAction = isCustomer ? onOpenNewRequestModal : onOpenNewCardModal;
  const quickActionLabel = isCustomer ? 'New service request' : t.issueNewCard;
  const activeItem = currentNav.find(item => item.id === activeTab);

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsMobileMenuOpen(false);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [isMobileMenuOpen]);

  return (
    <>
    <aside className="hidden md:flex md:sticky md:top-14 md:h-[calc(100dvh-3.5rem)] md:w-64 md:flex-shrink-0 md:flex-col md:justify-between md:border-r md:border-slate-200 md:bg-white md:p-4">
      
      <div className="space-y-4">
        
        {/* Quick Action Button */}
        {!isCustomer ? (
          <button
            onClick={onOpenNewCardModal}
            className="w-full flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#006747] px-3 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#005238] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006747] focus-visible:ring-offset-2"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t.issueNewCard}</span>
          </button>
        ) : (
          <button
            onClick={onOpenNewRequestModal}
            className="w-full flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#006747] px-3 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#005238] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006747] focus-visible:ring-offset-2"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Service Request</span>
          </button>
        )}

        {/* Navigation Items */}
        <div className="px-2 pt-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
          {isCustomer ? 'Your banking' : 'Workspace'}
        </div>
        <nav aria-label="Main navigation" className="space-y-1">
          {currentNav.map(item => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as AppTab)}
                aria-current={isActive ? 'page' : undefined}
                className={`group relative w-full min-h-11 flex items-center justify-between rounded-xl px-3 py-2.5 text-left text-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006747] ${
                  isActive
                    ? 'bg-emerald-50 font-semibold text-[#00543c]'
                    : 'font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                {isActive && <span className="absolute inset-y-2 left-0 w-1 rounded-full bg-[#006747]" />}
                <div className="flex min-w-0 items-center gap-3">
                  <Icon className={`h-[18px] w-[18px] shrink-0 ${isActive ? 'text-[#006747]' : 'text-slate-400 group-hover:text-slate-600'}`} />
                  <span className="truncate">{item.label}</span>
                </div>

                {item.badge !== null && (
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded font-semibold ${
                      item.badgeColor || 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer Info */}
      <div className="hidden md:flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/80 p-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#006747] text-xs font-semibold text-white">
          {currentUser.name.charAt(0).toUpperCase()}
        </div>
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold text-slate-800">{currentUser.name}</p>
          <p className="mt-0.5 truncate text-[10px] text-slate-500">
            {isCustomer ? currentUser.email : currentUser.designation || currentUser.role}
          </p>
        </div>
      </div>

    </aside>
    <div className="relative z-30 border-b border-slate-200 bg-white px-4 py-2 md:hidden">
      <button
        type="button"
        onClick={() => setIsMobileMenuOpen(open => !open)}
        aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
        aria-expanded={isMobileMenuOpen}
        aria-controls="mobile-navigation-drawer"
        className="flex min-h-10 w-full items-center gap-3 rounded-lg px-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006747]"
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-emerald-100 bg-emerald-50 text-[#006747]">
          {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[10px] font-medium uppercase tracking-wide text-slate-400">Menu</span>
          <span className="block truncate text-xs font-semibold text-slate-800">{activeItem?.label ?? 'Navigation'}</span>
        </span>
      </button>
      {isMobileMenuOpen && (
        <>
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={() => setIsMobileMenuOpen(false)}
            className="fixed inset-x-0 bottom-0 top-14 z-40 bg-slate-950/45 backdrop-blur-[2px]"
          />
          <aside
            id="mobile-navigation-drawer"
            aria-label="Mobile navigation"
            className="fixed bottom-0 left-0 top-14 z-50 flex w-[min(21rem,88vw)] flex-col justify-between overflow-y-auto rounded-r-2xl border-r border-slate-200 bg-white p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] shadow-2xl"
          >
            <div className="space-y-4">
              <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#006747] text-sm font-semibold text-white">
                  {currentUser.name.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900">{currentUser.name}</p>
                  <p className="truncate text-[11px] text-slate-500">{isCustomer ? currentUser.email : currentUser.designation || currentUser.role}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  openQuickAction?.();
                }}
                className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#006747] px-3 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#005238] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006747] focus-visible:ring-offset-2"
              >
                <Plus className="h-4 w-4" />
                <span>{quickActionLabel}</span>
              </button>
              <div className="px-2 pt-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                {isCustomer ? 'Your banking' : 'Workspace'}
              </div>
              <nav aria-label="Main navigation" className="space-y-1">
                {currentNav.map(item => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;

                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveTab(item.id as AppTab);
                        setIsMobileMenuOpen(false);
                      }}
                      aria-current={isActive ? 'page' : undefined}
                      className={`relative flex min-h-12 w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006747] ${
                        isActive
                          ? 'bg-emerald-50 font-semibold text-[#00543c]'
                          : 'font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                    >
                      {isActive && <span className="absolute inset-y-2 left-0 w-1 rounded-full bg-[#006747]" />}
                      <span className="flex min-w-0 items-center gap-3">
                        <Icon className={`h-[18px] w-[18px] flex-shrink-0 ${isActive ? 'text-[#006747]' : 'text-slate-400'}`} />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {item.badge !== null && (
                        <span className={`ml-2 rounded px-1.5 py-0.5 text-[10px] font-semibold ${item.badgeColor || 'bg-slate-100 text-slate-600'}`}>
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>
            <div className="pt-4">
              <div className="mb-2 flex items-center gap-2 px-2 text-[10px] text-slate-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                <span>{isCustomer ? 'Customer account' : 'Staff account'}</span>
              </div>
              <p className="px-2 text-[10px] text-slate-400">Southeast Bank PLC</p>
            </div>
          </aside>
        </>
      )}
    </div>
    </>
  );
};
