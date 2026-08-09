import { AIRequest, AIResponse, IAIService } from './types';

/**
 * Platform AI Service Abstraction Layer
 * Future feature modules invoke this client instead of making direct raw API or vendor calls.
 */
export class AIService implements IAIService {
  private static instance: AIService;

  private constructor() {}

  public static getInstance(): AIService {
    if (!AIService.instance) {
      AIService.instance = new AIService();
    }
    return AIService.instance;
  }

  /**
   * Executes a structured AI prompt task via server API route
   */
  public async executeStructuredTask<TParams, TResult>(
    request: AIRequest<TParams>,
    validator?: (data: unknown) => TResult
  ): Promise<AIResponse<TResult>> {
    const startTime = Date.now();

    try {
      // In production, delegates to `/api/ai` endpoint to ensure server-side API key secrecy.
      const response = await fetch('/api/ai', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(request),
      });

      if (!response.ok) {
        throw new Error(`AI API returned status ${response.status}: ${response.statusText}`);
      }

      const json = await response.json();
      const latencyMs = Date.now() - startTime;

      if (!json.success) {
        return {
          success: false,
          error: json.error || { code: 'UNKNOWN_AI_ERROR', message: 'Failed to process AI task' },
          metrics: { latencyMs },
        };
      }

      const parsedData = validator ? validator(json.data) : (json.data as TResult);

      return {
        success: true,
        data: parsedData,
        metrics: {
          latencyMs,
          tokensUsed: json.metrics?.tokensUsed,
        },
      };
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown AI Service Exception';
      return {
        success: false,
        error: {
          code: 'CLIENT_AI_SERVICE_EXCEPTION',
          message: errorMessage,
        },
        metrics: { latencyMs: Date.now() - startTime },
      };
    }
  }
}

export const aiService = AIService.getInstance();
