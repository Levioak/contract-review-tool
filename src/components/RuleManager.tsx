import React, { useState, useMemo, useCallback } from 'react';
import {
  Modal, Button, Upload, Radio, Checkbox, Table, Tag, Space, Typography,
  Divider, message as antMsg, Empty, Popconfirm, Alert, Tooltip,
  Form, Input, Select,
} from 'antd';
import {
  UploadOutlined, DownloadOutlined, DeleteOutlined, FileExcelOutlined,
  FileTextOutlined, SettingOutlined, ClearOutlined,
} from '@ant-design/icons';
import type { RcFile } from 'antd/es/upload/interface';
import type { RiskRule, RuleSelectionMode } from '../types';
import { riskRules } from '../utils/rules';
import { parseExcelToRules, parseJsonToRules, downloadRuleTemplate } from '../utils/ruleLoader';
import { useI18n } from '../i18n';

const { Text, Title } = Typography;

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

interface RuleManagerProps {
  /** 上传的自定义规则 */
  uploadedRules: RiskRule[];
  /** 更新自定义规则 */
  setUploadedRules: (rules: RiskRule[]) => void;
  /** 规则选择模式 */
  mode: RuleSelectionMode;
  /** 更新选择模式 */
  setMode: (mode: RuleSelectionMode) => void;
  /** 选中的内置规则类别（空数组 = 全选） */
  selectedCategories: string[];
  /** 更新选中的类别 */
  setSelectedCategories: (cats: string[]) => void;
  /** 触发评审 */
  onStartReview?: () => void;
}

const RuleManager: React.FC<RuleManagerProps> = ({
  uploadedRules,
  setUploadedRules,
  mode,
  setMode,
  selectedCategories,
  setSelectedCategories,
  onStartReview,
}) => {
  const { t, lang } = useI18n();
  const [visible, setVisible] = useState(false);
  const [importing, setImporting] = useState(false);
  const [addRuleVisible, setAddRuleVisible] = useState(false);
  const [addRuleForm] = Form.useForm();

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

  // 内置规则总计
  const totalBuiltin = useMemo(() => riskRules.length, []);
  const allCategories = Object.keys(categoryColors);

  // 类别全选状态
  const allCategoriesSelected = selectedCategories.length === 0;

  const toggleCategory = (cat: string) => {
    if (allCategoriesSelected) {
      // 当前是全选状态 → 改为只选点击的类别以外的所有类别
      const others = categoryList.filter(c => c.cat !== cat).map(c => c.cat);
      setSelectedCategories(others);
    } else {
      if (selectedCategories.includes(cat)) {
        const updated = selectedCategories.filter(c => c !== cat);
        setSelectedCategories(updated.length === 0 ? categoryList.map(c => c.cat) : updated);
      } else {
        const updated = [...selectedCategories, cat];
        // 如果所有类别都已选上，回归全选状态（空数组表示全选）
        setSelectedCategories(updated.length >= categoryList.length ? [] : updated);
      }
    }
  };

  const selectAllCategories = () => setSelectedCategories([]);
  const clearCategories = () => setSelectedCategories([]);

  // 选中的内置规则数
  const selectedBuiltinCount = useMemo(() => {
    if (allCategoriesSelected) return totalBuiltin;
    return selectedCategories.reduce((sum, cat) => sum + (builtinByCategory[cat]?.length || 0), 0);
  }, [allCategoriesSelected, selectedCategories, builtinByCategory, totalBuiltin]);

  // 处理文件导入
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
      // 切换到自定义规则模式
      setMode('all');
    } catch (err) {
      antMsg.error(err instanceof Error ? err.message : t('rule.import.failed'));
    } finally {
      setImporting(false);
    }
    return false;
  }, [setUploadedRules, setMode, t]);

  const handleRemoveAllCustom = () => {
    setUploadedRules([]);
    if (mode === 'custom') setMode('builtin');
    antMsg.success(t('rule.customCleared'));
  };

  const handleRemoveRule = (ruleId: string) => {
    const updated = uploadedRules.filter(r => r.id !== ruleId);
    setUploadedRules(updated);
    if (updated.length === 0 && mode === 'custom') setMode('builtin');
  };

  // 统计当前有效规则数
  const effectiveCount = useMemo(() => {
    let count = 0;
    if (mode === 'builtin' || mode === 'all') count += selectedBuiltinCount;
    if (mode === 'custom' || mode === 'all') count += uploadedRules.length;
    return count;
  }, [mode, selectedBuiltinCount, uploadedRules.length]);

  const handleConfirm = () => {
    setVisible(false);
    if (onStartReview) onStartReview();
  };

  const content = (
    <div>
      {/* 模式选择 */}
      <div style={{ marginBottom: 16 }}>
        <Text strong>{t('rule.mode.title')}</Text>
        <div style={{ marginTop: 8 }}>
          <Radio.Group
            value={mode}
            onChange={(e) => setMode(e.target.value)}
            optionType="button"
            buttonStyle="solid"
          >
            <Radio value="builtin">
              <Tooltip title={t('rule.mode.builtinTip')}>
                {t('rule.mode.builtin')} ({totalBuiltin})
              </Tooltip>
            </Radio>
            <Radio value="custom">
              <Tooltip title={t('rule.mode.customTip')}>
                {t('rule.mode.custom')} ({uploadedRules.length})
              </Tooltip>
            </Radio>
            <Radio value="all">
              <Tooltip title={t('rule.mode.allTip')}>
                {t('rule.mode.all')} ({totalBuiltin + uploadedRules.length})
              </Tooltip>
            </Radio>
          </Radio.Group>
        </div>
      </div>

      {/* 内置规则筛选 */}
      {(mode === 'builtin' || mode === 'all') && (
        <div style={{ marginBottom: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <Text strong>{t('rule.builtin.title')}（{selectedBuiltinCount}/{totalBuiltin}）</Text>
            <Space size="small">
              <Button size="small" type="link" onClick={selectAllCategories}>
                {t('rule.selectAll')}
              </Button>
              {!allCategoriesSelected && (
                <Button size="small" type="link" danger onClick={clearCategories}>
                  {t('rule.deselectAll')}
                </Button>
              )}
            </Space>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, maxHeight: 200, overflow: 'auto', padding: '4px 0' }}>
            {categoryList.map(({ cat, count }) => {
              const checked = allCategoriesSelected || selectedCategories.includes(cat);
              return (
                <Checkbox
                  key={cat}
                  checked={checked}
                  onChange={() => toggleCategory(cat)}
                  style={{ lineHeight: '28px', marginRight: 8, minWidth: 120 }}
                >
                  <Tag color={categoryColors[cat] || '#999'} style={{ marginRight: 4 }}>
                    {t('cat.' + cat)}
                  </Tag>
                  <Text type="secondary" style={{ fontSize: 12 }}>({count})</Text>
                </Checkbox>
              );
            })}
          </div>
        </div>
      )}

      {/* 自定义规则区域 */}
      <div style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <Text strong>{t('rule.custom.title')}</Text>
          <Space size="small">
            <Button size="small" icon={<FileTextOutlined />} onClick={() => setAddRuleVisible(true)}>
              {t('rule.add')}
            </Button>
            <Button size="small" icon={<DownloadOutlined />} onClick={downloadRuleTemplate}>
              {t('rule.downloadTemplate')}
            </Button>
            <Upload
              accept=".xlsx,.xls,.json"
              showUploadList={false}
              beforeUpload={handleImport as any}
              disabled={importing}
            >
              <Button size="small" type="primary" ghost icon={<UploadOutlined />} loading={importing}>
                {t('rule.importRules')}
              </Button>
            </Upload>
            {uploadedRules.length > 0 && (
              <Popconfirm
                title={t('rule.clearConfirm')}
                onConfirm={handleRemoveAllCustom}
                okText={t('rule.confirm')}
                cancelText={t('rule.cancel')}
              >
                <Button size="small" danger icon={<ClearOutlined />} />
              </Popconfirm>
            )}
          </Space>
        </div>

        {uploadedRules.length === 0 ? (
          <div style={{ background: '#FAFAFA', borderRadius: 6, padding: '16px 0' }}>
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description={
                <Text type="secondary" style={{ fontSize: 13 }}>
                  {t('rule.custom.empty')}
                </Text>
              }
            />
          </div>
        ) : (
          <div style={{ maxHeight: 250, overflow: 'auto', border: '1px solid #F0F0F0', borderRadius: 6 }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ background: '#FAFAFA', borderBottom: '1px solid #F0F0F0' }}>
                  <th style={{ padding: '6px 8px', textAlign: 'left', width: 36 }}>#</th>
                  <th style={{ padding: '6px 8px', textAlign: 'left', width: 40 }}>{t('rule.table.severity')}</th>
                  <th style={{ padding: '6px 8px', textAlign: 'left', minWidth: 100 }}>{t('rule.table.title')}</th>
                  <th style={{ padding: '6px 8px', textAlign: 'left', width: 100 }}>{t('rule.table.category')}</th>
                  <th style={{ padding: '6px 8px', textAlign: 'center', width: 40 }}>{t('rule.table.action')}</th>
                </tr>
              </thead>
              <tbody>
                {uploadedRules.map((rule, idx) => (
                  <tr key={rule.id} style={{ borderBottom: '1px solid #F0F0F0' }}>
                    <td style={{ padding: '4px 8px', color: '#999' }}>{idx + 1}</td>
                    <td style={{ padding: '4px 8px' }}>
                      <Tag color={severityColors[rule.severity] || '#999'} style={{ fontSize: 11, lineHeight: '18px', padding: '0 4px' }}>
                        {t('severity.' + rule.severity)}
                      </Tag>
                    </td>
                    <td style={{ padding: '4px 8px' }}>
                      <Text ellipsis style={{ maxWidth: 180, display: 'inline-block' }}>
                        {rule.title}
                      </Text>
                    </td>
                    <td style={{ padding: '4px 8px' }}>
                      <Tag color={categoryColors[rule.category] || '#999'} style={{ fontSize: 11 }}>
                        {rule.category}
                      </Tag>
                    </td>
                    <td style={{ padding: '4px 8px', textAlign: 'center' }}>
                      <Popconfirm
                        title={t('rule.deleteConfirm')}
                        onConfirm={() => handleRemoveRule(rule.id)}
                        okText={t('rule.confirm')}
                        cancelText={t('rule.cancel')}
                      >
                        <Button size="small" type="text" danger icon={<DeleteOutlined />} />
                      </Popconfirm>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Divider style={{ margin: '12px 0' }} />

      {/* 统计和确认 */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Alert
          type="info"
          message={t('rule.summary', { n: effectiveCount })}
          style={{ padding: '6px 12px', flex: 1, marginRight: 16 }}
        />
        <Button type="primary" onClick={handleConfirm}>
          {t('rule.confirm')}
        </Button>
      </div>
    </div>
  );

  return (
    <>
      <Button
        icon={<SettingOutlined />}
        onClick={() => setVisible(true)}
        size="small"
        type="default"
      >
        {t('rule.manage')}
        {uploadedRules.length > 0 && (
          <Tag color="#1890FF" style={{ marginLeft: 4, fontSize: 10, lineHeight: '16px' }}>
            {uploadedRules.length}
          </Tag>
        )}
      </Button>
      <Modal
        title={
          <Space>
            <SettingOutlined />
            {t('rule.manage')}
          </Space>
        }
        open={visible}
        onCancel={() => setVisible(false)}
        footer={null}
        width={680}
      >
        {content}
      </Modal>
      {/* Add rule modal */}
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
    </>
  );
};

export default RuleManager;
