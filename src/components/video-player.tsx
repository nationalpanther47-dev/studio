'use client';

import type { Video } from '@/lib/videos';
import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Play,
  Pause,
  Volume2,
  Volume1,
  VolumeX,
  Maximize,
  Minimize,
  Settings,
  Check,
  Sun,
  MonitorUp,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from './ui/button';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Slider } from './ui/slider';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from './ui/dropdown-menu';

type GestureState = {
  type: 'volume' | 'brightness' | null;
  startY: number;
  startValue: number;
};

const formatTime = (timeInSeconds: number) => {
  const date = new Date(0);
  date.setSeconds(timeInSeconds);
  const timeString = date.toISOString().substr(11, 8);
  return timeString.startsWith('00:') ? timeString.substr(3) : timeString;
};

export function VideoPlayer({ video }: { video: Video }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const playerRef = useRef<HTMLDivElement>(null);
  const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const gestureStateRef = useRef<GestureState>({ type: null, startY: 0, startValue: 0 });

  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [areControlsVisible, setAreControlsVisible] = useState(true);
  const [selectedSubtitle, setSelectedSubtitle] = useState<string>('off');
  const [brightness, setBrightness] = useState(1);
  const [feedback, setFeedback] = useState<{ type: 'volume' | 'brightness'; value: number } | null>(null);

  const showControls = useCallback(() => {
    setAreControlsVisible(true);
    if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    controlsTimeoutRef.current = setTimeout(() => {
      if (videoRef.current && !videoRef.current.paused) {
        setAreControlsVisible(false);
      }
    }, 3000);
  }, []);

  const showFeedback = (type: 'volume' | 'brightness', value: number) => {
    setFeedback({ type, value });
    setTimeout(() => setFeedback(null), 1500);
  };

  useEffect(() => {
    const videoElement = videoRef.current;
    if (!videoElement) return;

    const savedTime = localStorage.getItem(`video-progress-${video.id}`);
    if (savedTime) {
      videoElement.currentTime = parseFloat(savedTime);
    }
    
    const savedVolume = localStorage.getItem('video-volume');
    if (savedVolume) {
        const newVolume = parseFloat(savedVolume);
        setVolume(newVolume);
        videoElement.volume = newVolume;
    }

    const handleTimeUpdate = () => {
      const currentProgress = (videoElement.currentTime / videoElement.duration) * 100;
      setProgress(currentProgress);
      setCurrentTime(videoElement.currentTime);
      localStorage.setItem(`video-progress-${video.id}`, String(videoElement.currentTime));
    };

    const handleLoadedMetadata = () => setDuration(videoElement.duration);
    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);
    const handleEnded = () => setIsPlaying(false);

    videoElement.addEventListener('timeupdate', handleTimeUpdate);
    videoElement.addEventListener('loadedmetadata', handleLoadedMetadata);
    videoElement.addEventListener('play', handlePlay);
    videoElement.addEventListener('pause', handlePause);
    videoElement.addEventListener('ended', handleEnded);

    return () => {
      videoElement.removeEventListener('timeupdate', handleTimeUpdate);
      videoElement.removeEventListener('loadedmetadata', handleLoadedMetadata);
      videoElement.removeEventListener('play', handlePlay);
      videoElement.removeEventListener('pause', handlePause);
      videoElement.removeEventListener('ended', handleEnded);
    };
  }, [video.id]);

  useEffect(() => {
    const playerElement = playerRef.current;
    if (!playerElement) return;
    
    playerElement.addEventListener('mousemove', showControls);
    playerElement.addEventListener('mouseleave', () => {
        if (isPlaying) setAreControlsVisible(false);
    });
    
    const handleFullScreenChange = () => setIsFullScreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', handleFullScreenChange);
    
    return () => {
        playerElement.removeEventListener('mousemove', showControls);
        document.removeEventListener('fullscreenchange', handleFullScreenChange);
    };
}, [isPlaying, showControls]);


  const togglePlayPause = () => {
    if (videoRef.current) {
      if (videoRef.current.paused) {
        videoRef.current.play();
      } else {
        videoRef.current.pause();
      }
      showControls();
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (videoRef.current) {
      const newTime = (Number(e.target.value) / 100) * duration;
      videoRef.current.currentTime = newTime;
      setProgress(Number(e.target.value));
    }
  };

  const handleVolumeChange = (newVolume: number[]) => {
    const vol = newVolume[0];
    if (videoRef.current) {
      videoRef.current.volume = vol;
      setVolume(vol);
      setIsMuted(vol === 0);
      localStorage.setItem('video-volume', String(vol));
    }
  };

  const toggleMute = () => {
    if (videoRef.current) {
      const newMuted = !isMuted;
      videoRef.current.muted = newMuted;
      setIsMuted(newMuted);
      if (newMuted) {
        videoRef.current.volume = 0;
        setVolume(0);
      } else {
        const lastVolume = parseFloat(localStorage.getItem('video-volume') || '1');
        videoRef.current.volume = lastVolume;
        setVolume(lastVolume);
      }
    }
  };

  const toggleFullScreen = () => {
    const player = playerRef.current;
    if (!player) return;
    if (!isFullScreen) {
      player.requestFullscreen();
    } else {
      document.exitFullscreen();
    }
  };

  const handleSubtitleChange = (lang: string) => {
    const videoEl = videoRef.current;
    if (!videoEl) return;
    for (let i = 0; i < videoEl.textTracks.length; i++) {
      const track = videoEl.textTracks[i];
      track.mode = track.language === lang ? 'showing' : 'hidden';
    }
    setSelectedSubtitle(lang);
  };
  
  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 1) {
        const touch = e.touches[0];
        const rect = e.currentTarget.getBoundingClientRect();
        const touchX = touch.clientX - rect.left;

        if (touchX < rect.width / 2) {
            gestureStateRef.current = { type: 'brightness', startY: touch.clientY, startValue: brightness };
        } else {
            gestureStateRef.current = { type: 'volume', startY: touch.clientY, startValue: volume };
        }
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 1 && gestureStateRef.current.type) {
        e.preventDefault();
        const touch = e.touches[0];
        const deltaY = gestureStateRef.current.startY - touch.clientY;
        const sensitivity = 200; // pixels per full range
        const change = deltaY / sensitivity;
        
        if (gestureStateRef.current.type === 'brightness') {
            const newBrightness = Math.max(0.5, Math.min(1.5, gestureStateRef.current.startValue + change));
            setBrightness(newBrightness);
            showFeedback('brightness', (newBrightness - 0.5) * 100);
        } else if (gestureStateRef.current.type === 'volume') {
            const newVolume = Math.max(0, Math.min(1, gestureStateRef.current.startValue + change));
            handleVolumeChange([newVolume]);
            showFeedback('volume', newVolume * 100);
        }
    }
  };

  const handleTouchEnd = () => {
    gestureStateRef.current = { type: null, startY: 0, startValue: 0 };
  };

  const VolumeIcon = isMuted || volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2;

  return (
    <div
      ref={playerRef}
      className="w-full h-full bg-black flex items-center justify-center group relative"
      onClick={showControls}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      <video
        ref={videoRef}
        className="max-h-full max-w-full"
        style={{ filter: `brightness(${brightness})` }}
        onClick={togglePlayPause}
        onDoubleClick={toggleFullScreen}
        crossOrigin="anonymous"
      >
        <source src={video.videoUrl} type="video/mp4" />
        {video.subtitles.map((sub) => (
          <track key={sub.srclang} kind="subtitles" srcLang={sub.srclang} src={sub.src} label={sub.label} />
        ))}
      </video>

      {feedback && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-black/50 p-4 rounded-lg flex items-center gap-2 transition-opacity duration-300 animate-in fade-in">
          {feedback.type === 'brightness' ? <Sun className="text-accent" /> : <MonitorUp className="text-accent" />}
          <div className="w-24 h-2 bg-gray-600 rounded-full overflow-hidden">
            <div className="h-full bg-accent" style={{ width: `${feedback.value}%` }}></div>
          </div>
        </div>
      )}

      <div
        className={cn(
          'absolute inset-0 transition-opacity duration-300 flex items-center justify-center pointer-events-none',
          areControlsVisible ? 'opacity-100' : 'opacity-0'
        )}
        onClick={togglePlayPause}
      >
        {!isPlaying && <Play className="w-24 h-24 text-white/80 bg-black/40 rounded-full p-4" />}
      </div>

      <div
        className={cn(
          'absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/70 to-transparent transition-opacity duration-300',
          areControlsVisible ? 'opacity-100' : 'opacity-0'
        )}
      >
        <div className="flex items-center gap-2">
          <span className="text-white text-sm font-mono">{formatTime(currentTime)}</span>
          <input
            type="range"
            min="0"
            max="100"
            value={progress}
            onChange={handleSeek}
            className="w-full h-1 bg-white/20 rounded-lg appearance-none cursor-pointer accent-accent"
          />
          <span className="text-white text-sm font-mono">{formatTime(duration)}</span>
        </div>
        <div className="flex justify-between items-center mt-2">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={togglePlayPause}>
              {isPlaying ? <Pause className="text-accent" /> : <Play className="text-accent" />}
            </Button>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="ghost" size="icon" onClick={toggleMute}>
                  <VolumeIcon className="text-accent" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-20 bg-background/80 backdrop-blur-sm border-primary/20">
                <Slider
                  defaultValue={[volume]}
                  max={1}
                  step={0.05}
                  onValueChange={handleVolumeChange}
                  orientation="vertical"
                  className="h-24 mx-auto"
                />
              </PopoverContent>
            </Popover>
          </div>
          <div className="flex items-center gap-2">
            {video.subtitles.length > 0 && (
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                            <Settings className="text-accent"/>
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="bg-background/80 backdrop-blur-sm border-primary/20">
                        <DropdownMenuItem onSelect={() => handleSubtitleChange('off')}>
                            <span className="w-4">{selectedSubtitle === 'off' && <Check size={16} />}</span> Off
                        </DropdownMenuItem>
                        {video.subtitles.map((sub) => (
                        <DropdownMenuItem key={sub.srclang} onSelect={() => handleSubtitleChange(sub.srclang)}>
                            <span className="w-4">{selectedSubtitle === sub.srclang && <Check size={16} />}</span> {sub.label}
                        </DropdownMenuItem>
                        ))}
                    </DropdownMenuContent>
                </DropdownMenu>
            )}
            <Button variant="ghost" size="icon" onClick={toggleFullScreen}>
              {isFullScreen ? <Minimize className="text-accent" /> : <Maximize className="text-accent" />}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
