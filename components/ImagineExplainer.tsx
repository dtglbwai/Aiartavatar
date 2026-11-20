import React, { useState } from 'react';

interface ImagineExplainerProps {
  onGenerate: (explanation: string) => void;
}

const ImagineExplainer: React.FC<ImagineExplainerProps> = ({ onGenerate }) => {
  const [prompt, setPrompt] = useState('');
  const [explanation, setExplanation] = useState('');
  const [isExplaining, setIsExplaining] = useState(false);

  const handleImagine = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    setIsExplaining(true);
    // Simulate API call to Gemini to explain/imagine
    try {
        // In a real scenario, use geminiService here
        // const result = await geminiService.generateText(`Explain or imagine the following: ${prompt}`);
        // For now, simulate
        setTimeout(() => {
            setExplanation(`Imagining: "${prompt}"... This concept evokes feelings of creativity, possibility, and wonder. It suggests a vision of a future where... [Generated explanation]`);
            setIsExplaining(false);
            onGenerate(prompt);
        }, 1500);
    } catch (error) {
        console.error(error);
        setIsExplaining(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4 bg-gray-800 overflow-y-auto custom-scrollbar">
      <div className="w-full max-w-2xl bg-gray-900/50 p-6 rounded-2xl shadow-lg border border-gray-700/50">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-white">AI Imagine Explainer</h1>
          <p className="text-md text-gray-400 mt-2">Enter a concept and let AI imagine and explain it.</p>
        </div>
        <form onSubmit={handleImagine} className="space-y-4">
          <textarea
            value={prompt}
            onChange={e => setPrompt(e.target.value)}
            placeholder="Enter something to imagine/explain (e.g., 'A world without gravity', 'A futuristic city made of light')"
            rows={4}
            className="w-full p-2 bg-gray-700 text-gray-100 rounded-lg resize-y focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            disabled={!prompt.trim() || isExplaining}
            className="w-full px-6 py-3 rounded-lg bg-purple-600 hover:bg-purple-700 text-white font-semibold transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed"
          >
            {isExplaining ? 'Imagining...' : 'Imagine & Explain'}
          </button>
        </form>
        {explanation && (
          <div className="mt-6 p-4 bg-gray-800 rounded-lg border border-gray-700 text-gray-200">
            <h3 className="font-bold mb-2">Explanation:</h3>
            <p>{explanation}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ImagineExplainer;
