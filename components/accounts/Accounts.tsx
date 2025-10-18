import React, { useState, useMemo } from 'react';
import { useAppContext } from '../../contexts/AppContext.tsx';
import { calculateAccountBalance } from '../../lib/calculations.ts';
import AccountModal from './AccountModal.tsx';
import ConfirmationModal from '../common/ConfirmationModal.tsx';
import { Account } from '../../types.ts';
import { PencilSquareIcon, TrashIcon, PlusIcon } from '@heroicons/react/24/outline';

const Accounts: React.FC = () => {
    const { accounts, vouchers, addAccount, updateAccount, deleteAccount, settings } = useAppContext();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);
    const [selectedAccount, setSelectedAccount] = useState<Account | null>(null);
    const [accountToDelete, setAccountToDelete] = useState<string | null>(null);

    const formatCurrency = (amount: number) => {
        return `${settings.currency} ${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    };

    const accountBalances = useMemo(() => {
        const balances = new Map<string, number>();
        accounts.forEach(account => {
            balances.set(account.id, calculateAccountBalance(account.id, accounts, vouchers));
        });
        return balances;
    }, [accounts, vouchers]);

    const handleAddAccount = () => {
        setSelectedAccount(null);
        setIsModalOpen(true);
    };

    const handleEditAccount = (account: Account) => {
        setSelectedAccount(account);
        setIsModalOpen(true);
    };
    
    const handleDeleteClick = (id: string) => {
        setAccountToDelete(id);
        setIsConfirmOpen(true);
    };

    const handleConfirmDelete = () => {
        if (accountToDelete) {
            deleteAccount(accountToDelete);
        }
        setIsConfirmOpen(false);
        setAccountToDelete(null);
    };

    const handleSaveAccount = (accountData: Omit<Account, 'id'>) => {
        if (selectedAccount) {
            updateAccount(selectedAccount.id, accountData);
        } else {
            addAccount(accountData);
        }
        setIsModalOpen(false);
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Accounts</h1>
                <button onClick={handleAddAccount} className="inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm bg-primary-600 text-white hover:bg-primary-700">
                    <PlusIcon className="w-5 h-5 mr-2" />
                    Add Account
                </button>
            </div>

            <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                            <tr>
                                <th scope="col" className="px-6 py-3">Account Name</th>
                                <th scope="col" className="px-6 py-3">Type</th>
                                <th scope="col" className="px-6 py-3 text-right">Opening Balance</th>
                                <th scope="col" className="px-6 py-3 text-right">Current Balance</th>
                                <th scope="col" className="px-6 py-3 text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {accounts.map(account => (
                                <tr key={account.id} className="bg-white dark:bg-gray-800 border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600/50">
                                    <td className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap dark:text-white">{account.name}</td>
                                    <td className="px-6 py-4">{account.type}</td>
                                    <td className="px-6 py-4 text-right">{formatCurrency(account.openingBalance)}</td>
                                    <td className="px-6 py-4 text-right font-semibold">{formatCurrency(accountBalances.get(account.id) || 0)}</td>
                                    <td className="px-6 py-4 text-center">
                                        <div className="flex justify-center space-x-2">
                                            <button onClick={() => handleEditAccount(account)} className="text-primary-600 hover:text-primary-800">
                                                <PencilSquareIcon className="w-5 h-5"/>
                                            </button>
                                            <button onClick={() => handleDeleteClick(account.id)} className="text-red-600 hover:text-red-800">
                                                <TrashIcon className="w-5 h-5"/>
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
            
            <AccountModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSave={handleSaveAccount}
                account={selectedAccount}
            />

            <ConfirmationModal
                isOpen={isConfirmOpen}
                onClose={() => setIsConfirmOpen(false)}
                onConfirm={handleConfirmDelete}
                title="Delete Account"
                message="Are you sure you want to delete this account? This action cannot be undone."
            />
        </div>
    );
};

export default Accounts;