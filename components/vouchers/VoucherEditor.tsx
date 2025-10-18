import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppContext } from '../../contexts/AppContext.tsx';
import { VoucherType, VoucherEntry } from '../../types.ts';
import { PlusIcon, TrashIcon } from '@heroicons/react/24/outline';

const VoucherEditor: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { accounts, vouchers, addVoucher, updateVoucher, settings } = useAppContext();

    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [type, setType] = useState<VoucherType>(VoucherType.Journal);
    const [narration, setNarration] = useState('');
    const [entries, setEntries] = useState<VoucherEntry[]>([
        { accountId: '', narration: '', debit: 0, credit: 0 },
        { accountId: '', narration: '', debit: 0, credit: 0 },
    ]);

    useEffect(() => {
        if (id) {
            const voucher = vouchers.find(v => v.id === id);
            if (voucher) {
                setDate(voucher.date);
                setType(voucher.type);
                setNarration(voucher.narration);
                setEntries(voucher.entries);
            }
        }
    }, [id, vouchers]);

    const handleEntryChange = (index: number, field: keyof VoucherEntry, value: string | number) => {
        const newEntries = [...entries];
        (newEntries[index] as any)[field] = value;
        setEntries(newEntries);
    };

    const addEntryRow = () => {
        setEntries([...entries, { accountId: '', narration: '', debit: 0, credit: 0 }]);
    };

    const removeEntryRow = (index: number) => {
        if (entries.length > 2) {
            const newEntries = entries.filter((_, i) => i !== index);
            setEntries(newEntries);
        } else {
            alert('A voucher must have at least two entries.');
        }
    };

    const totalDebit = entries.reduce((sum, e) => sum + Number(e.debit), 0);
    const totalCredit = entries.reduce((sum, e) => sum + Number(e.credit), 0);
    const isBalanced = totalDebit === totalCredit && totalDebit > 0;
    
    const formatCurrency = (amount: number) => {
        return `${settings.currency} ${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!isBalanced) {
            alert('Voucher is not balanced. Total debit must equal total credit and not be zero.');
            return;
        }
        
        const voucherData = { date, type, narration, entries: entries.filter(e => e.accountId) };

        if (id) {
            updateVoucher(id, voucherData);
        } else {
            addVoucher(voucherData);
        }
        navigate('/vouchers');
    };

    return (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md space-y-6">
            <h2 className="text-2xl font-bold">{id ? `Edit Voucher ${id}` : 'Create New Voucher'}</h2>
            <form onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Voucher Date</label>
                        <input name="date" type="date" value={date} onChange={e => setDate(e.target.value)} required className="w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm"/>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Voucher Type</label>
                        <select name="type" value={type} onChange={e => setType(e.target.value as VoucherType)} className="w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm">
                            {Object.values(VoucherType).map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                    </div>
                     <div className="md:col-span-3">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Overall Narration</label>
                        <input name="narration" type="text" value={narration} onChange={e => setNarration(e.target.value)} placeholder="e.g., Paid monthly rent" className="w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm"/>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                            <tr>
                                <th className="px-2 py-3 w-2/5">Account Name</th>
                                <th className="px-2 py-3 w-2/fives">Narration</th>
                                <th className="px-2 py-3 text-right">Debit</th>
                                <th className="px-2 py-3 text-right">Credit</th>
                                <th className="px-2 py-3 text-center"></th>
                            </tr>
                        </thead>
                        <tbody>
                           {entries.map((entry, index) => (
                                <tr key={index}>
                                    <td>
                                        <select value={entry.accountId} onChange={e => handleEntryChange(index, 'accountId', e.target.value)} className="w-full bg-transparent border-b dark:border-gray-600 focus:outline-none focus:ring-0 focus:border-primary-500 py-1">
                                            <option value="">Select Account</option>
                                            {accounts.map(acc => <option key={acc.id} value={acc.id}>{acc.name}</option>)}
                                        </select>
                                    </td>
                                    <td><input type="text" value={entry.narration} onChange={e => handleEntryChange(index, 'narration', e.target.value)} className="w-full bg-transparent border-b dark:border-gray-600 focus:outline-none focus:ring-0 focus:border-primary-500 py-1"/></td>
                                    <td><input type="number" step="0.01" value={entry.debit} onChange={e => handleEntryChange(index, 'debit', parseFloat(e.target.value) || 0)} className="w-full text-right bg-transparent border-b dark:border-gray-600 focus:outline-none focus:ring-0 focus:border-primary-500 py-1"/></td>
                                    <td><input type="number" step="0.01" value={entry.credit} onChange={e => handleEntryChange(index, 'credit', parseFloat(e.target.value) || 0)} className="w-full text-right bg-transparent border-b dark:border-gray-600 focus:outline-none focus:ring-0 focus:border-primary-500 py-1"/></td>
                                    <td className="text-center">
                                        <button type="button" onClick={() => removeEntryRow(index)} className="text-red-500 hover:text-red-700">
                                            <TrashIcon className="w-4 h-4"/>
                                        </button>
                                    </td>
                                </tr>
                           ))}
                        </tbody>
                    </table>
                </div>
                
                <button type="button" onClick={addEntryRow} className="mt-4 flex items-center text-sm text-primary-600 hover:text-primary-800">
                    <PlusIcon className="w-4 h-4 mr-1"/> Add Row
                </button>

                <div className="flex justify-end mt-6 items-center">
                    <div className={`p-2 rounded-md font-semibold text-sm ${isBalanced ? 'bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300' : 'bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300'}`}>
                       <span>Debit: {formatCurrency(totalDebit)}</span>
                       <span className="mx-2">|</span>
                       <span>Credit: {formatCurrency(totalCredit)}</span>
                    </div>
                </div>

                <div className="flex justify-end space-x-2 pt-6 border-t dark:border-gray-700 mt-6">
                    <button type="button" onClick={() => navigate('/vouchers')} className="px-4 py-2 border rounded-md shadow-sm bg-gray-200 text-gray-800 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600">Cancel</button>
                    <button type="submit" disabled={!isBalanced} className="px-4 py-2 border border-transparent rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed">
                        {id ? 'Update Voucher' : 'Save Voucher'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default VoucherEditor;