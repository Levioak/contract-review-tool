import React from 'react';
import { Row, Col, Typography } from 'antd';
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Legend,
  ResponsiveContainer,
} from 'recharts';
import type { RiskFinding, ReviewSummary, RiskSeverity } from '../types';
import { getRiskColor } from '../utils/rules';
import { useI18n } from '../i18n';

const { Text } = Typography;

interface RiskChartProps {
  findings: RiskFinding[];
  summary: ReviewSummary;
}

const CHART_COLORS = ['#2563EB', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4', '#6366F1', '#EC4899'];

const SEVERITY_COLORS: Record<string, string> = {
  high: '#EF4444',
  medium: '#F59E0B',
  low: '#3B82F6',
};

const SORT_ORDER: Record<RiskSeverity, number> = { high: 0, medium: 1, low: 2 };

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ name: string; value: number; }>;
  label?: string;
  itemsLabel?: string;
}

const CustomPieTooltip: React.FC<CustomTooltipProps> = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: '#fff', borderRadius: 8, padding: '8px 12px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', border: '1px solid #E2E8F0', fontSize: 13 }}>
      <Text style={{ color: '#1E293B', fontWeight: 600 }}>{payload[0].name}</Text>
      <div style={{ color: '#64748B', marginTop: 2 }}>{payload[0].value} 项</div>
    </div>
  );
};

const CustomBarTooltip: React.FC<CustomTooltipProps> = ({ active, payload, itemsLabel }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: '#fff', borderRadius: 8, padding: '8px 12px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', border: '1px solid #E2E8F0', fontSize: 13 }}>
      <Text style={{ color: '#1E293B', fontWeight: 600 }}>{payload[0].name}</Text>
      <div style={{ color: '#64748B', marginTop: 2 }}>{payload[0].value} 项</div>
    </div>
  );
};

const RiskChart: React.FC<RiskChartProps> = ({ findings, summary }) => {
  const { t } = useI18n();

  if (findings.length === 0) return null;

  const categoryData = Object.entries(summary.categoryCount)
    .map(([name, value]) => ({ name, value, label: t('cat.' + name) }))
    .sort((a, b) => b.value - a.value);

  const severityData = [
    { name: t('severity.high'), value: summary.highCount, color: getRiskColor('high') },
    { name: t('severity.medium'), value: summary.mediumCount, color: getRiskColor('medium') },
    { name: t('severity.low'), value: summary.lowCount, color: getRiskColor('low') },
  ].filter(d => d.value > 0);

  const radarData = categoryData.slice(0, 6);
  const radarMax = Math.max(...radarData.map(d => d.value), 3);

  // Stacked bar: severity breakdown per top category
  const topStackedCategories = categoryData.slice(0, 5);
  const stackedData = topStackedCategories.map(d => {
    const catFindings = findings.filter(f => f.category === d.name);
    return {
      name: t('cat.' + d.name),
      high: catFindings.filter(f => f.severity === 'high').length,
      medium: catFindings.filter(f => f.severity === 'medium').length,
      low: catFindings.filter(f => f.severity === 'low').length,
    };
  });

  const chartCardStyle: React.CSSProperties = {
    background: '#fff',
    borderRadius: 12,
    padding: '16px 0 8px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.04), 0 1px 2px rgba(0,0,0,0.02)',
    height: '100%',
  };

  const chartTitle: React.CSSProperties = {
    textAlign: 'center',
    fontSize: 13,
    fontWeight: 600,
    color: '#475569',
    marginBottom: 8,
    letterSpacing: '0.02em',
  };

  return (
    <Row gutter={[16, 16]}>
      {/* Row 1: Pie chart + Severity bar chart */}
      <Col xs={24} md={12}>
        <div style={chartCardStyle}>
          <div style={chartTitle}>{t('chart.category')}</div>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={categoryData}
                cx="50%"
                cy="52%"
                innerRadius={60}
                outerRadius={100}
                dataKey="value"
                nameKey="label"
                paddingAngle={2}
                strokeWidth={0}
                label={(entry: any) =>
                  `${entry.label} ${(entry.percent * 100).toFixed(0)}%`
                }
                labelLine={{ stroke: '#CBD5E1', strokeWidth: 1 }}
              >
                {categoryData.map((_, idx) => (
                  <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip content={<CustomPieTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </Col>

      <Col xs={24} md={12}>
        <div style={chartCardStyle}>
          <div style={chartTitle}>{t('chart.severity')}</div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={severityData} margin={{ top: 10, right: 20, left: 10, bottom: 10 }} barCategoryGap="30%">
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={{ stroke: '#E2E8F0' }} tickLine={false} />
              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 12, fill: '#94A3B8' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<CustomBarTooltip itemsLabel={t('chart.items')} />} cursor={{ fill: 'rgba(0,0,0,0.04)' }} />
              <Bar dataKey="value" radius={[6, 6, 0, 0]} maxBarSize={60}>
                {severityData.map((entry, idx) => (
                  <Cell key={idx} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Col>

      {/* Row 2: Radar chart + Stacked bar chart */}
      <Col xs={24} md={12}>
        <div style={chartCardStyle}>
          <div style={chartTitle}>{t('chart.radar')}</div>
          <ResponsiveContainer width="100%" height={300}>
            <RadarChart data={radarData} cx="50%" cy="52%" outerRadius="68%">
              <PolarGrid stroke="#E2E8F0" />
              <PolarAngleAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748B' }} />
              <PolarRadiusAxis angle={90} domain={[0, radarMax]} tick={false} axisLine={false} />
              <Radar
                name={t('chart.riskCount')}
                dataKey="value"
                stroke="#2563EB"
                fill="#2563EB"
                fillOpacity={0.15}
                strokeWidth={2}
                dot={{ r: 2, fill: '#2563EB', strokeWidth: 0 }}
              />
              <Legend
                wrapperStyle={{ fontSize: 12, color: '#64748B' }}
                iconType="circle"
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </Col>

      <Col xs={24} md={12}>
        <div style={chartCardStyle}>
          <div style={chartTitle}>{t('chart.stacked')}</div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={stackedData} margin={{ top: 10, right: 20, left: 10, bottom: 10 }} layout="vertical" barCategoryGap="25%">
              <XAxis type="number" tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} allowDecimals={false} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: '#475569' }} axisLine={false} tickLine={false} width={100} />
              <Tooltip content={<CustomBarTooltip />} cursor={{ fill: 'rgba(0,0,0,0.04)' }} />
              <Bar dataKey="high" stackId="a" fill={SEVERITY_COLORS.high} name={t('severity.high')} radius={[0, 0, 0, 0]} />
              <Bar dataKey="medium" stackId="a" fill={SEVERITY_COLORS.medium} name={t('severity.medium')} />
              <Bar dataKey="low" stackId="a" fill={SEVERITY_COLORS.low} name={t('severity.low')} radius={[0, 4, 4, 0]} />
              <Legend
                wrapperStyle={{ fontSize: 12, color: '#64748B' }}
                iconType="circle"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Col>
    </Row>
  );
};

export default RiskChart;
