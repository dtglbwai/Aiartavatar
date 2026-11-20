import React from 'react';
import { ToolSettings, ToolType } from '../types';

interface ToolbarProps {
  settings: ToolSettings;
  onSettingsChange: (newSettings: Partial<ToolSettings>) => void;
}

const COLORS = ['#FFFFFF', '#000000', '#EF4444', '#3B82F6', '#22C55E', '#EAB308', '#A855F7'];

const Toolbar: React.FC<ToolbarProps> = ({ settings, onSettingsChange }) => {
  return (
    <div className="bg-gray-900 p-2 flex flex-wrap justify-center items-center gap-x-6 gap-y-2 rounded-lg">
      
      {/* Tool Selection */}
      <div className="flex items-center space-x-2">
        <button
          onClick={() => onSettingsChange({ tool: ToolType.BRUSH })}
          className={`p-2 rounded-lg ${settings.tool === ToolType.BRUSH ? 'bg-blue-600' : 'bg-gray-700 hover:bg-gray-600'}`}
          title="Brush"
        >
          {/* Brush Icon */}
          <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.5L15.232 5.232z"></path></svg>
        </button>
        <button
          onClick={() => onSettingsChange({ tool: ToolType.ERASER })}
          className={`p-2 rounded-lg ${settings.tool === ToolType.ERASER ? 'bg-blue-600' : 'bg-gray-700 hover:bg-gray-600'}`}
          title="Eraser"
        >
          {/* Eraser Icon */}
          <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.458 5.542a2 2 0 010 2.828l-10.606 10.607a2 2 0 01-2.828 0l-4.243-4.243a2 2 0 010-2.828l10.607-10.607a2 2 0 012.828 0L19.458 5.542zM8 12.828L12.828 8"></path></svg>
        </button>
      </div>

      {/* Brush Size */}
      <div className="flex items-center space-x-2">
        <label htmlFor="brush-size" className="text-sm font-semibold text-gray-300">
          Size:
        </label>
        <input
          type="range"
          id="brush-size"
          min="1"
          max="50"
          value={settings.brushSize}
          onChange={(e) => onSettingsChange({ brushSize: parseInt(e.target.value, 10) })}
          className="w-24"
        />
        <span className="text-sm text-gray-400 w-6 text-center">{settings.brushSize}</span>
      </div>

      {/* Color Palette */}
      <div className="flex items-center space-x-2">
        <label className="text-sm font-semibold text-gray-300">
            Color:
        </label>
        <div className="flex items-center gap-1">
          {COLORS.map(color => (
            <button
              key={color}
              onClick={() => onSettingsChange({ color })}
              className={`w-6 h-6 rounded-full border-2 transition-transform transform hover:scale-110 ${settings.color === color ? 'border-blue-400 scale-110' : 'border-gray-600 hover:border-gray-400'}`}
              style={{ backgroundColor: color }}
            />
          ))}
          <input
            type="color"
            value={settings.color}
            onChange={(e) => onSettingsChange({ color: e.target.value })}
            className="w-7 h-7 rounded-full border-2 border-gray-600 cursor-pointer p-0 bg-transparent"
            title="Custom Color"
          />
        </div>
      </div>
    </div>
  );
};

export default Toolbar;