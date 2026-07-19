import { useState, useCallback, useEffect } from 'react';
import { toast } from 'sonner';
import { useSpeech } from '@/hooks/useSpeech';
import { loadSettings, saveSettings, loadHistory, saveHistory, loadCustomVoices } from '@/lib/storage';
import { MOCK_HISTORY, type IVoiceHistoryItem, type ICustomVoice } from '@/data/history';
import { EMOTION_PRESETS, type EmotionKey } from '@/data/emotions';
import TextInputPanel from './TextInputPanel';
import ControlPanel from './ControlPanel';
import HistorySidebar from './HistorySidebar';
import AudioPlayer from '@/components/AudioPlayer';

const SAMPLE_TEXT = `欢迎使用妙搭配音，一款完全免费的AI配音工具。

基于浏览器原生语音合成API，无需注册，无需API密钥，所有数据保存在本地。

你可以在这里输入任何想要转换为语音的文字，支持中英文混合输入。`;

export default function VoiceStudioPage() {
  const [text, setText] = useState(SAMPLE_TEXT);
  const [selectedVoiceId, setSelectedVoiceId] = useState('');
  const [rate, setRate] = useState(1);
  const [pitch, setPitch] = useState(1);
  const [volume, setVolume] = useState(1);
  const [emotion, setEmotion] = useState<EmotionKey>('calm');
  const [history, setHistory] = useState<IVoiceHistoryItem[]>([]);
  const [customVoices, setCustomVoices] = useState<ICustomVoice[]>([]);
  const [currentPlayingId, setCurrentPlayingId] = useState<string | null>(null);
  const [playerVisible, setPlayerVisible] = useState(false);
  const [currentPlayItem, setCurrentPlayItem] = useState<IVoiceHistoryItem | null>(null);

  const {
    voices,
    isSpeaking,
    isPaused,
    currentCharIndex,
    speak,
    pause,
    resume,
    stop,
    estimateDuration,
  } = useSpeech({
    onEnd: () => {
      setCurrentPlayingId(null);
    },
  });

  // Load settings and history on mount
  useEffect(() => {
    const settings = loadSettings();
    if (settings.defaultVoiceId) setSelectedVoiceId(settings.defaultVoiceId);
    if (settings.defaultRate) setRate(settings.defaultRate);
    if (settings.defaultPitch) setPitch(settings.defaultPitch);
    if (settings.defaultVolume) setVolume(settings.defaultVolume);
    if (settings.defaultEmotion) {
      setEmotion(settings.defaultEmotion as EmotionKey);
      const preset = EMOTION_PRESETS.find((e) => e.key === settings.defaultEmotion);
      if (preset) {
        setRate(preset.rate);
        setPitch(preset.pitch);
        setVolume(preset.volume);
      }
    }

    const storedHistory = loadHistory();
    setHistory(storedHistory.length > 0 ? storedHistory : MOCK_HISTORY);

    setCustomVoices(loadCustomVoices());
  }, []);

  const estimatedDuration = estimateDuration(text, rate);

  const handlePlay = useCallback(() => {
    if (!text.trim()) {
      toast.warning('请先输入要配音的文字');
      return;
    }
    speak(text, { voiceId: selectedVoiceId, rate, pitch, volume });
    setPlayerVisible(true);
    setCurrentPlayItem({
      id: 'live',
      text,
      duration: estimatedDuration,
      voiceId: selectedVoiceId,
      voiceName:
        voices.find((v) => v.voiceURI === selectedVoiceId)?.name ||
        customVoices.find((v) => v.id === selectedVoiceId)?.name ||
        '系统语音',
      settings: { rate, pitch, volume, emotion },
      createdAt: Date.now(),
    });
    setCurrentPlayingId('live');
  }, [text, selectedVoiceId, rate, pitch, volume, speak, estimatedDuration, voices, customVoices, emotion]);

  const handleSave = useCallback(() => {
    if (!text.trim()) {
      toast.warning('请先输入要配音的文字');
      return;
    }

    const newItem: IVoiceHistoryItem = {
      id: `hist-${Date.now()}`,
      text,
      duration: estimatedDuration,
      voiceId: selectedVoiceId,
      voiceName:
        voices.find((v) => v.voiceURI === selectedVoiceId)?.name ||
        customVoices.find((v) => v.id === selectedVoiceId)?.name ||
        '系统语音',
      settings: { rate, pitch, volume, emotion },
      createdAt: Date.now(),
    };

    const newHistory = [newItem, ...history];
    setHistory(newHistory);
    saveHistory(newHistory);
    toast.success('已保存到历史记录');
  }, [text, estimatedDuration, selectedVoiceId, voices, customVoices, rate, pitch, volume, emotion, history]);

  const handleHistoryPlay = useCallback(
    (item: IVoiceHistoryItem) => {
      speak(item.text, {
        voiceId: item.voiceId,
        rate: item.settings.rate,
        pitch: item.settings.pitch,
        volume: item.settings.volume,
      });
      setCurrentPlayingId(item.id);
      setCurrentPlayItem(item);
      setPlayerVisible(true);
    },
    [speak],
  );

  const handleHistoryDelete = useCallback(
    (id: string) => {
      const newHistory = history.filter((h) => h.id !== id);
      setHistory(newHistory);
      saveHistory(newHistory);
      toast.success('已删除');
    },
    [history],
  );

  const handleHistoryDownload = useCallback(
    (item: IVoiceHistoryItem) => {
      // Web Speech API doesn't support direct download; create a text note
      const blob = new Blob(
        [
          `配音文本：\n${item.text}\n\n` +
            `音色：${item.voiceName}\n` +
            `语速：${item.settings.rate}x\n` +
            `音调：${item.settings.pitch}\n` +
            `音量：${item.settings.volume}\n` +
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
      toast.info('提示：浏览器语音合成不支持直接下载音频，已导出配音信息文本');
    },
    [],
  );

  const handleStop = useCallback(() => {
    stop();
    setCurrentPlayingId(null);
  }, [stop]);

  // Save settings when they change
  useEffect(() => {
    const settings = loadSettings();
    const newSettings = {
      ...settings,
      defaultVoiceId: selectedVoiceId,
      defaultEmotion: emotion,
      defaultRate: rate,
      defaultPitch: pitch,
      defaultVolume: volume,
    };
    saveSettings(newSettings);
  }, [selectedVoiceId, emotion, rate, pitch, volume]);

  return (
    <div className="mx-auto max-w-[1600px] px-4 py-4 md:px-6 md:py-6">
      <div className="mb-4">
        <h1 className="text-xl font-bold md:text-2xl">配音工作台</h1>
        <p className="text-sm text-muted-foreground">输入文字，选择音色和情感，一键生成专业配音</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_320px_300px] xl:grid-cols-[1fr_340px_320px]">
        {/* Left: Text Input */}
        <div className="rounded-2xl border border-border/40 bg-card/20 p-4 backdrop-blur md:p-5">
          <TextInputPanel
            value={text}
            onChange={setText}
            estimatedDuration={estimatedDuration}
            currentCharIndex={currentCharIndex}
            isSpeaking={isSpeaking && currentPlayingId === 'live'}
          />
        </div>

        {/* Middle: Control Panel */}
        <div className="rounded-2xl border border-border/40 bg-card/20 p-4 backdrop-blur md:p-5">
          <ControlPanel
            voices={voices}
            customVoices={customVoices}
            selectedVoiceId={selectedVoiceId}
            onVoiceChange={setSelectedVoiceId}
            rate={rate}
            pitch={pitch}
            volume={volume}
            onRateChange={setRate}
            onPitchChange={setPitch}
            onVolumeChange={setVolume}
            emotion={emotion}
            onEmotionChange={setEmotion}
            isSpeaking={isSpeaking}
            isPaused={isPaused}
            onPlay={handlePlay}
            onPause={pause}
            onResume={resume}
            onStop={handleStop}
            onSave={handleSave}
          />
        </div>

        {/* Right: History */}
        <div className="rounded-2xl border border-border/40 bg-card/20 p-4 backdrop-blur md:p-5">
          <HistorySidebar
            items={history}
            currentPlayingId={currentPlayingId}
            onPlay={handleHistoryPlay}
            onDelete={handleHistoryDelete}
            onDownload={handleHistoryDownload}
          />
        </div>
      </div>

      <AudioPlayer
        isPlaying={isSpeaking}
        isPaused={isPaused}
        currentText={currentPlayItem?.text || ''}
        duration={currentPlayItem?.duration || 0}
        voiceName={currentPlayItem?.voiceName || ''}
        onPlay={handlePlay}
        onPause={pause}
        onResume={resume}
        onStop={handleStop}
        onClose={() => {
          stop();
          setPlayerVisible(false);
        }}
        visible={playerVisible}
      />
    </div>
  );
}
