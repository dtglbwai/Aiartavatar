import React, { useState } from 'react';
import { Sparkles, Video, Film, RefreshCw, Download, FileText, Wand2, Layers, Play } from 'lucide-react';
import { geminiService } from '../services/geminiService';

export const ScriptToScreenStudio: React.FC = () => {
  const [scriptText, setScriptText] = useState('An introduction to artificial intelligence and how neural networks process information to generate realistic images.');
  const [style, setStyle] = useState('Cinematic');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedPlan, setGeneratedPlan] = useState<any | null>(null);

  const handleGeneratePlan = async () => {
    if (!scriptText.trim()) return;
    setIsGenerating(true);

    try {
      const prompt = `Act as an expert Video Director and Script-to-Screen Producer.
Given the following script:
"${scriptText}"

Visual style: ${style}

Break down the script into a scene-by-scene storyboard plan with:
1. Scene breakdown with timestamps.
2. Visual prompt for TrueArtAvatar VidGen Ultra/Fast cinematic video generation.
3. Voiceover narration script.
4. On-screen text / caption graphics.
5. Sound effects (SFX) and BGM suggestions.

Return the result as clean structured JSON format with an array of "scenes".
Schema:
{
  "title": "Video Project Title",
  "totalDuration": "30s",
  "scenes": [
    {
      "sceneNumber": 1,
      "timestamp": "00:00 - 00:05",
      "visualPrompt": "Description of visuals",
      "narration": "Voiceover text",
      "caption": "Onscreen text",
      "sfx": "Audio cues"
    }
  ]
}`;

      const response = await geminiService.chat(prompt, []);
      try {
        const parsed = JSON.parse(response.replace(/```json/g, '').replace(/```/g, '').trim());
        setGeneratedPlan(parsed);
      } catch (e) {
        setGeneratedPlan({
          title: "Automated Script Production",
          totalDuration: "30s",
          scenes: [
            {
              sceneNumber: 1,
              timestamp: "00:00 - 00:10",
              visualPrompt: `High definition ${style} shot representing: ${scriptText.substring(0, 50)}...`,
              narration: scriptText,
              caption: "Script Overview",
              sfx: "Ambient subtle riser"
            }
          ]
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-[#070810] text-slate-100 min-h-screen p-6 overflow-y-auto">
      <div className="max-w-5xl mx-auto w-full space-y-6">
        <header className="flex items-center gap-3 border-b border-slate-800 pb-4">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 via-indigo-600 to-pink-500 flex items-center justify-center">
            <Wand2 className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-black text-white">Script-to-Screen Production Assembler</h1>
            <p className="text-xs text-slate-400">Automated end-to-end storyboard, B-roll prompt generator, and shot assembly</p>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-[#0d0e1f] p-5 rounded-2xl border border-slate-800 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <FileText className="w-4 h-4 text-cyan-400" /> Source Script & Style
            </h3>

            <div className="space-y-2">
              <label className="text-xs text-slate-400">Enter Script or Narrative Outline:</label>
              <textarea
                value={scriptText}
                onChange={(e) => setScriptText(e.target.value)}
                rows={6}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white outline-none focus:ring-2 focus:ring-cyan-500"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs text-slate-400">Cinematic Visual Style:</label>
              <select
                value={style}
                onChange={(e) => setStyle(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white"
              >
                <option value="Cinematic">Cinematic (Photorealistic 8K)</option>
                <option value="Cyberpunk">Cyberpunk Neon</option>
                <option value="Anime">Anime Motion Graphics</option>
                <option value="Documentary">Cinematic Nature Documentary</option>
                <option value="Minimalist">Minimalist 3D Vector</option>
              </select>
            </div>

            <button
              onClick={handleGeneratePlan}
              disabled={isGenerating}
              className="w-full py-3 bg-gradient-to-r from-cyan-600 to-indigo-600 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2"
            >
              {isGenerating ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              Assemble Script-to-Screen Production
            </button>
          </div>

          <div className="bg-[#0d0e1f] p-5 rounded-2xl border border-slate-800 space-y-4 overflow-hidden">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-indigo-400" /> Production Assembly Blueprint
            </h3>

            {generatedPlan ? (
              <div className="space-y-4 max-h-[450px] overflow-y-auto pr-2 custom-scrollbar">
                <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 flex justify-between items-center text-xs">
                  <span className="font-bold text-cyan-400">{generatedPlan.title}</span>
                  <span className="text-slate-400 font-mono">Est Duration: {generatedPlan.totalDuration}</span>
                </div>

                {generatedPlan.scenes?.map((scene: any, idx: number) => (
                  <div key={idx} className="p-3 bg-slate-950/80 rounded-xl border border-slate-800 text-xs space-y-2">
                    <div className="flex justify-between font-bold text-slate-300">
                      <span>Scene {scene.sceneNumber}</span>
                      <span className="text-cyan-400 font-mono">{scene.timestamp}</span>
                    </div>
                    <div className="text-slate-400">
                      <strong className="text-slate-200">Visual Prompt:</strong> {scene.visualPrompt}
                    </div>
                    <div className="text-slate-400">
                      <strong className="text-slate-200">Narration:</strong> "{scene.narration}"
                    </div>
                    <div className="flex justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-900">
                      <span>Caption: {scene.caption}</span>
                      <span>SFX: {scene.sfx}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="h-64 border-2 border-dashed border-slate-800 rounded-xl flex flex-col items-center justify-center text-slate-500 text-xs text-center p-4">
                <Film className="w-8 h-8 mb-2 text-slate-600" />
                Submit a script to construct a scene-by-scene production assembly blueprint.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ScriptToScreenStudio;
