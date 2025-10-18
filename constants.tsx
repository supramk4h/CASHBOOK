import React from 'react';
import type { NavItem } from './types.ts';
import {
    ChartPieIcon,
    CreditCardIcon,
    DocumentTextIcon,
    PresentationChartLineIcon,
    Cog6ToothIcon,
} from '@heroicons/react/24/outline';

export const NAVIGATION_ITEMS: NavItem[] = [
  { path: '/', name: 'Dashboard', icon: (props) => <ChartPieIcon {...props} /> },
  { path: '/accounts', name: 'Accounts', icon: (props) => <CreditCardIcon {...props} /> },
  { path: '/vouchers', name: 'Vouchers', icon: (props) => <DocumentTextIcon {...props} /> },
  { path: '/reports', name: 'Reports', icon: (props) => <PresentationChartLineIcon {...props} /> },
  { path: '/settings', name: 'Settings', icon: (props) => <Cog6ToothIcon {...props} /> },
];