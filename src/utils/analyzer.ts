/**
 * 增强型合同风险分析引擎
 * 
 * 核心改进：
 * 1. 多维度分析 — 不止关键词匹配，综合评估义务分配、条款对等性、缺失保护
 * 2. 甲乙双方职责分析 — 提取并比较双方的义务和责任
 * 3. 上下文感知 — 关联条款联合判断，而非孤立匹配每条规则
 * 4. 复合风险检测 — 多个低风险因素组合形成高风险
 */

import type { RiskRule, RiskFinding, RiskSeverity } from '../types';

// ==================== 分析维度定义 ====================

/** 义务类型 */
type ObligationType = '支付' | '交付' | '保密' | '质保' | '赔偿' | '配合' | '通知' | '许可' | '审计' | '维护';

/** 义务项 */
interface Obligation {
  party: '甲方' | '乙方';
  type: ObligationType;
  text: string;
  paragraphIndex: number;
  /** 是否有明确条件/限制 */
  isConditional: boolean;
  /** 是否有明确时间/期限 */
  hasDeadline: boolean;
}

/** 合同结构分析结果 */
interface ContractProfile {
  partyA: string;
  partyB: string;
  obligations: Obligation[];
  /** 条款主题分类 */
  topicClusters: Map<string, number[]>; // topic -> paragraph indices
  /** 金额相关 */
  amounts: string[];
  /** 期限相关 */
  deadlines: string[];
}

// ==================== 义务提取模式 ====================

/** 甲方义务模式 */
const PARTY_A_OBLIGATION_PATTERNS = [
  /甲方[应应当必须]((?:在[^，。；]{1,20}(?:内|前|后))?[^，。；]{4,40}(?:支付|提供|配合|承担|负责|确保|通知|交付|返还|赔偿|保修|维护|保密))/,
  /甲方[应应当必须]((?:于|在)[^，。；]{1,20}[前内][^，。；]{4,40}(?:支付|提供|配合|承担|负责))/,
  /甲方负有[^，。；]{4,40}(?:义务|责任)/,
  /甲方承担[^，。；]{4,40}(?:费用|成本|责任|风险)/,
  /由甲方[^，。；]{4,40}(?:承担|负责|支付|提供)/,
];

/** 乙方义务模式 */
const PARTY_B_OBLIGATION_PATTERNS = [
  /乙方[应应当必须]((?:在[^，。；]{1,20}(?:内|前|后))?[^，。；]{4,40}(?:交付|提供|配合|承担|负责|确保|通知|支付|赔偿|保修|维护|保密|遵守))/,
  /乙方[应应当必须]((?:于|在)[^，。；]{1,20}[前内][^，。；]{4,40}(?:交付|提供|配合|承担|负责))/,
  /乙方负有[^，。；]{4,40}(?:义务|责任)/,
  /乙方承担[^，。；]{4,40}(?:费用|成本|责任|风险)/,
  /由乙方[^，。；]{4,40}(?:承担|负责|提供|支付)/,
];

// ==================== 义务失衡分析模式 ====================

/** 义务失衡检查规则（非 RegExp，而是分析函数） */
type ImbalanceCheck = (profile: ContractProfile) => { found: boolean; detail: string; severity: RiskSeverity }[];

const IMBALANCE_CHECKS: ImbalanceCheck[] = [
  // 检查1：甲方义务 vs 乙方义务数量对比
  (profile) => {
    const aCount = profile.obligations.filter(o => o.party === '甲方').length;
    const bCount = profile.obligations.filter(o => o.party === '乙方').length;
    const results: { found: boolean; detail: string; severity: RiskSeverity }[] = [];
    if (bCount > 0 && aCount === 0) {
      results.push({
        found: true,
        detail: `合同约定了乙方${bCount}项义务，但甲方没有任何明确义务，权利义务严重不对等`,
        severity: 'high',
      });
    } else if (aCount > 0 && bCount / aCount > 3) {
      results.push({
        found: true,
        detail: `乙方义务(${bCount}项)是甲方义务(${aCount}项)的${(bCount/aCount).toFixed(1)}倍，义务分配严重不均衡`,
        severity: 'high',
      });
    } else if (bCount > aCount && aCount > 0) {
      results.push({
        found: true,
        detail: `乙方义务(${bCount}项)多于甲方义务(${aCount}项)，建议审查义务分配是否对等`,
        severity: 'medium',
      });
    }
    return results;
  },

  // 检查2：担保/保证义务集中在一方
  (profile) => {
    const bWarrants = profile.obligations.filter(o => o.party === '乙方' && (o.type === '质保' || o.type === '赔偿'));
    const aWarrants = profile.obligations.filter(o => o.party === '甲方' && (o.type === '质保' || o.type === '赔偿'));
    const results: { found: boolean; detail: string; severity: RiskSeverity }[] = [];
    if (bWarrants.length > 0 && aWarrants.length === 0) {
      results.push({
        found: true,
        detail: `乙方承担${bWarrants.length}项担保/赔偿责任，甲方未承担任何同类责任，风险单向集中于乙方`,
        severity: 'high',
      });
    }
    return results;
  },

  // 检查3：验收条款是否对等
  (profile) => {
    const acceptanceParas = profile.topicClusters.get('交付验收') || [];
    const results: { found: boolean; detail: string; severity: RiskSeverity }[] = [];
    if (acceptanceParas.length > 0) {
      const texts = acceptanceParas.map(i => profile.obligations[i]?.text || '').join('');
      const hasBuyerRights = /甲方[有权可]拒绝|甲方[有权可]提出|甲方[有权可]要求/.test(texts);
      const hasSellerRights = /乙方[有权可]要求|乙方[有权可]提出/.test(texts);
      if (hasBuyerRights && !hasSellerRights) {
        results.push({
          found: true,
          detail: '验收条款仅赋予甲方拒绝权，乙方无异议提出权和救济途径，验收权利不对等',
          severity: 'medium',
        });
      }
    }
    return results;
  },
];

// ==================== 上下文风险分析 ====================

/**
 * 上下文感知的合同分析
 * 分析合同全文，识别需要通过上下文关联才能发现的风险
 */
export function contextualAnalysis(text: string, paragraphs: string[]): RiskFinding[] {
  const findings: RiskFinding[] = [];
  const profile = buildContractProfile(text, paragraphs);

  // 分析1：义务失衡分析
  for (const check of IMBALANCE_CHECKS) {
    const results = check(profile);
    for (const r of results) {
      if (r.found) {
        findings.push({
          ruleId: 'BAL-' + findings.length.toString().padStart(3, '0'),
          category: '合同管理',
          severity: r.severity,
          title: '双方义务不对等',
          titleEn: 'Unbalanced Obligations',
          matchedText: r.detail,
          description: r.detail,
          riskAnalysis: '合同双方的权利义务应当对等。一方承担过多义务而无对等权利，可能导致合同显失公平，在争议处理时可能被认定为无效或可撤销条款。',
          suggestion: '1) 逐项核对双方的义务条款，确保大致对等；2) 为乙方的核心义务增加甲方的对等义务；3) 增加双方的违约赔偿条款应对等设置。',
          legalBasis: '《民法典》第6条：民事主体从事民事活动，应当遵循公平原则，合理确定各方的权利和义务。第151条：显失公平的民事法律行为，当事人有权请求撤销。',
        });
      }
    }
  }

  // 分析2：缺失保护条款分析 - 基于合同类型判断应包含但未包含的内容
  const missingProtectionFindings = analyzeMissingProtections(text, paragraphs, profile);
  findings.push(...missingProtectionFindings);

  // 分析3：关联条款冲突分析
  const conflictFindings = analyzeClauseConflicts(paragraphs, profile);
  findings.push(...conflictFindings);

  // 分析4：模糊/开放式条款分析
  const vagueFindings = analyzeVagueClauses(paragraphs);
  findings.push(...vagueFindings);

  // 分析5：单方优势条款分析
  const unilateralFindings = analyzeUnilateralClauses(paragraphs);
  findings.push(...unilateralFindings);

  return findings;
}

// ==================== 合同轮廓构建 ====================

function buildContractProfile(text: string, paragraphs: string[]): ContractProfile {
  const obligations: Obligation[] = [];
  const topicClusters = new Map<string, number[]>();
  const amounts: string[] = [];
  const deadlines: string[] = [];

  // 提取甲方名称
  const partyAMatch = text.match(/(?:甲方|买方|采购方|授权方|委托方)[：:]\s*([^，。\n\(（]{2,30})/);
  const partyBMatch = text.match(/(?:乙方|卖方|供应方|服务方|受托方|被授权方)[：:]\s*([^，。\n\(（]{2,30})/);

  // 分类关键词 -> 主题
  const topicKeywords: [RegExp, string][] = [
    [/付款|支付|账期|定金|预付款|尾款|质保金|保证金/, '付款条款'],
    [/价格|单价|总价|金额|报价|费率|折扣/, '价格条款'],
    [/违约|赔偿|违约金|损失|补救/, '违约条款'],
    [/交付|验收|到货|发货|签收/, '交付验收'],
    [/知识产权|专利|商标|著作权|版权|技术成果/, '知识产权'],
    [/保密|机密|商业秘密/, '保密条款'],
    [/质保|保修|质量保证|售后/, '质保条款'],
    [/税务|发票|税票|增值税/, '税务条款'],
    [/管辖|仲裁|诉讼|争议|法律适用/, '管辖争议'],
    [/不可抗力/, '不可抗力'],
    [/合规|制裁|FCPA|出口管制|反腐败/, '国际合规'],
    [/数据|隐私|个人信息|GDPR/, '数据隐私'],
    [/期限|有效期|续约|终止|解除/, '合同管理'],
    [/服务|SLA|服务水平|响应时间/, '服务与SLA'],
  ];

  for (let i = 0; i < paragraphs.length; i++) {
    const para = paragraphs[i];

    // 主题分类
    for (const [pattern, topic] of topicKeywords) {
      if (pattern.test(para)) {
        if (!topicClusters.has(topic)) topicClusters.set(topic, []);
        topicClusters.get(topic)!.push(i);
      }
    }

    // 提取义务
    for (const pat of PARTY_A_OBLIGATION_PATTERNS) {
      const m = para.match(pat);
      if (m) {
        obligations.push({
          party: '甲方',
          type: classifyObligation(para),
          text: m[0],
          paragraphIndex: i,
          isConditional: /如果|若|如|假设|一旦/.test(para),
          hasDeadline: /\d+\s*(?:天|日|月|年|工作日)/.test(para),
        });
      }
    }
    for (const pat of PARTY_B_OBLIGATION_PATTERNS) {
      const m = para.match(pat);
      if (m) {
        obligations.push({
          party: '乙方',
          type: classifyObligation(para),
          text: m[0],
          paragraphIndex: i,
          isConditional: /如果|若|如|假设|一旦/.test(para),
          hasDeadline: /\d+\s*(?:天|日|月|年|工作日)/.test(para),
        });
      }
    }

    // 提取金额
    if (/[¥$€￥]?\s*[\d,]+(?:\.\d+)?\s*(?:万?(?:元|人民币|美元|欧元)|USD|CNY|EUR)/.test(para)) {
      amounts.push(para);
    }

    // 提取期限
    if (/(\d+)\s*(?:个)?(?:工作)?[天日年内月]/.test(para)) {
      deadlines.push(para);
    }
  }

  return {
    partyA: partyAMatch?.[1] || '',
    partyB: partyBMatch?.[1] || '',
    obligations,
    topicClusters,
    amounts,
    deadlines,
  };
}

function classifyObligation(text: string): ObligationType {
  if (/支付|付款|结算|退还|退款/.test(text)) return '支付';
  if (/交付|提供|发货|供货/.test(text)) return '交付';
  if (/保密|不得泄露|不得披露/.test(text)) return '保密';
  if (/保修|质保|质量保证|维修|维护/.test(text)) return '质保';
  if (/赔偿|补偿|承担责任/.test(text)) return '赔偿';
  if (/配合|协助|支持/.test(text)) return '配合';
  if (/通知|告知|报告/.test(text)) return '通知';
  if (/许可|授权|允许/.test(text)) return '许可';
  if (/审计|检查|审核/.test(text)) return '审计';
  if (/维护|更新|升级|运营/.test(text)) return '维护';
  return '交付';
}

// ==================== 缺失保护分析 ====================

function analyzeMissingProtections(text: string, paragraphs: string[], profile: ContractProfile): RiskFinding[] {
  const findings: RiskFinding[] = [];

  // 检查是否缺少违约金条款
  const hasPenalty = /违约[金责任赔偿]/.test(text);
  if (!hasPenalty && paragraphs.length > 5) {
    findings.push({
      ruleId: 'MISS-001',
      category: '违约条款',
      severity: 'high',
      title: '缺少违约条款',
      titleEn: 'Missing Penalty Clause',
      matchedText: '合同中未发现明确的违约赔偿责任条款',
      description: '合同未约定违约情形下的赔偿责任和违约金标准，一旦发生违约，守约方索赔无明确合同依据',
      riskAnalysis: '违约金条款是合同的核心保障条款。缺少该条款意味着：1) 守约方只能依据法定标准主张赔偿，举证责任更重；2) 无法约定违约金的上限或计算方式；3) 无法通过违约条款对双方形成履约约束。',
      suggestion: '增加违约条款，约定：1) 逾期付款/交付的违约金标准和计算公式；2) 根本违约的定义和救济措施；3) 赔偿责任上限和排除情形。',
      legalBasis: '《民法典》第585条：当事人可以约定一方违约时应当根据违约情况向对方支付一定数额的违约金。',
    });
  }

  // 检查大额合同是否缺少分阶段付款
  if (profile.amounts.length > 0 && !/分期|阶段|里程碑|按[^，。；]{0,6}(?:进度|比例)/.test(text)) {
    const amountText = profile.amounts.join('');
    if (/[\d,]+[万亿]/.test(amountText) || /\d{7,}/.test(amountText.replace(/[,\s]/g, ''))) {
      findings.push({
        ruleId: 'MISS-002',
        category: '付款条款',
        severity: 'medium',
        title: '大额合同缺少分阶段付款机制',
        titleEn: 'Large Contract Missing Milestone Payments',
        matchedText: '合同金额较大但未约定分阶段付款',
        description: '大额合同未设定分阶段付款条件，资金风险集中',
        riskAnalysis: '大额合同如一次性付款或仅分两期付款，资金风险高度集中。若乙方在收款后履约不力，甲方缺乏有效的付款杠杆。分阶段里程碑付款是管理大额合同风险的基本手段。',
        suggestion: '设置与交付物/验收节点对应的分阶段付款比例：签约预付、到货/交付、验收、质保期四个节点的付款安排。',
        legalBasis: '《民法典》第634条：分期付款的买受人未支付到期价款的数额达到全部价款的五分之一，经催告后在合理期限内仍未支付到期价款的，出卖人可以请求买受人支付全部价款或者解除合同。',
      });
    }
  }

  // 检查缺少合同期限/有效期
  if (!/有效期|期限|自[^。；]{1,20}起[^。；]{1,20}(?:止|满|到期)/.test(text) && paragraphs.length > 3) {
    findings.push({
      ruleId: 'MISS-003',
      category: '合同管理',
      severity: 'medium',
      title: '缺少合同期限条款',
      titleEn: 'Missing Contract Term',
      matchedText: '合同未明确约定有效期限',
      description: '合同未约定明确的生效和终止日期，合同状态不确定',
      riskAnalysis: '缺少合同期限条款可能导致：1) 合同处于无限期有效状态，任一方难以合法终止；2) 在合同履行产生争议时，无法确定合同是否仍在有效期内；3) 续约条件和程序不明确。',
      suggestion: '增加合同期限条款，明确：1) 合同生效日期；2) 合同到期日或持续时间；3) 续约条件和程序；4) 提前终止的条件和通知期。',
      legalBasis: '《民法典》第470条：合同的内容由当事人约定，一般包括……(八) 履行期限。',
    });
  }

  return findings;
}

// ==================== 关联条款冲突分析 ====================

function analyzeClauseConflicts(paragraphs: string[], profile: ContractProfile): RiskFinding[] {
  const findings: RiskFinding[] = [];
  const fullText = paragraphs.join('\n');

  // 检查：付款周期 vs 交付期限是否匹配
  const paymentTerms = extractNumbers(/付款[^。；]{0,20}(\d+)\s*(?:天|日|个工作日)/, fullText);
  const deliveryTerms = extractNumbers(/交付[^。；]{0,20}(\d+)\s*(?:天|日|个工作日)/, fullText);
  
  for (const payDay of paymentTerms) {
    for (const delDay of deliveryTerms) {
      if (payDay > delDay * 2) {
        findings.push({
          ruleId: 'CONF-001',
          category: '付款条款',
          severity: 'medium',
          title: '付款周期远长于交付周期',
          titleEn: 'Payment Term Much Longer Than Delivery Term',
          matchedText: `交付期限${delDay}天，付款周期${payDay}天，付款周期是交付周期的${(payDay/delDay).toFixed(1)}倍`,
          description: '付款账期显著长于交付周期，可能存在现金流压力',
          riskAnalysis: '付款周期（账期）远长于交付/履约周期，乙方需长期垫付资金运营，存在现金流压力。特别是成本较高的项目，长期应收款会增加坏账风险和资金成本。',
          suggestion: '建议缩短付款账期或增加中间付款节点，使付款节奏与履约进度相匹配。可以设置签约预付款、里程碑付款和验收尾款的分阶段模式。',
          legalBasis: '《民法典》第626条：买受人应当按照约定的数额和支付方式支付价款。',
        });
      }
    }
  }

  // 检查：保密期限 vs 合同期限
  const confMonths = extractNumbers(/保密[^。；]{0,10}(?:期限|期)[^。；]{0,10}(\d+)\s*(?:年|载)/, fullText);
  const contractMonths = extractNumbers(/(?:合同|协议)[^。；]{0,5}(?:期限|有效期)[^。；]{0,10}(\d+)\s*(?:年|载)/, fullText);
  
  for (const conf of confMonths) {
    for (const ct of contractMonths) {
      if (conf >= ct * 3) {
        findings.push({
          ruleId: 'CONF-002',
          category: '保密条款',
          severity: 'medium',
          title: '保密期限远长于合同期限',
          titleEn: 'Confidentiality Period Far Exceeds Contract Term',
          matchedText: `合同期限${ct}年，保密期限${conf}年，保密期限是合同期限的${(conf/ct).toFixed(0)}倍`,
          description: '保密义务期限显著长于合同期限，长期保密义务可能不合理',
          riskAnalysis: '保密期限过长（特别是超过合同期限3年以上）可能不合理地限制了接收方对信息的后续使用。在法律实践中，过长的保密期限可能被认定为不合理限制。但在涉及商业秘密的场景中，法定保密义务可永久存续。',
          suggestion: '1) 区分一般保密信息（合同终止后2-3年）和商业秘密（法定永久保密）；2) 确保保密期限的合理性，与信息的价值相匹配。',
          legalBasis: '《反不正当竞争法》第9条：商业秘密是指不为公众所知悉、具有商业价值并经权利人采取相应保密措施的技术信息、经营信息等商业信息。',
        });
      }
    }
  }

  return findings;
}

// ==================== 模糊条款分析 ====================

function analyzeVagueClauses(paragraphs: string[]): RiskFinding[] {
  const findings: RiskFinding[] = [];

  // 检查模糊的时间表述 — 仅当段落涉及履约义务且没有具体时限时
  const vagueTimePattern = /(?:及时|尽快|适时|随时)(?!\s*(?:通知|告知|答复|回复|反馈|报告))/;
  const vagueTimeMatches: string[] = [];
  
  for (const para of paragraphs) {
    // 必须是义务性条款 (应/应当/必须)
    if (!/[应应当必须]/.test(para)) continue;
    // 包含模糊时间词
    if (!vagueTimePattern.test(para)) continue;
    // 排除已有具体时限的 (有数字+天/日/工作日/月)
    if (/\d+\s*(?:个)?(?:工作)?[天日月年小时分钟]/.test(para)) continue;
    vagueTimeMatches.push(para.trim().slice(0, 80));
  }

  if (vagueTimeMatches.length > 0) {
    const matchText = vagueTimeMatches.slice(0, 3).join('；');
    findings.push({
      ruleId: 'VAGUE-001',
      category: '合同管理',
      severity: 'medium',
      title: '履约时限不明确',
      titleEn: 'Unclear Performance Timeline',
      matchedText: matchText,
      description: `${vagueTimeMatches.length}处条款使用了"及时/尽快"等模糊时间词，且未约定具体的期限天数`,
      riskAnalysis: '"及时""尽快"等表述无法作为客观的履约标准，但在合同中也常见于通知、告知等程序性义务，风险程度需结合上下文判断。',
      suggestion: '如该义务为核心履约条款，建议将"及时""尽快"替换为具体天数，如"收到通知后5个工作日内"。',
      legalBasis: '《民法典》第511条第(四)项：履行期限不明确的，债务人可以随时履行，债权人也可以随时请求履行，但是应当给对方必要的准备时间。',
    });
  }

  // 检查主观标准 — 仅当作为验收/判断标准时
  const vagueStandardPattern = /(?:以[^，。；]{0,10}(?:满意|合理)[^，。；]{0,10}为准|令[^，。；]{0,10}满意|甲方[认为确认认定判定]合理)/;
  const vagueStdMatches: string[] = [];
  
  for (const para of paragraphs) {
    if (vagueStandardPattern.test(para)) {
      vagueStdMatches.push(para.trim().slice(0, 80));
    }
  }

  if (vagueStdMatches.length > 0) {
    const matchText = vagueStdMatches.slice(0, 3).join('；');
    findings.push({
      ruleId: 'VAGUE-002',
      category: '交付验收',
      severity: 'medium',
      title: '验收/评判标准过于主观',
      titleEn: 'Subjective Acceptance Criteria',
      matchedText: matchText,
      description: `${vagueStdMatches.length}处约定以一方"满意"或"认为合理"作为验收或评判标准，缺乏客观指标`,
      riskAnalysis: '以单方主观满意作为标准，实质赋予了该方不受约束的决定权。在验收争议中，对方无法举证证明自己已达到约定标准。',
      suggestion: '1) 将主观标准替换为可量化的客观指标（如响应时间≤2小时、错误率<0.1%）；2) 参照行业标准文件或附件中的技术规格；3) 约定独立的第三方检验机制。',
      legalBasis: '《民法典》第510条：合同生效后，当事人就质量等内容没有约定或者约定不明确的，可以协议补充。',
    });
  }

  return findings;
}

// ==================== 单方优势条款分析 ====================

function analyzeUnilateralClauses(paragraphs: string[]): RiskFinding[] {
  const findings: RiskFinding[] = [];
  const fullText = paragraphs.join('\n');

  // 检查：一方有单方解除权但对方没有对等权利
  const aTerminationParas = paragraphs.filter(p =>
    /甲方[有权可]单方|甲方保留[^，。；]{0,20}(?:解除|终止)/.test(p) ||
    /甲方[有权可][^，。；]{0,10}(?:随时|任意)[^，。；]{0,10}(?:解除|终止)/.test(p)
  );
  const bTerminationParas = paragraphs.filter(p =>
    /乙方[有权可]单方|乙方保留[^，。；]{0,20}(?:解除|终止)/.test(p) ||
    /乙方[有权可][^，。；]{0,10}(?:随时|任意)[^，。；]{0,10}(?:解除|终止)/.test(p)
  );
  
  if (aTerminationParas.length > 0 && bTerminationParas.length === 0) {
    findings.push({
      ruleId: 'UNI-001',
      category: '违约条款',
      severity: 'medium',
      title: '仅一方享有单方解除权',
      titleEn: 'Unilateral Termination Right',
      matchedText: aTerminationParas[0].trim().slice(0, 100),
      description: '合同约定了单方解除权但仅赋予了一方，对方缺乏对等救济途径',
      riskAnalysis: '单方解除权若仅赋予一方，意味着在对方违约或情势变化时，劣势方无法主动退出以减少损失。建议双方均享有在特定情形下的解除权。',
      suggestion: '增加对等的解除权条款，至少在对方根本违约或长期不履行主要义务时，双方均可解除合同。',
      legalBasis: '《民法典》第563条：有下列情形之一的，当事人可以解除合同。',
    });
  }

  // 检查：单方调价且无需对方同意
  if (/甲方[有权可][^，。；]{0,20}(?:调整|变更|修改)[^，。；]{0,10}(?:价格|费用|服务|条款)/.test(fullText) &&
      !/经[^，。；]{0,10}(?:乙方|双方|对方)[^，。；]{0,10}(?:同意|协商|确认|书面[^，。；]{0,5}(?:确认|同意))/i.test(fullText)) {
    const matchPara = paragraphs.find(p => /甲方[有权可][^，。；]{0,20}(?:调整|变更|修改)[^，。；]{0,10}(?:价格|费用|服务|条款)/.test(p));
    findings.push({
      ruleId: 'UNI-002',
      category: '价格条款',
      severity: 'high',
      title: '单方调价权未经对方同意',
      titleEn: 'Unilateral Price Adjustment',
      matchedText: matchPara?.trim().slice(0, 80) || '',
      description: '合同赋予一方单方调整价格或服务条款的权利且无需对方同意，破坏合同对等性',
      riskAnalysis: '单方调价条款赋予一方不经对方同意即变更核心商务条款的权利，严重破坏合同的确定性和对等性。对方将面临被动接受成本增加或条款恶化的风险。',
      suggestion: '1) 删除单方调价条款；2) 如需调价机制，约定客观触发条件（如CPI变动超过5%）和调价上限；3) 调价须经双方书面确认后生效。',
      legalBasis: '《民法典》第533条：合同成立后，合同的基础条件发生了重大变化，继续履行合同对于当事人一方明显不公平的，可以重新协商。',
    });
  }

  // 检查：无限责任/无上限赔偿
  if (/(?:赔偿|承担)[^，。；]{0,20}(?:所有|全部|一切)[^，。；]{0,15}(?:损失|责任|赔偿)/.test(fullText) &&
      !/(?:上限|限额|最高不超过|赔偿限额|责任上限)|不包括[^，。；]{0,10}(?:间接|利润|商誉)/.test(fullText)) {
    const matchParas = paragraphs.filter(p => /(?:赔偿|承担)[^，。；]{0,20}(?:所有|全部|一切)[^，。；]{0,15}(?:损失|责任|赔偿)/.test(p));
    findings.push({
      ruleId: 'UNI-003',
      category: '违约条款',
      severity: 'high',
      title: '赔偿责任未设上限',
      titleEn: 'Unlimited Liability',
      matchedText: matchParas[0]?.trim().slice(0, 100) || '合同要求承担全部损失但未设置赔偿上限',
      description: '约定承担全部/一切损失但未明确赔偿上限或排除间接损失',
      riskAnalysis: '无限责任条款是合同中最具风险的条款之一。赔偿金额可能远超合同价款，包括间接损失和利润损失。在极端情况下，一次违约可能危及企业存续。',
      suggestion: '1) 设置赔偿上限（通常为合同金额的100%-200%）；2) 明确排除间接损失、利润损失和商誉损失；3) 区分故意/重大过失与一般过失的责任范围。',
      legalBasis: '《民法典》第584条：损失赔偿额应当相当于因违约所造成的损失，但不得超过违约方预见到或应当预见到的损失。',
    });
  }

  return findings;
}

// ==================== 工具函数 ====================

function extractNumbers(pattern: RegExp, text: string): number[] {
  const results: number[] = [];
  let match: RegExpExecArray | null;
  const re = new RegExp(pattern.source, 'g');
  while ((match = re.exec(text)) !== null) {
    const val = parseInt(match[1], 10);
    if (!isNaN(val)) results.push(val);
  }
  return results;
}

/**
 * 获取风险颜色
 */
export function getRiskColor(severity: RiskSeverity): string {
  switch (severity) {
    case 'high': return '#EF4444';
    case 'medium': return '#F59E0B';
    case 'low': return '#3B82F6';
    default: return '#94A3B8';
  }
}
