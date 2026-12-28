import React, { useMemo, useState } from 'react';
import { soundEngine } from '../utils/soundEngine';

/**
 * Parses `[REDACTED:secret text]` inline markers inside note bodies into
 * interactive 3-click censorship bars. Every bar makes you confirm twice
 * before peeling cleanly open and logging a tiny bump to the Watchlist.
 */

interface RedactedTextProps {
  text: string;
  onUnredact: (secretExcerpt: string) => void;
}

type Segment =
  | { type: 'text'; value: string }
  | { type: 'redacted'; value: string; index: number };

function parseSegments(input: string): Segment[] {
  const regex = /\[REDACTED:([^\]]+)\]/g;
  const result: Segment[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = regex.exec(input)) !== null) {
    if (match.index > lastIndex) {
      result.push({ type: 'text', value: input.slice(lastIndex, match.index) });
    }
    result.push({ type: 'redacted', value: match[1], index: idx });
    idx += 1;
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < input.length) {
    result.push({ type: 'text', value: input.slice(lastIndex) });
  }

  return result;
}

export const RedactedText: React.FC<RedactedTextProps> = ({ text, onUnredact }) => {
  const segments = useMemo(() => parseSegments(text), [text]);
  const [stages, setStages] = useState<Record<number, number>>({});

  return (
    <>
      {segments.map((seg, i) => {
        if (seg.type === 'text') {
          return <React.Fragment key={`t-${i}`}>{seg.value}</React.Fragment>;
        }

        const stage = stages[seg.index] ?? 0;

        if (stage >= 3) {
          return (
            <span
              key={`r-${seg.index}`}
              className="redacted-bar stage-3"
              title="Unredacted (logged in Drawer B)"
            >
              {seg.value}
            </span>
          );
        }

        const promptLabel =
          stage === 0
            ? '████████ [REDACTED]'
            : stage === 1
              ? 'Are you sure? Logged.'
              : 'Analyst notified. Click again.';

        return (
          <button
            key={`r-${seg.index}`}
            type="button"
            className={`redacted-bar stage-${stage}`}
            onClick={(e) => {
              e.stopPropagation();
              const next = stage + 1;
              setStages((prev) => ({ ...prev, [seg.index]: next }));
              if (next < 3) {
                soundEngine.playGeigerClick();
              } else {
                soundEngine.playPaperFlip();
                onUnredact(seg.value.slice(0, 48));
              }
            }}
            aria-label={
              stage === 0
                ? 'Redacted text — click three times to reveal'
                : `Redaction warning step ${stage} of 3`
            }
          >
            {promptLabel}
          </button>
        );
      })}
    </>
  );
};
