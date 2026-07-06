import type { ExtractedContent } from '../types';

interface ExtractionRule {
  name: keyof ExtractedContent;
  patterns: RegExp[];
  clean?: (match: string) => string;
}

const rules: ExtractionRule[] = [
  {
    name: 'partyA',
    patterns: [
      // 中文：甲方 / 买方 / 采购方 / 委托方 / 授权方 / 需求方 / 购买方 / 承租方 / 许可方 / 发包方
      /(?:甲方|买方|采购方|委托方|授权方|需求方|购买方|承租方|许可方|发包方|出让人|招标方|加盟品牌)[：:]\s*([^，。\n\(（\t]{2,30})/,
      /(?:Party A|Client|Buyer|Licensee|Lessee|Employer)[：:]\s*([^，。\n,]{2,40})/i,
    ],
    clean: (m) => m.replace(/^(?:甲方|买方|采购方|委托方|授权方|需求方|购买方|承租方|许可方|发包方|出让人|招标方|加盟品牌)[：:]\s*/i, '').replace(/^(?:Party A|Client|Buyer|Licensee|Lessee|Employer)[：:]\s*/i, '').trim(),
  },
  {
    name: 'partyB',
    patterns: [
      // 中文：乙方 / 卖方 / 供应商 / 承包方 / 服务方 / 受托方 / 被授权方 / 出租方 / 被许可方 / 承揽方
      /(?:乙方|卖方|供应商|承包方|服务方|受托方|被授权方|出租方|被许可方|承揽方|受让人|中标方|加盟商)[：:]\s*([^，。\n\(（\t]{2,30})/,
      /(?:Party B|Provider|Supplier|Seller|Licensee|Lessor|Contractor|Vendor)[：:]\s*([^，。\n,]{2,40})/i,
      // 也支持甲方/乙方在括号或其它结构中
      /甲方[：:]\s*([^，。\n\(（]{2,30})/,
    ],
    clean: (m) => m.replace(/^(?:乙方|卖方|供应商|承包方|服务方|受托方|被授权方|出租方|被许可方|承揽方|受让人|中标方|加盟商|Party B|Provider|Supplier|Seller|Licensee|Lessor|Contractor|Vendor)[：:]\s*/i, '').trim(),
  },
  {
    name: 'totalAmount',
    patterns: [
      // 金额：支持各种格式
      /(?:总价|合同金额|合同总价|总额|合同额|总金额|合同价款|价款|成交价)[^。；\n]{0,20}[¥$€￥]?\s*[\d,]+(?:\.\d+)?\s*(?:万?(?:元(?:人民币)?|人民币|美元|欧元|英镑|日元)|USD|CNY|EUR|GBP|JPY|HKD)?/,
      /(?:价款[^。；\n]{0,10}[为是])[^。；\n]{0,20}[¥$€￥]?\s*[\d,]+(?:\.\d+)?/,
      /(?:金额[^。；\n]{0,5}[为是：:])[^。；\n]{0,20}[¥$€￥]?\s*[\d,]+(?:\.\d+)?/,
      /(?:Total|Contract Value|contract[^.]{0,20}value|Purchase Price|Price)[^.]{0,20}[$€£¥]?\s*[\d,]+(?:\.\d+)?/i,
    ],
    clean: (m) => m.trim(),
  },
  {
    name: 'currency',
    patterns: [
      /(?:人民币|美元|欧元|英镑|日元|港元|港币|新台币|加元|澳元|瑞士法郎|新加坡元)/,
      /(?:USD|CNY|EUR|GBP|JPY|HKD|TWD|CAD|AUD|CHF|SGD)/,
      /[¥$€£￥]/,  // 货币符号
    ],
    clean: (m) => {
      const map: Record<string, string> = {
        '人民币': 'CNY', '美元': 'USD', '欧元': 'EUR', '英镑': 'GBP',
        '日元': 'JPY', '港元': 'HKD', '港币': 'HKD', '新台币': 'TWD',
        '加元': 'CAD', '澳元': 'AUD', '瑞士法郎': 'CHF', '新加坡元': 'SGD',
        '¥': 'CNY', '$': 'USD', '€': 'EUR', '£': 'GBP', '￥': 'CNY',
      };
      const key = m.trim();
      return map[key] || key;
    },
  },
  {
    name: 'paymentTerm',
    patterns: [
      /(\d+)\s*(?:个)?(?:工作)?[天日][^，。；\n]{0,8}(?:内)[^，。；\n]{0,10}(?:付|支|结|清)/,
      /(?:付|支)[^，。；\n]{0,10}(?:期限|周期|账期)[^，。；\n]{0,10}(\d+)\s*(?:个)?(?:工作)?[天日]/,
      /[为是](\d+)\s*(?:个)?(?:工作)?[天日][^，。；\n]{0,8}(?:付|支|结|清)/,
      /(\d+)\s*(?:day|Day)[^.]{0,10}(?:pay|payment|net)/i,
      /net\s*(\d+)/i,
    ],
    clean: (m) => {
      const n = m.match(/\d+/)?.[0];
      return n ? `${n}天` : m.trim();
    },
  },
  {
    name: 'advanceRate',
    patterns: [
      /(?:预付|首付|订金|定金|预付款|首付款)[^。；\n]{0,10}(\d+)%/,
      /(\d+)%\s*(?:预付|首付|订金|定金)/,
      /(?:advance|down\s*payment|deposit|upfront)[^.]{0,10}(\d+)%/i,
    ],
    clean: (m) => {
      const n = m.match(/\d+/)?.[0];
      return n ? `${n}%` : m.trim();
    },
  },
  {
    name: 'retentionRate',
    patterns: [
      /(?:质保金|保证金|预留金|尾款保留)[^。；\n]{0,10}(\d+)%/,
      /(?:retention|holdback|warranty\s*reserve)[^.]{0,10}(\d+)%/i,
    ],
    clean: (m) => {
      const n = m.match(/\d+/)?.[0];
      return n ? `${n}%` : m.trim();
    },
  },
  {
    name: 'warrantyPeriod',
    patterns: [
      /(?:质保|保修|质量保证)[^。；\n]{0,5}(?:期)?[^。；\n]{0,5}(\d+)\s*(?:年|载|个月)/,
      /(\d+)\s*年\s*(?:质保|保修)/,
      /(?:warranty|guarantee)[^.]{0,10}(\d+)\s*(?:year|yr|month)/i,
    ],
    clean: (m) => {
      const n = m.match(/\d+/)?.[0];
      const unit = m.match(/(?:年|载|个月|year|yr)/)?.[0] || '年';
      return `${n}${unit === 'year' || unit === 'yr' ? '年' : unit}`;
    },
  },
  {
    name: 'acceptancePeriod',
    patterns: [
      /(?:验收|检验|测试)[^。；\n]{0,10}(\d+)\s*(?:个)?(?:工作)?[天日]/,
      /(\d+)\s*(?:个)?(?:工作)?[天日]\s*(?:验收|检验|测试)/,
      /(?:acceptance|inspection|testing)[^.]{0,10}(\d+)\s*(?:business|working)?\s*(?:day|Day)/i,
    ],
    clean: (m) => {
      const n = m.match(/\d+/)?.[0];
      return n ? `${n}天` : m.trim();
    },
  },
  {
    name: 'contractTerm',
    patterns: [
      /(?:合同[^。；\n]{0,5}(?:期限|有效期|term|duration))[^。；\n]{0,10}(?:[为是])?\s*(\d+)\s*(?:年|载|个月)/,
      /(?:期限|有效期)[^。；\n]{0,5}[为是]\s*(\d+)\s*(?:年|载|个月)/,
      /(?:initial[^.]{0,10}(?:term|period)|[Tt]he?\s*(?:term|period)[^.]{0,10}(?:of|shall))[^.]{0,10}(\d+)\s*(?:year|yr|month)/i,
      /自[^。；\n]{0,20}起[^。；t\s\n]{0,20}(\d+)\s*(?:年|载)/,
    ],
    clean: (m) => {
      const n = m.match(/\d+/)?.[0];
      const unit = m.match(/(?:年|载|个月|year|month)/)?.[0] || '';
      return `${n}${unit === 'year' || unit === 'yr' ? '年' : unit === 'month' ? '个月' : unit}`;
    },
  },
  {
    name: 'jurisdiction',
    patterns: [
      /由[^，；\n]{0,15}(?:所在地|住所地)[^，；\n]{0,10}(?:人民法院|法院)[^，；\n]{0,10}(?:管辖|受理)/,
      /(?:争议|纠纷)[^，；\n]{0,15}(?:提交|由)[^，；\n]{0,10}([^，；\n]{2,20}(?:仲裁委员会|仲裁院|人民法院|法院))/,
      /(?:管辖|诉讼)[^，；\n]{0,10}(?:法院|仲裁)[^，；\n]{0,10}([^，；\n]{2,20})/,
      /(?:(?:submit|refer)[^.]{0,20}(?:arbitration|court)[^.]{0,30})/i,
    ],
    clean: (m) => m.trim(),
  },
  {
    name: 'governingLaw',
    patterns: [
      /(?:适用|管辖)[^，；\n]{0,10}(?:法律|法)[^，；\n]{0,20}(?:中华人民共和国|[A-Z]\w+|中华民国)/,
      /(?:法律)[^，；\n]{0,5}[为是][^，；\n]{0,10}(?:中华人民共和国|[A-Z]\w+)/,
      /(?:governed|construed)[^.]{0,20}(?:laws? of|law)[^.]{0,50}(?:England|China|Singapore|New York|Hong Kong|Switzerland|France|Germany|Japan|Australia|California)/i,
    ],
    clean: (m) => m.trim(),
  },
];

export function extractContractContent(text: string): ExtractedContent {
  const result: ExtractedContent = {};

  for (const rule of rules) {
    for (const pattern of rule.patterns) {
      const match = text.match(pattern);
      if (match) {
        const raw = match[0];
        result[rule.name] = rule.clean ? rule.clean(raw) : raw;
        break;
      }
    }
  }

  // 如果未识别到币种但金额包含符号，自动推断
  if (!result.currency && result.totalAmount) {
    if (/¥|￥|CNY|人民币/.test(result.totalAmount)) result.currency = 'CNY';
    else if (/\$|USD/.test(result.totalAmount)) result.currency = 'USD';
    else if (/€|EUR/.test(result.totalAmount)) result.currency = 'EUR';
    else if (/£|GBP/.test(result.totalAmount)) result.currency = 'GBP';
  }

  return result;
}
