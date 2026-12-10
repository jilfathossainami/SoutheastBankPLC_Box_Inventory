import React, { useMemo, useState } from 'react';
import { Account, Customer } from '../types';
import { useApp } from '../context/AppContext';

type AccountHolderEdits = Pick<Customer, 'name' | 'phone' | 'email' | 'dob' | 'address' | 'branchId' | 'imageDataUrl'>
  & Pick<Account, 'accountType' | 'balance' | 'currency' | 'status'>;

const readProfileImage = async (file: File): Promise<string> => {
  if (!file.type.startsWith('image/')) throw new Error('Choose an image file.');
  if (file.size > 10 * 1024 * 1024) throw new Error('Image must be 10 MB or smaller.');

  const source = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => typeof reader.result === 'string' ? resolve(reader.result) : reject(new Error('Could not read the selected image.'));
    reader.onerror = () => reject(new Error('Could not read the selected image.'));
    reader.readAsDataURL(file);
  });
  const image = await new Promise<HTMLImageElement>((resolve, reject) => {
    const element = new Image();
    element.onload = () => resolve(element);
    element.onerror = () => reject(new Error('Selected file is not a valid image.'));
    element.src = source;
  });
  const scale = Math.min(1, 600 / Math.max(image.naturalWidth, image.naturalHeight));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Could not process the selected image.');
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.8);
};

export const CustomerAccountHolderView: React.FC = () => {
  const { branches, customers, accounts, currentUser, createCustomerAccount, updateCustomerAccount, showToast } = useApp();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [nid, setNid] = useState('');
  const [dob, setDob] = useState('');
  const [address, setAddress] = useState('');
  const [branchId, setBranchId] = useState('');
  const [accountNo, setAccountNo] = useState('');
  const [accountType, setAccountType] = useState<Account['accountType']>('SAVINGS');
  const [accountSearch, setAccountSearch] = useState('');
  const [newImage, setNewImage] = useState('');
  const [selectedAccountId, setSelectedAccountId] = useState('');
  const [edits, setEdits] = useState<AccountHolderEdits | null>(null);

  const accountHolders = useMemo(() => {
    const query = accountSearch.replace(/[\s-]/g, '').toLowerCase();
    return accounts
      .filter(account => account.accountNo.replace(/[\s-]/g, '').toLowerCase().includes(query))
      .flatMap(account => {
        const customer = customers.find(holder => holder.id === account.customerId);
        return customer ? [{ account, customer }] : [];
      });
  }, [accounts, customers, accountSearch]);
  const selectedHolder = accountHolders.find(({ account }) => account.id === selectedAccountId);

  if (currentUser.role === 'CUSTOMER') return null;

  const handleImageChange = async (file: File | undefined, setImage: (image: string) => void) => {
    if (!file) return;
    try {
      setImage(await readProfileImage(file));
    } catch (error) {
      showToast('error', 'Image Not Added', error instanceof Error ? error.message : 'Could not process the selected image.');
    }
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const created = createCustomerAccount({
      name, phone, email, nid, dob, address, branchId, accountNo, accountType,
      imageDataUrl: newImage || undefined,
    });
    if (created) {
      setName('');
      setPhone('');
      setEmail('');
      setNid('');
      setDob('');
      setAddress('');
      setBranchId('');
      setAccountNo('');
      setAccountType('SAVINGS');
      setNewImage('');
    }
  };

  const openHolder = (accountId: string) => {
    const holder = accountHolders.find(({ account }) => account.id === accountId);
    if (!holder) return;
    setSelectedAccountId(accountId);
    setEdits({
      name: holder.customer.name,
      phone: holder.customer.phone,
      email: holder.customer.email,
      dob: holder.customer.dob,
      address: holder.customer.address,
      branchId: holder.customer.branchId,
      imageDataUrl: holder.customer.imageDataUrl,
      accountType: holder.account.accountType,
      balance: holder.account.balance,
      currency: holder.account.currency,
      status: holder.account.status,
    });
  };

  const closeDetails = () => {
    setSelectedAccountId('');
    setEdits(null);
  };

  const saveHolder = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedHolder || !edits) return;
    if (updateCustomerAccount(selectedHolder.customer.id, selectedHolder.account.id, edits)) closeDetails();
  };

  const fieldClass = 'w-full rounded-lg border border-slate-200 bg-white p-2.5 text-xs';
  const labelClass = 'space-y-1.5 text-xs font-medium text-slate-700';

  if (selectedHolder && edits) {
    const updateEdits = <K extends keyof AccountHolderEdits>(key: K, value: AccountHolderEdits[K]) => {
      setEdits(current => current ? { ...current, [key]: value } : current);
    };
    return (
      <div className="space-y-4">
        <button type="button" onClick={closeDetails} className="text-xs font-medium text-[#006747] hover:underline">
          ← Back to account holders
        </button>
        <header>
          <h1 className="text-lg font-semibold tracking-tight text-slate-900">Account Holder Details</h1>
          <p className="text-xs text-slate-500">Review and update this account holder’s information.</p>
        </header>
        <form onSubmit={saveHolder} className="rounded-xl border border-slate-200 bg-white p-4 sm:p-6">
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center">
            {edits.imageDataUrl ? (
              <img src={edits.imageDataUrl} alt={`${edits.name} profile`} className="h-24 w-24 rounded-full object-cover ring-2 ring-slate-100" />
            ) : (
              <div className="flex h-24 w-24 items-center justify-center rounded-full bg-slate-100 text-2xl font-semibold text-slate-500">
                {edits.name.slice(0, 1).toUpperCase()}
              </div>
            )}
            <div className="space-y-2">
              <p className="text-sm font-semibold text-slate-900">Profile image</p>
              <input type="file" accept="image/*" onChange={event => void handleImageChange(event.target.files?.[0], imageDataUrl => updateEdits('imageDataUrl', imageDataUrl))} className="block w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:text-xs file:font-medium" />
              {edits.imageDataUrl && <button type="button" onClick={() => updateEdits('imageDataUrl', '')} className="text-xs text-rose-700 hover:underline">Remove image</button>}
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <label className={labelClass}>Account holder name<input required value={edits.name} onChange={event => updateEdits('name', event.target.value)} className={fieldClass} /></label>
            <label className={labelClass}>Mobile number<input required type="tel" value={edits.phone} onChange={event => updateEdits('phone', event.target.value)} className={fieldClass} /></label>
            <label className={labelClass}>Registered email<input required type="email" value={edits.email} onChange={event => updateEdits('email', event.target.value)} className={fieldClass} /></label>
            <label className={labelClass}>Date of birth<input required type="date" value={edits.dob} onChange={event => updateEdits('dob', event.target.value)} className={fieldClass} /></label>
            <label className={labelClass}>Branch<select required value={edits.branchId} onChange={event => updateEdits('branchId', event.target.value)} className={fieldClass}>{branches.map(branch => <option key={branch.id} value={branch.id}>{branch.name}</option>)}</select></label>
            <label className={labelClass}>Account type<select value={edits.accountType} onChange={event => updateEdits('accountType', event.target.value as Account['accountType'])} className={fieldClass}><option value="SAVINGS">Savings</option><option value="CURRENT">Current</option><option value="SALARY">Salary</option><option value="SND">SND</option></select></label>
            <label className={labelClass}>Account balance<input required type="number" min="0" step="0.01" value={edits.balance} onChange={event => updateEdits('balance', Number(event.target.value))} className={fieldClass} /></label>
            <label className={labelClass}>Currency<select value={edits.currency} onChange={event => updateEdits('currency', event.target.value as Account['currency'])} className={fieldClass}><option value="BDT">BDT</option><option value="USD">USD</option></select></label>
            <label className={labelClass}>Account status<select value={edits.status} onChange={event => updateEdits('status', event.target.value as Account['status'])} className={fieldClass}><option value="ACTIVE">Active</option><option value="DORMANT">Dormant</option><option value="FROZEN">Frozen</option></select></label>
            <label className={labelClass}>NID number (cannot be changed)<input readOnly value={selectedHolder.customer.nid} className={`${fieldClass} bg-slate-50 text-slate-500`} /></label>
            <label className={labelClass}>Bank account number (cannot be changed)<input readOnly value={selectedHolder.account.accountNo} className={`${fieldClass} bg-slate-50 text-slate-500`} /></label>
            <label className={`${labelClass} sm:col-span-2 lg:col-span-3`}>Registered address<textarea required rows={3} value={edits.address} onChange={event => updateEdits('address', event.target.value)} className={fieldClass} /></label>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            <button type="submit" className="min-h-10 rounded-lg bg-[#006747] px-4 py-2 text-xs font-medium text-white hover:bg-[#005238]">Save changes</button>
            <button type="button" onClick={closeDetails} className="min-h-10 rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700">Cancel</button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <header>
        <h1 className="text-lg font-semibold tracking-tight text-slate-900">Add Bank Account Holder</h1>
        <p className="text-xs text-slate-500">
          Record verified bank customer and account details. Customers must match their account number, NID, and registered email to create online access.
        </p>
      </header>

      <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-6">
        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <label className={labelClass}>Account holder name *<input required value={name} onChange={event => setName(event.target.value)} className={fieldClass} /></label>
          <label className={labelClass}>Registered email *<input required type="email" value={email} onChange={event => setEmail(event.target.value)} className={fieldClass} /></label>
          <label className={labelClass}>Mobile number *<input required type="tel" value={phone} onChange={event => setPhone(event.target.value)} className={fieldClass} /></label>
          <label className={labelClass}>NID number *<input required inputMode="numeric" pattern="[0-9 ]{10,20}" value={nid} onChange={event => setNid(event.target.value)} className={fieldClass} /></label>
          <label className={labelClass}>Date of birth *<input required type="date" value={dob} onChange={event => setDob(event.target.value)} className={fieldClass} /></label>
          <label className={labelClass}>Branch *
            <select required value={branchId} onChange={event => setBranchId(event.target.value)} className={fieldClass}>
              <option value="" disabled>Select branch</option>
              {branches.map(branch => <option key={branch.id} value={branch.id}>{branch.name}</option>)}
            </select>
          </label>
          <label className={labelClass}>Bank account number *<input required inputMode="numeric" pattern="[0-9 -]{8,24}" value={accountNo} onChange={event => setAccountNo(event.target.value)} className={fieldClass} /></label>
          <label className={labelClass}>Account type *
            <select value={accountType} onChange={event => setAccountType(event.target.value as Account['accountType'])} className={fieldClass}>
              <option value="SAVINGS">Savings</option><option value="CURRENT">Current</option><option value="SALARY">Salary</option><option value="SND">SND</option>
            </select>
          </label>
          <label className={`${labelClass} sm:col-span-2 lg:col-span-3`}>Registered address *<textarea required rows={3} value={address} onChange={event => setAddress(event.target.value)} className={fieldClass} /></label>
          <label className={`${labelClass} sm:col-span-2 lg:col-span-3`}>Account holder image
            <input type="file" accept="image/*" onChange={event => void handleImageChange(event.target.files?.[0], setNewImage)} className="block w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:text-xs file:font-medium" />
            {newImage && <img src={newImage} alt="New account holder" className="mt-2 h-16 w-16 rounded-full object-cover" />}
          </label>
          <div className="sm:col-span-2 lg:col-span-3">
            <button type="submit" className="min-h-10 rounded-lg bg-[#006747] px-4 py-2 text-xs font-medium text-white hover:bg-[#005238]">Save account holder and bank account</button>
          </div>
        </form>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-6">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Bank Account Holders</h2>
            <p className="mt-1 text-xs text-slate-500">Select an account holder’s name to view and edit their details.</p>
          </div>
          <label className="w-full space-y-1.5 text-xs font-medium text-slate-700 sm:max-w-xs">
            Search by account number
            <input type="search" inputMode="numeric" value={accountSearch} onChange={event => setAccountSearch(event.target.value)} placeholder="Enter account number" className={fieldClass} />
          </label>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-xs">
            <thead className="border-b border-slate-200 text-[11px] uppercase tracking-wide text-slate-500">
              <tr><th className="px-3 py-2.5 font-semibold">Account holder</th><th className="px-3 py-2.5 font-semibold">Account number</th><th className="px-3 py-2.5 font-semibold">Type</th><th className="px-3 py-2.5 font-semibold">Branch</th><th className="px-3 py-2.5 font-semibold">Phone</th><th className="px-3 py-2.5 font-semibold">Email</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {accountHolders.map(({ account, customer }) => (
                <tr key={account.id} className="text-slate-700">
                  <td className="px-3 py-3 font-medium">
                    <button type="button" onClick={() => openHolder(account.id)} className="text-left text-[#006747] hover:underline">{customer.name}</button>
                  </td>
                  <td className="px-3 py-3 font-mono">{account.accountNo}</td>
                  <td className="px-3 py-3">{account.accountType}</td>
                  <td className="px-3 py-3">{branches.find(branch => branch.id === customer.branchId)?.name ?? '—'}</td>
                  <td className="px-3 py-3">{customer.phone}</td>
                  <td className="px-3 py-3">{customer.email}</td>
                </tr>
              ))}
              {accountHolders.length === 0 && <tr><td colSpan={6} className="px-3 py-8 text-center text-slate-500">{accountSearch ? 'No account holders match that account number.' : 'No bank account holders have been added yet.'}</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
