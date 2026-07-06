import React, { useState } from 'react';
import { Table, Tag, Typography, Space, Modal } from 'antd';
import {
  CloseCircleFilled,
  WarningFilled,
  InfoCircleFilled,
  FileTextOutlined,
  AlertOutlined,
  BulbOutlined,
  BankOutlined,
  FileSearchOutlined,
  SafetyOutlined,
} from '@ant-design/icons';
import type { RiskFinding } from '../types';
import { useI18n } from '../i18n';
import { ruleEn } from '../utils/i18n-rules';

const { Text } = Typography;

const categoryColors: Record<string, string> = {
  '付款条款': '#DC2626',
  '价格条款': '#D97706',
  '违约条款': '#DC2626',
  '交付验收': '#2563EB',
  '知识产权': '#7C3AED',
  '保密条款': '#0891B2',
  '质保条款': '#DB2777',
  '税务条款': '#D97706',
  '管辖争议': '#059669',
  '管辖争议(国际)': '#059669',
  '不可抗力': '#4F46E5',
  '国际合规': '#BE123C',
  '数据隐私': '#1D4ED8',
  '跨境税务': '#D97706',
  '合同管理': '#0D9488',
  '国际贸易': '#4D7C0F',
  '服务与SLA': '#C2410C',
};

const categoryIcons: Record<string, string> = {
  '付款条款': '💰', '价格条款': '🏷️', '违约条款': '⚖️', '交付验收': '📦',
  '知识产权': '©️', '保密条款': '🔒', '质保条款': '🛡️', '税务条款': '🧾',
  '管辖争议': '🏛️', '不可抗力': '🌪️', '国际合规': '🌐', '数据隐私': '👤',
  '跨境税务': '💱', '合同管理': '📋', '国际贸易': '🚢', '服务与SLA': '📊',
  '管辖争议(国际)': '🏛️',
};

interface RiskListProps {
  findings: RiskFinding[];
  onFindingClick?: (finding: RiskFinding) => void;
}

const RiskList: React.FC<RiskListProps> = ({ findings, onFindingClick }) => {
  const { t, lang } = useI18n();
  const [detailVisible, setDetailVisible] = useState(false);
  const [selectedFinding, setSelectedFinding] = useState<RiskFinding | null>(null);

  const showDetail = (finding: RiskFinding) => {
    setSelectedFinding(finding);
    setDetailVisible(true);
  };

  const columns = [
    {
      title: '#',
      dataIndex: 'index',
      key: 'index',
      width: 44,
      render: (_: unknown, __: unknown, idx: number) => (
        <Text style={{ color: '#94A3B8', fontSize: 12, fontVariantNumeric: 'tabular-nums' }}>
          {String(idx + 1).padStart(2, '0')}
        </Text>
      ),
    },
    {
      title: t('list.column.category'),
      dataIndex: 'category',
      key: 'category',
      width: 120,
      render: (cat: string) => (
        <Tag color={categoryColors[cat] || '#94A3B8'} style={{ borderRadius: 4, fontSize: 11, padding: '0 6px', lineHeight: '22px', border: 'none' }}>
          {categoryIcons[cat] || '📌'} {t('cat.' + cat)}
        </Tag>
      ),
      filters: Array.from(new Set(findings.map(f => f.category))).map(cat => ({
        text: t('cat.' + cat),
        value: cat,
      })),
      onFilter: (value: unknown, record: RiskFinding) => record.category === value,
    },
    {
      title: t('list.column.severity'),
      dataIndex: 'severity',
      key: 'severity',
      width: 80,
      render: (severity: RiskFinding['severity']) => {
        const config = {
          high: { color: '#DC2626' as const, icon: <CloseCircleFilled /> },
          medium: { color: '#D97706' as const, icon: <WarningFilled /> },
          low: { color: '#2563EB' as const, icon: <InfoCircleFilled /> },
        };
        const c = config[severity];
        return (
          <Tag color={c.color} icon={c.icon} style={{ borderRadius: 4, fontSize: 11, padding: '0 6px', lineHeight: '22px', border: 'none' }}>
            {t('severity.' + severity)}
          </Tag>
        );
      },
      filters: [
        { text: t('severity.high'), value: 'high' },
        { text: t('severity.medium'), value: 'medium' },
        { text: t('severity.low'), value: 'low' },
      ],
      onFilter: (value: unknown, record: RiskFinding) => record.severity === value,
    },
    {
      title: t('list.column.title'),
      dataIndex: 'title',
      key: 'title',
      width: 220,
      ellipsis: true,
      render: (_: string, record: RiskFinding) => (
        <Text strong style={{ fontSize: 13, color: '#1E293B' }}>
          {lang === 'en' && record.titleEn ? record.titleEn : record.title}
        </Text>
      ),
    },
    {
      title: t('list.column.desc'),
      dataIndex: 'description',
      key: 'description',
      ellipsis: true,
      render: (desc: string, record: RiskFinding) => (
        <Text ellipsis style={{ fontSize: 13, color: '#64748B' }}>
          {lang === 'en' ? (ruleEn[record.ruleId]?.desc || desc) : desc}
        </Text>
      ),
    },
    {
      title: t('list.column.action'),
      key: 'action',
      width: 110,
      render: (_: unknown, record: RiskFinding) => (
        <a onClick={(e) => { e.stopPropagation(); showDetail(record); }} style={{ fontSize: 13 }}>
          {t('list.detail')}
        </a>
      ),
    },
  ];

  return (
    <div>
      <div style={{ marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
        <FileTextOutlined style={{ color: '#2563EB', fontSize: 16 }} />
        <Text style={{ fontSize: 14, fontWeight: 600, color: '#1E293B' }}>
          {t('list.title', { n: findings.length })}
        </Text>
      </div>

      {findings.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 40, background: '#F8FAFC', borderRadius: 12, border: '1px dashed #E2E8F0' }}>
          <SafetyOutlined style={{ fontSize: 48, color: '#10B981', marginBottom: 16 }} />
          <div style={{ fontSize: 16, fontWeight: 600, color: '#1E293B', marginBottom: 8 }}>{t('list.empty.title')}</div>
          <div style={{ fontSize: 13, color: '#64748B' }}>{t('list.empty.desc')}</div>
        </div>
      ) : (
        <Table
          dataSource={findings}
          columns={columns}
          rowKey={(record) => record.ruleId}
          onRow={(record) => ({
            onClick: () => onFindingClick?.(record),
            style: { cursor: 'pointer' },
          })}
          pagination={findings.length > 20 ? { pageSize: 20, showSizeChanger: true, showTotal: (total) => `${total} ${t('chart.items')}` } : false}
          size="middle"
          rowClassName={(record) =>
            record.severity === 'high' ? 'risk-row-high' : record.severity === 'medium' ? 'risk-row-medium' : ''
          }
          scroll={{ x: 700 }}
        />
      )}

      {/* 详情弹窗 */}
      <Modal
        title={
          selectedFinding ? (
            <Space>
              <Tag color={categoryColors[selectedFinding.category] || '#999'} style={{ borderRadius: 4, border: 'none' }}>
                {t('cat.' + selectedFinding.category)}
              </Tag>
              <Text strong>
                {lang === 'en' && selectedFinding.titleEn ? selectedFinding.titleEn : selectedFinding.title}
              </Text>
            </Space>
          ) : ''
        }
        open={detailVisible}
        onCancel={() => setDetailVisible(false)}
        footer={null}
        width={700}
        destroyOnClose
      >
        {selectedFinding && (
          <div style={{ marginTop: 16 }}>
            <div style={{ marginBottom: 16 }}>
              <Text style={{ fontSize: 12, color: '#64748B' }}>{t('list.modal.severity')}</Text>
              <br />
              <Tag
                color={selectedFinding.severity === 'high' ? '#DC2626' : selectedFinding.severity === 'medium' ? '#D97706' : '#2563EB'}
                style={{ marginTop: 4, borderRadius: 4, border: 'none' }}
              >
                {t('severity.' + selectedFinding.severity)}
              </Tag>
            </div>

            <DetailSection
              icon={<FileSearchOutlined style={{ color: '#3B82F6', fontSize: 14 }} />}
              label={t('list.modal.desc')}
              bgColor="#F8FAFC"
            >
              {lang === 'en' ? (ruleEn[selectedFinding.ruleId]?.desc || selectedFinding.description) : selectedFinding.description}
            </DetailSection>

            <DetailSection
              icon={<AlertOutlined style={{ color: '#EF4444', fontSize: 14 }} />}
              label={t('list.modal.analysis')}
              bgColor="#FEF2F2"
              textColor="#B91C1C"
            >
              {lang === 'en' ? (ruleEn[selectedFinding.ruleId]?.analysis || selectedFinding.riskAnalysis) : selectedFinding.riskAnalysis}
            </DetailSection>

            <DetailSection
              icon={<BulbOutlined style={{ color: '#10B981', fontSize: 14 }} />}
              label={t('list.modal.suggestion')}
              bgColor="#F0FDF4"
              textColor="#166534"
            >
              {lang === 'en' ? (ruleEn[selectedFinding.ruleId]?.suggestion || selectedFinding.suggestion) : selectedFinding.suggestion}
            </DetailSection>

            {(selectedFinding.legalBasis || selectedFinding.legalBasisEn) && (
              <DetailSection
                icon={<BankOutlined style={{ color: '#6366F1', fontSize: 14 }} />}
                label={t('list.modal.legal')}
                bgColor="#EEF2FF"
                textColor="#4338CA"
              >
                {lang === 'en' ? (ruleEn[selectedFinding.ruleId]?.legal || selectedFinding.legalBasis) : selectedFinding.legalBasis}
              </DetailSection>
            )}

            <DetailSection
              icon={<SafetyOutlined style={{ color: '#64748B', fontSize: 14 }} />}
              label={t('list.modal.matched')}
              bgColor="#FAFAFA"
              textColor="#475569"
            >
              <div style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace', fontSize: 12, lineHeight: 1.6, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                {selectedFinding.matchedText}
              </div>
            </DetailSection>
          </div>
        )}
      </Modal>

      <style>{`
        .risk-row-high {
          border-left: 3px solid #DC2626;
          background-color: #FFFCFC !important;
        }
        .risk-row-medium {
          border-left: 3px solid #F59E0B;
          background-color: #FFFCF5 !important;
        }
        .risk-row-high:hover td {
          background-color: #FEF2F2 !important;
        }
        .risk-row-medium:hover td {
          background-color: #FFFBEB !important;
        }
        /* Ant Design table overrides */
        .ant-table-wrapper .ant-table-thead > tr > th {
          background: #F8FAFC !important;
          font-size: 12px !important;
          color: #64748B !important;
          font-weight: 600 !important;
          border-bottom: 1px solid #E2E8F0 !important;
          padding: 10px 12px !important;
        }
        .ant-table-wrapper .ant-table-tbody > tr > td {
          padding: 10px 12px !important;
          border-bottom: 1px solid #F1F5F9 !important;
        }
        .ant-table-wrapper {
          border-radius: 12px !important;
          overflow: hidden;
          border: 1px solid #F1F5F9;
        }
      `}</style>
    </div>
  );
};

function DetailSection({ icon, label, children, bgColor, textColor }: {
  icon: React.ReactNode; label: string; children: React.ReactNode; bgColor: string; textColor?: string;
}) {
  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
        {icon}
        <Text style={{ fontSize: 12, color: '#64748B', fontWeight: 500 }}>{label}</Text>
      </div>
      <div style={{
        background: bgColor,
        padding: '10px 14px',
        borderRadius: 8,
        fontSize: 13,
        lineHeight: 1.7,
        color: textColor || '#1E293B',
      }}>
        {children}
      </div>
    </div>
  );
}

export default RiskList;
