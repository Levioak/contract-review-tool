import React, { useState, useMemo, useCallback } from 'react';
import {
  Button, Upload, Radio, Checkbox, Tag, Space, Typography,
  Divider, message as antMsg, Empty, Popconfirm, Alert, Tooltip,
  Form, Input, Select, Modal,
} from 'antd';
import {
  UploadOutlined, DownloadOutlined, DeleteOutlined,
  FileTextOutlined, ClearOutlined, SettingOutlined,
} from '@ant-design/icons';
import type { RcFile } from 'antd/es/upload/interface';
import type { RiskRule, RuleSelectionMode } from '../types';
import { riskRules } from '../utils/rules';
import { parseExcelToRules, parseJsonToRules, downloadRuleTemplate } from '../utils/ruleLoader';
import { useI18n } from '../i18n';

const { Text } = Typography;

/** 内置规则的类别颜色 */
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

const severityColors: Record<string, string> = {
  high: '#F5222D',
  medium: '#FA8C16',
  low: '#1890FF',
};

interface RuleDashboardProps {
  uploadedRules: RiskRule[];
  setUploadedRules: (rules: RiskRule[]) => void;
  mode: RuleSelectionMode;
  setMode: (mode: RuleSelectionMode) => void;
  selectedCategories: string[];
  setSelectedCategories: (cats: string[]) => void;
  onOpenFullManager?: () => void;
}

const RuleDashboard: React.FC<RuleDashboardProps> = ({
  uploadedRules,
  setUploadedRules,
  mode,
  setMode,
  selectedCategories,
  setSelectedCategories,
  onOpenFullManager,
}) => {
  const { t } = useI18n();
  const [importing, setImporting] = useState(false);
  const [addRuleVisible, setAddRuleVisible] = useState(false);
  const [addRuleForm] = Form.useForm();
  const allCategories = Object.keys(categoryColors);

  // 按类别分组的内置规则
  const builtinByCategory = useMemo(() => {
    const map: Record<string, RiskRule[]> = {};
    for (const rule of riskRules) {
      if (!map[rule.category]) map[rule.category] = [];
      map[rule.category].push(rule);
    }
    return map;
  }, []);

  const categoryList = useMemo(() =>
    Object.entries(builtinByCategory)
      .map(([cat, rules]) => ({ cat, count: rules.length }))
      .sort((a, b) => b.count - a.count),
    [builtinByCategory]
  );

  const totalBuiltin = useMemo(() => riskRules.length, []);
  const allCategoriesSelected = selectedCategories.length === 0;

  const toggleCategory = (cat: string) => {
    if (allCategoriesSelected) {
      const others = categoryList.filter(c => c.cat !== cat).map(c => c.cat);
      setSelectedCategories(others);
    } else {
      if (selectedCategories.includes(cat)) {
        const updated = selectedCategories.filter(c => c !== cat);
        setSelectedCategories(updated.length === 0 ? categoryList.map(c => c.cat) : updated);
      } else {
        const updated = [...selectedCategories, cat];
        setSelectedCategories(updated.length >= categoryList.length ? [] : updated);
      }
    }
  };

  const selectedBuiltinCount = useMemo(() => {
    if (allCategoriesSelected) return totalBuiltin;
    return selectedCategories.reduce((sum, cat) => sum + (builtinByCategory[cat]?.length || 0), 0);
  }, [allCategoriesSelected, selectedCategories, builtinByCategory, totalBuiltin]);

  const handleImport = useCallback(async (file: RcFile): Promise<false> => {
    setImporting(true);
    try {
      const ext = file.name.split('.').pop()?.toLowerCase();
      let rules: RiskRule[];
      if (ext === 'json') {
        const text = await file.text();
        rules = parseJsonToRules(text);
      } else if (ext === 'xlsx' || ext === 'xls') {
        const buffer = await file.arrayBuffer();
        rules = parseExcelToRules(buffer);
      } else {
        antMsg.error(t('rule.import.formatError'));
        return false;
      }
      if (rules.length === 0) {
        antMsg.warning(t('rule.import.empty'));
        return false;
      }
      setUploadedRules(rules);
      antMsg.success(t('rule.import.success', { n: rules.length }));
      setMode('all');
    } catch (err) {
      antMsg.error(err instanceof Error ? err.message : t('rule.import.failed'));
    } finally {
      setImporting(false);
    }
    return false;
  }, [setUploadedRules, setMode, t]);

  const handleRemoveRule = (ruleId: string) => {
    const updated = uploadedRules.filter(r => r.id !== ruleId);
    setUploadedRules(updated);
  };

  const handleRemoveAllCustom = () => {
    setUploadedRules([]);
    if (mode === 'custom') setMode('builtin');
    antMsg.success(t('rule.customCleared'));
  };

  const effectiveCount = selectedBuiltinCount + uploadedRules.length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14, height: '100%' }}>
      {/* 标题行 */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <SettingOutlined style={{ color: '#2563EB', fontSize: 14 }} />
          <Text style={{ fontSize: 13, fontWeight: 500, color: '#1E293B' }}>{t('rule.manage')}</Text>
        </div>
        {onOpenFullManager && (
          <Button size="small" type="link" onClick={onOpenFullManager}>
            {t('rule.manage')} »
          </Button>
        )}
      </div>

      {/* 模式选择 */}
      <div>
        <Radio.Group
          value={mode}
          onChange={(e) => setMode(e.target.value)}
          optionType="button"
          buttonStyle="solid"
          size="small"
        >
          <Radio value="builtin">{t('rule.mode.builtin')}</Radio>
          <Radio value="custom">{t('rule.mode.custom')}</Radio>
          <Radio value="all">{t('rule.mode.all')}</Radio>
        </Radio.Group>
      </div>

      {/* 内置规则类别筛选 */}
      {(mode === 'builtin' || mode === 'all') && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <Text style={{ fontSize: 12, color: '#64748B' }}>
              {t('rule.builtin.title')} ({selectedBuiltinCount}/{totalBuiltin})
            </Text>
            <Space size={0}>
              <Button size="small" type="link" onClick={() => setSelectedCategories([])} style={{ fontSize: 11, padding: '0 4px' }}>
                {t('rule.selectAll')}
              </Button>
              {!allCategoriesSelected && (
                <Button size="small" type="link" danger onClick={() => setSelectedCategories(categoryList.map(c => c.cat))} style={{ fontSize: 11, padding: '0 4px' }}>
                  {t('rule.deselectAll')}
                </Button>
              )}
            </Space>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, maxHeight: 150, overflow: 'auto' }}>
            {categoryList.slice(0, 12).map(({ cat, count }) => {
              const checked = allCategoriesSelected || selectedCategories.includes(cat);
              return (
                <Checkbox
                  key={cat}
                  checked={checked}
                  onChange={() => toggleCategory(cat)}
                  style={{ lineHeight: '24px', fontSize: 12 }}
                >
                  <Tag color={categoryColors[cat] || '#999'} style={{ fontSize: 10, lineHeight: '18px', padding: '0 6px' }}>
                    {t('cat.' + cat)} {count}
                  </Tag>
                </Checkbox>
              );
            })}
          </div>
        </div>
      )}

      <Divider style={{ margin: '4px 0' }} />

      {/* 自定义规则区域 */}
      <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <Text style={{ fontSize: 12, fontWeight: 500, color: '#475569' }}>
            {t('rule.custom.title')} ({uploadedRules.length})
          </Text>
          <Space size={4}>
            <Button size="small" icon={<FileTextOutlined />} onClick={() => setAddRuleVisible(true)} style={{ fontSize: 11, height: 24 }}>
              {t('rule.add')}
            </Button>
            <Button size="small" icon={<DownloadOutlined />} onClick={downloadRuleTemplate} style={{ fontSize: 11, height: 24 }}>
              {t('rule.downloadTemplate')}
            </Button>
            <Upload
              accept=".xlsx,.xls,.json"
              showUploadList={false}
              beforeUpload={handleImport as any}
              disabled={importing}
            >
              <Button size="small" type="primary" ghost icon={<UploadOutlined />} loading={importing} style={{ fontSize: 11, height: 24 }}>
                {t('rule.importRules')}
              </Button>
            </Upload>
            {uploadedRules.length > 0 && (
              <Popconfirm title={t('rule.clearConfirm')} onConfirm={handleRemoveAllCustom} okText={t('rule.confirm')} cancelText={t('rule.cancel')}>
                <Button size="small" danger icon={<ClearOutlined />} style={{ height: 24 }} />
              </Popconfirm>
            )}
          </Space>
        </div>

        {uploadedRules.length === 0 ? (
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description={<Text type="secondary" style={{ fontSize: 12 }}>{t('rule.custom.empty')}</Text>}
            />
          </div>
        ) : (
          <div style={{ flex: 1, overflow: 'auto', border: '1px solid #F0F0F0', borderRadius: 6, maxHeight: 180 }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
              <thead>
                <tr style={{ background: '#FAFAFA', borderBottom: '1px solid #F0F0F0' }}>
                  <th style={{ padding: '4px 6px', textAlign: 'left', width: 30 }}>#</th>
                  <th style={{ padding: '4px 6px', textAlign: 'left', width: 36 }}>{t('rule.table.severity')}</th>
                  <th style={{ padding: '4px 6px', textAlign: 'left', minWidth: 80 }}>{t('rule.table.title')}</th>
                  <th style={{ padding: '4px 6px', textAlign: 'center', width: 36 }}>{t('rule.table.action')}</th>
                </tr>
              </thead>
              <tbody>
                {uploadedRules.map((rule, idx) => (
                  <tr key={rule.id} style={{ borderBottom: '1px solid #F0F0F0' }}>
                    <td style={{ padding: '3px 6px', color: '#999' }}>{idx + 1}</td>
                    <td style={{ padding: '3px 6px' }}>
                      <Tag color={severityColors[rule.severity] || '#999'} style={{ fontSize: 10, lineHeight: '16px', padding: '0 4px' }}>
                        {t('severity.' + rule.severity)}
                      </Tag>
                    </td>
                    <td style={{ padding: '3px 6px' }}>
                      <Text ellipsis style={{ maxWidth: 100, display: 'inline-block', fontSize: 12 }}>{rule.title}</Text>
                    </td>
                    <td style={{ padding: '3px 6px', textAlign: 'center' }}>
                      <Popconfirm title={t('rule.deleteConfirm')} onConfirm={() => handleRemoveRule(rule.id)} okText={t('rule.confirm')} cancelText={t('rule.cancel')}>
                        <Button size="small" type="text" danger icon={<DeleteOutlined />} style={{ height: 20, width: 20 }} />
                      </Popconfirm>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Alert
        type="info"
        message={t('rule.summary', { n: effectiveCount })}
        style={{ padding: '4px 10px', fontSize: 11 }}
      />

      {/* Add Rule Modal */}
      <Modal
        title={t('rule.addTitle')}
        open={addRuleVisible}
        onCancel={() => { setAddRuleVisible(false); addRuleForm.resetFields(); }}
        onOk={() => {
          addRuleForm.validateFields().then(values => {
            const newRule: RiskRule = {
              id: `CUSTOM-${Date.now()}`,
              category: values.category,
              severity: values.severity,
              title: values.title,
              titleEn: values.titleEn || values.title,
              keywords: values.keywords.split(',').map((k: string) => k.trim()).filter(Boolean),
              patterns: values.pattern ? [new RegExp(values.pattern)] : [],
              description: values.description,
              riskAnalysis: values.riskAnalysis || '',
              suggestion: values.suggestion || '',
              legalBasis: values.legalBasis || '',
            };
            const updated = [...uploadedRules, newRule];
            setUploadedRules(updated);
            addRuleForm.resetFields();
            setAddRuleVisible(false);
            antMsg.success(t('rule.addSuccess'));
          }).catch(() => {});
        }}
        okText={t('rule.confirm')}
        cancelText={t('rule.cancel')}
      >
        <Form form={addRuleForm} layout="vertical" size="small">
          <Form.Item name="title" label={t('rule.form.title')} rules={[{ required: true, message: t('rule.form.required') }]}>
            <Input placeholder={t('rule.form.titlePlaceholder')} />
          </Form.Item>
          <Form.Item name="titleEn" label={t('rule.form.titleEn')}>
            <Input placeholder={t('rule.form.titleEnPlaceholder')} />
          </Form.Item>
          <Form.Item name="category" label={t('rule.form.category')} rules={[{ required: true }]}>
            <Select placeholder={t('rule.form.categoryPlaceholder')}>
              {allCategories.map(cat => (
                <Select.Option key={cat} value={cat}>
                  <Tag color={categoryColors[cat]} style={{ marginRight: 4 }}>{t('cat.' + cat)}</Tag>
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item name="severity" label={t('rule.form.severity')} rules={[{ required: true }]} initialValue="medium">
            <Select>
              <Select.Option value="high"><Tag color="#F5222D">{t('severity.high')}</Tag></Select.Option>
              <Select.Option value="medium"><Tag color="#FA8C16">{t('severity.medium')}</Tag></Select.Option>
              <Select.Option value="low"><Tag color="#1890FF">{t('severity.low')}</Tag></Select.Option>
            </Select>
          </Form.Item>
          <Form.Item name="keywords" label={t('rule.form.keywords')} rules={[{ required: true, message: t('rule.form.required') }]}>
            <Input placeholder={t('rule.form.keywordsPlaceholder')} />
          </Form.Item>
          <Form.Item name="pattern" label={t('rule.form.pattern')}>
            <Input placeholder={t('rule.form.patternPlaceholder')} />
          </Form.Item>
          <Form.Item name="description" label={t('rule.form.description')} rules={[{ required: true, message: t('rule.form.required') }]}>
            <Input.TextArea rows={2} placeholder={t('rule.form.descriptionPlaceholder')} />
          </Form.Item>
          <Form.Item name="riskAnalysis" label={t('rule.form.riskAnalysis')}>
            <Input.TextArea rows={2} placeholder={t('rule.form.riskAnalysisPlaceholder')} />
          </Form.Item>
          <Form.Item name="suggestion" label={t('rule.form.suggestion')}>
            <Input.TextArea rows={2} placeholder={t('rule.form.suggestionPlaceholder')} />
          </Form.Item>
          <Form.Item name="legalBasis" label={t('rule.form.legalBasis')}>
            <Input placeholder={t('rule.form.legalBasisPlaceholder')} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default RuleDashboard;