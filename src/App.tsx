import React, { useState, useMemo, useCallback, useRef } from 'react';
import { Layout, Typography, Button, Space, Divider, ConfigProvider, theme, Dropdown, Tabs } from 'antd';
import { DownloadOutlined, SafetyCertificateOutlined, ClearOutlined, FileTextOutlined, DownOutlined, FileExcelOutlined, FileWordOutlined, FilePdfOutlined, MenuFoldOutlined, MenuUnfoldOutlined } from '@ant-design/icons';
import type { MenuProps } from 'antd';
import ContractInput from './components/ContractInput';
import type { ContractInputRef } from './components/ContractInput';
import InputAssistant from './components/InputAssistant';
import RuleDashboard from './components/RuleDashboard';
import RiskOverview from './components/RiskOverview';
import RiskChart from './components/RiskChart';
import RiskList from './components/RiskList';
import UseGuide from './components/UseGuide';
import BuiltinRules from './components/BuiltinRules';
import ContractSummary from './components/ContractSummary';
import TextHighlighter from './components/TextHighlighter';
import { I18nProvider, useI18n, LangSwitch } from './i18n';
import { analyzeContract, buildSummary, riskRules } from './utils/rules';
import { exportToExcel, exportToWord, exportToPdf } from './utils/export';
import { extractContractContent } from './utils/extractor';
import type { RiskFinding, ReviewSummary, RiskRule, RuleSelectionMode } from './types';

const { Header, Content, Footer } = Layout;
const { Title, Text } = Typography;

const AppContent: React.FC = () => {
  const { t, lang } = useI18n();
  const [findings, setFindings] = useState<RiskFinding[]>([]);
  const [summary, setSummary] = useState<ReviewSummary | null>(null);
  const [contractText, setContractText] = useState('');
  const [loading, setLoading] = useState(false);
  const [analyzed, setAnalyzed] = useState(false);
  const [showInput, setShowInput] = useState(true);
  const [activeFindingId, setActiveFindingId] = useState<string | undefined>();
  const [activeTab, setActiveTab] = useState<string>('overview');

  // 规则管理状态
  const [uploadedRules, setUploadedRules] = useState<RiskRule[]>([]);
  const [ruleMode, setRuleMode] = useState<RuleSelectionMode>('builtin');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);

  const ruleModeText = useMemo(() => {
    const bCount = selectedCategories.length > 0
      ? riskRules.filter(r => selectedCategories.includes(r.category)).length
      : riskRules.length;
    if (ruleMode === 'builtin') return `当前使用 ${bCount} 条内置规则`;
    if (ruleMode === 'custom') return `当前使用 ${uploadedRules.length} 条自定义规则`;
    return `当前使用 ${bCount} 条内置 + ${uploadedRules.length} 条自定义规则`;
  }, [ruleMode, selectedCategories, uploadedRules]);

  const contractInputRef = useRef<ContractInputRef>(null);

  const effectiveRules = useMemo(() => {
    const rules: RiskRule[] = [];
    if (ruleMode === 'builtin' || ruleMode === 'all') {
      if (selectedCategories.length > 0) {
        rules.push(...riskRules.filter(r => selectedCategories.includes(r.category)));
      } else {
        rules.push(...riskRules);
      }
    }
    if (ruleMode === 'custom' || ruleMode === 'all') {
      rules.push(...uploadedRules);
    }
    return rules;
  }, [ruleMode, selectedCategories, uploadedRules]);

  const extractedContent = useMemo(() => {
    return extractContractContent(contractText);
  }, [contractText]);

  const handleAnalyze = useCallback((text: string) => {
    setLoading(true);
    setTimeout(() => {
      try {
        const result = analyzeContract(text, effectiveRules.length > 0 ? effectiveRules : undefined);
        const s = buildSummary(result);
        setFindings(result);
        setSummary(s);
        setContractText(text);
        setAnalyzed(true);
      } catch (err) {
        console.error('Analysis error:', err);
      } finally {
        setLoading(false);
      }
    }, 100);
  }, [effectiveRules]);

  const handleReset = () => {
    setFindings([]);
    setSummary(null);
    setContractText('');
    setAnalyzed(false);
  };

  const handleFindingClick = useCallback((finding: RiskFinding) => {
    const findingId = finding.ruleId;
    setActiveFindingId(findingId);
    setTimeout(() => {
      const el = document.getElementById(`finding-${findingId}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el.style.transition = 'box-shadow 0.3s ease';
        el.style.boxShadow = '0 0 0 3px rgba(37, 99, 235, 0.5)';
        setTimeout(() => { el.style.boxShadow = 'none'; }, 1500);
      }
    }, 50);
  }, []);

  const exportItems: MenuProps['items'] = [
    {
      key: 'excel',
      icon: <FileExcelOutlined style={{ color: '#059669' }} />,
      label: t('app.export.excel'),
      onClick: () => { if (findings.length) exportToExcel(findings, summary!, '合同评审报告', lang); },
    },
    {
      key: 'word',
      icon: <FileWordOutlined style={{ color: '#2563EB' }} />,
      label: t('app.export.word'),
      onClick: () => { if (findings.length) exportToWord(findings, summary!, contractText, '合同评审报告', lang); },
    },
    {
      key: 'pdf',
      icon: <FilePdfOutlined style={{ color: '#DC2626' }} />,
      label: t('app.export.pdf'),
      onClick: () => { if (findings.length) exportToPdf(findings, summary!, contractText, lang); },
    },
  ];

  const hasHigh = (summary?.highCount ?? 0) > 0;
  const hasMedium = (summary?.mediumCount ?? 0) > 0;

  return (
    <Layout style={{ minHeight: '100vh', background: '#F0F4F8' }}>
      <Header
        style={{
          background: 'linear-gradient(135deg, #0A1628 0%, #1E293B 100%)',
          padding: '0 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: 68,
          position: 'sticky',
          top: 0,
          zIndex: 100,
          boxShadow: '0 1px 3px rgba(0,0,0,0.12)',
        }}
      >
        <Space>
          <div style={{
            width: 36,
            height: 36,
            borderRadius: 8,
            background: 'linear-gradient(135deg, #2563EB, #3B82F6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 18,
            color: '#fff',
          }}>
            <SafetyCertificateOutlined />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', paddingTop: 2 }}>
            <Title level={5} style={{ color: '#fff', margin: 0, padding: 0, fontSize: 16, fontWeight: 600, lineHeight: 1.3 }}>
              {t('app.title')}
            </Title>
            <Text style={{ color: 'rgba(255,255,255,0.35)', fontSize: 10, letterSpacing: '0.1em', lineHeight: 1.2, marginTop: 1 }}>
              contract-review-tool
            </Text>
          </div>
        </Space>
        <Space size="middle">
          <BuiltinRules />
          <LangSwitch />
          <UseGuide />
        </Space>
      </Header>

      <Content style={{ padding: '32px 24px 0', width: '100%' }}>
        {/* Collapsible input */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
            <Button type="text" icon={showInput ? <MenuFoldOutlined /> : <MenuUnfoldOutlined />}
              onClick={() => setShowInput(!showInput)} size="small" />
            <div style={{
              width: 24, height: 24, borderRadius: 6,
              background: '#EFF6FF',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: '#2563EB', fontSize: 13, fontWeight: 700,
            }}>1</div>
            <Title level={5} style={{ margin: 0, fontSize: 14, color: '#1E293B' }}>{t('app.step1')}</Title>
            {!showInput && contractText && (
              <Text type="secondary" style={{ fontSize: 12, marginLeft: 8 }}>
                {contractText.slice(0, 80)}…
              </Text>
            )}
          </div>
          {showInput && (
            <div className="results-section" style={{ animationDelay: '0s' }}>
              <div className="input-split-panel" style={{ display: 'flex', gap: 24, marginBottom: 24 }}>
                {/* Left: Contract input */}
                <div style={{ flex: '0 0 58%', minWidth: 0 }}>
                  <div style={{
                    background: '#fff',
                    borderRadius: 12,
                    padding: 24,
                    boxShadow: '0 1px 3px rgba(0,0,0,0.04), 0 1px 2px rgba(0,0,0,0.02)',
                    height: '100%',
                  }}>
                    <ContractInput ref={contractInputRef} onAnalyze={handleAnalyze} loading={loading} />
                  </div>
                </div>
                {/* Right: Rule dashboard */}
                <div style={{ flex: '0 0 calc(42% - 24px)', minWidth: 0 }}>
                  <div style={{
                    background: '#fff',
                    borderRadius: 12,
                    padding: 20,
                    boxShadow: '0 1px 3px rgba(0,0,0,0.04), 0 1px 2px rgba(0,0,0,0.02)',
                    height: '100%',
                    minHeight: 340,
                  }}>
                    <RuleDashboard
                      uploadedRules={uploadedRules}
                      setUploadedRules={setUploadedRules}
                      mode={ruleMode}
                      setMode={setRuleMode}
                      selectedCategories={selectedCategories}
                      setSelectedCategories={setSelectedCategories}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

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
                  <Text style={{ fontSize: 18, fontWeight: 600, color: (summary.riskScore?.total ?? 0) >= 80 ? '#DC2626' : (summary.riskScore?.total ?? 0) >= 50 ? '#D97706' : '#059669' }}>
                    {summary.riskScore?.total ?? 0}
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

        {/* Results - left right split */}
        {analyzed && (
          <div className="review-split-panel" style={{ display: 'flex', gap: 24, height: 'calc(100vh - 280px)' }}>

            {/* LEFT PANEL — fixed height, no scrollbar */}
            <div className="review-left-panel" style={{
              width: '40%', minWidth: 360, display: 'flex', flexDirection: 'column',
              height: '100%', overflow: 'hidden',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                <div style={{
                  width: 24, height: 24, borderRadius: 6,
                  background: '#EFF6FF',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: '#2563EB', fontSize: 13,
                }}>
                  <FileTextOutlined />
                </div>
                <Title level={5} style={{ margin: 0, fontSize: 14, color: '#1E293B' }}>
                  {t('app.originalText')}
                </Title>
              </div>
              <TextHighlighter
                text={contractText}
                findings={findings}
                activeFindingId={activeFindingId}
                onFindingClick={handleFindingClick}
              />
            </div>

            {/* RIGHT PANEL */}
            <div className="review-right-panel" style={{ flex: 1, minWidth: 0 }}>
              {/* Result header with export/reset */}
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 20,
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{
                    width: 24, height: 24, borderRadius: 6,
                    background: hasHigh ? '#FEF2F2' : hasMedium ? '#FFFBEB' : '#F0FDF4',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: hasHigh ? '#DC2626' : hasMedium ? '#D97706' : '#059669',
                    fontSize: 13, fontWeight: 700,
                  }}>2</div>
                  <Title level={5} style={{ margin: 0, fontSize: 14, color: '#1E293B' }}>
                    {t('app.step2')}
                  </Title>
                </div>
                <Space>
                  {findings.length > 0 && (
                    <Dropdown menu={{ items: exportItems }} trigger={['click']}>
                      <Button type="primary" icon={<DownloadOutlined />}
                        style={{ borderRadius: 8, boxShadow: '0 1px 2px rgba(37, 99, 235, 0.2)' }}>
                        {t('app.export')} <DownOutlined />
                      </Button>
                    </Dropdown>
                  )}
                  <Button icon={<ClearOutlined />} onClick={handleReset} style={{ borderRadius: 8 }}>
                    {t('app.reset')}
                  </Button>
                </Space>
              </div>

              {/* Tabs */}
              <Tabs
                activeKey={activeTab}
                onChange={setActiveTab}
                destroyInactiveTabPane
                size="small"
                tabBarStyle={{ marginBottom: 16 }}
                items={[
                  {
                    key: 'overview',
                    label: <span><SafetyCertificateOutlined style={{ marginRight: 6 }} />{t('tab.overview')}</span>,
                    children: (
                      <div>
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
                    label: <span><FileTextOutlined style={{ marginRight: 6 }} />{t('tab.charts')}</span>,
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
                    label: <span><FileTextOutlined style={{ marginRight: 6 }} />{t('tab.details')}</span>,
                    children: (
                      <div>
                        <div className="results-fade-in" style={{ animationDelay: '0.35s' }}>
                          <RiskList findings={findings} onFindingClick={handleFindingClick} />
                        </div>
                      </div>
                    ),
                  },
                ]}
              />
            </div>
          </div>
        )}
      </Content>

      <Footer
        style={{
          textAlign: 'center',
          color: '#94A3B8',
          fontSize: 11,
          background: 'transparent',
          padding: '16px 24px 24px',
        }}
      >
        {t('app.footer')}
      </Footer>

      <style>{`
        .results-section {
          animation: slideUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) both;
        }
        .results-fade-in {
          opacity: 0;
          animation: fadeUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .severity-card:hover {
          transform: translateY(-2px) !important;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08) !important;
        }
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
        .ant-btn-primary:not(:disabled):hover {
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3) !important;
        }
        .ant-btn-default:not(:disabled):hover {
          border-color: #2563EB !important;
          color: #2563EB !important;
        }
        .ant-dropdown-menu-item {
          padding: 6px 12px !important;
        }
        .ant-dropdown-menu-item-icon {
          min-width: 20px !important;
        }
        @media (max-width: 900px) {
          .input-split-panel {
            flex-direction: column !important;
          }
        }
        @media (max-width: 768px) {
          .review-split-panel {
            flex-direction: column !important;
          }
          .review-left-panel {
            width: 100% !important;
            min-width: unset !important;
            height: auto !important;
            max-height: 50vh !important;
          }
          .review-right-panel {
            width: 100% !important;
          }
        }
        @keyframes pulse-highlight {
          0% { box-shadow: 0 0 0 0 rgba(37, 99, 235, 0.4); }
          70% { box-shadow: 0 0 0 6px rgba(37, 99, 235, 0); }
          100% { box-shadow: 0 0 0 0 rgba(37, 99, 235, 0); }
        }
      `}</style>
    </Layout>
  );
};

const App: React.FC = () => {
  return (
    <I18nProvider>
      <ConfigProvider
        theme={{
          algorithm: theme.defaultAlgorithm,
          token: {
            colorPrimary: '#2563EB',
            borderRadius: 8,
            colorBgContainer: '#fff',
            colorBorder: '#E2E8F0',
            colorBgElevated: '#fff',
          },
          components: {
            Button: {
              primaryShadow: '0 1px 2px rgba(37, 99, 235, 0.2)',
            },
            Card: {
              paddingLG: 24,
            },
          },
        }}
      >
        <AppContent />
      </ConfigProvider>
    </I18nProvider>
  );
};

export default App;
