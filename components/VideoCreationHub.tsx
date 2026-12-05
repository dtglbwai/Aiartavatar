import React, { useState } from 'react';
import { studioService } from '../services/studioService';
import KlingMotionStudio from './KlingMotionStudio';
import MagicHourStudio from './MagicHourStudio';
import VidRushStudio from './VidRushStudio';
import KlingAiStudio from './KlingAiStudio';
import PlayHtStudio from './PlayHtStudio';
import InfographyStudio from './InfographyStudio';

const MinimaxLogic: React.FC = () => {
    const [prompt, setPrompt] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    const [status, setStatus] = useState<string | null>(null);
  
    const handleGenerate = async () => {
      setIsGenerating(true);
      setStatus(null);
      const result = await studioService.processRequest('WaveVidStudio', 'GenerateContent', { prompt });
      setIsGenerating(false);
      if (result.success) {
          setStatus('TrueArtAvatar WaveVid generation initiated!');
      } else {
          setStatus(`Error: ${result.error}`);
      }
    };
  
    return (
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-4">TrueArtAvatar WaveVid Studio</h1>
        <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} className="w-full h-32 p-4 border rounded" placeholder="Enter prompt for text/video/audio..." />
        <button onClick={handleGenerate} disabled={isGenerating} className="mt-4 bg-purple-600 text-white px-4 py-2 rounded">
          {isGenerating ? 'Generating...' : 'Generate Content'}
        </button>
        {status && <p className="mt-3 text-sm text-purple-400">{status}</p>}
      </div>
    );
  };
  
  const HalouLogic: React.FC = () => {
    const [prompt, setPrompt] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    const [status, setStatus] = useState<string | null>(null);
  
    const handleGenerate = async () => {
      setIsGenerating(true);
      setStatus(null);
      const result = await studioService.processRequest('PulseVidStudio', 'GenerateVideo', { prompt });
      setIsGenerating(false);
      if (result.success) {
          setStatus('TrueArtAvatar PulseVid generation initiated!');
      } else {
          setStatus(`Error: ${result.error}`);
      }
    };
  
    return (
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-4">TrueArtAvatar PulseVid Studio</h1>
        <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} className="w-full h-32 p-4 border rounded" placeholder="Enter prompt for video generation..." />
        <button onClick={handleGenerate} disabled={isGenerating} className="mt-4 bg-teal-600 text-white px-4 py-2 rounded">
          {isGenerating ? 'Generating...' : 'Generate Video'}
        </button>
        {status && <p className="mt-3 text-sm text-teal-400">{status}</p>}
      </div>
    );
  };

const VideoCreationHub: React.FC = () => {
  const [activeTab, setActiveTab] = useState('KlingMotion');

  const tabs = [
    { id: 'KlingMotion', label: 'TrueArtAvatar KinMotion', component: <KlingMotionStudio /> },
    { id: 'MagicHour', label: 'TrueArtAvatar GoldenFX', component: <MagicHourStudio /> },
    { id: 'VidRush', label: 'TrueArtAvatar VidRush', component: <VidRushStudio /> },
    { id: 'KlingAi', label: 'TrueArtAvatar PhysVid', component: <KlingAiStudio /> },
    { id: 'PlayHt', label: 'TrueArtAvatar SpeechIO', component: <PlayHtStudio /> },
    { id: 'Infography', label: 'TrueArtAvatar InfoFX', component: <InfographyStudio /> },
    { id: 'Minimax', label: 'TrueArtAvatar WaveVid', component: <MinimaxLogic /> },
    { id: 'Halou', label: 'TrueArtAvatar PulseVid', component: <HalouLogic /> },
  ];

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">TrueArtAvatar VidCreate Hub</h1>
      <div className="flex space-x-2 mb-6 border-b border-gray-700 overflow-x-auto">
        {tabs.map(tab => (
          <button 
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 whitespace-nowrap ${activeTab === tab.id ? 'border-b-2 border-blue-500 text-white' : 'text-gray-400'}`}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div>
        {tabs.find(t => t.id === activeTab)?.component}
      </div>
    </div>
  );
};

export default VideoCreationHub;
