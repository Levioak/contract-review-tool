import React from 'react';
import { Card, Row, Col, Typography, Tag } from 'antd';
import { FileSearchOutlined, UserOutlined, DollarOutlined, ClockCircleOutlined, SafetyCertificateOutlined, BankOutlined } from '@ant-design/icons';
import type { ExtractedContent } from '../types';
import { useI18n } from '../i18n';

const { Text } = Typography;

interface FieldProps {
  icon?: React.ReactNode;
  label: string;
  value?: string;
}

const Field: React.FC<FieldProps> = ({ icon, label, value }) => (
  <div style={{
    padding: '6px 10px',
    borderRadius: 6,
    background: value ? '#F8FAFC' : '#FAFAFA',
    border: value ? '0.5px solid #E2E8F0' : '0.5px dashed #E2E8F0',
    minHeight: 48,
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
  }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 2 }}>
      {icon && <span style={{ fontSize: 12, color: '#94A3B8', display: 'flex' }}>{icon}</span>}
      <Text style={{ fontSize: 11, color: '#94A3B8', lineHeight: 1.3 }}>{label}</Text>
    </div>
    <Text style={{
      fontSize: 13,
      fontWeight: 500,
      color: value ? '#1E293B' : '#CBD5E1',
      lineHeight: 1.4,
      overflow: 'hidden',
      textOverflow: 'ellipsis',
    }}>
      {value || '—'}
    </Text>
  </div>
);

interface ContractSummaryProps {
  content: ExtractedContent;
}

const ContractSummary: React.FC<ContractSummaryProps> = ({ content }) => {
  const { t, lang } = useI18n();
  const hasData = Object.values(content).some(v => v !== undefined);

  return (
    <Card
      size="small"
      style={{
        borderRadius: 12,
        border: '1px solid #E2E8F0',
        boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
        marginBottom: 20,
      }}
      styles={{ body: { padding: '14px 16px' } }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 12 }}>
        <FileSearchOutlined style={{ color: '#2563EB', fontSize: 15 }} />
        <Text style={{ fontSize: 13, fontWeight: 600, color: '#1E293B' }}>
          {t('extract.title')}
        </Text>
        {!hasData && (
          <Tag style={{ fontSize: 10, marginLeft: 8 }} color="default">{lang === 'en' ? 'No Data' : '无提取结果'}</Tag>
        )}
      </div>

      {/* 合同主体 - 甲方/乙方 */}
      <div style={{ marginBottom: 10 }}>
        <div style={{ display: 'flex', gap: 12 }}>
          <div style={{ flex: 1 }}>
            <Field icon={<UserOutlined />} label={t('extract.partyA')} value={content.partyA} />
          </div>
          <div style={{ flex: 1 }}>
            <Field icon={<UserOutlined />} label={t('extract.partyB')} value={content.partyB} />
          </div>
        </div>
      </div>

      {/* 金额相关 */}
      <div style={{ marginBottom: 10 }}>
        <Row gutter={[8, 8]}>
          <Col span={8}>
            <Field icon={<DollarOutlined />} label={t('extract.totalAmount')} value={content.totalAmount} />
          </Col>
          <Col span={8}>
            <Field label={t('extract.currency')} value={content.currency} />
          </Col>
          <Col span={8}>
            <Field icon={<ClockCircleOutlined />} label={t('extract.paymentTerm')} value={content.paymentTerm} />
          </Col>
        </Row>
      </div>

      {/* 付款比例相关 */}
      <div style={{ marginBottom: 10 }}>
        <Row gutter={[8, 8]}>
          <Col span={8}>
            <Field label={t('extract.advanceRate')} value={content.advanceRate} />
          </Col>
          <Col span={8}>
            <Field label={t('extract.retentionRate')} value={content.retentionRate} />
          </Col>
          <Col span={8}>
            <Field label={t('extract.warrantyPeriod')} value={content.warrantyPeriod} />
          </Col>
        </Row>
      </div>

      {/* 期限相关 */}
      <div style={{ marginBottom: 10 }}>
        <Row gutter={[8, 8]}>
          <Col span={12}>
            <Field label={t('extract.acceptancePeriod')} value={content.acceptancePeriod} />
          </Col>
          <Col span={12}>
            <Field label={t('extract.contractTerm')} value={content.contractTerm} />
          </Col>
        </Row>
      </div>

      {/* 管辖相关 */}
      <Row gutter={[8, 8]}>
        <Col span={12}>
          <Field icon={<BankOutlined />} label={t('extract.jurisdiction')} value={content.jurisdiction} />
        </Col>
        <Col span={12}>
          <Field icon={<SafetyCertificateOutlined />} label={t('extract.governingLaw')} value={content.governingLaw} />
        </Col>
      </Row>
    </Card>
  );
};

export default ContractSummary;
