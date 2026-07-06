/** 风险等级 */
export type RiskSeverity = 'high' | 'medium' | 'low';

/** 风险类别（含国际化扩展） */
export type RiskCategory =
  | '付款条款'
  | '价格条款'
  | '违约条款'
  | '交付验收'
  | '知识产权'
  | '保密条款'
  | '质保条款'
  | '税务条款'
  | '管辖争议'
  | '管辖争议(国际)'
  | '不可抗力'
  | '国际合规'
  | '数据隐私'
  | '跨境税务'
  | '合同管理'
  | '国际贸易'
  | '服务与SLA';

/** 风险规则定义 */
export interface RiskRule {
  id: string;
  category: RiskCategory;
  severity: RiskSeverity;
  title: string;
  /** 英文标题（国际化支持） */
  titleEn?: string;
  keywords: string[];
  /** 英文关键词 */
  keywordsEn?: string[];
  patterns: RegExp[];
  description: string;
  /** 英文描述 */
  descriptionEn?: string;
  riskAnalysis: string;
  suggestion: string;
  /** 英文建议 */
  suggestionEn?: string;
  /** 英文风险分析 */
  riskAnalysisEn?: string;
  legalBasis?: string;
  /** 法律依据英文 */
  legalBasisEn?: string;
  /** 适用地区: cn/global/both */
  region?: 'cn' | 'global' | 'both';
}

/** 风险发现结果 */
export interface RiskFinding {
  ruleId: string;
  category: RiskCategory;
  severity: RiskSeverity;
  title: string;
  titleEn?: string;
  matchedText: string;
  matchIndex?: number;  // 匹配段落在原文中的起始字符位置
  description: string;
  descriptionEn?: string;
  riskAnalysis: string;
  riskAnalysisEn?: string;
  suggestion: string;
  suggestionEn?: string;
  legalBasis?: string;
  legalBasisEn?: string;
}

/** 风险评分 */
export interface RiskScore {
  /** 总分 0-100 */
  total: number;
  /** 等级: critical/high/moderate/low */
  level: 'critical' | 'high' | 'moderate' | 'low';
  /** 标签 */
  label: string;
}

/** 评审结果汇总 */
export interface ReviewSummary {
  total: number;
  highCount: number;
  mediumCount: number;
  lowCount: number;
  categoryCount: Record<string, number>;
  /** 风险评分（新增） */
  riskScore?: RiskScore;
}

/** 评审报告 */
export interface ReviewReport {
  contractText: string;
  findings: RiskFinding[];
  summary: ReviewSummary;
  reviewTime: string;
}

/** 导入的风险规则（Excel/JSON 导入的平面结构） */
export interface ImportedRuleRow {
  id: string;
  category: string;
  severity: RiskSeverity;
  title: string;
  /** 逗号分隔的关键词 */
  keywords: string;
  /** 逗号分隔的正则表达式 */
  patterns: string;
  description: string;
  riskAnalysis: string;
  suggestion: string;
  legalBasis?: string;
}

/** 合同关键内容提取结果 */
export interface ExtractedContent {
  partyA?: string;
  partyB?: string;
  totalAmount?: string;
  currency?: string;
  paymentTerm?: string;
  advanceRate?: string;
  retentionRate?: string;
  warrantyPeriod?: string;
  acceptancePeriod?: string;
  contractTerm?: string;
  jurisdiction?: string;
  governingLaw?: string;
}

/** 规则选择模式 */
export type RuleSelectionMode = 'builtin' | 'custom' | 'all';
