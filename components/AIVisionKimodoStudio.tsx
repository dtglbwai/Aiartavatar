import React, { useState, useEffect, useRef } from 'react';
import { ChatMode } from '../types';

interface AIVisionKimodoStudioProps {
  onBack?: () => void;
  onNavigateToYouTube?: () => void;
  onNavigateToRankChief?: () => void;
  onNavigateToMoneyPrinter?: () => void;
  onNavigateToCommandLine?: () => void;
}

export type VisionStudioTab =
  | 'footfall_counter'
  | 'nvidia_kimodo_3d'
  | 'heatmap_dwell_time'
  | 'zone_security_alerts'
  | 'desktop_app_source'
  | 'analytics_reports'
  | 'camera_rtsp_config';

interface DetectedPerson {
  id: number;
  x: number; // 0 - 100 percentage
  y: number; // 0 - 100 percentage
  vx: number;
  vy: number;
  confidence: number;
  direction: 'IN' | 'OUT' | 'TRACKING';
  dwellSeconds: number;
  crossed: boolean;
}

export const AIVisionKimodoStudio: React.FC<AIVisionKimodoStudioProps> = ({
  onBack,
  onNavigateToYouTube,
  onNavigateToRankChief,
  onNavigateToMoneyPrinter,
  onNavigateToCommandLine,
}) => {
  const [activeTab, setActiveTab] = useState<VisionStudioTab>('footfall_counter');

  // Footfall Counter Metrics State
  const [inCount, setInCount] = useState<number>(184);
  const [outCount, setOutCount] = useState<number>(142);
  const currentOccupancy = Math.max(0, inCount - outCount);
  const [occupancyLimit, setOccupancyLimit] = useState<number>(60);
  const [confidenceThreshold, setConfidenceThreshold] = useState<number>(0.55);
  const [tripwireY, setTripwireY] = useState<number>(50); // percentage vertical line or horizontal

  // Camera Source
  const [videoSource, setVideoSource] = useState<'simulated_mall' | 'simulated_turnstile' | 'webcam' | 'custom_rtsp'>('simulated_mall');
  const [rtspUrl, setRtspUrl] = useState<string>('rtsp://admin:pass@192.168.1.108:554/h264Preview_01_main');
  const [isProcessing, setIsProcessing] = useState<boolean>(true);
  const [fps, setFps] = useState<number>(31.4);
  const [hardwareEngine, setHardwareEngine] = useState<'nvidia_cuda' | 'tensorrt' | 'cpu_openvino'>('nvidia_cuda');
  const [selectedYoloModel, setSelectedYoloModel] = useState<'yolov8n' | 'yolov8m' | 'yolov11x' | 'bytetrack_sort'>('yolov11x');

  // Live Canvas and Tracking Simulation State
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoElemRef = useRef<HTMLVideoElement | null>(null);
  const [people, setPeople] = useState<DetectedPerson[]>([
    { id: 101, x: 25, y: 30, vx: 0.15, vy: 0.45, confidence: 0.94, direction: 'IN', dwellSeconds: 12, crossed: false },
    { id: 102, x: 70, y: 75, vx: -0.2, vy: -0.5, confidence: 0.89, direction: 'OUT', dwellSeconds: 45, crossed: false },
    { id: 103, x: 45, y: 20, vx: 0.05, vy: 0.35, confidence: 0.96, direction: 'IN', dwellSeconds: 8, crossed: false },
    { id: 104, x: 82, y: 40, vx: -0.1, vy: -0.3, confidence: 0.91, direction: 'OUT', dwellSeconds: 62, crossed: false },
    { id: 105, x: 15, y: 60, vx: 0.25, vy: 0.2, confidence: 0.88, direction: 'TRACKING', dwellSeconds: 24, crossed: false },
  ]);

  // Alert Log
  const [alertLogs, setAlertLogs] = useState<Array<{ id: string; time: string; type: string; msg: string; severity: 'high' | 'medium' | 'low' }>>([
    { id: 'al-1', time: '10:48:22', type: 'LINE_CROSS_IN', msg: 'Person #101 entered zone through Primary Turnstile', severity: 'low' },
    { id: 'al-2', time: '10:48:05', type: 'LINE_CROSS_OUT', msg: 'Person #098 exited zone via South Gate', severity: 'low' },
    { id: 'al-3', time: '10:47:19', type: 'OCCUPANCY_ALERT', msg: 'Current occupancy reached 70% threshold (42/60 persons)', severity: 'medium' },
    { id: 'al-4', time: '10:45:50', type: 'RESTRICTED_ZONE', msg: 'Motion detected in Restricted Server Corridor', severity: 'high' },
  ]);

  // NVIDIA Kimodo 3D Kinematic Motion Diffusion State
  const [kimodoModel, setKimodoModel] = useState<string>('Kimodo-SOMA-RP-v1');
  const [kimodoPrompt, setKimodoPrompt] = useState<string>('A human walking briskly forward, looking around cautiously, then breaking into an athletic sprint and jumping over an obstacle.');
  const [isGeneratingMotion, setIsGeneratingMotion] = useState<boolean>(false);
  const [kimodoMotionProgress, setKimodoMotionProgress] = useState<number>(0);
  const [kimodoFrame, setKimodoFrame] = useState<number>(24);
  const [isPlayingMotion, setIsPlayingMotion] = useState<boolean>(true);
  const [skeletonType, setSkeletonType] = useState<'human_smplx' | 'humanoid_robot_g1' | 'wireframe_cyan'>('humanoid_robot_g1');
  const [endEffectorConstraint, setEndEffectorConstraint] = useState<string>('Right Hand [X: 0.45, Y: 1.2, Z: 0.8]');
  const kimodoCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Copied helper
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(key);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  // Footfall Simulation Loop
  useEffect(() => {
    let animId: number;
    let lastTime = performance.now();

    const renderLoop = (time: number) => {
      const dt = (time - lastTime) / 1000;
      lastTime = time;

      if (isProcessing && canvasRef.current) {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const w = canvas.width;
          const h = canvas.height;

          // Background Video Frame simulation
          ctx.fillStyle = '#060812';
          ctx.fillRect(0, 0, w, h);

          // Grid Floor Perspective Lines
          ctx.strokeStyle = 'rgba(30, 41, 59, 0.4)';
          ctx.lineWidth = 1;
          for (let gy = 0; gy < h; gy += 40) {
            ctx.beginPath();
            ctx.moveTo(0, gy);
            ctx.lineTo(w, gy);
            ctx.stroke();
          }
          for (let gx = 0; gx < w; gx += 50) {
            ctx.beginPath();
            ctx.moveTo(gx, 0);
            ctx.lineTo(gx, h);
            ctx.stroke();
          }

          // Virtual Tripwire Counting Line (Horizontal)
          const lineY = (tripwireY / 100) * h;
          
          // Outer Glow
          ctx.shadowBlur = 12;
          ctx.shadowColor = '#10b981';
          ctx.strokeStyle = '#10b981';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(0, lineY);
          ctx.lineTo(w, lineY);
          ctx.stroke();
          ctx.shadowBlur = 0;

          // Tripwire Line Label
          ctx.fillStyle = '#10b981';
          ctx.font = 'bold 11px monospace';
          ctx.fillText(`▲ ENTRY VECTOR (IN) | TRIPWIRE LINE Y=${tripwireY}% | ▼ EXIT VECTOR (OUT)`, 14, lineY - 8);

          // Update & Draw Detected Pedestrians
          setPeople((prevPeople) =>
            prevPeople.map((p) => {
              let ny = p.y + p.vy;
              let nx = p.x + p.vx;
              let nCrossed = p.crossed;
              let nDir = p.direction;

              // Check line crossing
              const prevY = p.y;
              if (!nCrossed) {
                if (prevY < tripwireY && ny >= tripwireY && p.vy > 0) {
                  // Crossed downwards = IN
                  nCrossed = true;
                  nDir = 'IN';
                  setInCount((c) => c + 1);
                  setAlertLogs((logs) => [
                    {
                      id: `al-${Date.now()}`,
                      time: new Date().toLocaleTimeString(),
                      type: 'LINE_CROSS_IN',
                      msg: `Person #${p.id} crossed line entering retail zone (Speed: ${(Math.abs(p.vy) * 2.5).toFixed(1)} km/h)`,
                      severity: 'low',
                    },
                    ...logs.slice(0, 15),
                  ]);
                } else if (prevY > tripwireY && ny <= tripwireY && p.vy < 0) {
                  // Crossed upwards = OUT
                  nCrossed = true;
                  nDir = 'OUT';
                  setOutCount((c) => c + 1);
                  setAlertLogs((logs) => [
                    {
                      id: `al-${Date.now()}`,
                      time: new Date().toLocaleTimeString(),
                      type: 'LINE_CROSS_OUT',
                      msg: `Person #${p.id} crossed line exiting retail zone`,
                      severity: 'low',
                    },
                    ...logs.slice(0, 15),
                  ]);
                }
              }

              // Bounce at boundaries or respawn
              if (ny > 95) {
                ny = 5;
                nx = Math.random() * 80 + 10;
                nCrossed = false;
              } else if (ny < 5) {
                ny = 95;
                nx = Math.random() * 80 + 10;
                nCrossed = false;
              }
              if (nx > 92 || nx < 8) p.vx *= -1;

              // Draw person bounding box on canvas
              const px = (nx / 100) * w;
              const py = (ny / 100) * h;
              const boxW = 44;
              const boxH = 75;

              // Bounding box color based on direction
              const boxColor = nDir === 'IN' ? '#10b981' : nDir === 'OUT' ? '#ef4444' : '#06b6d4';
              
              ctx.strokeStyle = boxColor;
              ctx.lineWidth = 2;
              ctx.strokeRect(px - boxW / 2, py - boxH / 2, boxW, boxH);

              // Corner accents for high-tech HUD
              const cLen = 8;
              ctx.fillStyle = boxColor;
              ctx.fillRect(px - boxW / 2, py - boxH / 2, cLen, 2);
              ctx.fillRect(px - boxW / 2, py - boxH / 2, 2, cLen);
              ctx.fillRect(px + boxW / 2 - cLen, py - boxH / 2, cLen, 2);
              ctx.fillRect(px + boxW / 2 - 2, py - boxH / 2, 2, cLen);

              // Directional velocity arrow
              ctx.strokeStyle = boxColor;
              ctx.beginPath();
              ctx.moveTo(px, py);
              ctx.lineTo(px + p.vx * 40, py + p.vy * 40);
              ctx.stroke();

              // Person ID and Confidence Tag
              ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
              ctx.fillRect(px - boxW / 2, py - boxH / 2 - 18, boxW + 26, 16);
              ctx.fillStyle = boxColor;
              ctx.font = 'bold 9px monospace';
              ctx.fillText(`#${p.id} ${Math.round(p.confidence * 100)}%`, px - boxW / 2 + 2, py - boxH / 2 - 6);

              // Footfall trajectory trail
              ctx.fillStyle = 'rgba(16, 185, 129, 0.4)';
              ctx.beginPath();
              ctx.arc(px, py + boxH / 2, 3, 0, Math.PI * 2);
              ctx.fill();

              return {
                ...p,
                x: nx,
                y: ny,
                crossed: nCrossed,
                direction: nDir,
                dwellSeconds: p.dwellSeconds + dt,
              };
            })
          );

          // Watermark overlay
          ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
          ctx.font = 'bold 11px monospace';
          ctx.fillText(`AI VISION FOOTFALL ENGINE v2.6 • YOLO11x + ByteTrack • FPS: ${fps.toFixed(1)}`, 14, 24);
          ctx.fillStyle = '#10b981';
          ctx.fillText(`● LIVE FEED • IN: ${inCount} | OUT: ${outCount} | NET OCCUPANCY: ${currentOccupancy}`, 14, 40);
        }
      }

      animId = requestAnimationFrame(renderLoop);
    };

    animId = requestAnimationFrame(renderLoop);
    return () => cancelAnimationFrame(animId);
  }, [isProcessing, tripwireY, fps, inCount, outCount, currentOccupancy]);

  // NVIDIA Kimodo 3D Skeletal Animation Loop
  useEffect(() => {
    let animId: number;
    let t = 0;

    const renderKimodo = () => {
      if (kimodoCanvasRef.current) {
        const canvas = kimodoCanvasRef.current;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const w = canvas.width;
          const h = canvas.height;
          ctx.fillStyle = '#03050c';
          ctx.fillRect(0, 0, w, h);

          // Draw 3D coordinate floor grid
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.15)';
          ctx.lineWidth = 1;
          const cx = w / 2;
          const cy = h / 2 + 60;

          for (let i = -10; i <= 10; i++) {
            ctx.beginPath();
            ctx.moveTo(cx + i * 25 - 100, cy + 80);
            ctx.lineTo(cx + i * 12, cy - 30);
            ctx.stroke();
          }
          for (let j = 0; j <= 5; j++) {
            const yPos = cy - 30 + j * 22;
            const widthSpan = 120 + j * 45;
            ctx.beginPath();
            ctx.moveTo(cx - widthSpan, yPos);
            ctx.lineTo(cx + widthSpan, yPos);
            ctx.stroke();
          }

          if (isPlayingMotion) {
            t += 0.04;
          }

          // Skeletal Kinematics Joint Coordinates calculation based on prompt & model
          const walkCycle = Math.sin(t * 3);
          const armCycle = Math.cos(t * 3);
          const jumpOffset = Math.sin(t * 1.5) > 0.7 ? Math.sin(t * 1.5) * 30 : 0;

          // Head & Spine
          const headX = cx;
          const headY = cy - 110 - jumpOffset;
          const neckX = cx;
          const neckY = cy - 85 - jumpOffset;
          const spineX = cx;
          const spineY = cy - 45 - jumpOffset;
          const pelvisX = cx;
          const pelvisY = cy - 10 - jumpOffset;

          // Shoulders & Arms
          const lShoulderX = neckX - 28;
          const lShoulderY = neckY + 5;
          const rShoulderX = neckX + 28;
          const rShoulderY = neckY + 5;

          const lElbowX = lShoulderX - 18 + armCycle * 14;
          const lElbowY = lShoulderY + 28;
          const rElbowX = rShoulderX + 18 - armCycle * 14;
          const rElbowY = rShoulderY + 28;

          const lHandX = lElbowX - 10 + armCycle * 22;
          const lHandY = lElbowY + 28;
          const rHandX = rElbowX + 10 - armCycle * 22;
          const rHandY = rElbowY + 28;

          // Hips & Legs
          const lHipX = pelvisX - 18;
          const lHipY = pelvisY + 5;
          const rHipX = pelvisX + 18;
          const rHipY = pelvisY + 5;

          const lKneeX = lHipX - 12 + walkCycle * 24;
          const lKneeY = lHipY + 42 - (walkCycle > 0 ? walkCycle * 10 : 0);
          const rKneeX = rHipX + 12 - walkCycle * 24;
          const rKneeY = rHipY + 42 - (walkCycle < 0 ? -walkCycle * 10 : 0);

          const lFootX = lKneeX - 5 + walkCycle * 28;
          const lFootY = lKneeY + 42;
          const rFootX = rKneeX + 5 - walkCycle * 28;
          const rFootY = rKneeY + 42;

          // Bones to draw
          const bones = [
            // Head & Spine
            [headX, headY, neckX, neckY],
            [neckX, neckY, spineX, spineY],
            [spineX, spineY, pelvisX, pelvisY],
            // Shoulders
            [neckX, neckY, lShoulderX, lShoulderY],
            [neckX, neckY, rShoulderX, rShoulderY],
            // Left Arm
            [lShoulderX, lShoulderY, lElbowX, lElbowY],
            [lElbowX, lElbowY, lHandX, lHandY],
            // Right Arm
            [rShoulderX, rShoulderY, rElbowX, rElbowY],
            [rElbowX, rElbowY, rHandX, rHandY],
            // Pelvis to Hips
            [pelvisX, pelvisY, lHipX, lHipY],
            [pelvisX, pelvisY, rHipX, rHipY],
            // Left Leg
            [lHipX, lHipY, lKneeX, lKneeY],
            [lKneeX, lKneeY, lFootX, lFootY],
            // Right Leg
            [rHipX, rHipY, rKneeX, rKneeY],
            [rKneeX, rKneeY, rFootX, rFootY],
          ];

          // Draw Bones (Cyberpunk Hologram style)
          ctx.strokeStyle = skeletonType === 'humanoid_robot_g1' ? '#38bdf8' : '#a855f7';
          ctx.lineWidth = skeletonType === 'humanoid_robot_g1' ? 4 : 2.5;
          ctx.lineCap = 'round';
          ctx.shadowBlur = 10;
          ctx.shadowColor = skeletonType === 'humanoid_robot_g1' ? '#0ea5e9' : '#9333ea';

          bones.forEach(([x1, y1, x2, y2]) => {
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.stroke();
          });
          ctx.shadowBlur = 0;

          // Draw Joints (Spheres)
          const joints = [
            [headX, headY, 10],
            [neckX, neckY, 5],
            [spineX, spineY, 6],
            [pelvisX, pelvisY, 7],
            [lShoulderX, lShoulderY, 5],
            [rShoulderX, rShoulderY, 5],
            [lElbowX, lElbowY, 4],
            [rElbowX, rElbowY, 4],
            [lHandX, lHandY, 5],
            [rHandX, rHandY, 5],
            [lHipX, lHipY, 6],
            [rHipX, rHipY, 6],
            [lKneeX, lKneeY, 5],
            [rKneeX, rKneeY, 5],
            [lFootX, lFootY, 6],
            [rFootX, rFootY, 6],
          ];

          joints.forEach(([jx, jy, radius]) => {
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(jx, jy, radius, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#0284c7';
            ctx.lineWidth = 1.5;
            ctx.stroke();
          });

          // Head Face Mesh / Direction Gaze
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(headX, headY, 14, 0, Math.PI * 2);
          ctx.stroke();

          // End-effector target pin (Right Hand)
          ctx.strokeStyle = '#f59e0b';
          ctx.lineWidth = 2;
          ctx.setLineDash([3, 3]);
          ctx.strokeRect(rHandX - 10, rHandY - 10, 20, 20);
          ctx.setLineDash([]);
          ctx.fillStyle = '#f59e0b';
          ctx.font = 'bold 9px monospace';
          ctx.fillText('TARGET_PIN (R_HAND)', rHandX + 14, rHandY);

          // Top Info HUD
          ctx.fillStyle = '#38bdf8';
          ctx.font = 'bold 11px monospace';
          ctx.fillText(`TRUEARTAVATAR KINEMA3D • MODEL: ${kimodoModel} • SKELETON: ${skeletonType.toUpperCase()}`, 14, 24);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
          ctx.fillText(`PROMPT: "${kimodoPrompt.slice(0, 52)}..." | FRAME: ${Math.floor((t * 24) % 120)}/120`, 14, 40);
        }
      }

      animId = requestAnimationFrame(renderKimodo);
    };

    animId = requestAnimationFrame(renderKimodo);
    return () => cancelAnimationFrame(animId);
  }, [kimodoModel, kimodoPrompt, isPlayingMotion, skeletonType]);

  // Run Kimodo 3D Motion Diffusion Generation
  const handleGenerateKimodoMotion = () => {
    setIsGeneratingMotion(true);
    setKimodoMotionProgress(10);

    setTimeout(() => {
      setKimodoMotionProgress(40);
      setTimeout(() => {
        setKimodoMotionProgress(85);
        setTimeout(() => {
          setKimodoMotionProgress(100);
          setIsGeneratingMotion(false);
        }, 500);
      }, 500);
    }, 400);
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-[#03050c] text-gray-100 overflow-hidden font-sans selection:bg-cyan-500 selection:text-white">
      {/* Header Bar */}
      <header className="border-b border-gray-800/80 bg-[#060814] px-6 py-3 flex flex-wrap items-center justify-between gap-4 shadow-2xl z-20">
        <div className="flex items-center gap-3">
          {onBack && (
            <button
              onClick={onBack}
              className="p-2 rounded-xl bg-gray-900 border border-gray-800 hover:bg-gray-800 text-gray-400 hover:text-white transition"
              title="Back to Studio Hub"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
            </button>
          )}

          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-gradient-to-br from-emerald-500 via-cyan-600 to-blue-600 text-white shadow-lg shadow-cyan-500/30">
              <span className="font-mono text-base font-black tracking-tighter">👁️ AI</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-black tracking-wider uppercase text-cyan-400">
                  TRUEARTAVATAR VISIONCV • KINEMA3D & PEOPLE FOOTFALL COUNTING
                </span>
                <span className="px-2 py-0.2 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-[10px] font-bold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  YOLO11 + KINEMA3D ACTIVE
                </span>
              </div>
              <div className="text-sm font-bold text-white flex items-center gap-2">
                <span>Real-Time CCTV Footfall Tracking • TrueArtAvatar Kinematic Motion Diffusion</span>
              </div>
            </div>
          </div>
        </div>

        {/* Global Action Links */}
        <div className="flex items-center gap-2.5">
          {onNavigateToYouTube && (
            <button
              onClick={onNavigateToYouTube}
              className="px-3 py-1.5 rounded-xl bg-gray-900 border border-gray-800 hover:border-red-500/60 text-xs font-semibold text-gray-300 hover:text-red-300 transition flex items-center gap-1.5"
            >
              <span>🔴</span> TrueArtAvatar VidChannel
            </button>
          )}
          {onNavigateToMoneyPrinter && (
            <button
              onClick={onNavigateToMoneyPrinter}
              className="px-3 py-1.5 rounded-xl bg-gray-900 border border-gray-800 hover:border-emerald-500/60 text-xs font-semibold text-gray-300 hover:text-emerald-300 transition flex items-center gap-1.5"
            >
              <span>⚡</span> TrueArtAvatar AutoShorts
            </button>
          )}
          {onNavigateToRankChief && (
            <button
              onClick={onNavigateToRankChief}
              className="px-3 py-1.5 rounded-xl bg-gray-900 border border-gray-800 hover:border-blue-500/60 text-xs font-semibold text-gray-300 hover:text-blue-300 transition flex items-center gap-1.5"
            >
              <span>👑</span> TrueArtAvatar RankSEO
            </button>
          )}
          {onNavigateToCommandLine && (
            <button
              onClick={onNavigateToCommandLine}
              className="px-3 py-1.5 rounded-xl bg-gray-900 border border-gray-800 hover:border-cyan-500/60 text-xs font-semibold text-gray-300 hover:text-cyan-300 transition flex items-center gap-1.5"
            >
              <span>💻</span> CLI
            </button>
          )}
        </div>
      </header>

      {/* Navigation Sub-Tabs */}
      <nav className="bg-[#050710] border-b border-gray-800 px-6 py-1.5 flex items-center justify-between gap-2 overflow-x-auto scrollbar-none">
        <div className="flex items-center gap-1.5">
          {[
            { id: 'footfall_counter', label: '👥 People Footfall Counting', badge: 'Live YOLO' },
            { id: 'nvidia_kimodo_3d', label: '🤖 TrueArtAvatar Kinema3D Motion', badge: 'ModelHub' },
            { id: 'heatmap_dwell_time', label: '🔥 Spatial Heatmaps & Dwell', badge: 'Density HUD' },
            { id: 'zone_security_alerts', label: '🚨 Zone Intrusion & Tripwire', badge: `${alertLogs.length} Alerts` },
            { id: 'desktop_app_source', label: '💻 AI Vision App & Python Code', badge: 'Local Suite' },
            { id: 'analytics_reports', label: '📊 Footfall Reports & BI', badge: 'Export CSV' },
            { id: 'camera_rtsp_config', label: '⚙️ RTSP & YOLO Settings', badge: 'CloudGPU' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-cyan-600 via-teal-600 to-emerald-600 text-white shadow-md shadow-cyan-500/25'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/80'
              }`}
            >
              <span>{tab.label}</span>
              {tab.badge && (
                <span className="px-1.5 py-0.2 rounded-md bg-white/20 text-[9px] font-extrabold uppercase">
                  {tab.badge}
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="text-[11px] font-mono text-gray-400 hidden lg:block">
          Engine: <span className="text-cyan-400 font-bold">TrueArtAvatar CloudGPU • YOLOv11 + Kinema3D-SOMA</span>
        </div>
      </nav>

      {/* Main Workspace Body */}
      <main className="flex-1 overflow-y-auto p-6">
        {/* ============================================================ */}
        {/* TAB 1: PEOPLE FOOTFALL COUNTING (CORE YOLO AI VISION) */}
        {/* ============================================================ */}
        {activeTab === 'footfall_counter' && (
          <div className="max-w-7xl mx-auto space-y-6">
            {/* Top Key Metrics Banner */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="p-4 rounded-2xl bg-gray-900/80 border border-emerald-500/30 shadow-lg">
                <div className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center justify-between">
                  <span>🟢 Total Inbound (IN)</span>
                  <span className="text-emerald-500 text-lg">↑</span>
                </div>
                <div className="text-3xl font-black text-white mt-1 font-mono">{inCount}</div>
                <div className="text-[10px] text-gray-400 mt-0.5">+14 in last 10 mins</div>
              </div>

              <div className="p-4 rounded-2xl bg-gray-900/80 border border-red-500/30 shadow-lg">
                <div className="text-xs font-bold text-red-400 uppercase tracking-wider flex items-center justify-between">
                  <span>🔴 Total Outbound (OUT)</span>
                  <span className="text-red-500 text-lg">↓</span>
                </div>
                <div className="text-3xl font-black text-white mt-1 font-mono">{outCount}</div>
                <div className="text-[10px] text-gray-400 mt-0.5">+8 in last 10 mins</div>
              </div>

              <div className="p-4 rounded-2xl bg-gray-900/80 border border-cyan-500/30 shadow-lg">
                <div className="text-xs font-bold text-cyan-400 uppercase tracking-wider flex items-center justify-between">
                  <span>👥 Current Net Occupancy</span>
                  <span className="text-cyan-500 text-lg">⚡</span>
                </div>
                <div className="text-3xl font-black text-white mt-1 font-mono">{currentOccupancy} <span className="text-xs text-gray-500 font-normal">/ {occupancyLimit} max</span></div>
                <div className="w-full bg-gray-800 h-1.5 rounded-full mt-2 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      currentOccupancy > occupancyLimit * 0.85 ? 'bg-red-500' : 'bg-cyan-500'
                    }`}
                    style={{ width: `${Math.min(100, (currentOccupancy / occupancyLimit) * 100)}%` }}
                  />
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-gray-900/80 border border-purple-500/30 shadow-lg">
                <div className="text-xs font-bold text-purple-400 uppercase tracking-wider flex items-center justify-between">
                  <span>⏱️ Avg. Shopper Dwell Time</span>
                  <span className="text-purple-400 text-lg">🛍️</span>
                </div>
                <div className="text-3xl font-black text-white mt-1 font-mono">14.8 <span className="text-xs text-gray-400">mins</span></div>
                <div className="text-[10px] text-gray-400 mt-0.5">High engagement zone</div>
              </div>
            </div>

            {/* Live Camera Viewport & Control Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left: Interactive Canvas Feed (8 Cols) */}
              <div className="lg:col-span-8 space-y-4">
                <div className="relative rounded-3xl bg-black border-2 border-gray-800 overflow-hidden shadow-2xl">
                  {/* Canvas Feed */}
                  <canvas
                    ref={canvasRef}
                    width={800}
                    height={480}
                    className="w-full aspect-[16/9] object-contain block bg-[#050711]"
                  />

                  {/* Top Overlay Camera Controls */}
                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-auto">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 rounded-lg bg-black/80 backdrop-blur-md border border-white/10 text-xs font-mono font-bold text-white flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                        CAM 01: MAIN ENTRANCE
                      </span>
                      <span className="px-2 py-1 rounded-lg bg-emerald-950/80 border border-emerald-500/40 text-[10px] font-mono text-emerald-300">
                        YOLOv11x • 31.4 FPS
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setIsProcessing(!isProcessing)}
                        className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                          isProcessing ? 'bg-red-600/80 hover:bg-red-500 text-white' : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                        }`}
                      >
                        {isProcessing ? '⏸ Pause Stream' : '▶ Resume Stream'}
                      </button>
                    </div>
                  </div>

                  {/* Bottom Interactive Tripwire Position Slider */}
                  <div className="absolute bottom-3 left-3 right-3 p-2.5 rounded-xl bg-black/85 backdrop-blur-md border border-gray-800 flex items-center justify-between gap-4 text-xs font-mono">
                    <span className="text-gray-400 whitespace-nowrap">Tripwire Line Y:</span>
                    <input
                      type="range"
                      min={20}
                      max={80}
                      value={tripwireY}
                      onChange={(e) => setTripwireY(Number(e.target.value))}
                      className="w-full accent-emerald-500 cursor-pointer"
                    />
                    <span className="text-emerald-400 font-bold">{tripwireY}%</span>
                  </div>
                </div>

                {/* Video Source Preset Selector */}
                <div className="p-4 rounded-2xl bg-gray-900/60 border border-gray-800 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-gray-400 uppercase">Camera Input:</span>
                    {[
                      { id: 'simulated_mall', label: '🏬 Mall Grand Entrance' },
                      { id: 'simulated_turnstile', label: '🚇 Subway Turnstiles' },
                      { id: 'webcam', label: '📷 Local PC Webcam' },
                      { id: 'custom_rtsp', label: '🌐 RTSP IP Camera' },
                    ].map((src) => (
                      <button
                        key={src.id}
                        onClick={() => setVideoSource(src.id as any)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                          videoSource === src.id
                            ? 'bg-cyan-600 text-white shadow-md'
                            : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                        }`}
                      >
                        {src.label}
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={() => {
                      setInCount(0);
                      setOutCount(0);
                    }}
                    className="px-3 py-1 rounded-xl bg-gray-800 hover:bg-gray-700 text-xs font-semibold text-gray-300 transition"
                  >
                    🔄 Reset Counters
                  </button>
                </div>
              </div>

              {/* Right: Real-Time Telemetry & Detection Stream (4 Cols) */}
              <div className="lg:col-span-4 space-y-4">
                {/* Live People Tracked Table */}
                <div className="p-4 rounded-2xl bg-gray-900/70 border border-gray-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
                      <span>🎯</span> Active Tracked Objects ({people.length})
                    </h3>
                    <span className="text-[10px] font-mono text-gray-500">ByteTrack v2</span>
                  </div>

                  <div className="space-y-2 max-h-56 overflow-y-auto scrollbar-none">
                    {people.map((p) => (
                      <div
                        key={p.id}
                        className="p-2 rounded-xl bg-gray-950 border border-gray-800 flex items-center justify-between text-xs font-mono"
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className={`w-2 h-2 rounded-full ${
                              p.direction === 'IN'
                                ? 'bg-emerald-400'
                                : p.direction === 'OUT'
                                ? 'bg-red-400'
                                : 'bg-cyan-400'
                            }`}
                          />
                          <span className="font-bold text-white">ID #{p.id}</span>
                          <span className="text-gray-500">({Math.round(p.confidence * 100)}%)</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                              p.direction === 'IN'
                                ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                                : p.direction === 'OUT'
                                ? 'bg-red-950 text-red-300 border border-red-800'
                                : 'bg-cyan-950 text-cyan-300 border border-cyan-800'
                            }`}
                          >
                            {p.direction}
                          </span>
                          <span className="text-gray-400 text-[10px]">{p.dwellSeconds.toFixed(0)}s</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Real-time Activity Feed / Recent Crossings */}
                <div className="p-4 rounded-2xl bg-gray-900/70 border border-gray-800 space-y-3">
                  <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center justify-between">
                    <span>📋 Real-Time Crossing Event Log</span>
                    <span className="text-emerald-400 text-[10px] font-mono">Synced</span>
                  </h3>

                  <div className="space-y-1.5 max-h-48 overflow-y-auto scrollbar-none font-mono text-[11px]">
                    {alertLogs.slice(0, 5).map((log) => (
                      <div
                        key={log.id}
                        className="p-2 rounded-lg bg-gray-950/80 border border-gray-800/80 flex items-start gap-2"
                      >
                        <span className="text-gray-500 text-[10px] shrink-0">{log.time}</span>
                        <span
                          className={`text-[10px] shrink-0 font-bold ${
                            log.type === 'LINE_CROSS_IN'
                              ? 'text-emerald-400'
                              : log.type === 'LINE_CROSS_OUT'
                              ? 'text-red-400'
                              : 'text-amber-400'
                          }`}
                        >
                          [{log.type.replace('LINE_CROSS_', '')}]
                        </span>
                        <span className="text-gray-300 text-[10px] leading-tight truncate">{log.msg}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Fast Action CTA */}
                <button
                  onClick={() => setActiveTab('desktop_app_source')}
                  className="w-full py-3 rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 text-white font-bold text-xs uppercase tracking-wider shadow-lg hover:scale-[1.01] transition flex items-center justify-center gap-2"
                >
                  <span>🔥</span>
                  <span>DOWNLOAD 'AI VISION' READYMADE PC APP & SOURCE</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 2: NVIDIA KIMODO 3D KINEMATIC MOTION DIFFUSION */}
        {/* ============================================================ */}
        {activeTab === 'nvidia_kimodo_3d' && (
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="p-5 rounded-3xl bg-gradient-to-r from-blue-950/40 via-cyan-950/30 to-purple-950/40 border border-cyan-500/30 shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 text-[10px] font-mono font-bold">
                    MODELHUB OFFICIAL
                  </span>
                  <span className="text-xs text-gray-400">trueartavatar/Kinema3D-SOMA-v1</span>
                </div>
                <h2 className="text-lg font-black text-white mt-1">
                  TrueArtAvatar Kinema3D • Kinematic Motion Diffusion Model
                </h2>
                <p className="text-xs text-gray-300 mt-0.5 max-w-2xl">
                  Generates photorealistic 3D human and robot skeletal motion trajectories from natural text prompts and spatial joint constraints.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCopy('trueartavatar/Kinema3D-SOMA-v1', 'model_ref')}
                  className="px-3.5 py-2 rounded-xl bg-gray-900 border border-gray-700 hover:border-cyan-400 text-xs font-bold text-cyan-300 transition flex items-center gap-1.5"
                >
                  <span>📦</span> {copiedCode === 'model_ref' ? 'Copied Checkpoint ID' : 'Copy Checkpoint ID'}
                </button>
              </div>
            </div>

            {/* Interactive 3D Kinematics Workspace */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left: 3D Viewport Canvas (7 Cols) */}
              <div className="lg:col-span-7 space-y-4">
                <div className="relative rounded-3xl bg-[#03050c] border-2 border-cyan-500/40 overflow-hidden shadow-2xl">
                  <canvas
                    ref={kimodoCanvasRef}
                    width={700}
                    height={460}
                    className="w-full aspect-[16/10] object-contain block"
                  />

                  {/* Playback Controls Overlay */}
                  <div className="absolute bottom-3 left-3 right-3 p-3 rounded-2xl bg-black/85 backdrop-blur-md border border-cyan-900/60 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setIsPlayingMotion(!isPlayingMotion)}
                        className="p-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white transition"
                      >
                        {isPlayingMotion ? (
                          <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                            <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
                          </svg>
                        ) : (
                          <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                            <path d="M8 5v14l11-7z" />
                          </svg>
                        )}
                      </button>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => setSkeletonType('humanoid_robot_g1')}
                          className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${
                            skeletonType === 'humanoid_robot_g1' ? 'bg-cyan-600 text-white' : 'bg-gray-800 text-gray-400'
                          }`}
                        >
                          🤖 Unitree G1 Robot
                        </button>
                        <button
                          onClick={() => setSkeletonType('human_smplx')}
                          className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${
                            skeletonType === 'human_smplx' ? 'bg-purple-600 text-white' : 'bg-gray-800 text-gray-400'
                          }`}
                        >
                          👤 SMPL-X Human
                        </button>
                      </div>
                    </div>

                    <div className="text-xs font-mono text-cyan-300">
                      24 Joint Coordinates • 60 FPS
                    </div>
                  </div>
                </div>

                {/* Joint Angle Telemetry Matrix */}
                <div className="p-4 rounded-2xl bg-gray-900/60 border border-gray-800 grid grid-cols-3 sm:grid-cols-6 gap-2 text-center text-xs font-mono">
                  <div className="p-2 rounded-lg bg-gray-950 border border-gray-800">
                    <span className="text-[10px] text-gray-500 block">PELVIS_ROT</span>
                    <span className="text-cyan-400 font-bold">[0°, 12°, -4°]</span>
                  </div>
                  <div className="p-2 rounded-lg bg-gray-950 border border-gray-800">
                    <span className="text-[10px] text-gray-500 block">L_KNEE_FLX</span>
                    <span className="text-cyan-400 font-bold">42.8°</span>
                  </div>
                  <div className="p-2 rounded-lg bg-gray-950 border border-gray-800">
                    <span className="text-[10px] text-gray-500 block">R_KNEE_FLX</span>
                    <span className="text-cyan-400 font-bold">18.2°</span>
                  </div>
                  <div className="p-2 rounded-lg bg-gray-950 border border-gray-800">
                    <span className="text-[10px] text-gray-500 block">L_ELBOW_EXT</span>
                    <span className="text-cyan-400 font-bold">64.1°</span>
                  </div>
                  <div className="p-2 rounded-lg bg-gray-950 border border-gray-800">
                    <span className="text-[10px] text-gray-500 block">R_ELBOW_EXT</span>
                    <span className="text-cyan-400 font-bold">52.9°</span>
                  </div>
                  <div className="p-2 rounded-lg bg-gray-950 border border-gray-800">
                    <span className="text-[10px] text-gray-500 block">ROOT_VEL</span>
                    <span className="text-emerald-400 font-bold">1.82 m/s</span>
                  </div>
                </div>
              </div>

              {/* Right: Motion Prompt & Kimodo Configuration (5 Cols) */}
              <div className="lg:col-span-5 space-y-4">
                <div className="p-5 rounded-2xl bg-gray-900/70 border border-gray-800 space-y-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-cyan-400 uppercase tracking-wider">
                      Text-to-3D Motion Prompt
                    </label>
                    <textarea
                      rows={3}
                      value={kimodoPrompt}
                      onChange={(e) => setKimodoPrompt(e.target.value)}
                      placeholder="Describe the 3D human or humanoid robot motion in detail..."
                      className="w-full bg-gray-950 border border-gray-800 rounded-xl p-3 text-xs text-gray-200 font-mono focus:outline-none focus:border-cyan-500"
                    />
                  </div>

                  {/* Motion Presets */}
                  <div className="space-y-1.5">
                    <div className="text-[10px] text-gray-400 uppercase font-mono">Kimodo Benchmark Presets:</div>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        '🏃 Sprint & Obstacle Jump',
                        '🥋 High Roundhouse Martial Kick',
                        '📦 Humanoid Robot Carrying Heavy Box',
                        '🕺 Hip Hop Freestyle Dance Spin',
                        '🪜 Climbing Ladder with Both Arms',
                      ].map((preset, pIdx) => (
                        <button
                          key={pIdx}
                          onClick={() => setKimodoPrompt(preset.replace(/^[^\s]+\s/, ''))}
                          className="px-2.5 py-1 rounded-lg bg-gray-800/80 hover:bg-cyan-950 hover:text-cyan-300 border border-gray-700 text-[11px] text-gray-300 transition"
                        >
                          {preset}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Model Selector & End-Effector Constraint */}
                  <div className="space-y-3">
                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">
                        TrueArtAvatar Kinema3D Checkpoint
                      </label>
                      <select
                        value={kimodoModel}
                        onChange={(e) => setKimodoModel(e.target.value)}
                        className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
                      >
                        <option value="Kimodo-SOMA-RP-v1">trueartavatar/Kinema3D-SOMA-v1 (Optical Mocap)</option>
                        <option value="Kimodo-G1-RP">trueartavatar/Kinema3D-G1 (Humanoid Robot)</option>
                        <option value="Kimodo-SMPLX-RP">trueartavatar/Kinema3D-SMPLX (Expressive Body)</option>
                        <option value="Kimodo-SOMA-SEED">trueartavatar/Kinema3D-SEED (Seed Diffusion Prior)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">
                        End-Effector Keyframe Pinning
                      </label>
                      <input
                        type="text"
                        value={endEffectorConstraint}
                        onChange={(e) => setEndEffectorConstraint(e.target.value)}
                        className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3 py-1.5 text-xs text-yellow-300 font-mono focus:outline-none focus:border-cyan-500"
                      />
                    </div>
                  </div>

                  {/* Generate Button */}
                  <button
                    onClick={handleGenerateKimodoMotion}
                    disabled={isGeneratingMotion}
                    className="w-full py-3.5 rounded-xl bg-gradient-to-r from-blue-600 via-cyan-600 to-teal-500 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-cyan-500/25 hover:scale-[1.01] transition disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {isGeneratingMotion ? (
                      <>
                        <span className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                        <span>Diffusing 3D Kinematics ({kimodoMotionProgress}%)...</span>
                      </>
                    ) : (
                      <>
                        <span>⚡</span>
                        <span>GENERATE 3D MOTION WITH TRUEARTAVATAR KINEMA3D</span>
                      </>
                    )}
                  </button>

                  {/* Export Options */}
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      onClick={() => handleCopy(`// TrueArtAvatar Kinema3D BVH Motion Export\nHIERARCHY\nROOT Hips\n{\n  OFFSET 0.00 0.00 0.00\n  CHANNELS 6 Xposition Yposition Zposition Zrotation Xrotation Yrotation\n...`, 'bvh')}
                      className="p-2 rounded-xl bg-gray-800 hover:bg-gray-700 text-xs font-semibold text-gray-300 transition"
                    >
                      {copiedCode === 'bvh' ? '✅ Copied!' : '💾 Export .BVH Mocap'}
                    </button>
                    <button
                      onClick={() => handleCopy(`import torch\nfrom trueartavatar_kinema.models import KinemaDiffusion\nmodel = KinemaDiffusion.from_pretrained('trueartavatar/Kinema3D-SOMA-v1')\nmotion = model.generate(prompt='${kimodoPrompt}', steps=50)`, 'py_inf')}
                      className="p-2 rounded-xl bg-gray-800 hover:bg-gray-700 text-xs font-semibold text-gray-300 transition"
                    >
                      {copiedCode === 'py_inf' ? '✅ Copied!' : '🐍 Copy Python API'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 3: SPATIAL HEATMAPS & DWELL TIME ANALYTICS */}
        {/* ============================================================ */}
        {activeTab === 'heatmap_dwell_time' && (
          <div className="max-w-6xl mx-auto space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <span>🔥</span> Spatial Footfall Heatmaps & Shopper Dwell Time
                </h2>
                <p className="text-xs text-gray-400 mt-0.5">
                  Visualizes customer walking density, checkout bottlenecks, and store display engagement.
                </p>
              </div>
            </div>

            {/* Spatial Floor Plan Heatmap Simulation */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-8 p-6 rounded-3xl bg-gray-950 border border-gray-800 space-y-4">
                <div className="relative w-full aspect-[16/9] rounded-2xl bg-gray-900 border border-gray-800 overflow-hidden flex items-center justify-center">
                  {/* Floor Plan Layout Wireframe */}
                  <div className="absolute inset-4 border-2 border-dashed border-gray-700 rounded-xl">
                    <div className="absolute top-2 left-4 text-[10px] font-mono text-gray-400">ZONE A: PROMOTIONAL AISLE</div>
                    <div className="absolute top-2 right-4 text-[10px] font-mono text-gray-400">ZONE B: CHECKOUT COUNTERS</div>
                    <div className="absolute bottom-2 left-4 text-[10px] font-mono text-gray-400">ZONE C: MAIN ENTRANCE</div>
                    <div className="absolute bottom-2 right-4 text-[10px] font-mono text-gray-400">ZONE D: NEW ARRIVALS</div>
                  </div>

                  {/* Heatmap Blobs Overlay */}
                  <div className="absolute w-48 h-48 rounded-full bg-red-500/35 blur-3xl top-1/4 left-1/4 animate-pulse" />
                  <div className="absolute w-56 h-56 rounded-full bg-amber-500/30 blur-3xl bottom-1/4 right-1/4" />
                  <div className="absolute w-36 h-36 rounded-full bg-emerald-500/25 blur-2xl top-1/3 right-1/3" />

                  {/* Heat Intensity Legend */}
                  <div className="absolute bottom-4 left-6 px-3 py-1.5 rounded-xl bg-black/80 backdrop-blur-md border border-gray-800 flex items-center gap-2 text-[10px] font-mono">
                    <span className="text-gray-400">DENSITY:</span>
                    <div className="w-24 h-2 rounded bg-gradient-to-r from-blue-500 via-yellow-400 to-red-500" />
                    <span className="text-red-400 font-bold">PEAK</span>
                  </div>
                </div>
              </div>

              {/* Dwell Time Statistics Breakdown */}
              <div className="lg:col-span-4 space-y-3">
                <div className="p-4 rounded-2xl bg-gray-900/70 border border-gray-800 space-y-3">
                  <h3 className="text-xs font-bold text-gray-300 uppercase tracking-wider">
                    Zone Dwell Time Leaderboard
                  </h3>

                  {[
                    { zone: 'Zone A: Promotional Aisle', avgDwell: '8m 42s', traffic: '68%', color: 'text-red-400' },
                    { zone: 'Zone D: New Arrivals Display', avgDwell: '5m 19s', traffic: '52%', color: 'text-amber-400' },
                    { zone: 'Zone B: Checkout Express', avgDwell: '2m 10s', traffic: '41%', color: 'text-blue-400' },
                    { zone: 'Zone C: Entrance Foyer', avgDwell: '45s', traffic: '100%', color: 'text-emerald-400' },
                  ].map((z, idx) => (
                    <div key={idx} className="p-3 rounded-xl bg-gray-950 border border-gray-800 space-y-1 text-xs">
                      <div className="flex items-center justify-between font-medium">
                        <span className="text-white">{z.zone}</span>
                        <span className={`font-mono font-bold ${z.color}`}>{z.avgDwell}</span>
                      </div>
                      <div className="flex items-center justify-between text-[10px] text-gray-500 font-mono">
                        <span>Traffic Share: {z.traffic}</span>
                        <span>Rank #{idx + 1}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 4: DESKTOP APP & SOURCE CODE (FROM USER SPECIFICATION) */}
        {/* ============================================================ */}
        {activeTab === 'desktop_app_source' && (
          <div className="max-w-5xl mx-auto space-y-6">
            {/* Developer Contact & Project Info Card (As Requested) */}
            <div className="p-6 rounded-3xl bg-gradient-to-r from-emerald-950/50 via-gray-900 to-cyan-950/50 border border-emerald-500/40 shadow-2xl space-y-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[10px] font-mono font-bold">
                      FREE SOURCE CODE AVAILABLE
                    </span>
                    <span className="text-xs text-yellow-400 font-bold">⭐ Give a star on GitHub!</span>
                  </div>
                  <h2 className="text-xl font-black text-white mt-1">
                    'AI Vision' Readymade App & YOLO Projects Suite
                  </h2>
                  <p className="text-xs text-gray-300 mt-1">
                    Runs Computer Vision & AI Modules directly on your own PC 🔥 Download, connect camera & run locally!
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <a
                    href="https://github.com/Nawaf-Rayhan585/YOLO_Projects"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 rounded-xl bg-gray-900 border border-gray-700 hover:border-emerald-500 text-xs font-bold text-white transition flex items-center gap-2 shadow-lg"
                  >
                    <span>⭐</span> GitHub: YOLO_Projects
                  </a>
                  <a
                    href="https://nawaf585.netlify.app"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-xs font-bold text-white transition flex items-center gap-2 shadow-lg"
                  >
                    <span>🌐</span> Portfolio Website
                  </a>
                </div>
              </div>

              {/* Developer Contact Details */}
              <div className="p-4 rounded-2xl bg-black/60 border border-gray-800 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="flex items-center gap-2.5">
                  <span className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400 text-base">📩</span>
                  <div>
                    <div className="text-[10px] text-gray-500 uppercase font-mono">Email / Business Inquiries</div>
                    <a href="mailto:fayaz7rg@gmail.com" className="font-bold text-emerald-400 hover:underline">
                      fayaz7rg@gmail.com
                    </a>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <span className="p-2 rounded-xl bg-cyan-500/20 text-cyan-400 text-base">💬</span>
                  <div>
                    <div className="text-[10px] text-gray-500 uppercase font-mono">Custom CV & AI/ML Solutions</div>
                    <span className="font-bold text-white">DM for Custom Builds</span>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <span className="p-2 rounded-xl bg-purple-500/20 text-purple-400 text-base">🔗</span>
                  <div>
                    <div className="text-[10px] text-gray-500 uppercase font-mono">GitHub Profile</div>
                    <a href="https://github.com/nawaf-rayhan585" target="_blank" rel="noopener noreferrer" className="font-bold text-purple-400 hover:underline">
                      nawaf-rayhan585
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Python Source Code Snippet: People Footfall Counting with YOLO & OpenCV */}
            <div className="rounded-3xl bg-gray-950 border border-gray-800 overflow-hidden shadow-2xl">
              <div className="bg-gray-900/90 px-5 py-3 border-b border-gray-800 flex items-center justify-between">
                <div className="flex items-center gap-2 font-mono text-xs text-gray-300">
                  <span className="w-3 h-3 rounded-full bg-red-500/80 inline-block" />
                  <span className="w-3 h-3 rounded-full bg-yellow-500/80 inline-block" />
                  <span className="w-3 h-3 rounded-full bg-green-500/80 inline-block" />
                  <span className="ml-2 font-bold text-emerald-400">main_footfall_counter.py</span>
                </div>

                <button
                  onClick={() =>
                    handleCopy(
                      `# People Footfall Counting with YOLOv8/YOLOv11 & ByteTrack
# Source: https://github.com/Nawaf-Rayhan585/YOLO_Projects
# Author: Nawaf Rayhan (fayaz7rg@gmail.com)

import cv2
import numpy as np
from ultralytics import YOLO

def main():
    model = YOLO("yolov8n.pt")  # or yolov11x.pt
    cap = cv2.VideoCapture(0)   # 0 for webcam or "rtsp://..."

    # Virtual Counting Line Y Coordinate
    line_y = 300
    in_count = 0
    out_count = 0
    track_history = {}

    while cap.isOpened():
        ret, frame = cap.read()
        if not ret:
            break

        # Run YOLO Tracking with ByteTrack
        results = model.track(frame, persist=True, classes=[0])  # class 0 = Person

        # Draw Virtual Tripwire Line
        cv2.line(frame, (0, line_y), (frame.shape[1], line_y), (0, 255, 0), 2)
        cv2.putText(frame, "TRIPWIRE COUNTING LINE", (20, line_y - 10), 
                    cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 255, 0), 2)

        if results[0].boxes.id is not None:
            boxes = results[0].boxes.xyxy.cpu().numpy()
            track_ids = results[0].boxes.id.int().cpu().numpy()

            for box, track_id in zip(boxes, track_ids):
                x1, y1, x2, y2 = map(int, box)
                cy = int((y1 + y2) / 2)
                cx = int((x1 + x2) / 2)

                # Draw Bounding Box & ID
                cv2.rectangle(frame, (x1, y1), (x2, y2), (255, 0, 0), 2)
                cv2.putText(frame, f"ID: #{track_id}", (x1, y1 - 10),
                            cv2.FONT_HERSHEY_SIMPLEX, 0.5, (255, 0, 0), 2)

                # Check Crossing
                if track_id in track_history:
                    prev_cy = track_history[track_id]
                    if prev_cy < line_y and cy >= line_y:
                        in_count += 1
                        print(f"[EVENT] Person #{track_id} entered (IN: {in_count})")
                    elif prev_cy > line_y and cy <= line_y:
                        out_count += 1
                        print(f"[EVENT] Person #{track_id} exited (OUT: {out_count})")

                track_history[track_id] = cy

        # Overlay HUD Counters
        cv2.putText(frame, f"IN: {in_count} | OUT: {out_count} | OCCUPANCY: {in_count - out_count}",
                    (20, 40), cv2.FONT_HERSHEY_SIMPLEX, 0.9, (0, 255, 255), 2)

        cv2.imshow("AI Vision - People Footfall Counter", frame)
        if cv2.waitKey(1) & 0xFF == ord('q'):
            break

    cap.release()
    cv2.destroyAllWindows()

if __name__ == "__main__":
    main()`,
                      'python_source'
                    )
                  }
                  className="px-3 py-1 rounded-lg bg-gray-800 hover:bg-gray-700 text-xs font-mono text-cyan-300 transition"
                >
                  {copiedCode === 'python_source' ? '✅ Copied to Clipboard!' : '📋 Copy Python Code'}
                </button>
              </div>

              <div className="p-4 bg-black font-mono text-xs text-gray-300 overflow-x-auto max-h-96 leading-relaxed">
                <pre className="text-emerald-400">
                  {`# People Footfall Counting with YOLOv8/YOLOv11 & ByteTrack
# Source: https://github.com/Nawaf-Rayhan585/YOLO_Projects
# Author: Nawaf Rayhan (fayaz7rg@gmail.com)

import cv2
import numpy as np
from ultralytics import YOLO

def main():
    model = YOLO("yolov8n.pt")  # or yolov11x.pt
    cap = cv2.VideoCapture(0)   # 0 for webcam or "rtsp://..."

    # Virtual Counting Line Y Coordinate
    line_y = 300
    in_count = 0
    out_count = 0
    track_history = {}

    while cap.isOpened():
        ret, frame = cap.read()
        if not ret:
            break

        # Run YOLO Tracking with ByteTrack
        results = model.track(frame, persist=True, classes=[0])  # class 0 = Person

        # Draw Virtual Tripwire Line
        cv2.line(frame, (0, line_y), (frame.shape[1], line_y), (0, 255, 0), 2)
        cv2.putText(frame, "TRIPWIRE COUNTING LINE", (20, line_y - 10), 
                    cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 255, 0), 2)

        if results[0].boxes.id is not None:
            boxes = results[0].boxes.xyxy.cpu().numpy()
            track_ids = results[0].boxes.id.int().cpu().numpy()

            for box, track_id in zip(boxes, track_ids):
                x1, y1, x2, y2 = map(int, box)
                cy = int((y1 + y2) / 2)
                cx = int((x1 + x2) / 2)

                # Draw Bounding Box & ID
                cv2.rectangle(frame, (x1, y1), (x2, y2), (255, 0, 0), 2)
                cv2.putText(frame, f"ID: #{track_id}", (x1, y1 - 10),
                            cv2.FONT_HERSHEY_SIMPLEX, 0.5, (255, 0, 0), 2)

                # Check Crossing
                if track_id in track_history:
                    prev_cy = track_history[track_id]
                    if prev_cy < line_y and cy >= line_y:
                        in_count += 1
                        print(f"[EVENT] Person #{track_id} entered (IN: {in_count})")
                    elif prev_cy > line_y and cy <= line_y:
                        out_count += 1
                        print(f"[EVENT] Person #{track_id} exited (OUT: {out_count})")

                track_history[track_id] = cy

        # Overlay HUD Counters
        cv2.putText(frame, f"IN: {in_count} | OUT: {out_count} | OCCUPANCY: {in_count - out_count}",
                    (20, 40), cv2.FONT_HERSHEY_SIMPLEX, 0.9, (0, 255, 255), 2)

        cv2.imshow("AI Vision - People Footfall Counter", frame)
        if cv2.waitKey(1) & 0xFF == ord('q'):
            break

    cap.release()
    cv2.destroyAllWindows()

if __name__ == "__main__":
    main()`}
                </pre>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 5: ZONE INTRUSION & SECURITY ALERTS */}
        {/* ============================================================ */}
        {activeTab === 'zone_security_alerts' && (
          <div className="max-w-6xl mx-auto space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <span>🚨</span> Zone Intrusion & Security Tripwire Engine
                </h2>
                <p className="text-xs text-gray-400 mt-0.5">
                  Automated surveillance alert logging with polygon geofencing and real-time intruder notifications.
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {alertLogs.map((log) => (
                <div
                  key={log.id}
                  className="p-4 rounded-2xl bg-gray-900/70 border border-gray-800 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`p-2.5 rounded-xl text-xs font-mono font-bold ${
                        log.severity === 'high'
                          ? 'bg-red-500/20 text-red-400 border border-red-500/40'
                          : log.severity === 'medium'
                          ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                          : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                      }`}
                    >
                      {log.severity.toUpperCase()}
                    </span>

                    <div>
                      <div className="text-xs font-bold text-white flex items-center gap-2">
                        <span>{log.msg}</span>
                      </div>
                      <div className="text-[11px] text-gray-500 font-mono mt-0.5">
                        Timestamp: {log.time} • Event Type: {log.type}
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => setAlertLogs(alertLogs.filter((l) => l.id !== log.id))}
                    className="text-xs text-gray-500 hover:text-red-400 font-mono"
                  >
                    Dismiss
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 6: ANALYTICS & REPORTS */}
        {/* ============================================================ */}
        {activeTab === 'analytics_reports' && (
          <div className="max-w-5xl mx-auto space-y-6">
            <div className="p-6 rounded-3xl bg-gray-900/70 border border-gray-800 space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <span>📊</span> Footfall Analytics & Business Intelligence Export
                  </h3>
                  <p className="text-xs text-gray-400 mt-0.5">
                    Export hourly footfall distributions, conversion rates, and occupancy logs.
                  </p>
                </div>

                <button
                  onClick={() => handleCopy(`timestamp,in_count,out_count,occupancy\n2026-08-21 09:00,42,10,32\n2026-08-21 10:00,85,34,51\n2026-08-21 11:00,184,142,42`, 'csv')}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition flex items-center gap-2"
                >
                  {copiedCode === 'csv' ? '✅ Exported!' : '📥 Export CSV Data'}
                </button>
              </div>

              {/* Hourly Traffic Bar Chart Simulation */}
              <div className="space-y-3">
                <div className="text-xs font-mono text-gray-400">HOURLY FOOTFALL TRAFFIC (09:00 - 20:00):</div>
                <div className="grid grid-cols-12 gap-2 h-36 items-end p-4 bg-gray-950 rounded-2xl border border-gray-800">
                  {[32, 54, 88, 142, 184, 160, 120, 95, 110, 140, 75, 40].map((val, idx) => (
                    <div key={idx} className="flex flex-col items-center gap-1.5 h-full justify-end">
                      <div
                        className="w-full rounded-t-lg bg-gradient-to-t from-cyan-600 to-emerald-400 transition-all hover:brightness-125"
                        style={{ height: `${(val / 184) * 100}%` }}
                      />
                      <span className="text-[9px] font-mono text-gray-500">{9 + idx}h</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 7: RTSP & HARDWARE SETTINGS */}
        {/* ============================================================ */}
        {activeTab === 'camera_rtsp_config' && (
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="p-6 rounded-3xl bg-gray-900/70 border border-gray-800 space-y-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <span>⚙️</span> Camera RTSP & YOLO Hardware Acceleration Settings
              </h3>

              <div className="space-y-4 text-xs">
                <div>
                  <label className="block font-bold text-gray-400 uppercase mb-1">RTSP Video Stream URL</label>
                  <input
                    type="text"
                    value={rtspUrl}
                    onChange={(e) => setRtspUrl(e.target.value)}
                    className="w-full bg-gray-950 border border-gray-800 rounded-xl px-4 py-2.5 text-white font-mono focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-bold text-gray-400 uppercase mb-1">YOLO Model Weight Checkpoint</label>
                    <select
                      value={selectedYoloModel}
                      onChange={(e) => setSelectedYoloModel(e.target.value as any)}
                      className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
                    >
                      <option value="yolov11x">YOLOv11x (Maximum Accuracy & Person Occlusion)</option>
                      <option value="yolov8n">YOLOv8n (Ultra-Lightweight Embedded 120 FPS)</option>
                      <option value="yolov8m">YOLOv8m (Balanced Production Standard)</option>
                      <option value="bytetrack_sort">ByteTrack + DeepSORT Fusion Tracker</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-gray-400 uppercase mb-1">Hardware Acceleration Backend</label>
                    <select
                      value={hardwareEngine}
                      onChange={(e) => setHardwareEngine(e.target.value as any)}
                      className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
                    >
                      <option value="nvidia_cuda">TrueArtAvatar CloudGPU Engine 12.4 (Tensor Acceleration)</option>
                      <option value="tensorrt">TrueArtAvatar TensorFP16 Inference Engine</option>
                      <option value="cpu_openvino">Local CPU Multithreaded Vision Pipeline</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default AIVisionKimodoStudio;
