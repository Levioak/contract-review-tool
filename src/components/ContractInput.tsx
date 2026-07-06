import React, { useState, useCallback, forwardRef, useImperativeHandle } from 'react';
import { Upload, Button, Input, Tabs, message as antMsg, Space, Typography, Progress } from 'antd';
import { UploadOutlined, FileTextOutlined, InboxOutlined, CopyOutlined, ScanOutlined } from '@ant-design/icons';
import type { RcFile } from 'antd/es/upload/interface';
import { parseFile, parsePdfWithOcr, isLikelyScannedPdf } from '../utils/parser';
import type { OcrProgress } from '../utils/parser';
import { useI18n } from '../i18n';

const { TextArea } = Input;
const { Dragger } = Upload;
const { Text } = Typography;

const cnExample = `产品销售合同

合同编号：XS-2024-001

甲方（买方）：XX科技有限公司
乙方（卖方）：YY设备制造有限公司

第一条 产品及价格
1.1 乙方向甲方提供智能生产设备5套，总价人民币500万元（含税）。
1.2 本合同价格为固定价格，合同有效期内不因任何因素调整。

第二条 付款方式
2.1 合同签订后甲方支付合同总价的10%作为预付款（50万元）。
2.2 设备交付验收合格后，甲方在收到乙方开具的增值税专用发票后90日内支付剩余款项。
2.3 甲方收到业主回款后再向乙方支付本合同款项。
2.4 质保金为合同总额的10%，质保期届满后30日内无息退还。

第三条 交付与验收
3.1 乙方应在收到预付款后60日内完成设备交付。
3.2 验收标准以甲方要求为准，由甲方单方确定是否合格。
3.3 验收合格后双方签署验收确认书，验收不合格乙方应在15日内整改。

第四条 质量保证
4.1 乙方对产品提供5年质保期，自验收合格之日起计算。
4.2 质保期内乙方免费维修一切问题，包括但不限于日常维护和耗材更换。

第五条 违约责任
5.1 乙方逾期交货，每逾期一天按合同总价的千分之三支付违约金。
5.2 甲方逾期付款，每逾期一天按未付款项的万分之五支付违约金。
5.3 乙方违约给甲方造成损失的，应赔偿甲方的一切实际损失，包括但不限于直接损失、间接损失和预期利益损失。

第六条 知识产权
6.1 乙方在履行合同过程中产生的技术成果和知识产权归甲方所有。
6.2 乙方授权甲方在全球范围内永久、免费使用乙方在本项目中使用的背景知识产权。

第七条 保密条款
7.1 乙方应对本合同内容永久保密，未经甲方书面同意不得向任何第三方披露。
7.2 乙方违反保密义务应赔偿甲方因此遭受的一切损失。

第八条 争议解决
8.1 本合同争议由甲方所在地人民法院管辖。
8.2 本合同适用中华人民共和国法律。

第九条 不可抗力
9.1 不可抗力仅指自然灾害，不包括疫情、政府行为、政策变更等。`;

const intlExample = `SOFTWARE SUBSCRIPTION AGREEMENT

Agreement Number: SAAS-2024-INTL-001

This Agreement is entered into by and between:

Party A (Customer): GlobalTech Inc., a Delaware corporation, 100 Innovation Drive, San Francisco, CA 94105, USA

Party B (Provider): Asia Solutions Pte. Ltd., 1 Raffles Place, #20-01 One Raffles Place, Singapore 048616

1. SERVICES AND SLA
1.1 Provider shall provide the cloud-based platform services as described in Exhibit A.
1.2 Provider shall maintain a monthly service availability of at least 99.5%.
1.3 If availability falls below 99.5%, Provider shall issue a service credit equal to 5% of the monthly fee for each 0.5% below the target.
1.4 The maximum service credit in any calendar month shall not exceed 25% of the monthly fee.

2. FEES AND PAYMENT
2.1 The total fees for the Services shall be USD 480,000 per annum.
2.2 Provider shall invoice Customer annually in advance. Customer shall pay all invoices within 90 days of receipt.
2.3 All payments shall be made in United States Dollars. Provider shall bear all foreign exchange risk.
2.4 Customer shall have the right to set off against any amounts payable under this Agreement any amounts disputed in good faith.

3. DATA PROTECTION AND PRIVACY
3.1 Customer Data may be stored and processed in Singapore, the United States, and the European Union.
3.2 To the extent Provider processes any Personal Data on behalf of Customer, Provider shall be a data processor and Customer shall be a data controller.
3.3 Provider may engage sub-processors for data processing activities.
3.4 Upon termination of this Agreement, Provider shall delete all Customer Data within 30 days.

4. INTELLECTUAL PROPERTY
4.1 All intellectual property rights in the platform and software remain vested in Provider.
4.2 Customer is granted a worldwide, perpetual, irrevocable, royalty-free license to use any deliverables developed under this Agreement.

5. CONFIDENTIALITY
5.1 The receiving party shall protect the disclosing party's Confidential Information for a period of 5 years from the date of disclosure.
5.2 The receiving party shall indemnify the disclosing party against all losses resulting from any unauthorized disclosure.

6. REPRESENTATIONS AND WARRANTIES
6.1 Each party represents that it has not and will not violate any applicable anti-bribery or anti-corruption laws, including the U.S. Foreign Corrupt Practices Act and the UK Bribery Act 2010.
6.2 Provider represents that it has implemented appropriate technical and organizational measures to protect Customer Data.

7. INDEMNIFICATION
7.1 Provider shall defend, indemnify, and hold Customer harmless from and against any and all claims, losses, liabilities, and expenses arising out of any third-party claim that the Services infringe any intellectual property rights.

8. LIMITATION OF LIABILITY
8.1 Provider's total liability arising out of this Agreement shall not exceed the total fees paid by Customer in the 12 months preceding the claim.
8.2 The limitation in Section 8.1 shall not apply to: (i) indemnification obligations, (ii) breach of confidentiality.

9. TERM AND TERMINATION
9.1 This Agreement shall commence on the Effective Date and continue for an initial term of 3 years.
9.2 This Agreement shall automatically renew for successive one-year periods unless either party gives 30 days' written notice of non-renewal.

10. GOVERNING LAW AND DISPUTE RESOLUTION
10.1 This Agreement shall be governed by and construed in accordance with the laws of England and Wales.
10.2 Any dispute arising out of this Agreement shall be referred to and finally resolved by arbitration administered by the Singapore International Arbitration Centre (SIAC).
10.3 The seat of arbitration shall be Singapore. The language of the arbitration shall be English.

11. FORCE MAJEURE
11.1 Neither party shall be liable for any failure or delay if caused by events beyond its reasonable control, including but not limited to acts of God, war, terrorism, fire, flood, earthquake, or natural disasters.

12. ASSIGNMENT
12.1 Neither party may assign this Agreement without the prior written consent of the other party.

13. SANCTIONS AND EXPORT CONTROL
13.1 Each party represents that it is not located in a country subject to a U.S. government embargo, and is not listed on any U.S. government list of prohibited or restricted parties.

14. WITHHOLDING TAXES
14.1 All payments shall be made free and clear of any deductions or withholding. If Customer is required to deduct or withhold any taxes, Customer shall gross up the payment so that Provider receives the full amount.`;

interface ContractInputProps {
  onAnalyze: (text: string) => void;
  loading: boolean;
}

export interface ContractInputRef {
  loadExample: (type: 'cn' | 'intl') => void;
}

const ContractInput = forwardRef<ContractInputRef, ContractInputProps>(({ onAnalyze, loading }, ref) => {
  const { t } = useI18n();
  const [pastedText, setPastedText] = useState('');
  const [uploadedText, setUploadedText] = useState('');
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [activeTab, setActiveTab] = useState('paste');
  const [uploading, setUploading] = useState(false);
  const [ocrRunning, setOcrRunning] = useState(false);
  const [ocrProgress, setOcrProgress] = useState<OcrProgress | null>(null);
  const [needsOcr, setNeedsOcr] = useState(false);
  const [ocrPdfFile, setOcrPdfFile] = useState<RcFile | null>(null);

  useImperativeHandle(ref, () => ({
    loadExample(type: 'cn' | 'intl') {
      if (type === 'cn') {
        setPastedText(cnExample);
        setActiveTab('paste');
      } else {
        setPastedText(intlExample);
        setActiveTab('paste');
      }
    },
  }));

  const handlePasteAnalyze = () => {
    if (!pastedText.trim()) {
      antMsg.warning(t('input.paste.placeholder'));
      return;
    }
    onAnalyze(pastedText);
  };

  const handleUploadAnalyze = () => {
    if (!uploadedText.trim()) {
      antMsg.warning(t('input.upload.empty'));
      return;
    }
    onAnalyze(uploadedText);
  };

  const handleFile = useCallback(async (file: RcFile): Promise<false> => {
    setUploading(true);
    setNeedsOcr(false);
    setOcrPdfFile(null);
    try {
      const { text, fileName } = await parseFile(file);
      if (!text.trim()) {
        // 空文本 — 可能是扫描版 PDF
        const ext = file.name.split('.').pop()?.toLowerCase();
        if (ext === 'pdf') {
          antMsg.info('检测到扫描版PDF，可以使用 OCR 识别');
          setNeedsOcr(true);
          setOcrPdfFile(file);
          setUploadedFileName(fileName);
          setUploadedText('');
        } else {
          antMsg.warning(t('input.upload.empty'));
        }
      } else {
        setUploadedText(text);
        setUploadedFileName(fileName);
        antMsg.success(t('input.upload.success', { name: fileName, len: text.length }));
      }
    } catch (err) {
      antMsg.error(err instanceof Error ? err.message : 'File parse failed');
    } finally {
      setUploading(false);
    }
    return false;
  }, [t]);

  const handleOcr = useCallback(async () => {
    if (!ocrPdfFile) return;
    setOcrRunning(true);
    setOcrProgress({ page: 0, total: 1, pageProgress: 0, label: '正在启动 OCR...' });
    try {
      const result = await parsePdfWithOcr(ocrPdfFile, (progress) => {
        setOcrProgress({ ...progress });
      });
      setUploadedText(result.text);
      setNeedsOcr(false);
      antMsg.success(t('input.upload.success', { name: ocrPdfFile.name, len: result.text.length }));
    } catch (err) {
      antMsg.error('OCR 识别失败: ' + (err instanceof Error ? err.message : '未知错误'));
    } finally {
      setOcrRunning(false);
      setOcrProgress(null);
    }
  }, [ocrPdfFile, t]);

  const handleRemove = () => {
    setUploadedText('');
    setUploadedFileName('');
    setNeedsOcr(false);
    setOcrPdfFile(null);
  };

  const handleCopyExample = () => {
    setPastedText(cnExample);
    setActiveTab('paste');
    antMsg.success(t('input.example.cn'));
  };

  const handleCopyIntlExample = () => {
    setPastedText(intlExample);
    setActiveTab('paste');
    antMsg.success(t('input.example.intl'));
  };

  const handleClearPaste = () => {
    setPastedText('');
  };

  return (
    <div>
      <div style={{ marginBottom: 12, textAlign: 'right' }}>
        <Space>
          <Button icon={<CopyOutlined />} size="small" type="link" onClick={handleCopyExample}>
            {t('input.example.cn')}
          </Button>
          <Button icon={<CopyOutlined />} size="small" type="link" onClick={handleCopyIntlExample}>
            {t('input.example.intl')}
          </Button>
        </Space>
      </div>

      <Tabs activeKey={activeTab} onChange={setActiveTab} items={[
        {
          key: 'paste',
          label: (
            <span>
              <CopyOutlined /> {t('input.tab.paste')}
            </span>
          ),
          children: (
            <div>
              <TextArea
                rows={12}
                placeholder={t('input.paste.placeholder')}
                value={pastedText}
                onChange={(e) => setPastedText(e.target.value)}
                style={{ fontFamily: 'monospace', fontSize: 14 }}
              />
              <div style={{ marginTop: 8, textAlign: 'right', minHeight: 24 }}>
                {pastedText.trim() && (
                  <Button size="small" type="link" danger onClick={handleClearPaste}>
                    {t('input.clear')}
                  </Button>
                )}
              </div>
              <div style={{ marginTop: 8, textAlign: 'center' }}>
                <Button
                  type="primary"
                  size="large"
                  icon={<FileTextOutlined />}
                  onClick={handlePasteAnalyze}
                  loading={loading}
                  disabled={!pastedText.trim()}
                >
                  {t('input.analyze')}
                </Button>
              </div>
            </div>
          ),
        },
        {
          key: 'upload',
          label: (
            <span>
              <UploadOutlined /> {t('input.tab.upload')}
            </span>
          ),
          children: (
            <div>
              <Dragger
                accept=".txt,.docx,.pdf"
                showUploadList={false}
                beforeUpload={handleFile as unknown as (file: RcFile, fileList: RcFile[]) => false}
              >
                {uploading ? (
                  <div style={{ padding: 24, textAlign: 'center' }}>
                    <FileTextOutlined style={{ fontSize: 48, color: '#1890FF' }} />
                    <p style={{ marginTop: 12, fontWeight: 'bold' }}>{t('input.upload.parsing')}</p>
                  </div>
                ) : ocrRunning ? (
                  <div style={{ padding: 24, textAlign: 'center' }}>
                    <ScanOutlined style={{ fontSize: 48, color: '#1890FF' }} />
                    <p style={{ marginTop: 12, fontWeight: 'bold' }}>OCR 识别中...</p>
                    {ocrProgress && (
                      <div style={{ padding: '0 20px' }}>
                        <Progress
                          percent={Math.round(((ocrProgress.page - 1) / ocrProgress.total + ocrProgress.pageProgress / ocrProgress.total) * 100)}
                          size="small"
                          status="active"
                        />
                        <Text type="secondary" style={{ fontSize: 12, marginTop: 4, display: 'block' }}>
                          {ocrProgress.label}
                        </Text>
                      </div>
                    )}
                  </div>
                ) : needsOcr ? (
                  <div style={{ padding: 24 }}>
                    <InboxOutlined style={{ fontSize: 48, color: '#1890FF' }} />
                    <p style={{ marginTop: 12, fontWeight: 'bold' }}>{uploadedFileName}</p>
                    <Text type="secondary">该 PDF 未包含可提取的文本，可能是扫描件</Text>
                  </div>
                ) : uploadedText ? (
                  <div style={{ padding: 24 }}>
                    <FileTextOutlined style={{ fontSize: 48, color: '#1890FF' }} />
                    <p style={{ marginTop: 12, fontWeight: 'bold' }}>{uploadedFileName}</p>
                    <Text type="secondary">{t('input.upload.success', { name: '', len: uploadedText.length })}</Text>
                  </div>
                ) : (
                  <div style={{ padding: 24 }}>
                    <InboxOutlined style={{ fontSize: 48, color: '#1890FF' }} />
                    <p style={{ marginTop: 12, fontWeight: 'bold' }}>{t('input.analyze')}</p>
                    <Text type="secondary">{t('input.upload.hint')}</Text>
                    <br />
                    <Text type="secondary">{t('input.upload.pdfHint')}</Text>
                  </div>
                )}
              </Dragger>

              {needsOcr && (
                <div style={{ marginTop: 12, textAlign: 'center' }}>
                  <Space>
                    <Button size="small" onClick={() => { setNeedsOcr(false); setUploadedText(''); setUploadedFileName(''); }}>
                      {t('input.upload.remove')}
                    </Button>
                    <Button type="primary" icon={<ScanOutlined />} onClick={handleOcr} loading={ocrRunning} size="large">
                      OCR 识别
                    </Button>
                  </Space>
                </div>
              )}

              {uploadedText && !needsOcr && (
                <div style={{ marginTop: 12 }}>
                  <div style={{
                    maxHeight: 200,
                    overflow: 'auto',
                    background: '#F5F5F5',
                    padding: 12,
                    borderRadius: 6,
                    fontFamily: 'monospace',
                    fontSize: 13,
                    whiteSpace: 'pre-wrap',
                    lineHeight: 1.6,
                  }}>
                    {uploadedText.slice(0, 2000)}
                    {uploadedText.length > 2000 && '...（content truncated）'}
                  </div>
                  <div style={{ marginTop: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Button size="small" onClick={handleRemove}>{t('input.upload.remove')}</Button>
                    <Text type="secondary">{uploadedText.length} {t('chart.items')}</Text>
                  </div>
                  <div style={{ marginTop: 12, textAlign: 'center' }}>
                    <Button
                      type="primary"
                      size="large"
                      icon={<FileTextOutlined />}
                      onClick={handleUploadAnalyze}
                      loading={loading}
                    >
                      {t('input.analyze')}
                    </Button>
                  </div>
                </div>
              )}
            </div>
          ),
        },
      ]} />
    </div>
  );
});

export default ContractInput;
