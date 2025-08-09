import { videos } from '@/lib/videos';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import Image from 'next/image';
import Link from 'next/link';
import { PlayCircle } from 'lucide-react';

export default function Home() {
  return (
    <main className="container mx-auto px-4 py-8">
      <header className="text-center mb-12">
        <h1 className="text-5xl font-bold font-headline tracking-tighter text-primary">
          BVP Player Pro
        </h1>
        <p className="text-muted-foreground mt-2 text-lg">Your premium, ad-free video experience.</p>
      </header>

      <section>
        <h2 className="text-3xl font-semibold mb-8 font-headline">Media Library</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {videos.map((video) => (
            <Link href={`/player/${video.id}`} key={video.id} className="group">
              <Card className="h-full bg-secondary border-primary/10 hover:border-primary/50 transition-all duration-300 transform hover:-translate-y-1 shadow-lg hover:shadow-primary/20 overflow-hidden">
                <CardHeader className="p-0 relative">
                  <Image
                    src={video.thumbnailUrl}
                    alt={video.title}
                    width={1280}
                    height={720}
                    className="w-full h-auto aspect-video object-cover transition-transform duration-300 group-hover:scale-105"
                    data-ai-hint={video.dataAiHint}
                  />
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <PlayCircle className="w-20 h-20 text-accent" />
                  </div>
                </CardHeader>
                <CardContent className="p-4">
                  <CardTitle className="text-lg font-medium font-headline">{video.title}</CardTitle>
                  <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{video.description}</p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
