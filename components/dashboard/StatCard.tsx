import React from 'react';
import type { StatCardData } from '../../types.ts';
import { ArrowUpIcon, ArrowDownIcon } from '@heroicons/react/24/solid';

const StatCard: React.FC<StatCardData> = ({ title, value, change, changeType, icon: Icon, color }) => {
    const isIncrease = changeType === 'increase';
    return (
        <div className="bg-white dark:bg-gray-800 p-5 rounded-xl shadow-md flex items-start justify-between">
            <div>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{title}</p>
                <p className="text-2xl font-bold text-gray-800 dark:text-white mt-1">{value}</p>
                 {change && (
                    <div className="flex items-center mt-2 text-xs">
                        <span className={`flex items-center font-semibold ${isIncrease ? 'text-green-500' : 'text-red-500'}`}>
                            {isIncrease ? <ArrowUpIcon className="w-3 h-3 mr-1" /> : <ArrowDownIcon className="w-3 h-3 mr-1" />}
                            {change}
                        </span>
                        <span className="text-gray-500 dark:text-gray-400 ml-1">vs last month</span>
                    </div>
                )}
            </div>
            <div className={`p-2 bg-primary-100 dark:bg-primary-900/50 rounded-lg ${color}`}>
                <Icon className="w-6 h-6" />
            </div>
        </div>
    );
};

export default StatCard;