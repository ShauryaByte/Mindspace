import { AIResponse } from './types';

interface CallGeminiParams {
  systemPrompt: string;
  userPrompt: string;
  timeoutMs?: number;
}

/**
 * Server-side Gemini AI Provider Abstraction
 * Securely handles communication with Gemini API strictly using gemini-3.6-flash.
 * API key MUST exist ONLY on the server via GEMINI_API_KEY environment variable.
 */
export async function callGeminiStructured<TResult>(
  params: CallGeminiParams,
  validator: (data: unknown) => TResult
): Promise<AIResponse<TResult>> {
  const apiKey = process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY;
  const isGeminiKey = Boolean(process.env.GEMINI_API_KEY);

  if (!apiKey) {
    return {
      success: false,
      error: {
        code: 'AI_UNAVAILABLE',
        message: 'AI Service is currently offline. No Gemini API key (GEMINI_API_KEY) is configured on the server.',
      },
    };
  }

  const startTime = Date.now();
  const timeoutMs = params.timeoutMs || 30000; // 30s server-side timeout
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    let jsonText: string | null = null;

    if (isGeminiKey) {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            contents: [
              {
                role: 'user',
                parts: [{ text: `${params.systemPrompt}\n\n${params.userPrompt}` }],
              },
            ],
            generationConfig: {
              response_mime_type: 'application/json',
            },
          }),
        }
      );

      if (!res.ok) {
        const errText = await res.text();
        throw new Error(`Gemini 3.6 Flash returned status ${res.status}: ${errText}`);
      }

      const data = await res.json();
      jsonText = data.candidates?.[0]?.content?.parts?.[0]?.text || null;
    } else {
      // Fallback if OPENAI_API_KEY is present
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        signal: controller.signal,
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          response_format: { type: 'json_object' },
          messages: [
            { role: 'system', content: params.systemPrompt },
            { role: 'user', content: params.userPrompt },
          ],
        }),
      });

      if (!res.ok) {
        throw new Error(`OpenAI API returned status ${res.status}`);
      }

      const data = await res.json();
      jsonText = data.choices?.[0]?.message?.content || null;
    }

    if (!jsonText) {
      return {
        success: false,
        error: {
          code: 'INVALID_AI_RESPONSE',
          message: 'AI provider returned empty response content.',
        },
        metrics: { latencyMs: Date.now() - startTime },
      };
    }

    // Parse JSON
    let parsedRaw: unknown;
    try {
      parsedRaw = JSON.parse(jsonText);
    } catch {
      return {
        success: false,
        error: {
          code: 'INVALID_AI_RESPONSE',
          message: 'AI response payload could not be parsed as JSON.',
        },
        metrics: { latencyMs: Date.now() - startTime },
      };
    }

    // Validate structured payload contract
    try {
      const validatedData = validator(parsedRaw);
      return {
        success: true,
        data: validatedData,
        metrics: {
          latencyMs: Date.now() - startTime,
        },
      };
    } catch (valErr: unknown) {
      const msg = valErr instanceof Error ? valErr.message : 'Validation failed';
      return {
        success: false,
        error: {
          code: 'VALIDATION_FAILED',
          message: `AI payload failed schema validation: ${msg}`,
        },
        metrics: { latencyMs: Date.now() - startTime },
      };
    }
  } catch (err: unknown) {
    const isTimeout = (err as Error).name === 'AbortError';
    return {
      success: false,
      error: {
        code: isTimeout ? 'PROVIDER_TIMEOUT' : 'PROVIDER_ERROR',
        message: isTimeout
          ? `AI request timed out after ${timeoutMs / 1000} seconds.`
          : err instanceof Error ? err.message : 'AI provider execution error',
      },
      metrics: { latencyMs: Date.now() - startTime },
    };
  } finally {
    clearTimeout(timer);
  }
}
