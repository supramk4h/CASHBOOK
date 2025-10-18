import { Account, Voucher } from '../types.ts';

// Universal Rule: Balance = Opening Balance + Total Debits - Total Credits

/**
 * Calculates the current balance of a single account using the universal rule.
 */
export const calculateAccountBalance = (accountId: string, accounts: Account[], vouchers: Voucher[]): number => {
    const account = accounts.find(a => a.id === accountId);
    if (!account) return 0;

    let balance = account.openingBalance;

    vouchers.forEach(voucher => {
        voucher.entries.forEach(entry => {
            if (entry.accountId === accountId) {
                balance += entry.debit - entry.credit;
            }
        });
    });

    return balance;
};

/**
 * Calculates the balance of a single account as of a specific date (exclusive of the date) using the universal rule.
 */
export const calculateAccountBalanceAsOf = (accountId: string, asOfDate: Date, accounts: Account[], vouchers: Voucher[]): number => {
    const account = accounts.find(a => a.id === accountId);
    if (!account) return 0;

    let balance = account.openingBalance;

    vouchers
        .filter(v => new Date(v.date) < asOfDate)
        .forEach(voucher => {
            voucher.entries.forEach(entry => {
                if (entry.accountId === accountId) {
                    balance += entry.debit - entry.credit;
                }
            });
        });

    return balance;
};
