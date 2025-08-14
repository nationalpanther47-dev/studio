
'use client';

import { getVideoById } from '@/lib/videos';
import { VideoPlayer } from '@/components/video-player';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { useEffect, useState } from 'react';
import { PasswordPrompt } from '@/components/password-prompt';
import { FacePrompt } from '@/components/face-prompt';
import { PatternPrompt } from '@/components/pattern-prompt';
import type { Video } from '@/lib/videos';

type PlayerPageProps = {
  params: {
    id: string;
  };
};

type LockStage = 'face' | 'pin' | 'pattern' | 'authenticated';

export default function PlayerPage({ params }: PlayerPageProps) {
  const [video, setVideo] = useState<Video | undefined>(undefined);
  const [currentStage, setCurrentStage] = useState<LockStage>('authenticated');
  const [error, setError] = useState<string | undefined>();
  
  useEffect(() => {
    const videoData = getVideoById(params.id);
    if (!videoData) {
      notFound();
      return;
    }
    setVideo(videoData);

    if (videoData.lock) {
      setCurrentStage(videoData.lock.order[0]);
    } else {
      setCurrentStage('authenticated');
    }
  }, [params.id]);

  if (!video) {
    return null; // Video loading
  }

  const advanceToNextStage = () => {
    setError(undefined);
    const currentStageIndex = video.lock!.order.indexOf(currentStage);
    if (currentStageIndex < video.lock!.order.length - 1) {
      setCurrentStage(video.lock!.order[currentStageIndex + 1]);
    } else {
      setCurrentStage('authenticated');
    }
  };

  const handleFaceSuccess = () => {
    advanceToNextStage();
  };

  const handlePinSubmit = (pin: string) => {
    if (pin === video.lock?.pin) {
      advanceToNextStage();
    } else {
      setError('The PIN you entered is incorrect. Please try again.');
    }
  };
  
  const handlePatternSubmit = (pattern: number[]) => {
    if (JSON.stringify(pattern) === JSON.stringify(video.lock?.pattern)) {
      advanceToNextStage();
    } else {
      setError('The pattern you drew is incorrect. Please try again.');
    }
  };

  const renderLockScreen = () => {
    switch(currentStage) {
      case 'face':
        return <FacePrompt onSuccess={handleFaceSuccess} />;
      case 'pin':
        return <PasswordPrompt onSubmit={handlePinSubmit} error={error} title="Enter Your PIN" description="For the next layer of security, please enter your PIN."/>;
      case 'pattern':
        return <PatternPrompt onSubmit={handlePatternSubmit} error={error} />;
      default:
        return null;
    }
  };


  return (
    <div className="relative h-screen w-screen bg-black flex flex-col items-center justify-center overflow-hidden">
      <Link href="/" className="absolute top-4 left-4 z-50">
        <Button variant="ghost" size="icon" className="bg-black/50 hover:bg-black/75 text-white">
          <ArrowLeft />
        </Button>
      </Link>
      
      {currentStage === 'authenticated' ? (
        <VideoPlayer video={video} />
      ) : (
        renderLockScreen()
      )}
    </div>
  );
}
