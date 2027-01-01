import React from 'react';
import phone from '../assets/props/phone.webp';
import camera from '../assets/props/camera.webp';
import megaphone from '../assets/props/megaphone.webp';
import clapper from '../assets/props/clapper.webp';
import laptop from '../assets/props/laptop.webp';
import bag from '../assets/props/bag.webp';
import heart from '../assets/props/heart.webp';
import bubble from '../assets/props/bubble.webp';
import rocket from '../assets/props/rocket.webp';
import flame from '../assets/props/flame.webp';
import smoke from '../assets/props/smoke.webp';

const props = { phone, camera, megaphone, clapper, laptop, bag, heart, bubble, rocket, flame, smoke };

// A rendered object on a transparent background, decoration only.
const Prop = ({ name, className = '', eager = false, ...rest }) => (
  <img src={props[name]} alt="" loading={eager ? 'eager' : 'lazy'} decoding="async" draggable="false" className={className} {...rest} />
);

export const Rocket = ({ className = '', lit = true }) => (
  <div className={`aspect-[62/90] ${className}`}>
    {lit && <Prop name="flame" className="rocket-flame absolute left-[36%] top-[86%] w-[28%]" />}
    <Prop name="rocket" className="relative h-full w-full object-contain" />
  </div>
);

export default Prop;
