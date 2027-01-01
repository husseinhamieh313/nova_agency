import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import Field from './Field';
import FlareWord from './FlareWord';
import RevealHeading from './RevealHeading';

export const PasswordField = (props) => {
  const [visible, setVisible] = useState(false);
  return (
    <Field {...props} type={visible ? 'text' : 'password'}>
      <button
        type="button"
        onClick={() => setVisible(!visible)}
        aria-label={visible ? 'Hide password' : 'Show password'}
        className="absolute inset-y-0 right-0 flex w-12 items-center justify-center"
      >
        {visible ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
      </button>
    </Field>
  );
};

const AuthShell = ({ title, children }) => (
  <div data-flare-area className="grid min-h-screen pt-16 lg:grid-cols-2">
    <div className="flex flex-col justify-between overflow-clip bg-nova-400 px-5 pb-6 pt-10 sm:px-8 lg:pt-20">
      <RevealHeading as="h1" className="text-[clamp(2.5rem,5.5vw,5rem)]">
        {title}
      </RevealHeading>
      <FlareWord rest={1} className="mt-10 hidden lg:block" />
    </div>
    <div className="flex items-start justify-center px-5 py-10 sm:px-8 lg:items-center">
      <div className="w-full max-w-md">{children}</div>
    </div>
  </div>
);

export default AuthShell;
