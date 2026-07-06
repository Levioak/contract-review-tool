# Task 2: Content Extractor Module

## Context

This builds on types from Task 1 (`ExtractedContent`). Creates a standalone extraction module that uses regex patterns to pull key contract terms from raw text. No dependencies on React or UI.

## What to do

### Step 1: Create `src/utils/extractor.ts`

Create the extraction rules and the `extractContractContent` function. The file has:

1. An `ExtractionRule` interface with name, patterns (RegExp[]), and an optional clean function
2. An array of rules, one per field, in this priority order:
   - `partyA` — match "甲方/买方/Party A/Client：name"
   - `partyB` — match "乙方/卖方/Party B/Provider：name"  
   - `totalAmount` — match "总价/合同金额/Total/Contract Value"
   - `currency` — match currency names or codes
   - `paymentTerm` — match "\d+天/日内付款"
   - `advanceRate` — match "预付款/定金 \d+%"
   - `retentionRate` — match "质保金/保证金 \d+%"
   - `warrantyPeriod` — match "质保期 \d+年/载"
   - `acceptancePeriod` — match "验收 \d+天/日"
   - `contractTerm` — match "合同期限 \d+年"
   - `jurisdiction` — match "由...所在地法院管辖" or "submit to...arbitration"
   - `governingLaw` — match "适用...法律" or "governed by...law"

3. The `extractContractContent(text: string): ExtractedContent` function that iterates rules, runs patterns against text, and returns a populated ExtractedContent object

### Step 2: Implement

Use the exact patterns from the plan. The complete code to write:

```typescript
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
      /(?:甲方|买方|顾客)[：:]\s*([^，。\n\(（]{2,30})/,
      /(?:Party A|Client)[：:]\s*([^，。\n,]{2,40})/i,
    ],
    clean: (m) => m.replace(/^(?:甲方|买方|顾客|Party A|Client)[：:]\s*/, '').trim(),
  },
  {
    name: 'partyB',
    patterns: [
      /(?:乙方|卖方|供应商|承包方)[：:]\s*([^，。\n\(（]{2,30})/,
      /(?:Party B|Provider|Supplier)[：:]\s*([^，。\n,]{2,40})/i,
    ],
    clean: (m) => m.replace(/^(?:乙方|卖方|供应商|承包方|Party B|Provider|Supplier)[：:]\s*/, '').trim(),
  },
  {
    name: 'totalAmount',
    patterns: [
      /(?:总价|合同金额|合同总价|总额|合同额)[^。；\n]{0,20}[¥$€￥]?\s*[\d,]+(?:\.\d+)?\s*(?:万?(?:元|人民币|美元|欧元)|USD|CNY|EUR)?/,
      /(?:Total|Contract Value|contract[^.]{0,20}value)[^.]{0,20}[¥$€￥]?\s*[\d,]+(?:\.\d+)?/i,
    ],
    clean: (m) => m.trim(),
  },
  {
    name: 'currency',
    patterns: [
      /(?:人民币|美元|欧元|英镑|日元|USD|CNY|EUR|GBP|JPY)/,
    ],
    clean: (m) => m.trim(),
  },
  {
    name: 'paymentTerm',
    patterns: [
      /(\d+)\s*(?:个)?(?:工作)?[天日][^，。；\n]{0,5}(?:内)[^，。；\n]{0,10}(?:付|支)/,
      /(?:付|支)[^，。；\n]{0,10}(?:期限|周期)[^，。؛\n]{0,10}(\d+)\s*(?:个)?(?:工作)?[天日]/,
      /(\d+)\s*(?:day|Day)[^.]{0,10}(?:pay|payment)/,
    ],
    clean: (m) => {
      const n = m.match(/\d+/)?.[0];
      return n ? `${n}天` : '';
    },
  },
  {
    name: 'advanceRate',
    patterns: [
      /(?:预付|首付|订金|定金)[^。؛\n]{0,10}(\d+)%/,
      /(?:advance|down\s*payment|deposit)[^.]{0,10}(\d+)%/i,
    ],
    clean: (m) => {
      const n = m.match(/\d+/)?.[0];
      return n ? `${n}%` : '';
    },
  },
  {
    name: 'retentionRate',
    patterns: [
      /(?:质保金|保证金|预留金)[^。；\n]{0,10}(\d+)%/,
    ],
    clean: (m) => {
      const n = m.match(/\d+/)?.[0];
      return n ? `${n}%` : '';
    },
  },
  {
    name: 'warrantyPeriod',
    patterns: [
      /(?:质保|保修|质量保证)[^。؛\n]{0,5}(?:期)?[^۔؛\n]{0,5}(\d+)\s*(?:年|载)/,
      /(?:warranty|guarantee)[^.]{0,10}(\d+)\s*(?:year|yr)/i,
    ],
    clean: (m) => {
      const n = m.match(/\d+/)?.[0];
      return n ? `${n}年` : '';
    },
  },
  {
    name: 'acceptancePeriod',
    patterns: [
      /(?:验收[^۔؛\n]{0,10})(\d+)\s*(?:个)?(?:工作)?[天日]/,
      /(?:acceptance|inspection)[^.]{0,10}(\d+)\s*(?:business|working)?\s*(?:day|Day)/i,
    ],
    clean: (m) => {
      const n = m.match(/\d+/)?.[0];
      return n ? `${n}天` : '';
    },
  },
  {
    name: 'contractTerm',
    patterns: [
      /(?:合同[^۔؛\n]{0,5}(?:期限|有效期|term))[^۔؛\n]{0,10}(?:[为是])?\s*(\d+)\s*(?:年|载)/,
      /(?:initial[^.]{0,10}(?:term|period))[^.]{0,10}(\d+)\s*(?:year|yr)/i,
    ],
    clean: (m) => {
      const n = m.match(/\d+/)?.[0];
      return n ? `${n}年` : '';
    },
  },
  {
    name: 'jurisdiction',
    patterns: [
      /由[^،؛\n]{0,15}(?:所在地|住所地)[^،؛\n]{0,10}(?:人民法院|法院)[^،؛\n]{0,10}(?:管辖|受理)/,
      /(?:(?:submit|refer)[^.]{0,20}(?:arbitration|court)[^.]{0,30})/i,
    ],
    clean: (m) => m.trim(),
  },
  {
    name: 'governingLaw',
    patterns: [
      /(?:适用|管辖)[^،؛\n]{0,10}(?:法律|法)[^،؛\n]{0,20}(?:中华人民共和国|[A-Z]\w+)/,
      /(?:governed|construed)[^.]{0,20}(?:laws? of|law)[^.]{0,30}(?:England|China|Singapore|New York)/i,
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

  return result;
}
```

### Step 3: Verify

Run: `npx tsc --noEmit`
Expected: No errors.

## Files
- Create: `src/utils/extractor.ts`
