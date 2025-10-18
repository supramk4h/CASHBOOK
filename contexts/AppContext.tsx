import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { AppData, Account, Voucher, AppSettings } from '../types.ts';
import { loadData, saveData, clearData } from '../lib/storage.ts';

interface AppContextType extends AppData {
    addAccount: (account: Omit<Account, 'id'>) => void;
    updateAccount: (id: string, account: Omit<Account, 'id'>) => void;
    deleteAccount: (id: string) => boolean;
    addVoucher: (voucher: Omit<Voucher, 'id'>) => void;
    updateVoucher: (id: string, voucher: Omit<Voucher, 'id'>) => void;
    deleteVoucher: (id: string) => void;
    updateSettings: (newSettings: Partial<AppSettings>) => void;
    backupData: () => string;
    restoreData: (jsonData: string) => void;
    resetData: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [data, setData] = useState<AppData>(loadData());

    useEffect(() => {
        saveData(data.accounts, data.vouchers, data.settings);
    }, [data]);

    const addAccount = (accountData: Omit<Account, 'id'>) => {
        const newAccount: Account = {
            id: `acc-${Date.now()}`,
            ...accountData,
        };
        setData(prevData => ({ ...prevData, accounts: [...prevData.accounts, newAccount] }));
    };

    const updateAccount = (id: string, accountData: Omit<Account, 'id'>) => {
        setData(prevData => ({
            ...prevData,
            accounts: prevData.accounts.map(acc => acc.id === id ? { id, ...accountData } : acc),
        }));
    };

    const deleteAccount = (id: string): boolean => {
        const isUsed = data.vouchers.some(v => v.entries.some(e => e.accountId === id));
        if (isUsed) {
            alert('This account cannot be deleted because it is used in one or more vouchers.');
            return false;
        }
        setData(prevData => ({
            ...prevData,
            accounts: prevData.accounts.filter(acc => acc.id !== id),
        }));
        return true;
    };

    const addVoucher = (voucherData: Omit<Voucher, 'id'>) => {
        const newVoucher: Voucher = {
            id: `v-${Date.now()}`,
            ...voucherData,
        };
        setData(prevData => ({ ...prevData, vouchers: [...prevData.vouchers, newVoucher] }));
    };

    const updateVoucher = (id: string, voucherData: Omit<Voucher, 'id'>) => {
         setData(prevData => ({
            ...prevData,
            vouchers: prevData.vouchers.map(v => v.id === id ? { id, ...voucherData } : v),
        }));
    };
    
    const deleteVoucher = (id: string) => {
        setData(prevData => ({
            ...prevData,
            vouchers: prevData.vouchers.filter(v => v.id !== id),
        }));
    };

    const updateSettings = (newSettings: Partial<AppSettings>) => {
        setData(prevData => ({
            ...prevData,
            settings: { ...prevData.settings, ...newSettings },
        }));
    };

    const backupData = (): string => {
        return JSON.stringify(data, null, 2);
    };

    const restoreData = (jsonData: string) => {
        const restoredData: AppData = JSON.parse(jsonData);
        setData(restoredData);
    };
    
    const resetData = () => {
        clearData();
        // After clearing, loadData will return the initial default data.
        setData(loadData());
    };
    

    const value: AppContextType = {
        ...data,
        addAccount,
        updateAccount,
        deleteAccount,
        addVoucher,
        updateVoucher,
        deleteVoucher,
        updateSettings,
        backupData,
        restoreData,
        resetData,
    };

    return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useAppContext = (): AppContextType => {
    const context = useContext(AppContext);
    if (context === undefined) {
        throw new Error('useAppContext must be used within an AppProvider');
    }
    return context;
};