# Task 5: Update analyzeContract to Track Match Positions

## Context

Modifies the core `analyzeContract` function in `src/utils/rules.ts` to compute the starting character position of each matched paragraph and store it in the new `matchIndex` field on `RiskFinding`.

This data feeds the TextHighlighter component (Task 4) to enable text highlighting and click-to-scroll linkage.

## What to do

### Step 1: Modify paragraph splitting and tracking

Replace the current paragraph splitting and finding creation logic.

Current code (approx lines 1674-1716):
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

      findings.push({
        ruleId: rule.id,
        category: rule.category,
        severity: rule.severity,
        title: rule.title,
        titleEn: rule.titleEn,
        matchedText: para.trim(),
        // ...other fields
      });

      seenRules.add(rule.id);
      break;
    }
  }
  // ...sort and return
```

Replace with:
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

  // Sort by severity (rest unchanged)
  const severityOrder: Record<string, number> = { high: 0, medium: 1, low: 2 };
  findings.sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity]);

  return findings;
}
```

### Step 2: Verify

Run: `npx tsc --noEmit`
Expected: No errors.

## Files
- Modify: `src/utils/rules.ts` (replace the paragraph splitting block)
