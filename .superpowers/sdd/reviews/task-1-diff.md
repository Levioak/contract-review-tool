Diff for Task 1:

--- a/src/types/index.ts (before Task 1)
+++ b/src/types/index.ts (after Task 1)
@@ -57,6 +57,7 @@ export interface RiskFinding {
   titleEn?: string;
   matchedText: string;
+  matchIndex?: number;  // 匹配段落在原文中的起始字符位置
   description: string;
   descriptionEn?: string;
   riskAnalysis: string;
@@ -100,6 +101,18 @@ export interface ImportedRuleRow {
   legalBasis?: string;
 }

+/** 合同关键内容提取结果 */
+export interface ExtractedContent {
+  partyA?: string;
+  partyB?: string;
+  totalAmount?: string;
+  currency?: string;
+  paymentTerm?: string;
+  advanceRate?: string;
+  retentionRate?: string;
+  warrantyPeriod?: string;
+  acceptancePeriod?: string;
+  contractTerm?: string;
+  jurisdiction?: string;
+  governingLaw?: string;
+}
+
 /** 规则选择模式 */
 export type RuleSelectionMode = 'builtin' | 'custom' | 'all';
