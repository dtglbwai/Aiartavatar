import React, { useState, useRef } from 'react';
import { 
    WritingRoomTask,
    ActionBrief,
    CastingBrief,
    CinematographerBrief,
    LocationBrief,
    ProductionDesignBrief,
    StoryboardBrief
} from '../types';
import ActionChoreographer from './ActionChoreographer';
import CastingDirector from './CastingDirector';
import Cinematographer from './Cinematographer';
import LocationScout from './LocationScout';
import ProductionDesigner from './ProductionDesigner';
import StoryboardArtist from './StoryboardArtist';


interface WritingRoomProps {
  onGenerate: (payload: { task: WritingRoomTask; data: any; }) => void;
  isSending: boolean;
}

const TabButton: React.FC<{ label: string; isActive: boolean; onClick: () => void; }> = ({ label, isActive, onClick }) => (
    <button
        onClick={onClick}
        className={`px-4 py-2 text-sm font-medium rounded-t-lg focus:outline-none transition-colors whitespace-nowrap ${
            isActive ? 'bg-gray-700 text-white border-b-2 border-blue-500' : 'text-gray-400 hover:bg-gray-800 hover:text-white border-b-2 border-transparent'
        }`}
    >
        {label}
    </button>
);

const WritingRoom: React.FC<WritingRoomProps> = ({ onGenerate, isSending }) => {
  const [activeTask, setActiveTask] = useState<WritingRoomTask>(WritingRoomTask.FOCUS_WRITER);
  const [proofreadText, setProofreadText] = useState('');
  
  // Focus Writer State
  const [focusText, setFocusText] = useState('');
  const [tone, setTone] = useState('Neutral');
  const textAreaRef = useRef<HTMLTextAreaElement>(null);

  // Script State
  const [scriptText, setScriptText] = useState('');

  const handleContinueWriting = () => {
      onGenerate({ task: WritingRoomTask.FOCUS_WRITER, data: { action: 'continue', text: focusText, tone } });
  };

  const handleRewrite = (mode: 'shorten' | 'expand' | 'rephrase' | 'professional') => {
      onGenerate({ task: WritingRoomTask.FOCUS_WRITER, data: { action: 'rewrite', text: focusText, mode } });
  };

  const renderContent = () => {
    switch(activeTask) {
        case WritingRoomTask.FOCUS_WRITER:
            return (
                <div className="flex flex-col h-[600px]">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-lg font-semibold text-white">Focus Writer</h2>
                        <select 
                            value={tone} 
                            onChange={e => setTone(e.target.value)} 
                            className="bg-gray-700 text-sm p-1 rounded border border-gray-600 outline-none"
                        >
                            <option>Neutral</option>
                            <option>Professional</option>
                            <option>Casual</option>
                            <option>Creative</option>
                            <option>Witty</option>
                        </select>
                    </div>
                    
                    <textarea
                        ref={textAreaRef}
                        value={focusText}
                        onChange={e => setFocusText(e.target.value)}
                        placeholder="Start writing here... Use '++' to continue."
                        className="flex-grow w-full p-6 bg-[#1e1e1e] text-gray-200 text-lg leading-relaxed rounded-lg resize-none outline-none border border-gray-700 focus:border-blue-500/50 shadow-inner font-serif"
                    />
                    
                    <div className="mt-4 flex flex-wrap gap-2 items-center justify-between bg-gray-800 p-2 rounded-lg border border-gray-700">
                        <div className="flex gap-2">
                            <button onClick={() => handleRewrite('rephrase')} disabled={isSending || !focusText} className="px-3 py-1 text-sm bg-gray-700 hover:bg-gray-600 rounded text-gray-300">Rephrase</button>
                            <button onClick={() => handleRewrite('shorten')} disabled={isSending || !focusText} className="px-3 py-1 text-sm bg-gray-700 hover:bg-gray-600 rounded text-gray-300">Shorten</button>
                            <button onClick={() => handleRewrite('expand')} disabled={isSending || !focusText} className="px-3 py-1 text-sm bg-gray-700 hover:bg-gray-600 rounded text-gray-300">Expand</button>
                            <button onClick={() => handleRewrite('professional')} disabled={isSending || !focusText} className="px-3 py-1 text-sm bg-gray-700 hover:bg-gray-600 rounded text-gray-300">Make Pro</button>
                        </div>
                        <button 
                            onClick={handleContinueWriting} 
                            disabled={isSending || !focusText} 
                            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded font-medium flex items-center gap-2"
                        >
                            {isSending ? (
                                <span className="animate-pulse">Writing...</span>
                            ) : (
                                <><span>++</span> Continue Writing</>
                            )}
                        </button>
                    </div>
                </div>
            );
        case WritingRoomTask.PROOFREAD:
            return (
                <div className="space-y-4">
                    <textarea
                        value={proofreadText}
                        onChange={e => setProofreadText(e.target.value)}
                        placeholder="Paste the text you want to proofread here..."
                        rows={10}
                        className="w-full p-3 bg-gray-700 rounded-lg resize-y text-sm"
                    />
                    <button
                        onClick={() => onGenerate({ task: WritingRoomTask.PROOFREAD, data: { text: proofreadText } })}
                        disabled={isSending || !proofreadText.trim()}
                        className="w-full p-3 bg-blue-600 rounded-lg disabled:bg-gray-600 hover:bg-blue-700 font-semibold"
                    >
                        {isSending ? 'Analyzing...' : 'Proofread & Correct'}
                    </button>
                </div>
            );
        case WritingRoomTask.STORYBOARD:
            return <StoryboardArtist onGenerate={(brief: StoryboardBrief) => onGenerate({ task: WritingRoomTask.STORYBOARD, data: brief })} />;
        case WritingRoomTask.CASTING:
            return <CastingDirector onGenerate={(brief: CastingBrief) => onGenerate({ task: WritingRoomTask.CASTING, data: brief })} />;
        case WritingRoomTask.LOCATION:
            return <LocationScout onGenerate={(brief: LocationBrief) => onGenerate({ task: WritingRoomTask.LOCATION, data: brief })} />;
        case WritingRoomTask.DESIGN_PROPS:
            return <ProductionDesigner onGenerate={(brief: ProductionDesignBrief) => onGenerate({ task: WritingRoomTask.DESIGN_PROPS, data: brief })} />;
        case WritingRoomTask.CINEMATOGRAPHY:
            return <Cinematographer onGenerate={(brief: CinematographerBrief) => onGenerate({ task: WritingRoomTask.CINEMATOGRAPHY, data: brief })} />;
        case WritingRoomTask.ACTION:
            return <ActionChoreographer onGenerate={(brief: ActionBrief) => onGenerate({ task: WritingRoomTask.ACTION, data: brief })} />;
        case WritingRoomTask.SCRIPT:
            return (
                <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-white">Screenplay Writer</h3>
                    <textarea
                        value={scriptText}
                        onChange={e => setScriptText(e.target.value)}
                        placeholder="Write your scene ideas here..."
                        rows={12}
                        className="w-full p-4 bg-gray-700 text-gray-200 font-mono text-sm rounded-lg resize-y focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <button
                        onClick={() => onGenerate({ task: WritingRoomTask.SCRIPT, data: { text: scriptText } })}
                        disabled={isSending || !scriptText.trim()}
                        className="w-full p-3 bg-blue-600 rounded-lg disabled:bg-gray-600 hover:bg-blue-700 font-semibold"
                    >
                        {isSending ? 'Generating...' : 'Format as Screenplay'}
                    </button>
                </div>
            );
        default:
            return (
                <div className="flex flex-col items-center justify-center h-64 text-gray-400">
                    <p>Select a tool from the tabs above to get started.</p>
                </div>
            );
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-gray-800">
        <div className="flex border-b border-gray-700 overflow-x-auto custom-scrollbar">
            <TabButton label="Focus Writer" isActive={activeTask === WritingRoomTask.FOCUS_WRITER} onClick={() => setActiveTask(WritingRoomTask.FOCUS_WRITER)} />
            <TabButton label="Script" isActive={activeTask === WritingRoomTask.SCRIPT} onClick={() => setActiveTask(WritingRoomTask.SCRIPT)} />
            <TabButton label="Storyboard" isActive={activeTask === WritingRoomTask.STORYBOARD} onClick={() => setActiveTask(WritingRoomTask.STORYBOARD)} />
            <TabButton label="Casting" isActive={activeTask === WritingRoomTask.CASTING} onClick={() => setActiveTask(WritingRoomTask.CASTING)} />
            <TabButton label="Location" isActive={activeTask === WritingRoomTask.LOCATION} onClick={() => setActiveTask(WritingRoomTask.LOCATION)} />
            <TabButton label="Design" isActive={activeTask === WritingRoomTask.DESIGN_PROPS} onClick={() => setActiveTask(WritingRoomTask.DESIGN_PROPS)} />
            <TabButton label="Cinema" isActive={activeTask === WritingRoomTask.CINEMATOGRAPHY} onClick={() => setActiveTask(WritingRoomTask.CINEMATOGRAPHY)} />
            <TabButton label="Action" isActive={activeTask === WritingRoomTask.ACTION} onClick={() => setActiveTask(WritingRoomTask.ACTION)} />
            <TabButton label="Proofread" isActive={activeTask === WritingRoomTask.PROOFREAD} onClick={() => setActiveTask(WritingRoomTask.PROOFREAD)} />
        </div>
        <div className="flex-1 p-6 overflow-y-auto custom-scrollbar">
            {renderContent()}
        </div>
    </div>
  );
};

export default WritingRoom;