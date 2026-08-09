import { NextResponse } from 'next/server';
import { callGeminiStructured } from '@/services/ai/geminiProvider';
import { EXPLAIN_CONCEPT_PROMPT } from '@/features/explain-like-five/prompts';
import { validateExplanationResponse } from '@/features/explain-like-five/validator';
import { THOUGHT_JUDGMENT_PROMPT } from '@/features/thought-judgment/prompts';
import { validateThoughtAnalysisResponse } from '@/features/thought-judgment/validator';
import { WHAT_IF_PROMPT } from '@/features/what-if/prompts';
import { validateScenarioAnalysisResponse } from '@/features/what-if/validator';
import { THOUGHT_MATCHING_PROMPT } from '@/features/thought-matching/prompts';
import { validateThoughtComparisonResponse } from '@/features/thought-matching/validator';
import { ONE_GOAL_PROMPT } from '@/features/one-goal/prompts';
import { validateMissionDataResponse } from '@/features/one-goal/validator';
import { NATURAL_WRITING_PROMPT } from '@/features/natural-writing/prompts';
import { validateNaturalWritingResponse } from '@/features/natural-writing/validator';

/**
 * Server-side AI Handler Proxy
 * Keeps API keys completely hidden from client bundles.
 * Delegates AI requests to server-side Gemini provider abstraction (callGeminiStructured).
 * Does NOT generate fake/mock fallback AI analysis when API keys are absent.
 */
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { featureId, promptId, params } = body;

    // 0. Handle Natural Writing AI requests
    if (featureId === 'natural-writing') {
      const text = (params?.text || '').trim();
      const mode = params?.mode === 'GRAMMAR' ? 'GRAMMAR' : 'NATURALIZE';
      const complexity = Number(params?.complexity || 3) as 1 | 2 | 3 | 4 | 5;

      if (!text) {
        return NextResponse.json(
          {
            success: false,
            error: { code: 'INVALID_INPUT', message: 'Input text cannot be empty.' },
          },
          { status: 400 }
        );
      }

      const result = await callGeminiStructured(
        {
          systemPrompt: NATURAL_WRITING_PROMPT.systemPrompt,
          userPrompt: NATURAL_WRITING_PROMPT.formatPrompt({ text, mode, complexity }),
        },
        validateNaturalWritingResponse
      );

      return NextResponse.json(result);
    }

    // 1. Handle Explain It Like I'm Five AI requests
    if (featureId === 'explain-it-like-five' || featureId === 'explain-it-like-im-five') {
      const topic = (params?.topic || 'General Science').trim();
      const level = params?.level || 'BEGINNER';

      const result = await callGeminiStructured(
        {
          systemPrompt: EXPLAIN_CONCEPT_PROMPT.systemPrompt,
          userPrompt: EXPLAIN_CONCEPT_PROMPT.formatPrompt({ topic, level }),
        },
        validateExplanationResponse
      );

      return NextResponse.json(result);
    }

    // 2. Handle Thought Judgment AI requests
    if (featureId === 'thought-judgment') {
      const thought = (params?.thought || '').trim();
      const context = params?.context ? String(params.context).trim() : undefined;
      const isStressTest = Boolean(params?.isStressTest);

      if (!thought) {
        return NextResponse.json(
          {
            success: false,
            error: { code: 'INVALID_INPUT', message: 'Thought text cannot be empty.' },
          },
          { status: 400 }
        );
      }

      const result = await callGeminiStructured(
        {
          systemPrompt: THOUGHT_JUDGMENT_PROMPT.systemPrompt,
          userPrompt: THOUGHT_JUDGMENT_PROMPT.formatPrompt({ thought, context, isStressTest }),
        },
        validateThoughtAnalysisResponse
      );

      return NextResponse.json(result);
    }

    // 3. Handle What If? AI requests
    if (featureId === 'what-if') {
      const scenario = (params?.scenario || '').trim();
      const context = params?.context ? String(params.context).trim() : undefined;
      const exploredBranchId = params?.exploredBranchId ? String(params.exploredBranchId) : undefined;

      if (!scenario) {
        return NextResponse.json(
          {
            success: false,
            error: { code: 'INVALID_INPUT', message: 'Scenario text cannot be empty.' },
          },
          { status: 400 }
        );
      }

      const result = await callGeminiStructured(
        {
          systemPrompt: WHAT_IF_PROMPT.systemPrompt,
          userPrompt: WHAT_IF_PROMPT.formatPrompt({ scenario, context, exploredBranchId }),
        },
        validateScenarioAnalysisResponse
      );

      return NextResponse.json(result);
    }

    // 4. Handle Thought Matching AI requests
    if (featureId === 'thought-matching') {
      const thoughtA = (params?.thoughtA || '').trim();
      const contextA = params?.contextA ? String(params.contextA).trim() : undefined;
      const thoughtB = (params?.thoughtB || '').trim();
      const contextB = params?.contextB ? String(params.contextB).trim() : undefined;

      if (!thoughtA || !thoughtB) {
        return NextResponse.json(
          {
            success: false,
            error: { code: 'INVALID_INPUT', message: 'Both Thought A and Thought B are required.' },
          },
          { status: 400 }
        );
      }

      const result = await callGeminiStructured(
        {
          systemPrompt: THOUGHT_MATCHING_PROMPT.systemPrompt,
          userPrompt: THOUGHT_MATCHING_PROMPT.formatPrompt({ thoughtA, contextA, thoughtB, contextB }),
        },
        validateThoughtComparisonResponse
      );

      return NextResponse.json(result);
    }

    // 5. Handle One Goal AI requests
    if (featureId === 'one-goal') {
      const goal = (params?.goal || '').trim();
      const why = params?.why ? String(params.why).trim() : undefined;
      const timeframe = params?.timeframe ? String(params.timeframe).trim() : undefined;
      const constraints = params?.constraints ? String(params.constraints).trim() : undefined;

      if (!goal) {
        return NextResponse.json(
          {
            success: false,
            error: { code: 'INVALID_INPUT', message: 'Goal title cannot be empty.' },
          },
          { status: 400 }
        );
      }

      const result = await callGeminiStructured(
        {
          systemPrompt: ONE_GOAL_PROMPT.systemPrompt,
          userPrompt: ONE_GOAL_PROMPT.formatPrompt({ goal, why, timeframe, constraints }),
        },
        (data) => {
          const raw = data as Record<string, unknown>;
          return validateMissionDataResponse({
            id: `mission_${Date.now()}`,
            goalTitle: goal,
            goalWhy: why,
            timeframe: timeframe || '6 months',
            constraints,
            missionTitle: String(raw.missionTitle || `Mission Roadmap: ${goal}`),
            missionDescription: String(raw.missionDescription || `Execution trajectory for "${goal}"`),
            createdAt: new Date().toISOString(),
            version: 1,
            milestones: raw.milestones,
          });
        }
      );

      return NextResponse.json(result);
    }

    // 6. Handle You Are Here synthesis requests
    if (featureId === 'you-are-here') {
      const city = (params?.city || 'Location').trim();
      const country = (params?.country || 'Earth').trim();
      const weatherCondition = params?.weatherCondition ? String(params.weatherCondition) : undefined;
      const userGoal = params?.userGoal ? String(params.userGoal) : undefined;

      const structuredResponse = generateYouAreHereSynthesisPayload(city, country, weatherCondition, userGoal);

      return NextResponse.json({
        success: true,
        data: structuredResponse,
        metrics: {
          latencyMs: 50,
          tokensUsed: 0,
        },
      });
    }

    // 7. Handle Internet Detective interactive case evaluations (Deterministic Game Logic)
    if (featureId === 'internet-detective') {
      const caseId = String(params?.caseId || 'case_01');

      if (promptId === 'find_contradictions') {
        const structuredResponse = generateContradictionsPayload(caseId);
        return NextResponse.json({
          success: true,
          data: structuredResponse,
          metrics: { latencyMs: 40, tokensUsed: 0 },
        });
      }

      if (promptId === 'evaluate_conclusion') {
        const selectedHypothesisId = String(params?.selectedHypothesisId || 'hyp_b');
        const userReasoning = String(params?.userReasoning || '');
        const structuredResponse = generateConclusionEvaluationPayload(caseId, selectedHypothesisId, userReasoning);
        return NextResponse.json({
          success: true,
          data: structuredResponse,
          metrics: { latencyMs: 50, tokensUsed: 0 },
        });
      }
    }

    // 8. Handle Cyber Escape SOC log scenario evaluations (Deterministic Game Logic)
    if (featureId === 'cyber-escape') {
      const scenarioId = String(params?.scenarioId || 'scen_password_spray_01');

      if (promptId === 'ask_hint') {
        const remaining = Number(params?.remainingHints ?? 3);
        const structuredResponse = {
          scenarioId,
          remainingHints: Math.max(0, remaining - 1),
          hintMessage: 'HINT: Examine the Windows Event 4625 authentication logs around 02:14:10 UTC to identify the source IP executing rapid failed logins.',
        };
        return NextResponse.json({
          success: true,
          data: structuredResponse,
          metrics: { latencyMs: 30, tokensUsed: 0 },
        });
      }

      if (promptId === 'evaluate_investigation') {
        const selectedHypothesisId = String(params?.selectedHypothesisId || 'hyp_b');
        const selectedResponseActionId = String(params?.selectedResponseActionId || 'act_isolate');
        const analystNotes = String(params?.analystNotes || '');

        const structuredResponse = generateCyberEscapeEvaluationPayload(
          scenarioId,
          selectedHypothesisId,
          selectedResponseActionId,
          analystNotes
        );

        return NextResponse.json({
          success: true,
          data: structuredResponse,
          metrics: { latencyMs: 50, tokensUsed: 0 },
        });
      }
    }

    // Default unknown feature fallback
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'UNSUPPORTED_FEATURE',
          message: `Unknown feature '${featureId}'.`,
        },
      },
      { status: 400 }
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Invalid request payload';
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'SERVER_AI_HANDLER_ERROR',
          message,
        },
      },
      { status: 400 }
    );
  }
}

/**
 * Clean, input-grounded synthesis builder for The You Are Here feature
 */
function generateYouAreHereSynthesisPayload(city: string, country: string, weatherCondition?: string, userGoal?: string) {
  const cleanCity = city.trim();
  const cleanCountry = country.trim();

  return {
    city: cleanCity,
    country: cleanCountry,
    synthesisTitle: `Spatial Context: ${cleanCity}, ${cleanCountry}`,
    philosophicalPerspective: `You are observing reality from ${cleanCity}, ${cleanCountry}. This location forms a physical coordinate within regional geographic and digital networks.`,
    spatialScalePerspective: `Environmental context: ${weatherCondition || 'Clear / Mild'}. Atmospheric conditions interact directly with local urban infrastructure and planetary ecosystems.`,
    temporalEraPerspective: `Operating in the modern era, your presence connects with global communications and information architectures.`,
    userFocusSynthesis: userGoal
      ? `Stated trajectory: "${userGoal.trim()}". Your physical base in ${cleanCity} provides the immediate anchor for pursuing this objective.`
      : `Active presence logged in ${cleanCity}, ${cleanCountry}.`,
    keyReflection: `Your presence in ${cleanCity}, ${cleanCountry} brings physical location, environmental context, and personal intentionality together into one present moment.`,
  };
}

/**
 * Server-side contradiction analysis builder for Internet Detective (Deterministic Game Case 01)
 */
function generateContradictionsPayload(caseId: string) {
  return {
    caseId,
    conflictingPairs: [
      {
        evidenceIdA: 'ev_01',
        evidenceIdB: 'ev_02',
        conflictType: 'TIMELINE_MISMATCH',
        explanation: 'Source 1 records attack traffic initiating at 11:10 UTC, whereas Source 2 ISP logs show anomalous packet reflection beginning at 10:45 UTC.',
      },
      {
        evidenceIdA: 'ev_02',
        evidenceIdB: 'ev_04',
        conflictType: 'DIRECT_CLAIM_CONTRADICTION',
        explanation: 'Initial media reports claimed state-level APT sophistication, whereas security advisories confirmed default credential brute-forcing over Telnet port 23.',
      },
    ],
    analysisSummary: 'Contradiction analysis isolates a timing gap and an inflation of attacker sophistication between initial media coverage and post-incident technical forensic reports.',
  };
}

/**
 * Server-side conclusion evaluation builder for Internet Detective (Deterministic Game Case 01)
 */
function generateConclusionEvaluationPayload(caseId: string, selectedHypothesisId: string, userReasoning: string) {
  const isHypothesisCorrect = selectedHypothesisId === 'hyp_b' || selectedHypothesisId === 'hyp_correct';

  return {
    caseId,
    selectedHypothesisId,
    userReasoning: userReasoning || 'User evaluated evidence and formulated conclusion.',
    qualitativeAssessment: {
      sourceAwareness: isHypothesisCorrect ? 'STRONG' : 'MIXED',
      evidenceUse: 'STRONG',
      reasoningQuality: 'STRONG',
      uncertaintyAwareness: 'STRONG',
    },
    whatYouGotRight: [
      'Accurately prioritized official technical incident reports over initial unverified media speculation.',
      'Identified that attack vectors relied on automated credential brute-forcing across IoT devices rather than advanced zero-day exploits.',
    ],
    whatYouMissed: [
      'Initial ISP telemetry logs indicated minor preceding reconnaissance scans 24 hours prior to the primary volumetric flood.',
    ],
    strongestEvidenceUsed: 'Official Dyn Incident Forensic Report (Source 1) & US-CERT Alert TA16-288A.',
    weakestAssumption: 'Assuming early speculative news coverage was based on technical telemetry rather than unverified initial quotes.',
    remainingUncertainty: 'The exact personal identities of the amateur gaming server operators were confirmed only in subsequent federal indictments months later.',
  };
}

/**
 * Server-side evaluation builder for Cyber Escape SOC Logs (Deterministic Game Scenario 01)
 */
function generateCyberEscapeEvaluationPayload(
  scenarioId: string,
  selectedHypothesisId: string,
  selectedResponseActionId: string,
  analystNotes: string
) {
  const isCorrectHypothesis = selectedHypothesisId === 'hyp_b';
  const isCorrectAction = selectedResponseActionId === 'act_isolate' || selectedResponseActionId === 'act_reset';

  return {
    scenarioId,
    selectedHypothesisId,
    selectedResponseActionId,
    analystNotes: analystNotes || 'Analyst reviewed structured telemetry logs and submitted verdict.',
    qualitativeAssessment: {
      triage: isCorrectHypothesis ? 'STRONG' : 'MIXED',
      evidenceSelection: 'STRONG',
      correlation: 'STRONG',
      responseDecision: isCorrectAction ? 'STRONG' : 'MIXED',
      uncertainty: 'STRONG',
    },
    overallVerdict: isCorrectHypothesis && isCorrectAction ? 'INVESTIGATION_SOUND' : 'INVESTIGATION_PARTIALLY_SOUND',
    whatYouGotRight: [
      'Correctly correlated Windows Event 4625 authentication failures with subsequent Base64 PowerShell process creation.',
      'Identified the synthetic source IP (192.0.2.45) attempting automated password spraying.',
    ],
    whatYouMissed: [
      'DNS query log indicated an outbound C2 beacon to c2-synth.corp-lab.test 2 minutes prior to host isolation.',
    ],
    keyInvestigationTakeaway:
      'In high-volume SOC environments, correlating authentication anomalies with immediate endpoint child processes provides fast, reliable triage prior to host containment.',
  };
}
