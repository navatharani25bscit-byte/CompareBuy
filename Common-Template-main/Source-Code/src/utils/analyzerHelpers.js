// Analyzer helper functions for CompareBuy
import { CLAUSE_RULES, POSITIVE_SIGNALS } from '../data/checklistData.js';

export function analyzeFinePrint(rawText) {
  const text = rawText.trim().toLowerCase();
  if (!text) {
    return {
      score: null,
      risks: [],
      positives: [],
    };
  }

  const risks = CLAUSE_RULES.filter((rule) =>
    rule.patterns.some((pattern) => text.includes(pattern))
  );

  const positives = POSITIVE_SIGNALS.filter((signal) =>
    signal.patterns.some((pattern) => text.includes(pattern))
  );

  const penalty = risks.reduce(
    (total, rule) => total + (rule.severity === 'high' ? 22 : 12),
    0
  );
  const bonus = positives.length * 6;
  const score = Math.max(10, Math.min(100, 92 - penalty + bonus));

  return { score, risks, positives };
}
