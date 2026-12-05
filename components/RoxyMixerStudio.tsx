import React, { useState } from 'react';

const ChannelStrip: React.FC<{ channel: number }> = ({ channel }) => {
    const [gain, setGain] = useState(50);
    const [high, setHigh] = useState(50);
    const [mid, setMid] = useState(50);
    const [low, setLow] = useState(50);
    const [fader, setFader] = useState(70);
    const [cue, setCue] = useState(false);

    return (
        <div className="flex flex-col items-center bg-gray-900 p-4 border-r border-gray-700 w-32">
            <h3 className="text-white font-bold mb-4">CH {channel}</h3>
            
            {/* Knobs */}
            <div className="flex flex-col gap-3 mb-6">
                <div className="flex flex-col items-center">
                    <label className="text-xs text-gray-400">GAIN</label>
                    <input type="range" min="0" max="100" value={gain} onChange={e => setGain(Number(e.target.value))} className="w-12 h-12 rounded-full accent-blue-500" />
                </div>
                <div className="flex flex-col items-center">
                    <label className="text-xs text-gray-400">HIGH</label>
                    <input type="range" min="0" max="100" value={high} onChange={e => setHigh(Number(e.target.value))} className="w-10 h-10 rounded-full accent-blue-500" />
                </div>
                <div className="flex flex-col items-center">
                    <label className="text-xs text-gray-400">MID</label>
                    <input type="range" min="0" max="100" value={mid} onChange={e => setMid(Number(e.target.value))} className="w-10 h-10 rounded-full accent-blue-500" />
                </div>
                <div className="flex flex-col items-center">
                    <label className="text-xs text-gray-400">LOW</label>
                    <input type="range" min="0" max="100" value={low} onChange={e => setLow(Number(e.target.value))} className="w-10 h-10 rounded-full accent-blue-500" />
                </div>
            </div>

            {/* Cue Button */}
            <button onClick={() => setCue(!cue)} className={`w-8 h-8 rounded-full mb-4 ${cue ? 'bg-yellow-500' : 'bg-gray-700'}`}>CUE</button>

            {/* Fader */}
            <input type="range" min="0" max="100" value={fader} onChange={e => setFader(Number(e.target.value))} className="w-32 h-2 accent-blue-500 rotate-90" />
        </div>
    );
};

const RoxyMixerStudio: React.FC = () => {
    return (
        <div className="p-6 bg-gray-950 min-h-screen text-gray-100">
            <h1 className="text-2xl font-bold mb-6">TrueArtAvatar MixDesk Studio</h1>
            
            <div className="flex bg-gray-800 p-4 rounded-xl border border-gray-700 shadow-2xl">
                <ChannelStrip channel={1} />
                <ChannelStrip channel={2} />
                <ChannelStrip channel={3} />
                
                {/* Master Section */}
                <div className="flex flex-col items-center bg-gray-900 p-4 w-40">
                    <h3 className="text-white font-bold mb-4">MASTER</h3>
                    <div className="flex flex-col items-center mb-6">
                        <label className="text-xs text-gray-400">MASTER LEVEL</label>
                        <input type="range" min="0" max="100" className="w-12 h-12 rounded-full accent-red-500" />
                    </div>
                    
                    <div className="flex flex-col items-center mb-6">
                        <label className="text-xs text-gray-400">CUE MIX</label>
                        <input type="range" min="0" max="100" className="w-10 h-10 rounded-full accent-yellow-500" />
                    </div>
                </div>
            </div>

            {/* Crossfader */}
            <div className="mt-8 bg-gray-800 p-4 rounded-xl border border-gray-700">
                <h3 className="text-white font-bold mb-4">CROSSFADER</h3>
                <input type="range" min="0" max="100" className="w-full h-4 accent-white" />
            </div>
        </div>
    );
};

export default RoxyMixerStudio;
