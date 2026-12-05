import React, { useState } from 'react';
import StudioBase from './StudioBase';
import { ChatMode } from '../types';
import { Link2 } from 'lucide-react';

const UrlShortenerStudio: React.FC = () => {
  const [url, setUrl] = useState('');
  return (
    <StudioBase mode={ChatMode.URL_SHORTENER_STUDIO} title="TrueArtAvatar ShortLink Studio">
      {(handleGenerate, loading) => (
        <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg space-y-4">
          <input type="text" value={url} onChange={e => setUrl(e.target.value)} className="w-full p-3 bg-gray-700 rounded-lg text-white" placeholder="Paste long URL..." />
          <button onClick={() => handleGenerate(`Shorten URL: ${url}`)} disabled={loading} className="w-full flex items-center justify-center gap-2 bg-green-500 p-3 rounded-lg hover:bg-green-600">
            <Link2 size={20} /> {loading ? 'Shortening...' : 'Shorten URL'}
          </button>
        </div>
      )}
    </StudioBase>
  );
};
export default UrlShortenerStudio;
