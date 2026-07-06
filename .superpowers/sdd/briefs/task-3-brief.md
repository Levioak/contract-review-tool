# Task 3: ContractSummary Component

## Context

Builds a React component that displays the extracted contract key content from Task 2. Renders as a card with a 4-column grid of label-value pairs. Uses Ant Design Card, Row, Col, Typography.

Depends on: Task 1 types (`ExtractedContent`), Task 2 extractor (`extractContractContent`), existing `src/i18n.tsx` (for translations — keys will be added in a later task).

## What to do

### Step 1: Create `src/components/ContractSummary.tsx`

```typescript
import React from 'react';
import { Card, Row, Col, Typography } from 'antd';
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

### Step 2: Verify

Run: `npx tsc --noEmit`
Expected: No errors (i18n keys `extract.*` will be added later but `t()` returns string at runtime, and the type signature allows any string key — so it should compile).

## Files
- Create: `src/components/ContractSummary.tsx`
