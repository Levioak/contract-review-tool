import React from 'react';
import { Typography, Tag, Space } from 'antd';
import { SafetyCertificateOutlined, FileTextOutlined, BulbOutlined, BookOutlined } from '@ant-design/icons';
import { riskRules } from '../utils/rules';
import { useI18n } from '../i18n';

const { Text } = Typography;

/** 类别颜色（复用 RuleManager 中的配置） */
const categoryColors: Record<string, string> = {
  '付款条款': '#F5222D',
  '价格条款': '#FA8C16',
  '违约条款': '#F5222D',
  '交付验收': '#1890FF',
  '知识产权': '#722ED1',
  '保密条款': '#13C2C2',
  '质保条款': '#EB2F96',
  '税务条款': '#FA8C16',
  '管辖争议': '#2FC25B',
  '管辖争议(国际)': '#2FC25B',
  '不可抗力': '#3436C7',
  '国际合规': '#CF1322',
  '数据隐私': '#1D39C4',
  '跨境税务': '#FA8C16',
  '合同管理': '#08979C',
  '国际贸易': '#389E0D',
  '服务与SLA': '#D4380D',
};

interface InputAssistantProps {
  onLoadExample: (type: 'cn' | 'intl') => void;
  ruleModeText: string;
}

const InputAssistant: React.FC<InputAssistantProps> = ({ onLoadExample, ruleModeText }) => {
  const { t } = useI18n();

  // 按类别统计规则数 (top 8)
  const categoryCounts = Object.entries(
    riskRules.reduce<Record<string, number>>((acc, r) => {
      acc[r.category] = (acc[r.category] || 0) + 1;
      return acc;
    }, {})
  ).sort((a, b) => b[1] - a[1]).slice(0, 8);

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* 快捷示例 */}
      <div style={{
        background: '#fff',
        borderRadius: 12,
        padding: 20,
        boxShadow: '0 1px 3px rgba(0,0,0,0.04), 0 1px 2px rgba(0,0,0,0.02)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
          <BookOutlined style={{ color: '#2563EB', fontSize: 14 }} />
          <Text style={{ fontSize: 13, fontWeight: 500, color: '#1E293B' }}>
            {t('input.example.cn').replace('填入示例合同（', '').replace('）', '') || '快捷示例'}
          </Text>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <div
            onClick={() => onLoadExample('cn')}
            style={{
              flex: 1, padding: '12px 14px', borderRadius: 8, cursor: 'pointer',
              background: '#EFF6FF', border: '1px solid #BFDBFE',
              transition: 'all 0.2s',
            }}
            onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.background = '#DBEAFE'; (e.currentTarget as HTMLDivElement).style.borderColor = '#60A5FA'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.background = '#EFF6FF'; (e.currentTarget as HTMLDivElement).style.borderColor = '#BFDBFE'; }}
          >
            <Text style={{ fontSize: 14, color: '#1E40AF', fontWeight: 500, display: 'block' }}>国内采购合同</Text>
            <Text style={{ fontSize: 11, color: '#6B7280', display: 'block', marginTop: 2 }}>覆盖付款、违约、质保等典型条款</Text>
          </div>
          <div
            onClick={() => onLoadExample('intl')}
            style={{
              flex: 1, padding: '12px 14px', borderRadius: 8, cursor: 'pointer',
              background: '#F0FDF4', border: '1px solid #BBF7D0',
              transition: 'all 0.2s',
            }}
            onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.background = '#DCFCE7'; (e.currentTarget as HTMLDivElement).style.borderColor = '#4ADE80'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.background = '#F0FDF4'; (e.currentTarget as HTMLDivElement).style.borderColor = '#BBF7D0'; }}
          >
            <Text style={{ fontSize: 14, color: '#166534', fontWeight: 500, display: 'block' }}>国际SaaS协议</Text>
            <Text style={{ fontSize: 11, color: '#6B7280', display: 'block', marginTop: 2 }}>覆盖数据跨境、AI监管、SLA等场景</Text>
          </div>
        </div>
      </div>

      {/* 规则概览 */}
      <div style={{
        background: '#fff',
        borderRadius: 12,
        padding: 20,
        boxShadow: '0 1px 3px rgba(0,0,0,0.04), 0 1px 2px rgba(0,0,0,0.02)',
        flex: 1,
        minHeight: 0,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
          <SafetyCertificateOutlined style={{ color: '#2563EB', fontSize: 14 }} />
          <Text style={{ fontSize: 13, fontWeight: 500, color: '#1E293B' }}>
            {t('rule.manage') || '规则概览'} ({riskRules.length}条)
          </Text>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {categoryCounts.map(([cat, count]) => (
            <Tag key={cat} color={categoryColors[cat] || '#999'} style={{ fontSize: 11, padding: '2px 8px', borderRadius: 4 }}>
              {t('cat.' + cat) || cat} {count}
            </Tag>
          ))}
        </div>
        <div style={{ marginTop: 12, fontSize: 11, color: '#94A3B8', lineHeight: 1.6 }}>
          {ruleModeText}
        </div>
      </div>

      {/* 使用提示 */}
      <div style={{
        background: '#FFFBEB',
        borderRadius: 12,
        padding: '12px 16px',
        border: '1px solid #FDE68A',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
          <BulbOutlined style={{ color: '#D97706', fontSize: 12 }} />
          <Text style={{ fontSize: 11, fontWeight: 500, color: '#92400E' }}>{t('guide.trigger') || '使用提示'}</Text>
        </div>
        <Text style={{ fontSize: 11, color: '#A16207', lineHeight: 1.6 }}>
          支持粘贴合同文本或上传 .txt/.docx/.pdf 文件。所有数据在浏览器本地处理，不会上传至任何服务器。
        </Text>
      </div>
    </div>
  );
};

export default InputAssistant;
