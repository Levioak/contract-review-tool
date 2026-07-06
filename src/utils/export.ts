import * as XLSX from 'xlsx';
import type { RiskFinding, ReviewSummary } from '../types';
import { getRiskLabel } from './rules';

interface ExportData {
  序号: number;
  风险类别: string;
  风险等级: string;
  风险标题: string;
  问题描述: string;
  风险分析: string;
  优化建议: string;
  '匹配原文(摘要)': string;
}

/**
 * 导出评审结果为 Excel 文件
 */
export function exportToExcel(
  findings: RiskFinding[],
  summary: ReviewSummary,
  fileName: string = '合同评审报告',
  lang: 'zh' | 'en' = 'zh'
): void {
  const isEn = lang === 'en';
  const wb = XLSX.utils.book_new();

  const riskScore = summary.riskScore;
  const summaryData = [
    [isEn ? 'Contract Financial Risk Review Report' : '合同财务风险评审报告'],
    [],
    [isEn ? 'Review Time' : '评审时间', new Date().toLocaleString(isEn ? 'en-US' : 'zh-CN')],
    [isEn ? 'Total Risks' : '风险总数', summary.total.toString()],
    [isEn ? 'High Risk' : '高风险', summary.highCount.toString()],
    [isEn ? 'Medium Risk' : '中风险', summary.mediumCount.toString()],
    [isEn ? 'Low Risk' : '低风险', summary.lowCount.toString()],
    ...(riskScore ? [[isEn ? 'Risk Score' : '综合风险评分', `${riskScore.total}/100`], [isEn ? 'Risk Level' : '风险等级', riskScore.label]] : []),
    [],
    ...Object.entries(summary.categoryCount).map(([category, count]) => [category, count.toString()]),
  ];
  const summarySheet = XLSX.utils.aoa_to_sheet(summaryData);
  XLSX.utils.book_append_sheet(wb, summarySheet, isEn ? 'Summary' : '评审摘要');

  const detailData: ExportData[] = findings.map((f, idx) => ({
    序号: idx + 1,
    风险类别: f.category,
    风险等级: getRiskLabel(f.severity),
    风险标题: f.title,
    问题描述: isEn && f.titleEn ? f.titleEn + ' - ' + f.description : f.description,
    风险分析: f.riskAnalysis,
    优化建议: f.suggestion,
    '匹配原文(摘要)': f.matchedText.slice(0, 200),
  }));

  const detailSheet = XLSX.utils.json_to_sheet(detailData);
  detailSheet['!cols'] = [
    { wch: 6 }, { wch: 12 }, { wch: 10 }, { wch: 25 },
    { wch: 35 }, { wch: 45 }, { wch: 45 }, { wch: 50 },
  ];
  XLSX.utils.book_append_sheet(wb, detailSheet, isEn ? 'Details' : '风险明细');

  const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  const blob = new Blob([wbout], { type: 'application/octet-stream' });
  downloadBlob(blob, `${fileName}_${dateStr()}.xlsx`);
}

/**
 * 导出为 Word (HTML 格式，.doc 扩展名)
 */
export function exportToWord(
  findings: RiskFinding[],
  summary: ReviewSummary,
  contractText: string,
  fileName: string = '合同评审报告',
  lang: 'zh' | 'en' = 'zh'
): void {
  const isEn = lang === 'en';
  const score = summary.riskScore;
  const date = new Date().toLocaleString(isEn ? 'en-US' : 'zh-CN');

  const catRows = Object.entries(summary.categoryCount)
    .map(([cat, count]) => `<tr><td>${cat}</td><td style="text-align:center">${count}</td></tr>`)
    .join('');

  const detailRows = findings.map((f, i) => `
    <tr>
      <td style="text-align:center">${i + 1}</td>
      <td>${f.category}</td>
      <td style="text-align:center"><b>${getRiskLabel(f.severity)}</b></td>
      <td>${f.title}</td>
      <td>${f.description}</td>
      <td>${f.suggestion}</td>
    </tr>
  `).join('');

  const html = `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>${isEn ? 'Contract Risk Review Report' : '合同财务风险评审报告'}</title>
<style>
  body { font-family: 'Microsoft YaHei', 'SimSun', Arial, sans-serif; padding: 40px; color: #333; }
  h1 { color: #0A1628; border-bottom: 3px solid #2563EB; padding-bottom: 10px; }
  h2 { color: #1E293B; margin-top: 30px; }
  table { width: 100%; border-collapse: collapse; margin: 16px 0; }
  th { background: #F1F5F9; text-align: left; padding: 8px 12px; border: 1px solid #E2E8F0; }
  td { padding: 8px 12px; border: 1px solid #E2E8F0; }
  .summary-box { background: #F8FAFC; padding: 16px; border-radius: 8px; margin: 16px 0; }
  .risk-high { background: #FEF2F2; }
  .risk-medium { background: #FFFBEB; }
  .footer { margin-top: 40px; color: #94A3B8; font-size: 12px; text-align: center; }
</style>
</head>
<body>
  <h1>${isEn ? 'Contract Financial Risk Review Report' : '合同财务风险评审报告'}</h1>
  <p>${isEn ? 'Review Time' : '评审时间'}: ${date} | ${isEn ? 'Total' : '风险总数'}: ${summary.total}</p>
  <div class="summary-box">
    <p><b>${isEn ? 'Risk Overview' : '风险总览'}:</b> ${isEn ? 'High' : '高风险'} ${summary.highCount} / ${isEn ? 'Medium' : '中风险'} ${summary.mediumCount} / ${isEn ? 'Low' : '低风险'} ${summary.lowCount}${score ? ` | ${isEn ? 'Score' : '综合评分'}: ${score.total}/100 (${score.label})` : ''}</p>
  </div>

  <h2>${isEn ? 'Category Distribution' : '类别分布'}</h2>
  <table><thead><tr><th>${isEn ? 'Category' : '类别'}</th><th style="text-align:center">${isEn ? 'Count' : '数量'}</th></tr></thead><tbody>${catRows}</tbody></table>

  <h2>${isEn ? 'Risk Details' : '风险明细'} (${findings.length})</h2>
  <table><thead><tr>
    <th style="text-align:center">#</th><th>${isEn ? 'Category' : '类别'}</th><th style="text-align:center">${isEn ? 'Severity' : '等级'}</th><th>${isEn ? 'Title' : '标题'}</th><th>${isEn ? 'Description' : '描述'}</th><th>${isEn ? 'Suggestion' : '建议'}</th>
  </tr></thead><tbody>${detailRows}</tbody></table>

  <div class="footer">${isEn ? 'Generated by Contract Financial Risk Review Tool' : '由合同财务风险评审工具生成'} | ${date}</div>
</body></html>`;

  const blob = new Blob([html], { type: 'application/msword' });
  downloadBlob(blob, `${fileName}_${dateStr()}.doc`);
}

/**
 * 导出为 PDF (通过浏览器打印)
 */
export function exportToPdf(
  findings: RiskFinding[],
  summary: ReviewSummary,
  contractText: string,
  lang: 'zh' | 'en' = 'zh'
): void {
  const isEn = lang === 'en';
  const score = summary.riskScore;

  const detailRows = findings.map((f, i) => `
    <tr${f.severity === 'high' ? ' class="rh"' : f.severity === 'medium' ? ' class="rm"' : ''}>
      <td style="text-align:center">${i + 1}</td>
      <td>${f.category}</td>
      <td style="text-align:center"><span class="tag tag-${f.severity}">${getRiskLabel(f.severity)}</span></td>
      <td>${f.title}</td>
      <td>${f.description}</td>
      <td>${f.suggestion}</td>
    </tr>
  `).join('');

  const printWindow = window.open('', '_blank');
  if (!printWindow) { alert(isEn ? 'Please allow popups for printing' : '请允许弹出窗口以打印'); return; }

  printWindow.document.write(`<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>${isEn ? 'Contract Risk Review Report' : '合同财务风险评审报告'}</title>
<style>
  @page { margin: 20mm 15mm; }
  body { font-family: 'Microsoft YaHei', 'SimSun', Arial, sans-serif; padding: 0; color: #333; font-size: 12px; }
  h1 { color: #0A1628; border-bottom: 2px solid #2563EB; padding-bottom: 8px; font-size: 20px; }
  h2 { color: #1E293B; margin-top: 24px; font-size: 16px; border-bottom: 1px solid #E2E8F0; padding-bottom: 6px; }
  table { width: 100%; border-collapse: collapse; margin: 12px 0; font-size: 11px; }
  th { background: #F1F5F9; text-align: left; padding: 6px 8px; border: 1px solid #CBD5E1; font-size: 11px; }
  td { padding: 5px 8px; border: 1px solid #CBD5E1; }
  .meta { color: #64748B; margin: 8px 0; }
  .summary-box { background: #F8FAFC; padding: 12px 16px; margin: 12px 0; font-size: 13px; }
  .tag { display: inline-block; padding: 2px 8px; border-radius: 3px; font-size: 11px; color: #fff; }
  .tag-high { background: #DC2626; }
  .tag-medium { background: #F59E0B; }
  .tag-low { background: #3B82F6; }
  .rh td { background: #FEF2F2; }
  .rm td { background: #FFFBEB; }
  .footer { margin-top: 40px; color: #94A3B8; font-size: 10px; text-align: center; }
  @media print { .no-print { display: none; } }
</style>
</head>
<body>
  <h1>${isEn ? 'Contract Financial Risk Review Report' : '合同财务风险评审报告'}</h1>
  <p class="meta">${isEn ? 'Review Time' : '评审时间'}: ${new Date().toLocaleString(isEn ? 'en-US' : 'zh-CN')} | ${isEn ? 'Total' : '风险总数'}: ${summary.total}</p>
  <div class="summary-box">
    <b>${isEn ? 'Risk Overview' : '风险总览'}:</b> ${isEn ? 'High' : '高风险'} ${summary.highCount} / ${isEn ? 'Medium' : '中风险'} ${summary.mediumCount} / ${isEn ? 'Low' : '低风险'} ${summary.lowCount}${score ? ` | ${isEn ? 'Score' : '综合评分'}: ${score.total}/100` : ''}
  </div>

  <h2>${isEn ? 'Risk Details' : '风险明细'} (${findings.length})</h2>
  <table><thead><tr>
    <th style="text-align:center">#</th><th>${isEn ? 'Category' : '类别'}</th><th style="text-align:center">${isEn ? 'Severity' : '等级'}</th><th>${isEn ? 'Title' : '标题'}</th><th>${isEn ? 'Description' : '问题描述'}</th><th>${isEn ? 'Suggestion' : '优化建议'}</th>
  </tr></thead><tbody>${detailRows}</tbody></table>

  <p class="footer no-print" style="margin-top:20px"><button onclick="window.print()" style="padding:8px 24px;cursor:pointer">${isEn ? 'Print / Save PDF' : '打印 / 另存为 PDF'}</button></p>
  <p class="footer">${isEn ? 'Generated by Contract Financial Risk Review Tool' : '由合同财务风险评审工具生成'}</p>
  <script>window.onload = function() { setTimeout(function() { window.print(); }, 500); };<\/script>
</body></html>`);
  printWindow.document.close();
}

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function dateStr(): string {
  return new Date().toISOString().slice(0, 10);
}
