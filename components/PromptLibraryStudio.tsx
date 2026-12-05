import React, { useState, useEffect } from 'react';

interface Prompt {
  title: string;
  description: string;
}

const PromptLibraryStudio: React.FC = () => {
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');

  useEffect(() => {
    const saved = localStorage.getItem('ai-prompts');
    if (saved) {
      setPrompts(JSON.parse(saved));
    } else {
      setPrompts([
        { title: 'Cinematic Lighting Prompt', description: 'Generate optimal lighting setups...' },
        { title: 'Character Block Planner', description: 'Create scene blocking schemas...' },
      ]);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('ai-prompts', JSON.stringify(prompts));
  }, [prompts]);

  const addPrompt = () => {
    if (newTitle && newDescription) {
      setPrompts([...prompts, { title: newTitle, description: newDescription }]);
      setNewTitle('');
      setNewDescription('');
    }
  };

  const deletePrompt = (index: number) => {
    setPrompts(prompts.filter((_, i) => i !== index));
  };

  return (
    <div className="p-6 bg-gray-950 min-h-screen text-white">
      <h1 className="text-2xl font-bold mb-4">TrueArtAvatar PromptLib Studio</h1>
      <p className="mb-6 text-gray-400">Manage and store prompts for TrueArtAvatar cinematic AI generation.</p>
      
      <div className="mb-8 p-4 border border-gray-700 rounded-lg bg-gray-900">
        <h2 className="text-lg font-semibold mb-2">Add New Prompt</h2>
        <input 
          className="w-full p-2 mb-2 bg-gray-800 border border-gray-600 rounded"
          placeholder="Title"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
        />
        <textarea 
          className="w-full p-2 mb-2 bg-gray-800 border border-gray-600 rounded"
          placeholder="Description"
          value={newDescription}
          onChange={(e) => setNewDescription(e.target.value)}
        />
        <button 
          className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded text-white font-bold"
          onClick={addPrompt}
        >
          Add Prompt
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {prompts.map((p, i) => (
            <div key={i} className="p-4 border border-gray-700 rounded shadow bg-gray-900">
                <h3 className="font-semibold">{p.title}</h3>
                <p className="text-sm text-gray-400">{p.description}</p>
                <div className="mt-2 flex gap-2">
                    <button className="text-blue-400 font-bold">Use Prompt</button>
                    <button className="text-red-400 font-bold" onClick={() => deletePrompt(i)}>Delete</button>
                </div>
            </div>
        ))}
      </div>
    </div>
  );
};

export default PromptLibraryStudio;
