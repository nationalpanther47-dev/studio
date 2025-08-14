export type Subtitle = {
  srclang: string;
  label: string;
  src: string;
};

export type Video = {
  id: string;
  title: string;
  description: string;
  thumbnailUrl: string;
  videoUrl: string;
  subtitles: Subtitle[];
  dataAiHint: string;
  password?: string;
};

export const videos: Video[] = [
  {
    id: 'big-buck-bunny',
    title: 'Big Buck Bunny',
    description: 'A large and lovable rabbit deals with three mischievous rodents.',
    thumbnailUrl: 'https://placehold.co/1280x720/1a1a1a/ffffff.png',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    subtitles: [
      { srclang: 'en', label: 'English', src: 'https://raw.githubusercontent.com/benwfreed/test-subtitle-files/main/BigBuckBunny.en.vtt' },
      { srclang: 'es', label: 'Español', src: 'https://raw.githubusercontent.com/benwfreed/test-subtitle-files/main/BigBuckBunny.es.vtt' },
    ],
    dataAiHint: 'animated rabbit',
  },
  {
    id: 'elephants-dream',
    title: 'Elephants Dream',
    description: 'Two strange characters explore a surreal mechanical world.',
    thumbnailUrl: 'https://placehold.co/1280x720/1a1a1a/ffffff.png',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    subtitles: [
      { srclang: 'en', label: 'English', src: 'https://raw.githubusercontent.com/benwfreed/test-subtitle-files/main/ElephantsDream.en.vtt' },
      { srclang: 'de', label: 'Deutsch', src: 'https://raw.githubusercontent.com/benwfreed/test-subtitle-files/main/ElephantsDream.de.vtt' },
    ],
    dataAiHint: 'surreal machine',
  },
  {
    id: 'for-bigger-blazes',
    title: 'For Bigger Blazes',
    description: 'A thrilling chase sequence with impressive visual effects.',
    thumbnailUrl: 'https://placehold.co/1280x720/1a1a1a/ffffff.png',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    subtitles: [],
    dataAiHint: 'fire explosion',
  },
  {
    id: 'for-bigger-escapes',
    title: 'For Bigger Escapes (Protected)',
    description: 'An action-packed escape through a fantastical landscape.',
    thumbnailUrl: 'https://placehold.co/1280x720/1a1a1a/ffffff.png',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    subtitles: [],
    dataAiHint: 'mountain landscape',
    password: 'bvp',
  },
];

export const getVideoById = (id: string) => {
  return videos.find(video => video.id === id);
}
