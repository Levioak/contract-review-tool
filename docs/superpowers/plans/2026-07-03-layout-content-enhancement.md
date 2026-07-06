# Layout Optimization & Rule Enhancement Implementation Plan

> **For agentic workers:** Required sub-skills: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Restructure the review panel with Tabs to eliminate excessive scrolling, add a fixed summary bar, and add manual single-rule creation in the RuleManager plus ~10 new built-in rules.

**Architecture:** Pure frontend enhancement — App.tsx layout logic only (no component splits), RuleManager form modal, rules.ts data extension.

**Tech Stack:** React 18, TypeScript, Ant Design 5 (Tabs, Modal, Form already available), no new dependencies.

## Global Constraints

- All processing stays in browser local — no data upload
- Tab switching uses Ant Design `<Tabs>` with `destroyInactiveTabPane` for perf
- Manual rules are ephemeral (lost on refresh) — same as current uploadedRules behavior
- New built-in rules follow the exact same RiskRule structure as existing rules
- All i18n keys follow existing naming conventions

---

### Task 1: App.tsx — Add Fixed Summary Bar + Tabs Layout

**Files:**
- Modify: `src/App.tsx` (lines 22-370)

This task restructures the right panel. The ContractSummary moves into a fixed summary bar spanning full width above the split panels. The right panel content is wrapped in 3 Ant Design Tabs.

- [ ] **Step 1: Add `activeTab` state and import Tabs**

At line 36, add new state after `selectedCategories`:
```typescript
const [activeTab, setActiveTab] = useState<string>('overview');
```

At line 2, add `Tabs` to the Ant Design imports:
```typescript
import { Layout, Typography, Button, Space, Divider, ConfigProvider, theme, Dropdown, Tabs } from 'antd';
```

- [ ] **Step 2: Add fixed summary bar between header and split panel**

After the closing `</div>` of the collapsible input section (after line 204) and before the `{analyzed && ...}` block, insert:

```typescript
        {/* Fixed summary bar */}
        {analyzed && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: '#EEF2FF',
            borderRadius: 10,
            padding: '10px 16px',
            marginBottom: 16,
            border: '0.5px solid #C7D2FE',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <FileTextOutlined style={{ color: '#4338CA', fontSize: 13 }} />
                <Text style={{ fontSize: 12, color: '#4338CA', fontWeight: 500 }}>
                  {t('extract.title')}
                </Text>
              </div>
              {extractedContent.partyA && (
                <Text style={{ fontSize: 12, color: '#374151' }}>
                  {t('extract.partyA')}: {extractedContent.partyA}
                </Text>
              )}
              {extractedContent.partyB && (
                <Text style={{ fontSize: 12, color: '#374151' }}>
                  {t('extract.partyB')}: {extractedContent.partyB}
                </Text>
              )}
              {extractedContent.totalAmount && (
                <Text style={{ fontSize: 12, color: '#374151' }}>
                  {t('extract.totalAmount')}: {extractedContent.totalAmount}
                </Text>
              )}
            </div>
            {summary && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
                <div style={{ textAlign: 'right' }}>
                  <Text style={{ fontSize: 18, fontWeight: 600, color: summary.totalScore >= 80 ? '#DC2626' : summary.totalScore >= 50 ? '#D97706' : '#059669' }}>
                    {summary.totalScore}
                  </Text>
                  <Text style={{ fontSize: 11, color: '#6B7280', marginLeft: 4 }}>{t('overview.score')}</Text>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  {summary.highCount > 0 && (
                    <div style={{ background: '#FEE2E2', borderRadius: 4, padding: '2px 8px', textAlign: 'center' }}>
                      <Text style={{ fontSize: 11, color: '#DC2626', fontWeight: 500 }}>{t('overview.high')} {summary.highCount}</Text>
                    </div>
                  )}
                  {summary.mediumCount > 0 && (
                    <div style={{ background: '#FEF3C7', borderRadius: 4, padding: '2px 8px', textAlign: 'center' }}>
                      <Text style={{ fontSize: 11, color: '#D97706', fontWeight: 500 }}>{t('overview.medium')} {summary.mediumCount}</Text>
                    </div>
                  )}
                  {summary.lowCount > 0 && (
                    <div style={{ background: '#DBEAFE', borderRadius: 4, padding: '2px 8px', textAlign: 'center' }}>
                      <Text style={{ fontSize: 11, color: '#2563EB', fontWeight: 500 }}>{t('overview.low')} {summary.lowCount}</Text>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
```

- [ ] **Step 3: Wrap right panel content with Tabs**

Replace lines 237-369 (right panel content from `className="review-right-panel"` inner content to the closing `</div>`) with:

```typescript
            <div className="review-right-panel" style={{ flex: 1, minWidth: 0 }}>
              <Tabs
                activeKey={activeTab}
                onChange={setActiveTab}
                destroyInactiveTabPane
                size="small"
                style={{ minHeight: 300 }}
                tabBarStyle={{ marginBottom: 16 }}
                items={[
                  {
                    key: 'overview',
                    label: <span><SafetyCertificateOutlined style={{ marginRight: 4 }} />{t('tab.overview')}</span>,
                    children: (
                      <div>
                        {/* ContractSummary full card */}
                        <div className="results-fade-in" style={{ animationDelay: '0.12s' }}>
                          <ContractSummary content={extractedContent} />
                        </div>
                        {/* Summary banner */}
                        {summary && (
                          <div className="results-fade-in" style={{ animationDelay: '0.15s' }}>
                            <div style={{
                              display: 'flex', alignItems: 'center', gap: 12,
                              padding: '12px 16px', borderRadius: 10, marginBottom: 20,
                              background: hasHigh ? 'linear-gradient(135deg, #FEF2F2 0%, #FEE2E2 100%)'
                                : hasMedium ? 'linear-gradient(135deg, #FFFBEB 0%, #FEF3C7 100%)'
                                : 'linear-gradient(135deg, #F0FDF4 0%, #DCFCE7 100%)',
                              border: `1px solid ${hasHigh ? '#FECACA' : hasMedium ? '#FDE68A' : '#BBF7D0'}`,
                            }}>
                              <div style={{ flex: 1 }}>
                                <div style={{ fontSize: 14, fontWeight: 600, color: hasHigh ? '#991B1B' : hasMedium ? '#92400E' : '#166534', marginBottom: 2 }}>
                                  {t('app.alert.message', { n: findings.length })}
                                </div>
                                <div style={{ fontSize: 12, color: hasHigh ? '#B91C1C' : hasMedium ? '#A16207' : '#15803D', lineHeight: 1.5 }}>
                                  {summary.highCount > 0 && t('app.alert.high', { h: summary.highCount, m: summary.mediumCount, l: summary.lowCount })}
                                  {summary.highCount === 0 && summary.mediumCount > 0 && t('app.alert.medium', { m: summary.mediumCount, l: summary.lowCount })}
                                  {summary.highCount === 0 && summary.mediumCount === 0 && t('app.alert.low', { l: summary.lowCount })}
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                        {/* Rule used info */}
                        <div className="results-fade-in" style={{ animationDelay: '0.2s', marginBottom: 20 }}>
                          <div style={{ fontSize: 12, color: '#94A3B8', display: 'flex', alignItems: 'center', gap: 6 }}>
                            <FileTextOutlined style={{ fontSize: 12 }} />
                            {ruleMode === 'builtin' && <span>{t('app.ruleUsed.builtin', { n: effectiveRules.length })}</span>}
                            {ruleMode === 'custom' && <span>{t('app.ruleUsed.custom', { n: effectiveRules.length })}</span>}
                            {ruleMode === 'all' && (
                              <span>{t('app.ruleUsed.all', {
                                b: selectedCategories.length > 0
                                  ? riskRules.filter(r => selectedCategories.includes(r.category)).length
                                  : riskRules.length,
                                c: uploadedRules.length,
                              })}</span>
                            )}
                          </div>
                        </div>
                        {/* RiskOverview */}
                        <div className="results-fade-in" style={{ animationDelay: '0.25s' }}>
                          <RiskOverview summary={summary!} />
                        </div>
                      </div>
                    ),
                  },
                  {
                    key: 'charts',
                    label: <span><FileTextOutlined style={{ marginRight: 4 }} />{t('tab.charts')}</span>,
                    children: (
                      <div>
                        <div className="results-fade-in" style={{ animationDelay: '0.3s' }}>
                          <RiskChart findings={findings} summary={summary!} />
                        </div>
                      </div>
                    ),
                  },
                  {
                    key: 'details',
                    label: <span><FileTextOutlined style={{ marginRight: 4 }} />{t('tab.details')}</span>,
                    children: (
                      <div>
                        <RiskList findings={findings} onFindingClick={handleFindingClick} />
                      </div>
                    ),
                  },
                ]}
              />
            </div>
```

Note: Move the `hasHigh` and `hasMedium` derived values outside the JSX return if they're needed in the Tabs render (they already exist as `const hasHigh = (summary?.highCount ?? 0) > 0;` at line 116, so no change needed).

- [ ] **Step 4: Remove old ContractSummary + RiskOverview + RiskChart + RiskList from the right panel**

The old render code at lines 272-368 (from `ContractSummary` down to closing `</div>`) is fully replaced by the Tabs structure above. No orphan code should remain.

- [ ] **Step 5: Remove old Step 2 header and export/reset buttons from right panel**

The old Step 2 header (lines 239-270 with result header + export/reset buttons) should be moved **above** the fixed summary bar, into the top area of the right panel's outer container. Insert before the Tabs:

```typescript
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ width: 24, height: 24, borderRadius: 6, background: hasHigh ? '#FEF2F2' : hasMedium ? '#FFFBEB' : '#F0FDF4', display: 'flex', alignItems: 'center', justifyContent: 'center', color: hasHigh ? '#DC2626' : hasMedium ? '#D97706' : '#059669', fontSize: 13, fontWeight: 700 }}>2</div>
                  <Title level={5} style={{ margin: 0, fontSize: 14, color: '#1E293B' }}>{t('app.step2')}</Title>
                </div>
                <Space>
                  {findings.length > 0 && (
                    <Dropdown menu={{ items: exportItems }} trigger={['click']}>
                      <Button type="primary" icon={<DownloadOutlined />} style={{ borderRadius: 8 }}>
                        {t('app.export')} <DownOutlined />
                      </Button>
                    </Dropdown>
                  )}
                  <Button icon={<ClearOutlined />} onClick={handleReset} style={{ borderRadius: 8 }}>
                    {t('app.reset')}
                  </Button>
                </Space>
              </div>
```

- [ ] **Step 6: Build and verify**

Run:
```bash
cd /d/Claude/test/contract-review-tool && npx tsc --noEmit 2>&1 | head -30
```
Expected: No errors. If type errors about missing i18n keys appear, note them for Task 4.

- [ ] **Step 7: Commit**

```bash
cd /d/Claude/test/contract-review-tool && git add src/App.tsx && git commit -m "feat: add fixed summary bar and tab layout to review panel"
```

---

### Task 2: RuleManager — Add Manual Rule Form

**Files:**
- Modify: `src/components/RuleManager.tsx`

Add an "Add Rule" button in the custom rules section header and a form modal for creating individual rules.

- [ ] **Step 1: Add imports for Form, Input, Select**

Update imports at line 2-9 to add:
```typescript
import {
  Modal, Button, Upload, Radio, Checkbox, Table, Tag, Space, Typography,
  Divider, message as antMsg, Empty, Popconfirm, Alert, Tooltip,
  Form, Input, Select,
} from 'antd';
```

- [ ] **Step 2: Add "Add Rule" button state and form reference**

Inside the RuleManager component, after `const [importing, setImporting] = useState(false);` add:
```typescript
const [addRuleVisible, setAddRuleVisible] = useState(false);
const [addRuleForm] = Form.useForm();
```

- [ ] **Step 3: Add category list constant for the dropdown**

After the existing `categoryColors` record (line 19-37), define the category list for the Select dropdown (reused from existing categories, extracted as a const):
```typescript
const allCategories = Object.keys(categoryColors);
```

- [ ] **Step 4: Add "Add Rule" button next to import button**

In the custom rules section header (around line 254), after the import button's closing `</Upload>`, add:
```typescript
            <Button size="small" icon={<FileTextOutlined />} onClick={() => setAddRuleVisible(true)}>
              {t('rule.add')}
            </Button>
```

- [ ] **Step 5: Add the form modal**

After the closing `</Modal>` for the main rule manager (after line 387), add the form modal:
```typescript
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
            setUploadedRules([...uploadedRules, newRule]);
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
                  <Tag color={categoryColors[cat]} style={{ marginRight: 4 }}>{cat}</Tag>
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
```

- [ ] **Step 6: Build and verify**

```bash
cd /d/Claude/test/contract-review-tool && npx tsc --noEmit 2>&1 | head -30
```
Expected: No errors. Missing i18n keys will be handled in Task 4.

- [ ] **Step 7: Commit**

```bash
cd /d/Claude/test/contract-review-tool && git add src/components/RuleManager.tsx && git commit -m "feat: add manual single-rule creation form in RuleManager"
```

---

### Task 3: Add New Built-in Rules (ESG, AI, Escrow)

**Files:**
- Modify: `src/utils/rules.ts` (append before `const riskRules` closing or at end of array)
- Modify: `src/utils/i18n-rules.ts` (add English translations)

- [ ] **Step 1: Append new rules to the builtinRules array**

At the end of the `riskRules` array in `src/utils/rules.ts`, before the closing `];`, add these rules:

```typescript
  // ==================== ESG/可持续发展 ====================
  {
    id: 'ESG-001',
    category: '国际合规',
    severity: 'medium',
    title: '环保合规缺失',
    titleEn: 'Missing Environmental Compliance',
    keywords: ['环保', '排放', '碳排放', '碳中和', '环境保护', '环境标准'],
    patterns: [],
    description: '合同未约定环保合规要求，可能面临环境责任风险',
    riskAnalysis: '若合同未包含环保合规条款，乙方可能因不符合甲方或项目所在地的环保标准而承担额外成本或违约责任。特别是在化工、制造等高环境风险行业，环保合规缺失可能导致重大法律和财务风险。',
    suggestion: '1) 增加环保合规承诺条款；2) 明确适用哪些环保法规和标准；3) 约定环保违规的责任划分和赔偿机制。',
    legalBasis: '《环境保护法》第6条：一切单位和个人都有保护环境的义务。《民法典》第509条：当事人应当遵循诚信原则，根据合同的性质、目的和交易习惯履行通知、协助、保密等义务。',
  },
  {
    id: 'ESG-002',
    category: '国际合规',
    severity: 'low',
    title: 'ESG报告与披露要求缺失',
    titleEn: 'Missing ESG Reporting & Disclosure',
    keywords: ['ESG', '社会责任', '可持续发展', '可持续', '企业责任', '碳排放报告'],
    patterns: [],
    description: '未约定ESG信息报告和披露义务，可能影响企业ESG评级',
    riskAnalysis: '越来越多的企业将ESG表现作为供应商准入和合同续签的评估标准。合同中缺少ESG报告和披露条款，可能导致甲方无法评估乙方的ESG风险，或乙方无法满足自身的ESG合规要求。',
    suggestion: '1) 约定ESG年度报告义务；2) 明确碳排放数据的报告标准和频率；3) 增加ESG表现不达标的补救机制。',
    legalBasis: '《上市公司治理准则》第86条：鼓励上市公司披露环境信息及履行社会责任情况。',
  },
  {
    id: 'ESG-003',
    category: '国际合规',
    severity: 'medium',
    title: '供应链ESG合规传导缺失',
    titleEn: 'Missing Supply Chain ESG Compliance Flow-down',
    keywords: ['供应链', '道德', '反腐败', '反贿赂', '劳工', '人权', '童工', '强迫劳动'],
    patterns: [],
    description: '合同未将ESG合规要求向下游供应链传导，存在合规传导风险',
    riskAnalysis: '许多国际法规要求企业对供应链中的ESG合规负责。若合同中未包含将ESG要求传导至分包商和供应商的条款，企业可能因供应链中的违规行为而承担连带责任。',
    suggestion: '1) 增加分包商/供应商ESG合规传导条款；2) 约定供应链ESG审计权；3) 明确供应链不合规时的纠正措施和终止权。',
    legalBasis: '《欧盟企业可持续发展尽责管理指令》(CSDDD) 要求企业对其自身运营和整个价值链的人权和环境影响进行尽责管理。',
  },

  // ==================== AI/人工智能 ====================
  {
    id: 'AI-001',
    category: '知识产权',
    severity: 'high',
    title: 'AI生成内容权责不明',
    titleEn: 'Unclear AI-generated Content Rights & Liabilities',
    keywords: ['AI', '人工智能', '生成内容', 'AIGC', '自动生成', '机器生成', 'AI生成', '大模型', 'LLM'],
    patterns: [],
    description: '未约定AI生成内容的版权归属和责任承担，存在知识产权和法律风险',
    riskAnalysis: 'AI生成内容的版权归属在法律上仍存在争议。若合同涉及AI生成内容但未明确权责：(1) 输出内容的版权可能不受法律保护；(2) 侵权责任（如生成内容侵犯第三方版权）的承担方不明确；(3) 训练数据的合法性难以追溯。',
    suggestion: '1) 明确AI生成内容的版权归属（建议约定归服务提供方，并通过明示许可授予客户使用权）；2) 约定AI输出内容侵权的责任承担方；3) 要求AI提供商说明训练数据来源和合规性。',
    legalBasis: '《生成式人工智能服务管理暂行办法》第9条：生成式人工智能服务提供者应当依法承担网络信息内容生产者责任。《著作权法》第3条：作品的定义。',
  },
  {
    id: 'AI-002',
    category: '数据隐私',
    severity: 'high',
    title: '训练数据使用权未约定',
    titleEn: 'Unspecified Training Data Usage Rights',
    keywords: ['训练数据', '机器学习', '数据集', '模型训练', '微调', 'fine-tune', 'AI训练'],
    patterns: [],
    description: '未约定客户数据是否可用于AI模型训练，存在数据泄露和知识产权风险',
    riskAnalysis: '若服务商将客户的合同数据、业务数据用于AI模型训练：(1) 客户数据可能被用于训练竞品模型；(2) 客户商业机密可能被泄露，特别是关键条款中的定价策略、业务模式等。',
    suggestion: '1) 明确禁止服务商将客户数据用于AI模型训练；2) 约定数据处理的目的限制和范围限制；3) 增加数据删除条款（合同终止后服务商删除所有客户数据）。',
    legalBasis: '《个人信息保护法》第6条：收集个人信息应当限于实现处理目的的最小范围。《数据安全法》第27条：数据处理者应当建立健全数据安全管理制度。',
  },
  {
    id: 'AI-003',
    category: '国际合规',
    severity: 'medium',
    title: 'AI监管合规要求缺失',
    titleEn: 'Missing AI Regulatory Compliance Requirements',
    keywords: ['AI Act', 'AI法案', '人工智能法', 'AI监管', '高风险AI', '透明度', '人工审核'],
    patterns: [],
    description: '未约定AI系统的合规要求，可能违反AI监管法规',
    riskAnalysis: '欧盟AI法案(EU AI Act)等监管法规对高风险AI系统提出了严格要求，包括透明度、人工审核、风险评估等。若合同涉及AI系统但未约定合规责任，双方可能面临重大罚款和法律风险。',
    suggestion: '1) 明确AI系统的风险分类（低/高/不可接受风险）；2) 约定AI系统的透明度要求（告知用户正在与AI交互）；3) 需要人工审核的决策类型及责任分配；4) 约定AI系统变更时的通知义务。',
    legalBasis: 'EU AI Act (Regulation 2024/1689): Establishes obligations for AI systems based on risk categories.',
  },
  {
    id: 'AI-004',
    category: '数据隐私',
    severity: 'medium',
    title: '自动化决策透明度缺失',
    titleEn: 'Missing Automated Decision Transparency',
    keywords: ['自动化', '算法决策', '自动决策', '算法', '信用评分', '智能评估', 'AI评估'],
    patterns: [],
    description: '未约定自动化决策的透明度和人工复核机制，可能影响合同公平性',
    riskAnalysis: '自动化决策（如自动续约、自动价格调整、智能信用评估）若缺乏透明度和人工复核机制，可能：(1) 产生不公平的合同结果；(2) 当事人无法理解决策依据；(3) 违反数据保护法中的自动化决策规定。',
    suggestion: '1) 约定自动化决策的知情同意机制；2) 提供人工复核和上诉渠道；3) 定期评估自动化决策的公正性和准确性。',
    legalBasis: '《个人信息保护法》第24条：个人信息处理者利用个人信息进行自动化决策，应当保证决策的透明度和结果公平、公正。',
  },

  // ==================== 托管/Escrow ====================
  {
    id: 'ESC-001',
    category: '合同管理',
    severity: 'high',
    title: '源代码托管未约定',
    titleEn: 'Missing Source Code Escrow Agreement',
    keywords: ['源代码', '托管', 'escrow', '源码', '源代码托管', '源程序'],
    patterns: [],
    description: '关键软件交付物未约定源代码托管安排，存在供应商锁定风险',
    riskAnalysis: '若供应商出现破产、停止维护或违约等情形，采购方将无法获取关键软件系统的源代码进行维护和二次开发，导致系统严重依赖供应商，面临技术锁定和业务连续性风险。',
    suggestion: '1) 约定源代码托管条件（供应商破产、停止运营、严重违约等触发条件）；2) 指定第三方托管机构和托管协议；3) 明确代码更新同步频率；4) 约定托管释放后的授权范围和使用限制。',
    legalBasis: '《民法典》第577条：违约责任。源代码托管是保护采购方在供应商违约情况下的权益保障机制。',
  },
  {
    id: 'ESC-002',
    category: '付款条款',
    severity: 'medium',
    title: '保证金监管机制缺失',
    titleEn: 'Missing Escrow/Deposit Regulatory Mechanism',
    keywords: ['保证金', '监管账户', '第三方托管', '共管账户', '资金监管', '履约保证金'],
    patterns: [],
    description: '大额保证金或预付款未约定第三方监管机制，存在资金安全风险',
    riskAnalysis: '大额保证金或预付款如无第三方监管机制，一旦甲方/乙方出现财务问题或违约，对方可能面临资金损失风险。特别是履约保证金，若未明确退还条件和不退还情形，容易产生纠纷。',
    suggestion: '1) 大额资金建议通过银行共管账户或第三方监管；2) 明确保证金的退还条件和时间节点；3) 约定保证金孳息的归属；4) 限制保证金的用途（专款专用）。',
    legalBasis: '《民法典》第387条：担保物权的设立。第587条：定金罚则。',
  },
```

- [ ] **Step 2: Build and verify**

```bash
cd /d/Claude/test/contract-review-tool && npx tsc --noEmit 2>&1 | head -30
```
Expected: No errors.

- [ ] **Step 3: Commit**

```bash
cd /d/Claude/test/contract-review-tool && git add src/utils/rules.ts && git commit -m "feat: add 10 new built-in rules for ESG, AI, and Escrow categories"
```

---

### Task 4: i18n Updates

**Files:**
- Modify: `src/i18n.tsx` (add to both `zh` and `en` dicts)
- Modify: `src/components/RuleManager.tsx` (the existing `categoryColors` needs entries for new categories)

- [ ] **Step 1: Add new i18n entries to `src/i18n.tsx`**

In the `zh` dict (around line 177, before the closing `};`), add:
```typescript
  'tab.overview': '概览',
  'tab.charts': '图表',
  'tab.details': '明细',
  'rule.add': '添加规则',
  'rule.addTitle': '添加自定义风险规则',
  'rule.addSuccess': '规则添加成功',
  'rule.form.title': '规则名称',
  'rule.form.titlePlaceholder': '例如：超长付款账期',
  'rule.form.titleEn': '英文名称',
  'rule.form.titleEnPlaceholder': '例如：Overly Long Payment Terms',
  'rule.form.category': '风险类别',
  'rule.form.categoryPlaceholder': '选择风险类别',
  'rule.form.severity': '风险等级',
  'rule.form.keywords': '匹配关键词',
  'rule.form.keywordsPlaceholder': '逗号分隔，如：账期, 付款期限, 信用期',
  'rule.form.pattern': '正则模式（可选）',
  'rule.form.patternPlaceholder': '如：/(?:账期|账期超过)\d+/',
  'rule.form.description': '风险描述',
  'rule.form.descriptionPlaceholder': '描述该风险的具体表现',
  'rule.form.riskAnalysis': '风险分析（可选）',
  'rule.form.riskAnalysisPlaceholder': '分析风险产生的原因和影响',
  'rule.form.suggestion': '优化建议（可选）',
  'rule.form.suggestionPlaceholder': '提供修改建议',
  'rule.form.legalBasis': '法律依据（可选）',
  'rule.form.legalBasisPlaceholder': '引用相关法规条款',
  'rule.form.required': '此项为必填',
```

In the `en` dict (around line 351, before the closing `};`), add:
```typescript
  'tab.overview': 'Overview',
  'tab.charts': 'Charts',
  'tab.details': 'Details',
  'rule.add': 'Add Rule',
  'rule.addTitle': 'Add Custom Risk Rule',
  'rule.addSuccess': 'Rule added successfully',
  'rule.form.title': 'Rule Name',
  'rule.form.titlePlaceholder': 'e.g. Overly Long Payment Terms',
  'rule.form.titleEn': 'English Name',
  'rule.form.titleEnPlaceholder': 'e.g. Overly Long Payment Terms',
  'rule.form.category': 'Risk Category',
  'rule.form.categoryPlaceholder': 'Select a risk category',
  'rule.form.severity': 'Risk Severity',
  'rule.form.keywords': 'Keywords',
  'rule.form.keywordsPlaceholder': 'Comma separated, e.g. payment, term, credit',
  'rule.form.pattern': 'Regex Pattern (optional)',
  'rule.form.patternPlaceholder': 'e.g. /(?:payment|pay)\s*term/',
  'rule.form.description': 'Risk Description',
  'rule.form.descriptionPlaceholder': 'Describe the risk',
  'rule.form.riskAnalysis': 'Risk Analysis (optional)',
  'rule.form.riskAnalysisPlaceholder': 'Analysis of causes and impacts',
  'rule.form.suggestion': 'Suggestion (optional)',
  'rule.form.suggestionPlaceholder': 'Suggestions for mitigation',
  'rule.form.legalBasis': 'Legal Basis (optional)',
  'rule.form.legalBasisPlaceholder': 'Reference to relevant regulations',
  'rule.form.required': 'This field is required',
```

- [ ] **Step 2: Build and verify**

```bash
cd /d/Claude/test/contract-review-tool && npx tsc --noEmit 2>&1 | head -30
```
Expected: No errors.

- [ ] **Step 3: Commit**

```bash
cd /d/Claude/test/contract-review-tool && git add src/i18n.tsx && git commit -m "feat: add i18n entries for tabs and rule form"
```
