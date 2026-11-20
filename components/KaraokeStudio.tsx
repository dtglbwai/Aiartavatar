import React, { useState, useRef, useEffect } from 'react';

const KaraokeStudio: React.FC = () => {
  const [micVolume, setMicVolume] = useState(0.5);
  const [musicVolume, setMusicVolume] = useState(0.5);
  const [echo, setEcho] = useState(0.3);
  const [isPlaying, setIsPlaying] = useState(false);
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const micGainNode = useRef<GainNode | null>(null);
  const musicGainNode = useRef<GainNode | null>(null);
  const echoNode = useRef<DelayNode | null>(null);

  useEffect(() => {
    return () => {
        if(audioContextRef.current) {
            audioContextRef.current.close();
        }
    };
  }, []);

  const startKaraoke = async () => {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    const ctx = new AudioContext();
    audioContextRef.current = ctx;

    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const micSource = ctx.createMediaStreamSource(stream);
    
    const micGain = ctx.createGain();
    micGain.gain.value = micVolume;
    micGainNode.current = micGain;
    
    const musicGain = ctx.createGain();
    musicGain.gain.value = musicVolume;
    musicGainNode.current = musicGain;

    const echo = ctx.createDelay();
    echo.delayTime.value = 0.3; // Echo delay
    echoNode.current = echo;

    const echoFeedback = ctx.createGain();
    echoFeedback.gain.value = echo;

    micSource.connect(micGain).connect(ctx.destination);
    micGain.connect(echo).connect(echoFeedback).connect(echo); // Echo loop
    echo.connect(ctx.destination);

    setIsPlaying(true);
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Karaoke Mixer</h1>
      
      <div className="space-y-4">
        <div>
            <label className="block text-sm font-medium">Mic Volume</label>
            <input type="range" min="0" max="1" step="0.1" value={micVolume} onChange={e => {
                const val = parseFloat(e.target.value);
                setMicVolume(val);
                if(micGainNode.current) micGainNode.current.gain.value = val;
            }} className="w-full" />
        </div>
        
        <div>
            <label className="block text-sm font-medium">Echo</label>
            <input type="range" min="0" max="0.8" step="0.1" value={echo} onChange={e => {
                const val = parseFloat(e.target.value);
                setEcho(val);
                // Need a way to update feedback gain... simplified for now
            }} className="w-full" />
        </div>
      </div>

      <button onClick={startKaraoke} className="mt-6 bg-blue-600 text-white px-4 py-2 rounded-lg">
        {isPlaying ? 'Mixer Active' : 'Start Mixer'}
      </button>
    </div>
  );
};

export default KaraokeStudio;
