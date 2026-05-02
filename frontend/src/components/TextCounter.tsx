import React from 'react';

interface TextCounterProps {
  current: number;
  max: number;
}

const TextCounter: React.FC<TextCounterProps> = ({ current, max }) => {
  const percentage = (current / max) * 100;
  const isWarning = percentage > 80;
  const isDanger = percentage > 95;

  const getColor = () => {
    if (isDanger) return '#dc3545';
    if (isWarning) return '#ffc107';
    return '#6c757d';
  };

  return (
    <div className="text-counter">
      <span style={{ color: getColor() }}>
        {current}/{max} 字符
      </span>
      {isWarning && (
        <span className="counter-warning">
          {isDanger ? ' (已达到限制)' : ' (接近限制)'}
        </span>
      )}
    </div>
  );
};

export default TextCounter;