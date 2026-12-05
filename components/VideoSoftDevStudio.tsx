import React, { useState } from 'react';
import { studioService } from '../services/studioService';

const VideoSoftDevStudio: React.FC = () => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleAction = async (action: string) => {
    setIsProcessing(true);
    setStatusMessage(null);
    const result = await studioService.processRequest('VideoSoftDevStudio', action, {});
    setIsProcessing(false);
    if (result.success) {
        setStatusMessage({ type: 'success', text: `${action} completed.` });
    } else {
        setStatusMessage({ type: 'error', text: `Error: ${result.error}` });
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">TrueArtAvatar VidSuite Editor</h1>
      <p className="mb-6 text-gray-600">Advanced video editing, screen recording, and asset management.</p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <button onClick={() => handleAction('Screen Recording')} disabled={isProcessing} className="p-4 border rounded shadow hover:bg-gray-50">
            <h3 className="font-semibold">Screen Recording</h3>
            <p className="text-sm text-gray-600">Capture your screen with audio.</p>
        </button>
        <button onClick={() => handleAction('Video Editing')} disabled={isProcessing} className="p-4 border rounded shadow hover:bg-gray-50">
            <h3 className="font-semibold">Video Editing</h3>
            <p className="text-sm text-gray-600">Trim, cut, and enhance videos.</p>
        </button>
      </div>
      {statusMessage && (
        <div className={`mt-4 p-3 rounded text-sm ${statusMessage.type === 'success' ? 'bg-emerald-900/40 text-emerald-300 border border-emerald-500/40' : 'bg-red-900/40 text-red-300 border border-red-500/40'}`}>
          {statusMessage.text}
        </div>
      )}
    </div>
  );
};

export default VideoSoftDevStudio;
