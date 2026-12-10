import React, { useState } from 'react';
import { useApp } from './context/AppContext';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { CardList } from './components/CardList';
import { MakerCheckerQueue } from './components/MakerCheckerQueue';
import { AuditLogView } from './components/AuditLogView';
import { BranchesUsersView } from './components/BranchesUsersView';
import { CustomerAccountHolderView } from './components/CustomerAccountHolderView';
import { VaultInventoryView } from './components/VaultInventoryView';
import { DisputesView } from './components/DisputesView';
import { CustomerPortal } from './components/CustomerPortal';
import { CustomerTransactionsView } from './components/CustomerTransactionsView';
import { CustomerRequestsView } from './components/CustomerRequestsView';
import { CustomerRewardsView } from './components/CustomerRewardsView';
import { CustomerSupportView } from './components/CustomerSupportView';
import { CardDetailModal } from './components/CardDetailModal';
import { StatusChangeModal } from './components/StatusChangeModal';
import { NewCardModal } from './components/NewCardModal';
import { NewRequestModal } from './components/NewRequestModal';
import { PrintReportModal } from './components/PrintReportModal';
import { Card } from './types';
import { Login } from './components/Login';
import { X } from 'lucide-react';

export const AppContent: React.FC = () => {
  const { activeTab, toasts, removeToast, isAuthenticated, currentUser } = useApp();

  const [selectedCardForDetail, setSelectedCardForDetail] = useState<Card | null>(null);
  const [selectedCardForStatus, setSelectedCardForStatus] = useState<Card | null>(null);
  const [isNewCardModalOpen, setIsNewCardModalOpen] = useState(false);
  const [isNewRequestModalOpen, setIsNewRequestModalOpen] = useState(false);
  const [preSelectedCardForRequest, setPreSelectedCardForRequest] = useState<Card | null>(null);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);

  // If not authenticated, display the real-life Login screen!
  if (!isAuthenticated) {
    return <Login />;
  }

  const isCustomer = currentUser.role === 'CUSTOMER';

  return (
    <div className="min-h-screen flex flex-col bg-[#f8fafc] text-slate-800">
      
      {/* Header */}
      <Header />

      {/* Main Container */}
      <div className="flex-1 flex flex-col md:flex-row max-w-7xl w-full mx-auto">
        
        {/* Navigation Sidebar */}
        <Sidebar 
          onOpenNewCardModal={() => setIsNewCardModalOpen(true)}
          onOpenNewRequestModal={() => {
            setPreSelectedCardForRequest(null);
            setIsNewRequestModalOpen(true);
          }}
        />

        {/* Dynamic Main Workspace with Strict Role Isolation */}
        <main className="flex-1 min-w-0 p-3 sm:p-6 overflow-y-auto">
          
          {/* CUSTOMER VIEWS: Strictly accessible only to retail cardholders */}
          {isCustomer ? (
            <>
              {activeTab === 'my-cards' && (
                <CustomerPortal />
              )}
              {activeTab === 'customer-transactions' && (
                <CustomerTransactionsView />
              )}
              {activeTab === 'customer-requests' && (
                <CustomerRequestsView 
                  onOpenNewRequestModal={() => {
                    setPreSelectedCardForRequest(null);
                    setIsNewRequestModalOpen(true);
                  }}
                />
              )}
              {activeTab === 'customer-rewards' && (
                <CustomerRewardsView />
              )}
              {activeTab === 'customer-support' && (
                <CustomerSupportView />
              )}
              {/* Fallback for customer if somehow on staff tab */}
              {!['my-cards', 'customer-transactions', 'customer-requests', 'customer-rewards', 'customer-support'].includes(activeTab) && (
                <CustomerPortal />
              )}
            </>
          ) : (
            /* STAFF VIEWS: Strictly accessible only to bank officers (Admin, Maker, Checker) */
            <>
              {activeTab === 'dashboard' && (
                <Dashboard
                  onSelectCard={(c) => setSelectedCardForDetail(c)}
                  onOpenNewCardModal={() => setIsNewCardModalOpen(true)}
                />
              )}

              {activeTab === 'cards' && (
                <CardList
                  onSelectCard={(c) => setSelectedCardForDetail(c)}
                  onChangeStatus={(c) => setSelectedCardForStatus(c)}
                  onPrintReport={() => setIsPrintModalOpen(true)}
                />
              )}

              {activeTab === 'maker-checker' && (
                <MakerCheckerQueue
                  onOpenNewRequestModal={() => {
                    setPreSelectedCardForRequest(null);
                    setIsNewRequestModalOpen(true);
                  }}
                />
              )}

              {activeTab === 'audit' && (
                <AuditLogView />
              )}

              {activeTab === 'branches-users' && (
                <BranchesUsersView />
              )}

              {activeTab === 'customer-accounts' && (
                <CustomerAccountHolderView />
              )}

              {activeTab === 'vault-inventory' && (
                <VaultInventoryView />
              )}

              {activeTab === 'disputes' && (
                <DisputesView />
              )}

              {/* Fallback for staff if somehow on customer tab */}
              {!['dashboard', 'cards', 'maker-checker', 'audit', 'branches-users', 'customer-accounts', 'vault-inventory', 'disputes'].includes(activeTab) && (
                <Dashboard
                  onSelectCard={(c) => setSelectedCardForDetail(c)}
                  onOpenNewCardModal={() => setIsNewCardModalOpen(true)}
                />
              )}
            </>
          )}

        </main>
      </div>

      {/* Card Detail Modal (Staff only) */}
      {!isCustomer && selectedCardForDetail && (
        <CardDetailModal
          card={selectedCardForDetail}
          isOpen={!!selectedCardForDetail}
          onClose={() => setSelectedCardForDetail(null)}
          onOpenServiceRequest={(card) => {
            setSelectedCardForDetail(null);
            setPreSelectedCardForRequest(card);
            setIsNewRequestModalOpen(true);
          }}
        />
      )}

      {/* Status Transition Modal (Staff only) */}
      {!isCustomer && selectedCardForStatus && (
        <StatusChangeModal
          card={selectedCardForStatus}
          isOpen={!!selectedCardForStatus}
          onClose={() => setSelectedCardForStatus(null)}
          onSuccess={(updated) => {
            if (selectedCardForDetail && selectedCardForDetail.id === updated.id) {
              setSelectedCardForDetail(updated);
            }
          }}
        />
      )}

      {/* Issue New Card Modal (Staff only) */}
      {!isCustomer && isNewCardModalOpen && (
        <NewCardModal
          isOpen={isNewCardModalOpen}
          onClose={() => setIsNewCardModalOpen(false)}
          onCardCreated={(newCard) => {
            setSelectedCardForDetail(newCard);
          }}
        />
      )}

      {/* New Service Request Modal (Accessible to both Customer & Maker) */}
      {isNewRequestModalOpen && (
        <NewRequestModal
          isOpen={isNewRequestModalOpen}
          onClose={() => {
            setIsNewRequestModalOpen(false);
            setPreSelectedCardForRequest(null);
          }}
          preSelectedCard={preSelectedCardForRequest}
        />
      )}

      {/* Printable Report Modal (Staff only) */}
      {!isCustomer && isPrintModalOpen && (
        <PrintReportModal
          isOpen={isPrintModalOpen}
          onClose={() => setIsPrintModalOpen(false)}
        />
      )}

      {/* Minimalist Toast Notifications */}
      <div aria-live="polite" className="fixed bottom-4 left-4 right-4 sm:left-auto z-50 flex flex-col gap-2 max-w-sm sm:w-full pointer-events-none">
        {toasts.map(toast => (
          <div
            key={toast.id}
            className={`pointer-events-auto p-3 rounded-lg shadow-md border flex items-start gap-2.5 text-xs bg-white ${
              toast.type === 'success' ? 'border-emerald-200 text-slate-800' :
              toast.type === 'error' ? 'border-rose-200 text-slate-800' :
              toast.type === 'warning' ? 'border-amber-200 text-slate-800' :
              'border-slate-200 text-slate-800'
            }`}
          >
            <span className={`w-2 h-2 rounded-full mt-1 flex-shrink-0 ${
              toast.type === 'success' ? 'bg-emerald-500' :
              toast.type === 'error' ? 'bg-rose-500' :
              toast.type === 'warning' ? 'bg-amber-400' : 'bg-blue-500'
            }`} />

            <div className="flex-1">
              <p className="font-semibold text-slate-900 leading-tight">{toast.title}</p>
              <p className="text-slate-500 mt-0.5 leading-tight">{toast.message}</p>
            </div>

            <button
              onClick={() => removeToast(toast.id)}
              className="p-0.5 rounded text-slate-400 hover:text-slate-600"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>

    </div>
  );
};

export const App: React.FC = () => {
  return <AppContent />;
};

export default App;
