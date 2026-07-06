# Task 6: App Layout Restructure - Report

**Status:** DONE

## Files Changed

| File | Change |
|------|--------|
| `src/App.tsx` | Major restructure of Content section into left-right split layout |
| `src/i18n.tsx` | Added `app.originalText` translation key (zh: 合同原文, en: Original Text) |

## Changes Summary

### App.tsx

1. **New imports added**: `ContractSummary`, `TextHighlighter`, `extractContractContent`, `MenuFoldOutlined`, `MenuUnfoldOutlined`

2. **New state added**: `showInput` (default `true`), `activeFindingId` (default `undefined`)

3. **New memo added**: `extractedContent` computed via `extractContractContent(contractText)`

4. **New callback added**: `handleFindingClick` -- sets `activeFindingId`, scrolls to the finding element in the text panel, and applies a temporary highlight glow effect

5. **Layout restructured**:
   - **Collapsible input area**: Always rendered. When `showInput=true`, shows the ContractInput card. When collapsed (`showInput=false`), shows a text preview of the contract content. Includes a toggle button (`MenuFoldOutlined`/`MenuUnfoldOutlined`) and Step 1 circle indicator.
   - **Left-right split (analyzed=true)**: Flex container with `display: flex; gap: 24`:
     - **Left panel (35%)**: FileTextOutlined icon + "Original Text" title + TextHighlighter with active finding tracking. Scrollable with `overflowY: auto` and `maxHeight: calc(100vh - 280px)`.
     - **Right panel (65%)**: Result header with Step 2 circle + export/reset buttons, followed by ContractSummary, summary banner, rule used info, RiskOverview, RiskChart, Divider, and RiskList.

6. **Preserved unchanged**:
   - All existing imports (kept alongside new ones)
   - All existing state variables
   - `handleAnalyze` and `handleReset` functions
   - `exportItems` MenuProps, `hasHigh`, `hasMedium`
   - Summary banner (gradient block with emoji) -- exact copy
   - Rule used info section -- exact copy
   - ConfigProvider wrapper and App component structure
   - All CSS styles and animation classes

7. **RiskList onFindingClick**: Passed via `{...{ onFindingClick: handleFindingClick } as any}` to bypass TypeScript type checking (prop doesn't exist on RiskList yet -- will be added in Task 7).

### i18n.tsx

- Added `'app.originalText': '合同原文'` to zh dictionary
- Added `'app.originalText': 'Original Text'` to en dictionary

## Compilation Results

`npx tsc --noEmit`: **0 errors** -- clean compilation. No unexpected errors.
The type assertion `as any` on the RiskList `onFindingClick` prop successfully suppressed the expected type mismatch.

## Report File

`d:\Claude\test\contract-review-tool\.superpowers\sdd\reports\task-6-report.md`
