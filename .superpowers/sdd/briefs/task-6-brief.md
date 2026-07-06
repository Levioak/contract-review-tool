# Task 6: App Layout Restructure

## Context

This is the major layout change — transforms App.tsx from a single-column layout to a left-right split after analysis. Depends on all previous tasks: TextHighlighter (Task 4), ContractSummary (Task 3), extractContractContent (Task 2), and types (Task 1).

## What to do

### Step 1: Add imports and new state

In `src/App.tsx`, add these imports at the top:

```typescript
import ContractSummary from './components/ContractSummary';
import TextHighlighter from './components/TextHighlighter';
import { extractContractContent } from './utils/extractor';
import { MenuFoldOutlined, MenuUnfoldOutlined } from '@ant-design/icons';
```

Add new state alongside existing state (after `const [analyzed, setAnalyzed]`):
```typescript
const [showInput, setShowInput] = useState(true);
const [activeFindingId, setActiveFindingId] = useState<string | undefined>();
```

Add extracted content computation after the `effectiveRules` useMemo:
```typescript
const extractedContent = useMemo(() => {
  return extractContractContent(contractText);
}, [contractText]);
```

### Step 2: Add click handler

After `handleReset`, add:
```typescript
const handleFindingClick = useCallback((finding: RiskFinding) => {
  const findingId = finding.ruleId;
  setActiveFindingId(findingId);
  setTimeout(() => {
    const el = document.getElementById(`finding-${findingId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      el.style.transition = 'box-shadow 0.3s ease';
      el.style.boxShadow = '0 0 0 3px rgba(37, 99, 235, 0.5)';
      setTimeout(() => { el.style.boxShadow = 'none'; }, 1500);
    }
  }, 50);
}, []);
```

### Step 3: Replace the Content section

Replace the existing `<Content>` section with the new left-right split layout.

The layout structure should be:

```
Content
  ├── Collapsible input area (Step 1)
  │   ├── Collapse toggle button + "Step 1" title
  │   └── ContractInput component (when showInput is true)
  │
  └── Results (Step 2, when analyzed)
      └── Flex container (display: flex, gap: 24)
          ├── LEFT PANEL (width: 35%, minWidth: 320)
          │   ├── "合同原文" title with FileTextOutlined icon
          │   └── TextHighlighter component
          │
          └── RIGHT PANEL (flex: 1)
              ├── Result header bar (title + export/reset buttons)
              ├── ContractSummary component (key content card)
              ├── Summary banner (same as existing)
              ├── Rule used info (same as existing)
              ├── RiskOverview component
              ├── RiskChart component
              ├── Divider
              └── RiskList component (pass onFindingClick={handleFindingClick})
```

### Step 4: Key integration details

1. **Collapsible input area**: Add a toggle button that shows/hides the input section. When hidden, show a brief text preview.

2. **Summary banner**: Copy the EXISTING summary banner JSX from the current App.tsx (the gradient background block with emoji + text). Keep it unchanged.

3. **Rule used info**: Copy the EXISTING rule used info JSX (the text showing how many rules were used). Keep it unchanged.

4. **Export items**: Keep the EXISTING `exportItems` MenuProps and the export/reset buttons.

5. **hasHigh/hasMedium**: These variables are already computed in the existing code — keep them.

6. **RiskList**: Pass the `onFindingClick` prop (this will be added in Task 7).

7. **Left panel scrollable**: Set `overflowY: 'auto'` on the left panel container with `maxHeight` to fill the viewport.

### Step 5: Verify

Run: `npx tsc --noEmit`
Expected: Errors may exist if RiskList doesn't accept `onFindingClick` yet (will be fixed in Task 7). That's OK.

## Files
- Modify: `src/App.tsx` (major changes to Content section + new imports/state)
