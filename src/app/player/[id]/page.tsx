import { getVideoById, videos } from '@/lib/videos';
import { VideoPlayer } from '@/components/video-player';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

type PlayerPageProps = {
  params: {
    id: string;
  };
};

export async function generateStaticParams() {
  return videos.map((video) => ({
    id: video.id,
  }));
}

export default function PlayerPage({ params }: PlayerPageProps) {
  const video = getVideoById(params.id);

  if (!video) {
    notFound();
  }

  return (
    <div className="relative h-screen w-screen bg-black flex flex-col items-center justify-center overflow-hidden">
      <Link href="/" className="absolute top-4 left-4 z-50">
        <Button variant="ghost" size="icon" className="bg-black/50 hover:bg-black/75 text-white">
          <ArrowLeft />
        </Button>
      </Link>
      <VideoPlayer video={video} />
    </div>
  );
}
