# Task 7 Report: Update RiskList for Click-to-Scroll

**Status:** Completed

## Changes Made

**File modified:** `src/components/RiskList.tsx`

1. **`RiskListProps` interface** -- Added `onFindingClick?: (finding: RiskFinding) => void` prop.
2. **Component function signature** -- Destructured `onFindingClick` from props.
3. **`<Table>` component** -- Added `onRow` prop that attaches a click handler calling `onFindingClick?.(record)` and sets `style: { cursor: 'pointer' }` on each row.

All other code (columns, filters, detail modal, inline styles, etc.) remains unchanged. The existing Detail button's `e.stopPropagation()` ensures no conflict.

## Verification

- `npx tsc --noEmit` -- passed with zero errors.
