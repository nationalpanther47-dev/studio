
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { LockKeyhole } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';

type PasswordPromptProps = {
  onSubmit: (password: string) => void;
  error?: string;
  title?: string;
  description?: string;
};

export function PasswordPrompt({ onSubmit, error, title, description }: PasswordPromptProps) {
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(password);
  };

  return (
    <div className="w-full max-w-sm">
      <Card className="bg-secondary border-primary/20">
        <form onSubmit={handleSubmit}>
          <CardHeader className="text-center">
            <div className="mx-auto bg-primary/10 p-3 rounded-full w-fit mb-2">
                <LockKeyhole className="w-8 h-8 text-primary" />
            </div>
            <CardTitle className="text-2xl">{title || 'Video Locked'}</CardTitle>
            <CardDescription>
              {description || 'Please enter the password to watch this video.'}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
             {error && (
                <Alert variant="destructive">
                    <AlertTitle>Authentication Failed</AlertTitle>
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            )}
            <Input
              id="password"
              type="password"
              placeholder="Enter PIN"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="text-center tracking-widest text-xl"
            />
          </CardContent>
          <CardFooter>
            <Button type="submit" className="w-full">
              Unlock Video
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
