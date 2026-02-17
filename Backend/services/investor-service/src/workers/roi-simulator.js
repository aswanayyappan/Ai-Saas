'use strict';

const { workerData, parentPort } = require('worker_threads');

/**
 * Monte Carlo ROI Simulator
 *
 * Runs N random scenarios varying growth rates, exit multiples, and
 * market conditions to produce a distribution of potential returns.
 */

const {
    investmentAmount,
    equityPercentage,
    currentValuation,
    industry,
    stage,
    timeHorizonYears,
    numScenarios
} = workerData;

// ─── Stage-based growth parameters ──────────────────────
const GROWTH_PARAMS = {
    idea: { meanGrowth: 0.50, stdDev: 0.60, failRate: 0.70 },
    mvp: { meanGrowth: 0.40, stdDev: 0.50, failRate: 0.55 },
    seed: { meanGrowth: 0.35, stdDev: 0.40, failRate: 0.40 },
    series_a: { meanGrowth: 0.30, stdDev: 0.30, failRate: 0.25 },
    series_b: { meanGrowth: 0.25, stdDev: 0.25, failRate: 0.15 },
    growth: { meanGrowth: 0.20, stdDev: 0.15, failRate: 0.10 },
    ipo: { meanGrowth: 0.12, stdDev: 0.10, failRate: 0.05 }
};

const params = GROWTH_PARAMS[stage] || GROWTH_PARAMS.seed;

// Box-Muller transform for normal distribution
function randomNormal(mean, stdDev) {
    const u1 = Math.random();
    const u2 = Math.random();
    const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
    return mean + z * stdDev;
}

// ─── Run Simulation ─────────────────────────────────────
const results = [];
let totalReturns = 0;
let positiveOutcomes = 0;
let losses = 0;

for (let i = 0; i < numScenarios; i++) {
    // Check for company failure
    if (Math.random() < params.failRate) {
        results.push({
            finalValuation: 0,
            roi: -100,
            returnAmount: 0,
            outcome: 'failure'
        });
        losses++;
        totalReturns += -100;
        continue;
    }

    // Simulate year-over-year growth
    let valuation = currentValuation;
    for (let year = 0; year < timeHorizonYears; year++) {
        const yearGrowth = randomNormal(params.meanGrowth, params.stdDev);
        valuation *= (1 + Math.max(-0.5, yearGrowth)); // Floor at -50% per year
    }

    // Calculate investor return
    const investorShare = valuation * (equityPercentage / 100);
    const roi = ((investorShare - investmentAmount) / investmentAmount) * 100;

    results.push({
        finalValuation: Math.round(valuation),
        roi: Math.round(roi * 100) / 100,
        returnAmount: Math.round(investorShare),
        outcome: roi > 0 ? 'profit' : 'loss'
    });

    totalReturns += roi;
    if (roi > 0) positiveOutcomes++;
    else losses++;
}

// ─── Calculate Statistics ───────────────────────────────
const sortedROIs = results.map(r => r.roi).sort((a, b) => a - b);
const sortedValuations = results.map(r => r.finalValuation).sort((a, b) => a - b);

function percentile(arr, p) {
    const idx = Math.ceil(arr.length * p / 100) - 1;
    return arr[Math.max(0, idx)];
}

const summary = {
    input: {
        investmentAmount,
        equityPercentage,
        currentValuation,
        stage,
        timeHorizonYears,
        numScenarios
    },
    statistics: {
        meanROI: Math.round((totalReturns / numScenarios) * 100) / 100,
        medianROI: percentile(sortedROIs, 50),
        successRate: Math.round((positiveOutcomes / numScenarios) * 100 * 100) / 100,
        failureRate: Math.round((losses / numScenarios) * 100 * 100) / 100
    },
    percentiles: {
        p10: { roi: percentile(sortedROIs, 10), valuation: percentile(sortedValuations, 10) },
        p25: { roi: percentile(sortedROIs, 25), valuation: percentile(sortedValuations, 25) },
        p50: { roi: percentile(sortedROIs, 50), valuation: percentile(sortedValuations, 50) },
        p75: { roi: percentile(sortedROIs, 75), valuation: percentile(sortedValuations, 75) },
        p90: { roi: percentile(sortedROIs, 90), valuation: percentile(sortedValuations, 90) }
    },
    bestCase: results.reduce((best, r) => r.roi > best.roi ? r : best, results[0]),
    worstCase: results.reduce((worst, r) => r.roi < worst.roi ? r : worst, results[0]),
    breakEvenProbability: Math.round((results.filter(r => r.roi >= 0).length / numScenarios) * 100 * 100) / 100,
    expectedReturn: Math.round(investmentAmount * (totalReturns / numScenarios / 100))
};

parentPort.postMessage(summary);
