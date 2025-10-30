const axios = require('axios');
const Logger = require('@fundnflow/logger');

const logger = new Logger('ai-analyzer');

const OPENAI_BASE_URL = process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1';
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const MODEL = process.env.OPENAI_MODEL || 'gpt-4o-mini';

function buildPrompt({ text, metadata, bankCriteria }) {
    return (
        `You are a credit underwriter assistant for SME loans.
Analyze the provided financial document text to:
1) Extract key financial metrics (revenue, EBITDA, net profit, DSCR, ITR gross receipts, bank statements trends).
2) Compute a creditworthiness score (0-100).
3) Determine eligibility against given bank/NBFC criteria.
4) List top 5 recommendations to improve eligibility.
5) Suggest a shortlist of matching banks/NBFCs and why.

Return strict JSON with keys: metrics, score, eligibility, recommendations, matches.

Document text:
${text}

Metadata (optional JSON):
${JSON.stringify(metadata || {})}

Bank/NBFC criteria (optional JSON):
${JSON.stringify(bankCriteria || {})}
`);
}

async function callOpenAI(prompt) {
    if (!OPENAI_API_KEY) {
        logger.warn('OPENAI_API_KEY missing. Returning mock analysis.');
        return {
            metrics: { revenue: 12000000, ebitdaMargin: 0.12, dscr: 1.4 },
            score: 72,
            eligibility: { eligible: true, reasons: ["DSCR above 1.2", "Stable revenue growth"] },
            recommendations: [
                "Reduce unsecured debt to improve DSCR",
                "Consolidate banking to 1-2 accounts for clearer cash flows",
                "Improve GST filing timeliness",
                "Maintain minimum average balance per criteria",
                "Add co-applicant to reduce risk"
            ],
            matches: [
                { name: "NBFC Alpha", reason: "SME turnover > 1 Cr, DSCR >= 1.2" },
                { name: "Bank Beta", reason: "Vintage > 2 years, profit making" }
            ]
        };
    }

    const body = {
        model: MODEL,
        messages: [
            { role: 'system', content: 'You are an expert SME credit underwriter.' },
            { role: 'user', content: prompt }
        ],
        temperature: 0.2,
        response_format: { type: 'json_object' }
    };

    const res = await axios.post(`${OPENAI_BASE_URL}/chat/completions`, body, {
        headers: {
            Authorization: `Bearer ${OPENAI_API_KEY}`,
            'Content-Type': 'application/json'
        },
        timeout: 30000
    });

    const content = res?.data?.choices?.[0]?.message?.content || '{}';
    try {
        return JSON.parse(content);
    } catch (e) {
        logger.warn('LLM returned non-JSON, wrapping.', { contentSnippet: content.slice(0, 200) });
        return { raw: content };
    }
}

async function analyzeFinancials({ text, metadata, bankCriteria }) {
    const prompt = buildPrompt({ text, metadata, bankCriteria });
    return await callOpenAI(prompt);
}

module.exports = { analyzeFinancials };


