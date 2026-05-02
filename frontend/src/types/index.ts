// TTS选项类型
export interface TTSOptions {
  accent: string;
  voice: string;
  speed: number;
  pitch: number;
}

// 音频状态类型
export interface AudioState {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
}

// API响应类型
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
}

// 文件上传响应类型
export interface UploadResponse {
  success: boolean;
  text: string;
  filename: string;
}

// 健康检查响应类型
export interface HealthCheckResponse {
  status: string;
  timestamp: string;
}

// TTS请求类型
export interface TTSRequest {
  text: string;
  accent: string;
  voice: string;
  speed: number;
  pitch: number;
}

// 应用状态类型
export interface AppState {
  text: string;
  ttsOptions: TTSOptions;
  audioState: AudioState;
  isLoading: boolean;
  error: string | null;
  fileName: string | null;
}

// 组件Props类型
export interface TextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
}

export interface TTSControlsProps {
  options: TTSOptions;
  onChange: (option: keyof TTSOptions, value: string | number) => void;
  disabled?: boolean;
}

export interface PlaybackControlsProps {
  audioState: AudioState;
  onPlayPause: () => void;
  onStop: () => void;
  onVolumeChange: (volume: number) => void;
  onSeek: (time: number) => void;
  disabled?: boolean;
}

// 口音选项类型
export type AccentOption = '普通话' | '东北话' | '西北话' | '四川话';

// 音色选项类型
export type VoiceOption = '男声' | '女声';

// 速度范围类型
export interface SpeedRange {
  min: number;
  max: number;
  step: number;
  default: number;
}

// 音调范围类型
export interface PitchRange {
  min: number;
  max: number;
  step: number;
  default: number;
}