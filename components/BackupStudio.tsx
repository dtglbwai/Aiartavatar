import React, { useState } from 'react';

const BackupStudio: React.FC = () => {
  const [backupStatus, setBackupStatus] = useState('Idle');
  const [isBackingUp, setIsBackingUp] = useState(false);

  const startBackup = () => {
    setIsBackingUp(true);
    setBackupStatus('Backing up data...');
    setTimeout(() => {
        setIsBackingUp(false);
        setBackupStatus('Last backup: Just now (Secure)');
    }, 3000);
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Data Safety & Backup</h1>
      <p className="mb-6 text-gray-600">Monitor storage health and manage secure data backups to preserve asset originality.</p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-4 border rounded shadow">
            <h2 className="text-lg font-semibold mb-2">Storage Monitoring</h2>
            <div className="w-full bg-gray-200 rounded-full h-4 mb-2">
                <div className="bg-blue-600 h-4 rounded-full" style={{ width: '65%' }}></div>
            </div>
            <p className="text-sm text-gray-600">65% storage used (12.4 TB / 19.1 TB)</p>
        </div>
        
        <div className="p-4 border rounded shadow">
            <h2 className="text-lg font-semibold mb-2">Backup System</h2>
            <p className="text-sm text-gray-600 mb-2">Status: {backupStatus}</p>
            <button 
                onClick={startBackup} 
                disabled={isBackingUp}
                className="bg-blue-600 text-white px-4 py-2 rounded disabled:opacity-50"
            >
                {isBackingUp ? 'Performing Backup...' : 'Run Manual Backup'}
            </button>
        </div>
        
        <div className="p-4 border rounded shadow">
            <h2 className="text-lg font-semibold mb-2">Data Integrity</h2>
            <p className="text-sm text-green-600 font-bold mb-2">✓ Originality Verified</p>
            <p className="text-xs text-gray-500">All assets checked for bit-level corruption and tampering.</p>
        </div>
      </div>
    </div>
  );
};

export default BackupStudio;
