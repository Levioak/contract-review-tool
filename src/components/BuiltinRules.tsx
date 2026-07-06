import React, { useState, useMemo } from 'react';
import { Modal, Tag, Typography, Space, Input, Collapse } from 'antd';
import { FileTextOutlined, SearchOutlined } from '@ant-design/icons';
import { riskRules } from '../utils/rules';
import { useI18n } from '../i18n';

const { Text } = Typography;

const severityTagColors: Record<string, string> = {
  high: '#F5222D',
  medium: '#FA8C16',
  low: '#1890FF',
};

const categoryColors: Record<string, string> = {
  '付款条款': '#DC2626', '价格条款': '#D97706', '违约条款': '#DC2626',
  '交付验收': '#2563EB', '知识产权': '#7C3AED', '保密条款': '#0891B2',
  '质保条款': '#DB2777', '税务条款': '#D97706', '管辖争议': '#059669',
  '管辖争议(国际)': '#059669', '不可抗力': '#4F46E5', '国际合规': '#BE123C',
  '数据隐私': '#1D4ED8', '跨境税务': '#D97706', '合同管理': '#0D9488',
  '国际贸易': '#4D7C0F', '服务与SLA': '#C2410C',
};

const BuiltinRules: React.FC = () => {
  const { t, lang } = useI18n();
  const [visible, setVisible] = useState(false);
  const [searchText, setSearchText] = useState('');

  // 按类别分组
  const grouped = useMemo(() => {
    const groups: Record<string, typeof riskRules> = {};
    for (const rule of riskRules) {
      if (!groups[rule.category]) groups[rule.category] = [];
      groups[rule.category].push(rule);
    }
    return groups;
  }, []);

  // 搜索过滤
  const filtered = useMemo(() => {
    if (!searchText.trim()) return grouped;
    const q = searchText.toLowerCase();
    const result: Record<string, typeof riskRules> = {};
    for (const [cat, rules] of Object.entries(grouped)) {
      const matched = rules.filter(r =>
        r.title.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        r.keywords.some(kw => kw.toLowerCase().includes(q))
      );
      if (matched.length > 0) result[cat] = matched;
    }
    return result;
  }, [grouped, searchText]);

  const categoryOrder = Object.entries(filtered).sort((a, b) => b[1].length - a[1].length);
  const totalRules = riskRules.length;

  return (
    <>
      <button
        onClick={() => setVisible(true)}
        style={{
          background: 'transparent',
          border: '0.5px solid rgba(255,255,255,0.2)',
          color: 'rgba(255,255,255,0.85)',
          borderRadius: 6,
          padding: '4px 12px',
          fontSize: 12,
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: 4,
          lineHeight: '22px',
          transition: 'all 0.2s',
        }}
        onMouseEnter={e => { (e.target as HTMLButtonElement).style.background = 'rgba(255,255,255,0.1)'; }}
        onMouseLeave={e => { (e.target as HTMLButtonElement).style.background = 'transparent'; }}
      >
        <FileTextOutlined style={{ fontSize: 12 }} />
        {t('builtin.btn')}
        <span style={{
          background: 'rgba(255,255,255,0.15)',
          borderRadius: 8,
          padding: '0 6px',
          fontSize: 10,
          lineHeight: '16px',
          marginLeft: 2,
        }}>
          {totalRules}
        </span>
      </button>

      <Modal
        title={
          <Space>
            <FileTextOutlined />
            <span>{t('builtin.title')}</span>
            <Tag style={{ fontSize: 11 }}>{totalRules} {t('builtin.rules')}</Tag>
          </Space>
        }
        open={visible}
        onCancel={() => setVisible(false)}
        footer={null}
        width={800}
      >
        {/* 搜索 */}
        <div style={{ marginBottom: 16 }}>
          <Input
            prefix={<SearchOutlined style={{ color: '#94A3B8' }} />}
            placeholder={t('builtin.searchPlaceholder')}
            value={searchText}
            onChange={e => setSearchText(e.target.value)}
            allowClear
            size="middle"
          />
        </div>

        <div style={{ maxHeight: 'calc(80vh - 120px)', overflow: 'auto' }}>
          {categoryOrder.map(([cat, rules]) => (
            <div key={cat} style={{ marginBottom: 16 }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                marginBottom: 8,
                padding: '6px 10px',
                background: '#F8FAFC',
                borderRadius: 6,
                border: '0.5px solid #E2E8F0',
              }}>
                <Tag color={categoryColors[cat] || '#999'} style={{ fontSize: 11, padding: '0 8px', lineHeight: '22px', border: 'none' }}>
                  {t('cat.' + cat)}
                </Tag>
                <Text style={{ fontSize: 11, color: '#94A3B8' }}>
                  {rules.length} {t('builtin.rules')}
                </Text>
              </div>

              <Collapse
                ghost
                size="small"
                items={rules.map(rule => ({
                  key: rule.id,
                  label: (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%' }}>
                      <Tag color={severityTagColors[rule.severity]} style={{ fontSize: 10, lineHeight: '18px', padding: '0 6px', border: 'none', flexShrink: 0 }}>
                        {t('severity.' + rule.severity)}
                      </Tag>
                      <Text style={{ fontSize: 13, fontWeight: 500, color: '#1E293B', flex: 1 }}>
                        {rule.id} - {lang === 'en' && rule.titleEn ? rule.titleEn : rule.title}
                      </Text>
                    </div>
                  ),
                  children: (
                    <div style={{ padding: '4px 0 4px 16px' }}>
                      <DetailRow label={t('list.modal.desc')}>{rule.description}</DetailRow>
                      <DetailRow label={t('list.modal.analysis')}>{rule.riskAnalysis}</DetailRow>
                      <DetailRow label={t('list.modal.suggestion')}>{rule.suggestion}</DetailRow>
                      {rule.legalBasis && <DetailRow label={t('list.modal.legal')}>{rule.legalBasis}</DetailRow>}
                      {rule.keywords.length > 0 && (
                        <DetailRow label={t('builtin.keywords')}>
                          {rule.keywords.map(kw => <Tag key={kw} style={{ fontSize: 10, marginBottom: 2 }}>{kw}</Tag>)}
                        </DetailRow>
                      )}
                      {rule.patterns.length > 0 && (
                        <DetailRow label={t('builtin.patterns')}>
                          {rule.patterns.map((p, i) => (
                            <Tag key={i} color="purple" style={{ fontSize: 10, fontFamily: 'monospace', marginBottom: 2 }}>{p.toString().slice(0, 60)}</Tag>
                          ))}
                        </DetailRow>
                      )}
                    </div>
                  ),
                }))}
              />
            </div>
          ))}

          {categoryOrder.length === 0 && (
            <div style={{ textAlign: 'center', padding: 40, color: '#94A3B8' }}>
              {t('builtin.noMatch')}
            </div>
          )}
        </div>
      </Modal>
    </>
  );
};

function DetailRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 8 }}>
      <Text style={{ fontSize: 11, color: '#94A3B8', display: 'block', marginBottom: 2 }}>{label}</Text>
      <div style={{ fontSize: 13, color: '#475569', lineHeight: 1.6 }}>{children}</div>
    </div>
  );
}

export default BuiltinRules;
