import React, { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stage, PerspectiveCamera } from '@react-three/drei';

interface RotatoStudioProps {
  onGenerate: (brief: any) => void;
  isSending: boolean;
}

const RotatoStudio: React.FC<RotatoStudioProps> = ({ onGenerate, isSending }) => {
  const [device, setDevice] = useState('iphone');
  const [rotation, setRotation] = useState(0);

  return (
    <div className="flex flex-col h-full bg-gray-900 text-white p-4">
      <h2 className="text-2xl font-bold mb-4">TrueArtAvatar Mockup3D Studio</h2>
      
      <div className="flex-1 bg-gray-800 rounded-lg overflow-hidden relative">
        <Canvas shadows camera={{ position: [0, 0, 5], fov: 50 }}>
          <PerspectiveCamera makeDefault position={[0, 0, 5]} />
          <OrbitControls makeDefault />
          <Stage environment="city" intensity={0.5}>
            {/* Simple representation of a device */}
            <mesh rotation={[0, rotation, 0]}>
              <boxGeometry args={[1, 2, 0.1]} />
              <meshStandardMaterial color={device === 'iphone' ? '#333' : '#eee'} />
            </mesh>
          </Stage>
        </Canvas>
      </div>

      <div className="mt-4 p-4 bg-gray-800 rounded-lg">
        <label className="block mb-2">Device</label>
        <select value={device} onChange={e => setDevice(e.target.value)} className="w-full p-2 bg-gray-700 rounded mb-4">
          <option value="iphone">TrueArtAvatar Mobile Frame</option>
          <option value="macbook">TrueArtAvatar Desktop Frame</option>
        </select>
        
        <label className="block mb-2">Rotation</label>
        <input type="range" min="0" max={Math.PI * 2} step="0.1" value={rotation} onChange={e => setRotation(parseFloat(e.target.value))} className="w-full mb-4" />
        
        <button 
          onClick={() => onGenerate({ device, rotation })}
          disabled={isSending}
          className="w-full p-3 bg-blue-600 rounded-lg font-bold"
        >
          {isSending ? 'Rendering...' : 'Export'}
        </button>
      </div>
    </div>
  );
};

export default RotatoStudio;
