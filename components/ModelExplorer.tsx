import React, { useState } from 'react';
import {
    AvailableTextModels,
    AvailableImageModels,
    AvailableVideoModels,
    ImageAspectRatio,
    VideoAspectRatio,
    VideoResolution,
} from '../types';

interface ModelExplorerProps {
    onGenerate: (payload: {
        task: 'text' | 'image' | 'video';
        model: string;
        prompt: string;
        aspectRatio?: ImageAspectRatio | VideoAspectRatio;
        resolution?: VideoResolution;
    }) => void;
    isSending: boolean;
}

type Task = 'text' | 'image' | 'video';

const ModelExplorer: React.FC<ModelExplorerProps> = ({ onGenerate, isSending }) => {
    const [task, setTask] = useState<Task>('text');
    const [model, setModel] = useState<string>(AvailableTextModels.FLASH);
    const [prompt, setPrompt] = useState('');

    // Task-specific settings
    const [imageAspectRatio, setImageAspectRatio] = useState<ImageAspectRatio>(ImageAspectRatio.ONE_TO_ONE);
    const [videoAspectRatio, setVideoAspectRatio] = useState<VideoAspectRatio>(VideoAspectRatio.SIXTEEN_TO_NINE);
    const [videoResolution, setVideoResolution] = useState<VideoResolution>(VideoResolution.R720P);

    const handleTaskChange = (newTask: Task) => {
        setTask(newTask);
        // Reset model when task changes
        if (newTask === 'text') setModel(AvailableTextModels.FLASH);
        if (newTask === 'image') setModel(AvailableImageModels.IMAGEN);
        if (newTask === 'video') setModel(AvailableVideoModels.VEO_FAST);
    };

    const handleSubmit = () => {
        const payload: any = { task, model, prompt };
        if (task === 'image') {
            payload.aspectRatio = imageAspectRatio;
        }
        if (task === 'video') {
            payload.aspectRatio = videoAspectRatio;
            payload.resolution = videoResolution;
        }
        onGenerate(payload);
    };
    
    const renderModelSelector = () => {
        let models: { [key: string]: string } = {};
        if (task === 'text') models = AvailableTextModels;
        if (task === 'image') models = AvailableImageModels;
        if (task === 'video') models = AvailableVideoModels;

        return (
            <select value={model} onChange={e => setModel(e.target.value)} className="w-full p-2 bg-gray-700 rounded-lg">
                {Object.entries(models).map(([key, value]) => (
                    <option key={value} value={value}>{key.replace(/_/g, ' ').toUpperCase()} ({value.split('/')[0]})</option>
                ))}
            </select>
        );
    };
    
    return (
        <div className="flex-1 flex flex-col items-center justify-start p-4 bg-gray-800 overflow-y-auto custom-scrollbar">
            <div className="w-full max-w-3xl bg-gray-900/50 p-6 rounded-2xl shadow-lg border border-gray-700/50">
                <div className="text-center mb-6">
                    <h1 className="text-2xl font-bold text-white">Model Explorer</h1>
                    <p className="text-md text-gray-400 mt-2">Test and compare different AI models for various tasks.</p>
                </div>
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-1">1. Select a Task</label>
                        <select value={task} onChange={e => handleTaskChange(e.target.value as Task)} className="w-full p-2 bg-gray-700 rounded-lg">
                            <option value="text">Text Generation</option>
                            <option value="image">Image Generation</option>
                            <option value="video">Video Generation</option>
                        </select>
                    </div>
                     <div>
                        <label className="block text-sm font-medium text-gray-300 mb-1">2. Select a Model</label>
                        {renderModelSelector()}
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-1">3. Enter Your Prompt</label>
                        <textarea value={prompt} onChange={e => setPrompt(e.target.value)} rows={6} className="w-full p-2 bg-gray-700 rounded-lg resize-y" />
                    </div>
                    {task === 'image' && (
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-1">Image Aspect Ratio</label>
                            <select value={imageAspectRatio} onChange={e => setImageAspectRatio(e.target.value as ImageAspectRatio)} className="w-full p-2 bg-gray-700 rounded-lg">
                                {Object.values(ImageAspectRatio).map(r => <option key={r} value={r}>{r}</option>)}
                            </select>
                        </div>
                    )}
                     {task === 'video' && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                             <div>
                                <label className="block text-sm font-medium text-gray-300 mb-1">Video Aspect Ratio</label>
                                <select value={videoAspectRatio} onChange={e => setVideoAspectRatio(e.target.value as VideoAspectRatio)} className="w-full p-2 bg-gray-700 rounded-lg">
                                    {Object.values(VideoAspectRatio).map(r => <option key={r} value={r}>{r}</option>)}
                                </select>
                            </div>
                             <div>
                                <label className="block text-sm font-medium text-gray-300 mb-1">Video Resolution</label>
                                <select value={videoResolution} onChange={e => setVideoResolution(e.target.value as VideoResolution)} className="w-full p-2 bg-gray-700 rounded-lg">
                                    {Object.values(VideoResolution).map(r => <option key={r} value={r}>{r}</option>)}
                                </select>
                            </div>
                        </div>
                    )}
                    <button onClick={handleSubmit} disabled={!prompt || isSending} className="w-full p-3 bg-blue-600 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-600">
                        {isSending ? 'Generating...' : 'Run Model'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ModelExplorer;
