import { SlideData } from '../types/slides';
import { slidesPart1 } from './slidesPart1';
import { slidesPart2 } from './slidesPart2';
import { slidesPart3 } from './slidesPart3';

export const ALL_SLIDES: SlideData[] = [
  ...slidesPart1,
  ...slidesPart2,
  ...slidesPart3,
].map((slide, idx) => ({
  ...slide,
  id: idx + 1,
}));

export const TOTAL_SLIDES_COUNT = ALL_SLIDES.length;

export function getSlideByNumber(slideNumber: number): SlideData {
  const index = Math.max(0, Math.min(ALL_SLIDES.length - 1, slideNumber - 1));
  return ALL_SLIDES[index];
}
