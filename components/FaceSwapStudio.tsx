import React, { useState } from 'react';
import { blobToBase64 } from '../utils/fileUtils';

interface FaceSwapStudioProps {
    onGenerate: (payload: { images: string[], prompt: string }) => void;
    isSending: boolean;
}

const FaceSwapStudio: React.FC<FaceSwapStudioProps> = ({ onGenerate, isSending }) => {
    const [targetImage, setTargetImage] = useState<string | null>(null);
    const [sourceFace, setSourceFace] = useState<string | null>(null);

    const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>, setImage: (b64: string) => void) => {
        const file = event.target.files?.[0];
        if (file) {
            const base64 = await blobToBase64(file);
            setImage(base64);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (targetImage && sourceFace) {
            // Note: We send Target first, Source second.
            const prompt = `Face Swap instruction: Take the face from the second image and seamlessly integrate it onto the body/head of the person in the first image. Maintain the lighting, skin tone, and angle of the first image. The result should be photorealistic.`;
            onGenerate({ images: [targetImage, sourceFace], prompt });
        }
    };

    return (
        <div className="flex-1 flex flex-col items-center justify-start p-4 bg-gray-800 overflow-y-auto custom-scrollbar">
            <div className="w-full max-w-3xl bg-gray-900/50 p-6 rounded-2xl shadow-lg border border-gray-700/50">
                <div className="text-center mb-6">
                    <h1 className="text-2xl font-bold text-white">AI Face Swap Studio</h1>
                    <p className="text-md text-gray-400 mt-2">Seamlessly swap faces between photos.</p>
                </div>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">1. Target Image (Body/Scene)</label>
                            <input type="file" accept="image/*" onChange={(e) => handleFileChange(e, setTargetImage)} className="block w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:bg-blue-600 file:text-white hover:file:bg-blue-700 mb-2"/>
                            {targetImage && <img src={targetImage} alt="Target" className="h-48 w-full object-cover rounded-lg border border-gray-600" />}
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">2. Source Face (Face to use)</label>
                            <input type="file" accept="image/*" onChange={(e) => handleFileChange(e, setSourceFace)} className="block w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:bg-blue-600 file:text-white hover:file:bg-blue-700 mb-2"/>
                            {sourceFace && <img src={sourceFace} alt="Source" className="h-48 w-full object-cover rounded-lg border border-gray-600" />}
                        </div>
                    </div>

                    <div className="pt-2">
                        <button
                            type="submit"
                            disabled={!targetImage || !sourceFace || isSending}
                            className="w-full p-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 font-semibold disabled:bg-gray-600 flex items-center justify-center gap-2 text-white"
                        >
                            {isSending ? 'Swapping...' : 'Swap Faces'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default FaceSwapStudio;