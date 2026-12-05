import React, { useState } from 'react';

interface YouTubeControlsProps {
  onLoad: (videoId: string) => void;
  isLoading: boolean;
}

const YouTubeControls: React.FC<YouTubeControlsProps> = ({ onLoad, isLoading }) => {
  const [url, setUrl] = useState('');
  const [error, setError] = useState<string | null>(null);

  const extractVideoId = (inputUrl: string): string | null => {
    const regex = /(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/(?:[^\/\n\s]+\/\S+\/|(?:v|e(?:mbed)?)\/|\S*?[?&]v=)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;
    const match = inputUrl.match(regex);
    return match ? match[1] : null;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const videoId = extractVideoId(url);
    if (videoId) {
      onLoad(videoId);
    } else {
      setError('Invalid video URL. Please provide a valid TrueArtAvatar VidChannel / share video link.');
    }
  };

  return (
    <div>
      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        <input
          type="text"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="Paste video share URL here..."
          className="flex-grow bg-gray-700 text-gray-100 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          disabled={isLoading}
        />
        <button
          type="submit"
          disabled={isLoading || !url}
          className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed"
        >
          Load
        </button>
      </form>
      {error && <p className="text-red-400 text-sm mt-2">{error}</p>}
    </div>
  );
};

export default YouTubeControls;
