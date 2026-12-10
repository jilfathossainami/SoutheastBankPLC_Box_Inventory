import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { UserRole } from '../types';
import { 
  Building2, 
  Users, 
  Phone, 
  CreditCard,
  UserCheck,
  UserX,
  UserPlus,
  Trash2
} from 'lucide-react';

export const BranchesUsersView: React.FC = () => {
  const { branches, users, cards, currentUser, createOfficer, setOfficerAccessStatus, removeOfficer, createBranch } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [employeeId, setEmployeeId] = useState('');
  const [designation, setDesignation] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<Exclude<UserRole, 'ADMIN' | 'CUSTOMER'>>('OFFICER_MAKER');
  const [branchId, setBranchId] = useState('');
  const [password, setPassword] = useState('');
  const [branchName, setBranchName] = useState('');
  const [branchDistrict, setBranchDistrict] = useState('');
  const [branchCode, setBranchCode] = useState('');
  const [branchPhone, setBranchPhone] = useState('');

  const staffUsers = users.filter(u => u.role !== 'CUSTOMER' && u.accessStatus !== 'REMOVED');
  const canManageAccess = currentUser.role === 'ADMIN';

  const handleCreateOfficer = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const created = createOfficer({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      username: email.trim().toLowerCase(),
      employeeId: employeeId.trim() || undefined,
      designation: designation.trim(),
      phone: phone.trim() || undefined,
      role,
      branchId,
      password,
    });
    if (created) {
      setName('');
      setEmail('');
      setEmployeeId('');
      setDesignation('');
      setPhone('');
      setRole('OFFICER_MAKER');
      setBranchId('');
      setPassword('');
    }
  };

  const handleRemoveOfficer = (userId: string, officerName: string) => {
    if (confirm(`Remove ${officerName}'s staff account? They will no longer be able to sign in.`)) {
      removeOfficer(userId);
    }
  };

  const handleCreateBranch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const created = createBranch({
      name: branchName,
      district: branchDistrict,
      code: branchCode,
      phone: branchPhone,
    });
    if (created) {
      setBranchName('');
      setBranchDistrict('');
      setBranchCode('');
      setBranchPhone('');
    }
  };

  return (
    <div className="space-y-4">
      
      {/* Title */}
      <div>
        <h1 className="text-lg font-semibold text-slate-900 tracking-tight">
          Branches & Operations Officers
        </h1>
        <p className="text-xs text-slate-500">
          Southeast Bank PLC branch routing network and authorized card division personnel.
        </p>
      </div>

      {/* Branch Directory Grid */}
      <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-3">
        <div className="flex items-center justify-between">
          <span className="font-semibold text-xs text-slate-900">
            Authorized Card Issuing Branches ({branches.length})
          </span>
          <span className="text-[11px] text-slate-400">CBS Routing Network</span>
        </div>

        {canManageAccess && (
          <form onSubmit={handleCreateBranch} className="grid grid-cols-1 gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3 sm:grid-cols-2 lg:grid-cols-5">
            <label className="space-y-1 text-[11px] font-medium text-slate-700">
              Branch name *
              <input required value={branchName} onChange={event => setBranchName(event.target.value)} className="w-full rounded-lg border border-slate-200 bg-white p-2 text-xs" />
            </label>
            <label className="space-y-1 text-[11px] font-medium text-slate-700">
              District *
              <input required value={branchDistrict} onChange={event => setBranchDistrict(event.target.value)} className="w-full rounded-lg border border-slate-200 bg-white p-2 text-xs" />
            </label>
            <label className="space-y-1 text-[11px] font-medium text-slate-700">
              Branch code *
              <input required value={branchCode} onChange={event => setBranchCode(event.target.value)} className="w-full rounded-lg border border-slate-200 bg-white p-2 text-xs" />
            </label>
            <label className="space-y-1 text-[11px] font-medium text-slate-700">
              Phone *
              <input required type="tel" value={branchPhone} onChange={event => setBranchPhone(event.target.value)} className="w-full rounded-lg border border-slate-200 bg-white p-2 text-xs" />
            </label>
            <div className="flex items-end">
              <button type="submit" className="inline-flex min-h-9 w-full items-center justify-center gap-2 rounded-lg bg-[#006747] px-3 py-2 text-xs font-medium text-white hover:bg-[#005238]">
                <Building2 className="h-4 w-4" />
                Add branch
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          {branches.map(b => {
            const branchCards = cards.filter(c => c.branchId === b.id).length;
            return (
              <div key={b.id} className="p-3 rounded-lg border border-slate-200 bg-slate-50/50 space-y-2">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="font-semibold text-slate-900 block">{b.name}</span>
                    <span className="text-[10px] text-slate-400">Branch Code: {b.code}</span>
                  </div>
                  <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-emerald-50 text-emerald-700 font-semibold">
                    {b.district}
                  </span>
                </div>

                <div className="pt-1 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                  <div className="flex items-center gap-1">
                    <CreditCard className="w-3 h-3 text-slate-400" />
                    <span>{branchCards} Cards</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Phone className="w-3 h-3 text-slate-400" />
                    <span className="font-mono text-[10px]">{b.phone.split(' ')[2] || b.phone}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {canManageAccess && (
      <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-3">
        <h2 className="font-semibold text-xs text-slate-900">
          Authorized Card Division Officers (Maker-Checker Matrix)
        </h2>
        {canManageAccess && (
          <p className="text-[11px] text-slate-500">
            New staff accounts remain pending until approved. You can also suspend, reactivate, or remove accounts.
          </p>
        )}

        {canManageAccess && (
          <form onSubmit={handleCreateOfficer} className="grid grid-cols-1 gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3 sm:grid-cols-2 lg:grid-cols-4">
            <label className="space-y-1 text-[11px] font-medium text-slate-700">
              Officer name *
              <input required value={name} onChange={event => setName(event.target.value)} className="w-full rounded-lg border border-slate-200 bg-white p-2 text-xs" />
            </label>
            <label className="space-y-1 text-[11px] font-medium text-slate-700">
              Official email *
              <input required type="email" value={email} onChange={event => setEmail(event.target.value)} className="w-full rounded-lg border border-slate-200 bg-white p-2 text-xs" />
            </label>
            <label className="space-y-1 text-[11px] font-medium text-slate-700">
              Employee ID
              <input value={employeeId} onChange={event => setEmployeeId(event.target.value)} className="w-full rounded-lg border border-slate-200 bg-white p-2 text-xs" />
            </label>
            <label className="space-y-1 text-[11px] font-medium text-slate-700">
              Designation *
              <input required value={designation} onChange={event => setDesignation(event.target.value)} className="w-full rounded-lg border border-slate-200 bg-white p-2 text-xs" />
            </label>
            <label className="space-y-1 text-[11px] font-medium text-slate-700">
              Role *
              <select value={role} onChange={event => setRole(event.target.value as Exclude<UserRole, 'ADMIN' | 'CUSTOMER'>)} className="w-full rounded-lg border border-slate-200 bg-white p-2 text-xs">
                <option value="OFFICER_MAKER">Officer Maker</option>
                <option value="OFFICER_CHECKER">Officer Checker</option>
                <option value="VAULT_CUSTODIAN">Vault Custodian</option>
              </select>
            </label>
            <label className="space-y-1 text-[11px] font-medium text-slate-700">
              Branch *
              <select required value={branchId} onChange={event => setBranchId(event.target.value)} className="w-full rounded-lg border border-slate-200 bg-white p-2 text-xs">
                <option value="" disabled>Select branch</option>
                {branches.map(branch => <option key={branch.id} value={branch.id}>{branch.name}</option>)}
              </select>
            </label>
            <label className="space-y-1 text-[11px] font-medium text-slate-700">
              Temporary password *
              <input required type="password" minLength={8} autoComplete="new-password" value={password} onChange={event => setPassword(event.target.value)} className="w-full rounded-lg border border-slate-200 bg-white p-2 text-xs" />
            </label>
            <label className="space-y-1 text-[11px] font-medium text-slate-700">
              Phone
              <input type="tel" value={phone} onChange={event => setPhone(event.target.value)} className="w-full rounded-lg border border-slate-200 bg-white p-2 text-xs" />
            </label>
            <div className="sm:col-span-2 lg:col-span-4">
              <button type="submit" className="inline-flex min-h-9 items-center justify-center gap-2 rounded-lg bg-[#006747] px-3 py-2 text-xs font-medium text-white hover:bg-[#005238]">
                <UserPlus className="h-4 w-4" />
                Create officer account (pending approval)
              </button>
            </div>
          </form>
        )}

        <div className="border border-slate-200 rounded-lg overflow-x-auto">
          <table className="responsive-table w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-4">Officer Name</th>
                <th className="py-2.5 px-4">Official Email</th>
                <th className="py-2.5 px-4">Role & Authority</th>
                <th className="py-2.5 px-4">Designation</th>
                <th className="py-2.5 px-4 text-center">Dual-Control Rights</th>
                <th className="py-2.5 px-4 text-center">Sign-In Access</th>
                {canManageAccess && <th className="py-2.5 px-4 text-center">Manage</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {staffUsers.map(u => (
                <tr key={u.id} className="hover:bg-slate-50">
                  <td className="py-3 px-4 font-medium text-slate-900">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-slate-200 text-slate-700 font-semibold text-[10px] flex items-center justify-center">
                        {u.name.charAt(0)}
                      </div>
                      <span>{u.name}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-500">
                    {u.email}
                  </td>
                  <td className="py-3 px-4">
                    <span className={`text-[10px] px-2 py-0.5 rounded font-semibold ${
                      u.role === 'ADMIN' ? 'bg-purple-50 text-purple-700 border border-purple-200' :
                      u.role === 'OFFICER_CHECKER' ? 'bg-blue-50 text-blue-700 border border-blue-200' :
                      'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    }`}>
                      {u.role.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-slate-600">
                    {u.designation}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span className="text-[11px] font-medium text-slate-700">
                      {u.role === 'ADMIN' ? 'Full Authority' :
                       u.role === 'OFFICER_CHECKER' ? 'Checker (Authorize / Reject)' :
                       u.role === 'VAULT_CUSTODIAN' ? 'Vault Custodian' :
                       'Maker (Initiate & Submit)'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-center">
                    {u.role === 'ADMIN' ? (
                      <span className="text-[10px] font-semibold text-emerald-700">SVP</span>
                    ) : (
                      <div className="flex items-center justify-center gap-2">
                        <span className={`text-[10px] font-semibold ${
                          u.accessStatus === 'ACTIVE' ? 'text-emerald-700' :
                          u.accessStatus === 'SUSPENDED' ? 'text-rose-700' : 'text-amber-700'
                        }`}>
                          {u.accessStatus === 'ACTIVE' ? 'Enabled' :
                           u.accessStatus === 'SUSPENDED' ? 'Suspended' : 'Pending SVP'}
                        </span>
                      </div>
                    )}
                  </td>
                  {canManageAccess && (
                    <td className="py-3 px-4 text-center">
                      {u.role !== 'ADMIN' && (
                        <div className="flex items-center justify-center gap-2">
                          {u.accessStatus !== 'PENDING' && (
                          <button
                            type="button"
                            onClick={() => setOfficerAccessStatus(
                              u.id,
                              u.accessStatus === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE',
                            )}
                            aria-label={`${u.accessStatus === 'ACTIVE' ? 'Suspend' : 'Approve or reactivate'} ${u.name}`}
                            className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[10px] font-medium transition ${
                              u.accessStatus === 'ACTIVE'
                                ? 'border-rose-200 text-rose-700 hover:bg-rose-50'
                                : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50'
                            }`}
                          >
                            {u.accessStatus === 'ACTIVE' ? <UserX className="h-3 w-3" /> : <UserCheck className="h-3 w-3" />}
                            {u.accessStatus === 'ACTIVE' ? 'Suspend' : 'Approve'}
                          </button>
                          )}
                          {u.accessStatus === 'PENDING' && (
                            <button
                              type="button"
                              onClick={() => setOfficerAccessStatus(u.id, 'ACTIVE')}
                              className="inline-flex items-center gap-1 rounded-md border border-emerald-200 px-2 py-1 text-[10px] font-medium text-emerald-700 hover:bg-emerald-50"
                            >
                              <UserCheck className="h-3 w-3" />
                              Approve
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleRemoveOfficer(u.id, u.name)}
                            aria-label={`Remove ${u.name}`}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1 text-[10px] font-medium text-slate-600 hover:bg-slate-100"
                          >
                            <Trash2 className="h-3 w-3" />
                            Remove
                          </button>
                        </div>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      )}

    </div>
  );
};
