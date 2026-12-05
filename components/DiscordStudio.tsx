import React, { useState } from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { MessageSquare } from 'lucide-react';

const DiscordStudio: React.FC = () => {
  const [webhook, setWebhook] = useState('');
  return (
    <StudioBase mode={ChatMode.DISCORD_STUDIO} title="TrueArtAvatar CommHub Studio">
      {(handleGenerate, loading) => (
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg space-y-4">
          <input type="text" value={webhook} onChange={e => setWebhook(e.target.value)} className="w-full p-3 bg-gray-700 rounded-lg text-white" placeholder="CommHub Webhook URL..." />
          <button onClick={() => handleGenerate(`Configure TrueArtAvatar CommHub webhook: ${webhook}`)} disabled={loading} className="w-full flex items-center justify-center gap-2 bg-indigo-500 p-3 rounded-lg hover:bg-indigo-600">
            <MessageSquare size={20} /> {loading ? 'Configuring...' : 'Setup Webhook'}
          </button>
        </div>
      )}
    </StudioBase>
  );
};
export default DiscordStudio;
