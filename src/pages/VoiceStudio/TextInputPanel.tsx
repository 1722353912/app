import { useState, useMemo, useCallback } from 'react';
import { Type, Clock, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';

interface TextInputPanelProps {
  value: string;
  onChange: (value: string) => void;
  estimatedDuration: number;
  currentCharIndex: number;
  isSpeaking: boolean;
}

const SSML_TIPS = [
  { tag: '<break>', desc: '停顿' },
  { tag: '<emphasis>', desc: '重音' },
  { tag: '<prosody>', desc: '韵律' },
];

export default function TextInputPanel({
  value,
  onChange,
  estimatedDuration,
  currentCharIndex,
  isSpeaking,
}: TextInputPanelProps) {
  const [showTips, setShowTips] = useState(false);

  const charCount = value.length;
  const wordCount = useMemo(() => {
    const chinese = (value.match(/[\u4e00-\u9fa5]/g) || []).length;
    const english = (value.match(/[a-zA-Z]+/g) || []).length;
    return chinese + english;
  }, [value]);

  const highlightedText = useMemo(() => {
    if (!isSpeaking || currentCharIndex < 0) return null;
    return {
      before: value.slice(0, currentCharIndex),
      current: value.slice(currentCharIndex, currentCharIndex + 1),
      after: value.slice(currentCharIndex + 1),
    };
  }, [value, currentCharIndex, isSpeaking]);

  const insertTag = useCallback(
    (tag: string) => {
      const sample = tag === '<break>' ? '<break time="500ms"/>' : `<${tag.slice(1, -1)} level="moderate">重点内容</${tag.slice(1, -1)}>`;
      onChange(value + sample);
    },
    [value, onChange],
  );

  return (
    <div className="flex h-full flex-col gap-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Type className="size-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold">文本输入</h2>
            <p className="text-xs text-muted-foreground">输入要转换为语音的文字</p>
          </div>
        </div>
        <Badge variant="outline" className="gap-1 border-primary/30 bg-primary/5 text-primary">
          <Sparkles className="size-3" />
          SSML 支持
        </Badge>
      </div>

      <div className="relative flex-1">
        {isSpeaking && highlightedText ? (
          <div className="relative h-full min-h-[300px] rounded-xl border border-border/50 bg-card/50 p-4 text-sm leading-relaxed">
            <span className="text-muted-foreground">{highlightedText.before}</span>
            <span className="rounded bg-primary/20 px-0.5 text-primary ring-1 ring-primary/30">
              {highlightedText.current || ' '}
            </span>
            <span className="text-foreground">{highlightedText.after}</span>
          </div>
        ) : (
          <Textarea
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={`在这里输入要配音的文字...\n\n支持中英文混合输入，支持 SSML 标记语言。\n例如：\n今天天气真好<break time='500ms'/>适合出门散步。`}
            className="h-full min-h-[300px] resize-none rounded-xl border-border/50 bg-card/50 p-4 text-sm leading-relaxed placeholder:text-muted-foreground/60 focus:border-primary/50 focus:ring-primary/20"
          />
        )}
      </div>

      <div className="flex items-center justify-between text-xs">
        <div className="flex items-center gap-4 text-muted-foreground">
          <span className="flex items-center gap-1">
            <Type className="size-3" />
            {charCount} 字
          </span>
          <span className="flex items-center gap-1">
            <Clock className="size-3" />
            约 {estimatedDuration}s
          </span>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground"
          onClick={() => setShowTips(!showTips)}
        >
          SSML 标记
        </Button>
      </div>

      {showTips && (
        <div className="rounded-xl border border-border/50 bg-card/30 p-3">
          <p className="mb-2 text-xs font-medium text-muted-foreground">快速插入 SSML 标记：</p>
          <div className="flex flex-wrap gap-2">
            {SSML_TIPS.map((tip) => (
              <Button
                key={tip.tag}
                variant="secondary"
                size="sm"
                className="h-7 gap-1.5 text-xs"
                onClick={() => insertTag(tip.tag)}
              >
                <code className="text-[10px]">{tip.tag}</code>
                <span className="text-muted-foreground">{tip.desc}</span>
              </Button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
