

import React, { useRef, useEffect, useImperativeHandle, forwardRef, useState, useLayoutEffect } from 'react';

interface MaskingCanvasProps {
  backgroundImage: string;
}

export interface MaskingCanvasHandle {
  exportMask: () => string;
  clear: () => void;
}

const BRUSH_COLOR = 'rgba(255, 0, 128, 0.6)'; // Semi-transparent pink
const BRUSH_SIZE = 40;

const MaskingCanvas = forwardRef<MaskingCanvasHandle, MaskingCanvasProps>(({ backgroundImage }, ref) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const contextRef = useRef<CanvasRenderingContext2D | null>(null);
  const isDrawingRef = useRef(false);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  useLayoutEffect(() => {
    const img = new Image();
    img.onload = () => {
      const container = containerRef.current;
      if (!container) return;
      
      const containerWidth = container.clientWidth;
      const scale = containerWidth / img.width;
      const newWidth = containerWidth;
      const newHeight = img.height * scale;
      
      setDimensions({ width: newWidth, height: newHeight });

      const canvas = canvasRef.current;
      if (canvas) {
        const context = canvas.getContext('2d');
        if (context) {
          context.lineCap = 'round';
          context.lineJoin = 'round';
          context.strokeStyle = BRUSH_COLOR;
          context.lineWidth = BRUSH_SIZE;
          contextRef.current = context;
        }
      }
    };
    img.src = backgroundImage;
  }, [backgroundImage]);
  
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
  };
  
  const draw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || !contextRef.current) return;
    const { offsetX, offsetY } = e.nativeEvent;
    contextRef.current.lineTo(offsetX, offsetY);
    contextRef.current.stroke();
  };

  useImperativeHandle(ref, () => ({
    exportMask: () => {
        const canvas = canvasRef.current;
        if (!canvas) return '';

        const maskCanvas = document.createElement('canvas');
        maskCanvas.width = canvas.width;
        maskCanvas.height = canvas.height;
        const maskCtx = maskCanvas.getContext('2d');

        if (maskCtx) {
            maskCtx.fillStyle = 'black';
            maskCtx.fillRect(0, 0, maskCanvas.width, maskCanvas.height);
            maskCtx.globalCompositeOperation = 'destination-out';
            maskCtx.drawImage(canvas, 0, 0);
        }

        return maskCanvas.toDataURL('image/png');
    },
    clear: () => {
      const canvas = canvasRef.current;
      const context = contextRef.current;
      if (canvas && context) {
        context.clearRect(0, 0, canvas.width, canvas.height);
      }
    },
  }));

  return (
    <div 
        ref={containerRef} 
        className="relative w-full max-w-lg mx-auto"
        style={{ width: '100%', height: dimensions.height > 0 ? `${dimensions.height}px` : 'auto' }}
    >
        <img 
            src={backgroundImage} 
            alt="Source for masking"
            className="absolute inset-0 w-full h-full object-contain pointer-events-none"
        />
        <canvas
            ref={canvasRef}
            width={dimensions.width}
            height={dimensions.height}
            onPointerDown={startDrawing}
            onPointerUp={finishDrawing}
            onPointerLeave={finishDrawing}
            onPointerMove={draw}
            className="relative z-10 cursor-crosshair"
            style={{ touchAction: 'none' }}
        />
    </div>
  );
});

export default MaskingCanvas;