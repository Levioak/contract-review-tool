import React from 'react';
import { Row, Col, Card, Progress, Typography, theme } from 'antd';
import { useI18n } from '../i18n';
import type { ReviewSummary } from '../types';
import { getRiskLevelColor } from '../utils/rules';

const { Text } = Typography;

interface RiskOverviewProps {
  summary: ReviewSummary;
}

const RiskOverview: React.FC<RiskOverviewProps> = ({ summary }) => {
  const { t } = useI18n();
  const score = summary.riskScore;
  const scoreColor = getRiskLevelColor(score?.level || 'low');

  const categoryEntries = Object.entries(summary.categoryCount)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 8);
  const maxCategoryCount = Math.max(...categoryEntries.map(([, v]) => v), 1);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Row 1: Risk Score Gauge + Severity Counts */}
      <Row gutter={[16, 16]}>
        {/* 综合评分 — 深色大卡片 */}
        <Col xs={24} md={12}>
          <Card
            styles={{
              body: {
                padding: 24,
                background: 'linear-gradient(135deg, #0A1628 0%, #1E293B 100%)',
                borderRadius: 12,
                height: '100%',
                minHeight: 140,
              },
            }}
            style={{
              borderRadius: 12,
              border: 'none',
              boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
            }}
          >
            {score ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
                <Progress
                  type="circle"
                  percent={score.total}
                  format={() => (
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: 32, fontWeight: 700, color: '#fff', lineHeight: 1.2 }}>
                        {score.total}
                      </div>
                      <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.45)', marginTop: 2 }}>/ 100</div>
                    </div>
                  )}
                  strokeColor={scoreColor}
                  size={96}
                  trailColor="rgba(255,255,255,0.1)"
                />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 22, fontWeight: 700, color: scoreColor, marginBottom: 4, lineHeight: 1.2 }}>
                    {t('score.' + score.level)}
                  </div>
                  <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', marginBottom: 8, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                    {t('overview.score')}
                  </div>
                  <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', lineHeight: 1.6 }}>
                    {score.level === 'critical' && t('score.desc.critical')}
                    {score.level === 'high' && t('score.desc.high')}
                    {score.level === 'moderate' && t('score.desc.moderate')}
                    {score.level === 'low' && t('score.desc.low')}
                  </div>
                </div>
              </div>
            ) : (
              <Text style={{ color: 'rgba(255,255,255,0.6)', fontSize: 14 }}>{t('overview.score')}</Text>
            )}
          </Card>
        </Col>

        {/* 三个风险等级卡片 */}
        <Col xs={8} md={4}>
          <SeverityCard count={summary.highCount} label={t('overview.high')} borderColor="#DC2626" bgColor="#FEF2F2" textColor="#DC2626" />
        </Col>
        <Col xs={8} md={4}>
          <SeverityCard count={summary.mediumCount} label={t('overview.medium')} borderColor="#F59E0B" bgColor="#FFFBEB" textColor="#D97706" />
        </Col>
        <Col xs={8} md={4}>
          <SeverityCard count={summary.lowCount} label={t('overview.low')} borderColor="#10B981" bgColor="#ECFDF5" textColor="#059669" />
        </Col>
      </Row>

      {/* Row 2: 类别分布横向条形图 */}
      {categoryEntries.length > 0 && (
        <Card
          styles={{
            body: { padding: '16px 24px' },
          }}
          style={{
            borderRadius: 12,
            border: 'none',
            boxShadow: '0 1px 3px rgba(0,0,0,0.04), 0 1px 2px rgba(0,0,0,0.02)',
          }}
        >
          <div style={{ fontSize: 12, fontWeight: 600, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 14 }}>
            {t('chart.category')}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
            {categoryEntries.map(([cat, count], idx) => (
              <div key={cat} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <Text
                  style={{
                    width: 88,
                    fontSize: 12,
                    color: '#475569',
                    flexShrink: 0,
                    textAlign: 'right',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                  title={t('cat.' + cat)}
                >
                  {t('cat.' + cat)}
                </Text>
                <div style={{ flex: 1, height: 6, background: '#F1F5F9', borderRadius: 3, overflow: 'hidden', position: 'relative' }}>
                  <div
                    style={{
                      height: '100%',
                      width: `${(count / maxCategoryCount) * 100}%`,
                      borderRadius: 3,
                      background: 'linear-gradient(90deg, #60A5FA, #2563EB)',
                      transition: 'width 0.8s cubic-bezier(0.16, 1, 0.3, 1)',
                    }}
                  />
                </div>
                <Text style={{ fontSize: 12, fontWeight: 600, color: '#1E293B', width: 20, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
                  {count}
                </Text>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
};

function SeverityCard({ count, label, borderColor, bgColor, textColor }: {
  count: number; label: string; borderColor: string; bgColor: string; textColor: string;
}) {
  return (
    <Card
      styles={{
        body: { padding: '20px 12px', background: bgColor, borderRadius: 12 },
      }}
      style={{
        borderRadius: 12,
        border: 'none',
        boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
        height: '100%',
        borderLeft: `4px solid ${borderColor}`,
        transition: 'transform 0.2s ease, box-shadow 0.2s ease',
      }}
      className="severity-card"
    >
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 30, fontWeight: 700, color: textColor, lineHeight: 1.2, fontVariantNumeric: 'tabular-nums' }}>
          {count}
        </div>
        <div style={{ fontSize: 12, color: '#64748B', marginTop: 4 }}>{label}</div>
      </div>
    </Card>
  );
}

export default RiskOverview;
