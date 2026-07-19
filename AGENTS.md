# AI配音网站 - 需求拆解文档

## 产品概述

- **产品类型**: AI配音工具网站（文本转语音生成器）
- **场景类型**: <scene_type>prototype-app</scene_type>
- **目标用户**: 需要免费配音的内容创作者、自媒体人、教育工作者、开发者
- **核心价值**: 基于浏览器原生API的完全免费AI配音工具，无需注册、无需API密钥，所有数据本地存储
- **界面语言**: 中文
- **主题偏好**: 深色（用户明确要求深色主题、现代化科技感）
- **导航模式**: 路径导航
- **导航布局**: Topbar（消费者前台工具类，顶部导航）

---

## 页面结构总览

| 页面名称 | 文件名 | 路由 | 页面类型 | 入口来源 |
|---------|-------|------|---------|---------|
| 配音工作台 | `VoiceStudioPage.tsx` | `/` | 一级 | 导航 |
| 音色库 | `VoiceLibraryPage.tsx` | `/voices` | 一级 | 导航 |
| 历史记录 | `HistoryPage.tsx` | `/history` | 一级 | 导航 |
| 设置 | `SettingsPage.tsx` | `/settings` | 一级 | 导航 |

> **说明**：4个页面均为用户明确要求的一级页面，对应配音、音色库、历史记录、设置四个独立用户目标。

---

## 页面布局建议

### 配音工作台（核心页）

- **布局模式**: 三栏布局（左：文本输入区 | 中：控制面板 | 右：历史记录/音频列表）—— 用户明确指定三栏布局，桌面端横向展开，移动端折叠为上下堆叠
- **视觉重心**: 输入与生成并重 —— 左侧文本输入区为创作起点，中间控制面板为操作核心，右侧历史记录为结果管理
- **结果承载区**: 右侧历史记录列表 + 底部悬浮音频播放器（带波形可视化）；初始态为「暂无生成记录，输入文字开始配音」空状态提示
- **源材料承载区**: 左侧大文本框，含字数统计、时长预估、SSML标记提示

### 音色库页

- **布局模式**: 卡片网格布局 + 顶部操作栏
- **视觉重心**: 音色卡片展示（预设音色 + 自定义克隆音色）
- **结果承载区**: 音色卡片网格，每张卡片含试听按钮、选择按钮、操作菜单（重命名/删除）
- **源材料承载区**: 克隆音色上传区（拖拽上传 + 文件选择 + 录音按钮）

### 历史记录页

- **布局模式**: 列表布局 + 顶部筛选栏
- **视觉重心**: 音频记录列表，支持批量操作
- **结果承载区**: 音频记录列表，每条含文本预览、时长、音色、生成时间、操作按钮

### 设置页

- **布局模式**: 单栏分组表单布局
- **视觉重心**: 设置项分组展示
- **结果承载区**: 各设置分组卡片（偏好设置、数据管理、关于）

---

## 插件规划

> **说明**：用户明确要求使用浏览器原生 Web Speech API 和 Web Audio API 实现，完全免费、不依赖任何付费API。因此不使用任何 AI 插件，全部功能通过浏览器原生 API 实现。

无插件需求。

---

## 导航配置

- **导航布局**: Topbar（顶部固定，深色科技感）
- **导航项**（仅一级页面）:
  | 导航文字 | 路由 | 图标(可选) |
  |---------|------|-----------|
  | 配音工作台 | `/` | Mic |
  | 音色库 | `/voices` | Volume2 |
  | 历史记录 | `/history` | History |
  | 设置 | `/settings` | Settings |

- **顶部导航栏左侧**: Logo（"妙搭配音" / "VoiceLab"）
- **顶部导航栏右侧**: 可选主题切换（仅深色/跟随系统）、GitHub 链接

---

## 数据来源声明

| 数据/操作 | 来源类型 | 实现要求 | mock 兜底 |
|---|---|---|---|
| TTS语音合成 | real-plugin（浏览器原生） | 使用 `window.speechSynthesis` Web Speech API，调用系统内置语音引擎生成语音 | 无（浏览器原生能力，不支持时提示"您的浏览器不支持语音合成"） |
| 音色列表 | real-plugin（浏览器原生） | `speechSynthesis.getVoices()` 获取系统可用语音列表，按语言分组展示 | 初始 3 条 source='mock' 预设音色示例（中文女声、中文男声、英文女声），用于首次加载展示 |
| 自定义克隆音色 | real-file + local-persist | File API 读取用户上传音频，Web Audio API 处理音色特征，IndexedDB 存储音色配置和音频样本 | 无（用户主动上传后才有） |
| 生成音频历史 | local-persist | IndexedDB 存储生成的音频 Blob、元数据（文本、时长、音色、时间戳） | 初始 2 条 source='mock' 历史记录示例，帮助用户理解功能 |
| 预设情感模式 | demo-mock | 硬编码 6 种情感预设配置（开心/悲伤/平静/严肃/兴奋/温柔），每种对应 rate/pitch/volume 值 | ✅ 本身就是 mock（固定配置） |
| 音频下载 | import-export | `MediaRecorder` 录制 `speechSynthesis` 输出 → 转 WAV Blob → `URL.createObjectURL` + `a.click` 下载 | 无 |
| 批量导出 | import-export | 批量选中历史音频，打包为 ZIP（使用 JSZip）或逐个下载，导出元数据为 JSON | 无 |
| 用户偏好设置 | local-persist | localStorage key=`__ai_voice_settings`，存储默认音色、默认情感、自动保存开关等 | 无 |
| 文字高亮同步 | real-plugin（浏览器原生） | 利用 `SpeechSynthesisUtterance` 的 `onboundary` 事件获取当前朗读字符位置，同步高亮文本 | 无（API 不支持时降级为整段高亮） |

> **说明**：Web Speech API 和 Web Audio API 均为浏览器原生能力，按 real-plugin 语义处理（浏览器提供的能力，非 mock）。

---

## 功能列表

### 配音工作台页（核心页）

- **页面目标**: 用户输入文本、选择音色和情感、生成并播放配音
- **功能点**:
  - **文本输入与编辑**: 大文本框输入，支持多行；实时字数统计；预估时长显示（按当前语速计算）；SSML 标记语法提示
  - **音色选择**: 下拉选择系统可用语音列表，按语言（中文/英文/其他）分组；显示语音名称、语言、性别标识
  - **情感调节**: 三个滑块（语速 rate 0.5-2x、音调 pitch 0-2、音量 volume 0-1）；6 种预设情感按钮（开心/悲伤/平静/严肃/兴奋/温柔），点击自动设置滑块值
  - **生成与播放**: 生成按钮触发 TTS；实时预览播放；播放/暂停/停止控制；播放时文字同步高亮（基于 boundary 事件）
  - **音频播放器**: 底部固定播放器，带波形可视化（Web Audio API 分析器绘制）；进度条、时间显示、音量控制
  - **批量生成**: 支持输入多段文本（用空行或分隔符区分），批量生成音频，显示进度

### 音色库页

- **页面目标**: 管理预设音色和自定义克隆音色
- **功能点**:
  - **预设音色展示**: 卡片网格展示系统预设音色，每张卡片含试听按钮、设为默认按钮
  - **克隆音色上传**: 拖拽上传 / 文件选择 / 录音三种方式获取音频样本（3-30秒）；上传后预览波形；命名保存
  - **音色调整模拟**: Web Audio API 实现均衡器（低频/中频/高频）、音调偏移调整；实时预览调整效果；保存为自定义音色
  - **音色列表管理**: 自定义音色卡片列表，支持重命名（点击名称编辑）、删除（确认弹窗）、设为当前使用音色
  - **音色搜索筛选**: 按名称搜索；按类型（预设/自定义）筛选；按语言筛选

### 历史记录页

- **页面目标**: 查看、管理、导出所有生成的音频记录
- **功能点**:
  - **历史列表展示**: 列表形式展示所有生成记录，每条含文本预览（前50字）、时长、使用音色、生成时间、操作按钮
  - **音频操作**: 重新播放（调用播放器）、下载（WAV格式）、删除（单条/批量）
  - **批量操作**: 多选模式，支持批量删除、批量下载
  - **搜索与筛选**: 按文本内容搜索；按音色筛选；按时间范围筛选
  - **导出功能**: 导出音频列表元数据为 JSON；批量下载音频（打包为 ZIP）

### 设置页

- **页面目标**: 管理偏好设置和本地数据
- **功能点**:
  - **偏好设置**: 默认音色选择、默认情感模式、自动保存历史开关、默认音量
  - **数据管理**: 查看本地存储使用量（IndexedDB + localStorage）；清空所有历史记录；清空所有自定义音色；导出全部数据（JSON 打包）；导入数据
  - **关于与帮助**: 功能介绍、使用说明、SSML 语法参考、浏览器兼容性提示
  - **SSML 语法支持说明**: 基础 SSML 标记说明（`<break>` 停顿、`<emphasis>` 重音），实际解析在 TTS 生成时处理

---

## 数据共享配置

| 存储键名 | 数据说明 | 使用页面 |
|---------|---------|---------|
| `__ai_voice_settings` | 用户偏好设置，类型 `IVoiceSettings` | 配音工作台、音色库、设置 |
| `__ai_voice_custom_voices` | 自定义克隆音色列表，类型 `ICustomVoice[]` | 配音工作台、音色库 |
| `__ai_voice_history` | 生成音频历史记录，类型 `IVoiceHistoryItem[]` | 配音工作台、历史记录 |

```ts
// 用户偏好设置
interface IVoiceSettings {
  /** 默认音色ID（对应 speechSynthesis voice name 或 自定义音色ID） */
  defaultVoiceId: string;
  /** 默认情感模式 */
  defaultEmotion: 'happy' | 'sad' | 'calm' | 'serious' | 'excited' | 'gentle' | 'custom';
  /** 默认语速 0.5-2 */
  defaultRate: number;
  /** 默认音调 0-2 */
  defaultPitch: number;
  /** 默认音量 0-1 */
  defaultVolume: number;
  /** 是否自动保存到历史 */
  autoSaveHistory: boolean;
  /** 主题 */
  theme: 'dark' | 'system';
}

// 自定义克隆音色
interface ICustomVoice {
  /** 唯一ID */
  id: string;
  /** 音色名称 */
  name: string;
  /** 基础语音ID（基于哪个系统语音） */
  baseVoiceId: string;
  /** 音调偏移量 */
  pitchShift: number;
  /** 均衡器设置 */
  equalizer: {
    low: number;   // 低频增益 -12 ~ 12 dB
    mid: number;   // 中频增益 -12 ~ 12 dB
    high: number;  // 高频增益 -12 ~ 12 dB
  };
  /** 参考音频样本 Blob URL（可选，IndexedDB存储） */
  sampleAudioUrl?: string;
  /** 创建时间 */
  createdAt: number;
}

// 历史记录项
interface IVoiceHistoryItem {
  /** 唯一ID */
  id: string;
  /** 文本内容 */
  text: string;
  /** 音频时长（秒） */
  duration: number;
  /** 使用的音色ID */
  voiceId: string;
  /** 使用的音色名称 */
  voiceName: string;
  /** 情感设置 */
  settings: {
    rate: number;
    pitch: number;
    volume: number;
    emotion?: string;
  };
  /** 音频 Blob URL（IndexedDB 存储） */
  audioUrl: string;
  /** 生成时间戳 */
  createdAt: number;
}
```

---

## 技术选型说明

- **TTS 引擎**: Web Speech API (`speechSynthesis` + `SpeechSynthesisUtterance`) —— 浏览器原生，完全免费
- **音频处理**: Web Audio API —— 波形可视化、均衡器、音调偏移模拟
- **数据持久化**: IndexedDB（存储音频 Blob 和大量历史数据）+ localStorage（存储轻量设置）
- **音频录制**: `MediaRecorder` API —— 录制 `speechSynthesis` 输出为可下载的音频文件
- **部署目标**: Cloudflare Pages —— 纯静态前端，无后端依赖
- **技术栈**: React + TypeScript + Tailwind CSS（单页应用，HashRouter 或 BrowserRouter 均可部署到 Pages）

-------

<scene_type>prototype-app</scene_type>

# UI 设计指南

## 1. 设计推导依据

- **参考意图**: Mood Reference —— 参考 ElevenLabs / VibeVoice 的深色科技氛围与三栏工作台布局，不照搬品牌色与具体组件。
- **核心情绪 / 应用类型**: 专业 AI 配音工作台，精密、沉浸、低干扰，让用户专注于文本与音色调校。
- **独特记忆点**: 波形可视化贯穿播放器、滑块轨道与空状态，用"声波"作为产品的统一视觉母题。

## 2. Art Direction

- **方向名**: Dark Sonic Studio
- **Design Style**: Modern Dark + Minimal Tech —— 深色基底降低视觉噪音，精密细线与声波图形呼应音频产品语义。
- **DNA 参数**: 圆角 subtle (rounded-md) / 阴影 subtle (shadow-sm 内发光) / 间距 standard (gap-4 / p-6) / 字体方向 几何无衬线 + 等宽数据 / 装饰手法 声波线、细分割线、微光渐变按钮
- **应用类型**: Tool —— 三栏工作台，左输入 / 中控制 / 右结果

## 3. Color System

**色彩关系**: 深空灰黑基底 + 青蓝主色（声波与 CTA）+ 极淡青蓝高亮反馈 + 冷白文字
**配色设计理由**: 深色背景让波形可视化与文本高亮更突出；青蓝主色传递科技与声波的精准感，克制使用避免干扰创作；accent 用极淡青灰承接 hover 与选中态。
**主色推导**: 从"声波 / 音频可视化 / 专业 AI 工具"语义出发，选择冷调青蓝色作为 primary，既区别于常见 SaaS 蓝，又与波形、频谱的视觉联想一致。
**使用比例**: 65% 中性深色 / 28% 辅助青灰 / 7% primary；primary 仅用于主按钮、激活波形、当前页标识，不铺满 tab 与边框。

| 角色 | CSS 变量 | Tailwind Class | HSL 值 | 设计说明 |
|---|---|---|---|---|
| bg | `--background` | `bg-background` | hsl(220 8% 6%) | 页面最深层，接近纯黑的深空灰 |
| card | `--card` | `bg-card` | hsl(220 7% 10%) | 卡片与面板，比背景亮 1 阶 |
| text | `--foreground` | `text-foreground` | hsl(210 15% 92%) | 主文字，冷白高对比 |
| textMuted | `--muted-foreground` | `text-muted-foreground` | hsl(215 10% 55%) | 辅助文字、占位符、元信息 |
| primary | `--primary` | `bg-primary` / `text-primary` | hsl(192 85% 55%) | 青蓝主色，CTA 与激活波形 |
| primaryForeground | `--primary-foreground` | `text-primary-foreground` | hsl(220 20% 98%) | 主色上的文字，近纯白 |
| accent | `--accent` | `bg-accent` | hsl(218 12% 16%) | hover / focus / 选中浅底 |
| accentForeground | `--accent-foreground` | `text-accent-foreground` | hsl(210 20% 85%) | accent 上的文字与图标 |
| border | `--border` | `border-border` | hsl(220 8% 18%) | 细线分割，低存在感 |

**语义色提示**:
- 成功：hsl(160 60% 45%) —— bg hsl(160 40% 12%) / border hsl(160 50% 25%) / text hsl(160 70% 70%)；饱和度与 primary 对齐，偏绿表示生成完成
- 警告：hsl(38 80% 55%) —— bg hsl(38 40% 12%) / border hsl(38 60% 25%) / text hsl(38 80% 70%)；用于字数超限、格式提示
- 错误：hsl(0 70% 55%) —— bg hsl(0 30% 12%) / border hsl(0 50% 25%) / text hsl(0 75% 72%)；用于播放失败、上传错误
- 所有语义色饱和度控制在 60-85%，与 primary (85%) 保持同一量级，不突兀。

## 4. 字体与节奏

- **font-display**: Space Grotesk —— 几何感强，字母开口大，适合科技产品 Logo 与大标题，呼应声波的精密感
- **font-body**: Noto Sans SC + Inter —— 中文清晰可读，英文数字等宽感好，适合长文本输入与参数面板
- **字号**: H1 text-3xl；H2 text-xl；body text-sm ~ text-base；muted text-xs。工作台信息密度偏高，字号克制
- **圆角**: 小到中 (rounded-md) —— 专业工具感，不圆润不尖锐，滑块与按钮统一

## 5. 全局布局契约

- **Reference Layout Use**: 三栏工作台结构（左输入 / 中控制 / 右历史）来自参考站氛围；顶部导航 + 标签切换来自需求文档
- **Page / Section Order**: 配音页（首页）→ 音色库页 → 历史记录页 → 设置页，与需求 1:1 对齐
- **Standard Content Zone**: 工作台 max-w-[1440px] + mx-auto；设置页与详情局部收窄至 max-w-3xl
- **Shell / Frame Alignment**: 顶部导航全宽，内容区三栏与导航同宽对齐，左右安全区 padding 一致
- **Padding & Rhythm**: `px-4 md:px-6 lg:px-8 py-4 md:py-6`，工作台垂直节奏紧凑，首屏即达工作区
- **Full-bleed Zones**: 无全宽 Hero；工作台面板均受内容区约束
- **Local Narrowing**: 设置页、音色编辑弹窗内部收窄，表单 max-w-xl 居中
- **Overflow Strategy**: 历史记录列表、音色库网格使用 `overflow-y-auto`；文本输入区独立滚动；移动端三栏折叠为上下堆叠 + tab 切换
- **Flexibility Boundary**: 允许移动端三栏转单栏、卡片内边距减半；不允许改变主色、圆角、阴影语言与波形视觉母题

## 6. 视觉与动效

- **装饰**: 细声波线、微光渐变按钮边框、低透明度网格底纹
- **阴影/边界**: 轻 —— 卡片用 1px border + 极淡内发光，不用重投影
- **动效**: 克制精致 —— 滑块拖动实时反馈波形高度；按钮 hover 有微光描边；页面切换淡入 150ms；播放时波形条呼吸式律动

## 7. 组件原则

- 主按钮用 primary 实色 + 微光外描边 hover；次级按钮用 outline + border；危险操作用红色 outline
- 滑块（rate / pitch / volume）轨道用声波条形图案填充，拖动时轨道颜色从 muted 过渡到 primary
- 文本输入区用 card 底色 + 1px border，focus 时 border 转 primary 并带微光
- 音色卡片：hover 上移 2px + border 提亮；选中态 border-primary + 左侧 2px 主色条
- 空状态与加载态用低饱和声波线插画，延续产品母题，不用默认占位图

## 8. Image Direction

- **Image Role**: 品牌 Logo 图形 + 空状态插画 + 页面背景微纹理
- **Image Art Direction**: 极简声波线条构成的抽象图形；深色背景上用青蓝渐变描边；构图居中对称，像音频频谱仪；光线冷调、低对比度、发光边缘；材质像玻璃上的荧光线条；情绪冷静、专业、有科技精度
- **Image Prompt Keywords**: minimalist sound wave lines, cyan neon glow on dark background, audio spectrum abstract, symmetrical frequency bars, thin glowing strokes, deep space gray, subtle grid texture, studio monitor aesthetic, clean technical illustration
- **Image Avoidance**: 避免卡通人物、3D 渲染麦克风、廉价科技蓝紫渐变、商务握手素材、复杂多色插画、真人头像

## 9. Anti-patterns

- **Split personality**: 页面之间切换深浅主题或主色；全站统一 Dark Sonic Studio 语言
- **Default SaaS drift**: 回到通用紫色渐变 + 玻璃拟态卡片；用青蓝声波母题塑造专属识别
- **Mono-hue tyranny**: 主色铺满按钮、tab、图标、链接、波形；primary 只给 CTA 与激活态，其余用 accent 和 border
- **Invisible interaction**: 只做 hover 不做 focus-visible；滑块、按钮、音色卡都要有键盘可见的主色描边
- **Waveform bloat**: 波形装饰滥用，每个卡片都加跳动线条；波形只出现在播放器、滑块轨道、空状态三个关键位置
- **Status color drift**: 成功/警告/错误用高饱和纯色，与深色基底脱节；语义色饱和度与 primary 对齐，都带深色底三态