import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAppContext } from '../../contexts/AppContext.tsx';
import ConfirmationModal from '../common/ConfirmationModal.tsx';
import { PencilSquareIcon, TrashIcon, PlusIcon } from '@heroicons/react/24/outline';

const Vouchers: React.FC = () => {
    const { vouchers, deleteVoucher, settings } = useAppContext();
    const navigate = useNavigate();
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);
    const [voucherToDelete, setVoucherToDelete] = useState<string | null>(null);

    const sortedVouchers = [...vouchers].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    const formatCurrency = (amount: number) => {
        return `${settings.currency} ${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    };

    const handleDeleteClick = (id: string) => {
        setVoucherToDelete(id);
        setIsConfirmOpen(true);
    };

    const handleConfirmDelete = () => {
        if (voucherToDelete) {
            deleteVoucher(voucherToDelete);
        }
        setIsConfirmOpen(false);
        setVoucherToDelete(null);
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Vouchers</h1>
                <Link to="/vouchers/new" className="inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm bg-primary-600 text-white hover:bg-primary-700">
                    <PlusIcon className="w-5 h-5 mr-2" />
                    Create Voucher
                </Link>
            </div>
            <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                         <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                            <tr>
                                <th scope="col" className="px-6 py-3">Date</th>
                                <th scope="col" className="px-6 py-3">Voucher ID</th>
                                <th scope="col" className="px-6 py-3">Type</th>
                                <th scope="col" className="px-6 py-3">Narration</th>
                                <th scope="col" className="px-6 py-3 text-right">Amount</th>
                                <th scope="col" className="px-6 py-3 text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {sortedVouchers.map(voucher => {
                                const totalDebit = voucher.entries.reduce((sum, e) => sum + e.debit, 0);
                                return (
                                <tr key={voucher.id} className="bg-white dark:bg-gray-800 border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600/50">
                                    <td className="px-6 py-4">{new Date(voucher.date).toLocaleDateString()}</td>
                                    <td className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap dark:text-white">{voucher.id}</td>
                                    <td className="px-6 py-4">{voucher.type}</td>
                                    <td className="px-6 py-4 truncate max-w-sm">{voucher.narration}</td>
                                    <td className="px-6 py-4 text-right font-semibold">{formatCurrency(totalDebit)}</td>
                                    <td className="px-6 py-4 text-center">
                                        <div className="flex justify-center space-x-2">
                                             <button onClick={() => navigate(`/vouchers/edit/${voucher.id}`)} className="text-primary-600 hover:text-primary-800">
                                                <PencilSquareIcon className="w-5 h-5"/>
                                            </button>
                                            <button onClick={() => handleDeleteClick(voucher.id)} className="text-red-600 hover:text-red-800">
                                                <TrashIcon className="w-5 h-5"/>
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            )})}
                        </tbody>
                    </table>
                </div>
            </div>

             <ConfirmationModal
                isOpen={isConfirmOpen}
                onClose={() => setIsConfirmOpen(false)}
                onConfirm={handleConfirmDelete}
                title="Delete Voucher"
                message="Are you sure you want to delete this voucher? This action cannot be undone."
            />
        </div>
    );
};

export default Vouchers;