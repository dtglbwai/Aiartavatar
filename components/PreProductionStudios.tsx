import React from 'react';
import { ChatMode } from '../types';
import CinemaStudio from './CinemaStudio';

interface StudioProps {
  mode: ChatMode;
  title: string;
  description: string;
}

const StudioAgent: React.FC<StudioProps> = ({ title, description }) => {
  return (
    <div className="p-6 bg-[#050711] text-slate-100 min-h-full">
      <h1 className="text-2xl font-bold mb-2">{title}</h1>
      <p className="mb-6 text-slate-400 text-sm">{description}</p>
      <CinemaStudio initialStage="ltx" />
    </div>
  );
};

export const StoryflowStudio: React.FC = () => <StudioAgent mode={ChatMode.STORYFLOW_STUDIO} title="TrueArtAvatar StoryArc Studio" description="Pre-production digital canvas with character logic." />;
export const LtxStudio: React.FC = () => <CinemaStudio initialStage="ltx" />;
export const HigsfieldStudio: React.FC = () => <StudioAgent mode={ChatMode.HIGSFIELD_STUDIO} title="TrueArtAvatar ShotRig Studio" description="Centralized creative control center for camera properties." />;
