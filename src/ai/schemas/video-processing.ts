import { z } from 'zod';

/**
 * @fileoverview Defines the Zod schemas and TypeScript types for the video processing flow.
 * - VideoProcessInputSchema, VideoProcessInput
 * - VideoProcessOutputSchema, VideoProcessOutput
 */

export const VideoProcessInputSchema = z.object({
  videoUrl: z.string().url().describe('The URL of the video to process.'),
  language: z.string().describe('The target language for the output (e.g., "Hindi").'),
  type: z.enum(['subtitles', 'audio']).describe('The type of processing to perform.'),
});
export type VideoProcessInput = z.infer<typeof VideoProcessInputSchema>;

export const VideoProcessOutputSchema = z.object({
  url: z.string().describe('The data URI of the generated subtitle (VTT) or audio (WAV) file.'),
  format: z.enum(['vtt', 'wav']).describe('The format of the output data.'),
});
export type VideoProcessOutput = z.infer<typeof VideoProcessOutputSchema>;
