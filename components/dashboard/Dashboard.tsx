import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import StatCard from './StatCard.tsx';
import MonthlyChart from './MonthlyChart.tsx';
import CategoryChart from './CategoryChart.tsx';
import RecentTransactions from './RecentTransactions.tsx';
import { useAppContext } from '../../contexts/AppContext.tsx';
import { PlusCircleIcon, DocumentPlusIcon, UserPlusIcon, PresentationChartBarIcon, ArrowTrendingUpIcon, ArrowTrendingDownIcon, WalletIcon, CreditCardIcon, DocumentTextIcon } from '@heroicons/react/24/outline';
import type { StatCardData, MonthlyData, CategoryData } from '../../types.ts';

const QuickActionCard: React.FC<{ title: string; icon: React.ReactNode; to: string }> = ({ title, icon, to }) => (
    <Link to={to} className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-md flex flex-col items-center justify-center text-center hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors cursor-pointer">
        <div className="p-3 mb-2 bg-primary-100 dark:bg-primary-900/50 rounded-full">
            {icon}
        </div>
        <p className="font-semibold text-sm text-gray-700 dark:text-gray-200">{title}</p>
    </Link>
);


const Dashboard: React.FC = () => {
    const { accounts, vouchers, settings } = useAppContext();

    const formatCurrency = (amount: number) => {
        return `${settings.currency} ${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    };

    const dashboardData = useMemo(() => {
        const totalInflow = vouchers.reduce((sum, v) => sum + v.entries.reduce((s, e) => s + e.credit, 0), 0);
        const totalOutflow = vouchers.reduce((sum, v) => sum + v.entries.reduce((s, e) => s + e.debit, 0), 0);

        const statCards: StatCardData[] = [
            { title: 'Total Inflow', value: formatCurrency(totalInflow), icon: (props) => <ArrowTrendingUpIcon {...props} />, color: 'text-green-500' },
            { title: 'Total Outflow', value: formatCurrency(totalOutflow), icon: (props) => <ArrowTrendingDownIcon {...props} />, color: 'text-red-500' },
            { title: 'Net Balance', value: formatCurrency(totalInflow - totalOutflow), icon: (props) => <WalletIcon {...props} />, color: 'text-blue-500' },
            { title: 'Total Accounts', value: accounts.length.toString(), icon: (props) => <CreditCardIcon {...props} />, color: 'text-indigo-500' },
            { title: 'Total Vouchers', value: vouchers.length.toString(), icon: (props) => <DocumentTextIcon {...props} />, color: 'text-purple-500' }
        ];

        const monthlyDataMap = new Map<string, { name: string, inflow: number, outflow: number }>();
        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
        sixMonthsAgo.setDate(1);

        for (let i = 0; i < 6; i++) {
            const date = new Date(sixMonthsAgo.getFullYear(), sixMonthsAgo.getMonth() + i, 1);
            const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
            const name = date.toLocaleString('default', { month: 'short' });
            monthlyDataMap.set(key, { name, inflow: 0, outflow: 0 });
        }
        
        vouchers.forEach(voucher => {
            const date = new Date(voucher.date);
            const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
            if (monthlyDataMap.has(key)) {
                const data = monthlyDataMap.get(key)!;
                data.inflow += voucher.entries.reduce((s, e) => s + e.credit, 0);
                data.outflow += voucher.entries.reduce((s, e) => s + e.debit, 0);
            }
        });

        const monthlyChartData: MonthlyData[] = Array.from(monthlyDataMap.values());
        
        const categoryMap = new Map<string, number>();
        vouchers.forEach(voucher => {
            voucher.entries.forEach(entry => {
                if(entry.debit > 0) {
                    const account = accounts.find(a => a.id === entry.accountId);
                    const accountName = account ? account.name : 'Unknown';
                    categoryMap.set(accountName, (categoryMap.get(accountName) || 0) + entry.debit);
                }
            });
        });

        // Group small categories into "Other" for cleaner pie chart
        const totalOutflowForPie = Array.from(categoryMap.values()).reduce((sum, v) => sum + v, 0);
        let mainCategories = Array.from(categoryMap.entries()).sort((a,b) => b[1] - a[1]);
        let otherValue = 0;

        if (mainCategories.length > 5) {
            const others = mainCategories.splice(5);
            otherValue = others.reduce((sum, [, value]) => sum + value, 0);
        }

        const colors = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#AF19FF', '#FF4560'];
        let categoryChartData: CategoryData[] = mainCategories.map(([name, value], index) => ({
            name,
            value,
            color: colors[index % colors.length]
        }));
        
        if (otherValue > 0) {
             categoryChartData.push({
                name: 'Other',
                value: otherValue,
                color: colors[5]
            });
        }


        const recentTransactions = [...vouchers].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 5);


        return { statCards, monthlyChartData, categoryChartData, recentTransactions };

    }, [accounts, vouchers, settings.currency]);


    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Dashboard</h1>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
                {dashboardData.statCards.map(card => (
                    <StatCard key={card.title} {...card} />
                ))}
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                 <QuickActionCard title="Add Income" icon={<PlusCircleIcon className="w-6 h-6 text-primary-600"/>} to="/vouchers/new" />
                 <QuickActionCard title="Add Expense" icon={<DocumentPlusIcon className="w-6 h-6 text-primary-600"/>} to="/vouchers/new" />
                 <QuickActionCard title="New Account" icon={<UserPlusIcon className="w-6 h-6 text-primary-600"/>} to="/accounts" />
                 <QuickActionCard title="View Reports" icon={<PresentationChartBarIcon className="w-6 h-6 text-primary-600"/>} to="/reports" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md">
                    <h3 className="text-lg font-semibold mb-4">Monthly Inflow / Outflow</h3>
                    <MonthlyChart data={dashboardData.monthlyChartData} />
                </div>
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md">
                    <h3 className="text-lg font-semibold mb-4">Expense Categories</h3>
                    {dashboardData.categoryChartData.length > 0 ? (
                       <CategoryChart data={dashboardData.categoryChartData} />
                    ) : (
                        <div className="flex items-center justify-center h-full text-sm text-gray-500">Create a voucher to see expense categories.</div>
                    )}
                </div>
            </div>

            <RecentTransactions vouchers={dashboardData.recentTransactions} />
        </div>
    );
};

export default Dashboard;