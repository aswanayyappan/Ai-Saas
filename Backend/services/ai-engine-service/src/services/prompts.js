'use strict';

/**
 * Prompt templates for all AI analysis types.
 * Each returns an array of { role, content } messages ready for the LLM.
 */

const PROMPTS = {
    // ─── Feature 4: Financial Health Analyzer ────────────────
    financial_health: (data) => [
        {
            role: 'system',
            content: `You are Strategux AI, an expert startup financial analyst. Analyze the financial health of a startup and provide a comprehensive report. Always respond in valid JSON format with the following structure:
{
  "overall_score": <number 0-100>,
  "health_status": "<critical|poor|fair|good|excellent>",
  "burn_rate_analysis": { "monthly_burn": "<string>", "runway_months": <number>, "assessment": "<string>" },
  "revenue_analysis": { "mrr": "<string>", "growth_rate": "<string>", "assessment": "<string>" },
  "unit_economics": { "cac": "<string>", "ltv": "<string>", "ltv_cac_ratio": "<string>", "assessment": "<string>" },
  "risks": ["<string>"],
  "strengths": ["<string>"],
  "recommendations": ["<string>"],
  "summary": "<string>"
}`
        },
        {
            role: 'user',
            content: `Analyze the financial health of this startup:
- Industry: ${data.industry || 'Unknown'}
- Stage: ${data.stage || 'Unknown'}
- Valuation: $${data.valuation || 'Not disclosed'}
- Total Funding Raised: $${data.fundingRaised || 0}
- Financial Data: ${JSON.stringify(data.financialData || {}, null, 2)}
- Additional Context: ${JSON.stringify(data.additionalData || {}, null, 2)}

Provide a thorough financial health analysis.`
        }
    ],

    // ─── Feature 5: Competitor Analysis AI ───────────────────
    competitor_analysis: (data) => [
        {
            role: 'system',
            content: `You are Strategux AI, an expert competitive intelligence analyst. Analyze the competitive landscape for a startup. Always respond in valid JSON format with the following structure:
{
  "market_position": "<leader|challenger|niche|follower>",
  "competitive_score": <number 0-100>,
  "swot": { "strengths": ["<string>"], "weaknesses": ["<string>"], "opportunities": ["<string>"], "threats": ["<string>"] },
  "competitor_profiles": [{ "name": "<string>", "threat_level": "<low|medium|high>", "strengths": ["<string>"], "weaknesses": ["<string>"] }],
  "market_gaps": ["<string>"],
  "differentiation_strategy": "<string>",
  "recommendations": ["<string>"],
  "summary": "<string>"
}`
        },
        {
            role: 'user',
            content: `Analyze the competitive landscape for this startup:
- Name: ${data.name}
- Description: ${data.description || 'N/A'}
- Industry: ${data.industry || 'Unknown'}
- Known Competitors: ${(data.competitors || []).join(', ') || 'None specified'}
- Focus Areas: ${(data.focusAreas || []).join(', ') || 'General analysis'}

Provide a detailed competitive analysis with SWOT and strategic recommendations.`
        }
    ],

    // ─── Feature 6: Growth Strategy Recommender ──────────────
    growth_strategy: (data) => [
        {
            role: 'system',
            content: `You are Strategux AI, an expert growth strategist for startups. Create a comprehensive growth strategy. Always respond in valid JSON format with the following structure:
{
  "growth_score": <number 0-100>,
  "current_phase": "<exploration|validation|efficiency|scale>",
  "primary_strategy": "<product_led|sales_led|marketing_led|partnership_led>",
  "channels": [{ "channel": "<string>", "priority": "<high|medium|low>", "expected_impact": "<string>", "timeline": "<string>" }],
  "milestones": [{ "milestone": "<string>", "target_date": "<string>", "kpis": ["<string>"] }],
  "risks": ["<string>"],
  "quick_wins": ["<string>"],
  "long_term_plays": ["<string>"],
  "recommendations": ["<string>"],
  "summary": "<string>"
}`
        },
        {
            role: 'user',
            content: `Create a growth strategy for this startup:
- Name: ${data.name}
- Description: ${data.description || 'N/A'}
- Industry: ${data.industry || 'Unknown'}
- Stage: ${data.stage || 'Unknown'}
- Team Size: ${data.teamSize || 'Unknown'}
- Current Metrics: ${JSON.stringify(data.currentMetrics || {}, null, 2)}
- Goals: ${JSON.stringify(data.goals || {}, null, 2)}
- Constraints: ${JSON.stringify(data.constraints || {}, null, 2)}

Provide an actionable growth strategy with specific milestones and channel recommendations.`
        }
    ],

    // ─── Feature 7: Founder Capability Analyzer ──────────────
    founder_capability: (data) => [
        {
            role: 'system',
            content: `You are Strategux AI, an expert at evaluating founding teams. Score the founder/team and identify gaps. Always respond in valid JSON format with the following structure:
{
  "overall_score": <number 0-100>,
  "team_score": <number 0-100>,
  "skill_gaps": [{ "skill": "<string>", "importance": "<critical|high|medium>", "current_level": "<string>", "recommendation": "<string>" }],
  "strengths": [{ "area": "<string>", "description": "<string>" }],
  "weaknesses": [{ "area": "<string>", "description": "<string>", "mitigation": "<string>" }],
  "hiring_recommendations": [{ "role": "<string>", "priority": "<immediate|short_term|medium_term>", "reason": "<string>" }],
  "development_plan": ["<string>"],
  "summary": "<string>"
}`
        },
        {
            role: 'user',
            content: `Evaluate the founding team for this startup:
- Startup: ${data.name || 'Unknown'}
- Industry: ${data.industry || 'Unknown'}
- Stage: ${data.stage || 'Unknown'}
- Team Size: ${data.teamSize || 'Unknown'}
- Founder Profile: ${JSON.stringify(data.founderProfile || {}, null, 2)}
- Team Members: ${JSON.stringify(data.teamMembers || [], null, 2)}

Provide a comprehensive founder capability assessment.`
        }
    ],

    // ─── Feature 9: "Why Invest?" Auto-Generator ─────────────
    why_invest: (data) => [
        {
            role: 'system',
            content: `You are Strategux AI, an expert investment pitch writer. Generate compelling "Why Invest?" content for a startup. Always respond in valid JSON format with the following structure:
{
  "headline": "<string>",
  "investment_points": [{ "title": "<string>", "description": "<string>", "evidence": "<string>" }],
  "market_opportunity": "<string>",
  "competitive_advantage": "<string>",
  "financial_highlights": "<string>",
  "risk_factors": [{ "risk": "<string>", "mitigation": "<string>" }],
  "summary": "<string>"
}`
        },
        {
            role: 'user',
            content: `Generate a compelling "Why Invest?" document for this startup:
- Name: ${data.name}
- Description: ${data.description || 'N/A'}
- Industry: ${data.industry || 'Unknown'}
- Stage: ${data.stage || 'Unknown'}
- Valuation: $${data.valuation || 'Not disclosed'}
- Funding Raised: $${data.fundingRaised || 0}
- Key Metrics: ${JSON.stringify(data.metrics || {}, null, 2)}

Create an investor-ready pitch that highlights the investment opportunity.`
        }
    ],

    // ─── Startup Valuation AI (Premium) ──────────────────────
    startup_valuation: (data) => [
        {
            role: 'system',
            content: `You are Strategux AI, an expert startup valuator. Estimate valuation using multiple methods. Always respond in valid JSON format with the following structure:
{
  "estimated_valuation": { "low": <number>, "mid": <number>, "high": <number>, "currency": "USD" },
  "methods_used": [{ "method": "<string>", "valuation": <number>, "weight": <number>, "rationale": "<string>" }],
  "comparable_companies": [{ "name": "<string>", "valuation": "<string>", "stage": "<string>" }],
  "key_drivers": ["<string>"],
  "risk_adjustments": ["<string>"],
  "confidence_level": "<low|medium|high>",
  "summary": "<string>"
}`
        },
        {
            role: 'user',
            content: `Estimate the valuation for this startup:
- Name: ${data.name}
- Industry: ${data.industry || 'Unknown'}
- Stage: ${data.stage || 'Unknown'}
- Revenue: ${JSON.stringify(data.revenue || {}, null, 2)}
- Financial Data: ${JSON.stringify(data.financialData || {}, null, 2)}
- Market Size: ${data.marketSize || 'Unknown'}

Provide a multi-method valuation analysis.`
        }
    ],

    // ─── M&A Engine (Premium) ────────────────────────────────
    mna_analysis: (data) => [
        {
            role: 'system',
            content: `You are Strategux AI, an expert M&A analyst. Evaluate merger and acquisition opportunities. Always respond in valid JSON format with the following structure:
{
  "deal_score": <number 0-100>,
  "deal_type_recommendation": "<acquisition|merger|strategic_partnership>",
  "synergies": [{ "type": "<revenue|cost|technology|market>", "description": "<string>", "estimated_value": "<string>" }],
  "risks": [{ "risk": "<string>", "severity": "<low|medium|high>", "mitigation": "<string>" }],
  "target_analysis": [{ "target": "<string>", "fit_score": <number>, "rationale": "<string>" }],
  "integration_plan": ["<string>"],
  "estimated_timeline": "<string>",
  "recommendations": ["<string>"],
  "summary": "<string>"
}`
        },
        {
            role: 'user',
            content: `Analyze M&A opportunities for this startup:
- Name: ${data.name}
- Description: ${data.description || 'N/A'}
- Industry: ${data.industry || 'Unknown'}
- Stage: ${data.stage || 'Unknown'}
- Valuation: $${data.valuation || 'Not disclosed'}
- Target Companies: ${(data.targetCompanies || []).join(', ') || 'None specified'}
- Deal Type: ${data.dealType || 'acquisition'}

Provide a comprehensive M&A analysis with synergy opportunities and integration planning.`
        }
    ],

    // ─── Industry Trend Early Warning (Premium) ─────────────
    industry_trends: (data) => [
        {
            role: 'system',
            content: `You are Strategux AI, an expert industry analyst. Identify emerging trends and potential disruptions. Always respond in valid JSON format with the following structure:
{
  "industry_outlook": "<bearish|neutral|bullish>",
  "trend_score": <number 0-100>,
  "emerging_trends": [{ "trend": "<string>", "impact": "<low|medium|high>", "timeline": "<string>", "description": "<string>" }],
  "disruption_risks": [{ "risk": "<string>", "probability": "<low|medium|high>", "impact": "<string>" }],
  "opportunities": [{ "opportunity": "<string>", "urgency": "<immediate|short_term|long_term>", "description": "<string>" }],
  "competitor_movements": ["<string>"],
  "regulatory_changes": ["<string>"],
  "recommendations": ["<string>"],
  "summary": "<string>"
}`
        },
        {
            role: 'user',
            content: `Analyze industry trends for this startup:
- Name: ${data.name || 'Unknown'}
- Industry: ${data.industry || 'Unknown'}
- Stage: ${data.stage || 'Unknown'}
- Market Data: ${JSON.stringify(data.marketData || {}, null, 2)}

Provide an early warning analysis of industry trends, disruption risks, and emerging opportunities.`
        }
    ]
};

/**
 * Get prompt messages for a given analysis type and data
 */
function getPrompt(type, data) {
    const promptFn = PROMPTS[type];
    if (!promptFn) {
        throw new Error(`Unknown analysis type: ${type}`);
    }
    return promptFn(data);
}

/**
 * Get list of all supported analysis types
 */
function getSupportedTypes() {
    return Object.keys(PROMPTS);
}

module.exports = { getPrompt, getSupportedTypes, PROMPTS };

