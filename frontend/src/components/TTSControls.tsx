import React from 'react';

interface TTSOptions {
  accent: string;
  voice: string;
  speed: number;
  pitch: number;
}

interface TTSControlsProps {
  options: TTSOptions;
  onChange: (option: keyof TTSOptions, value: string | number) => void;
  disabled?: boolean;
}

const TTSControls: React.FC<TTSControlsProps> = ({
  options,
  onChange,
  disabled = false
}) => {
  const accentOptions = ['普通话', '东北话', '西北话', '四川话'];
  const voiceOptions = ['男声', '女声'];

  return (
    <div className="controls-grid">
      {/* 口音选择 */}
      <div className="control-group">
        <label>口音:</label>
        <select
          value={options.accent}
          onChange={(e) => onChange('accent', e.target.value)}
          disabled={disabled}
        >
          {accentOptions.map(accent => (
            <option key={accent} value={accent}>{accent}</option>
          ))}
        </select>
      </div>

      {/* 音色选择 */}
      <div className="control-group">
        <label>音色:</label>
        <select
          value={options.voice}
          onChange={(e) => onChange('voice', e.target.value)}
          disabled={disabled}
        >
          {voiceOptions.map(voice => (
            <option key={voice} value={voice}>{voice}</option>
          ))}
        </select>
      </div>

      {/* 速度控制 */}
      <div className="control-group">
        <label>速度: {options.speed.toFixed(1)}x</label>
        <input
          type="range"
          min="0.5"
          max="3.0"
          step="0.1"
          value={options.speed}
          onChange={(e) => onChange('speed', parseFloat(e.target.value))}
          disabled={disabled}
        />
      </div>

      {/* 音调控制 */}
      <div className="control-group">
        <label>音调: {options.pitch.toFixed(1)}</label>
        <input
          type="range"
          min="0.5"
          max="2.0"
          step="0.1"
          value={options.pitch}
          onChange={(e) => onChange('pitch', parseFloat(e.target.value))}
          disabled={disabled}
        />
      </div>
    </div>
  );
};

export default TTSControls;