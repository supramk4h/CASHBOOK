import React from 'react';

export interface NavItem {
  path: string;
  name: string;
  // FIX: Changed JSX.Element to React.ReactElement to resolve namespace issue in .ts file.
  icon: (props: React.ComponentProps<'svg'>) => React.ReactElement;
}

export interface StatCardData {
    title: string;
    value: string;
    change?: string;
    changeType?: 'increase' | 'decrease';
    // FIX: Changed JSX.Element to React.ReactElement to resolve namespace issue in .ts file.
    icon: (props: React.ComponentProps<'svg'>) => React.ReactElement;
    color: string;
}

export interface MonthlyData {
    name: string;
    inflow: number;
    outflow: number;
}

export interface CategoryData {
    name: string;
    value: number;
    color: string;
}

export enum AccountType {
    Cash = 'Cash',
    Bank = 'Bank',
    Expense = 'Expense',
    Income = 'Income',
    Asset = 'Asset',
    Liability = 'Liability',
    Equity = 'Equity',
    Other = 'Other',
}

export interface Account {
    id: string;
    name: string;
    type: AccountType;
    openingBalance: number;
}

export enum VoucherType {
    Journal = 'Journal',
    Payment = 'Payment',
    Receipt = 'Receipt',
    Contra = 'Contra',
}

export interface VoucherEntry {
    accountId: string;
    narration: string;
    debit: number;
    credit: number;
}

export interface Voucher {
    id: string;
    date: string; // YYYY-MM-DD
    type: VoucherType;
    narration: string;
    entries: VoucherEntry[];
}

export interface AppSettings {
    currency: string;
}

export interface AppData {
    accounts: Account[];
    vouchers: Voucher[];
    settings: AppSettings;
}