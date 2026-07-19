import { useState, useEffect, useMemo } from 'react';
import { History, Search, Trash2, Download, Play, Filter, Calendar, Mic } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { toast } from 'sonner';
import { loadHistory, saveHistory } from '@/lib/storage';
import { MOCK_HISTORY, type IVoiceHistoryItem } from '@/data/history';
import { useSpeech } from '@/hooks/useSpeech';

export default function HistoryPage() {
  const [history, setHistory] = useState<IVoiceHistoryItem[]>([]);
  const [search, setSearch] = useState('');
  const [voiceFilter, setVoiceFilter] = useState('all');
  const [timeFilter, setTimeFilter] = useState('all');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [selectAll, setSelectAll] = useState(false);

  const { speak, isSpeaking } = useSpeech();

  useEffect(() => {
    const stored = loadHistory();
    setHistory(stored.length > 0 ? stored : MOCK_HISTORY);
  }, []);

  const filtered = useMemo(() => {
    let result = history;

    if (search.trim()) {
      result = result.filter((item) =>
        item.text.toLowerCase().includes(search.toLowerCase()),
      );
    }

    if (voiceFilter !== 'all') {
      result = result.filter((item) => item.voiceId === voiceFilter);
    }

    if (timeFilter !== 'all') {
      const now = Date.now();
      const cutoff = {
        today: now - 86400000,
        week: now - 7 * 86400000,
        month: now - 30 * 86400000,
      }[timeFilter] || 0;
      result = result.filter((item) => item.createdAt >= cutoff);
    }

    return result;
  }, [history, search, voiceFilter, timeFilter]);

  const uniqueVoices = useMemo(() => {
    const map = new Map<string, string>();
    history.forEach((h) => {
      if (!map.has(h.voiceId)) {
        map.set(h.voiceId, h.voiceName);
      }
    });
    return Array.from(map.entries());
  }, [history]);

  const toggleSelect = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    setSelectedIds(next);
    setSelectAll(next.size === filtered.length && filtered.length > 0);
  };

  const toggleSelectAll = () => {
    if (selectAll || selectedIds.size > 0) {
      setSelectedIds(new Set());
      setSelectAll(false);
    } else {
      setSelectedIds(new Set(filtered.map((f) => f.id)));
      setSelectAll(true);
    }
  };

  const handleDelete = (id: string) => {
    const updated = history.filter((h) => h.id !== id);
    setHistory(updated);
    saveHistory(updated);
    toast.success('已删除');
  };

  const handleBatchDelete = () => {
    const updated = history.filter((h) => !selectedIds.has(h.id));
    setHistory(updated);
    saveHistory(updated);
    setSelectedIds(new Set());
    setSelectAll(false);
    toast.success(`已删除 ${selectedIds.size} 条记录`);
  };

  const handlePlay = (item: IVoiceHistoryItem) => {
    speak(item.text, {
      voiceId: item.voiceId,
      rate: item.settings.rate,
      pitch: item.settings.pitch,
      volume: item.settings.volume,
    });
  };

  const handleDownload = (item: IVoiceHistoryItem) => {
    const blob = new Blob(
      [
        `配音文本：\n${item.text}\n\n` +
          `音色：${item.voiceName}\n` +
          `语速：${item.settings.rate}x\n` +
          `音调：${item.settings.pitch}\n` +
          `音量：${item.settings.volume}\n` +
          `情感：${item.settings.emotion || '自定义'}\n` +
          `预估时长：${item.duration}秒\n` +
          `生成时间：${new Date(item.createdAt).toLocaleString('zh-CN')}\n`,
      ],
      { type: 'text/plain;charset=utf-8' },
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `配音_${new Date(item.createdAt).toISOString().slice(0, 10)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast.info('已导出配音信息文本');
  };

  const handleExportAll = () => {
    const data = JSON.stringify(history, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `voice_history_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('已导出全部历史记录');
  };

  const formatDate = (ts: number) => {
    return new Date(ts).toLocaleString('zh-CN', {
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-4 md:px-6 md:py-6">
      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-xl font-bold md:text-2xl">历史记录</h1>
          <p className="text-sm text-muted-foreground">
            共 {history.length} 条配音记录，所有数据保存在本地
          </p>
        </div>
        <div className="flex items-center gap-2">
          {selectedIds.size > 0 && (
            <Badge variant="secondary" className="h-7 px-2 text-xs">
              已选 {selectedIds.size} 项
            </Badge>
          )}
          <Button variant="secondary" size="sm" onClick={handleExportAll}>
            <Download className="mr-1.5 size-3.5" />
            导出
          </Button>
          {selectedIds.size > 0 && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" size="sm">
                  <Trash2 className="mr-1.5 size-3.5" />
                  批量删除
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>确认删除</AlertDialogTitle>
                  <AlertDialogDescription>
                    确定要删除选中的 {selectedIds.size} 条记录吗？此操作不可恢复。
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>取消</AlertDialogCancel>
                  <AlertDialogAction onClick={handleBatchDelete}>确认删除</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>
      </div>

      {/* Filters */}
      <Card className="mb-4 border-border/40 bg-card/30">
        <CardContent className="flex flex-col gap-3 p-4 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="搜索文本内容..."
              className="pl-9"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="size-4 text-muted-foreground" />
            <Select value={voiceFilter} onValueChange={setVoiceFilter}>
              <SelectTrigger className="w-36">
                <SelectValue placeholder="音色" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部音色</SelectItem>
                {uniqueVoices.map(([id, name]) => (
                  <SelectItem key={id} value={id}>
                    {name.length > 15 ? name.slice(0, 15) + '...' : name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={timeFilter} onValueChange={setTimeFilter}>
              <SelectTrigger className="w-32">
                <SelectValue placeholder="时间" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部时间</SelectItem>
                <SelectItem value="today">今天</SelectItem>
                <SelectItem value="week">近一周</SelectItem>
                <SelectItem value="month">近一月</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* List */}
      <Card className="border-border/40 bg-card/20">
        <CardHeader className="flex-row items-center gap-3 border-b border-border/30 pb-3">
          <Checkbox checked={selectAll} onCheckedChange={toggleSelectAll} />
          <CardTitle className="text-sm font-medium">
            {filtered.length} 条记录
          </CardTitle>
          <div className="ml-auto flex items-center gap-2 text-xs text-muted-foreground">
            <Calendar className="size-3" />
            生成时间
          </div>
        </CardHeader>
        <ScrollArea className="max-h-[600px]">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <History className="mb-3 size-10 text-muted-foreground/30" />
              <p className="text-sm text-muted-foreground">暂无匹配的记录</p>
            </div>
          ) : (
            <div className="divide-y divide-border/30">
              {filtered.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-3 p-4 transition-colors hover:bg-accent/30"
                >
                  <Checkbox
                    checked={selectedIds.has(item.id)}
                    onCheckedChange={() => toggleSelect(item.id)}
                  />
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Mic className="size-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-1 text-sm font-medium">
                      {item.text}
                    </p>
                    <div className="mt-1 flex items-center gap-2">
                      <Badge variant="outline" className="h-4 px-1.5 text-[10px]">
                        {item.voiceName.length > 15
                          ? item.voiceName.slice(0, 15) + '...'
                          : item.voiceName}
                      </Badge>
                      <Badge variant="secondary" className="h-4 px-1.5 text-[10px]">
                        {item.duration}s
                      </Badge>
                      {item.settings.emotion && item.settings.emotion !== 'custom' && (
                        <Badge variant="default" className="h-4 px-1.5 text-[10px]">
                          {item.settings.emotion}
                        </Badge>
                      )}
                    </div>
                  </div>
                  <div className="hidden shrink-0 text-xs text-muted-foreground sm:block">
                    {formatDate(item.createdAt)}
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8"
                      onClick={() => handlePlay(item)}
                      disabled={isSpeaking}
                    >
                      <Play className="size-3.5" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8"
                      onClick={() => handleDownload(item)}
                    >
                      <Download className="size-3.5" />
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-8 w-8 text-destructive"
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>确认删除</AlertDialogTitle>
                          <AlertDialogDescription>
                            确定要删除这条配音记录吗？此操作不可恢复。
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>取消</AlertDialogCancel>
                          <AlertDialogAction onClick={() => handleDelete(item.id)}>
                            确认删除
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </Card>
    </div>
  );
}
