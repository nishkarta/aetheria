'use client';

import React from 'react';

export interface ContentSegment {
  type: 'quote' | 'text';
  content: string;
}

/**
 * Parses raw entry content into chronological segments of regular text and blockquotes.
 * Quotes prefixed with "> " or marked as blockquotes are parsed inline at their exact position.
 * If fallbackQuote is provided (for legacy/mock entries) and no blockquote is in content,
 * it weaves or appends fallbackQuote as a quote segment without hoisting it to the top.
 */
export function parseContentSegments(
  rawContent: string,
  fallbackQuote?: string
): ContentSegment[] {
  if (!rawContent && !fallbackQuote) return [];

  const lines = (rawContent || '').split('\n');
  const segments: ContentSegment[] = [];

  let currentTextLines: string[] = [];
  let currentQuoteLines: string[] = [];

  const flushText = () => {
    if (currentTextLines.length > 0) {
      const text = currentTextLines.join('\n').trim();
      if (text) {
        segments.push({ type: 'text', content: text });
      }
      currentTextLines = [];
    }
  };

  const flushQuote = () => {
    if (currentQuoteLines.length > 0) {
      const quote = currentQuoteLines.join('\n').trim();
      if (quote) {
        segments.push({ type: 'quote', content: quote });
      }
      currentQuoteLines = [];
    }
  };

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith('>')) {
      flushText();
      const cleanQuoteLine = trimmed.replace(/^>\s*/, '');
      currentQuoteLines.push(cleanQuoteLine);
    } else {
      flushQuote();
      currentTextLines.push(line);
    }
  }

  flushText();
  flushQuote();

  // If there are no inline quotes found, but fallbackQuote exists (e.g. from mockEntries.ts)
  if (fallbackQuote && fallbackQuote.trim()) {
    const cleanQuote = fallbackQuote.trim();
    const hasInlineQuote = segments.some((s) => s.type === 'quote');
    if (!hasInlineQuote) {
      // Check if fallbackQuote is embedded verbatim inside any text segment
      const textIdx = segments.findIndex((s) => s.type === 'text' && s.content.includes(cleanQuote));
      if (textIdx !== -1) {
        const target = segments[textIdx]!;
        const before = target.content.slice(0, target.content.indexOf(cleanQuote)).trim();
        const after = target.content.slice(target.content.indexOf(cleanQuote) + cleanQuote.length).trim();
        const newSegments: ContentSegment[] = [];
        if (before) newSegments.push({ type: 'text', content: before });
        newSegments.push({ type: 'quote', content: cleanQuote });
        if (after) newSegments.push({ type: 'text', content: after });
        segments.splice(textIdx, 1, ...newSegments);
      } else {
        // Append fallback quote in sequence
        segments.push({ type: 'quote', content: cleanQuote });
      }
    }
  }

  return segments;
}

export interface InlineContentRendererProps {
  content: string;
  fallbackQuote?: string;
  className?: string;
  quoteClassName?: string;
  textClassName?: string;
}

export const InlineContentRenderer: React.FC<InlineContentRendererProps> = ({
  content,
  fallbackQuote,
  className = '',
  quoteClassName = '',
  textClassName = '',
}) => {
  const segments = parseContentSegments(content, fallbackQuote);

  if (segments.length === 0) return null;

  return (
    <div className={`space-y-2 ${className}`}>
      {segments.map((segment, idx) => {
        if (segment.type === 'quote') {
          return (
            <div
              key={idx}
              className={
                quoteClassName ||
                'border-l-2 border-[var(--border-subtle)] pl-3 italic text-[var(--text-main)] font-serif text-sm my-2'
              }
            >
              "{segment.content.replace(/^>\s*/, '').replace(/^["“]|["”]$/g, '').trim()}"
            </div>
          );
        }

        return (
          <p
            key={idx}
            className={
              textClassName ||
              'text-sm leading-relaxed text-[var(--text-muted)] whitespace-pre-wrap'
            }
          >
            {segment.content}
          </p>
        );
      })}
    </div>
  );
};
