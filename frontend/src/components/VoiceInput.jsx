import React from 'react';
import { Mic, MicOff } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useVoiceInput } from '../hooks/useVoiceInput';
import FieldLabel from './FieldLabel';

export default function VoiceInput({
  label,
  value,
  onChange,
  onBlur,
  placeholder,
  type = 'text',
  inputMode,
  maxLength,
  error,
}) {
  const { lang } = useApp();
  const { listening, toggleVoice } = useVoiceInput(lang, (text) => {
    onChange(value ? `${value} ${text}` : text);
  });

  return (
    <div className="field-wrap">
      <FieldLabel label={label} />
      <div className={`field-box ${error ? 'has-error' : value ? 'has-value' : ''}`}>
        <div className="field-inner">
          <input
            type={type}
            value={value}
            inputMode={inputMode}
            maxLength={maxLength}
            onChange={(e) => onChange(e.target.value)}
            onBlur={onBlur}
            placeholder={placeholder}
            className="field-input"
          />
        </div>
        <button
          type="button"
          onClick={toggleVoice}
          title="Voice input"
          style={{
            border: 'none',
            borderRadius: 10,
            width: 34,
            height: 34,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            background: listening ? '#FFEBEE' : 'var(--green-light)',
            color: listening ? '#E53935' : 'var(--green)',
          }}
        >
          {listening ? <MicOff size={16} /> : <Mic size={16} />}
        </button>
      </div>
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}
