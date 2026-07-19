import { useState, useEffect } from 'react';
import {
  Settings,
  User,
  Database,
  Info,
  Trash2,
  Download,
  Upload,
  Moon,
  Sun,
  Volume2,
  Save,
  Heart,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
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
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import {
  loadSettings,
  saveSettings,
  getStorageUsage,
  clearAllData,
  loadHistory,
  loadCustomVoices,
} from '@/lib/storage';
import { EMOTION_PRESETS } from '@/data/emotions';
import { useSpeech } from '@/hooks/useSpeech';

export default function SettingsPage() {
  const [settings, setSettings] = useState(loadSettings());
  const [storageInfo, setStorageInfo] = useState({ settings: 0, voices: 0, history: 0, total: 0 });
  const { voices } = useSpeech();

  useEffect(() => {
    setStorageInfo(getStorageUsage());
  }, []);

  const updateSetting = <K extends keyof typeof settings>(key: K, value: (typeof settings)[K]) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);
    saveSettings(newSettings);
  };

  const handleClearHistory = () => {
    clearAllData();
    saveSettings(settings);
    toast.success('已清空所有数据');
    setStorageInfo(getStorageUsage());
  };

  const handleExportData = () => {
    const data = {
      settings: loadSettings(),
      customVoices: loadCustomVoices(),
      history: loadHistory(),
      exportedAt: new Date().toISOString(),
      version: '1.0',
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `voicelab_backup_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('数据导出成功');
  };

  const handleImportData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        if (data.settings) saveSettings(data.settings);
        toast.success('数据导入成功');
        setSettings(loadSettings());
        setStorageInfo(getStorageUsage());
      } catch {
        toast.error('导入失败：文件格式不正确');
      }
    };
    reader.readAsText(file);
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-4 md:px-6 md:py-6">
      <div className="mb-6">
        <h1 className="text-xl font-bold md:text-2xl">设置</h1>
        <p className="text-sm text-muted-foreground">管理你的偏好设置和本地数据</p>
      </div>

      <div className="space-y-4">
        {/* 偏好设置 */}
        <Card className="border-border/40 bg-card/30">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <User className="size-4 text-primary" />
              偏好设置
            </CardTitle>
            <CardDescription>自定义你的配音偏好</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">默认音色</p>
                <p className="text-xs text-muted-foreground">新建配音时使用的音色</p>
              </div>
              <Select
                value={settings.defaultVoiceId || 'system'}
                onValueChange={(v) => updateSetting('defaultVoiceId', v)}
              >
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="选择音色" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="system">跟随系统</SelectItem>
                  {voices.slice(0, 10).map((v) => (
                    <SelectItem key={v.voiceURI} value={v.voiceURI}>
                      {v.name.length > 20 ? v.name.slice(0, 20) + '...' : v.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">默认情感</p>
                <p className="text-xs text-muted-foreground">新建配音时的情感模式</p>
              </div>
              <Select
                value={settings.defaultEmotion}
                onValueChange={(v) => updateSetting('defaultEmotion', v)}
              >
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {EMOTION_PRESETS.map((e) => (
                    <SelectItem key={e.key} value={e.key}>
                      {e.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Separator />

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">默认音量</p>
                  <p className="text-xs text-muted-foreground">配音生成时的音量大小</p>
                </div>
                <span className="font-mono text-sm">
                  {Math.round(settings.defaultVolume * 100)}%
                </span>
              </div>
              <Slider
                value={[settings.defaultVolume]}
                min={0}
                max={1}
                step={0.05}
                onValueChange={([v]) => updateSetting('defaultVolume', v)}
              />
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium flex items-center gap-2">
                  <Save className="size-3.5" />
                  自动保存历史
                </p>
                <p className="text-xs text-muted-foreground">生成配音后自动保存到历史记录</p>
              </div>
              <Switch
                checked={settings.autoSaveHistory}
                onCheckedChange={(v) => updateSetting('autoSaveHistory', v)}
              />
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium flex items-center gap-2">
                  {settings.theme === 'dark' ? <Moon className="size-3.5" /> : <Sun className="size-3.5" />}
                  主题模式
                </p>
                <p className="text-xs text-muted-foreground">选择界面显示主题</p>
              </div>
              <Select
                value={settings.theme}
                onValueChange={(v: 'dark' | 'system') => updateSetting('theme', v)}
              >
                <SelectTrigger className="w-28">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="dark">深色模式</SelectItem>
                  <SelectItem value="system">跟随系统</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* 数据管理 */}
        <Card className="border-border/40 bg-card/30">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Database className="size-4 text-primary" />
              数据管理
            </CardTitle>
            <CardDescription>管理本地存储的数据</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl bg-muted/30 p-3 text-center">
                <p className="text-lg font-bold tabular-nums">{formatSize(storageInfo.history)}</p>
                <p className="text-xs text-muted-foreground">历史记录</p>
              </div>
              <div className="rounded-xl bg-muted/30 p-3 text-center">
                <p className="text-lg font-bold tabular-nums">{formatSize(storageInfo.voices)}</p>
                <p className="text-xs text-muted-foreground">自定义音色</p>
              </div>
              <div className="rounded-xl bg-muted/30 p-3 text-center">
                <p className="text-lg font-bold tabular-nums">{formatSize(storageInfo.total)}</p>
                <p className="text-xs text-muted-foreground">总计</p>
              </div>
            </div>

            <Separator />

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-medium">导出全部数据</p>
                <p className="text-xs text-muted-foreground">将所有设置和记录导出为 JSON 文件</p>
              </div>
              <Button variant="secondary" size="sm" onClick={handleExportData}>
                <Download className="mr-1.5 size-3.5" />
                导出
              </Button>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-medium">导入数据</p>
                <p className="text-xs text-muted-foreground">从备份文件恢复数据</p>
              </div>
              <Button variant="secondary" size="sm" asChild>
                <label className="cursor-pointer">
                  <Upload className="mr-1.5 size-3.5" />
                  导入
                  <input
                    type="file"
                    accept=".json"
                    className="hidden"
                    onChange={handleImportData}
                  />
                </label>
              </Button>
            </div>

            <Separator />

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" size="sm" className="w-full sm:w-auto">
                  <Trash2 className="mr-1.5 size-3.5" />
                  清空所有数据
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>确认清空所有数据？</AlertDialogTitle>
                  <AlertDialogDescription>
                    此操作将删除所有历史记录、自定义音色和设置，且不可恢复。请确保已导出重要数据。
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>取消</AlertDialogCancel>
                  <AlertDialogAction onClick={handleClearHistory}>确认清空</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </CardContent>
        </Card>

        {/* 关于 */}
        <Card className="border-border/40 bg-card/30">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Info className="size-4 text-primary" />
              关于
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex size-12 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary/60 text-primary-foreground shadow-lg shadow-primary/20">
                <Volume2 className="size-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold">妙搭配音 VoiceLab</h3>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="h-4 px-1.5 text-[10px]">
                    v1.0.0
                  </Badge>
                  <Badge variant="secondary" className="h-4 px-1.5 text-[10px]">
                    完全免费
                  </Badge>
                </div>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-muted-foreground">
              一款基于浏览器原生 Web Speech API 的免费 AI 配音工具。无需注册、无需 API 密钥，
              所有数据保存在本地浏览器中，保护你的隐私。
            </p>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-lg bg-muted/30 p-2.5">
                <p className="font-medium text-foreground">TTS 引擎</p>
                <p className="text-muted-foreground">Web Speech API</p>
              </div>
              <div className="rounded-lg bg-muted/30 p-2.5">
                <p className="font-medium text-foreground">音频处理</p>
                <p className="text-muted-foreground">Web Audio API</p>
              </div>
              <div className="rounded-lg bg-muted/30 p-2.5">
                <p className="font-medium text-foreground">数据存储</p>
                <p className="text-muted-foreground">LocalStorage</p>
              </div>
              <div className="rounded-lg bg-muted/30 p-2.5">
                <p className="font-medium text-foreground">部署平台</p>
                <p className="text-muted-foreground">Cloudflare Pages</p>
              </div>
            </div>

            <Separator />

            <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground">
              <Heart className="size-3 text-destructive" />
              用心打造，完全免费
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
