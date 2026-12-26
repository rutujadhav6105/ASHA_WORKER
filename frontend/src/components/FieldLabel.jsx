import React from 'react';

export default function FieldLabel({ label, htmlFor }) {
  if (!label) return null;
  const parts = String(label).split('*');

  const content =
    parts.length === 1
      ? label
      : parts.map((part, idx) => (
          <React.Fragment key={idx}>
            {part}
            {idx < parts.length - 1 && <span className="required-asterisk">*</span>}
          </React.Fragment>
        ));

  return htmlFor ? (
    <label className="field-label" htmlFor={htmlFor}>
      {content}
    </label>
  ) : (
    <span className="field-label">{content}</span>
  );
}
