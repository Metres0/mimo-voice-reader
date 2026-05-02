import React, { useState, useRef, useEffect, useCallback } from 'react';
import axios from 'axios';
import './App.css';
import TextEditor from './components/TextEditor';
import TTSControls from './components/TTSControls';
import PlaybackControls from './components/PlaybackControls';
import LoadingOverlay from './components/LoadingOverlay';
import TextCounter from './components/TextCounter';
import { TTSOptions, AudioState } from './types';

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const MAX_TEXT_LENGTH = 5000; // 最大文本长度

const App: React.FC = () => {
  const [text, setText] = useState<string>('');
  const [ttsOptions, setTtsOptions] = useState<TTSOptions>({
    accent: '普通话',
    voice: '男声',
    speed: 1.0,
    pitch: 1.0
  });
  const [audioState, setAudioState] = useState<AudioState>({
    isPlaying: false,
    currentTime: 0,
    duration: 0,
    volume: 1.0
  });
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingMessage, setLoadingMessage] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  
  const audioRef = useRef<HTMLAudioElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 清理Blob URL
  const cleanupAudioUrl = useCallback(() => {
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
      setAudioUrl(null);
    }
  }, [audioUrl]);

  // 组件卸载时清理
  useEffect(() => {
    return () => {
      cleanupAudioUrl();
    };
  }, [cleanupAudioUrl]);

  // 处理文本变化
  const handleTextChange = (value: string) => {
    if (value.length <= MAX_TEXT_LENGTH) {
      setText(value);
      setError(null);
    } else {
      setError(`文本长度不能超过${MAX_TEXT_LENGTH}字符`);
    }
  };

  // 处理TTS选项变化
  const handleOptionChange = (option: keyof TTSOptions, value: string | number) => {
    setTtsOptions(prev => ({
      ...prev,
      [option]: value
    }));
  };

  // 验证文件大小
  const validateFileSize = (file: File): boolean => {
    if (file.size > MAX_FILE_SIZE) {
      const sizeMB = (file.size / (1024 * 1024)).toFixed(2);
      setError(`文件大小(${sizeMB}MB)超过限制(10MB)，请选择更小的文件`);
      return false;
    }
    return true;
  };

  // 处理文件上传
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ['.txt', '.pdf', '.doc', '.docx'];
    const fileExt = '.' + file.name.split('.').pop()?.toLowerCase();
    
    if (!allowedTypes.includes(fileExt)) {
      setError('不支持的文件格式，请上传txt、pdf、doc或docx文件');
      return;
    }

    // 前端文件大小验证
    if (!validateFileSize(file)) {
      return;
    }

    const formData = new FormData();
    formData.append('file', file);

    try {
      setIsLoading(true);
      setLoadingMessage('正在上传文件...');
      setError(null);
      
      const response = await axios.post('/api/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      if (response.data.success) {
        setText(response.data.text);
        setFileName(response.data.filename);
      }
    } catch (err: any) {
      if (err.response?.data?.error) {
        setError(err.response.data.error);
      } else {
        setError('文件上传失败，请重试');
      }
      console.error('文件上传错误:', err);
    } finally {
      setIsLoading(false);
      setLoadingMessage('');
    }
  };

  // 处理剪贴板粘贴
  const handlePasteFromClipboard = async () => {
    try {
      const clipboardText = await navigator.clipboard.readText();
      if (clipboardText) {
        setText(clipboardText);
        setFileName(null);
        setError(null);
      }
    } catch (err) {
      setError('无法访问剪贴板，请手动粘贴');
      console.error('剪贴板访问错误:', err);
    }
  };

  // 调用TTS API
  const handleGenerateSpeech = async () => {
    if (!text.trim()) {
      setError('请输入要转换的文本');
      return;
    }

    try {
      setIsLoading(true);
      setLoadingMessage('正在生成语音...');
      setError(null);

      // 清理之前的音频URL
      cleanupAudioUrl();

      const response = await axios.post('/api/tts', {
        text: text,
        accent: ttsOptions.accent,
        voice: ttsOptions.voice,
        speed: ttsOptions.speed,
        pitch: ttsOptions.pitch
      }, {
        responseType: 'arraybuffer'
      });

      // 创建音频Blob
      const audioBlob = new Blob([response.data], { type: 'audio/mpeg' });
      const newAudioUrl = URL.createObjectURL(audioBlob);
      setAudioUrl(newAudioUrl);
      
      if (audioRef.current) {
        audioRef.current.src = newAudioUrl;
        audioRef.current.play();
        
        setAudioState(prev => ({
          ...prev,
          isPlaying: true
        }));
      }
    } catch (err: any) {
      if (err.response?.status === 401) {
        setError('API密钥无效，请检查配置');
      } else if (err.response?.status === 429) {
        setError('API请求过于频繁，请稍后重试');
      } else if (err.response?.data?.error) {
        setError(err.response.data.error);
      } else {
        setError('TTS服务暂时不可用，请重试');
      }
      console.error('TTS API错误:', err);
    } finally {
      setIsLoading(false);
      setLoadingMessage('');
    }
  };

  // 播放/暂停控制
  const togglePlayPause = () => {
    if (audioRef.current) {
      if (audioState.isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      
      setAudioState(prev => ({
        ...prev,
        isPlaying: !prev.isPlaying
      }));
    }
  };

  // 停止播放
  const stopPlayback = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      
      setAudioState(prev => ({
        ...prev,
        isPlaying: false,
        currentTime: 0
      }));
    }
  };

  // 音量控制
  const handleVolumeChange = (volume: number) => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
    
    setAudioState(prev => ({
      ...prev,
      volume: volume
    }));
  };

  // 进度条更新
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const updateTime = () => {
      setAudioState(prev => ({
        ...prev,
        currentTime: audio.currentTime,
        duration: audio.duration || 0
      }));
    };

    const handleEnded = () => {
      setAudioState(prev => ({
        ...prev,
        isPlaying: false,
        currentTime: 0
      }));
    };

    audio.addEventListener('timeupdate', updateTime);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('timeupdate', updateTime);
      audio.removeEventListener('ended', handleEnded);
    };
  }, []);

  // 进度条拖动
  const handleSeek = (time: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = time;
    }
  };

  return (
    <div className="app">
      {isLoading && <LoadingOverlay message={loadingMessage} />}
      
      <header className="app-header">
        <h1>MIMO-Voice-Reader</h1>
        <p>基于MIMO-V2.5-TTS的文字阅读器</p>
      </header>

      <main className="app-main">
        {/* 文本输入区域 */}
        <section className="text-input-section">
          <div className="section-header">
            <h2>文本输入</h2>
            <div className="input-actions">
              <button 
                className="btn btn-secondary"
                onClick={() => fileInputRef.current?.click()}
                disabled={isLoading}
              >
                上传文件
              </button>
              <button 
                className="btn btn-secondary"
                onClick={handlePasteFromClipboard}
                disabled={isLoading}
              >
                从剪贴板粘贴
              </button>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileUpload}
                accept=".txt,.pdf,.doc,.docx"
                style={{ display: 'none' }}
              />
            </div>
          </div>
          
          {fileName && (
            <div className="file-info">
              已加载文件: {fileName}
            </div>
          )}
          
          <TextEditor
            value={text}
            onChange={handleTextChange}
            placeholder="请输入要转换为语音的文本内容..."
            rows={10}
          />
          <TextCounter current={text.length} max={MAX_TEXT_LENGTH} />
        </section>

        {/* TTS控制区域 */}
        <section className="tts-controls-section">
          <h2>语音设置</h2>
          
          <TTSControls
            options={ttsOptions}
            onChange={handleOptionChange}
            disabled={isLoading}
          />

          {/* 生成按钮 */}
          <button
            className="btn btn-primary generate-btn"
            onClick={handleGenerateSpeech}
            disabled={isLoading || !text.trim()}
          >
            {isLoading ? '生成中...' : '生成语音'}
          </button>
        </section>

        {/* 播放控制区域 */}
        <section className="playback-section">
          <h2>播放控制</h2>
          
          <PlaybackControls
            audioState={audioState}
            onPlayPause={togglePlayPause}
            onStop={stopPlayback}
            onVolumeChange={handleVolumeChange}
            onSeek={handleSeek}
            disabled={!audioUrl}
          />
        </section>

        {/* 错误信息 */}
        {error && (
          <div className="error-message">
            <span className="error-icon">⚠️</span>
            {error}
            <button 
              className="error-close"
              onClick={() => setError(null)}
            >
              ×
            </button>
          </div>
        )}

        {/* 隐藏的音频元素 */}
        <audio ref={audioRef} />
      </main>

      <footer className="app-footer">
        <p>MIMO-Voice-Reader v1.0.0 | 基于MIMO-V2.5-TTS</p>
      </footer>
    </div>
  );
};

export default App;