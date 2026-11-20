import React, { useRef, useEffect, useImperativeHandle, forwardRef } from 'react';
import { ToolSettings, ToolType } from '../types';

interface CanvasProps {
  settings: ToolSettings;
  width: number;
  height: number;
}

export interface CanvasHandle {
  getDataURL: () => string;
  clear: () => void;
}

const Canvas = forwardRef<CanvasHandle, CanvasProps>(({ settings, width, height }, ref) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const contextRef = useRef<CanvasRenderingContext2D | null>(null);
  const isDrawingRef = useRef(false);
  const imageDataRef = useRef<string | null>(null); // To persist drawing across resizes

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      const context = canvas.getContext('2d');
      if (context) {
        context.lineCap = 'round';
        context.lineJoin = 'round';
        context.globalAlpha = 1;
        context.fillStyle = 'white';
        context.fillRect(0, 0, canvas.width, canvas.height);

        if (imageDataRef.current) {
          const img = new Image();
          img.onload = () => context.drawImage(img, 0, 0);
          img.src = imageDataRef.current;
        }

        contextRef.current = context;
      }
    }
  }, [width, height]);
  
  const startDrawing = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const { offsetX, offsetY } = e.nativeEvent;
    if (contextRef.current) {
      contextRef.current.beginPath();
      contextRef.current.moveTo(offsetX, offsetY);
      isDrawingRef.current = true;
    }
  };

  const finishDrawing = () => {
    if (contextRef.current) {
      contextRef.current.closePath();
    }
    isDrawingRef.current = false;
    if (canvasRef.current) {
      imageDataRef.current = canvasRef.current.toDataURL();
    }
  };
  
  const draw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || !contextRef.current) {
      return;
    }
    const { offsetX, offsetY, pressure } = e.nativeEvent;
    const context = contextRef.current;
    
    // Pressure sensitivity: pressure is 0 for mouse/touch, ~0.5 for pen, up to 1 for full pressure
    const currentPressure = pressure > 0 ? pressure : 0.5;

    context.globalCompositeOperation = 'source-over';
    context.lineWidth = settings.brushSize * currentPressure;
    context.strokeStyle = settings.tool === ToolType.ERASER ? '#FFFFFF' : settings.color;
    
    context.lineTo(offsetX, offsetY);
    context.stroke();
  };

  useImperativeHandle(ref, () => ({
    getDataURL: () => {
      return canvasRef.current?.toDataURL('image/png') || '';
    },
    clear: () => {
      const canvas = canvasRef.current;
      const context = contextRef.current;
      if (canvas && context) {
        context.fillStyle = 'white';
        context.fillRect(0, 0, canvas.width, canvas.height);
        imageDataRef.current = null;
      }
    },
  }));

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      onPointerDown={startDrawing}
      onPointerUp={finishDrawing}
      onPointerLeave={finishDrawing}
      onPointerMove={draw}
      className="bg-white cursor-crosshair rounded-lg"
      style={{ touchAction: 'none' }}
    />
  );
});

export default Canvas;