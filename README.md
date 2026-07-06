# 合同财务风险评审工具

一款纯前端的合同财务风险智能评审工具，支持中英文合同文本的自动化风险识别与分析。内置 100+ 条财务风险规则，覆盖付款、违约、知识产权、数据隐私等 17 大类常见风险场景，支持扫描件 OCR 识别。

## 功能概览

### 核心功能

- **合同文本评审** — 粘贴或上传合同文本，自动识别财务风险点，生成风险评分和分类统计
- **文件上传解析** — 支持 `.txt` / `.docx` / `.pdf` 格式，自动提取文本内容
- **扫描件 OCR** — 内置 Tesseract.js 引擎，支持扫描版 PDF 的图像识别（中文 + 英文）
- **自定义规则** — 支持 Excel / JSON 批量导入自定义风险规则，灵活扩展规则库
- **内置规则库** — 17 大类 100+ 条内置财务风险规则，可分类筛选启用
- **关键信息提取** — 自动提取买卖方名称、合同金额、付款账期、质保期等核心信息
- **可视化图表** — 风险类别饼图、等级柱状图、雷达图、严重等级分布堆叠图
- **原文高亮定位** — 点击风险项自动定位到合同原文对应段落
- **报告导出** — 支持 Excel / Word / PDF 格式导出评审报告

### 规则覆盖类别

| 类别 | 示例风险 |
|------|----------|
| 付款条款 | 背对背付款、超长账期、验收后付款无标准、承兑汇票付款 |
| 价格条款 | 价格上调权、未明确含税、报价有效期过短 |
| 违约条款 | 违约金过高、违约责任不对称、赔偿无上限 |
| 交付验收 | 交付期限含糊、验收标准主观、收货即视为验收 |
| 知识产权 | 成果归属不明、侵犯第三方IP、二次开发产权归属 |
| 保密条款 | 保密范围过宽、保密期限过长、无例外条款 |
| 质保条款 | 质保期过短、质保范围未定义、售后响应无SLA |
| 税务条款 | 未明确发票类型、税率变更未列入、跨境税务 |
| 管辖争议 | 管辖地约定不明、仲裁条款有瑕疵、适用法律不清 |
| 不可抗力 | 范围定义单一、恢复期限未约定 |
| 国际合规 | 出口管制、经济制裁、反贿赂与反腐败 |
| 数据隐私 | 个人信息收集范围过宽、缺少数据处理协议、GDPR合规 |
| 合同管理 | 合同期限不明、续约条款缺失、模糊时间表述 |
| 服务与SLA | SLA缺失、服务水平无定义、可用性承诺未量化 |

## 技术栈

| 类型 | 技术 |
|------|------|
| 前端框架 | React 18 + TypeScript |
| UI 组件 | Ant Design 5 |
| 图表 | Recharts |
| PDF 解析 | pdfjs-dist |
| Word 解析 | mammoth |
| OCR | Tesseract.js（中文简中 + 英文） |
| 文件导出 | SheetJS（xlsx）、原生 Word/PDF 导出 |
| 构建工具 | Vite 6 + vite-plugin-singlefile |
| 桌面应用 | Electron（可选） |

## 快速开始

```bash
# 克隆仓库
git clone https://github.com/Levioak/contract-review-tool.git
cd contract-review-tool

# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 浏览器打开 http://localhost:5173
```

### Electron 桌面版（可选）

```bash
npm run electron:dev    # 开发模式
npm run electron:build  # 打包为安装程序
```

## 使用说明

### 1. 输入合同

- **粘贴文本** — 直接在粘贴区粘贴合同全文，或点击「填入示例合同」快速体验
- **上传文件** — 支持 `.txt`、`.docx`、`.pdf` 格式文件上传
- **扫描件 OCR** — 上传扫描版 PDF 后，点击「OCR 识别」自动提取文字

### 2. 评审与分析

点击「开始评审」后，系统依据选定规则库对合同文本进行多维度分析：

- **规则匹配** — 逐条对照内置规则或自定义规则进行关键词和正则匹配
- **上下文分析** — 检查条款关联性、义务对等性、缺失保护和模糊表述
- **风险评分** — 综合高风险数量和类别分布计算总体风险等级

### 3. 查看结果

右侧面板展示评审结果：

- **概览 Tab** — 合同关键内容提取 + 风险评分 + 状态统计
- **图表 Tab** — 2×2 四图网格（类别饼图、等级柱状图、雷达图、严重等级分布堆叠图）
- **明细 Tab** — 风险明细列表，支持按类别/等级筛选，点击查看详细分析和建议
- 左侧原文区自动高亮当前选中风险对应的段落

### 4. 导出报告

顶部工具栏支持导出为 Excel (`.xlsx`)、Word (`.docx`) 或 PDF (`.pdf`) 格式。

## 自定义规则

### 新格式（推荐）

只需填写类别、等级、描述，关键词自动提取：

```json
[
  {
    "category": "付款条款",
    "severity": "高风险",
    "description": "合同约定背对背付款条款，甲方收到业主回款后再向乙方支付",
    "suggestion": "删除背对背条款，增加最长付款期限",
    "referenceClause": "甲方应在收到乙方发票后XX日内付款"
  }
]
```

### 旧格式（精确控制）

可指定关键词和正则模式：

```json
[
  {
    "id": "MY-001",
    "category": "付款条款",
    "severity": "high",
    "title": "背对背付款",
    "keywords": "背对背,收到后支付,付款后再",
    "patterns": "背对背.{0,30}(付款|支付)",
    "description": "背对背付款将业主回款风险转嫁给乙方",
    "riskAnalysis": "详细分析...",
    "suggestion": "优化建议..."
  }
]
```

导入方式：右侧规则管理面板 → 导入规则 → 选择 `.json` 或 `.xlsx` 文件。

## 项目结构

```
contract-review-tool/
├── public/
│   ├── icon.svg                  # 应用图标
│   └── pdfjs/                    # PDF.js worker 文件
├── src/
│   ├── components/
│   │   ├── BuiltinRules.tsx      # 内置规则库查看面板
│   │   ├── ContractInput.tsx     # 合同输入组件（粘贴/上传/OCR）
│   │   ├── ContractSummary.tsx   # 合同关键内容提取展示
│   │   ├── InputAssistant.tsx    # 输入区辅助面板
│   │   ├── RiskChart.tsx         # 风险图表（4 图 2×2 布局）
│   │   ├── RiskList.tsx          # 风险明细列表
│   │   ├── RiskOverview.tsx      # 风险概览评分卡片
│   │   ├── RuleDashboard.tsx     # 规则管理控制面板
│   │   ├── RuleManager.tsx       # 规则管理器（模态框）
│   │   ├── TextHighlighter.tsx   # 合同原文高亮
│   │   └── UseGuide.tsx          # 使用指南
│   ├── types/
│   │   └── index.ts              # TypeScript 类型定义
│   ├── utils/
│   │   ├── analyzer.ts           # 上下文风险分析引擎
│   │   ├── export.ts             # 报告导出工具
│   │   ├── extractor.ts          # 合同关键信息提取
│   │   ├── i18n-rules.ts         # 规则国际化映射
│   │   ├── parser.ts             # 文件解析 + OCR
│   │   ├── ruleLoader.ts         # 规则导入/导出工具
│   │   └── rules.ts              # 内置风险规则库（100+ 条）
│   ├── App.tsx                   # 主应用组件
│   ├── i18n.tsx                  # 国际化配置（中/英）
│   ├── main.tsx                  # 应用入口
│   └── vite-env.d.ts             # Vite 类型声明
├── electron/
│   └── main.cjs                  # Electron 主进程
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## 数据安全

所有数据处理均在**浏览器本地**完成，合同文本不会被上传到任何服务器。OCR 识别使用本地 Tesseract.js 引擎，PDF 解析使用本地 pdfjs-dist 引擎。

## License

MIT
