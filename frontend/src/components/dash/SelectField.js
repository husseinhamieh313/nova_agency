import React from 'react';

// Options: [{ value, label }]
const SelectField = ({ label, name, optional, options, placeholder, ...props }) => (
  <div>
    <label htmlFor={name} className="mb-2 block font-semibold">
      {label}
      {optional && <span className="font-normal text-neutral-700"> (optional)</span>}
    </label>
    <select id={name} name={name} required={!optional} className="input-field" {...props}>
      {placeholder && <option value="">{placeholder}</option>}
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  </div>
);

export default SelectField;
