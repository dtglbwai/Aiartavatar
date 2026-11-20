import React, { useState, useRef } from 'react';
import { blobToBase64 } from '../utils/fileUtils';
import { ColorGradePreset, VfxPreset, ColorVfxBrief } from '../types';

interface ColorVfxStudioProps {
    onGenerateVfx: (brief: ColorVfxBrief) => void;
    onGenerateStock: (prompt: string) => void;
    isSending: boolean;
}

type StudioTab = 'post-production' | 'stock-footage';

const PresetButton: React.FC<{ label: string; onClick: () => void; isActive: boolean }> = ({ label, onClick, isActive }) => (
    <button
        onClick={onClick}
        className={`px-3 py-2 text-xs rounded-lg transition-colors ${isActive ? 'bg-blue-600 text-white' : 'bg-gray-700 hover:bg-gray-600'}`}
    >
        {label}
    </button>
);

const ColorVfxStudio: React.FC<ColorVfxStudioProps> = ({ onGenerateVfx, onGenerateStock, isSending }) => {
    const [activeTab, setActiveTab] = useState<StudioTab>('post-production');
    
    // Post-Production State
    const [videoFile, setVideoFile] = useState<File | null>(null);
    const [videoPreviewUrl, setVideoPreviewUrl] = useState<string | null>(null);
    const [firstFrame, setFirstFrame] = useState<string | null>(null);
    const [selectedColor, setSelectedColor] = useState<ColorGradePreset>(ColorGradePreset.NONE);
    const [selectedVfx, setSelectedVfx] = useState<VfxPreset>(VfxPreset.NONE);
    const [customPrompt, setCustomPrompt] = useState('');
    
    // Stock Footage State
    const [stockPrompt, setStockPrompt] = useState('');

    const fileInputRef = useRef<HTMLInputElement>(null);
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            setVideoFile(file);
            const url = URL.createObjectURL(file);
            setVideoPreviewUrl(url);
            
            // Auto-extract the first frame
            const videoElement = document.createElement('video');
            videoElement.src = url;
            videoElement.muted = true;
            videoElement.onloadeddata = () => {
                videoElement.currentTime = 0.1; // Seek slightly to ensure frame is loaded
            };
            videoElement.onseeked = () => {
                const canvas = canvasRef.current;
                if (canvas) {
                    canvas.width = videoElement.videoWidth;
                    canvas.height = videoElement.videoHeight;
                    const ctx = canvas.getContext('2d');
                    ctx?.drawImage(videoElement, 0, 0, canvas.width, canvas.height);
                    setFirstFrame(canvas.toDataURL('image/jpeg'));
                }
                videoElement.remove();
            };
        }
    };
    
    const handleSubmitVfx = async (e: React.FormEvent) => {
        e.preventDefault();
        if (videoFile && firstFrame) {
            const videoBase64 = await blobToBase64(videoFile);
            const brief: ColorVfxBrief = {
                videoBase64,
                firstFrameBase64: firstFrame,
                colorGrade: selectedColor,
                vfx: selectedVfx,
                customPrompt,
            };
            onGenerateVfx(brief);
        }
    };

    const handleSubmitStock = (e: React.FormEvent) => {
        e.preventDefault();
        if (stockPrompt.trim()) {
            onGenerateStock(stockPrompt);
        }
    };

    const isVfxFormValid = videoFile && firstFrame && (selectedColor !== ColorGradePreset.NONE || selectedVfx !== VfxPreset.NONE || customPrompt.trim() !== '');

    const renderPostProductionTab = () => (
        <form onSubmit={handleSubmitVfx} className="space-y-6">
            <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">1. Upload Your Video</label>
                <input type="file" ref={fileInputRef} accept="video/mp4,video/webm" onChange={handleFileChange} className="hidden" />
                <button type="button" onClick={() => fileInputRef.current?.click()} className="w-full p-4 border-2 border-dashed border-gray-600 rounded-lg text-gray-400 hover:border-gray-500 hover:text-gray-300 transition">
                    {videoFile ? `Selected: ${videoFile.name}` : 'Click to select a video file'}
                </button>
                {videoPreviewUrl && <video ref={videoRef} src={videoPreviewUrl} controls className="w-full mt-4 rounded-lg bg-black max-h-64" />}
            </div>
            
            <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">2. Choose a Color Grade (Optional)</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {Object.values(ColorGradePreset).map(preset => (
                        <PresetButton key={preset} label={preset.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())} onClick={() => setSelectedColor(preset)} isActive={selectedColor === preset} />
                    ))}
                </div>
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">3. Add a Visual Effect (Optional)</label>
                 <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {Object.values(VfxPreset).map(preset => (
                        <PresetButton key={preset} label={preset.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())} onClick={() => setSelectedVfx(preset)} isActive={selectedVfx === preset} />
                    ))}
                </div>
            </div>

            <div>
                 <label htmlFor="custom-prompt" className="block text-sm font-medium text-gray-300 mb-2">4. Describe Custom Changes (Optional)</label>
                 <textarea id="custom-prompt" value={customPrompt} onChange={e => setCustomPrompt(e.target.value)} placeholder="e.g., 'Make the sky purple', 'add a lens flare in the top left corner'" rows={3} className="w-full p-2 bg-gray-700 rounded-lg text-sm" />
            </div>

            <div className="pt-2">
                <button type="submit" disabled={!isVfxFormValid || isSending} className="w-full p-3 rounded-lg bg-blue-600 hover:bg-blue-700 font-semibold disabled:bg-gray-600 flex items-center justify-center gap-2">
                    {isSending ? 'Applying Effects...' : 'Generate New Video'}
                </button>
            </div>
        </form>
    );
    
    const renderStockFootageTab = () => (
         <form onSubmit={handleSubmitStock} className="space-y-6 flex flex-col items-center justify-center text-center h-full">
            <h2 className="text-xl font-bold text-white">AI B-Roll Generator</h2>
            <p className="text-sm text-gray-400">Describe any video clip you can imagine, and the AI will create it for you.</p>
             <div className="w-full max-w-lg">
                <textarea value={stockPrompt} onChange={e => setStockPrompt(e.target.value)} placeholder="e.g., 'A drone shot flying over a misty forest at sunrise, cinematic, 4K'" rows={4} className="w-full p-3 bg-gray-700 rounded-lg text-sm" />
             </div>
              <div className="pt-2 w-full max-w-lg">
                <button type="submit" disabled={!stockPrompt.trim() || isSending} className="w-full p-3 rounded-lg bg-blue-600 hover:bg-blue-700 font-semibold disabled:bg-gray-600 flex items-center justify-center gap-2">
                    {isSending ? 'Generating Clip...' : 'Generate Stock Footage'}
                </button>
            </div>
         </form>
    );

    return (
        <div className="flex-1 flex flex-col items-center justify-start p-4 bg-gray-800 overflow-y-auto custom-scrollbar">
            <div className="w-full max-w-3xl bg-gray-900/50 p-6 rounded-2xl shadow-lg border border-gray-700/50">
                <div className="flex justify-center border-b border-gray-700 mb-6">
                    <button onClick={() => setActiveTab('post-production')} className={`flex-1 py-2 text-sm font-semibold ${activeTab === 'post-production' ? 'text-blue-400 border-b-2 border-blue-400' : 'text-gray-400 hover:text-white'}`}>
                        Video Post-Production
                    </button>
                     <button onClick={() => setActiveTab('stock-footage')} className={`flex-1 py-2 text-sm font-semibold ${activeTab === 'stock-footage' ? 'text-blue-400 border-b-2 border-blue-400' : 'text-gray-400 hover:text-white'}`}>
                        Stock Footage Generator
                    </button>
                </div>

                {activeTab === 'post-production' ? renderPostProductionTab() : renderStockFootageTab()}
            </div>
            <canvas ref={canvasRef} className="hidden" />
        </div>
    );
};

export default ColorVfxStudio;
