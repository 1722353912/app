// EXPORTS: EMOTION_PRESETS, IEmotionPreset, EmotionKey

export type EmotionKey = 'happy' | 'sad' | 'calm' | 'serious' | 'excited' | 'gentle' | 'custom';

export interface IEmotionPreset {
  key: Exclude<EmotionKey, 'custom'>;
  label: string;
  description: string;
  rate: number;
  pitch: number;
  volume: number;
  icon: string;
}

export const EMOTION_PRESETS: IEmotionPreset[] = [
  {
    key: 'happy',
    label: '开心',
    description: '明亮欢快',
    rate: 1.3,
    pitch: 1.4,
    volume: 1,
    icon: 'smile',
  },
  {
    key: 'sad',
    label: '悲伤',
    description: '低沉缓慢',
    rate: 0.75,
    pitch: 0.6,
    volume: 0.8,
    icon: 'frown',
  },
  {
    key: 'calm',
    label: '平静',
    description: '自然舒缓',
    rate: 1,
    pitch: 1,
    volume: 1,
    icon: 'meh',
  },
  {
    key: 'serious',
    label: '严肃',
    description: '沉稳有力',
    rate: 0.85,
    pitch: 0.7,
    volume: 1,
    icon: 'briefcase',
  },
  {
    key: 'excited',
    label: '兴奋',
    description: '激昂饱满',
    rate: 1.5,
    pitch: 1.6,
    volume: 1,
    icon: 'zap',
  },
  {
    key: 'gentle',
    label: '温柔',
    description: '柔和细腻',
    rate: 0.85,
    pitch: 1.1,
    volume: 0.7,
    icon: 'heart',
  },
];

export function getEmotionPreset(key: EmotionKey): IEmotionPreset | undefined {
  return EMOTION_PRESETS.find((e) => e.key === key);
}
