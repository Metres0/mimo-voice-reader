import React from 'react';

interface AudioState {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
}

interface PlaybackControlsProps {
  audioState: AudioState;
  onPlayPause: () => void;
  onStop: () => void;
  onVolumeChange: (volume: number) => void;
  onSeek: (time: number) => void;
  disabled?: boolean;
}

const PlaybackControls: React.FC<PlaybackControlsProps> = ({
  audioState,
  onPlayPause,
  onStop,
  onVolumeChange,
  onSeek,
  disabled = false
}) => {
  // 格式化时间
  const formatTime = (time: number): string => {
    if (isNaN(time)) return '0:00';
    
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className="player-controls">
      <button
        className="btn btn-play"
        onClick={onPlayPause}
        disabled={disabled}
      >
        {audioState.isPlaying ? '暂停' : '播放'}
      </button>
      
      <button
        className="btn btn-stop"
        onClick={onStop}
        disabled={disabled}
      >
        停止
      </button>

      {/* 进度条 */}
      <div className="progress-container">
        <span className="time-display">
          {formatTime(audioState.currentTime)}
        </span>
        <input
          type="range"
          className="progress-bar"
          min="0"
          max={audioState.duration || 0}
          value={audioState.currentTime}
          onChange={(e) => onSeek(parseFloat(e.target.value))}
          disabled={disabled}
        />
        <span className="time-display">
          {formatTime(audioState.duration)}
        </span>
      </div>

      {/* 音量控制 */}
      <div className="volume-control">
        <label>音量:</label>
        <input
          type="range"
          min="0"
          max="1"
          step="0.1"
          value={audioState.volume}
          onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
          disabled={disabled}
        />
      </div>
    </div>
  );
};

export default PlaybackControls;