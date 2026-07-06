# Task 8: i18n Keys

## Context

Adds internationalization keys for the new ContractSummary component and the text panel title.

## What to do

### Step 1: Add Chinese keys

In `src/i18n.tsx`, add to the `zh` dictionary (the `Record<string, string>` object):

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

### Step 2: Add English keys

Add to the `en` dictionary:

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

### Step 3: Verify

Run: `npx tsc --noEmit`
Expected: No errors.

## Files
- Modify: `src/i18n.tsx`
