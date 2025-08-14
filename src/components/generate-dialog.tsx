'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2 } from 'lucide-react';
import { processVideo } from '@/ai/flows/video-processing-flow';
import { VideoProcessInput } from '@/ai/schemas/video-processing';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';

type GenerateDialogProps = {
  isOpen: boolean;
  onClose: () => void;
  videoUrl: string;
  onSubtitlesGenerated: (url: string) => void;
  onAudioGenerated: (url: string) => void;
};

export function GenerateDialog({
  isOpen,
  onClose,
  videoUrl,
  onSubtitlesGenerated,
  onAudioGenerated,
}: GenerateDialogProps) {
  const [generationType, setGenerationType] = useState<'subtitles' | 'audio'>('subtitles');
  const [language, setLanguage] = useState<string>('Hindi');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const input: VideoProcessInput = {
        videoUrl,
        language,
        type: generationType,
      };
      const result = await processVideo(input);

      if (result.format === 'vtt') {
        onSubtitlesGenerated(result.url);
      } else if (result.format === 'wav') {
        onAudioGenerated(result.url);
      }
      onClose();
    } catch (e: any) {
      setError(e.message || 'An unexpected error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px] bg-secondary border-primary/20">
        <DialogHeader>
          <DialogTitle>Generate with AI</DialogTitle>
          <DialogDescription>
            Generate subtitles or dubbed audio for your video in a different language.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          {error && (
            <Alert variant="destructive">
              <AlertTitle>Generation Failed</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          <div className="grid grid-cols-4 items-center gap-4">
            <label htmlFor="type" className="text-right">
              Type
            </label>
            <Select value={generationType} onValueChange={(v) => setGenerationType(v as any)}>
              <SelectTrigger className="col-span-3">
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="subtitles">Subtitles</SelectItem>
                <SelectItem value="audio">Audio</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <label htmlFor="language" className="text-right">
              Language
            </label>
            <Select value={language} onValueChange={setLanguage}>
              <SelectTrigger className="col-span-3">
                <SelectValue placeholder="Select language" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Hindi">Hindi</SelectItem>
                <SelectItem value="Spanish">Spanish</SelectItem>
                <SelectItem value="French">French</SelectItem>
                <SelectItem value="German">German</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button onClick={handleGenerate} disabled={isLoading}>
            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Generate
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
