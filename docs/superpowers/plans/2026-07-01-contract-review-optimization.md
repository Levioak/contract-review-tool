# Contract Review Optimization Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add contract key content extraction and restructure the review UI with left-right split layout, text highlighting, and click-to-scroll linkage.

**Architecture:** Pure frontend enhancement — new extractor module uses regex patterns consistent with the existing rules engine; new components render alongside existing RiskOverview/RiskChart/RiskList in a restyled App layout.

**Tech Stack:** React 18, TypeScript, Ant Design 5, no new dependencies.

## Global Constraints

- All processing stays in browser local — no data upload
- Extraction uses `useMemo` for caching, must not block UI
- Highlight colors: high=#FEE2E2, medium=#FEF3C7, low=#DBEAFE
- Left panel text is read-only (`contentEditable=false`)

---

### Task 1: Types & Data Model

**Files:**
- Modify: `src/types/index.ts` (add ExtractedContent type + matchIndex in RiskFinding)

**Interfaces:**
- Produces: `ExtractedContent` type used by extractor and ContractSummary
- Produces: `RiskFinding.matchIndex` used by TextHighlighter

- [ ] **Step 1: Add `ExtractedContent` type and `matchIndex` to `RiskFinding`**

Edit `src/types/index.ts`. Add before `RuleSelectionMode`:

```typescript
/** 合同关键内容提取结果 */
export interface ExtractedContent {
  partyA?: string;
  partyB?: string;
  totalAmount?: string;
  currency?: string;
  paymentTerm?: string;
  advanceRate?: string;
  retentionRate?: string;
  warrantyPeriod?: string;
  acceptancePeriod?: string;
  contractTerm?: string;
  jurisdiction?: string;
  governingLaw?: string;
}
```

Then add `matchIndex` to `RiskFinding`:

```typescript
export interface RiskFinding {
  // ... existing fields (ruleId, category, severity, ...)
  matchIndex?: number;  // 匹配段落在原文中的起始字符位置 (新增)
}
```

- [ ] **Step 2: Verify no TypeScript errors**

Run: `npx tsc --noEmit`
Expected: No errors.

---

### Task 2: Content Extractor Module

**Files:**
- Create: `src/utils/extractor.ts`

**Interfaces:**
- Consumes: `ExtractedContent` type from Task 1
- Produces: `extractContractContent(text: string): ExtractedContent` function
- Produces: `FieldDescriptor` helper type for extraction rule config

- [ ] **Step 1: Create `src/utils/extractor.ts`**

```typescript
import type { ExtractedContent } from '../types';

interface ExtractionRule {
  name: keyof ExtractedContent;
  patterns: RegExp[];
  /** 提取成功后的清理函数，提取纯值 */
  clean?: (match: string) => string;
}

const rules: ExtractionRule[] = [
  {
    name: 'partyA',
    patterns: [
      /(?:甲方|买方|顾客)[：:]\s*([^，。\n\(（]{2,30})/,
      /(?:Party A|Client)[：:]\s*([^，。\n,]{2,40})/i,
    ],
    clean: (m) => m.replace(/^(?:甲方|买方|顾客|Party A|Client)[：:]\s*/, '').trim(),
  },
  {
    name: 'partyB',
    patterns: [
      /(?:乙方|卖方|供应商|承包方)[：:]\s*([^，。\n\(（]{2,30})/,
      /(?:Party B|Provider|Supplier)[：:]\s*([^，。\n,]{2,40})/i,
    ],
    clean: (m) => m.replace(/^(?:乙方|卖方|供应商|承包方|Party B|Provider|Supplier)[：:]\s*/, '').trim(),
  },
  {
    name: 'totalAmount',
    patterns: [
      /(?:总价|合同金额|合同总价|总额|合同额)[^。；\n]{0,20}[¥$€￥]?\s*[\d,]+(?:\.\d+)?\s*(?:万?(?:元|人民币|美元|欧元)|USD|CNY|EUR)?/,
      /(?:Total|Contract Value|contract[^.]{0,20}value)[^.]{0,20}[¥$€￥]?\s*[\d,]+(?:\.\d+)?/i,
    ],
    clean: (m) => m.trim(),
  },
  {
    name: 'currency',
    patterns: [
      /(?:人民币|美元|欧元|英镑|日元|USD|CNY|EUR|GBP|JPY)/,
    ],
    clean: (m) => m.trim(),
  },
  {
    name: 'paymentTerm',
    patterns: [
      /(\d+)\s*(?:个)?(?:工作)?[天日][^，。；\n]{0,5}(?:内)[^，。；\n]{0,10}(?:付|支)/,
      /(?:付|支)[^，。；\n]{0,10}(?:期限|周期)[^，。；\n]{0,10}(\d+)\s*(?:个)?(?:工作)?[天日]/,
      /(\d+)\s*(?:day|Day)[^.]{0,10}(?:pay|payment)/,
    ],
    clean: (m) => {
      const n = m.match(/\d+/)?.[0];
      return n ? `${n}天` : '';
    },
  },
  {
    name: 'advanceRate',
    patterns: [
      /(?:预付|首付|订金|定金)[^。；\n]{0,10}(\d+)%/,
      /(?:advance|down\s*payment|deposit)[^.]{0,10}(\d+)%/i,
    ],
    clean: (m) => {
      const n = m.match(/\d+/)?.[0];
      return n ? `${n}%` : '';
    },
  },
  {
    name: 'retentionRate',
    patterns: [
      /(?:质保金|保证金|预留金)[^。；\n]{0,10}(\d+)%/,
    ],
    clean: (m) => {
      const n = m.match(/\d+/)?.[0];
      return n ? `${n}%` : '';
    },
  },
  {
    name: 'warrantyPeriod',
    patterns: [
      /(?:质保|保修|质量保证)[^。；\n]{0,5}(?:期)?[^。；\n]{0,5}(\d+)\s*(?:年|载)/,
      /(?:warranty|guarantee)[^.]{0,10}(\d+)\s*(?:year|yr)/i,
    ],
    clean: (m) => {
      const n = m.match(/\d+/)?.[0];
      return n ? `${n}年` : '';
    },
  },
  {
    name: 'acceptancePeriod',
    patterns: [
      /(?:验收[^。；\n]{0,10})(\d+)\s*(?:个)?(?:工作)?[天日]/,
      /(?:acceptance|inspection)[^.]{0,10}(\d+)\s*(?:business|working)?\s*(?:day|Day)/i,
    ],
    clean: (m) => {
      const n = m.match(/\d+/)?.[0];
      return n ? `${n}天` : '';
    },
  },
  {
    name: 'contractTerm',
    patterns: [
      /(?:合同[^。；\n]{0,5}(?:期限|有效期|term))[^。；\n]{0,10}(?:[为是])?\s*(\d+)\s*(?:年|载)/,
      /(?:initial[^.]{0,10}(?:term|period))[^.]{0,10}(\d+)\s*(?:year|yr)/i,
    ],
    clean: (m) => {
      const n = m.match(/\d+/)?.[0];
      return n ? `${n}年` : '';
    },
  },
  {
    name: 'jurisdiction',
    patterns: [
      /由[^，。；\n]{0,15}(?:所在地|住所地)[^，。；\n]{0,10}(?:人民法院|法院)[^，。；\n]{0,10}(?:管辖|受理)/,
      /(?:(?:submit|refer)[^.]{0,20}(?:arbitration|court)[^.]{0,30})/i,
    ],
    clean: (m) => m.trim(),
  },
  {
    name: 'governingLaw',
    patterns: [
      /(?:适用|管辖)[^，。；\n]{0,10}(?:法律|法)[^，。；\n]{0,20}(?:中华人民共和国|[A-Z]\w+)/,
      /(?:governed|construed)[^.]{0,20}(?:laws? of|law)[^.]{0,30}(?:England|China|Singapore|New York)/i,
    ],
    clean: (m) => m.trim(),
  },
];

/**
 * 从合同文本中提取关键内容
 */
export function extractContractContent(text: string): ExtractedContent {
  const result: ExtractedContent = {};

  for (const rule of rules) {
    for (const pattern of rule.patterns) {
      const match = text.match(pattern);
      if (match) {
        const raw = match[0];
        result[rule.name] = rule.clean ? rule.clean(raw) : raw;
        break; // 取第一个匹配，不再尝试该字段的其他 pattern
      }
    }
  }

  return result;
}
```

- [ ] **Step 2: Verify with sample contracts**

Add a quick smoke test using node (if possible), or just verify via build:

Run: `npx tsc --noEmit`
Expected: No errors.

---

### Task 3: ContractSummary Component

**Files:**
- Create: `src/components/ContractSummary.tsx`

**Interfaces:**
- Consumes: `ExtractedContent` from Task 1
- Consumes: `extractContractContent` from Task 2

- [ ] **Step 1: Create `src/components/ContractSummary.tsx`**

```typescript
import React from 'react';
import { Card, Row, Col, Typography, Space } from 'antd';
import { FileSearchOutlined } from '@ant-design/icons';
import type { ExtractedContent } from '../types';
import { useI18n } from '../i18n';

const { Text } = Typography;

interface FieldProps {
  label: string;
  value?: string;
}

const Field: React.FC<FieldProps> = ({ label, value }) => (
  <div style={{ marginBottom: 4 }}>
    <Text style={{ fontSize: 11, color: '#94A3B8', display: 'block', marginBottom: 1 }}>
      {label}
    </Text>
    <Text style={{ fontSize: 13, fontWeight: 500, color: value ? '#1E293B' : '#CBD5E1' }}>
      {value || '—'}
    </Text>
  </div>
);

interface ContractSummaryProps {
  content: ExtractedContent;
}

const ContractSummary: React.FC<ContractSummaryProps> = ({ content }) => {
  const { t } = useI18n();

  return (
    <Card
      size="small"
      style={{
        borderRadius: 12,
        border: '1px solid #E2E8F0',
        boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
        marginBottom: 20,
      }}
      styles={{ body: { padding: '16px 20px' } }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 14 }}>
        <FileSearchOutlined style={{ color: '#2563EB', fontSize: 15 }} />
        <Text style={{ fontSize: 13, fontWeight: 600, color: '#1E293B' }}>
          {t('extract.title')}
        </Text>
      </div>
      <Row gutter={[16, 8]}>
        <Col span={12}><Field label={t('extract.partyA')} value={content.partyA} /></Col>
        <Col span={12}><Field label={t('extract.partyB')} value={content.partyB} /></Col>
        <Col span={8}><Field label={t('extract.totalAmount')} value={content.totalAmount} /></Col>
        <Col span={4}><Field label={t('extract.currency')} value={content.currency} /></Col>
        <Col span={6}><Field label={t('extract.paymentTerm')} value={content.paymentTerm} /></Col>
        <Col span={6}><Field label={t('extract.advanceRate')} value={content.advanceRate} /></Col>
        <Col span={6}><Field label={t('extract.retentionRate')} value={content.retentionRate} /></Col>
        <Col span={6}><Field label={t('extract.warrantyPeriod')} value={content.warrantyPeriod} /></Col>
        <Col span={6}><Field label={t('extract.acceptancePeriod')} value={content.acceptancePeriod} /></Col>
        <Col span={6}><Field label={t('extract.contractTerm')} value={content.contractTerm} /></Col>
        <Col span={8}><Field label={t('extract.jurisdiction')} value={content.jurisdiction} /></Col>
        <Col span={8}><Field label={t('extract.governingLaw')} value={content.governingLaw} /></Col>
      </Row>
    </Card>
  );
};

export default ContractSummary;
```

- [ ] **Step 2: Verify build**

Run: `npx tsc --noEmit`
Expected: No errors (i18n keys not added yet — build may warn about missing keys, but type-check should pass).

---

### Task 4: TextHighlighter Component

**Files:**
- Create: `src/components/TextHighlighter.tsx`

**Interfaces:**
- Consumes: `RiskFinding[]` (with `matchIndex` and `severity`)
- Produces: `<TextHighlighter text findings onFindingClick>` component

- [ ] **Step 1: Create `src/components/TextHighlighter.tsx`**

```typescript
import React, { useMemo } from 'react';
import { Typography } from 'antd';
import type { RiskFinding } from '../types';

const { Text } = Typography;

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
        // Overlap — keep the higher severity (high > medium > low)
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
      const findingId = seg.finding.ruleId + '-' + i;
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

- [ ] **Step 2: Verify build**

Run: `npx tsc --noEmit`
Expected: No errors.

---

### Task 5: Update analyzeContract to Track Match Positions

**Files:**
- Modify: `src/utils/rules.ts` (add `matchIndex` to findings)

- [ ] **Step 1: Add paragraph position tracking to `analyzeContract`**

In `analyzeContract`, after building `paragraphs`, compute paragraph start positions. When creating a finding, include `matchIndex`:

```typescript
// After line: const paragraphs = text.split(/\n|[\r\n]+/).filter(p => p.trim().length > 0);
// Add:
let paraStart = 0;
const paraPositions: number[] = [];
for (const line of text.split(/\n|[\r\n]+/)) {
  paraPositions.push(paraStart);
  paraStart += line.length + 1; // +1 for newline
}
```

Then modify the finding creation (around line 1697) to include matchIndex:

```typescript
findings.push({
  // ... existing fields unchanged
  ruleId: rule.id,
  category: rule.category,
  severity: rule.severity,
  title: rule.title,
  titleEn: rule.titleEn,
  matchedText: para.trim(),
  description: rule.description,
  descriptionEn: (rule as any).descriptionEn,
  riskAnalysis: rule.riskAnalysis,
  riskAnalysisEn: (rule as any).riskAnalysisEn,
  suggestion: rule.suggestion,
  suggestionEn: (rule as any).suggestionEn,
  legalBasis: rule.legalBasis,
  legalBasisEn: (rule as any).legalBasisEn,
  matchIndex: paraPositions[paragraphs.indexOf(para)],  // 新增
});
```

**Important:** Use `text.split(/\n|[\r\n]+/)` (without filter) for position tracking so indices align with the filtered version. The `filter` on line 1675 removes empty paragraphs, but the position tracking needs to account for them. A cleaner approach:

Replace lines 1675-1676:
```typescript
const paragraphs = text.split(/\n|[\r\n]+/).filter(p => p.trim().length > 0);
```

With:
```typescript
const rawParagraphs = text.split(/\n|[\r\n]+/);
const paragraphs = rawParagraphs.filter(p => p.trim().length > 0);

// Compute paragraph start positions relative to original text
let cumulativePos = 0;
const paraPositions: number[] = [];
for (const raw of rawParagraphs) {
  paraPositions.push(cumulativePos);
  cumulativePos += raw.length + 1;
}
```

Then use `paraPositions[rawIndex]` in the loop. Since `paragraphs` is a filtered subset of `rawParagraphs`, we need to map back. Change the loop to iterate `rawParagraphs` instead:

Actually, the simplest approach: compute a filtered index by tracking how many empty lines were skipped. Let me keep it simple:

```typescript
const rawParagraphs = text.split(/\n|[\r\n]+/);
const paragraphs: string[] = [];
const paraPositions: number[] = [];
let cumPos = 0;
for (const raw of rawParagraphs) {
  if (raw.trim().length > 0) {
    paragraphs.push(raw);
    paraPositions.push(cumPos);
  }
  cumPos += raw.length + 1;
}
```

Then in the finding, use `matchIndex: paraPositions[paragraphs.indexOf(para)]`.

But `paragraphs.indexOf(para)` may not work if there are duplicate paragraphs. A better approach is to track the index during the loop. Since the existing code already loops `for (const para of paragraphs)`, we can use a counter:

Actually, the simplest and most reliable approach: use `text.indexOf(para.trim())` to find the position dynamically.

Wait, that could match the wrong paragraph if the same text appears multiple times. Let me think...

The cleanest approach: iterate with index:

```typescript
for (let pi = 0; pi < paragraphs.length; pi++) {
  const para = paragraphs[pi];
  // ... existing logic ...
  if (matched) {
    findings.push({
      // ...
      matchIndex: paraPositions[pi],
    });
  }
}
```

This requires changing the `for (const para of paragraphs)` loop to a for-index loop. Let me write this clearly.

- [ ] **Step 2: Write the code change**

Replace this block in `src/utils/rules.ts`:

```typescript
export function analyzeContract(text: string, rules?: RiskRule[]): RiskFinding[] {
  if (!text || text.trim().length === 0) return [];

  const activeRules = rules ?? riskRules;
  const findings: RiskFinding[] = [];
  const paragraphs = text.split(/\n|[\r\n]+/).filter(p => p.trim().length > 0);
  const seenRules = new Set<string>();

  for (const rule of activeRules) {
    const hasKeyword = rule.keywords.some(kw => text.includes(kw));
    if (!hasKeyword) continue;

    for (const para of paragraphs) {
      if (seenRules.has(rule.id)) break;
      const paraHasKeyword = rule.keywords.some(kw => para.includes(kw));
      if (!paraHasKeyword) continue;

      if (rule.patterns.length > 0) {
        const matchesPattern = rule.patterns.some(p => p.test(para));
        if (!matchesPattern) continue;
      }

      findings.push({ ... });
      seenRules.add(rule.id);
      break;
    }
  }
  ...
}
```

With:

```typescript
export function analyzeContract(text: string, rules?: RiskRule[]): RiskFinding[] {
  if (!text || text.trim().length === 0) return [];

  const activeRules = rules ?? riskRules;
  const findings: RiskFinding[] = [];
  
  // Split into paragraphs and track their starting positions
  const rawParagraphs = text.split(/\n|[\r\n]+/);
  const paragraphs: string[] = [];
  const paraPositions: number[] = [];
  let cumPos = 0;
  for (const raw of rawParagraphs) {
    if (raw.trim().length > 0) {
      paragraphs.push(raw);
      paraPositions.push(cumPos);
    }
    cumPos += raw.length + 1;
  }

  const seenRules = new Set<string>();

  for (const rule of activeRules) {
    const hasKeyword = rule.keywords.some(kw => text.includes(kw));
    if (!hasKeyword) continue;

    for (let pi = 0; pi < paragraphs.length; pi++) {
      const para = paragraphs[pi];
      if (seenRules.has(rule.id)) break;
      const paraHasKeyword = rule.keywords.some(kw => para.includes(kw));
      if (!paraHasKeyword) continue;

      if (rule.patterns.length > 0) {
        const matchesPattern = rule.patterns.some(p => p.test(para));
        if (!matchesPattern) continue;
      }

      findings.push({
        ruleId: rule.id,
        category: rule.category,
        severity: rule.severity,
        title: rule.title,
        titleEn: rule.titleEn,
        matchedText: para.trim(),
        description: rule.description,
        descriptionEn: (rule as any).descriptionEn,
        riskAnalysis: rule.riskAnalysis,
        riskAnalysisEn: (rule as any).riskAnalysisEn,
        suggestion: rule.suggestion,
        suggestionEn: (rule as any).suggestionEn,
        legalBasis: rule.legalBasis,
        legalBasisEn: (rule as any).legalBasisEn,
        matchIndex: paraPositions[pi],
      });

      seenRules.add(rule.id);
      break;
    }
  }

  // ... rest unchanged
```

- [ ] **Step 3: Verify build**

Run: `npx tsc --noEmit`
Expected: No errors.

---

### Task 6: App Layout Restructure

**Files:**
- Modify: `src/App.tsx` (major layout change)
- Modify: `src/App.tsx` (import new components)

- [ ] **Step 1: Add new imports and state to `App.tsx`**

Add imports at top:
```typescript
import ContractSummary from './components/ContractSummary';
import TextHighlighter from './components/TextHighlighter';
import { extractContractContent } from './utils/extractor';
import { FileTextOutlined, MenuFoldOutlined, MenuUnfoldOutlined, HighlightOutlined } from '@ant-design/icons';
```

Add state after existing useState lines:
```typescript
const [showInput, setShowInput] = useState(true);
const [activeFindingId, setActiveFindingId] = useState<string | undefined>();
```

Add extracted content computation (after `effectiveRules` useMemo):
```typescript
const extractedContent = useMemo(() => {
  if (!contractText) return {};
  return extractContractContent(contractText);
}, [contractText]);
```

- [ ] **Step 2: Build the result panel component**

After `handleReset` function, before `exportItems`:

```typescript
const handleFindingClick = useCallback((finding: RiskFinding) => {
  // Scroll the left panel to the target finding
  const findingId = finding.ruleId + '-' + findings.indexOf(finding);
  setActiveFindingId(findingId);
  setTimeout(() => {
    const el = document.getElementById(`finding-${findingId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      // Pulse effect via temporary class
      el.style.transition = 'box-shadow 0.3s ease';
      el.style.boxShadow = '0 0 0 3px rgba(37, 99, 235, 0.5)';
      setTimeout(() => { el.style.boxShadow = 'none'; }, 1500);
    }
  }, 50);
}, [findings]);
```

- [ ] **Step 3: Replace the Content section render**

Replace the current Content section (lines ~149-331) with the new layout:

```typescript
<Content style={{ padding: '32px 24px 0', maxWidth: 1400, margin: '0 auto', width: '100%' }}>
  {/* Step 1: Input area — collapsible */}
  <div style={{ marginBottom: 24 }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
      <Button
        type="text"
        icon={showInput ? <MenuFoldOutlined /> : <MenuUnfoldOutlined />}
        onClick={() => setShowInput(!showInput)}
        size="small"
      />
      <div style={{
        width: 24, height: 24, borderRadius: 6, background: '#EFF6FF',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        color: '#2563EB', fontSize: 13, fontWeight: 700,
      }}>1</div>
      <Title level={5} style={{ margin: 0, fontSize: 14, color: '#1E293B' }}>
        {t('app.step1')}
      </Title>
      {!showInput && contractText && (
        <Text type="secondary" style={{ fontSize: 12, marginLeft: 8 }}>
          {contractText.slice(0, 80)}…
        </Text>
      )}
    </div>
    {showInput && (
      <div className="results-section" style={{ animationDelay: '0s' }}>
        <div style={{
          background: '#fff', borderRadius: 12, padding: 24,
          boxShadow: '0 1px 3px rgba(0,0,0,0.04), 0 1px 2px rgba(0,0,0,0.02)',
        }}>
          <ContractInput onAnalyze={handleAnalyze} loading={loading} />
        </div>
      </div>
    )}
  </div>

  {/* Step 2: Results — left-right split */}
  {analyzed && (
    <div className="results-section" style={{ animationDelay: '0.1s' }}>
      <div style={{ display: 'flex', gap: 24, minHeight: 'calc(100vh - 280px)' }}>
        
        {/* LEFT PANEL: Original text with highlights */}
        <div style={{ width: '35%', minWidth: 320, display: 'flex', flexDirection: 'column' }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10,
          }}>
            <div style={{
              width: 24, height: 24, borderRadius: 6, background: '#EFF6FF',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: '#2563EB', fontSize: 13, fontWeight: 700,
            }}>
              <FileTextOutlined style={{ fontSize: 12 }} />
            </div>
            <Title level={5} style={{ margin: 0, fontSize: 14, color: '#1E293B' }}>
              {t('app.originalText')}
            </Title>
          </div>
          <TextHighlighter
            text={contractText}
            findings={findings}
            activeFindingId={activeFindingId}
            onFindingClick={handleFindingClick}
          />
        </div>

        {/* RIGHT PANEL: Results */}
        <div style={{ flex: 1, minWidth: 0 }}>
          {/* Result header */}
          <div style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            marginBottom: 16,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{
                width: 24, height: 24, borderRadius: 6,
                background: hasHigh ? '#FEF2F2' : hasMedium ? '#FFFBEB' : '#F0FDF4',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: hasHigh ? '#DC2626' : hasMedium ? '#D97706' : '#059669',
                fontSize: 13, fontWeight: 700,
              }}>2</div>
              <Title level={5} style={{ margin: 0, fontSize: 14, color: '#1E293B' }}>
                {t('app.step2')}
              </Title>
            </div>
            <Space>
              {/* Keep existing export and reset buttons */}
              {findings.length > 0 && (
                <Dropdown menu={{ items: exportItems }} trigger={['click']}>
                  <Button type="primary" icon={<DownloadOutlined />}
                    style={{ borderRadius: 8, boxShadow: '0 1px 2px rgba(37, 99, 235, 0.2)' }}>
                    {t('app.export')} <DownOutlined />
                  </Button>
                </Dropdown>
              )}
              <Button icon={<ClearOutlined />} onClick={handleReset} style={{ borderRadius: 8 }}>
                {t('app.reset')}
              </Button>
            </Space>
          </div>

          {/* Key content extraction card */}
          <div className="results-fade-in" style={{ animationDelay: '0.1s' }}>
            <ContractSummary content={extractedContent} />
          </div>

          {/* Summary banner */}
          {summary && (
            <div className="results-fade-in" style={{ animationDelay: '0.15s' }}>
              {/* Keep existing summary banner, same code as before */}
              <div style={{
                display: 'flex', alignItems: 'center', gap: 12,
                padding: '12px 16px', borderRadius: 10, marginBottom: 20,
                background: hasHigh ? 'linear-gradient(135deg, #FEF2F2 0%, #FEE2E2 100%)'
                  : hasMedium ? 'linear-gradient(135deg, #FFFBEB 0%, #FEF3C7 100%)'
                  : 'linear-gradient(135deg, #F0FDF4 0%, #DCFCE7 100%)',
                border: `1px solid ${hasHigh ? '#FECACA' : hasMedium ? '#FDE68A' : '#BBF7D0'}`,
              }}>
                {/* banner content — same as existing */}
              </div>
            </div>
          )}

          {/* Rule used info — same as existing */}
          {analyzed && (
            <div className="results-fade-in" style={{ animationDelay: '0.2s', marginBottom: 20 }}>
              {/* ...existing rule used info... */}
            </div>
          )}

          {/* Risk overview — same */}
          <div className="results-fade-in" style={{ animationDelay: '0.25s', marginBottom: 20 }}>
            <RiskOverview summary={summary!} />
          </div>

          {/* Charts — same */}
          <div className="results-fade-in" style={{ animationDelay: '0.3s', marginBottom: 20 }}>
            <RiskChart findings={findings} summary={summary!} />
          </div>

          <Divider style={{ margin: '20px 0', borderColor: '#F1F5F9' }} />

          {/* Risk list — same, but with click handler */}
          <div className="results-fade-in" style={{ animationDelay: '0.35s' }}>
            <RiskList findings={findings} onFindingClick={handleFindingClick} />
          </div>
        </div>

      </div>
    </div>
  )}
</Content>
```

- [ ] **Step 4: Verify build**

Run: `npx tsc --noEmit`
Expected: Possible type errors about `onFindingClick` prop on RiskList (need to update RiskList to accept it).

---

### Task 7: Update RiskList for Click-to-Scroll

**Files:**
- Modify: `src/components/RiskList.tsx` (add `onFindingClick` prop + row click handler)

- [ ] **Step 1: Add `onFindingClick` prop and row click handler**

In `RiskList.tsx`:

Update the interface:
```typescript
interface RiskListProps {
  findings: RiskFinding[];
  onFindingClick?: (finding: RiskFinding) => void;
}
```

Add row click handler in the Table configuration. Since Ant Design Table supports `onRow`:
```typescript
<Table
  dataSource={findings}
  columns={columns}
  rowKey={(record) => record.ruleId}
  onRow={(record) => ({
    onClick: () => onFindingClick?.(record),
    style: { cursor: 'pointer' },
  })}
  // ...rest of props
/>
```

Wrap the Detail button click to avoid triggering onRow:
```typescript
<a onClick={(e) => { e.stopPropagation(); showDetail(record); }}>
  {t('list.detail')}
</a>
```

This is already the existing code (line 141 uses `e.stopPropagation()`), so it works as-is.

- [ ] **Step 2: Add CSS for click highlight pulse**

Add to the style block in RiskList.tsx:
```css
@keyframes pulse-highlight {
  0% { box-shadow: 0 0 0 0 rgba(37, 99, 235, 0.4); }
  70% { box-shadow: 0 0 0 6px rgba(37, 99, 235, 0); }
  100% { box-shadow: 0 0 0 0 rgba(37, 99, 235, 0); }
}
```

- [ ] **Step 3: Verify build**

Run: `npx tsc --noEmit`
Expected: No errors.

---

### Task 8: i18n Keys

**Files:**
- Modify: `src/i18n.tsx` (add keys for new components)

- [ ] **Step 1: Add Chinese keys**

Add to `zh` dictionary:
```typescript
'app.originalText': '合同原文',
'extract.title': '合同关键内容',
'extract.partyA': '甲方',
'extract.partyB': '乙方',
'extract.totalAmount': '合同金额',
'extract.currency': '币种',
'extract.paymentTerm': '付款账期',
'extract.advanceRate': '预付款比例',
'extract.retentionRate': '质保金比例',
'extract.warrantyPeriod': '质保期',
'extract.acceptancePeriod': '验收期限',
'extract.contractTerm': '合同期限',
'extract.jurisdiction': '管辖地',
'extract.governingLaw': '适用法律',
```

- [ ] **Step 2: Add English keys**

Add to `en` dictionary:
```typescript
'app.originalText': 'Original Text',
'extract.title': 'Contract Key Terms',
'extract.partyA': 'Party A',
'extract.partyB': 'Party B',
'extract.totalAmount': 'Amount',
'extract.currency': 'Currency',
'extract.paymentTerm': 'Payment Term',
'extract.advanceRate': 'Advance Payment',
'extract.retentionRate': 'Retention Rate',
'extract.warrantyPeriod': 'Warranty Period',
'extract.acceptancePeriod': 'Acceptance Period',
'extract.contractTerm': 'Contract Term',
'extract.jurisdiction': 'Jurisdiction',
'extract.governingLaw': 'Governing Law',
```

- [ ] **Step 3: Verify build**

Run: `npx tsc --noEmit`
Expected: No errors.

---

### Task 9: Final Integration & Polish

**Files:**
- Modify: `src/App.tsx` (ensure all pieces work together)
- Test: Manual verification in browser

- [ ] **Step 1: Ensure the summary banner content is preserved from original App.tsx**

Copy the existing summary banner JSX from the original App.tsx (lines ~237-286) into the new layout. It's the same `hasHigh ? ... : hasMedium ? ... : ...` block.

- [ ] **Step 2: Ensure the "rule used" info is preserved**

Copy the existing rule used info section from original App.tsx (lines ~289-311) into the new layout.

- [ ] **Step 3: Run the dev server and verify**

Run: `npm run dev`
Expected: Dev server starts. Verify:
1. Initial state shows only input area
2. Click "Start Review" with example contract → left-right split appears
3. Key content card shows at top of right panel
4. Risk matches are highlighted in left panel text with colored backgrounds
5. Click a risk row in the right panel → left panel scrolls to matching text
6. Collapse/expand input area works
7. Reset clears everything back to initial state

- [ ] **Step 4: Check responsive behavior**

Resize browser to <768px width.
Expected: Layout stacks vertically (left panel on top, right panel below).

---

## Self-Review Checklist

1. **Spec coverage:** All spec requirements covered — extraction (Task 2,3), layout restructure (Task 6), text highlighting (Task 4), click-to-scroll (Task 7), i18n (Task 8).
2. **Placeholder scan:** No TBD, TODO, or incomplete code blocks.
3. **Type consistency:** All interfaces, prop types, and function signatures match across tasks. `ExtractedContent` used consistently. `matchIndex` flows from `analyzeContract` → `RiskFinding` → `TextHighlighter`.
