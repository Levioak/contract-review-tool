import * as XLSX from 'xlsx';
import type { RiskRule, RiskSeverity, RiskCategory } from '../types';

/**
 * 从风险点描述中提取匹配关键词
 * 按标点符号拆分，保留有意义的短语作为关键词
 */
function extractKeywords(description: string): string[] {
  const segments = description.split(/[，。；、：！？\n\r,.;:!?]+/).filter(s => s.trim().length > 0);
  const keywords = segments.filter(s => s.length >= 3);
  return keywords.length > 0 ? keywords : [description.slice(0, 30)];
}

function normalizeSeverity(s: string): RiskSeverity {
  const v = s?.trim().toLowerCase() || '';
  if (v === 'high' || v === '高' || v === '高风险' || v === '严重') return 'high';
  if (v === 'medium' || v === '中' || v === '中风险') return 'medium';
  if (v === 'low' || v === '低' || v === '低风险' || v === '提示') return 'low';
  return 'medium';
}

/** 新旧格式的列名映射 */
const COLUMN_ALIASES: Record<string, string> = {
  // 新格式（中文）
  '风险类别': 'category',
  '风险等级': 'severity',
  '风险点描述': 'description',
  '建议方案': 'suggestion',
  '参考条款示例': 'referenceClause',
  // 旧格式兼容
  'id': 'id',
  'category': 'category',
  'severity': 'severity',
  'title': 'title',
  'keywords': 'keywords',
  'patterns': 'patterns',
  'description': 'description',
  'riskAnalysis': 'riskAnalysis',
  'suggestion': 'suggestion',
  'legalBasis': 'legalBasis',
};

function normalizeKey(key: string): string {
  const trimmed = key.trim();
  return COLUMN_ALIASES[trimmed] || trimmed;
}

/**
 * 解析导入的自定义规则数据（支持新旧格式）
 */
export function parseImportedRows(rows: Record<string, string>[]): RiskRule[] {
  const rules: RiskRule[] = [];
  let idCounter = 1;

  for (const raw of rows) {
    // 判断是新格式还是旧格式
    const hasOldFields = 'id' in raw || 'keywords' in raw || 'patterns' in raw;

    const category = (raw.category || '').trim();
    const severityStr = (raw.severity || '').trim();
    const description = (raw.description || '').trim();

    if (!category || !description) continue;

    const severity = normalizeSeverity(severityStr);

    if (hasOldFields) {
      // 旧格式：保留原逻辑以确保兼容
      const id = (raw.id || '').trim() || `CUSTOM-${String(idCounter++).padStart(3, '0')}`;
      const title = (raw.title || '').trim() || description.slice(0, 40);

      const keywords = raw.keywords
        ? raw.keywords.split(/[,，、]/).map(k => k.trim()).filter(Boolean)
        : extractKeywords(description);

      const patterns: RegExp[] = [];
      if (raw.patterns) {
        const patternStrs = raw.patterns.split(/[,，]/).map(p => p.trim()).filter(Boolean);
        for (const ps of patternStrs) {
          try { patterns.push(new RegExp(ps, 'i')); } catch { /* 忽略无效正则 */ }
        }
      }

      rules.push({
        id,
        category: category as RiskCategory,
        severity,
        title,
        keywords,
        patterns,
        description,
        riskAnalysis: raw.riskAnalysis || '',
        suggestion: raw.suggestion || '',
        legalBasis: raw.legalBasis || raw.referenceClause || undefined,
        region: 'both',
      });
    } else {
      // 新格式：简化版
      const id = `CUSTOM-${String(idCounter++).padStart(3, '0')}`;
      const title = description.length > 50 ? description.slice(0, 50) + '…' : description;
      const keywords = extractKeywords(description);

      rules.push({
        id,
        category: category as RiskCategory,
        severity,
        title,
        keywords,
        patterns: [],
        description,
        riskAnalysis: description,
        suggestion: raw.suggestion || '',
        legalBasis: raw.referenceClause || undefined,
        region: 'both',
      });
    }
  }

  return rules;
}

/**
 * 从 Excel 文件中解析风险规则
 */
export function parseExcelToRules(buffer: ArrayBuffer): RiskRule[] {
  const wb = XLSX.read(buffer, { type: 'array' });
  const sheetName = wb.SheetNames[0];
  if (!sheetName) throw new Error('Excel 文件为空');

  const sheet = wb.Sheets[sheetName];

  // 先用原始数组方式读取，第一行是表头
  const aoa: string[][] = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });
  if (aoa.length < 2) throw new Error('未读取到数据行');

  const headers = (aoa[0] as string[]).map(h => normalizeKey(h));
  const dataRows = aoa.slice(1).filter((row: string[]) => row.some(cell => cell.toString().trim() !== ''));

  if (dataRows.length === 0) throw new Error('未读取到数据行');

  const rows: Record<string, string>[] = dataRows.map((row: string[]) => {
    const obj: Record<string, string> = {};
    headers.forEach((key, idx) => {
      obj[key] = (row[idx] || '').toString().trim();
    });
    return obj;
  });

  return parseImportedRows(rows);
}

/**
 * 从 JSON 字符串中解析风险规则
 */
export function parseJsonToRules(jsonStr: string): RiskRule[] {
  const data = JSON.parse(jsonStr);
  const items: Record<string, string>[] = Array.isArray(data) ? data : [data];
  return parseImportedRows(items);
}

/**
 * 生成 Excel 导入模板（新格式）
 */
export function downloadRuleTemplate(): void {
  const template = [
    {
      '风险类别': '付款条款',
      '风险等级': '高风险',
      '风险点描述': '合同约定"背对背付款"条款，甲方收到业主回款后再向乙方支付，将业主信用风险完全转嫁给乙方',
      '建议方案': '1) 争取删除背对背付款条款；2) 如无法删除，增加最长付款期限和逾期违约金条款',
      '参考条款示例': '甲方应在收到乙方发票后XX日内付款，无论甲方是否收到业主付款',
    },
    {
      '风险类别': '价格条款',
      '风险等级': '高风险',
      '风险点描述': '合同期限超过6个月且价格完全锁定，原材料上涨风险全部由卖方承担',
      '建议方案': '1) 加入价格调整机制；2) 设置调价公式；3) 约定定期根据CPI重新协商价格',
      '参考条款示例': '如原材料价格波动超过±5%，双方应重新协商调整合同价格',
    },
    {
      '风险类别': '违约条款',
      '风险等级': '中风险',
      '风险点描述': '双方违约责任不对等，甲方违约赔偿有限而乙方违约需承担全部损失',
      '建议方案': '1) 争取双方违约责任对等；2) 设置赔偿上限；3) 明确排除间接损失',
      '参考条款示例': '任何一方违约给对方造成损失的，应赔偿直接损失，赔偿总额不超过合同金额的XX%',
    },
  ];

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(template);

  ws['!cols'] = [
    { wch: 14 },   // 风险类别
    { wch: 12 },   // 风险等级
    { wch: 50 },   // 风险点描述
    { wch: 50 },   // 建议方案
    { wch: 40 },   // 参考条款示例
  ];

  // 添加说明行
  XLSX.utils.sheet_add_aoa(ws, [
    ['风险类别（必填）', '风险等级（必填）', '风险点描述（必填）', '建议方案', '参考条款示例'],
    [],
    ['如：付款条款、违约条款、价格条款等', '高风险 / 中风险 / 低风险', '描述该风险的特征和判断依据', '给出修改建议或谈判策略', '示例条款文本，供参考比照'],
  ], { origin: 'A2' });

  XLSX.utils.book_append_sheet(wb, ws, '风险规则模板');
  const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  const blob = new Blob([wbout], { type: 'application/octet-stream' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = '风险规则导入模板.xlsx';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
