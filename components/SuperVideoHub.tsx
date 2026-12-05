import React, { useState } from 'react';
import { studioService } from '../services/studioService';

const SuperVideoHub: React.FC = () => {
  const [model, setModel] = useState<'Geminigen' | 'Hunyuan'>('Geminigen');
  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState('16:9');
  const [duration, setDuration] = useState(5);
  const [resolution, setResolution] = useState('1080p');
  const [motionStrength, setMotionStrength] = useState(5);
  const [status, setStatus] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null);

  const handleGenerate = async () => {
    setStatus(`Submitting request to ${model}...`);
    setResult(null);
    
    // Simulate operational phases
    await new Promise(resolve => setTimeout(resolve, 800));
    setStatus('Analyzing prompt...');
    
    await new Promise(resolve => setTimeout(resolve, 1200));
    setStatus('Generation in progress...');
    
    const params = { prompt, aspectRatio, duration, resolution, motionStrength };
    const response = await studioService.processRequest(model === 'Geminigen' ? 'GeminigenStudio' : 'HunyuanVideoStudio', 'Generate', params);
    
    setStatus('Finalizing...');
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    setStatus(null);
    if (response.success) {
        setResult(response.result || (model === 'Hunyuan' ? 'https://example.com/generated-video.mp4' : 'Generation successful.'));
    } else {
        setResult(`Error: ${response.error}`);
    }
  };

  const isUrl = (s: string) => s.startsWith('http://') || s.startsWith('https://');

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">TrueArtAvatar SuperVid Hub</h1>
      
      <div className="space-y-4">
        <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Select Model</label>
            <select value={model} onChange={(e) => setModel(e.target.value as 'Geminigen' | 'Hunyuan')} className="w-full p-2 border rounded text-gray-900">
                <option value="Geminigen">TrueArtAvatar GenSuite Video</option>
                <option value="Hunyuan">TrueArtAvatar CineVid Video</option>
            </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Prompt</label>
          <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} className="w-full h-24 p-3 border rounded text-gray-900" placeholder="Describe the scene..." />
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Aspect Ratio</label>
            <select value={aspectRatio} onChange={(e) => setAspectRatio(e.target.value)} className="w-full p-2 border rounded text-gray-900">
              <option value="16:9">16:9 (Widescreen)</option>
              <option value="9:16">9:16 (Vertical)</option>
              <option value="1:1">1:1 (Square)</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Duration (seconds)</label>
            <input type="number" min="3" max="10" value={duration} onChange={(e) => setDuration(Number(e.target.value))} className="w-full p-2 border rounded text-gray-900" />
          </div>
          {model === 'Hunyuan' && (
            <>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Resolution</label>
                    <select value={resolution} onChange={(e) => setResolution(e.target.value)} className="w-full p-2 border rounded text-gray-900">
                        <option value="720p">720p</option>
                        <option value="1080p">1080p</option>
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Motion Strength (1-10)</label>
                    <input type="number" min="1" max="10" value={motionStrength} onChange={(e) => setMotionStrength(Number(e.target.value))} className="w-full p-2 border rounded text-gray-900" />
                </div>
            </>
          )}
        </div>
        
        <button onClick={handleGenerate} disabled={!!status} className="w-full bg-blue-600 text-white px-4 py-3 rounded font-medium hover:bg-blue-700 disabled:bg-gray-400">
          {status || `Generate Video (${model === 'Geminigen' ? 'TrueArtAvatar GenSuite' : 'TrueArtAvatar CineVid'})`}
        </button>
      </div>
      
      {result && (
        <div className="mt-8 pt-6 border-t border-gray-200">
            <h2 className="text-xl font-semibold mb-4 text-gray-800">Results</h2>
            <div className="bg-white p-4 border rounded shadow-sm">
                {isUrl(result) ? (
                    <div className="space-y-2">
                        <p className="text-sm text-gray-500">Generated Video:</p>
                        <video src={result} controls className="w-full rounded" />
                    </div>
                ) : (
                    <p className="text-gray-900">{result}</p>
                )}
            </div>
        </div>
      )}
    </div>
  );
};
export default SuperVideoHub;
