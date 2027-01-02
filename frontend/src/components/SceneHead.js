import React from 'react';
import RevealHeading from './RevealHeading';
import Scene from './Scene';

// Page header made of one picture, with the title on its clear side.
const SceneHead = ({ picture, tone, title, size = 'text-[clamp(2.75rem,5.5vw,5.25rem)]', children }) => (
  <header className={`relative overflow-clip pt-16 wide:min-h-[min(100svh,860px)] ${tone}`}>
    <div className="picture-fade wide:absolute wide:inset-0">
      <Scene
        {...picture}
        wideWhen="(min-width: 768px)"
        eager
        className="aspect-square w-full object-cover md:aspect-[16/10] wide:aspect-auto wide:h-full wide:object-right"
      />
    </div>
    <div className="shell relative flex flex-col justify-center pb-14 pt-8 wide:min-h-[calc(min(100svh,860px)-4rem)]">
      <div className="wide:w-[41%]">
        <RevealHeading as="h1" className={size}>
          {title}
        </RevealHeading>
        <p className="mt-6 max-w-[34ch] text-xl">{children}</p>
      </div>
    </div>
  </header>
);

export default SceneHead;
