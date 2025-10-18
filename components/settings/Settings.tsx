import React, { useState, useRef } from 'react';
import { useAppContext } from '../../contexts/AppContext.tsx';

const Settings: React.FC = () => {
    const { settings, updateSettings, backupData, restoreData, resetData } = useAppContext();
    const [currency, setCurrency] = useState(settings.currency);
    const restoreInputRef = useRef<HTMLInputElement>(null);

    const handleSave = () => {
        updateSettings({ currency });
        alert('Settings saved successfully!');
    };

    const handleBackup = () => {
        const jsonData = backupData();
        const blob = new Blob([jsonData], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `cashbook-backup-${new Date().toISOString().slice(0, 10)}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    const handleRestoreClick = () => {
        restoreInputRef.current?.click();
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            if (window.confirm('Are you sure you want to restore? This will overwrite all current data.')) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    try {
                        const content = e.target?.result as string;
                        restoreData(content);
                        alert('Data restored successfully! The page will now reload.');
                        window.location.reload();
                    } catch (error) {
                        alert('Failed to read or parse the backup file. Please ensure it is a valid backup.');
                    }
                };
                reader.readAsText(file);
            }
        }
    };
    
    const handleReset = () => {
        if (window.confirm('DANGER: This action is irreversible and will permanently delete all your application data. Are you absolutely sure you want to continue?')) {
            resetData();
            alert('All data has been reset. The page will now reload.');
            window.location.reload();
        }
    }

    return (
        <div className="space-y-8 max-w-4xl mx-auto">
            <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Settings</h1>
            
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
                <h2 className="text-xl font-semibold mb-4 border-b pb-2 dark:border-gray-700">General Settings</h2>
                <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="setting-currency" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Currency Symbol</label>
                            <input 
                                type="text" 
                                id="setting-currency" 
                                value={currency}
                                onChange={(e) => setCurrency(e.target.value)}
                                className="w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm"
                            />
                        </div>
                    </div>
                    <div className="flex justify-end pt-4">
                        <button onClick={handleSave} className="inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm bg-primary-600 text-white hover:bg-primary-700">
                            Save Settings
                        </button>
                    </div>
                </div>
            </div>

            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
                <h2 className="text-xl font-semibold mb-4 border-b pb-2 dark:border-gray-700">Data Management</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                    <div>
                        <h3 className="font-medium">Backup Data</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Download all your data as a JSON file.</p>
                    </div>
                    <div className="text-right">
                        <button onClick={handleBackup} className="inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm bg-gray-200 text-gray-800 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600">
                            Backup Now
                        </button>
                    </div>
                    <div className="md:col-span-2 border-t dark:border-gray-700 my-2"></div>
                    <div>
                        <h3 className="font-medium">Restore Data</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Restore from a backup JSON file. This will overwrite existing data.</p>
                    </div>
                    <div className="text-right">
                        <input type="file" ref={restoreInputRef} onChange={handleFileChange} className="hidden" accept=".json"/>
                        <button onClick={handleRestoreClick} className="inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm bg-gray-200 text-gray-800 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600">
                            Restore from File
                        </button>
                    </div>
                </div>
            </div>

            <div className="bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 p-6 rounded-lg shadow-md">
                <h2 className="text-xl font-semibold text-red-800 dark:text-red-300 mb-2">Danger Zone</h2>
                <p className="text-red-700 dark:text-red-400 mb-4">This action is irreversible and will permanently delete all your application data.</p>
                <button onClick={handleReset} className="inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm bg-red-600 text-white hover:bg-red-700 focus:ring-2 focus:ring-offset-2 focus:ring-red-500">
                    Reset All Data
                </button>
            </div>
        </div>
    );
};

export default Settings;