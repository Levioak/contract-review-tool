# Task 7: Update RiskList for Click-to-Scroll

## Context

Updates the existing `RiskList` component to accept an `onFindingClick` callback and makes rows clickable. This enables the click-to-scroll linkage from the right panel risk list to the left panel text highlights.

## What to do

### Step 1: Add `onFindingClick` prop

In `src/components/RiskList.tsx`, update the props interface:

```typescript
interface RiskListProps {
  findings: RiskFinding[];
  onFindingClick?: (finding: RiskFinding) => void;
}
```

### Step 2: Add `onRow` to the Table

In the `<Table>` component (around line 164), add:

```typescript
<Table
  dataSource={findings}
  columns={columns}
  rowKey={(record) => record.ruleId}
  onRow={(record) => ({
    onClick: () => onFindingClick?.(record),
    style: { cursor: 'pointer' },
  })}
  // ...existing props...
/>
```

### Step 3: Unchanged parts

- The "查看详情" (Detail) button already uses `e.stopPropagation()`, so clicking it won't trigger `onRow` — this is correct.
- All column definitions, filtering, and the detail modal stay unchanged.

### Step 4: Verify

Run: `npx tsc --noEmit`
Expected: No errors.

## Files
- Modify: `src/components/RiskList.tsx`
