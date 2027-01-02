import React from 'react';

// Label, control and error message, wired together for screen readers.
const Field = ({ label, name, error, note, optional, as: Control = 'input', children, ...props }) => (
  <div>
    <label htmlFor={name} className="mb-2 block font-semibold">
      {label}
      {optional && <span className="font-normal text-neutral-700"> (optional)</span>}
    </label>
    <div className="relative">
      <Control
        id={name}
        name={name}
        required={!optional}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${name}-error` : note ? `${name}-note` : undefined}
        className={`input-field ${Control === 'textarea' ? 'resize-y' : ''} ${children ? 'pr-14' : ''}`}
        {...props}
      />
      {children}
    </div>
    {note && (
      <p id={`${name}-note`} className="mt-1.5 text-sm text-neutral-700">
        {note}
      </p>
    )}
    {error && (
      <p id={`${name}-error`} role="alert" className="mt-2 font-medium text-red-700">
        {error}
      </p>
    )}
  </div>
);

export default Field;
