
import React, { useState, useRef } from 'react';
import { blobToBase64 } from '../utils/fileUtils';
import { MagicPhotoTask } from '../types';

interface MagicPhotoStudioProps {
    onGenerate: (task: MagicPhotoTask, payload: any) => void;
    isSending: boolean;
}

type Tab = 'portrait' | 'upscale' | 'baby' | 'faceswap';

const TabButton: React.FC<{ label: string; isActive: boolean; onClick: () => void; }> = ({ label, isActive, onClick }) => (
    <button
        onClick={onClick}
        className={`px-4 py-2 text-sm font-medium rounded-lg focus:outline-none transition-colors whitespace-nowrap ${
            isActive ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
        }`}
    >
        {label}
    </button>
);

const MagicPhotoStudio: React.FC<MagicPhotoStudioProps> = ({ onGenerate, isSending }) => {
    const [activeTab, setActiveTab] = useState<Tab>('portrait');
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Portrait Animator State
    const [paImage, setPaImage] = useState<string | null>(null);
    const [paPrompt, setPaPrompt] = useState('Smile gently and blink naturally.');

    // Smart Upscaler State
    const [suImage, setSuImage] = useState<string | null>(null);
    const [suMode, setSuMode] = useState<'Standard' | 'Creative'>('Standard');

    // Baby Generator State
    const [bgParent1, setBgParent1] = useState<string | null>(null);
    const [bgParent2, setBgParent2] = useState<string | null>(null);
    const [bgGender, setBgGender] = useState('Surprise me');

    // Face Swap State
    const [fsTarget, setFsTarget] = useState<string | null>(null);
    const [fsSource, setFsSource] = useState<string | null>(null);

    const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>, setter: (val: string | null) => void) => {
        const file = event.target.files?.[0];
        if (file) {
            const base64 = await blobToBase64(file);
            setter(base64);
        }
        // Reset input value to allow selecting same file again if needed
        event.target.value = '';
    };

    const handlePortraitSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (paImage && paPrompt.trim()) {
            onGenerate(MagicPhotoTask.PORTRAIT_ANIMATION, { imageBase64: paImage, prompt: paPrompt });
        }
    };

    const handleUpscaleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (suImage) {
            let prompt = "Upscale this image. High resolution, 4k, highly detailed, sharp focus, realistic texture, remastered, pristine quality.";
            if (suMode === 'Creative') {
                prompt += " Enhance lighting and details creatively, make it look cinematic.";
            }
            onGenerate(MagicPhotoTask.SMART_UPSCALE, { imageBase64: suImage, prompt });
        }
    };

    const handleBabySubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (bgParent1 && bgParent2) {
            const prompt = `Generate a photorealistic image of a cute baby that looks like a combination of the two people provided in the images. The baby should be a ${bgGender === 'Surprise me' ? 'baby' : bgGender}. High quality, detailed features, soft lighting.`;
            onGenerate(MagicPhotoTask.BABY_GENERATOR, { images: [bgParent1, bgParent2], prompt });
        }
    };

    const handleFaceSwapSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (fsTarget && fsSource) {
            const prompt = `Face Swap instruction: Take the face from the second image and seamlessly integrate it onto the body/head of the person in the first image. Maintain the lighting, skin tone, and angle of the first image. The result should be photorealistic.`;
            onGenerate(MagicPhotoTask.FACE_SWAP, { images: [fsTarget, fsSource], prompt });
        }
    };

    return (
        <div className="flex-1 flex flex-col items-center justify-start p-4 bg-gray-800 overflow-y-auto custom-scrollbar">
            <div className="w-full max-w-3xl bg-gray-900/50 p-6 rounded-2xl shadow-lg border border-gray-700/50">
                <div className="text-center mb-6">
                    <h1 className="text-2xl font-bold text-white">TrueArtAvatar MagicPhoto Studio</h1>
                    <p className="text-md text-gray-400 mt-2">Advanced AI tools for creative photo manipulation.</p>
                </div>

                <div className="flex justify-center gap-2 mb-6 overflow-x-auto pb-2">
                    <TabButton label="Living Portrait" isActive={activeTab === 'portrait'} onClick={() => setActiveTab('portrait')} />
                    <TabButton label="Smart Upscaler" isActive={activeTab === 'upscale'} onClick={() => setActiveTab('upscale')} />
                    <TabButton label="Baby Generator" isActive={activeTab === 'baby'} onClick={() => setActiveTab('baby')} />
                    <TabButton label="Face Swap" isActive={activeTab === 'faceswap'} onClick={() => setActiveTab('faceswap')} />
                </div>

                <div className="bg-gray-800/50 p-6 rounded-xl border border-gray-700">
                    {activeTab === 'portrait' && (
                        <form onSubmit={handlePortraitSubmit} className="space-y-6">
                            <div className="text-center text-sm text-gray-400 mb-4">Bring static photos to life with subtle motion.</div>
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">Upload Portrait</label>
                                <input type="file" accept="image/*" onChange={(e) => handleFileChange(e, setPaImage)} className="block w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:bg-blue-600 file:text-white hover:file:bg-blue-700 mb-2"/>
                                {paImage && <img src={paImage} alt="Preview" className="h-48 w-full object-contain rounded-lg bg-black/30" />}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">Motion Description</label>
                                <textarea value={paPrompt} onChange={e => setPaPrompt(e.target.value)} rows={2} className="w-full p-3 bg-gray-700 rounded-lg resize-y text-sm" />
                            </div>
                            <button type="submit" disabled={!paImage || isSending} className="w-full p-3 rounded-lg bg-blue-600 hover:bg-blue-700 font-semibold disabled:bg-gray-600">
                                {isSending ? 'Animating...' : 'Generate Living Photo'}
                            </button>
                        </form>
                    )}

                    {activeTab === 'upscale' && (
                        <form onSubmit={handleUpscaleSubmit} className="space-y-6">
                            <div className="text-center text-sm text-gray-400 mb-4">Enhance low-resolution images with AI.</div>
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">Upload Image</label>
                                <input type="file" accept="image/*" onChange={(e) => handleFileChange(e, setSuImage)} className="block w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:bg-blue-600 file:text-white hover:file:bg-blue-700 mb-2"/>
                                {suImage && <img src={suImage} alt="Preview" className="h-48 w-full object-contain rounded-lg bg-black/30" />}
                            </div>
                            <div className="flex gap-4">
                                <button type="button" onClick={() => setSuMode('Standard')} className={`flex-1 p-3 rounded-lg border ${suMode === 'Standard' ? 'border-blue-500 bg-blue-900/30' : 'border-gray-600'}`}>Standard Upscale</button>
                                <button type="button" onClick={() => setSuMode('Creative')} className={`flex-1 p-3 rounded-lg border ${suMode === 'Creative' ? 'border-purple-500 bg-purple-900/30' : 'border-gray-600'}`}>Creative Refine</button>
                            </div>
                            <button type="submit" disabled={!suImage || isSending} className="w-full p-3 rounded-lg bg-blue-600 hover:bg-blue-700 font-semibold disabled:bg-gray-600">
                                {isSending ? 'Upscaling...' : 'Upscale Image'}
                            </button>
                        </form>
                    )}

                    {activeTab === 'baby' && (
                        <form onSubmit={handleBabySubmit} className="space-y-6">
                            <div className="text-center text-sm text-gray-400 mb-4">Predict your future baby's look from two parents.</div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-2">Parent 1</label>
                                    <input type="file" accept="image/*" onChange={(e) => handleFileChange(e, setBgParent1)} className="block w-full text-sm text-gray-400 file:mr-2 file:py-1 file:px-3 file:rounded-full file:border-0 file:bg-blue-600 file:text-white mb-2"/>
                                    {bgParent1 && <img src={bgParent1} alt="Parent 1" className="h-32 w-full object-cover rounded-lg" />}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-2">Parent 2</label>
                                    <input type="file" accept="image/*" onChange={(e) => handleFileChange(e, setBgParent2)} className="block w-full text-sm text-gray-400 file:mr-2 file:py-1 file:px-3 file:rounded-full file:border-0 file:bg-blue-600 file:text-white mb-2"/>
                                    {bgParent2 && <img src={bgParent2} alt="Parent 2" className="h-32 w-full object-cover rounded-lg" />}
                                </div>
                            </div>
                            <div className="flex gap-2">
                                {['Boy', 'Girl', 'Surprise me'].map(g => (
                                    <button key={g} type="button" onClick={() => setBgGender(g)} className={`flex-1 py-2 rounded-lg border ${bgGender === g ? 'bg-blue-600 border-blue-600 text-white' : 'border-gray-600 text-gray-300'}`}>{g}</button>
                                ))}
                            </div>
                            <button type="submit" disabled={!bgParent1 || !bgParent2 || isSending} className="w-full p-3 rounded-lg bg-pink-600 hover:bg-pink-700 font-semibold disabled:bg-gray-600 text-white">
                                {isSending ? 'Predicting...' : 'Generate Future Baby'}
                            </button>
                        </form>
                    )}

                    {activeTab === 'faceswap' && (
                        <form onSubmit={handleFaceSwapSubmit} className="space-y-6">
                            <div className="text-center text-sm text-gray-400 mb-4">Seamlessly swap faces between photos.</div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-2">Target (Body/Scene)</label>
                                    <input type="file" accept="image/*" onChange={(e) => handleFileChange(e, setFsTarget)} className="block w-full text-sm text-gray-400 file:mr-2 file:py-1 file:px-3 file:rounded-full file:border-0 file:bg-blue-600 file:text-white mb-2"/>
                                    {fsTarget && <img src={fsTarget} alt="Target" className="h-32 w-full object-cover rounded-lg" />}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-2">Source Face</label>
                                    <input type="file" accept="image/*" onChange={(e) => handleFileChange(e, setFsSource)} className="block w-full text-sm text-gray-400 file:mr-2 file:py-1 file:px-3 file:rounded-full file:border-0 file:bg-blue-600 file:text-white mb-2"/>
                                    {fsSource && <img src={fsSource} alt="Source" className="h-32 w-full object-cover rounded-lg" />}
                                </div>
                            </div>
                            <button type="submit" disabled={!fsTarget || !fsSource || isSending} className="w-full p-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 font-semibold disabled:bg-gray-600 text-white">
                                {isSending ? 'Swapping...' : 'Swap Faces'}
                            </button>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
};

export default MagicPhotoStudio;
