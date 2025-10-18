import React from 'react';
import { ResponsiveContainer, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, Legend, Bar } from 'recharts';
import type { MonthlyData } from '../../types.ts';

interface MonthlyChartProps {
    data: MonthlyData[];
}

const MonthlyChart: React.FC<MonthlyChartProps> = ({ data }) => {
    return (
        <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer>
                <BarChart data={data} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(128, 128, 128, 0.2)" />
                    <XAxis dataKey="name" tick={{ fill: 'rgb(107 114 128)' }} fontSize={12} />
                    <YAxis tick={{ fill: 'rgb(107 114 128)' }} fontSize={12} />
                    <Tooltip 
                        contentStyle={{ 
                            backgroundColor: 'rgba(31, 41, 55, 0.8)', 
                            border: 'none', 
                            borderRadius: '0.5rem',
                            color: '#fff'
                        }}
                        cursor={{fill: 'rgba(128, 128, 128, 0.1)'}}
                    />
                    <Legend iconSize={10} />
                    <Bar dataKey="inflow" fill="#3b82f6" name="Inflow" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="outflow" fill="#ef4444" name="Outflow" radius={[4, 4, 0, 0]} />
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
};

export default MonthlyChart;