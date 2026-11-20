import React from 'react';
import { ChatMode } from '../types';

interface StudioProps {
  mode: ChatMode;
  title: string;
  description: string;
}

const StudioAgent: React.FC<StudioProps> = ({ title, description }) => (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">{title}</h1>
      <p className="mb-6 text-gray-600">{description}</p>
      <div className="p-8 border-2 border-dashed rounded-lg text-center text-gray-500">
        Interactive studio interface for {title} coming soon.
      </div>
    </div>
);

export const PipelineHubStudio: React.FC = () => <StudioAgent mode={ChatMode.PIPELINE_HUB_STUDIO} title="VFX Pipeline Hub" description="Integrate Maya, Houdini, and Nuke for seamless 3D/VFX workflows." />;
export const VirtualProductionStudio: React.FC = () => <StudioAgent mode={ChatMode.VIRTUAL_PRODUCTION_STUDIO} title="Virtual Production Stage" description="Manage real-time Unreal Engine 5 virtual production stages." />;
export const ProductionTrackerStudio: React.FC = () => <StudioAgent mode={ChatMode.PRODUCTION_TRACKER_STUDIO} title="Production Shot Tracker" description="Coordinate VFX shots and assets across global vendor studios." />;
