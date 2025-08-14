
'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { UserScan, Loader2 } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';

type FacePromptProps = {
  onSuccess: () => void;
};

export function FacePrompt({ onSuccess }: FacePromptProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [isScanning, setIsScanning] = useState(false);

  useEffect(() => {
    const getCameraPermission = async () => {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setHasCameraPermission(false);
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        setHasCameraPermission(true);
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
      }
    };
    getCameraPermission();

    return () => {
        if (videoRef.current && videoRef.current.srcObject) {
            const stream = videoRef.current.srcObject as MediaStream;
            stream.getTracks().forEach(track => track.stop());
        }
    }
  }, []);

  const handleScan = () => {
    setIsScanning(true);
    // Simulate a 2-second face scan
    setTimeout(() => {
      setIsScanning(false);
      onSuccess();
    }, 2000);
  };

  return (
    <div className="w-full max-w-sm">
      <Card className="bg-secondary border-primary/20">
        <CardHeader className="text-center">
          <div className="mx-auto bg-primary/10 p-3 rounded-full w-fit mb-2">
            <UserScan className="w-8 h-8 text-primary" />
          </div>
          <CardTitle className="text-2xl">Face Authentication</CardTitle>
          <CardDescription>
            Position your face in the center of the frame to unlock.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="w-full aspect-square bg-muted rounded-md overflow-hidden flex items-center justify-center">
            {hasCameraPermission === true && (
                <video ref={videoRef} className="w-full h-full object-cover scale-x-[-1]" autoPlay muted playsInline />
            )}
            {hasCameraPermission === false && (
                <Alert variant="destructive">
                    <AlertTitle>Camera Access Denied</AlertTitle>
                    <AlertDescription>Please enable camera permissions in your browser settings.</AlertDescription>
                </Alert>
            )}
            {hasCameraPermission === null && (
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            )}
          </div>
        </CardContent>
        <CardFooter>
          <Button onClick={handleScan} disabled={isScanning || !hasCameraPermission} className="w-full">
            {isScanning ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            {isScanning ? 'Scanning...' : 'Scan Face'}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
