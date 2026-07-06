# Task 4: TextHighlighter Component

## Context

Creates a React component that renders the original contract text with risk findings highlighted using colored backgrounds. Supports click-to-scroll via finding anchors.

Depends on: `RiskFinding` type with `matchIndex` from Task 1, `useI18n` from `src/i18n.tsx`.

## What to do

### Step 1: Create `src/components/TextHighlighter.tsx`

```typescript
import React, { useMemo } from 'react';
import type { RiskFinding } from '../types';

const SEVERITY_STYLES: Record<string, { bg: string; border: string; label: string }> = {
  high:   { bg: '#FEE2E2', border: '#DC2626', label: '高风险' },
  medium: { bg: '#FEF3C7', border: '#F59E0B', label: '中风险' },
  low:    { bg: '#DBEAFE', border: '#2563EB', label: '低风险' },
};

interface TextHighlighterProps {
  text: string;
  findings: RiskFinding[];
  activeFindingId?: string;
  onFindingClick?: (finding: RiskFinding) => void;
}

interface HighlightSegment {
  start: number;
  end: number;
  finding: RiskFinding;
}

const TextHighlighter: React.FC<TextHighlighterProps> = ({ text, findings, activeFindingId, onFindingClick }) => {
  // Build highlight segments sorted by position
  const segments = useMemo(() => {
    const segs: HighlightSegment[] = [];
    for (const f of findings) {
      if (f.matchIndex == null) continue;
      const start = f.matchIndex;
      const end = start + f.matchedText.length;
      segs.push({ start, end, finding: f });
    }
    segs.sort((a, b) => a.start - b.start);
    return segs;
  }, [findings, text]);

  // Merge overlapping segments — pick the highest severity
  const merged = useMemo(() => {
    if (segments.length === 0) return [];
    const result: HighlightSegment[] = [segments[0]];
    for (let i = 1; i < segments.length; i++) {
      const prev = result[result.length - 1];
      const curr = segments[i];
      if (curr.start < prev.end) {
        const order = { high: 0, medium: 1, low: 2 };
        if ((order[curr.finding.severity] ?? 2) < (order[prev.finding.severity] ?? 2)) {
          result[result.length - 1] = curr;
        }
      } else {
        result.push(curr);
      }
    }
    return result;
  }, [segments]);

  // Build React nodes from text + segments
  const rendered = useMemo(() => {
    if (merged.length === 0) {
      return <span style={{ whiteSpace: 'pre-wrap', fontSize: 13, lineHeight: 1.8, color: '#475569' }}>{text}</span>;
    }

    const nodes: React.ReactNode[] = [];
    let lastEnd = 0;

    for (let i = 0; i < merged.length; i++) {
      const seg = merged[i];
      const style = SEVERITY_STYLES[seg.finding.severity] || SEVERITY_STYLES.low;

      // Normal text before this segment
      if (seg.start > lastEnd) {
        nodes.push(
          <span key={`t-${i}`} style={{ whiteSpace: 'pre-wrap', fontSize: 13, lineHeight: 1.8, color: '#475569' }}>
            {text.slice(lastEnd, seg.start)}
          </span>
        );
      }

      // Highlighted segment
      const findingId = `${seg.finding.ruleId}-${i}`;
      const isActive = activeFindingId === findingId;
      nodes.push(
        <span
          key={`h-${i}`}
          id={`finding-${findingId}`}
          data-finding-id={findingId}
          onClick={() => onFindingClick?.(seg.finding)}
          style={{
            background: style.bg,
            borderLeft: `3px solid ${style.border}`,
            padding: '1px 4px 1px 3px',
            borderRadius: 2,
            cursor: 'pointer',
            whiteSpace: 'pre-wrap',
            fontSize: 13,
            lineHeight: 1.8,
            transition: 'box-shadow 0.3s ease',
            boxShadow: isActive ? `0 0 0 2px ${style.border}40` : 'none',
          }}
          title={`[${style.label}] ${seg.finding.title}`}
        >
          {text.slice(seg.start, seg.end)}
        </span>
      );

      lastEnd = seg.end;
    }

    // Remaining text after last segment
    if (lastEnd < text.length) {
      nodes.push(
        <span key="t-end" style={{ whiteSpace: 'pre-wrap', fontSize: 13, lineHeight: 1.8, color: '#475569' }}>
          {text.slice(lastEnd)}
        </span>
      );
    }

    return <>{nodes}</>;
  }, [merged, text, activeFindingId, onFindingClick]);

  return (
    <div style={{ position: 'relative', height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Legend */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 8, flexShrink: 0, alignItems: 'center' }}>
        <span style={{ fontSize: 11, color: '#94A3B8', fontWeight: 500 }}>图例：</span>
        {(['high', 'medium', 'low'] as const).map((s) => {
          const style = SEVERITY_STYLES[s];
          return (
            <span key={s} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: '#64748B' }}>
              <span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 2, background: style.bg, border: `1px solid ${style.border}` }} />
              {style.label}
            </span>
          );
        })}
      </div>
      {/* Scrollable text */}
      <div
        id="contract-text-panel"
        style={{
          flex: 1,
          overflowY: 'auto',
          overflowX: 'hidden',
          padding: '12px 16px',
          background: '#FAFAFA',
          borderRadius: 8,
          border: '1px solid #F1F5F9',
          fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
          fontSize: 13,
          lineHeight: 1.8,
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-word',
        }}
      >
        {rendered}
      </div>
    </div>
  );
};

export default TextHighlighter;
```

### Step 2: Verify

Run: `npx tsc --noEmit`
Expected: No errors.

## Files
- Create: `src/components/TextHighlighter.tsx`
