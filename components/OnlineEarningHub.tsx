import React, { useState } from 'react';
import { studioService } from '../services/studioService';

const OnlineEarningHub: React.FC = () => {
  const [tasks, setTasks] = useState<{ id: number; title: string; status: string }[]>([
    { id: 1, title: 'Freelance Project A', status: 'Pending' },
    { id: 2, title: 'Affiliate Marketing Setup', status: 'In Progress' }
  ]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleAction = async (action: string) => {
    setIsProcessing(true);
    setStatusMessage(null);
    const result = await studioService.processRequest('OnlineEarningHub', action, {});
    setIsProcessing(false);
    if (result.success) {
        setStatusMessage({ type: 'success', text: `${action} performed.` });
    } else {
        setStatusMessage({ type: 'error', text: `Error: ${result.error}` });
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">TrueArtAvatar Creator Revenue Hub</h1>
      {statusMessage && (
        <div className={`mb-4 p-3 rounded text-sm ${statusMessage.type === 'success' ? 'bg-emerald-900/40 text-emerald-300 border border-emerald-500/40' : 'bg-red-900/40 text-red-300 border border-red-500/40'}`}>
          {statusMessage.text}
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-4 border rounded shadow">
            <h2 className="text-lg font-semibold mb-2">Freelance Task Tracker</h2>
            {tasks.map(task => (
                <div key={task.id} className="p-2 border-b">{task.title} - {task.status}</div>
            ))}
            <button onClick={() => handleAction('AddTask')} disabled={isProcessing} className="mt-2 bg-blue-600 text-white px-4 py-2 rounded">Add Task</button>
        </div>
        <div className="p-4 border rounded shadow">
            <h2 className="text-lg font-semibold mb-2">Affiliate Manager</h2>
            <button onClick={() => handleAction('GenerateLink')} disabled={isProcessing} className="bg-green-600 text-white px-4 py-2 rounded">Generate Affiliate Link</button>
        </div>
        <div className="p-4 border rounded shadow md:col-span-2">
            <h2 className="text-lg font-semibold mb-2">Integrated TrueArtAvatar Channels</h2>
            <div className="flex flex-wrap gap-2">
                {['TrueArtAvatar CourseHub', 'TrueArtAvatar Freelance', 'TrueArtAvatar ClipDesk', 'TrueArtAvatar DevAcademy', 'TrueArtAvatar StudioPro'].map(platform => (
                    <a key={platform} href={`#`} className="px-3 py-1 bg-gray-200 rounded text-sm hover:bg-gray-300 text-gray-800">{platform}</a>
                ))}
            </div>
        </div>
      </div>
    </div>
  );
};
export default OnlineEarningHub;
