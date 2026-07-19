import { useEffect, useRef, useState } from 'react';
import { Play, Pause, Square, Volume2, X, Mic } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';

interface AudioPlayerProps {
  isPlaying: boolean;
  isPaused: boolean;
  currentText: string;
  duration: number;
  voiceName: string;
  onPlay: () => void;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
  onClose: () => void;
  visible: boolean;
}

export default function AudioPlayer({
  isPlaying,
  isPaused,
  currentText,
  duration,
  voiceName,
  onPlay,
  onPause,
  onResume,
  onStop,
  onClose,
  visible,
}: AudioPlayerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [progress, setProgress] = useState(0);
  const [volume, setVolume] = useState(1);
  const animationRef = useRef<number>();
  const startTimeRef = useRef<number>(0);

  useEffect(() => {
    if (isPlaying && !isPaused) {
      startTimeRef.current = Date.now() - progress * duration * 1000;
      const animate = () => {
        const elapsed = (Date.now() - startTimeRef.current) / 1000;
        const newProgress = Math.min(elapsed / duration, 1);
        setProgress(newProgress);
        if (newProgress < 1) {
          animationRef.current = requestAnimationFrame(animate);
        }
      };
      animationRef.current = requestAnimationFrame(animate);
    }
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isPlaying, isPaused, duration, progress]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let offset = 0;

    const draw = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const barCount = 60;
      const barWidth = w / barCount - 1;

      for (let i = 0; i < barCount; i++) {
        const x = i * (barWidth + 1);
        const wavePos = (i / barCount + offset) % 1;
        const height = isPlaying
          ? Math.abs(Math.sin(wavePos * Math.PI * 4 + offset * 10)) * h * 0.7 +
            Math.abs(Math.sin(wavePos * Math.PI * 2)) * h * 0.2
          : h * 0.15;

        const barH = Math.max(2, height * volume);
        const y = (h - barH) / 2;

        const isPast = i / barCount < progress;
        const gradient = ctx.createLinearGradient(0, y, 0, y + barH);
        if (isPast) {
          gradient.addColorStop(0, 'hsl(192 85% 65%)');
          gradient.addColorStop(1, 'hsl(192 85% 45%)');
        } else {
          gradient.addColorStop(0, 'hsl(220 8% 35%)');
          gradient.addColorStop(1, 'hsl(220 8% 25%)');
        }

        ctx.fillStyle = gradient;
        ctx.fillRect(x, y, barWidth, barH);
      }

      if (isPlaying) {
        offset += 0.003;
      }
      animId = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(animId);
  }, [isPlaying, progress, volume]);

  useEffect(() => {
    if (!isPlaying) {
      setProgress(0);
    }
  }, [isPlaying]);

  if (!visible) return null;

  const formatTime = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = Math.floor(s % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-border/40 bg-background/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1600px] items-center gap-4 px-4 py-3 md:px-6">
        {/* Waveform */}
        <div className="flex flex-1 items-center gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Mic className="size-5" />
          </div>

          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <div className="flex items-center gap-2">
              <p className="truncate text-sm font-medium">{currentText || '暂无播放'}</p>
              <Badge variant="outline" className="h-4 shrink-0 px-1.5 text-[9px]">
                {voiceName || '未知音色'}
              </Badge>
            </div>
            <canvas
              ref={canvasRef}
              width={600}
              height={32}
              className="h-8 w-full rounded-md"
            />
            <div className="flex items-center justify-between text-[10px] text-muted-foreground">
              <span>{formatTime(progress * duration)}</span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-2 md:flex">
            <Volume2 className="size-3.5 text-muted-foreground" />
            <Slider
              value={[volume]}
              min={0}
              max={1}
              step={0.05}
              onValueChange={([v]) => setVolume(v)}
              className="w-20 [&_[role=slider]]:size-3"
            />
          </div>

          <Button variant="secondary" size="icon" onClick={onStop}>
            <Square className="size-4" />
          </Button>

          <Button size="icon" className="shadow-lg shadow-primary/20" onClick={isPlaying ? (isPaused ? onResume : onPause) : onPlay}>
            {isPlaying && !isPaused ? <Pause className="size-4" /> : <Play className="size-4" />}
          </Button>

          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
