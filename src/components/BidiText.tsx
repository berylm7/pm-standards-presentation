import React from 'react';
import { segmentArabicWithEnglishIsolation } from '../utils/rtlText';

interface BidiTextProps {
  text: string;
  className?: string;
  enClassName?: string;
}

/**
 * Renders Arabic text with automatic <bdi dir="ltr"> isolation around embedded
 * English terms, citations, and metrics so RTL word ordering never scrambles
 * and long English terms wrap cleanly on mobile screens without horizontal overflow.
 */
export const BidiText: React.FC<BidiTextProps> = ({
  text,
  className = '',
  enClassName = 'font-mono text-[#FFFFFF] font-semibold mx-0.5 break-words',
}) => {
  const segments = segmentArabicWithEnglishIsolation(text);

  return (
    <span dir="rtl" className={`break-words ${className}`}>
      {segments.map((seg, idx) =>
        seg.type === 'en' ? (
          <bdi key={idx} dir="ltr" className={enClassName}>
            {seg.value}
          </bdi>
        ) : (
          <React.Fragment key={idx}>{seg.value}</React.Fragment>
        )
      )}
    </span>
  );
};
