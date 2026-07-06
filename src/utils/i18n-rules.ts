/**
 * English translations for all risk rules (description, riskAnalysis, suggestion)
 * Used by RiskList.tsx when lang === 'en'
 */
export const ruleEn: Record<string, { desc: string; analysis: string; suggestion: string; legal?: string }> = {
  'PAY-001': {
    desc: 'Back-to-back payment clause transfers all collection risk from the client to the supplier',
    analysis: 'The supplier conditions payment on receiving funds from a third party (client/end-customer), meaning even if the supplier fully performs, they may not be paid if the client hasn\'t collected from the end-customer. This effectively shifts the third party\'s credit risk entirely to the supplier, potentially causing indefinite payment delays.',
    suggestion: '1) Delete the back-to-back clause and agree on independent payment obligations; 2) If unavoidable, add a "maximum payment term" clause requiring payment within X days of invoice regardless of client collection; 3) Add late payment penalty clause.',
    legal: 'PRC Civil Code Art. 577: A party failing to perform contractual obligations shall bear liability for continued performance, remedial measures, or damages.',
  },
  'PAY-002': {
    desc: 'Overly long payment terms (exceeding 90 days) create significant cash flow pressure',
    analysis: 'Payment terms over 90 days mean at least 3 months from invoicing to receipt. Considering VAT paid upfront, the effective cost of capital is even higher. Extended terms significantly increase working capital requirements and impact cash flow health.',
    suggestion: '1) Negotiate terms to 60 days or less; 2) Offer early payment discounts (e.g., 2% for payment within 30 days); 3) Include late payment penalty clause (recommend 0.03%-0.05% daily); 4) Request milestone payments for large contracts.',
  },
  'PAY-003': {
    desc: 'Payment subject to "acceptance" without clear acceptance criteria or timeline—client may delay acceptance indefinitely',
    analysis: 'The contract only requires "payment after acceptance" without specifying: (1) objective acceptance criteria; (2) acceptance completion deadline; (3) consequences of the client unreasonably delaying acceptance. This gives the client unilateral control over payment timing.',
    suggestion: '1) Specify objective acceptance criteria; 2) Set an acceptance deadline (e.g., "within 15 business days of submission"); 3) Add a "deemed acceptance" clause (acceptance is automatic if no objection within the period); 4) Consider phased acceptance and milestone payments.',
    legal: 'PRC Civil Code Art. 158: Where a conditional contract is subject to a条件, if a party improperly prevents the condition from being fulfilled, the condition is deemed fulfilled.',
  },
  'PAY-004': {
    desc: 'Excessive retention ratio (≥10%) or overlong warranty period (≥3 years) ties up company funds',
    analysis: 'Retention over 10% or warranty period over 3 years significantly ties up capital. At 5% cost of capital, RMB 1M retention held for 3 years costs approximately RMB 150K. Extended warranty periods also increase potential后期的 maintenance and compensation risks.',
    suggestion: '1) Negotiate retention down to 5% or less; 2) Limit warranty period to 2 years or less; 3) Replace cash retention with a bank guarantee; 4) Specify clear retention release timeline and process.',
  },
  'PAY-005': {
    desc: 'Vague payment milestones relying on subjective judgment or unilateral client confirmation',
    analysis: '"Payment based on progress" or "milestone payments" without specifying amounts, timing, or triggers—especially when subject to "client confirmation"—allows the client to delay confirmation and thus delay payment indefinitely, rendering the payment schedule unenforceable.',
    suggestion: '1) Specify exact amounts and payment dates for each milestone; 2) Use objective payment triggers (e.g., "within X days of delivery"); 3) Include a client review deadline and "deemed approval" mechanism.',
  },
  'PAY-006': {
    desc: 'Very low or zero advance payment ratio forces the supplier to self-fund substantial costs',
    analysis: 'Advance payment below 15% or zero advance payment means the supplier must self-fund procurement and production, bearing full financial pressure. For large contracts, this can strain working capital significantly.',
    suggestion: '1) Request advance payment of at least 20%-30%; 2) At minimum, cover direct material and procurement costs; 3) For customized products or long-cycle projects, request a higher advance payment ratio.',
  },
  'PAY-011': {
    desc: '"Invoice first, pay later" clause improperly conditions payment on invoicing',
    analysis: 'Making invoicing a precondition for payment confuses primary and ancillary obligations. If the client disputes the invoice, they can delay payment indefinitely. Under PRC law, payment is a primary obligation while invoicing is ancillary—they are not同等 obligations.',
    suggestion: '1) Provide for同步 performance of payment and invoicing; 2) Specify independent timing for each; 3) If retained, include a definite period ("payment within X days of invoice receipt") and an invoice dispute resolution mechanism.',
    legal: 'PRC Civil Code Art. 599: The seller shall deliver relevant documents and materials to the buyer as agreed or according to trade practices.',
  },
  'PAY-012': {
    desc: 'Retention release only states "release after warranty period" without clear conditions, timeline, or process',
    analysis: 'A vague retention release clause allows the client to delay release indefinitely with excuses like "quality issues under review." For large retention amounts (e.g., RMB 1M), a six-month delay costs the supplier approximately 2.5% in carrying costs.',
    suggestion: '1) Specify release deadline (e.g., "within 30 days after warranty expiry"); 2) Define release conditions ("no unresolved warranty issues"); 3) Add late release penalty; 4) Replace cash retention with a bank guarantee.',
    legal: 'Supreme People\'s Court Interpretation on Construction Contract Disputes (I) Art. 17.',
  },
  'PAY-013': {
    desc: 'Late payment interest set at "LPR rate" without markup, or no late payment interest provision at all',
    analysis: 'LPR-only (approx. 3.1-3.5%) is far below commercial borrowing costs (typically 6-8%). Without a late payment interest clause, the client\'s cost of delaying payment is near zero, effectively encouraging late payment.',
    suggestion: '1) Provide for LPR + 100-200 bps; 2) Or set daily penalty at 0.03%-0.05%; 3) Specify the start date and calculation method.',
    legal: 'Supreme People\'s Court Interpretation on Sales Contract Disputes Art. 18.',
  },
  'PAY-014': {
    desc: 'Payment restricted to acceptance drafts, potentially extending actual collection period and incurring discounting costs',
    analysis: 'Commercial acceptance drafts depend on the issuer\'s credit. If the issuer defaults at maturity, the supplier faces bad debt risk. Bank drafts carry bank credit but discounting costs 2-5%, and long tenors (6-12 months) further tie up capital.',
    suggestion: '1) Negotiate bank transfer as the primary method; limit draft ratio to ≤50%; 2) Require bank drafts (not commercial); 3) Cap draft tenor at 6 months; 4) Agree discount costs borne by the client.',
    legal: 'PRC Negotiable Instruments Law Art. 61.',
  },
  'PRC-001': {
    desc: 'Contracts exceeding 6 months with fully locked prices expose the supplier to all raw material and labor cost increases',
    analysis: 'In long-term contracts (over 6 months) with fixed pricing, raw material price increases, labor cost inflation, or FX fluctuations can erode or eliminate profit margins. "Regardless of market fluctuations, prices shall not be adjusted" clauses are particularly dangerous.',
    suggestion: '1) Include a price adjustment mechanism triggered when raw material costs fluctuate >±5%; 2) Set an adjustment formula: New Price = Original × (A×Material Index/Base + B×CPI/Base CPI + C); 3) Or renegotiate price every 6 months based on CPI; 4) Cap adjustment frequency (e.g., quarterly max).',
  },
  'PRC-002': {
    desc: 'Tax-inclusive price without specifying VAT rate and invoice type creates tax dispute risk',
    analysis: 'A mere "tax-inclusive price" without specifying the rate or invoice type (special v. general VAT) creates significant impact differences (e.g., 13% vs 6%). If only "invoice" is specified, the client may demand a special VAT invoice that a small-scale taxpayer cannot provide.',
    suggestion: '1) Specify VAT rate and invoice type (special/general); 2) Add: "if tax policy changes, price adjusts accordingly"; 3) Specify invoicing timeline and requirements.',
    legal: 'PRC Interim VAT Regulations Art. 9.',
  },
  'PRC-003': {
    desc: 'Foreign currency contracts without exchange rate基准 date and risk-sharing mechanism',
    analysis: 'Without clear FX provisions, exchange rate fluctuations between signing and payment can significantly reduce actual revenue. RMB-USD annual volatility often exceeds 5%, materially affecting large foreign currency contracts.',
    suggestion: '1) Fix the exchange rate (use signing date or quote date rate); 2) Or share fluctuation risk (e.g., each party bears 50% of moves >±3%); 3) Include periodic FX adjustment clause; 4) Prefer RMB denomination.',
  },
  'PRC-004': {
    desc: '"Including but not limited to" scope language risks unlimited expansion of included items',
    analysis: '"Including but not limited to" means the client may claim items not listed are also covered by the lump sum price, forcing the supplier to provide additional products or services at no extra cost. This risk is higher in fixed-price contracts.',
    suggestion: '1) Define the scope precisely, avoiding "including but not limited to"; 2) Add exclusion language: "Items not expressly listed are excluded"; 3) Establish a scope change procedure with separate pricing.',
  },
  'PRC-006': {
    desc: 'Renewal price subject only to "mutual negotiation" without any price increase cap',
    analysis: 'Without a price increase cap, the supplier can substantially raise prices upon renewal, leaving the client to choose between paying more or switching vendors. This risk is particularly acute in SaaS and service contracts.',
    suggestion: '1) Cap renewal price increases at X% (recommend 5%-10%) of the prior period price; 2) Tie increases to an objective index like CPI; 3) Seek most-favored-customer pricing.',
  },
  'PRC-007': {
    desc: 'Contract lists numerous additional charge items without pricing or triggering conditions',
    analysis: '"The following items are not included and will be charged separately" clauses list essential services and materials as extras without pricing, giving the supplier leverage to demand unreasonable additional fees during performance.',
    suggestion: '1) Bundle核心 services into the total price; 2) Price unavoidable additional items upfront; 3) Cap total additional charges and require written approval.',
  },
  'DEF-001': {
    desc: 'Late payment penalty exceeding 0.05% daily (18.25% annualized) may be deemed excessive',
    analysis: 'A daily 0.05% penalty annualizes to ~18.25%, exceeding 4× LPR (~13.8%). Under PRC Civil Code司法解释, penalties exceeding 4× LPR may not be enforced by courts. While contractual terms differ from enforcement, excessively high penalties may harm client relationships.',
    suggestion: '1) Reduce to 0.03% daily (~11% annualized); 2) Or use "1.5× LPR"; 3) Cap total penalties at 5%-10% of contract value.',
    legal: 'PRC Civil Code Art. 585 and judicial interpretations.',
  },
  'DEF-002': {
    desc: 'Materially unequal liability provisions between the client and supplier',
    analysis: 'The client\'s liability is capped (e.g., 5% of contract value) while the supplier bears "all losses" or "actual damages." This fundamental unfairness means the supplier faces disproportionately higher违约 costs in disputes.',
    suggestion: '1) Equal treatment for equivalent breaches; 2) Cap supplier liability at 100%-200% of contract value; 3) Expressly exclude consequential and lost profit damages.',
    legal: 'PRC Civil Code Art. 496: Standard terms shall be fair.',
  },
  'DEF-003': {
    desc: '"All losses" clause without liability cap may expose the supplier to damages far exceeding the contract value',
    analysis: 'Bearing "all losses" or "actual damages" without a cap means a serious quality issue or third-party claim could trigger damages tens of times the contract value. Personal injury or property damage claims could exceed the company\'s financial capacity.',
    suggestion: '1) Cap liability (typically 100%-200% of contract value); 2) Exclude consequential, lost profit, and goodwill damages; 3) For third-party claims, add proportional liability; 4) Ensure adequate insurance coverage.',
  },
  'DEF-004': {
    desc: 'Liquidated damages and actual damages may be claimed concurrently, undermining the cap',
    analysis: 'A clause stating "if liquidated damages are insufficient to cover actual losses, the差额 shall be compensated" renders the liquidated damages cap meaningless. The client can bypass the cap by claiming higher actual losses.',
    suggestion: '1) Specify that liquidated damages are the sole remedy for breach; 2) Or cap total damages (liquidated + compensatory) at X% of contract value.',
  },
  'DEF-006': {
    desc: 'Excessively high late delivery penalties may constitute a significant percentage of contract value',
    analysis: 'Daily penalties of 0.1%-0.3% for late delivery reach 3%-9% of contract value in just 30 days. Combined with other penalty provisions, total违约 costs could make the project unprofitable.',
    suggestion: '1) Reduce to 0.03%-0.05% daily; 2) Cap total at 5%-10% of contract value; 3) Include a grace period (5-10 days); 4) Exclude delays caused by the client or force majeure.',
  },
  'DEF-009': {
    desc: 'The client has unilateral termination rights without liability—fundamental imbalance of contractual rights',
    analysis: 'Unilateral termination clauses allow the client to end the contract at any time, for any reason (or no reason), leaving the supplier unable to recover sunk costs (labor, procurement, opportunity costs). Such clauses destroy basic contractual stability.',
    suggestion: '1) Delete unilateral termination; replace with "mutual agreement" or "for cause" termination; 2) If retained, require advance notice (e.g., 60 days) and compensation; 3) Provide for proportional payment for work completed before termination.',
  },
  'DEF-010': {
    desc: 'No aggregate cap on multiple liquidated damages provisions—cumulative penalties may far exceed contract value',
    analysis: 'The contract imposes separate penalties for late payment, quality failures, confidentiality breaches, etc., without an aggregate cap. Combined penalties could total several times the contract value.',
    suggestion: '1) Set an aggregate penalty cap (20%-30% of contract value); 2) Specify penalties are alternative rather than cumulative.',
  },
  'DEF-011': {
    desc: 'Contract uses "订金" (deposit) rather than "定金" (earnest money), so the penalty rule does not apply',
    analysis: 'Under PRC Civil Code Art. 586-588, "定金" (earnest money) has a security function: if the paying party defaults, it forfeits the deposit; if the receiving party defaults, it returns double. "订金" (deposit) is merely a prepayment—no penalty applies. Many contracts confuse the two, losing the security function.',
    suggestion: '1) If security is needed, use "定金" expressly and agree on the penalty rule; 2) Cap earnest money at 20% of contract value; 3) Specify conditions for forfeiture and return.',
    legal: 'PRC Civil Code Art. 586-588.',
  },
  'DEF-012': {
    desc: 'Excessively long late delivery grace period undermines supplier performance accountability',
    analysis: 'A grace period exceeding 30 days means the client cannot claim any remedy for late delivery during that period, significantly reducing the supplier\'s delivery incentive.',
    suggestion: '1) Grace period should not exceed 7-15 days; 2) Require regular progress reports during the grace period.',
  },
  'DLV-004': {
    desc: 'Batch delivery contract without individual acceptance criteria and payment terms for each batch',
    analysis: 'Without independent acceptance and payment terms for each batch, the client may withhold payment for all batches pending acceptance of the final batch.',
    suggestion: '1) Independent acceptance and payment for each batch; 2) Specify delivery content and schedule per batch; 3) One batch\'s rejection does not affect others.',
  },
  'DLV-005': {
    desc: 'Client may reject acceptance for "non-conformity" without providing specific reasons',
    analysis: 'If the client can simply reject acceptance as "non-conforming" without explanation, the supplier cannot remedy issues specifically, and the acceptance process deadlocks.',
    suggestion: '1) Require written, specific reasons for rejection; 2) Set a cure period and number of cure attempts; 3) Include third-party re-inspection mechanism.',
  },
  'DLV-001': {
    desc: 'Acceptance criteria based on the client\'s subjective judgment—supplier cannot predict or control acceptance outcome',
    analysis: '"Subject to client requirements" or "to client satisfaction" standards lack objective benchmarks. The client can impose new requirements or standards at any time, causing indefinite delays or rework.',
    suggestion: '1) Define quantified acceptance criteria in the contract appendix; 2) Use industry or national standards; 3) Add "deemed acceptance" clause (acceptance if no written objection within the period); 4) Specify the acceptance process and responsibilities.',
  },
  'DLV-002': {
    desc: 'Deemed acceptance silence period too short (≤5 days), may be challenged as unreasonable',
    analysis: 'A very short deemed acceptance period (e.g., 3-5 days) may be deemed unreasonable in practice. The client can argue insufficient time to complete acceptance, potentially invalidating the "deemed acceptance" protection.',
    suggestion: '1) Acceptance period of at least 10-15 business days; 2) Phased acceptance for complex projects; 3) Clarify the legal effect of deemed acceptance; 4) Client obligation to cooperate with acceptance.',
  },
  'DLV-003': {
    desc: 'Trial operation/testing period exceeding 3 months delays acceptance and payment, increasing supplier costs',
    analysis: 'An overly long trial period postpones formal acceptance and release of corresponding payment and retention. The supplier typically bears O&M and technical support costs during the trial, extending cost exposure.',
    suggestion: '1) Trial period of 1-3 months max; 2) Define quantified pass criteria; 3) Client shall cooperate with testing; 4) Costs of extended trial borne by the client.',
  },
  'IP-003': {
    desc: 'Use of open-source software in products/services without disclosing license type and compliance requirements',
    analysis: 'Copyleft licenses (e.g., GPL) require derivative works to be open-sourced under the same license, potentially forcing the company\'s core IP into the public domain. Failure to disclose OSS usage may also breach IP representations and warranties in the contract.',
    suggestion: '1) Establish OSS inventory and compliance review process; 2) Distinguish Copyleft and Permissive licenses; 3) Include OSS disclosure obligations in contracts.',
  },
  'IP-004': {
    desc: 'AI-related contracts without specifying IP ownership of AI-generated outputs',
    analysis: 'IP ownership of AI-generated content remains legally unsettled. Without contractual provisions, disputes may arise over whether outputs qualify for copyright protection, scope of usage rights, etc.',
    suggestion: '1) Specify IP ownership of AI-generated成果; 2) Define training data usage authorization scope; 3) Disclaim liability for AI output accuracy and reliability.',
  },
  'IP-005': {
    desc: 'Contract does not clearly define the scope and conditions of each party\'s background IP license',
    analysis: 'Without明确 background IP boundaries, the counterparty may claim rights to the supplier\'s background IP or restrict the supplier\'s use of its own technology in other projects.',
    suggestion: '1) Define each party\'s background IP; 2) License background IP only for the contract purpose; 3) Background IP license terminates automatically upon contract termination.',
  },
  'IP-001': {
    desc: 'IP ownership of work product vests in the client or is unclear—company loses core technology成果',
    analysis: 'Without clear IP ownership provisions—or if ownership is "assigned to the client"—all technology improvements, software code, and designs developed during the contract belong to the client. This affects technology reuse across projects and may limit the company\'s technological development.',
    suggestion: '1) Background IP remains each party\'s property; 2) New IP: negotiate supplier ownership with a free license to the client; 3) If client must own IP, negotiate a broad supplier license for use in other projects; 4) Clarify IP infringement liability allocation.',
    legal: 'PRC Civil Code Art. 860: Jointly developed inventions belong to the joint developers.',
  },
  'IP-002': {
    desc: 'Overbroad IP license to the client devalues the company\'s technology assets',
    analysis: 'A free, perpetual, irrevocable, worldwide license means the client can use the supplier\'s IP in any business, anytime, without additional payment. This effectively transfers IP value in a single transaction, forfeiting ongoing revenue opportunities.',
    suggestion: '1) Limit license scope (project-specific only); 2) Limit duration (match contract term); 3) Distinguish "internal use" from "commercial use" licenses; 4) Usage beyond the license requires separate payment.',
  },
  'CONF-003': {
    desc: 'Confidentiality clause lacks standard exceptions to confidential information',
    analysis: 'Without exceptions, even information that legally enters the public domain or was independently developed by a third party remains subject to confidentiality obligations, exceeding reasonable protection scope.',
    suggestion: '1) Add standard exceptions: public information, pre-existing knowledge, third-party source, independent development; 2) Define burden of proof allocation.',
  },
  'CONF-004': {
    desc: 'Confidentiality clause lacks a residual information exception, restricting normal employee mobility',
    analysis: 'Without a residual information clause, employees who unintentionally retain confidential information in memory may be deemed in breach when working on other projects, unduly restricting professional talent mobility.',
    suggestion: '1) Add residual information clause: information retained unconsciously in employee memory may be excluded; 2) Clarify residual information cannot be used for IP filings.',
  },
  'CONF-001': {
    desc: 'Confidentiality period exceeding 3 years or perpetual confidentiality lacks reasonableness',
    analysis: 'Overlong confidentiality periods (over 3 years) increase compliance costs and breach risk. Requiring confidentiality for publicly available information is illogical. "Perpetual confidentiality" is often deemed unreasonable in judicial practice.',
    suggestion: '1) Confidentiality period of 2-3 years max; 2) Remove "perpetual" language; 3) Add standard exceptions.',
  },
  'CONF-002': {
    desc: 'Uncapped liability for confidentiality breaches—a leak could trigger massive damages',
    analysis: 'Confidential information damage is hard to quantify. Unlimited liability creates uncontrollable risk exposure. Even a single employee\'s misconduct could trigger "all losses" liability.',
    suggestion: '1) Cap confidentiality breach liability (10%-30% of contract value); 2) Expressly exclude consequential damages; 3) Limit obligations to information with reasonable protective measures; 4) Add cure and remediation period.',
  },
  'WRN-003': {
    desc: 'Warranty period lacks agreed fault response time and resolution timeline',
    analysis: 'Without response time commitments, the client cannot hold the supplier accountable for repair speed. For critical business systems, this may impact business continuity.',
    suggestion: '1) Define fault levels with corresponding response times; 2) Specify on-site and remote service time commitments; 3) Penalty or service credits for response time breaches.',
  },
  'TAX-003': {
    desc: 'Stamp duty allocation unclear (each party pays or one party bears all)',
    analysis: 'The stamp duty rate for sales contracts is 0.03%. For large contracts, stamp duty can reach tens of thousands of RMB. Unclear allocation may lead to disputes or one party bearing the full burden.',
    suggestion: '1) Specify each party pays stamp duty per statutory rate; 2) Or agree stamp duty borne by the client.',
  },
  'DSP-007': {
    desc: 'Contract requires waiver of class action rights',
    analysis: 'For standardized products/services with many low-value transactions, waiving class actions means individual claims cost far more than the disputed amount, effectively eliminating the right to judicial relief.',
    suggestion: '1) Delete the class action waiver; 2) If unavoidable, ensure alternative dispute resolution (e.g., arbitration) is preserved.',
  },
  'WRN-001': {
    desc: 'Warranty period exceeding 3 years significantly increases warranty liability and costs',
    analysis: 'Beyond 3 years, the company bears long-term product quality liability and maintenance costs. Parts, labor, and travel expenses accumulate over time, with increasing risk of parts obsolescence and personnel turnover.',
    suggestion: '1) Warranty period of 2 years max; 2) Extended warranty available as a paid option; 3) Limit warranty to "material and workmanship defects," excluding normal wear and misuse.',
  },
  'WRN-002': {
    desc: 'Overbroad warranty scope or no exclusions—free maintenance costs may exceed expectations',
    analysis: '"Free repair of all problems" without excluding routine maintenance, consumables, or misuse can result in far higher warranty costs than anticipated.',
    suggestion: '1) Define scope (material defects and workmanship only); 2) List exclusions (consumables, misuse, force majeure, routine maintenance, third-party causes); 3) Distinguish "free repair" from "paid service" during warranty.',
  },
  'TAX-001': {
    desc: 'All taxes and fees borne by the supplier without distinguishing tax types or statutory taxpayers',
    analysis: 'Clauses assigning "all taxes arising from contract performance" to the supplier improperly shift stamp duty, withholding obligations, and cross-border taxes (which may be 10-20% of contract value) from the client to the supplier.',
    suggestion: '1) Each party bears its statutory taxes; 2) For cross-border contracts, specify which party bears withholding tax; 3) Obligation to provide tax payment certificates; 4) Add tax change adjustment clause.',
    legal: 'Statutory taxpayers are determined by tax law; contractual provisions cannot change statutory obligations.',
  },
  'TAX-002': {
    desc: 'Invoice clause merely states "issue invoice" without specifying timing, type, or requirements',
    analysis: 'A simple "issue invoice" clause without specifying type (special v. general VAT), rate, timing, or delivery requirements creates practical disputes. The client may demand invoices at unexpected times or with non-standard requirements.',
    suggestion: '1) Specify invoice type (special/general VAT); 2) Set invoicing timeline (e.g., "X business days before payment"); 3) Align invoice content with contract; 4) Define mailing method and responsibility.',
  },
  'DSP-001': {
    desc: 'Jurisdiction in the client\'s domicile significantly increases litigation costs',
    analysis: 'Remote litigation requires local counsel and travel. For small disputes (RMB 100K-500K),异地 costs may approach the disputed amount, effectively forcing the supplier to abandon legal recourse.',
    suggestion: '1) Negotiate jurisdiction in the supplier\'s domicile; 2) Or at the contract signing/performance place; 3) If the client insists, consider arbitration (more neutral); 4) Standardize jurisdiction across related contracts.',
  },
  'DSP-002': {
    desc: 'Foreign governing law significantly increases legal risk and litigation costs',
    analysis: 'Foreign law requires local counsel at $300-1000+/hour. Legal system differences, cultural barriers, and enforcement difficulties increase complexity and uncertainty of dispute resolution.',
    suggestion: '1) Apply PRC law; 2) If foreign law is unavoidable, require an English version with一致性; 3) Engage local counsel; 4) Include law change impact clause.',
  },
  'DSP-003': {
    desc: 'Arbitration clause fails to specify the arbitral institution, seat, or rules',
    analysis: 'An ambiguous arbitration clause (e.g., "disputes submitted to arbitration" without naming the institution) may be invalid. Under PRC Arbitration Law Art. 18, failure to agree on the arbitration commission renders the arbitration agreement void.',
    suggestion: '1) Name a specific institution (e.g., "Shanghai International Economic and Trade Arbitration Commission"); 2) Specify seat and rules; 3) Specify number of arbitrators and appointment method; 4) Specify language and cost allocation.',
    legal: 'PRC Arbitration Law Art. 18.',
  },
  'FRC-001': {
    desc: 'Force majeure covers only natural disasters, excluding pandemics, government actions, and other modern commercial risks',
    analysis: 'Limiting force majeure to natural disasters (earthquake, flood, fire) without including epidemics, government actions, policy changes, labor strikes, etc. leaves the supplier liable for events beyond its control (e.g., lockdowns, environmental restrictions, trade controls).',
    suggestion: '1) Expand force majeure to include: natural disasters, epidemics/pandemics, war, government actions/policy changes, strikes, power outages, cyber attacks; 2) Define notice and mitigation obligations; 3) Provide termination right if force majeure persists >30 days.',
    legal: 'PRC Civil Code Art. 180: Force majeure means circumstances that are unforeseeable, unavoidable, and insurmountable.',
  },
  'FRC-002': {
    desc: 'Contract does not include supply chain disruption as a force majeure event',
    analysis: 'In today\'s global supply chain environment, upstream supplier shutdowns, logistics interruptions, and raw material shortages are increasingly frequent. Without covering supply chain risk, the company may bear full liability for downstream defaults caused by upstream failures.',
    suggestion: '1) Include "supply chain disruption" or "upstream supplier default" as force majeure; 2) Alternative procurement mechanism; 3) Termination right if disruption exceeds a specified period.',
  },
  'FRC-003': {
    desc: 'Contract does not list major cyber attacks and data security incidents as force majeure or excusable events',
    analysis: 'Ransomware and DDoS attacks can fully disrupt services for days to weeks. Without excusing such events, the affected party may face heavy penalties for service interruption.',
    suggestion: '1) Include major cybersecurity incidents as force majeure; 2) Notification obligations upon security events; 3) Distinguish full excuse from mitigation obligations.',
  },
  'IC-006': {
    desc: 'Large international transactions lack ESG compliance clauses',
    analysis: 'ESG compliance is increasingly mandatory for multinational corporations. The EU CSRD and German Supply Chain Due Diligence Act require companies to manage ESG performance throughout their supply chain. Missing ESG clauses may affect cooperation with multinational clients.',
    suggestion: '1) Add ESG representations and warranties; 2) Include ESG compliance audit rights; 3) Define carbon reporting and data disclosure obligations.',
  },
  'IC-007': {
    desc: 'Products/services involving AI functionality lack AI regulatory compliance clauses',
    analysis: 'The EU AI Act phases into effect 2025-2027, imposing strict compliance requirements on high-risk AI systems. Without contractual compliance provisions, disputes over compliance cost allocation may arise.',
    suggestion: '1) Define AI system risk classification and compliance responsibilities; 2) Add AI transparency requirements; 3) Compliance obligations for AI updates and maintenance.',
  },
  'IC-001': {
    desc: 'International sales contracts lack sanctions and export control compliance clauses—violation may trigger severe penalties',
    analysis: 'Cross-border transactions without sanctions and export control clauses risk involving sanctioned countries or entities, potentially violating UN, US OFAC, and EU sanctions regimes.',
    suggestion: '1) Add standard sanctions clause; 2) Include prohibition on dealing with sanctioned parties; 3) Termination right if transaction faces sanctions risk.',
    legal: 'US OFAC Sanctions Regulations, EU Restrictive Measures, PRC Export Control Law.',
  },
  'IC-002': {
    desc: 'Missing anti-bribery and anti-corruption clauses—especially high risk for government contracts and跨境 deals with intermediaries',
    analysis: 'The FCPA and UK Bribery Act have strong extraterritorial effect. FCPA violations can result in fines of up to $2 million per violation for companies.',
    suggestion: '1) Add anti-corruption representations and warranties; 2) Include compliance audit rights; 3) For agent/intermediary contracts, require due diligence.',
    legal: 'US Foreign Corrupt Practices Act, UK Bribery Act 2010, PRC Anti-Unfair Competition Law Art. 7.',
  },
  'IC-003': {
    desc: 'Large international transactions lack anti-money laundering clauses',
    analysis: 'Without AML provisions, the company has not required the counterparty to declare legitimate fund sources. In large cross-border transactions, if funds involve money laundering, the company may face aiding and abetting allegations.',
    suggestion: '1) Add AML representation clause; 2) Require counterparty background checks; 3) Right to suspend contract upon money laundering suspicion.',
    legal: 'PRC Anti-Money Laundering Law (2024 Rev.), FATF Recommendations.',
  },
  'IC-004': {
    desc: '"Comply with all applicable sanctions laws" clause is overbroad, may imply extraterritorial application of US sanctions',
    analysis: 'Broad sanctions compliance clauses may conflict with China\'s foreign policy and legal obligations. A blanket undertaking to comply with "all sanctions laws" could include US secondary sanctions that contradict PRC law.',
    suggestion: '1) Limit sanctions compliance to the contract place\'s law and PRC law; 2) Exclude foreign sanctions laws that conflict with PRC law.',
  },
  'IC-005': {
    desc: 'Client has unrestricted audit rights without frequency, cost, or scope limitations',
    analysis: 'Unlimited audit rights can be abused—frequent audits increase management costs, and audit costs (personnel, travel, document preparation) are typically borne by the audited party.',
    suggestion: '1) Cap audit frequency (annual max); 2) Audit costs borne by the requesting party; 3) Limit scope to contract-related records; 4) Require confidentiality and reasonable notice.',
  },
  'DP-005': {
    desc: 'Contract does not specify whether client data may be used for AI model training',
    analysis: 'Suppliers may use client data for AI training, creating trade secret leakage risk. The EU AI Act and GDPR impose strict restrictions on such data usage.',
    suggestion: '1) Expressly prohibit using client data for AI training; 2) Or provide opt-out mechanism; 3) Require zero-retention commitment.',
  },
  'DP-006': {
    desc: 'Data processor not required to hold SOC 2 or ISO 27001 security certifications',
    analysis: 'Without security certifications, there is no independent assessment of the processor\'s data protection capabilities. In a data breach, the company may bear joint liability for "failure in selection and supervision."',
    suggestion: '1) Require SOC 2 Type II or ISO 27001 certification; 2) Periodic security audit rights; 3) Define security incident response procedures.',
  },
  'DP-001': {
    desc: 'Cross-border data transfer without agreed compliance safeguards—violating PIPL or GDPR risks severe penalties',
    analysis: 'Personal information export requires security assessment or standard contractual clauses. GDPR imposes strict restrictions on transfers to countries without adequacy decisions. Without compliance measures, penalties can reach 5% of annual global turnover or RMB 50M.',
    suggestion: '1) Define data transfer purpose and scope; 2) Specify compliance measures; 3) Include data processing addendum.',
    legal: 'PRC Personal Information Protection Law Art. 38-40, GDPR Art. 44-49.',
  },
  'DP-002': {
    desc: 'Service provider processes personal data without data processor terms—violates GDPR/PIPL',
    analysis: 'If the supplier processes personal data without data processor provisions, GDPR direct penalties for processors can reach EUR 10M or 2% of global annual turnover.',
    suggestion: '1) Add data processing addendum; 2) Define processing purpose and scope; 3) Restrict sub-processor usage.',
    legal: 'GDPR Art. 28, PRC Personal Information Protection Law Art. 21.',
  },
  'DP-003': {
    desc: 'Data protection liability assigned entirely to one party, not based on fault',
    analysis: 'Assigning all liability to the supplier ignores the fact that data protection requires mutual cooperation. The client\'s own negligence could cause a breach yet shift全部 liability to the supplier.',
    suggestion: '1) Allocate liability based on fault; 2) Set liability cap; 3) Exclude consequential damages.',
  },
  'DP-004': {
    desc: 'No provision for data handling upon contract termination',
    analysis: 'Without termination data handling provisions, client data may not be timely deleted, violating data minimization principles.',
    suggestion: '1) Specify post-termination data handling; 2) Set deletion timeline; 3) Provide deletion certification.',
    legal: 'GDPR Art. 5(1)(e), PRC Personal Information Protection Law Art. 47.',
  },
  'CT-001': {
    desc: 'Cross-border payment clause does not specify which party bears withholding tax, potentially reducing actual receipts',
    analysis: 'Payments to non-resident enterprises for royalties, etc., require 10% withholding tax. Without clear provisions, the supplier\'s actual receipt may be reduced by 10%-25%.',
    suggestion: '1) Specify which party bears withholding tax (gross-up clause); 2) Apply for tax treaty benefits; 3) Consult international tax advisors.',
    legal: 'PRC Enterprise Income Tax Law Art. 37, OECD Model Tax Convention.',
  },
  'CT-002': {
    desc: 'On-site services abroad exceeding the time threshold may create a permanent establishment (PE) and local corporate income tax liability',
    analysis: 'Services abroad exceeding 183 days create a PE, triggering local corporate income tax. Unforeseen tax liability may erode 30%+ of profits.',
    suggestion: '1) Limit on-site duration to under 6 months; 2) Arrange remote + on-site service mix; 3) Research local tax requirements in advance.',
    legal: 'OECD Model Tax Convention Art. 5.',
  },
  'CT-003': {
    desc: 'Cross-border transaction does not specify VAT, customs duties, and customs clearance cost allocation',
    analysis: 'Cross-border transactions involve export VAT refunds, import duties, and destination country VAT registration. Unclear allocation creates disputes and delays.',
    suggestion: '1) Use Incoterms to define duty liability; 2) Specify invoice requirements; 3) Specify entitlement to export VAT refunds.',
  },
  'CT-004': {
    desc: 'Digital cross-border service agreement does not address Digital Services Tax (DST) allocation',
    analysis: 'The UK, France, Italy, Spain and others have implemented DST (typically 2-3% of revenue). Without DST clauses, this tax may unexpectedly burden the supplier.',
    suggestion: '1) Specify DST borne by the client or included in service fees; 2) Price adjustment mechanism for rate changes.',
  },
  'CA-007': {
    desc: 'Change of control clause allows the counterparty to terminate the contract if the company is acquired',
    analysis: 'If the company undergoes M&A or restructuring, key customer or supplier contracts may be terminated due to change of control clauses, significantly diminishing deal value—one of the most critical contract risks in M&A transactions.',
    suggestion: '1) Delete or restrict the change of control clause; 2) Add "change of control does not constitute default"; 3) Set a reasonable transition period.',
  },
  'CA-008': {
    desc: 'Supplier has unilateral right to adjust prices or modify services without client consent',
    analysis: 'Unilateral price or service modification clauses mean the supplier can raise prices or reduce services during the contract term, leaving the client without protection. This is common in SaaS agreements.',
    suggestion: '1) Price changes require mutual written consent; 2) Service changes require advance notice with client termination right; 3) material service changes may trigger price renegotiation.',
  },
  'CA-009': {
    desc: 'Supplier may list the client as a reference customer or success story without restriction',
    analysis: 'Uncontrolled publicity clauses may expose company information, especially problematic for industries requiring confidentiality (defense, financial services, etc.).',
    suggestion: '1) Require prior written consent for any publicity; 2) Limit scope and content; 3) Agree that confidential relationships are not disclosed.',
  },
  'CA-010': {
    desc: 'Counterparty has unrestricted audit rights over all books and records',
    analysis: 'Overbroad audit rights can be abused—frequent audits disrupt operations, and audit costs are typically borne by the audited party.',
    suggestion: '1) Cap audit frequency (annual); 2) Audit costs borne by the requesting party; 3) Limit scope to contract-related records; 4) Require confidentiality and reasonable notice.',
  },
  'CA-001': {
    desc: 'Auto-renewal clause may extend contractual obligations without the client\'s knowledge',
    analysis: 'Auto-renewal means the contract automatically extends upon expiry unless notice of non-renewal is given. Failure to timely opt out locks the client into another term.',
    suggestion: '1) Delete auto-renewal; 2) If retained, ensure sufficient advance notice period; 3) Set calendar reminders.',
  },
  'CA-002': {
    desc: 'Contract absolutely prohibits assignment or requires counterparty consent for affiliate transfers',
    analysis: 'Absolute assignment bans create significant obstacles during M&A, restructuring, or intra-group transfers.',
    suggestion: '1) Add affiliate transfer exception; 2) Consent to assignment shall not be unreasonably withheld.',
    legal: 'PRC Civil Code Art. 545.',
  },
  'CA-003': {
    desc: 'Entire agreement clause may exclude pre-contract oral statements and negotiation records',
    analysis: 'This clause replaces all prior negotiations and oral commitments. Pre-signing promises not reflected in the written contract cannot be enforced.',
    suggestion: '1) Ensure all commitments are written into the contract; 2) Preserve exceptions for pre-contract documents.',
  },
  'CA-004': {
    desc: 'Requires one party to confirm it did not rely on any representation or warranty from the other party',
    analysis: 'The purpose of this clause is to preclude claims for pre-contract misrepresentation or fraud.',
    suggestion: '1) Delete if possible; 2) If unavoidable, ensure all commitments are in the contract body.',
  },
  'CA-005': {
    desc: 'Notice clause lacks adequate contact methods and effectiveness timing',
    analysis: 'Inadequate notice provisions may render important notices ineffective if not properly delivered.',
    suggestion: '1) Provide multiple notice methods; 2) Specify when notice becomes effective.',
  },
  'CA-006': {
    desc: 'Contract term exceeds 3 years without early termination rights',
    analysis: 'Long-term contracts without early termination rights make it difficult to exit when business circumstances change.',
    suggestion: '1) Include early termination right; 2) Periodic review clause.',
  },
  'IT-001': {
    desc: 'Incoterms used without specifying the version year, creating ambiguity in liability allocation',
    analysis: 'Different Incoterms versions have different liability allocations. Failing to specify the version creates disputes over risk and cost allocation.',
    suggestion: '1) Specify Incoterms 2020; 2) Define risk transfer point.',
    legal: 'Incoterms 2020 (ICC Publication No. 723).',
  },
  'IT-002': {
    desc: 'Goods risk remains with the seller even after delivery, deviating from international practice',
    analysis: 'Risk only transferring after acceptance means the seller bears loss during transit and acceptance period, contrary to standard Incoterms risk allocation.',
    suggestion: '1) Specify risk transfer point (typically upon delivery to carrier); 2) Use standard Incoterms.',
  },
  'IT-003': {
    desc: 'Local content requirements may restrict global supply chain optimization',
    analysis: 'Local procurement requirements limit purchasing flexibility from more cost-effective countries.',
    suggestion: '1) Assess local supply chain capacity; 2) Negotiate lower localization ratios; 3) Add impracticability exception.',
  },
  'IT-004': {
    desc: 'Quality inspection by a client-nominated body with final and binding results',
    analysis: 'The seller has no control over inspection results. Client-unilaterally defined inspection standards may not be feasible to meet at contract signing.',
    suggestion: '1) Primary inspection at port of loading, supplemental at destination; 2) Inspection body subject to mutual agreement; 3) Third-party re-inspection mechanism for disputes.',
  },
  'IT-005': {
    desc: 'International trade contract lacks price adjustment mechanism for tariff and trade policy changes',
    analysis: 'In recent years, tariff policies have changed frequently, with additional tariffs increasing costs by 5-25%. Without a cost-sharing or adjustment mechanism, the exporter\'s profit margin is eroded.',
    suggestion: '1) Add tariff adjustment clause (tariff increases borne by the buyer or shared); 2) Notice obligation and negotiation period; 3) Termination right if tariff changes exceed a threshold.',
  },
  'SLA-005': {
    desc: 'Technical service contract lacks security incident response and remediation timelines',
    analysis: 'Without security incident SLA, vulnerabilities may remain unpatched for extended periods. Under GDPR and similar regulations, data breaches must be reported within 72 hours—lack of response procedures creates compliance risk.',
    suggestion: '1) Define incident severity levels (critical/high/medium/low); 2) Set response and remediation timelines per level; 3) Establish escalation and reporting mechanism.',
  },
  'SLA-006': {
    desc: 'Long-unresolved service issues lack an escalation management process',
    analysis: 'Without escalation procedures, issues that frontline support cannot resolve may linger indefinitely, preventing key business impact from reaching management-level decision makers.',
    suggestion: '1) Establish clear escalation path (frontline → technical manager → management); 2) Set response timelines per level; 3) Periodic service review meetings.',
  },
  'SLA-001': {
    desc: 'Technical service contract lacks service level agreement (SLA) metrics',
    analysis: 'Without SLA metrics, service quality cannot be quantified, and there is no basis for fee reduction or credits during service interruptions.',
    suggestion: '1) Define core metrics (availability, response time, etc.); 2) Implement service credit mechanism.',
  },
  'SLA-002': {
    desc: 'Service credits are the sole remedy for non-performance with an excessively low cap',
    analysis: 'With credit caps of only 10%-50% of monthly fees, the client\'s remedy for severe service interruption is extremely limited.',
    suggestion: '1) Negotiate higher credit caps; 2) Additional compensation mechanism; 3) Termination right for persistent non-performance.',
  },
  'SLA-003': {
    desc: 'Open-ended service scope without change management mechanism',
    analysis: 'The client may expand the service scope without additional cost, leading to scope creep and project losses.',
    suggestion: '1) Define scope boundaries clearly; 2) Establish change management process; 3) Out-of-scope work charged separately.',
  },
  'SLA-004': {
    desc: 'No obligation to notify clients of service outages or scheduled maintenance windows',
    analysis: 'Planned maintenance can occur at any time, affecting business continuity.',
    suggestion: '1) Define scheduled maintenance windows; 2) At least 48 hours advance notice for planned maintenance.',
  },
  'DSP-008': {
    desc: 'Cross-border contract does not specify the enforcement venue for judgments or arbitral awards',
    analysis: 'Cross-border enforcement of judgments depends on bilateral judicial assistance treaties. Judgments from countries without such treaties may be unenforceable in China. Even for arbitration awards, the enforcement venue must be clearly specified.',
    suggestion: '1) Choose a New York Convention member state as the arbitration seat; 2) Specify enforcement venue and method; 3) For high-risk jurisdictions, arbitrate where the counterparty has assets.',
  },
  'DSP-004': {
    desc: 'International arbitration clause does not specify the seat of arbitration and language',
    analysis: 'Without specifying the arbitral seat, the court with jurisdiction to set aside the award is unclear. Without specifying language, non-native-language arbitration increases costs.',
    suggestion: '1) Choose HKIAC or SIAC; 2) Specify Hong Kong or Singapore as the seat; 3) Specify Chinese as the arbitration language.',
  },
  'DSP-005': {
    desc: 'Contract chooses foreign governing law without arranging local counsel review',
    analysis: 'Common law and civil law differ significantly. Chinese-language contract terms may be interpreted very differently under foreign law.',
    suggestion: '1) Prefer PRC law; 2) If foreign law is unavoidable, engage local counsel for review.',
  },
  'DSP-006': {
    desc: 'Counterparty is a government entity or SOE but contract does not require sovereign immunity waiver',
    analysis: 'Without a sovereign immunity waiver, the counterparty may claim the court lacks jurisdiction or its assets are immune from execution in a dispute.',
    suggestion: '1) Require express waiver of sovereign immunity; 2) Separate waiver of jurisdictional and execution immunity.',
  },
  'PAY-007': {
    desc: 'Letter of credit not specified as irrevocable and confirmed at sight',
    analysis: 'Revocable LCs can be cancelled without beneficiary notification. Unconfirmed LCs carry the issuing bank\'s country risk.',
    suggestion: '1) Require irrevocable sight L/C; 2) Request confirmation from a bank in a低 risk jurisdiction for high-risk issuing banks.',
    legal: 'UCP 600.',
  },
  'PAY-008': {
    desc: 'Counterparty is a subsidiary or SPV without parent company guarantee',
    analysis: 'Subsidiaries and SPVs have limited assets. Without a parent guarantee, the counterparty\'s ability to pay damages may be insufficient.',
    suggestion: '1) Request parent guarantee; 2) For SPVs, require a bank guarantee; 3) Assess creditworthiness.',
  },
  'PAY-009': {
    desc: 'Counterparty has broad set-off rights to deduct any disputed amounts from payments',
    analysis: 'Broad unilateral set-off rights severely impact cash flow predictability.',
    suggestion: '1) Limit set-off to amounts determined by award or judgment; 2) Limit scope to this contract only.',
    legal: 'PRC Civil Code Art. 568-569.',
  },
  'PAY-010': {
    desc: 'Foreign currency denomination without agreed exchange rate基准 date and fluctuation sharing mechanism',
    analysis: 'Exchange rate fluctuations between signing and payment can cause 5-15% revenue loss.',
    suggestion: '1) Fix the exchange rate; 2) Share fluctuations beyond ±3%; 3) Prefer RMB denomination.',
  },
  'PRC-005': {
    desc: 'MFN clause requires the seller to offer this buyer terms no less favorable than any other customer',
    analysis: 'The company cannot differentiate pricing—any discount given to another customer must be retrospectively applied to the MFN customer.',
    suggestion: '1) Limit MFN scope; 2) Exclude specific customer categories; 3) Define exceptions.',
  },
  'DEF-007': {
    desc: 'Late payment damages not expressly stated as a genuine pre-estimate of loss—may be deemed a penalty under common law',
    analysis: 'Under English law and similar systems, liquidated damages must represent a genuine pre-estimate of loss, or they may be unenforceable as a penalty.',
    suggestion: '1) Expressly declare the amount is a genuine pre-estimate of loss; 2) Cap total liquidated damages.',
  },
  'DEF-008': {
    desc: 'Indemnity clause requires one party to bear all losses and defense costs without cap',
    analysis: 'Even if the counterparty is partially at fault, the indemnifying party bears full losses and defense costs. Under common law systems, this may circumvent agreed liability caps.',
    suggestion: '1) Limit indemnity to third-party claims; 2) Cap indemnity amount; 3) Allocate liability based on fault比例.',
  },
};
