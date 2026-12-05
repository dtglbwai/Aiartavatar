import React, { useState } from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { Target, DollarSign, Megaphone } from 'lucide-react';

const BlynkAdsStudio: React.FC = () => {
  const [campaign, setCampaign] = useState({ name: '', goal: 'clicks', budget: '' });
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  return (
    <StudioBase mode={ChatMode.BLYNK_ADS_STUDIO} title="TrueArtAvatar AdsMgr Studio">
      <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg space-y-4">
        <h2 className="text-xl font-semibold flex items-center gap-2">
            <Megaphone size={20} /> Create New Campaign
        </h2>
        
        <input 
          type="text"
          value={campaign.name} 
          onChange={e => setCampaign({...campaign, name: e.target.value})} 
          className="w-full p-4 bg-gray-700 rounded-lg text-white border border-gray-600" 
          placeholder="Campaign Name" 
        />
        
        <div className="grid grid-cols-2 gap-4">
            <select 
                value={campaign.goal}
                onChange={e => setCampaign({...campaign, goal: e.target.value})}
                className="p-4 bg-gray-700 rounded-lg text-white border border-gray-600"
            >
                <option value="clicks">Maximize Clicks</option>
                <option value="conversions">Maximize Conversions</option>
                <option value="impressions">Maximize Impressions</option>
            </select>
            <input 
                type="number"
                value={campaign.budget} 
                onChange={e => setCampaign({...campaign, budget: e.target.value})} 
                className="p-4 bg-gray-700 rounded-lg text-white border border-gray-600" 
                placeholder="Daily Budget ($)" 
            />
        </div>

        <button 
          onClick={() => setStatusMessage(`Started TrueArtAvatar AdsMgr campaign: ${campaign.name || 'Untitled'} (${campaign.goal})`)} 
          className="w-full flex items-center justify-center gap-2 bg-red-600 p-3 rounded-lg hover:bg-red-700 font-semibold"
        >
          <Target size={20} /> Launch Campaign
        </button>
        {statusMessage && <p className="text-sm text-emerald-400 font-medium">{statusMessage}</p>}
      </div>
    </StudioBase>
  );
};

export default BlynkAdsStudio;
