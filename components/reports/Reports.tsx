import React, { useState, useRef } from 'react';
import { useAppContext } from '../../contexts/AppContext.tsx';
import { PrinterIcon } from '@heroicons/react/24/outline';
import { VoucherEntry, Account } from '../../types.ts';
import { calculateAccountBalanceAsOf } from '../../lib/calculations.ts';

interface LedgerEntry extends VoucherEntry {
    date: string;
    voucherId: string;
    runningBalance: number;
}

const Reports: React.FC = () => {
    const { accounts, vouchers, settings } = useAppContext();
    const [selectedAccountId, setSelectedAccountId] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [reportData, setReportData] = useState<{
        account: Account;
        startDate: string;
        endDate: string;
        openingBalance: number;
        transactions: LedgerEntry[];
        totalDebit: number;
        totalCredit: number;
        closingBalance: number;
    } | null>(null);

    const printableAreaRef = useRef<HTMLDivElement>(null);
    const theme = localStorage.getItem('theme') || 'light';

    const formatCurrency = (amount: number) => {
        return `${settings.currency} ${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    };

    const handleGenerateReport = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedAccountId || !startDate || !endDate) {
            alert('Please select an account and a date range.');
            return;
        }

        const account = accounts.find(a => a.id === selectedAccountId);
        if (!account) return;

        const start = new Date(startDate);
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);

        const openingBalance = calculateAccountBalanceAsOf(selectedAccountId, start, accounts, vouchers);

        let runningBalance = openingBalance;
        const transactions: LedgerEntry[] = vouchers
            .filter(v => {
                const vDate = new Date(v.date);
                return vDate >= start && vDate <= end;
            })
            .flatMap(v => v.entries
                .filter(e => e.accountId === selectedAccountId)
                .map(e => {
                    runningBalance += e.debit - e.credit;
                    return { ...e, date: v.date, voucherId: v.id, runningBalance };
                })
            )
            .sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime());
            
        const totalDebit = transactions.reduce((sum, e) => sum + e.debit, 0);
        const totalCredit = transactions.reduce((sum, e) => sum + e.credit, 0);
        const closingBalance = runningBalance; // The last running balance is the closing balance

        setReportData({
            account,
            startDate,
            endDate,
            openingBalance,
            transactions,
            totalDebit,
            totalCredit,
            closingBalance,
        });
    };
    
    const handlePrint = () => {
        const printContent = printableAreaRef.current;
        if (printContent) {
            const printWindow = window.open('', '', 'height=800,width=1000');
            if (printWindow) {
                printWindow.document.write(`<html><head><title>Print Report</title><script src="https://cdn.tailwindcss.com"></script></head><body>${printContent.innerHTML}</body></html>`);
                printWindow.document.close();
                setTimeout(() => { // Allow time for styles to apply
                    printWindow.print();
                    printWindow.close();
                }, 250);
            }
        }
    }

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Reports</h1>
            
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
                <form onSubmit={handleGenerateReport} className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
                    <div className="md:col-span-2">
                        <label htmlFor="report-account-select" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Account</label>
                        <select id="report-account-select" value={selectedAccountId} onChange={e => setSelectedAccountId(e.target.value)} className="w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500">
                            <option value="">Select an account</option>
                            {accounts.map(acc => <option key={acc.id} value={acc.id}>{acc.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="report-start-date" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Start Date</label>
                        <input type="date" id="report-start-date" value={startDate} onChange={e => setStartDate(e.target.value)} className="w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"/>
                    </div>
                    <div>
                        <label htmlFor="report-end-date" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">End Date</label>
                        <input type="date" id="report-end-date" value={endDate} onChange={e => setEndDate(e.target.value)} className="w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"/>
                    </div>
                    <button type="submit" className="inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 bg-primary-600 text-white hover:bg-primary-700">Generate</button>
                </form>
            </div>

            {reportData && (
                 <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
                    <div className="flex justify-between items-start">
                        <div id="printable-area" ref={printableAreaRef} className={`w-full ${theme === 'dark' ? 'dark-mode-print-fix' : ''}`}>
                            <div className="p-4 bg-white dark:bg-gray-800 text-black dark:text-white">
                                <div className="text-center mb-6">
                                    <h2 className="text-2xl font-bold">{reportData.account.name}</h2>
                                    <p className="text-gray-500 dark:text-gray-400">Account Ledger</p>
                                    <p className="text-gray-500 dark:text-gray-400">Period: {new Date(reportData.startDate).toLocaleDateString()} to {new Date(reportData.endDate).toLocaleDateString()}</p>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm">
                                        <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                                            <tr>
                                                <th className="px-4 py-3 text-left">Date</th>
                                                <th className="px-4 py-3 text-left">Voucher ID</th>
                                                <th className="px-4 py-3 text-left">Narration</th>
                                                <th className="px-4 py-3 text-right">Debit</th>
                                                <th className="px-4 py-3 text-right">Credit</th>
                                                <th className="px-4 py-3 text-right">Balance</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            <tr className="font-semibold border-b dark:border-gray-700"><td colSpan={5} className="px-4 py-2">Opening Balance</td><td className="px-4 py-2 text-right">{formatCurrency(reportData.openingBalance)}</td></tr>
                                            {reportData.transactions.map((e, index) => (
                                                <tr key={index} className="border-b dark:border-gray-700">
                                                    <td className="px-4 py-2">{new Date(e.date).toLocaleDateString()}</td>
                                                    <td className="px-4 py-2">{e.voucherId}</td>
                                                    <td className="px-4 py-2">{e.narration}</td>
                                                    <td className="px-4 py-2 text-right">{e.debit > 0 ? formatCurrency(e.debit) : '-'}</td>
                                                    <td className="px-4 py-2 text-right">{e.credit > 0 ? formatCurrency(e.credit) : '-'}</td>
                                                    <td className="px-4 py-2 text-right">{formatCurrency(e.runningBalance)}</td>
                                                </tr>
                                            ))}
                                            <tr className="font-semibold bg-gray-50 dark:bg-gray-700"><td colSpan={3} className="px-4 py-2 text-right">Totals</td>
                                            <td className="px-4 py-2 text-right">{formatCurrency(reportData.totalDebit)}</td><td className="px-4 py-2 text-right">{formatCurrency(reportData.totalCredit)}</td><td></td></tr>
                                            <tr className="font-bold text-lg bg-gray-100 dark:bg-gray-900"><td colSpan={5} className="px-4 py-3 text-right">Closing Balance</td>
                                            <td className="px-4 py-3 text-right">{formatCurrency(reportData.closingBalance)}</td></tr>
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                         <button onClick={handlePrint} className="ml-4 inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm bg-gray-200 text-gray-800 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600">
                            <PrinterIcon className="w-5 h-5 mr-2" /> Print
                        </button>
                    </div>
                 </div>
            )}
        </div>
    );
};

export default Reports;
