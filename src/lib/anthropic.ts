// ============================================================
// EQUISENSE AI — Anthropic Claude Client
// ============================================================

import Anthropic from "@anthropic-ai/sdk";
import type { InvestmentThesis, ResearchReport } from "@/types";
import type { CompanyProfile, IncomeStatement, KeyMetrics, StockQuote } from "@/types";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const MODEL = "claude-sonnet-4-6";

// ── Investment Thesis Generator ────────────────────────────
export async function generateInvestmentThesis(params: {
  quote: StockQuote;
  profile: CompanyProfile;
  incomeStatements: IncomeStatement[];
  keyMetrics: KeyMetrics[];
}): Promise<InvestmentThesis> {
  const { quote, profile, incomeStatements, keyMetrics } = params;
  const latest = incomeStatements[0];
  const prevYear = incomeStatements[1];
  const latestMetrics = keyMetrics[0];

  const revenueGrowth =
    latest && prevYear && prevYear.revenue
      ? (((latest.revenue - prevYear.revenue) / prevYear.revenue) * 100).toFixed(1)
      : "N/A";

  const prompt = `You are an elite institutional equity analyst at a top-tier investment bank. Generate a comprehensive investment thesis for ${quote.symbol} (${profile.companyName}).

FINANCIAL DATA:
- Current Price: $${quote.price?.toFixed(2) ?? "N/A"}
- Market Cap: $${((quote.marketCap ?? 0) / 1e9).toFixed(2)}B
- P/E Ratio: ${quote.pe?.toFixed(1) ?? "N/A"}x
- EPS: $${quote.eps?.toFixed(2) ?? "N/A"}
- 52W Range: $${quote.yearLow?.toFixed(2) ?? "N/A"} - $${quote.yearHigh?.toFixed(2) ?? "N/A"}
- Revenue (Latest): $${((latest?.revenue ?? 0) / 1e9).toFixed(2)}B
- Revenue Growth YoY: ${revenueGrowth}%
- Net Income: $${((latest?.netIncome ?? 0) / 1e9).toFixed(2)}B
- Net Margin: ${((latest?.netIncomeRatio ?? 0) * 100).toFixed(1)}%
- EBITDA: $${((latest?.ebitda ?? 0) / 1e9).toFixed(2)}B
- P/B Ratio: ${latestMetrics?.pbRatio?.toFixed(1) ?? "N/A"}x
- ROE: ${((latestMetrics?.roe ?? 0) * 100).toFixed(1)}%
- Debt/Equity: ${latestMetrics?.debtToEquity?.toFixed(2) ?? "N/A"}
- FCF Yield: ${((latestMetrics?.freeCashFlowYield ?? 0) * 100).toFixed(1)}%
- EV/EBITDA: ${latestMetrics?.enterpriseValueOverEBITDA?.toFixed(1) ?? "N/A"}x
- Sector: ${profile.sector}
- Industry: ${profile.industry}
- Country: ${profile.country}
- Exchange: ${profile.exchangeShortName}
- Description: ${profile.description?.slice(0, 400) ?? "N/A"}

Generate a STRICT JSON response (no markdown, no backticks, just raw JSON) in this EXACT structure:
{
  "recommendation": "BUY" | "HOLD" | "SELL",
  "confidenceScore": <integer 1-100>,
  "bullTarget": <number, price>,
  "baseTarget": <number, price>,
  "bearTarget": <number, price>,
  "summary": "<3-4 sentence summary of investment case>",
  "bullCase": {
    "title": "<short bull case title>",
    "points": ["<point 1>", "<point 2>", "<point 3>", "<point 4>", "<point 5>"]
  },
  "baseCase": {
    "title": "<short base case title>",
    "points": ["<point 1>", "<point 2>", "<point 3>", "<point 4>"]
  },
  "bearCase": {
    "title": "<short bear case title>",
    "points": ["<point 1>", "<point 2>", "<point 3>", "<point 4>", "<point 5>"]
  },
  "keyRisks": ["<risk 1>", "<risk 2>", "<risk 3>", "<risk 4>"],
  "keyCatalysts": ["<catalyst 1>", "<catalyst 2>", "<catalyst 3>", "<catalyst 4>"],
  "qualityScore": <integer 1-100>,
  "valuationScore": <integer 1-100>,
  "growthScore": <integer 1-100>,
  "momentumScore": <integer 1-100>,
  "tags": ["<tag1>", "<tag2>", "<tag3>"]
}`;

  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 2000,
    messages: [{ role: "user", content: prompt }],
  });

  const text = response.content[0].type === "text" ? response.content[0].text : "";
  const clean = text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
  const parsed = JSON.parse(clean);

  const currentPrice = quote.price ?? 0;
  const bullTarget = parsed.bullTarget ?? currentPrice * 1.4;
  const baseTarget = parsed.baseTarget ?? currentPrice * 1.15;
  const bearTarget = parsed.bearTarget ?? currentPrice * 0.7;

  return {
    ticker: quote.symbol,
    companyName: profile.companyName,
    recommendation: parsed.recommendation,
    confidenceScore: parsed.confidenceScore,
    currentPrice,
    bullTarget,
    baseTarget,
    bearTarget,
    summary: parsed.summary,
    bullCase: {
      title: parsed.bullCase.title,
      points: parsed.bullCase.points,
      priceTarget: bullTarget,
      upside: ((bullTarget - currentPrice) / currentPrice) * 100,
    },
    baseCase: {
      title: parsed.baseCase.title,
      points: parsed.baseCase.points,
      priceTarget: baseTarget,
      upside: ((baseTarget - currentPrice) / currentPrice) * 100,
    },
    bearCase: {
      title: parsed.bearCase.title,
      points: parsed.bearCase.points,
      priceTarget: bearTarget,
      downside: ((bearTarget - currentPrice) / currentPrice) * 100,
    },
    keyRisks: parsed.keyRisks,
    keyCatalysts: parsed.keyCatalysts,
    qualityScore: parsed.qualityScore,
    valuationScore: parsed.valuationScore,
    growthScore: parsed.growthScore,
    momentumScore: parsed.momentumScore,
    tags: parsed.tags,
    generatedAt: new Date().toISOString(),
  };
}

// ── Research Report Generator ──────────────────────────────
export async function generateResearchReport(params: {
  quote: StockQuote;
  profile: CompanyProfile;
  incomeStatements: IncomeStatement[];
}): Promise<ResearchReport> {
  const { quote, profile, incomeStatements } = params;
  const latest = incomeStatements[0];

  const prompt = `You are a senior equity research analyst. Write an institutional-quality research report for ${quote.symbol} (${profile.companyName}).

Data: Price $${quote.price?.toFixed(2)}, Market Cap $${((quote.marketCap ?? 0) / 1e9).toFixed(1)}B, P/E ${quote.pe?.toFixed(1) ?? "N/A"}x, Sector: ${profile.sector}, Revenue: $${((latest?.revenue ?? 0) / 1e9).toFixed(1)}B, Net Income: $${((latest?.netIncome ?? 0) / 1e9).toFixed(1)}B. Description: ${profile.description?.slice(0, 300)}.

Return STRICT JSON only (no markdown):
{
  "executiveSummary": "<2-3 paragraphs>",
  "businessModel": "<2 paragraphs>",
  "revenueDrivers": "<2 paragraphs>",
  "industryAnalysis": "<2 paragraphs>",
  "competitivePosition": "<2 paragraphs>",
  "managementQuality": "<1-2 paragraphs>",
  "financialAnalysis": "<2 paragraphs>",
  "valuationAnalysis": "<2 paragraphs>",
  "swotAnalysis": {
    "strengths": ["s1","s2","s3","s4"],
    "weaknesses": ["w1","w2","w3","w4"],
    "opportunities": ["o1","o2","o3","o4"],
    "threats": ["t1","t2","t3","t4"]
  },
  "risks": ["r1","r2","r3","r4","r5"],
  "catalysts": ["c1","c2","c3","c4","c5"],
  "investmentConclusion": "<2 paragraphs with recommendation>"
}`;

  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 3000,
    messages: [{ role: "user", content: prompt }],
  });

  const text = response.content[0].type === "text" ? response.content[0].text : "";
  const clean = text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
  const parsed = JSON.parse(clean);

  return {
    ticker: quote.symbol,
    companyName: profile.companyName,
    sections: parsed,
    generatedAt: new Date().toISOString(),
  };
}

// ── AI Chat ────────────────────────────────────────────────
export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export async function chatWithAnalyst(
  messages: ChatMessage[],
  context?: string
): Promise<string> {
  const systemPrompt = `You are an elite institutional equity analyst and financial expert with deep knowledge of global markets including US (NYSE, NASDAQ) and India (NSE, BSE). You provide concise, data-driven analysis with specific numbers, valuation metrics, and actionable insights. Format your responses with clear structure using sections and bullet points where appropriate. Always mention specific metrics like P/E, revenue growth, ROE, debt levels when analyzing stocks.${context ? `\n\nContext: ${context}` : ""}`;

  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 1500,
    system: systemPrompt,
    messages: messages.map((m) => ({
      role: m.role,
      content: m.content,
    })),
  });

  return response.content[0].type === "text" ? response.content[0].text : "";
}

// ── Stock Comparison AI ────────────────────────────────────
export async function compareStocksAI(params: {
  ticker1: string;
  ticker2: string;
  profile1: CompanyProfile;
  profile2: CompanyProfile;
  quote1: StockQuote;
  quote2: StockQuote;
  metrics1: KeyMetrics | null;
  metrics2: KeyMetrics | null;
}): Promise<string> {
  const { ticker1, ticker2, profile1, profile2, quote1, quote2, metrics1, metrics2 } = params;

  const prompt = `Compare ${ticker1} vs ${ticker2} as an institutional analyst.

${ticker1} (${profile1.companyName}): Price $${quote1.price?.toFixed(2)}, MktCap $${((quote1.marketCap ?? 0) / 1e9).toFixed(1)}B, P/E ${quote1.pe?.toFixed(1) ?? "N/A"}x, ROE ${((metrics1?.roe ?? 0) * 100).toFixed(1)}%, Sector: ${profile1.sector}

${ticker2} (${profile2.companyName}): Price $${quote2.price?.toFixed(2)}, MktCap $${((quote2.marketCap ?? 0) / 1e9).toFixed(1)}B, P/E ${quote2.pe?.toFixed(1) ?? "N/A"}x, ROE ${((metrics2?.roe ?? 0) * 100).toFixed(1)}%, Sector: ${profile2.sector}

In 5-6 sentences, provide: which is better for growth investors, which for value investors, relative valuation, and your long-term winner with clear reasoning. Be specific and direct.`;

  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 600,
    messages: [{ role: "user", content: prompt }],
  });

  return response.content[0].type === "text" ? response.content[0].text : "";
}
