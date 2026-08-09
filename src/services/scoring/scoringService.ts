import { GenericScore, GenericResult } from '@/types/framework';

/**
 * Shared Platform Scoring & XP Engine Architecture
 * Supports numerical scores, percentiles, qualitative verdicts, and zero-score discovery metrics.
 */
export class ScoringService {
  private static instance: ScoringService;

  public static getInstance(): ScoringService {
    if (!ScoringService.instance) {
      ScoringService.instance = new ScoringService();
    }
    return ScoringService.instance;
  }

  /**
   * Calculates standardized XP earned from raw score and time taken
   */
  public calculateXp(rawScore?: number, multiplier = 1.0): GenericScore {
    if (rawScore === undefined) {
      return { xpEarned: 50 }; // Base participation XP for qualitative/discovery experiences
    }

    const xpEarned = Math.round(rawScore * 10 * multiplier);
    return {
      rawScore,
      xpEarned,
      accuracyPercentage: Math.min(100, Math.max(0, rawScore)),
    };
  }

  /**
   * Creates a standardized GenericResult object
   */
  public buildResult(params: {
    sessionId: string;
    experienceId: string;
    userId?: string;
    score?: GenericScore;
    metrics?: Record<string, number | string>;
    verdict?: string;
    payload?: Record<string, unknown>;
  }): GenericResult {
    return {
      id: `res_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      sessionId: params.sessionId,
      experienceId: params.experienceId,
      userId: params.userId,
      completedAt: new Date().toISOString(),
      score: params.score,
      metrics: params.metrics,
      verdict: params.verdict,
      payload: params.payload,
    };
  }
}

export const scoringService = ScoringService.getInstance();
