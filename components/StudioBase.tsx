import React, { useState, useEffect } from 'react';
import { collection, addDoc, query, where, onSnapshot, orderBy, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../services/firebase';
import { Generation } from '../types';
import { Bot, Zap, History, Loader2 } from 'lucide-react';

const API_LABEL_MAP: Record<string, string> = {
  gemini: 'TrueArtAvatar Core-API',
  elevenlabs: 'TrueArtAvatar Voice-API',
  runway: 'TrueArtAvatar Motion-API',
  reve: 'TrueArtAvatar Ads-API',
};

const normalizeStudioTitle = (rawTitle: string): string => {
  if (!rawTitle) return 'TrueArtAvatar Studio';
  if (rawTitle.startsWith('TrueArtAvatar')) return rawTitle;
  return `TrueArtAvatar ${rawTitle}`;
};

interface StudioBaseProps {
  mode: string;
  title: string;
  requiredApis?: ('gemini' | 'elevenlabs' | 'runway' | 'reve')[];
  children: ((handleGenerate: (prompt: string) => Promise<string>, loading: boolean) => React.ReactNode) | React.ReactNode;
}

const StudioBase: React.FC<StudioBaseProps> = ({ mode, title, requiredApis, children }) => {
  const displayTitle = normalizeStudioTitle(title);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<Generation[]>([]);
  const [lastResult, setLastResult] = useState<any>(null);
  const [connections, setConnections] = useState<Record<string, boolean>>({});

  useEffect(() => {
    // In a real app, this would fetch from Firestore/User Settings
    setConnections({ gemini: false, elevenlabs: false, runway: false, reve: false });
  }, []);

  const isConnected = !requiredApis || requiredApis.every(api => connections[api]);

  useEffect(() => {
    if (!auth.currentUser) return;
    const q = query(
      collection(db, 'generations'), 
      where('mode', '==', mode), 
      where('userId', '==', auth.currentUser.uid),
      orderBy('createdAt', 'desc')
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setHistory(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Generation)));
    });
    return unsubscribe;
  }, [mode]);

  const handleGenerate = async (prompt: string) => {
    setLoading(true);
    setLastResult(null);
    try {
      const response = await fetch(`/api/studio/${mode}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'generate', data: { prompt } })
      });
      const data = await response.json();
      
      const result = data.result || 'Failed to generate';
      setLastResult(result);

      if (auth.currentUser?.uid) {
        try {
          await addDoc(collection(db, 'generations'), {
            mode,
            prompt,
            result,
            createdAt: serverTimestamp(),
            userId: auth.currentUser.uid
          });
        } catch (firestoreErr) {
          console.warn('History persistence skipped:', firestoreErr);
        }
      }
      return result;
    } catch (error) {
      console.error('Generation failed', error);
      const errResult = 'Generation failed';
      setLastResult(errResult);
      return errResult;
    } finally {
      setLoading(false);
    }
  };

const renderResult = (result: any) => {
    const download = async (url: string, filename: string) => {
        const response = await fetch(url);
        const blob = await response.blob();
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = filename;
        a.click();
    };

    const downloadText = (text: string, filename: string) => {
        const blob = new Blob([text], { type: 'text/plain' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = filename;
        a.click();
    };

    if (typeof result === 'object' && result !== null) {
        if (result.type === 'video') return (
            <div>
                <video src={result.url} controls className="w-full mt-2 rounded" />
                <button onClick={() => download(result.url, 'video.mp4')} className="mt-2 text-sm text-blue-400 hover:text-blue-300 underline">Download Video</button>
            </div>
        );
        if (result.type === 'image') return (
            <div>
                <img src={result.url} alt="Result" className="w-full mt-2 rounded" />
                <button onClick={() => download(result.url, 'image.png')} className="mt-2 text-sm text-blue-400 hover:text-blue-300 underline">Download Image</button>
            </div>
        );
        if (result.type === 'audio') return (
            <div>
                <audio src={result.url} controls className="w-full mt-2" />
                <button onClick={() => download(result.url, 'audio.mp3')} className="mt-2 text-sm text-blue-400 hover:text-blue-300 underline">Download Audio</button>
            </div>
        );
        if (result.type === 'text') return (
            <div>
                <p className="text-base text-white mt-1 whitespace-pre-wrap">{result.content}</p>
                <button onClick={() => downloadText(result.content, 'output.txt')} className="mt-2 text-sm text-blue-400 hover:text-blue-300 underline">Download Text</button>
            </div>
        );
        return <pre className="text-sm text-gray-200 mt-1 whitespace-pre-wrap">{JSON.stringify(result, null, 2)}</pre>;
    }
    return <p className="text-base text-white mt-1 p-4 bg-gray-900 rounded-lg">{String(result)}</p>;
};

return (
    <div className="p-8 bg-gray-950 min-h-screen text-gray-100 space-y-8">
      <h1 className="text-3xl font-bold">{displayTitle}</h1>
      
      {!isConnected ? (
        <div className="bg-yellow-900/20 p-8 rounded-xl border border-yellow-700 text-center">
            <h2 className="text-xl font-bold text-yellow-500 mb-2">API Connection Required</h2>
            <p className="mb-4">This studio requires {requiredApis?.map(api => API_LABEL_MAP[api] || `TrueArtAvatar ${api}-API`).join(', ')} to function.</p>
            <button 
                onClick={() => {
                    // Simulate connection for now
                    setConnections(prev => ({ ...prev, ...Object.fromEntries(requiredApis!.map(a => [a, true])) }));
                }}
                className="bg-yellow-600 px-4 py-2 rounded-lg hover:bg-yellow-700"
            >
                Connect APIs Now
            </button>
        </div>
      ) : (
        typeof children === 'function' ? children(handleGenerate, loading) : children
      )}
      
      {lastResult && (
        <div className="bg-gray-800 p-6 rounded-xl border border-blue-500">
            <h2 className="text-xl font-semibold mb-4">Latest Result</h2>
            {renderResult(lastResult)}
        </div>
      )}
      
      <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2"><History /> History</h2>
        <div className="space-y-4">
            {history.map(item => (
                <div key={item.id} className="p-4 bg-gray-700 rounded-lg">
                    <p className="text-sm font-medium">{item.prompt}</p>
                    {renderResult(item.result)}
                </div>
            ))}
        </div>
      </div>
    </div>
  );
};

export default StudioBase;
