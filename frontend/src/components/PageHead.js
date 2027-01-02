import React from 'react';
import RevealHeading from './RevealHeading';

const PageHead = ({ title, children, aside, tone = 'bg-nova-400' }) => (
  <header className={`${tone} pt-16`}>
    <div className="shell grid items-end gap-10 pb-12 pt-16 lg:grid-cols-12 lg:pb-16 lg:pt-24">
      <div className={aside ? 'lg:col-span-8' : 'lg:col-span-10'}>
        <RevealHeading as="h1" className="text-[clamp(2.75rem,8vw,7rem)]">
          {title}
        </RevealHeading>
        {children && <div className="mt-8 max-w-[56ch] text-lg sm:text-xl">{children}</div>}
      </div>
      {aside && <div className="lg:col-span-4">{aside}</div>}
    </div>
  </header>
);

export default PageHead;
