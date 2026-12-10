import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { StorageService } from '../services/storageService';
import { VaultInventoryItem, InventoryItemType, InventoryItemStatus } from '../types';
import { 
  Archive, 
  Search, 
  Plus, 
  CheckCircle2, 
  Package, 
  BookOpen, 
  CreditCard, 
  UserCheck, 
  X, 
  Clock, 
  MapPin, 
  Phone,
  FileCheck,
  AlertTriangle,
  FolderOpen
} from 'lucide-react';

export const VaultInventoryView: React.FC = () => {
  const { vaultItems, customers, accounts, currentUser, refreshData, showToast, deliverVaultItem, addVaultItem } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [selectedBoxFilter, setSelectedBoxFilter] = useState<string>('ALL');

  // Modals
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [selectedItemForDelivery, setSelectedItemForDelivery] = useState<VaultInventoryItem | null>(null);

  // Delivery Modal State
  const [verificationMethod, setVerificationMethod] = useState<'SELF_NID' | 'SELF_BIOMETRIC' | 'NOMINEE_AUTH_LETTER'>('SELF_NID');
  const [deliveryNotes, setDeliveryNotes] = useState('');

  // Inward Assignment Modal State
  const [newItemType, setNewItemType] = useState<InventoryItemType>('DEBIT_CARD');
  const [targetAccountNo, setTargetAccountNo] = useState(accounts[0]?.accountNo || '1110002345678');
  const [vaultRoom, setVaultRoom] = useState('Main Strong Room 1');
  const [lockerOrCabinet, setLockerOrCabinet] = useState('Locker B');
  const [shelfNo, setShelfNo] = useState('Shelf 2');
  const [boxNo, setBoxNo] = useState('Box #06 (Cards A-M)');
  const [slotOrEnvelopeNo, setSlotOrEnvelopeNo] = useState('Slot 25');
  const [consignmentAwb, setConsignmentAwb] = useState('SA-PARCEL-89940');
  const [chequeStart, setChequeStart] = useState('SB-7719001');
  const [chequeEnd, setChequeEnd] = useState('SB-7719025');

  // Distinct physical boxes in vault
  const uniqueBoxes = useMemo(() => {
    const set = new Set<string>();
    vaultItems.forEach(i => set.add(i.location.boxNo));
    return Array.from(set);
  }, [vaultItems]);

  // Search by Account, Phone, or Name
  const filteredItems = useMemo(() => {
    return vaultItems.filter(item => {
      if (selectedType !== 'ALL' && item.itemType !== selectedType) return false;
      if (selectedStatus !== 'ALL' && item.status !== selectedStatus) return false;
      if (selectedBoxFilter !== 'ALL' && item.location.boxNo !== selectedBoxFilter) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const accMatch = item.accountNo.toLowerCase().includes(q);
        const phoneMatch = item.customerPhone.toLowerCase().includes(q);
        const nameMatch = item.customerName.toLowerCase().includes(q);
        const nidMatch = item.customerNid.toLowerCase().includes(q);
        const boxMatch = item.location.boxNo.toLowerCase().includes(q);
        const cardMatch = item.cardNoMasked?.toLowerCase().includes(q) || false;
        if (!accMatch && !phoneMatch && !nameMatch && !nidMatch && !boxMatch && !cardMatch) {
          return false;
        }
      }

      return true;
    });
  }, [vaultItems, selectedType, selectedStatus, selectedBoxFilter, searchQuery]);

  // Handle Delivery Submission
  const handleConfirmDelivery = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItemForDelivery) return;

    deliverVaultItem(
      selectedItemForDelivery.id,
      verificationMethod,
      deliveryNotes || `Physical handover verified via ${verificationMethod} by ${currentUser.name}`
    );

    setSelectedItemForDelivery(null);
    setDeliveryNotes('');
  };

  // Handle Inward Box Assignment
  const handleAssignItem = (e: React.FormEvent) => {
    e.preventDefault();
    const account = accounts.find(a => a.accountNo === targetAccountNo);
    const customer = account ? customers.find(c => c.id === account.customerId) : customers[0];

    if (!customer) {
      showToast('error', 'Customer Not Found', 'Could not locate customer for this account number.');
      return;
    }

    const newItem: VaultInventoryItem = {
      id: `INV-${Date.now().toString().slice(-4)}`,
      itemType: newItemType,
      accountNo: targetAccountNo,
      customerName: customer.name.toUpperCase(),
      customerPhone: customer.phone,
      customerNid: customer.nid,
      branchId: 'BR-001',
      receivedFromCpcDate: new Date().toISOString().split('T')[0],
      location: {
        vaultRoom,
        lockerOrCabinet,
        shelfNo,
        boxNo,
        slotOrEnvelopeNo,
      },
      status: 'IN_VAULT',
      consignmentAwb,
      cardNoMasked: newItemType.includes('CARD') ? `4532 •••• •••• ${Math.floor(1000 + Math.random() * 9000)}` : undefined,
      chequeBookDetails: newItemType.includes('CHEQUE') ? {
        startLeafNo: chequeStart,
        endLeafNo: chequeEnd,
        leafCount: newItemType === 'CHEQUE_BOOK_50L' ? 50 : 25,
        series: 'SB-SB',
      } : undefined,
    };

    addVaultItem(newItem);
    setIsAssignModalOpen(false);
  };

  const inVaultCount = vaultItems.filter(i => i.status === 'IN_VAULT').length;
  const deliveredCount = vaultItems.filter(i => i.status === 'DELIVERED_TO_CUSTOMER').length;

  return (
    <div className="space-y-4">
      
      {/* Title & Custodian Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-semibold text-slate-900 tracking-tight">
              Box, Card & Checkbook Issue Inventory
            </h1>
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
              Storage location list
            </span>
          </div>
          <p className="text-sm text-slate-600">
            Find stored cards and cheque books by customer name, phone, or account number.
          </p>
        </div>

        <button
          onClick={() => setIsAssignModalOpen(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#006747] hover:bg-[#005238] text-white text-xs font-medium transition self-start sm:self-auto shadow-xs"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Record an item received</span>
        </button>
      </div>

      {/* Counter Quick Search Bar (Prominent retrieval by Phone or Account) */}
      <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs space-y-2.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-900 flex items-center gap-1.5">
            <Search className="w-4 h-4 text-[#006747]" />
            <span>Find a stored item by phone or account number</span>
          </span>
          <span className="text-[11px] text-slate-400">
            e.g. Try searching <code className="bg-slate-100 px-1 py-0.2 rounded font-mono text-slate-700">01712-345678</code> or <code className="bg-slate-100 px-1 py-0.2 rounded font-mono text-slate-700">1110002345678</code>
          </span>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-2">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Type customer phone number, bank account number, NID, or box number..."
              className="w-full pl-9 pr-8 py-2 rounded-lg border border-slate-300 text-xs text-slate-900 font-medium outline-none focus:border-[#006747] focus:ring-1 focus:ring-[#006747]"
              autoFocus
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto text-xs">
            {/* Filter by Item Type */}
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="px-2.5 py-2 rounded-lg border border-slate-200 text-slate-700 bg-white outline-none"
            >
              <option value="ALL">All Items</option>
              <option value="DEBIT_CARD">Debit Cards</option>
              <option value="CREDIT_CARD">Credit Cards</option>
              <option value="CHEQUE_BOOK_25L">Chequebook (25 Leaves)</option>
              <option value="CHEQUE_BOOK_50L">Chequebook (50 Leaves)</option>
            </select>

            {/* Filter by Status */}
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="px-2.5 py-2 rounded-lg border border-slate-200 text-slate-700 bg-white outline-none"
            >
              <option value="ALL">All Statuses</option>
              <option value="IN_VAULT">In Vault (Awaiting Collection)</option>
              <option value="DELIVERED_TO_CUSTOMER">Delivered to Customer</option>
            </select>

            {/* Filter by Physical Box */}
            <select
              value={selectedBoxFilter}
              onChange={(e) => setSelectedBoxFilter(e.target.value)}
              className="px-2.5 py-2 rounded-lg border border-slate-200 text-slate-700 bg-white outline-none"
            >
              <option value="ALL">All Physical Boxes</option>
              {uniqueBoxes.map(b => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Visual Box Storage Cards (Quick Box Filter) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {uniqueBoxes.map(boxName => {
          const countInBox = vaultItems.filter(i => i.location.boxNo === boxName && i.status === 'IN_VAULT').length;
          const isSelected = selectedBoxFilter === boxName;
          return (
            <div
              key={boxName}
              onClick={() => setSelectedBoxFilter(isSelected ? 'ALL' : boxName)}
              className={`p-3 rounded-xl border cursor-pointer transition flex items-center justify-between ${
                isSelected
                  ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                  : 'bg-white border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Archive className={`w-4 h-4 ${isSelected ? 'text-emerald-400' : 'text-[#006747]'}`} />
                <div>
                  <span className="font-semibold text-xs block leading-tight truncate max-w-[140px]">
                    {boxName}
                  </span>
                  <span className={`text-[10px] block leading-tight ${isSelected ? 'text-slate-300' : 'text-slate-400'}`}>
                    {countInBox} items inside
                  </span>
                </div>
              </div>
              <span className={`text-xs font-mono font-bold px-1.5 py-0.5 rounded ${
                isSelected ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-700'
              }`}>
                {countInBox}
              </span>
            </div>
          );
        })}
      </div>

      {/* Inventory Search Results Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="p-3 border-b border-slate-100 flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-800">
            Physical Inventory Log ({filteredItems.length} records found)
          </span>
          <span className="text-slate-400">
            Vault In-Stock: <strong>{inVaultCount}</strong> • Delivered: <strong>{deliveredCount}</strong>
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="responsive-table w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-4">Item Type</th>
                <th className="py-2.5 px-4">Cardholder / Account Holder</th>
                <th className="py-2.5 px-4">Account & Phone</th>
                <th className="py-2.5 px-4 font-semibold text-slate-900 bg-emerald-50/60">
                  Exact Physical Box Location
                </th>
                <th className="py-2.5 px-4">Arrival Date</th>
                <th className="py-2.5 px-4 text-center">Status</th>
                <th className="py-2.5 px-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    No physical card or chequebook found matching "{searchQuery}".
                  </td>
                </tr>
              ) : (
                filteredItems.map(item => {
                  const isInVault = item.status === 'IN_VAULT';
                  return (
                    <tr key={item.id} className="hover:bg-slate-50 transition">
                      
                      {/* Item Type & Ref */}
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          {item.itemType.includes('CARD') ? (
                            <CreditCard className="w-4 h-4 text-[#006747] flex-shrink-0" />
                          ) : (
                            <BookOpen className="w-4 h-4 text-blue-600 flex-shrink-0" />
                          )}
                          <div>
                            <span className="font-medium text-slate-900 block leading-tight">
                              {item.itemType === 'DEBIT_CARD' ? 'Debit Card' :
                               item.itemType === 'CREDIT_CARD' ? 'Credit Card' :
                               `MICR Cheque (${item.chequeBookDetails?.leafCount || 25} Leaves)`}
                            </span>
                            <span className="font-mono text-[10px] text-slate-400">
                              {item.cardNoMasked || `${item.chequeBookDetails?.startLeafNo} - ${item.chequeBookDetails?.endLeafNo}`}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Customer Profile */}
                      <td className="py-3 px-4 font-medium text-slate-800 whitespace-nowrap">
                        <span>{item.customerName}</span>
                        <span className="text-[10px] text-slate-400 block font-mono">
                          NID: {item.customerNid}
                        </span>
                      </td>

                      {/* Account & Phone */}
                      <td className="py-3 px-4 font-mono text-slate-600 whitespace-nowrap">
                        <span className="text-slate-900 font-semibold block">{item.accountNo}</span>
                        <span className="text-[11px] text-slate-500 font-sans flex items-center gap-1">
                          <Phone className="w-3 h-3 text-slate-400" />
                          {item.customerPhone}
                        </span>
                      </td>

                      {/* Physical Location in Vault - Highlighted */}
                      <td className="py-3 px-4 bg-emerald-50/40 border-l border-r border-emerald-100">
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-1 text-slate-900 font-bold">
                            <Archive className="w-3.5 h-3.5 text-[#006747]" />
                            <span>{item.location.boxNo}</span>
                            <span className="text-emerald-700 bg-white px-1.5 py-0.2 rounded border border-emerald-300 font-mono text-[10px]">
                              {item.location.slotOrEnvelopeNo}
                            </span>
                          </div>
                          <span className="text-[10px] text-slate-500 block">
                            {item.location.vaultRoom} ➔ {item.location.lockerOrCabinet} ({item.location.shelfNo})
                          </span>
                        </div>
                      </td>

                      {/* Arrival Date */}
                      <td className="py-3 px-4 font-mono text-slate-500 whitespace-nowrap">
                        {item.receivedFromCpcDate}
                        {item.consignmentAwb && (
                          <span className="text-[9px] text-slate-400 block">
                            AWB: {item.consignmentAwb}
                          </span>
                        )}
                      </td>

                      {/* Status */}
                      <td className="py-3 px-4 text-center whitespace-nowrap">
                        <span className={`text-[10px] px-2 py-0.5 rounded font-medium ${
                          isInVault
                            ? 'bg-amber-50 text-amber-800 border border-amber-200'
                            : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                        }`}>
                          {isInVault ? 'In Vault Box' : 'Handed Over'}
                        </span>
                      </td>

                      {/* Handover Action */}
                      <td className="py-3 px-4 text-center whitespace-nowrap">
                        {isInVault ? (
                          <button
                            onClick={() => setSelectedItemForDelivery(item)}
                            className="px-2.5 py-1 rounded bg-[#006747] hover:bg-[#005238] text-white font-medium text-xs transition shadow-2xs"
                          >
                            Handover to Customer
                          </button>
                        ) : (
                          <div className="text-[10px] text-slate-400">
                            Delivered: {item.deliveredAt ? new Date(item.deliveredAt).toLocaleDateString() : 'Yes'}
                          </div>
                        )}
                      </td>

                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Handover & Delivery Verification Modal */}
      {selectedItemForDelivery && (
        <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center overflow-y-auto p-2 sm:p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-xl max-w-md w-full max-h-[calc(100dvh-1rem)] p-4 sm:p-5 border border-slate-200 shadow-xl space-y-4 text-xs overflow-y-auto my-auto">
            
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <div>
                <h3 className="font-semibold text-sm text-slate-900">
                  Customer Handover Verification
                </h3>
                <p className="text-[11px] text-slate-400">
                  Physical item retrieval from {selectedItemForDelivery.location.boxNo}
                </p>
              </div>
              <button
                onClick={() => setSelectedItemForDelivery(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Retrieval Banner */}
            <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-slate-800 space-y-1">
              <span className="text-[10px] font-semibold text-emerald-800 uppercase tracking-wider block">
                Physical Storage Location:
              </span>
              <p className="font-bold text-slate-900 font-mono text-sm">
                {selectedItemForDelivery.location.boxNo} • {selectedItemForDelivery.location.slotOrEnvelopeNo}
              </p>
              <p className="text-[11px] text-slate-600">
                {selectedItemForDelivery.location.vaultRoom} ➔ {selectedItemForDelivery.location.lockerOrCabinet} ({selectedItemForDelivery.location.shelfNo})
              </p>
            </div>

            {/* Cardholder Information */}
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-100 space-y-1 text-slate-700">
              <p><strong>Customer:</strong> {selectedItemForDelivery.customerName}</p>
              <p><strong>Account:</strong> {selectedItemForDelivery.accountNo}</p>
              <p><strong>Phone:</strong> {selectedItemForDelivery.customerPhone}</p>
              <p><strong>NID:</strong> {selectedItemForDelivery.customerNid}</p>
            </div>

            <form onSubmit={handleConfirmDelivery} className="space-y-3">
              <div className="space-y-1">
                <label className="text-slate-700 font-medium block">
                  Identity Verification Method *
                </label>
                <select
                  value={verificationMethod}
                  onChange={(e) => setVerificationMethod(e.target.value as any)}
                  className="w-full p-2 rounded-lg border border-slate-200 bg-white text-slate-900 outline-none"
                >
                  <option value="SELF_NID">Customer In Person (Physical NID Verified)</option>
                  <option value="SELF_BIOMETRIC">Customer In Person (Biometric Fingerprint Match)</option>
                  <option value="NOMINEE_AUTH_LETTER">Authorized Nominee (Signed Authorization Letter & NID)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-slate-700 font-medium block">
                  Handover Notes / Slip Serial
                </label>
                <input
                  type="text"
                  value={deliveryNotes}
                  onChange={(e) => setDeliveryNotes(e.target.value)}
                  placeholder="e.g. Signature verified against specimen card. Token slip #410."
                  className="w-full p-2 rounded-lg border border-slate-200 text-slate-900 outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setSelectedItemForDelivery(null)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-[#006747] hover:bg-[#005238] text-white font-medium"
                >
                  Confirm Handover & Deliver
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

      {/* Inward Consignment Placement Modal (File into Box) */}
      {isAssignModalOpen && (
        <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-2 sm:p-4 bg-slate-900/40 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-xl max-w-lg w-full max-h-[calc(100dvh-1rem)] p-4 sm:p-5 border border-slate-200 shadow-xl space-y-4 text-xs overflow-y-auto my-auto">
            
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <div>
                <h3 className="font-semibold text-sm text-slate-900">
                  Receive & Assign to Physical Box
                </h3>
                <p className="text-[11px] text-slate-400">
                  File inward cards and chequebooks arriving from Southeast Bank CPC into branch vault boxes.
                </p>
              </div>
              <button
                onClick={() => setIsAssignModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAssignItem} className="space-y-3.5">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-slate-700 font-medium block">Item Type *</label>
                  <select
                    value={newItemType}
                    onChange={(e) => setNewItemType(e.target.value as any)}
                    className="w-full p-2 rounded-lg border border-slate-200 bg-white text-slate-900 outline-none"
                  >
                    <option value="DEBIT_CARD">Debit Card</option>
                    <option value="CREDIT_CARD">Credit Card</option>
                    <option value="CHEQUE_BOOK_25L">Chequebook (25 Leaves)</option>
                    <option value="CHEQUE_BOOK_50L">Chequebook (50 Leaves)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-slate-700 font-medium block">Customer Account No *</label>
                  <select
                    value={targetAccountNo}
                    onChange={(e) => setTargetAccountNo(e.target.value)}
                    className="w-full p-2 rounded-lg border border-slate-200 bg-white font-mono text-slate-900 outline-none"
                  >
                    {accounts.map(a => (
                      <option key={a.id} value={a.accountNo}>
                        {a.accountNo} ({customers.find(c => c.id === a.customerId)?.name || a.accountType})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Physical Storage Coordinates */}
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-2.5">
                <span className="font-semibold text-slate-800 block text-[11px]">
                  Physical Storage Coordinates (Where it will be stored)
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="text-slate-500 block text-[10px]">Vault Room</label>
                    <select
                      value={vaultRoom}
                      onChange={(e) => setVaultRoom(e.target.value)}
                      className="w-full p-1.5 rounded border border-slate-200 bg-white text-slate-800 text-xs"
                    >
                      <option value="Main Strong Room 1">Main Strong Room 1</option>
                      <option value="Strong Room 2">Strong Room 2</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-slate-500 block text-[10px]">Locker / Cabinet</label>
                    <select
                      value={lockerOrCabinet}
                      onChange={(e) => setLockerOrCabinet(e.target.value)}
                      className="w-full p-1.5 rounded border border-slate-200 bg-white text-slate-800 text-xs"
                    >
                      <option value="Locker A">Locker A</option>
                      <option value="Locker B">Locker B</option>
                      <option value="Locker C">Locker C</option>
                      <option value="Locker D">Locker D</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-slate-500 block text-[10px]">Shelf Number</label>
                    <select
                      value={shelfNo}
                      onChange={(e) => setShelfNo(e.target.value)}
                      className="w-full p-1.5 rounded border border-slate-200 bg-white text-slate-800 text-xs"
                    >
                      <option value="Shelf 1">Shelf 1</option>
                      <option value="Shelf 2">Shelf 2</option>
                      <option value="Shelf 3">Shelf 3</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-slate-500 block text-[10px]">Storage Box Number *</label>
                    <input
                      type="text"
                      value={boxNo}
                      onChange={(e) => setBoxNo(e.target.value)}
                      placeholder="e.g. Box #06 (Cards A-M)"
                      className="w-full p-1.5 rounded border border-slate-200 text-slate-800 text-xs"
                      required
                    />
                  </div>

                  <div className="col-span-2">
                    <label className="text-slate-500 block text-[10px]">Slot / Envelope Serial No. *</label>
                    <input
                      type="text"
                      value={slotOrEnvelopeNo}
                      onChange={(e) => setSlotOrEnvelopeNo(e.target.value)}
                      placeholder="e.g. Slot 25 / Env #104"
                      className="w-full p-1.5 rounded border border-slate-200 text-slate-800 text-xs"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Courier tracking */}
              <div className="space-y-1">
                <label className="text-slate-700 font-medium block">
                  CPC Consignment Courier AWB Tracking No.
                </label>
                <input
                  type="text"
                  value={consignmentAwb}
                  onChange={(e) => setConsignmentAwb(e.target.value)}
                  placeholder="e.g. SA-PARCEL-89940"
                  className="w-full p-2 rounded-lg border border-slate-200 text-slate-900 font-mono text-xs"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAssignModalOpen(false)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-[#006747] hover:bg-[#005238] text-white font-medium"
                >
                  Save into Physical Box
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
};
