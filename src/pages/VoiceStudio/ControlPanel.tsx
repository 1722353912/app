import { useState, useMemo, useEffect } from 'react';
import {
  Mic,
  Sliders,
  Smile,
  Frown,
  Meh,
  Briefcase,
  Zap,
  Heart,
  Play,
  Pause,
  Square,
  Volume2,
  Gauge,
  Music,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SelectGroup,
  SelectLabel,
} from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { EMOTION_PRESETS, type EmotionKey } from '@/data/emotions';
import type { ICustomVoice } from '@/data/history';

interface ControlPanelProps {
  voices: { name: string; lang: string; voiceURI: string; default: boolean }[];
  customVoices: ICustomVoice[];
  selectedVoiceId: string;
  onVoiceChange: (voiceId: string) => void;
  rate: number;
  pitch: number;
  volume: number;
  onRateChange: (v: number) => void;
  onPitchChange: (v: number) => void;
  onVolumeChange: (v: number) => void;
  emotion: EmotionKey;
  onEmotionChange: (e: EmotionKey) => void;
  isSpeaking: boolean;
  isPaused: boolean;
  onPlay: () => void;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
  onSave: () => void;
}

const EMOTION_ICONS: Record<string, typeof Smile> = {
  happy: Smile,
  sad: Frown,
  calm: Meh,
  serious: Briefcase,
  excited: Zap,
  gentle: Heart,
};

export default function ControlPanel({
  voices,
  customVoices,
  selectedVoiceId,
  onVoiceChange,
  rate,
  pitch,
  volume,
  onRateChange,
  onPitchChange,
  onVolumeChange,
  emotion,
  onEmotionChange,
  isSpeaking,
  isPaused,
  onPlay,
  onPause,
  onResume,
  onStop,
  onSave,
}: ControlPanelProps) {
  const [voiceFilter, setVoiceFilter] = useState<'all' | 'zh' | 'en'>('all');

  const filteredVoices = useMemo(() => {
    if (voiceFilter === 'all') return voices;
    const prefix = voiceFilter === 'zh' ? 'zh' : 'en';
    return voices.filter((v) => v.lang.toLowerCase().startsWith(prefix));
  }, [voices, voiceFilter]);

  const zhVoices = useMemo(
    () => filteredVoices.filter((v) => v.lang.toLowerCase().startsWith('zh')),
    [filteredVoices],
  );
  const enVoices = useMemo(
    () => filteredVoices.filter((v) => v.lang.toLowerCase().startsWith('en')),
    [filteredVoices],
  );
  const otherVoices = useMemo(
    () =>
      filteredVoices.filter(
        (v) => !v.lang.toLowerCase().startsWith('zh') && !v.lang.toLowerCase().startsWith('en'),
      ),
    [filteredVoices],
  );

  useEffect(() => {
    if (!selectedVoiceId && voices.length > 0) {
      const zhVoice = voices.find((v) => v.lang.toLowerCase().startsWith('zh'));
      onVoiceChange(zhVoice ? zhVoice.voiceURI : voices[0].voiceURI);
    }
  }, [voices, selectedVoiceId, onVoiceChange]);

  const handleEmotionClick = (key: EmotionKey) => {
    onEmotionChange(key);
    const preset = EMOTION_PRESETS.find((e) => e.key === key);
    if (preset) {
      onRateChange(preset.rate);
      onPitchChange(preset.pitch);
      onVolumeChange(preset.volume);
    }
  };

  return (
    <div className="flex h-full flex-col gap-4">
      {/* Voice Selection */}
      <Card className="border-border/50 bg-card/30 backdrop-blur">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-sm">
            <div className="flex size-7 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Mic className="size-3.5" />
            </div>
            音色选择
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex gap-1">
            {(['all', 'zh', 'en'] as const).map((f) => (
              <Button
                key={f}
                variant={voiceFilter === f ? 'secondary' : 'ghost'}
                size="sm"
                className="h-7 flex-1 text-xs"
                onClick={() => setVoiceFilter(f)}
              >
                {f === 'all' ? '全部' : f === 'zh' ? '中文' : '英文'}
              </Button>
            ))}
          </div>

          <Select value={selectedVoiceId} onValueChange={onVoiceChange}>
            <SelectTrigger className="h-9 text-sm">
              <SelectValue placeholder="选择音色" />
            </SelectTrigger>
            <SelectContent className="max-h-[300px]">
              {customVoices.length > 0 && (
                <SelectGroup>
                  <SelectLabel>我的音色</SelectLabel>
                  {customVoices.map((v) => (
                    <SelectItem key={v.id} value={v.id}>
                      <span className="flex items-center gap-2">
                        <Badge variant="outline" className="h-4 px-1 text-[9px]">
                          自定义
                        </Badge>
                        {v.name}
                      </span>
                    </SelectItem>
                  ))}
                </SelectGroup>
              )}
              {zhVoices.length > 0 && (
                <SelectGroup>
                  <SelectLabel>中文</SelectLabel>
                  {zhVoices.map((v) => (
                    <SelectItem key={v.voiceURI} value={v.voiceURI}>
                      {v.name}
                    </SelectItem>
                  ))}
                </SelectGroup>
              )}
              {enVoices.length > 0 && (
                <SelectGroup>
                  <SelectLabel>英文</SelectLabel>
                  {enVoices.map((v) => (
                    <SelectItem key={v.voiceURI} value={v.voiceURI}>
                      {v.name}
                    </SelectItem>
                  ))}
                </SelectGroup>
              )}
              {otherVoices.length > 0 && (
                <SelectGroup>
                  <SelectLabel>其他</SelectLabel>
                  {otherVoices.map((v) => (
                    <SelectItem key={v.voiceURI} value={v.voiceURI}>
                      {v.name}
                    </SelectItem>
                  ))}
                </SelectGroup>
              )}
            </SelectContent>
          </Select>

          {selectedVoiceId && (
            <div className="rounded-lg bg-muted/30 p-2 text-xs text-muted-foreground">
              {voices.find((v) => v.voiceURI === selectedVoiceId)?.name ||
                customVoices.find((v) => v.id === selectedVoiceId)?.name ||
                '未选择'}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Emotion Presets */}
      <Card className="border-border/50 bg-card/30 backdrop-blur">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-sm">
            <div className="flex size-7 items-center justify-center rounded-lg bg-accent text-accent-foreground">
              <Smile className="size-3.5" />
            </div>
            情感模式
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-2">
            {EMOTION_PRESETS.map((preset) => {
              const Icon = EMOTION_ICONS[preset.key] || Meh;
              const isActive = emotion === preset.key;
              return (
                <Button
                  key={preset.key}
                  variant={isActive ? 'default' : 'secondary'}
                  size="sm"
                  className={`flex h-auto flex-col items-center gap-1 py-2.5 ${
                    isActive
                      ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/20'
                      : 'bg-muted/50 hover:bg-muted'
                  }`}
                  onClick={() => handleEmotionClick(preset.key as EmotionKey)}
                >
                  <Icon className="size-4" />
                  <span className="text-xs font-medium">{preset.label}</span>
                </Button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Sliders */}
      <Card className="flex-1 border-border/50 bg-card/30 backdrop-blur">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-sm">
            <div className="flex size-7 items-center justify-center rounded-lg bg-secondary text-secondary-foreground">
              <Sliders className="size-3.5" />
            </div>
            参数调节
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <Gauge className="size-3.5" />
                语速
              </span>
              <span className="font-mono font-medium text-foreground">{rate.toFixed(1)}x</span>
            </div>
            <Slider
              value={[rate]}
              min={0.5}
              max={2}
              step={0.1}
              onValueChange={([v]) => {
                onRateChange(v);
                onEmotionChange('custom');
              }}
              className="[&_[role=slider]]:size-3.5"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <Music className="size-3.5" />
                音调
              </span>
              <span className="font-mono font-medium text-foreground">{pitch.toFixed(1)}</span>
            </div>
            <Slider
              value={[pitch]}
              min={0}
              max={2}
              step={0.1}
              onValueChange={([v]) => {
                onPitchChange(v);
                onEmotionChange('custom');
              }}
              className="[&_[role=slider]]:size-3.5"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <Volume2 className="size-3.5" />
                音量
              </span>
              <span className="font-mono font-medium text-foreground">
                {Math.round(volume * 100)}%
              </span>
            </div>
            <Slider
              value={[volume]}
              min={0}
              max={1}
              step={0.05}
              onValueChange={([v]) => {
                onVolumeChange(v);
                onEmotionChange('custom');
              }}
              className="[&_[role=slider]]:size-3.5"
            />
          </div>
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="flex gap-2">
        {isSpeaking ? (
          <>
            <Button
              className="flex-1"
              size="lg"
              onClick={isPaused ? onResume : onPause}
            >
              {isPaused ? (
                <>
                  <Play className="mr-1.5 size-4" /> 继续
                </>
              ) : (
                <>
                  <Pause className="mr-1.5 size-4" /> 暂停
                </>
              )}
            </Button>
            <Button variant="secondary" size="lg" onClick={onStop}>
              <Square className="size-4" />
            </Button>
          </>
        ) : (
          <Button
            className="flex-1 shadow-lg shadow-primary/25"
            size="lg"
            onClick={onPlay}
          >
            <Play className="mr-1.5 size-4" />
            生成配音
          </Button>
        )}
        <Button variant="secondary" size="lg" onClick={onSave}>
          保存
        </Button>
      </div>
    </div>
  );
}
