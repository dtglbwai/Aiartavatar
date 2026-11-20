import React, { useState } from 'react';
import { Garment } from '../types';
import { addDoc, collection } from 'firebase/firestore';
import { db, auth } from '../services/firebase';

interface WardrobeProps {
  garments: Garment[];
}

const Wardrobe: React.FC<WardrobeProps> = ({ garments }) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');

  const [isIdentifying, setIsIdentifying] = useState(false);
  const [aiResponse, setAiResponse] = useState('');

  const handleAddGarment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) return;
    
    await addDoc(collection(db, 'users', auth.currentUser.uid, 'garments'), {
      name,
      brand,
      type: 'other',
      color: 'unknown',
      imageUrl: 'https://via.placeholder.com/150',
      tags: [],
    });
    setName('');
    setBrand('');
    setShowAddForm(false);
  };

  const handleIdentify = () => {
    setIsIdentifying(true);
    // Placeholder for real AI identification integration
    setTimeout(() => {
      setIsIdentifying(false);
      setAiResponse('AI identification initialized. Please upload an image.');
    }, 1000);
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Your Wardrobe</h1>
        <div className="space-x-2">
            <button onClick={handleIdentify} className="bg-purple-600 text-white px-4 py-2 rounded-lg">AI Identify/Style</button>
            <button onClick={() => setShowAddForm(true)} className="bg-blue-600 text-white px-4 py-2 rounded-lg">Add Garment</button>
        </div>
      </div>
      
      {aiResponse && <div className="mb-6 p-4 bg-purple-100 text-purple-900 rounded-lg">{aiResponse}</div>}

      {showAddForm && (
        <form onSubmit={handleAddGarment} className="mb-6 p-4 border rounded-lg">
            <input value={name} onChange={e => setName(e.target.value)} placeholder="Garment Name" className="p-2 border rounded mr-2" />
            <input value={brand} onChange={e => setBrand(e.target.value)} placeholder="Brand" className="p-2 border rounded mr-2" />
            <button type="submit" className="bg-green-600 text-white px-4 py-2 rounded-lg">Save</button>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {garments.map(garment => (
          <div key={garment.id} className="border p-4 rounded-lg shadow-sm">
            <img src={garment.imageUrl} alt={garment.name} className="w-full h-48 object-cover mb-4 rounded" />
            <h2 className="font-semibold text-lg">{garment.name}</h2>
            {garment.brand && <p className="text-sm text-gray-500">{garment.brand}</p>}
            <p className="text-sm text-gray-600">{garment.type} - {garment.color}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Wardrobe;
