import { AppData, AccountType, VoucherType } from '../types.ts';

const STORAGE_KEY = 'cashbookData';

const getInitialData = (): AppData => ({
    accounts: [],
    vouchers: [],
    settings: { currency: '$' },
});

export const loadData = (): AppData => {
    try {
        const serializedData = localStorage.getItem(STORAGE_KEY);
        if (serializedData === null) {
            const initialData = getInitialData();
            saveData(initialData.accounts, initialData.vouchers, initialData.settings);
            return initialData;
        }
        const parsedData = JSON.parse(serializedData);
        if (parsedData.accounts && parsedData.vouchers && parsedData.settings) {
            return parsedData;
        }
        return getInitialData();
    } catch (error) {
        console.error("Error loading data from local storage:", error);
        return getInitialData();
    }
};

export const saveData = (accounts: AppData['accounts'], vouchers: AppData['vouchers'], settings: AppData['settings']): void => {
    try {
        const data: AppData = { accounts, vouchers, settings };
        const serializedData = JSON.stringify(data);
        localStorage.setItem(STORAGE_KEY, serializedData);
    } catch (error) {
        console.error("Error saving data to local storage:", error);
    }
};

export const clearData = (): void => {
    try {
        localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
        console.error("Error clearing data from local storage:", error);
    }
};