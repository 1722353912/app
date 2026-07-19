import { useState, useEffect } from 'react';
import { Volume2, Plus, Trash2, Edit2, Check, X, Search, Upload, Mic, Sliders } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Slider } from '@/components/ui/slider';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { loadCustomVoices, saveCustomVoices } from '@/lib/storage';
import type { ICustomVoice } from '@/data/history';
import { useSpeech } from '@/hooks/useSpeech';

export default function VoiceLibraryPage() {
  const [customVoices, setCustomVoices] = useState<ICustomVoice[]>([]);
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newVoiceName, setNewVoiceName] = useState('');
  const [eqLow, setEqLow] = useState(0);
  const [eqMid, setEqMid] = useState(0);
  const [eqHigh, setEqHigh] = useState(0);
  const [pitchShift, setPitchShift] = useState(0);

  const { voices, speak, isSpeaking } = useSpeech();

  useEffect(() => {
    setCustomVoices(loadCustomVoices());
  }, []);

  const filteredVoices = customVoices.filter((v) =>
    v.name.toLowerCase().includes(search.toLowerCase()),
  );

  const systemVoices = voices.slice(0, 12);

  const handleRename = (id: string, name: string) => {
    setEditingId(id);
    setEditingName(name);
  };

  const saveRename = (id: string) => {
    const updated = customVoices.map((v) =>
      v.id === id ? { ...v, name: editingName } : v,
    );
    setCustomVoices(updated);
    saveCustomVoices(updated);
    setEditingId(null);
    toast.success('已重命名');
  };

  const handleDelete = (id: string) => {
    const updated = customVoices.filter((v) => v.id !== id);
    setCustomVoices(updated);
    saveCustomVoices(updated);
    toast.success('已删除音色');
  };

  const handleCreateVoice = () => {
    if (!newVoiceName.trim()) {
      toast.warning('请输入音色名称');
      return;
    }
    const newVoice: ICustomVoice = {
      id: `cv-${Date.now()}`,
      name: newVoiceName,
      baseVoiceId: voices[0]?.voiceURI || '',
      pitchShift,
      equalizer: { low: eqLow, mid: eqMid, high: eqHigh },
      createdAt: Date.now(),
    };
    const updated = [newVoice, ...customVoices];
    setCustomVoices(updated);
    saveCustomVoices(updated);
    setDialogOpen(false);
    setNewVoiceName('');
    setEqLow(0);
    setEqMid(0);
    setEqHigh(0);
    setPitchShift(0);
    toast.success('音色创建成功');
  };

  const testVoice = (voice: ICustomVoice) => {
    const baseVoice = voices.find((v) => v.voiceURI === voice.baseVoiceId);
    const pitch = Math.max(0, Math.min(2, 1 + voice.pitchShift / 10));
    speak('你好，这是我的音色测试。', {
      voiceId: baseVoice?.voiceURI,
      pitch,
    });
  };

  const testSystemVoice = (voiceURI: string) => {
    speak('你好，这是系统语音测试。', { voiceId: voiceURI });
  };

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-4 md:px-6 md:py-6">
      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-xl font-bold md:text-2xl">音色库</h1>
          <p className="text-sm text-muted-foreground">
            管理系统预设音色和自定义克隆音色
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative flex-1 md:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="搜索音色..."
              className="pl-9"
            />
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-1.5 size-4" />
                创建音色
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>创建自定义音色</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">音色名称</label>
                  <Input
                    value={newVoiceName}
                    onChange={(e) => setNewVoiceName(e.target.value)}
                    placeholder="给你的音色起个名字"
                  />
                </div>

                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-sm font-medium">
                    <Upload className="size-4" />
                    上传音频样本（可选）
                  </label>
                  <div className="rounded-xl border border-dashed border-border/60 bg-card/30 p-6 text-center">
                    <Mic className="mx-auto mb-2 size-8 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">
                      拖拽或点击上传 3-30 秒音频样本
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground/70">
                      支持 MP3、WAV 格式
                    </p>
                    <input type="file" accept="audio/*" className="hidden" id="audio-upload" />
                    <Button
                      variant="secondary"
                      size="sm"
                      className="mt-3"
                      onClick={() => document.getElementById('audio-upload')?.click()}
                    >
                      选择文件
                    </Button>
                  </div>
                </div>

                <div className="space-y-3 rounded-xl bg-muted/30 p-4">
                  <div className="flex items-center gap-2 text-sm font-medium">
                    <Sliders className="size-4" />
                    音色调整
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">音调偏移</span>
                      <span className="font-mono">{pitchShift > 0 ? '+' : ''}{pitchShift}</span>
                    </div>
                    <Slider
                      value={[pitchShift]}
                      min={-10}
                      max={10}
                      step={1}
                      onValueChange={([v]) => setPitchShift(v)}
                      className="[&_[role=slider]]:size-3"
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">低频</span>
                      <span className="font-mono">{eqLow > 0 ? '+' : ''}{eqLow} dB</span>
                    </div>
                    <Slider
                      value={[eqLow]}
                      min={-12}
                      max={12}
                      step={1}
                      onValueChange={([v]) => setEqLow(v)}
                      className="[&_[role=slider]]:size-3"
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">中频</span>
                      <span className="font-mono">{eqMid > 0 ? '+' : ''}{eqMid} dB</span>
                    </div>
                    <Slider
                      value={[eqMid]}
                      min={-12}
                      max={12}
                      step={1}
                      onValueChange={([v]) => setEqMid(v)}
                      className="[&_[role=slider]]:size-3"
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">高频</span>
                      <span className="font-mono">{eqHigh > 0 ? '+' : ''}{eqHigh} dB</span>
                    </div>
                    <Slider
                      value={[eqHigh]}
                      min={-12}
                      max={12}
                      step={1}
                      onValueChange={([v]) => setEqHigh(v)}
                      className="[&_[role=slider]]:size-3"
                    />
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button variant="secondary" onClick={() => setDialogOpen(false)}>
                  取消
                </Button>
                <Button onClick={handleCreateVoice}>创建音色</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Tabs defaultValue="custom" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="custom">我的音色 ({customVoices.length})</TabsTrigger>
          <TabsTrigger value="system">系统音色 ({voices.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="custom">
          {filteredVoices.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border/50 bg-card/20 py-16 text-center">
              <Volume2 className="mb-3 size-12 text-muted-foreground/30" />
              <p className="text-sm text-muted-foreground">还没有自定义音色</p>
              <p className="mt-1 text-xs text-muted-foreground/70">
                点击右上角「创建音色」开始制作你的专属音色
              </p>
              <Button className="mt-4" onClick={() => setDialogOpen(true)}>
                <Plus className="mr-1.5 size-4" />
                创建第一个音色
              </Button>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredVoices.map((voice) => (
                <Card
                  key={voice.id}
                  className="group border-border/40 bg-card/30 transition-all hover:border-primary/30 hover:bg-card/50"
                >
                  <CardHeader className="pb-2">
                    <CardTitle className="flex items-center justify-between text-base">
                      {editingId === voice.id ? (
                        <div className="flex w-full items-center gap-1">
                          <Input
                            value={editingName}
                            onChange={(e) => setEditingName(e.target.value)}
                            className="h-7 text-sm"
                            autoFocus
                          />
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-7 w-7 text-emerald-500"
                            onClick={() => saveRename(voice.id)}
                          >
                            <Check className="size-3.5" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-7 w-7 text-destructive"
                            onClick={() => setEditingId(null)}
                          >
                            <X className="size-3.5" />
                          </Button>
                        </div>
                      ) : (
                        <>
                          <span className="truncate">{voice.name}</span>
                          <Badge variant="outline" className="h-5 shrink-0 text-[10px]">
                            自定义
                          </Badge>
                        </>
                      )}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="grid grid-cols-3 gap-2 text-center text-[10px]">
                      <div className="rounded-md bg-muted/40 py-1.5">
                        <div className="font-mono text-foreground">
                          {voice.equalizer.low > 0 ? '+' : ''}
                          {voice.equalizer.low}
                        </div>
                        <div className="text-muted-foreground">低频</div>
                      </div>
                      <div className="rounded-md bg-muted/40 py-1.5">
                        <div className="font-mono text-foreground">
                          {voice.equalizer.mid > 0 ? '+' : ''}
                          {voice.equalizer.mid}
                        </div>
                        <div className="text-muted-foreground">中频</div>
                      </div>
                      <div className="rounded-md bg-muted/40 py-1.5">
                        <div className="font-mono text-foreground">
                          {voice.equalizer.high > 0 ? '+' : ''}
                          {voice.equalizer.high}
                        </div>
                        <div className="text-muted-foreground">高频</div>
                      </div>
                    </div>

                    <div className="flex gap-1.5">
                      <Button
                        size="sm"
                        variant="secondary"
                        className="flex-1"
                        onClick={() => testVoice(voice)}
                        disabled={isSpeaking}
                      >
                        <Volume2 className="mr-1 size-3.5" />
                        试听
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="opacity-0 transition-opacity group-hover:opacity-100"
                        onClick={() => handleRename(voice.id, voice.name)}
                      >
                        <Edit2 className="size-3.5" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="text-destructive opacity-0 transition-opacity group-hover:opacity-100"
                        onClick={() => handleDelete(voice.id)}
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="system">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {systemVoices.map((voice) => (
              <Card
                key={voice.voiceURI}
                className="border-border/40 bg-card/30 transition-all hover:border-primary/30 hover:bg-card/50"
              >
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center justify-between text-sm">
                    <span className="truncate">{voice.name}</span>
                    {voice.default && (
                      <Badge variant="default" className="h-4 shrink-0 px-1 text-[9px]">
                        默认
                      </Badge>
                    )}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="mb-3 flex items-center gap-2 text-xs text-muted-foreground">
                    <Badge variant="outline" className="h-4 px-1.5 text-[10px]">
                      {voice.lang}
                    </Badge>
                    {voice.localService && (
                      <Badge variant="secondary" className="h-4 px-1.5 text-[10px]">
                        本地
                      </Badge>
                    )}
                  </div>
                  <Button
                    size="sm"
                    variant="secondary"
                    className="w-full"
                    onClick={() => testSystemVoice(voice.voiceURI)}
                    disabled={isSpeaking}
                  >
                    <Volume2 className="mr-1 size-3.5" />
                    试听
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
          {voices.length === 0 && (
            <div className="rounded-2xl border border-dashed border-border/50 bg-card/20 py-12 text-center text-sm text-muted-foreground">
              正在加载系统语音列表...
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
