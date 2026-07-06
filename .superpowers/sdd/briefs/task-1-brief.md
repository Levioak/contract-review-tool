# Task 1: Types & Data Model

## Context

This is the first task in a multi-task plan to add contract key content extraction and restructure the review UI. This task sets up the types that all other tasks will use.

## What to do

### Step 1: Add `ExtractedContent` type

In `src/types/index.ts`, add before `RuleSelectionMode`:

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

### Step 2: Add `matchIndex` field to `RiskFinding`

In `src/types/index.ts`, add to the `RiskFinding` interface:

```typescript
matchIndex?: number;  // 匹配段落在原文中的起始字符位置
```

### Step 3: Verify

Run: `npx tsc --noEmit`
Expected: No errors.

## Files
- Modify: `src/types/index.ts`
