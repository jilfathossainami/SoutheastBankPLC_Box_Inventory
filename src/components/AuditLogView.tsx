import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Search, Download } from 'lucide-react';

export const AuditLogView: React.FC = () => {
  const { auditLogs, cards, t } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedReason, setSelectedReason] = useState<string>('ALL');

  const filteredLogs = auditLogs.filter(log => {
    if (selectedReason !== 'ALL' && log.reasonCode !== selectedReason) {
      return false;
    }

    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      const card = cards.find(c => c.id === log.cardId);
      const cardMatch = card?.cardNoMasked.toLowerCase().includes(q) || false;
      const descMatch = log.reasonDescription.toLowerCase().includes(q);
      const userMatch = log.changedByUserName.toLowerCase().includes(q);
      const idMatch = log.cardId.toLowerCase().includes(q) || log.id.toLowerCase().includes(q);

      if (!cardMatch && !descMatch && !userMatch && !idMatch) {
        return false;
      }
    }

    return true;
  });

  const handleExportCSV = () => {
    const headers = [
      'Log ID',
      'Card ID',
      'Previous Status',
      'New Status',
      'Reason Code',
      'Officer Name',
      'Officer Role',
      'Timestamp',
      'Remarks',
    ];

    const rows = filteredLogs.map(l => [
      l.id,
      l.cardId,
      l.oldStatus,
      l.newStatus,
      l.reasonCode,
      `"${l.changedByUserName}"`,
      l.changedByUserRole,
      l.changedAt,
      `"${l.reasonDescription.replace(/"/g, '""')}"`,
    ].join(','));

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `southeast_bank_audit_log_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-4">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold text-slate-900 tracking-tight">
            {t.auditTrail}
          </h1>
          <p className="text-xs text-slate-500">
            Chronological audit log of all card state transitions, limit adjustments, and operator actions.
          </p>
        </div>

        <button
          onClick={handleExportCSV}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-medium transition self-start sm:self-auto"
        >
          <Download className="w-3.5 h-3.5 text-slate-500" />
          <span>Export Audit Log</span>
        </button>
      </div>

      {/* Filter and Search */}
      <div className="p-3 rounded-xl bg-white border border-slate-200 flex flex-col sm:flex-row items-center gap-2">
        <div className="relative flex-1 w-full">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by officer name, card number, or remarks..."
            className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-900 outline-none focus:border-slate-400"
          />
        </div>

        <select
          value={selectedReason}
          onChange={(e) => setSelectedReason(e.target.value)}
          className="w-full sm:w-auto px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-700 bg-white outline-none"
        >
          <option value="ALL">All Reasons</option>
          <option value="LOST">Lost</option>
          <option value="STOLEN">Stolen</option>
          <option value="SUSPECTED_FRAUD">Suspected Fraud</option>
          <option value="CUSTOMER_REQUEST">Customer Request</option>
          <option value="ROUTINE_ACTIVATION">Routine Activation</option>
          <option value="EXPIRED_REPLACEMENT">Expired Replacement</option>
          <option value="ADMINISTRATIVE_BLOCK">Administrative Block</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="responsive-table w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-4">Timestamp</th>
                <th className="py-2.5 px-4">Card Ref</th>
                <th className="py-2.5 px-4">Transition</th>
                <th className="py-2.5 px-4">Reason</th>
                <th className="py-2.5 px-4">Officer</th>
                <th className="py-2.5 px-4">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-400">
                    No audit records matching criteria.
                  </td>
                </tr>
              ) : (
                filteredLogs.map(log => {
                  const card = cards.find(c => c.id === log.cardId);
                  return (
                    <tr key={log.id} className="hover:bg-slate-50">
                      
                      <td className="py-2.5 px-4 whitespace-nowrap font-mono text-slate-500">
                        {new Date(log.changedAt).toLocaleString()}
                      </td>

                      <td className="py-2.5 px-4 font-mono font-medium text-slate-900 whitespace-nowrap">
                        {card ? card.cardNoMasked : log.cardId}
                      </td>

                      <td className="py-2.5 px-4 whitespace-nowrap font-mono font-medium text-slate-800">
                        {log.oldStatus} ➔ {log.newStatus}
                      </td>

                      <td className="py-2.5 px-4 whitespace-nowrap text-slate-600">
                        {log.reasonCode}
                      </td>

                      <td className="py-2.5 px-4">
                        <span className="font-medium text-slate-900 block">{log.changedByUserName}</span>
                        <span className="text-[10px] text-slate-400">{log.changedByUserRole.replace('_', ' ')}</span>
                      </td>

                      <td className="py-2.5 px-4 text-slate-600 max-w-sm truncate">
                        {log.reasonDescription}
                      </td>

                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
