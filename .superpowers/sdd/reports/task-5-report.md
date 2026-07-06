# Task 5 Report: Update analyzeContract to Track Match Positions

## What Changed

Modified `src/utils/rules.ts` — the `analyzeContract` function's paragraph splitting block was replaced to:

1. **Track paragraph starting positions**: Instead of `text.split(/\n|[\r\n]+/).filter(p => p.trim().length > 0)`, the code now iterates raw paragraphs (before filtering), accumulates character positions via `cumPos`, and builds parallel arrays `paragraphs` and `paraPositions`.
2. **Use index-based loop**: Changed from `for (const para of paragraphs)` to `for (let pi = 0; pi < paragraphs.length; pi++)` so the position index is available.
3. **Populate `matchIndex`**: Added `matchIndex: paraPositions[pi]` to the `RiskFinding` object pushed into findings.

The rest of the function (sort, return), and all other exports (`buildSummary`, `calculateRiskScore`, `getRiskColor`, `getRiskLabel`, `getRiskLevelColor`, `export { riskRules }`) remain unchanged.

## Test Results

`npx tsc --noEmit` passed with zero errors.

## Files Changed

- `d:\Claude\test\contract-review-tool\src\utils\rules.ts` — replaced lines 1670–1724 (the `analyzeContract` function body).

## Self-Review

- The `matchIndex` field is already defined in `src/types/index.ts:60` as `matchIndex?: number` on `RiskFinding`.
- The `TextHighlighter` component at `src/components/TextHighlighter.tsx:28-29` already consumes `f.matchIndex`, so the data flow is complete.
- Position calculation uses `raw.length + 1` per segment to account for the newline separator consumed by `split`, matching the paragraph's actual start offset in the original text.
- Filtered-out empty paragraphs do not generate entries in `paragraphs` or `paraPositions`, and their length is still counted toward `cumPos`, preserving correct offsets for subsequent non-empty paragraphs.
