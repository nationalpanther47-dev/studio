
'use client';

import { getVideoById, videos } from '@/lib/videos';
import { VideoPlayer } from '@/components/video-player';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { useEffect, useState } from 'react';
import { PasswordPrompt } from '@/components/password-prompt';

type PlayerPageProps = {
  params: {
    id: string;
  };
};


export default function PlayerPage({ params }: PlayerPageProps) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const [video, setVideo] = useState(getVideoById(params.id));

  useEffect(() => {
    // This logic runs on the client, so we don't expose password in the initial server render
    const videoData = getVideoById(params.id);
    if (!videoData) {
      notFound();
      return;
    }
    setVideo(videoData);
    if (!videoData.password) {
      setIsAuthenticated(true);
    }
  }, [params.id]);


  if (!video) {
    // Let the effect run once to find the video
    return null;
  }
  
  const handlePasswordSubmit = (password: string) => {
    if (password === video.password) {
      setIsAuthenticated(true);
      setError(undefined);
    } else {
      setError('The password you entered is incorrect. Please try again.');
    }
  };

  return (
    <div className="relative h-screen w-screen bg-black flex flex-col items-center justify-center overflow-hidden">
      <Link href="/" className="absolute top-4 left-4 z-50">
        <Button variant="ghost" size="icon" className="bg-black/50 hover:bg-black/75 text-white">
          <ArrowLeft />
        </Button>
      </Link>
      
      {isAuthenticated ? (
        <VideoPlayer video={video} />
      ) : (
        <PasswordPrompt onSubmit={handlePasswordSubmit} error={error} />
      )}
    </div>
  );
}
