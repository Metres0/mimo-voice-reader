import React from 'react';

interface TextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
}

const TextEditor: React.FC<TextEditorProps> = ({
  value,
  onChange,
  placeholder = '请输入要转换为语音的文本内容...',
  rows = 10
}) => {
  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onChange(e.target.value);
  };

  return (
    <textarea
      className="text-editor"
      value={value}
      onChange={handleChange}
      placeholder={placeholder}
      rows={rows}
    />
  );
};

export default TextEditor;