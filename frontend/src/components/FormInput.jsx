import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import FieldLabel from './FieldLabel';

export default function FormInput({
  id,
  label,
  value,
  onChange,
  onBlur,
  placeholder,
  icon: Icon,
  type = 'text',
  maxLength,
  error,
  inputMode,
}) {
  const [showPass, setShowPass] = useState(false);
  const isPassword = type === 'password';
  const inputType = isPassword ? (showPass ? 'text' : 'password') : type;

  return (
    <div className="field-wrap">
      <FieldLabel label={label} htmlFor={id} />
      <div className={`field-box ${error ? 'has-error' : value ? 'has-value' : ''}`}>
        <div className="field-inner">
          <input
            id={id}
            type={inputType}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onBlur={onBlur}
            placeholder={placeholder}
            maxLength={maxLength}
            inputMode={inputMode}
            className="field-input"
          />
        </div>
        {isPassword && (
          <button
            type="button"
            className="field-eye"
            onClick={() => setShowPass((s) => !s)}
            aria-label={showPass ? 'Hide password' : 'Show password'}
          >
            {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}
