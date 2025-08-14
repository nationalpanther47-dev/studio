
'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { cn } from '@/lib/utils';
import { Grid3x3 } from 'lucide-react';

type PatternPromptProps = {
  onSubmit: (pattern: number[]) => void;
  error?: string;
};

const DOT_SIZE = 16;
const GRID_GAP = 60;
const GRID_SIZE = 3;

export function PatternPrompt({ onSubmit, error }: PatternPromptProps) {
  const [pattern, setPattern] = useState<number[]>([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [lines, setLines] = useState<{ x1: number, y1: number, x2: number, y2: number }[]>([]);
  const [currentLine, setCurrentLine] = useState<{ x1: number, y1: number, x2: number, y2: number } | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const dotPositions = useRef<{ x: number, y: number }[]>([]);

  useEffect(() => {
    if (gridRef.current) {
        const rect = gridRef.current.getBoundingClientRect();
        const positions = [];
        for (let i = 0; i < GRID_SIZE * GRID_SIZE; i++) {
            const row = Math.floor(i / GRID_SIZE);
            const col = i % GRID_SIZE;
            positions.push({
                x: col * (DOT_SIZE + GRID_GAP) + DOT_SIZE / 2,
                y: row * (DOT_SIZE + GRID_GAP) + DOT_SIZE / 2,
            });
        }
        dotPositions.current = positions;
    }
  }, []);

  const getDotIndexFromPosition = (x: number, y: number) => {
    for (let i = 0; i < dotPositions.current.length; i++) {
        const dot = dotPositions.current[i];
        const distance = Math.sqrt(Math.pow(x - dot.x, 2) + Math.pow(y - dot.y, 2));
        if (distance < DOT_SIZE * 1.5) {
            return i + 1;
        }
    }
    return null;
  };

  const handleInteractionStart = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    setIsDrawing(true);
    resetPattern();
    const pos = getInteractionPosition(e);
    const dotIndex = getDotIndexFromPosition(pos.x, pos.y);
    if (dotIndex) {
      addDotToPattern(dotIndex);
    }
  };

  const handleInteractionMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    e.preventDefault();
    const pos = getInteractionPosition(e);
    const dotIndex = getDotIndexFromPosition(pos.x, pos.y);
    
    if (pattern.length > 0) {
      const lastDotIndex = pattern[pattern.length - 1];
      const lastDotPos = dotPositions.current[lastDotIndex - 1];
      setCurrentLine({ x1: lastDotPos.x, y1: lastDotPos.y, x2: pos.x, y2: pos.y });
    }

    if (dotIndex) {
      addDotToPattern(dotIndex);
    }
  };

  const handleInteractionEnd = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    if (!isDrawing) return;
    setIsDrawing(false);
    setCurrentLine(null);
  };
  
  const getInteractionPosition = (e: React.MouseEvent | React.TouchEvent) => {
    const rect = gridRef.current!.getBoundingClientRect();
    if ('touches' in e) {
      return {
        x: e.touches[0].clientX - rect.left,
        y: e.touches[0].clientY - rect.top
      };
    }
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  }

  const addDotToPattern = (dotIndex: number) => {
    if (!pattern.includes(dotIndex)) {
        const newPattern = [...pattern, dotIndex];
        setPattern(newPattern);
        if (newPattern.length > 1) {
            const prevDotIndex = newPattern[newPattern.length - 2];
            const prevDotPos = dotPositions.current[prevDotIndex - 1];
            const currentDotPos = dotPositions.current[dotIndex - 1];
            setLines([...lines, { x1: prevDotPos.x, y1: prevDotPos.y, x2: currentDotPos.x, y2: currentDotPos.y }]);
        }
    }
  };

  const resetPattern = () => {
    setPattern([]);
    setLines([]);
    setCurrentLine(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(pattern);
    if (!error) {
       resetPattern();
    }
  };

  return (
    <div className="w-full max-w-sm">
      <Card className="bg-secondary border-primary/20">
        <form onSubmit={handleSubmit}>
          <CardHeader className="text-center">
            <div className="mx-auto bg-primary/10 p-3 rounded-full w-fit mb-2">
                <Grid3x3 className="w-8 h-8 text-primary" />
            </div>
            <CardTitle className="text-2xl">Draw Pattern</CardTitle>
            <CardDescription>
              Connect the dots to unlock the video.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 flex flex-col items-center">
             {error && (
                <Alert variant="destructive">
                    <AlertTitle>Authentication Failed</AlertTitle>
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            )}
            <div 
                ref={gridRef}
                className="relative cursor-pointer"
                style={{ width: 2 * (DOT_SIZE + GRID_GAP) + DOT_SIZE, height: 2 * (DOT_SIZE + GRID_GAP) + DOT_SIZE }}
                onMouseDown={handleInteractionStart}
                onMouseMove={handleInteractionMove}
                onMouseUp={handleInteractionEnd}
                onMouseLeave={handleInteractionEnd}
                onTouchStart={handleInteractionStart}
                onTouchMove={handleInteractionMove}
                onTouchEnd={handleInteractionEnd}
            >
                <svg className="absolute top-0 left-0 w-full h-full" style={{ pointerEvents: 'none' }}>
                    {lines.map((line, i) => (
                      <line key={i} x1={line.x1} y1={line.y1} x2={line.x2} y2={line.y2} stroke="hsl(var(--accent))" strokeWidth="3" />
                    ))}
                    {isDrawing && currentLine && (
                       <line x1={currentLine.x1} y1={currentLine.y1} x2={currentLine.x2} y2={currentLine.y2} stroke="hsl(var(--accent))" strokeWidth="3" strokeDasharray="5,5" />
                    )}
                </svg>
                {Array.from({ length: 9 }).map((_, i) => {
                    const isSelected = pattern.includes(i + 1);
                    return (
                        <div key={i} className="absolute" style={{ left: dotPositions.current[i]?.x - DOT_SIZE/2, top: dotPositions.current[i]?.y - DOT_SIZE/2 }}>
                           <div
                                className={cn(
                                    "w-4 h-4 rounded-full border-2 transition-colors",
                                    isSelected ? "bg-accent border-accent" : "bg-muted border-muted-foreground"
                                )}
                            />
                        </div>
                    );
                })}
            </div>
          </CardContent>
          <CardFooter className="flex-col gap-2">
            <Button type="submit" className="w-full" disabled={pattern.length === 0}>
              Unlock Video
            </Button>
             <Button type="button" variant="ghost" className="w-full" onClick={resetPattern}>
              Clear Pattern
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
