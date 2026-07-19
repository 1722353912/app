// EXPORTS: IVoiceHistoryItem, MOCK_HISTORY, ICustomVoice, IVoiceSettings

export interface IVoiceHistoryItem {
  id: string;
  text: string;
  duration: number;
  voiceId: string;
  voiceName: string;
  settings: {
    rate: number;
    pitch: number;
    volume: number;
    emotion?: string;
  };
  createdAt: number;
}

export interface ICustomVoice {
  id: string;
  name: string;
  baseVoiceId: string;
  pitchShift: number;
  equalizer: {
    low: number;
    mid: number;
    high: number;
  };
  createdAt: number;
}

export interface IVoiceSettings {
  defaultVoiceId: string;
  defaultEmotion: string;
  defaultRate: number;
  defaultPitch: number;
  defaultVolume: number;
  autoSaveHistory: boolean;
  theme: 'dark' | 'system';
}

export const MOCK_HISTORY: IVoiceHistoryItem[] = [
  {
    id: 'mock-1',
    text: '欢迎使用妙搭配音，一款完全免费的AI配音工具。基于浏览器原生语音合成API，无需注册，无需API密钥，所有数据保存在本地。',
    duration: 12,
    voiceId: 'zh-CN-XiaoxiaoNeural',
    voiceName: 'Microsoft Xiaoxiao (中文简体)',
    settings: {
      rate: 1,
      pitch: 1,
      volume: 1,
      emotion: 'calm',
    },
    createdAt: Date.now() - 1000 * 60 * 30,
  },
  {
    id: 'mock-2',
    text: '今天天气真好，阳光明媚，微风轻拂，是个适合出门散步的好日子！',
    duration: 6,
    voiceId: 'zh-CN-YunxiNeural',
    voiceName: 'Microsoft Yunxi (中文简体)',
    settings: {
      rate: 1.3,
      pitch: 1.4,
      volume: 1,
      emotion: 'happy',
    },
    createdAt: Date.now() - 1000 * 60 * 60 * 2,
  },
];
