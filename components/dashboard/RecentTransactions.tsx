import React from 'react';
import type { Voucher } from '../../types.ts';
import { useAppContext } from '../../contexts/AppContext.tsx';

interface RecentTransactionsProps {
    vouchers: Voucher[];
}

const getStatusClass = (totalDebit: number, totalCredit: number) => {
    if (totalCredit > totalDebit) return 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300';
    if (totalDebit > totalCredit) return 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300';
    return 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300';
};

const getAmountColorClass = (totalDebit: number, totalCredit: number) => {
    if (totalCredit > totalDebit) return 'text-green-600';
    if (totalDebit > totalCredit) return 'text-red-600';
    return 'text-blue-600';
};

const RecentTransactions: React.FC<RecentTransactionsProps> = ({ vouchers }) => {
    const { settings } = useAppContext();
    const formatCurrency = (amount: number) => `${settings.currency} ${amount.toFixed(2)}`;

    return (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md">
            <h3 className="text-lg font-semibold mb-4">Recent Transactions</h3>
            <div className="overflow-x-auto">
                {vouchers.length > 0 ? (
                    <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                            <tr>
                                <th scope="col" className="px-6 py-3">Voucher ID</th>
                                <th scope="col" className="px-6 py-3">Date</th>
                                <th scope="col" className="px-6 py-3">Narration</th>
                                <th scope="col" className="px-6 py-3">Type</th>
                                <th scope="col" className="px-6 py-3 text-right">Amount</th>
                            </tr>
                        </thead>
                        <tbody>
                            {vouchers.map((voucher) => {
                                const totalDebit = voucher.entries.reduce((sum, e) => sum + e.debit, 0);
                                const totalCredit = voucher.entries.reduce((sum, e) => sum + e.credit, 0);
                                const amount = Math.abs(totalCredit - totalDebit);

                                return (
                                    <tr key={voucher.id} className="bg-white dark:bg-gray-800 border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600/50">
                                        <td className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap dark:text-white">{voucher.id}</td>
                                        <td className="px-6 py-4">{voucher.date}</td>
                                        <td className="px-6 py-4 truncate max-w-xs">{voucher.narration || voucher.entries.map(e => e.narration).filter(Boolean).join(', ')}</td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusClass(totalDebit, totalCredit)}`}>
                                                {voucher.type}
                                            </span>
                                        </td>
                                        <td className={`px-6 py-4 text-right font-semibold ${getAmountColorClass(totalDebit, totalCredit)}`}>
                                            {formatCurrency(amount)}
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                ) : (
                    <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                        No transactions found.
                    </div>
                )}
            </div>
        </div>
    );
};

export default RecentTransactions;