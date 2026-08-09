/**
 * AI Service Abstraction Architecture Definitions
 */

export interface AIServiceConfig {
  model: string;
  temperature?: number;
  maxTokens?: number;
  timeoutMs?: number;
}

export interface AIPromptTemplate<TParams = Record<string, unknown>> {
  id: string;
  featureId: string;
  systemPrompt: string;
  formatPrompt: (params: TParams) => string;
}

export interface AIRequest<TParams = Record<string, unknown>> {
  featureId: string;
  promptId: string;
  params: TParams;
  configOverride?: Partial<AIServiceConfig>;
}

export interface AIResponse<TData = unknown> {
  success: boolean;
  data?: TData;
  rawResponse?: string;
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
  metrics?: {
    latencyMs: number;
    tokensUsed?: number;
  };
}

export interface IAIService {
  executeStructuredTask<TParams, TResult>(
    request: AIRequest<TParams>,
    validator?: (data: unknown) => TResult
  ): Promise<AIResponse<TResult>>;
}
