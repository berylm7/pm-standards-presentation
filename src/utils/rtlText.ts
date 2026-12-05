/**
 * Pure utility functions for RTL Arabic text formatting, programmatic BiDi isolation
 * of English terms inside Arabic sentences, and slide navigation state calculations.
 */

export interface TextSegment {
  type: 'ar' | 'en';
  value: string;
}

/**
 * Splits an Arabic string containing embedded English terms, parenthesized English phrases,
 * acronyms, or metrics into segments so English substrings can be isolated with <bdi dir="ltr">,
 * preventing RTL line-order and parenthesis scrambling.
 */
export function segmentArabicWithEnglishIsolation(text: string): TextSegment[] {
  if (!text) return [];

  const englishPattern =
    /\([A-Za-z0-9$+][^)]*\)|[$+]?[A-Za-z0-9]+(?:[\s\-&/+:°%'.,_]+[A-Za-z0-9+%°$_]+)*[%°+]?/g;

  const segments: TextSegment[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = englishPattern.exec(text)) !== null) {
    const matchStart = match.index;
    const matchedText = match[0];

    const hasLatinLetter = /[A-Za-z]/.test(matchedText);
    const isFormattedMetric = /[$+]?\d+(?:\.\d+)?[%°+BMKx:]/.test(matchedText);

    if (!hasLatinLetter && !isFormattedMetric) {
      continue;
    }

    if (matchStart > lastIndex) {
      segments.push({
        type: 'ar',
        value: text.slice(lastIndex, matchStart),
      });
    }

    segments.push({
      type: 'en',
      value: matchedText,
    });

    lastIndex = matchStart + matchedText.length;
  }

  if (lastIndex < text.length) {
    segments.push({
      type: 'ar',
      value: text.slice(lastIndex),
    });
  }

  return segments;
}

/**
 * Formats an Arabic string with Unicode Left-to-Right Isolate (\u2066) and
 * Pop Directional Isolate (\u2069) around English terms for plain-text targets.
 */
export function wrapEnglishWithUnicodeIsolates(text: string): string {
  const segments = segmentArabicWithEnglishIsolation(text);
  return segments
    .map((seg) => (seg.type === 'en' ? `\u2066${seg.value}\u2069` : seg.value))
    .join('');
}

export function getNextSlideNumber(
  currentSlide: number,
  direction: 'next' | 'prev',
  totalSlides = 30
): number {
  if (direction === 'next') {
    return Math.min(totalSlides, Math.max(1, currentSlide + 1));
  }
  return Math.max(1, Math.min(totalSlides, currentSlide - 1));
}

export function mapKeyToSlideDirection(key: string): 'next' | 'prev' | null {
  if (key === 'ArrowLeft' || key === ' ' || key === 'Spacebar' || key === 'PageDown') {
    return 'next';
  }
  if (key === 'ArrowRight' || key === 'PageUp') {
    return 'prev';
  }
  return null;
}
