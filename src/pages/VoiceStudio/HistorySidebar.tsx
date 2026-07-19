import { Play, Trash2, Download, Clock, Mic, Search } from 'lucide-react';
import { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import type { IVoiceHistoryItem } from '@/data/history';

interface HistorySidebarProps {
  items: IVoiceHistoryItem[];
  currentPlayingId: string | null;
  onPlay: (item: IVoiceHistoryItem) => void;
  onDelete: (id: string) => void;
  onDownload: (item: IVoiceHistoryItem) => void;
}

function formatTime(timestamp: number): string {
  const now = Date.now();
  const diff = now - timestamp;
  if (diff < 60000) return '刚刚';
  if (diff < 3600000) return `${Math.floor(diff / 60000)} 分钟前`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)} 小时前`;
  return new Date(timestamp).toLocaleDateString('zh-CN');
}

export default function HistorySidebar({
  items,
  currentPlayingId,
  onPlay,
  onDelete,
  onDownload,
}: HistorySidebarProps) {
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    if (!search.trim()) return items;
    return items.filter((item) =>
      item.text.toLowerCase().includes(search.toLowerCase()),
    );
  }, [items, search]);

  return (
    <div className="flex h-full flex-col gap-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex size-8 items-center justify-center rounded-lg bg-accent text-accent-foreground">
            <Clock className="size-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold">历史记录</h2>
            <p className="text-xs text-muted-foreground">{items.length} 条记录</p>
          </div>
        </div>
      </div>

      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="搜索历史..."
          className="h-8 pl-8 text-xs"
        />
      </div>

      <ScrollArea className="flex-1 pr-1">
        {filtered.length === 0 ? (
          <div className="flex h-40 flex-col items-center justify-center gap-2 text-center text-xs text-muted-foreground">
            <Mic className="size-8 opacity-30" />
            <p>暂无记录</p>
            <p className="text-[10px]">生成的配音会自动保存在这里</p>
          </div>
        ) : (
          <div className="space-y-2">
            {filtered.map((item) => {
              const isPlaying = currentPlayingId === item.id;
              return (
                <div
                  key={item.id}
                  className={`group rounded-xl border p-3 transition-all ${
                    isPlaying
                      ? 'border-primary/50 bg-primary/5 shadow-sm shadow-primary/10'
                      : 'border-border/40 bg-card/30 hover:border-border/70 hover:bg-card/50'
                  }`}
                >
                  <div className="mb-2 flex items-start justify-between gap-2">
                    <p className="line-clamp-2 text-xs leading-relaxed text-foreground/90">
                      {item.text}
                    </p>
                  </div>

                  <div className="mb-2 flex items-center gap-1.5">
                    <Badge variant="outline" className="h-4 px-1.5 text-[9px] font-normal">
                      {item.voiceName.length > 12
                        ? item.voiceName.slice(0, 12) + '...'
                        : item.voiceName}
                    </Badge>
                    <Badge variant="secondary" className="h-4 px-1.5 text-[9px] font-normal">
                      {item.duration}s
                    </Badge>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-muted-foreground">
                      {formatTime(item.createdAt)}
                    </span>
                    <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-6 w-6"
                        onClick={() => onPlay(item)}
                      >
                        <Play className="size-3" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-6 w-6"
                        onClick={() => onDownload(item)}
                      >
                        <Download className="size-3" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-6 w-6 text-destructive hover:text-destructive"
                        onClick={() => onDelete(item.id)}
                      >
                        <Trash2 className="size-3" />
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </ScrollArea>
    </div>
  );
}
