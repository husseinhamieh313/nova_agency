import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { Flip } from 'gsap/Flip';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText, Flip);
gsap.defaults({ ease: 'expo.out', duration: 0.8 });

export const MOTION_OK = '(prefers-reduced-motion: no-preference)';
export const motionOk = () => window.matchMedia(MOTION_OK).matches;

export { gsap, ScrollTrigger, SplitText, Flip, useGSAP };
