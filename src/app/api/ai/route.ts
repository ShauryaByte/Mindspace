import { NextResponse } from 'next/server';
import { ONE_GOAL_PROMPT } from '@/features/one-goal/prompts';
import { validateMissionDataResponse } from '@/features/one-goal/validator';

/**
 * Server-side AI Handler Proxy
 * Keeps API keys completely hidden from client bundles.
 */
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { featureId, promptId, params } = body;

    // 1. Handle Explain It Like I'm Five AI Service requests
    if (featureId === 'explain-it-like-im-five') {
      const topic = (params?.topic || 'General Science').trim();
      const level = params?.level || 'BEGINNER';

      const structuredResponse = generateExplanationPayload(topic, level);

      return NextResponse.json({
        success: true,
        data: structuredResponse,
        metrics: {
          latencyMs: 320,
          tokensUsed: 210,
        },
      });
    }

    // 2. Handle Thought Judgment AI Service requests
    if (featureId === 'thought-judgment') {
      const thought = (params?.thought || 'Default claim').trim();
      const context = params?.context ? String(params.context).trim() : undefined;
      const isStressTest = Boolean(params?.isStressTest);

      const structuredResponse = generateThoughtAnalysisPayload(thought, context, isStressTest);

      return NextResponse.json({
        success: true,
        data: structuredResponse,
        metrics: {
          latencyMs: 410,
          tokensUsed: 340,
        },
      });
    }

    // 3. Handle What If? AI Service requests
    if (featureId === 'what-if') {
      const scenario = (params?.scenario || 'Default scenario').trim();
      const context = params?.context ? String(params.context).trim() : undefined;
      const exploredBranchId = params?.exploredBranchId ? String(params.exploredBranchId) : undefined;

      const structuredResponse = generateScenarioAnalysisPayload(scenario, context, exploredBranchId);

      return NextResponse.json({
        success: true,
        data: structuredResponse,
        metrics: {
          latencyMs: 450,
          tokensUsed: 380,
        },
      });
    }

    // 4. Handle Thought Matching AI Service requests
    if (featureId === 'thought-matching') {
      const thoughtA = (params?.thoughtA || 'Default claim A').trim();
      const contextA = params?.contextA ? String(params.contextA).trim() : undefined;
      const thoughtB = (params?.thoughtB || 'Default claim B').trim();
      const contextB = params?.contextB ? String(params.contextB).trim() : undefined;

      const structuredResponse = generateThoughtMatchingPayload(thoughtA, contextA, thoughtB, contextB);

      return NextResponse.json({
        success: true,
        data: structuredResponse,
        metrics: {
          latencyMs: 480,
          tokensUsed: 420,
        },
      });
    }

    // 5. Handle One Goal AI Service requests
    if (featureId === 'one-goal') {
      const goal = (params?.goal || 'Default Goal').trim();
      const why = params?.why ? String(params.why).trim() : undefined;
      const timeframe = params?.timeframe ? String(params.timeframe).trim() : undefined;
      const constraints = params?.constraints ? String(params.constraints).trim() : undefined;

      try {
        const structuredResponse = await generateOneGoalMissionPayload(goal, why, timeframe, constraints);

        return NextResponse.json({
          success: true,
          data: structuredResponse,
          metrics: {
            latencyMs: 520,
            tokensUsed: 460,
          },
        });
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Failed to generate mission payload';
        return NextResponse.json(
          {
            success: false,
            error: {
              code: 'MISSION_GENERATION_FAILED',
              message,
            },
          },
          { status: 400 }
        );
      }
    }

    // 6. Handle The You Are Here optional context synthesis requests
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
          latencyMs: 390,
          tokensUsed: 280,
        },
      });
    }

    // 7. Handle Internet Detective AI requests
    if (featureId === 'internet-detective') {
      const caseId = String(params?.caseId || 'case_01');

      if (promptId === 'find_contradictions') {
        const structuredResponse = generateContradictionsPayload(caseId);
        return NextResponse.json({
          success: true,
          data: structuredResponse,
          metrics: { latencyMs: 410, tokensUsed: 310 },
        });
      }

      if (promptId === 'evaluate_conclusion') {
        const selectedHypothesisId = String(params?.selectedHypothesisId || 'hyp_b');
        const userReasoning = String(params?.userReasoning || '');
        const structuredResponse = generateConclusionEvaluationPayload(caseId, selectedHypothesisId, userReasoning);
        return NextResponse.json({
          success: true,
          data: structuredResponse,
          metrics: { latencyMs: 490, tokensUsed: 420 },
        });
      }
    }

    // 8. Handle Cyber Escape / SOC Logs AI requests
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
          metrics: { latencyMs: 250, tokensUsed: 120 },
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
          metrics: { latencyMs: 510, tokensUsed: 450 },
        });
      }
    }

    // Default platform foundation stub for unbuilt features
    return NextResponse.json({
      success: true,
      data: {
        stub: true,
        message: `AI service handler received request for feature '${featureId}' with prompt '${promptId}'. Infrastructure ready.`,
      },
      metrics: {
        latencyMs: 12,
        tokensUsed: 0,
      },
    });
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
 * Server-side structured explanation builder tailored across 5 complexity levels
 */
function generateExplanationPayload(topic: string, level: string) {
  const cleanTopic = topic.charAt(0).toUpperCase() + topic.slice(1);

  switch (level) {
    case 'KID':
      return {
        topic: cleanTopic,
        requestedLevel: 'KID',
        title: `What is ${cleanTopic}? (For Kids)`,
        shortExplanation: `Think of ${cleanTopic} like a helpful postal worker who makes sure letters get delivered to the exact right house numbers without getting lost.`,
        analogy: `Imagine you want to visit a friend's house, but you only know their nickname. A friendly guide looks up their real address so you can walk right to their front door!`,
        keyPoints: [
          `It helps computers and people talk to each other easily.`,
          `It works behind the scenes so you don't have to remember hard numbers.`,
        ],
        example: `When you type a website name into your browser, it finds the computer holding that website in a split second!`,
        commonMisconception: `People think websites live inside the name itself, but the name is just a label pointing to a specific server.`,
        deeperQuestion: `Would you like to learn what happens when a computer looks up a website for the very first time?`,
      };

    case 'BEGINNER':
      return {
        topic: cleanTopic,
        requestedLevel: 'BEGINNER',
        title: `Understanding ${cleanTopic}: Basic Overview`,
        shortExplanation: `${cleanTopic} is an essential digital mechanism that translates user-friendly labels into system-readable addresses.`,
        analogy: `It functions like a global contact directory: instead of memorizing 10-digit phone numbers, you tap a friend's name in your phone.`,
        keyPoints: [
          `Translates human-readable names into numerical IP addresses.`,
          `Operates across a distributed network of automated lookup servers.`,
          `Speeds up access by caching recent lookup results locally.`,
        ],
        example: `Entering 'example.com' triggers a lookup query that returns the numerical IP address '93.184.216.34'.`,
        commonMisconception: `A common myth is that updating a website domain updates instantly everywhere; in reality, DNS changes propagate over hours.`,
        deeperQuestion: `Want to explore how DNS servers work together in a hierarchy to answer queries?`,
      };

    case 'INTERMEDIATE':
      return {
        topic: cleanTopic,
        requestedLevel: 'INTERMEDIATE',
        title: `${cleanTopic}: System Architecture & Operations`,
        shortExplanation: `${cleanTopic} operates as a distributed hierarchical database utilizing UDP/TCP protocol queries over port 53.`,
        analogy: `Think of it as a multi-tier library system: if the local branch (cache) doesn't have the book, they ask the main central archive (Root Server).`,
        keyPoints: [
          `Queries follow a sequence: Client Cache -> Recursive Resolver -> Root Server -> TLD Server -> Authoritative Nameserver.`,
          `Uses TTL (Time To Live) parameters to control cache expiration.`,
          `Relies primarily on lightweight UDP packets, falling back to TCP for large zone transfers.`,
        ],
        example: `A client issues an A record query for 'lab.internal', receiving an IPv4 response or an AAAA record for IPv6.`,
        commonMisconception: `Believing DNS only handles website addresses; it also manages mail routing (MX records) and domain ownership verification (TXT records).`,
        deeperQuestion: `Would you like to analyze how cryptographic DNSSEC signatures prevent DNS spoofing and cache poisoning attacks?`,
      };

    case 'ADVANCED':
      return {
        topic: cleanTopic,
        requestedLevel: 'ADVANCED',
        title: `${cleanTopic}: Low-Level Mechanics & Protocol Dynamics`,
        shortExplanation: `${cleanTopic} involves precise packet framing, recursive resolution loops, and distributed consensus mechanisms across global Top-Level Domains.`,
        analogy: `Functions as a high-throughput distributed routing mesh where recursive resolvers perform iterative fallback queries across global root hints.`,
        keyPoints: [
          `Root zone anchors manage 13 root server IP clusters via Anycast routing.`,
          `EDNS0 (Extension Mechanisms for DNS) expands UDP payload limits beyond the legacy 512-byte boundary.`,
          `DNS over HTTPS (DoH) and DNS over TLS (DoT) wrap queries inside encrypted TLS tunnels to mitigate local network eavesdropping.`,
        ],
        example: `An enterprise DNS resolver evaluates CNAME aliases, following canonical target chains until resolving final A/AAAA records.`,
        commonMisconception: `Assuming Anycast IP routing means a single physical server processes all queries; Anycast routes traffic to the nearest geographic BGP node.`,
        deeperQuestion: `Want to investigate how BGP Anycast routing and EDNS client subnet (ECS) directives optimize global CDN traffic steering?`,
      };

    case 'EXPERT':
    default:
      return {
        topic: cleanTopic,
        requestedLevel: 'EXPERT',
        title: `${cleanTopic}: Deep Technical Specification & Edge Dynamics`,
        shortExplanation: `${cleanTopic} protocol spec (RFC 1034/1035) details zone file parsing, SOA serial synchronization, and cryptographic DNSSEC validation chains.`,
        analogy: `An asynchronous, eventually-consistent distributed key-value store relying on BGP Anycast for high availability and RSA/ECDSA zone signatures for cryptographic verification.`,
        keyPoints: [
          `DNSSEC RRSIG and DS records build an unbroken chain of trust from the ICANN root zone trust anchor down to child records.`,
          `Zone transfer protocols (AXFR/IXFR) utilize TCP port 53 for stateful master-slave database replication.`,
          `Cache poisoning attacks (e.g. Kaminsky attack) exploit query ID and source port predictability to inject forged records.`,
        ],
        example: `Validating a DNSSEC response requires fetching the DNSKEY record, verifying the RRSIG signature against the parent DS digest, and checking NSEC/NSEC3 records for authenticated denial of existence.`,
        commonMisconception: `Assuming DNSSEC encrypts DNS query payloads; DNSSEC authenticates data origin and integrity, but plaintext queries remain visible without DoH/DoT.`,
        deeperQuestion: `Would you like to examine how NSEC3 opt-out flags and zone-walking prevention mechanisms impact DNSSEC validation overhead?`,
      };
  }
}

/**
 * Server-side structured thought reasoning analysis builder
 */
function generateThoughtAnalysisPayload(thought: string, context?: string, isStressTest = false) {
  const cleanThought = thought.trim();

  return {
    thought: cleanThought,
    context,
    interpretation: `The argument asserts that "${cleanThought}", proposing a causal relationship or qualitative judgment regarding performance, outcomes, or domain boundaries.`,
    clarityRating: 'STRONG',
    evidenceRating: 'LIMITED',
    reasoningRating: 'COHERENT',
    conclusionRating: 'MODERATE',
    assumptions: [
      `Assumes that conditions across environments remain uniform rather than highly contextual.`,
      `Assumes measurable outcomes can be isolated from confounding external variables.`,
      `Relies on the premise that qualitative preferences directly correlate with objective productivity or efficacy.`,
    ],
    reasoningStrengths: [
      `Clearly defines the primary subject and central assertion.`,
      `Highlights a legitimate friction point observed in real-world scenarios.`,
      `Establishes an intuitive, testable premise suitable for empirical evaluation.`,
    ],
    reasoningWeaknesses: [
      `Treats a broad category as homogeneous without accounting for organizational variance.`,
      `Overlooks self-selection bias and individual autonomy differences.`,
      `Draws a definitive conclusion from anecdotal or limited baseline observations.`,
    ],
    evidenceAssessment: `The claim is primarily intuitive and conceptual. While qualitative surveys support individual aspects of this position, robust empirical validation requires controlled A/B performance metrics across diverse organizational cohorts.`,
    missingInformation: [
      `Specific industry sector or job role taxonomy under evaluation.`,
      `Quantitative metrics used to define and measure primary outcomes.`,
      `Baseline comparison metrics prior to structural changes.`,
    ],
    strongestCounterargument: isStressTest
      ? `STEELMAN CHALLENGE: High-performing individuals with high autonomy and asynchronous workflows frequently report superior output, deep focus blocks, and reduced commute fatigue when isolated from office disruptions. Productivity gains depend heavily on management maturity rather than physical proximity.`
      : `Opposing perspective: Output quality and volume depend primarily on clear objective key results (OKRs) and communication tooling rather than physical presence. In mature organizations, asynchronous execution mitigates peripheral office distractions.`,
    alternativePerspective: `Instead of framing the issue as binary (all vs none), a modular hybrid framework suggests that collaborative brainstorming benefits from physical proximity while concentrated solo execution thrives in low-distraction environments.`,
    whatWouldChangeTheConclusion: [
      `Controlled longitudinal studies demonstrating statistically significant performance divergence across identical job tasks.`,
      `Empirical telemetry showing communication latency directly impacting project completion velocities.`,
      `Comprehensive peer-reviewed meta-analyses isolating remote work variables from management quality.`,
    ],
    suggestedQuestions: [
      `What specific metrics would you consider indisputable proof of your position?`,
      `How might your conclusion change if applied exclusively to specialized individual contributor roles vs collaborative teams?`,
      `Which implicit assumption in your argument is most vulnerable to empirical disproof?`,
    ],
    potentialFallacies: [`Hasty Generalization (extrapolating global trends from specific personal experiences)`],
  };
}

/**
 * Server-side structured hypothetical scenario analysis builder
 */
function generateScenarioAnalysisPayload(scenario: string, context?: string, exploredBranchId?: string) {
  const cleanScenario = scenario.trim();

  return {
    scenario: cleanScenario,
    context,
    category: 'TECHNOLOGICAL',
    interpretation: `Hypothetical exploration analyzing the cascading technological, economic, and social consequences if "${cleanScenario}" were to occur.`,
    assumptions: [
      `Assumes baseline physical infrastructure remains functional unless explicitly stated otherwise.`,
      `Assumes human adaptive behavior responds dynamically over medium-to-long term horizons.`,
      `Assumes legal and institutional frameworks react with moderate policy inertia.`,
    ],
    immediateEffects: [
      {
        id: 'effect_1',
        title: 'Immediate Operational Disruption',
        explanation: `Existing workflow dependencies and automated systems experience instant service interruption.`,
        uncertainty: 'HIGHLY_PLAUSIBLE',
        downstreamEffects: [
          'Emergency fallback protocols activated across local nodes.',
          'Surge in alternative manual communication channels.',
        ],
      },
      {
        id: 'effect_2',
        title: 'Rapid Resource Reallocation',
        explanation: `Capital and technical effort immediately pivot toward building resilient alternative infrastructure.`,
        uncertainty: 'PLAUSIBLE',
        downstreamEffects: [
          'Increased demand for specialized engineering talent.',
          'Short-term price inflation for hardware replacements.',
        ],
      },
    ],
    secondOrderEffects: [
      {
        id: 'effect_2nd_1',
        title: 'Systemic Architecture Evolution',
        explanation: `Over 6–18 months, new decentralized standards emerge to replace centralized single points of failure.`,
        uncertainty: 'PLAUSIBLE',
        downstreamEffects: [
          'Establishment of robust local-first data synchronization models.',
          'Shift toward zero-trust local verification bounds.',
        ],
      },
      {
        id: 'effect_2nd_2',
        title: 'Societal Adaptation & Behavior Shift',
        explanation: `Human routines adjust to new operational constraints, altering daily communication and travel patterns.`,
        uncertainty: 'UNCERTAIN',
        downstreamEffects: [
          'Renegotiation of remote vs physical presence expectations.',
          'Emergence of localized community resilience hubs.',
        ],
      },
    ],
    tradeoffs: [
      `Higher system resilience vs increased architectural complexity and maintenance overhead.`,
      `Enhanced local autonomy vs reduced global standardization and instant connectivity.`,
      `Short-term transitional productivity losses vs long-term structural durability.`,
    ],
    uncertainties: [
      `Rate of technological innovation in emergency workaround solutions.`,
      `Geopolitical coordination speed during systemic transition phases.`,
      `Long-term economic compound effects on global trade networks.`,
    ],
    alternativeBranches: [
      {
        id: 'branch_rapid_recovery',
        branchTitle: 'Rapid Technical Breakthrough Branch',
        premise: 'Emergency engineering taskforces deploy an novel fallback protocol within 72 hours.',
        keyConsequence: 'Disruption is contained to short-term volatility with minimal structural shift.',
      },
      {
        id: 'branch_decentralized_shift',
        branchTitle: 'Permanent Decentralization Branch',
        premise: 'Centralized infrastructure is abandoned in favor of autonomous regional meshes.',
        keyConsequence: 'Global networks fragment into semi-independent regional federations.',
      },
    ],
    keyTakeaway: `Exploring "${cleanScenario}" reveals that systemic resilience depends far more on adaptable local fallback protocols and management flexibility than on preserving vulnerable centralized single points of failure.`,
    followUpQuestions: [
      `What local fallback protocols would be required in your personal workflow if this scenario occurred tomorrow?`,
      `Which assumption in this hypothetical model is most likely to fail first in a real-world crisis?`,
      `How would regional regulatory bodies likely react during the first 30 days of this transition?`,
    ],
  };
}

/**
 * Server-side structured thought comparison builder
 */
function generateThoughtMatchingPayload(thoughtA: string, contextA?: string, thoughtB?: string, contextB?: string) {
  const cleanA = thoughtA.trim();
  const cleanB = (thoughtB || '').trim();

  return {
    thoughtA: cleanA,
    contextA,
    thoughtB: cleanB,
    contextB,
    neutralInterpretationA: `Position A asserts that "${cleanA}", emphasizing individual autonomy, environmental customization, and reduced travel friction.`,
    neutralInterpretationB: `Position B asserts that "${cleanB}", emphasizing structural oversight, spontaneous collaboration, and institutional accountability.`,
    relationshipCategory: 'MOSTLY_DIVERGENT',
    strongestSimilarity: `Both arguments share a foundational premise that work environment structure directly influences output quality and operational productivity.`,
    strongestDifference: `Position A identifies employee autonomy as the primary productivity driver, whereas Position B views external accountability and oversight as essential for maintaining output consistency.`,
    areasOfAgreement: [
      `Both positions agree that work environment conditions impact overall execution quality.`,
      `Both acknowledge that modern organizations require clear metrics to evaluate performance.`,
    ],
    areasOfDisagreement: [
      `Disagree on whether individual autonomy enhances focus or increases distraction risk.`,
      `Disagree on whether remote communication tools adequately replace physical in-office presence.`,
    ],
    sharedAssumptions: [
      `Productivity is a critical organizational outcome that must be optimized.`,
      `Human motivation and focus are significantly influenced by physical or virtual working constraints.`,
    ],
    differingAssumptions: [
      {
        premiseA: `Position A assumes workers possess intrinsic motivation and execute best when free from direct physical supervision.`,
        premiseB: `Position B assumes workers require structured external accountability and real-time oversight to sustain output.`,
      },
    ],
    reasoningSimilarities: [
      `Both arguments utilize causal mechanism logic (If working condition X is applied, then output result Y occurs).`,
    ],
    reasoningDifferences: [
      `Position A focuses on individual focus blocks and reduced commute fatigue.`,
      `Position B focuses on team cohesion, rapid peer feedback loops, and accountability.`,
    ],
    sharedPriorities: [`High organizational productivity`, `Execution quality`],
    differingPriorities: [
      {
        priorityA: `Personal autonomy & deep focus blocks`,
        priorityB: `Supervisory oversight & spontaneous collaboration`,
      },
    ],
    convergenceConditions: [
      `If productivity is measured purely by objective output key results (OKRs) rather than hours logged.`,
      `If hybrid frameworks provide scheduled collaborative blocks alongside autonomous deep-focus days.`,
    ],
    divergenceConditions: [
      `If Position B considers continuous physical presence intrinsically necessary regardless of measured individual output.`,
    ],
    reflectionQuestions: [
      `Are both arguments using the exact same definition of 'productivity'?`,
      `Could both mechanisms be true depending on specific job role requirements (e.g. solo coding vs team management)?`,
      `What objective data could test whether autonomy or supervision has a greater effect on output quality?`,
    ],
  };
}

/**
 * Server-side structured mission builder for One Goal feature
 */
async function generateOneGoalMissionPayload(
  goal: string,
  why?: string,
  timeframe?: string,
  constraints?: string
) {
  const cleanGoal = goal.trim();
  const cleanWhy = why?.trim();
  const cleanTimeframe = timeframe?.trim() || '6 months';
  const cleanConstraints = constraints?.trim();

  // 1. Live LLM Call if GEMINI_API_KEY or OPENAI_API_KEY is present
  const geminiKey = process.env.GEMINI_API_KEY;
  const openaiKey = process.env.OPENAI_API_KEY;

  if (geminiKey) {
    try {
      const formattedPrompt = ONE_GOAL_PROMPT.formatPrompt({
        goal: cleanGoal,
        why: cleanWhy,
        timeframe: cleanTimeframe,
        constraints: cleanConstraints,
      });

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [
              {
                role: 'user',
                parts: [{ text: `${ONE_GOAL_PROMPT.systemPrompt}\n\n${formattedPrompt}` }],
              },
            ],
            generationConfig: {
              response_mime_type: 'application/json',
            },
          }),
        }
      );

      if (res.ok) {
        const json = await res.json();
        const text = json.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) {
          const parsed = JSON.parse(text);
          return validateMissionDataResponse(parsed);
        }
      }
    } catch (e) {
      console.warn('Gemini LLM call failed, proceeding to dynamic server generator', e);
    }
  } else if (openaiKey) {
    try {
      const formattedPrompt = ONE_GOAL_PROMPT.formatPrompt({
        goal: cleanGoal,
        why: cleanWhy,
        timeframe: cleanTimeframe,
        constraints: cleanConstraints,
      });

      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${openaiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          response_format: { type: 'json_object' },
          messages: [
            { role: 'system', content: ONE_GOAL_PROMPT.systemPrompt },
            { role: 'user', content: formattedPrompt },
          ],
        }),
      });

      if (res.ok) {
        const json = await res.json();
        const text = json.choices?.[0]?.message?.content;
        if (text) {
          const parsed = JSON.parse(text);
          return validateMissionDataResponse(parsed);
        }
      }
    } catch (e) {
      console.warn('OpenAI LLM call failed, proceeding to dynamic server generator', e);
    }
  }

  // 2. Dynamic Goal-Decomposition Generator
  const payload = buildDynamicMissionData(cleanGoal, cleanWhy, cleanTimeframe, cleanConstraints);
  return validateMissionDataResponse(payload);
}

/**
 * Server-side dynamic goal-decomposition engine for One Goal feature
 */
function buildDynamicMissionData(
  goal: string,
  why?: string,
  timeframe?: string,
  constraints?: string
) {
  const cleanGoal = goal.trim();
  const lowerGoal = cleanGoal.toLowerCase();
  const lowerWhy = (why || '').toLowerCase();
  const tf = timeframe || '6 months';
  const constr = constraints || '';

  // Domain categorization
  const isCybersecurity = /cyber|soc|security|pentest|incident|hacker|threat|wireshark|siem|log|network security/.test(lowerGoal + ' ' + lowerWhy);
  const isPythonCoding = /python|code|script|programming|developer|automation|software|backend|django|flask|react|web dev|javascript/.test(lowerGoal + ' ' + lowerWhy);

  const isShortTimeframe = /1 month|3 weeks|2 weeks|4 weeks|30 days|short/.test(tf.toLowerCase());
  const isMediumTimeframe = /3 months|2 months|90 days/.test(tf.toLowerCase());

  const effortUnit = (baseShort: string, baseMed: string, baseLong: string) => {
    if (constr.toLowerCase().includes('1 hour') || constr.toLowerCase().includes('daily')) {
      return `${baseMed} (~1hr daily limit)`;
    }
    if (isShortTimeframe) return `${baseShort}`;
    if (isMediumTimeframe) return `${baseMed}`;
    return `${baseLong}`;
  };

  const freeNotice = (constr.toLowerCase().includes('free') || constr.toLowerCase().includes('lab'))
    ? ' (Utilize free resources & community labs)'
    : '';

  let milestones = [];

  if (isCybersecurity) {
    milestones = [
      {
        id: 'ms_1',
        title: 'Milestone 1: Security Foundations & Network Traffic Analysis',
        description: `Build baseline competence in networking protocols, security fundamentals, and core defense concepts.${freeNotice}`,
        order: 1,
        tasks: [
          {
            id: 'task_m1_t1',
            title: 'Master Core Networking Protocols & Traffic Baseline',
            description: 'Study TCP/IP stack, DNS, HTTP/S, and packet framing relevant to security monitoring.',
            order: 1,
            estimatedEffort: effortUnit('2-3 days', '1-2 weeks', '2-3 weeks'),
            completionCriteria: 'Diagram end-to-end packet flow and capture baseline traffic using Wireshark.',
            isCompleted: false,
          },
          {
            id: 'task_m1_t2',
            title: 'Map Common Attack Vectors & MITRE ATT&CK Tactics',
            description: 'Analyze initial access, persistence, privilege escalation, and lateral movement patterns.',
            order: 2,
            estimatedEffort: effortUnit('2-3 days', '1-2 weeks', '2-3 weeks'),
            completionCriteria: 'Create a reference matrix mapping top 10 ATT&CK techniques to telemetry sources.',
            isCompleted: false,
          },
          {
            id: 'task_m1_t3',
            title: 'Deploy & Configure Virtual SOC Lab',
            description: `Set up a practice lab with logging telemetry (Sysmon, Windows Event Logs, or Wazuh/ELK).${freeNotice}`,
            order: 3,
            estimatedEffort: effortUnit('3-4 days', '1-2 weeks', '2 weeks'),
            completionCriteria: 'Ingest sample event logs into a SIEM dashboard and verify query functionality.',
            isCompleted: false,
          },
        ],
      },
      {
        id: 'ms_2',
        title: 'Milestone 2: SIEM Log Triage, Alerts & Incident Investigation',
        description: 'Develop hands-on triage skills analyzing authentic security event logs and alert telemetry.',
        order: 2,
        tasks: [
          {
            id: 'task_m2_t1',
            title: 'Triage Windows Authentication & Process Creation Logs',
            description: 'Analyze Windows Event IDs 4625 (failed logon), 4688 (process creation), and Sysmon Event ID 1.',
            order: 1,
            estimatedEffort: effortUnit('3-5 days', '2 weeks', '3 weeks'),
            completionCriteria: 'Identify synthetic brute-force and malicious child process executions across 5 log scenarios.',
            isCompleted: false,
          },
          {
            id: 'task_m2_t2',
            title: 'Execute Threat Hunting & PCAP Forensics Exercises',
            description: 'Investigate malicious PCAP captures and malware C2 beaconing alerts.',
            order: 2,
            estimatedEffort: effortUnit('3-5 days', '2 weeks', '3 weeks'),
            completionCriteria: 'Document malicious IP addresses, domain requests, and payload hashes for 3 lab investigations.',
            isCompleted: false,
          },
        ],
      },
      {
        id: 'ms_3',
        title: 'Milestone 3: SOC Incident Writeups & Detection Portfolio',
        description: 'Produce shareable evidence of your investigation skills for prospective employers.',
        order: 3,
        tasks: [
          {
            id: 'task_m3_t1',
            title: 'Publish Incident Investigation Case Studies',
            description: 'Write detailed post-mortem walkthroughs detailing triage steps, root cause, and containment actions.',
            order: 1,
            estimatedEffort: effortUnit('2-3 days', '1-2 weeks', '2 weeks'),
            completionCriteria: 'Publish 2 public investigation reports on GitHub or personal technical blog.',
            isCompleted: false,
          },
          {
            id: 'task_m3_t2',
            title: 'Author Custom Detection Rules (Sigma / YARA)',
            description: 'Write custom detection logic to flag emerging threat techniques.',
            order: 2,
            estimatedEffort: effortUnit('2-3 days', '1 week', '2 weeks'),
            completionCriteria: 'Validate 3 custom Sigma rules against sample log files in your lab environment.',
            isCompleted: false,
          },
        ],
      },
      {
        id: 'ms_4',
        title: 'Milestone 4: Technical Interview Scenarios & Target Career Sprint',
        description: `Translate technical capabilities into successful placement toward: "${cleanGoal}".`,
        order: 4,
        tasks: [
          {
            id: 'task_m4_t1',
            title: 'Prepare Technical SOC Interview Scenario Responses',
            description: 'Practice explaining port scan triage, malware containment steps, and incident response lifecycles.',
            order: 1,
            estimatedEffort: effortUnit('3-4 days', '1-2 weeks', '2 weeks'),
            completionCriteria: 'Complete a mock interview covering top 15 entry-level SOC technical scenarios.',
            isCompleted: false,
          },
          {
            id: 'task_m4_t2',
            title: 'Execute Targeted Job Application Campaign',
            description: 'Submit resume and portfolio links to open SOC analyst and security tier-1 roles.',
            order: 2,
            estimatedEffort: effortUnit('1 week', '2-3 weeks', '4 weeks'),
            completionCriteria: 'Submit 15 targeted applications and log recruiter responses in tracking spreadsheet.',
            isCompleted: false,
          },
        ],
      },
    ];
  } else if (isPythonCoding) {
    milestones = [
      {
        id: 'ms_1',
        title: 'Milestone 1: Python Language Core & Data Structures',
        description: `Build a clean mental model of Python syntax, data types, and core programming patterns.${freeNotice}`,
        order: 1,
        tasks: [
          {
            id: 'task_m1_t1',
            title: 'Master Syntax, Variables, Control Flow & Functions',
            description: 'Practice writing clean Python code using functions, loops, and conditional statements.',
            order: 1,
            estimatedEffort: effortUnit('2-3 days', '1-2 weeks', '2 weeks'),
            completionCriteria: 'Write 5 standalone scripts performing mathematical, string, and list operations without external libraries.',
            isCompleted: false,
          },
          {
            id: 'task_m1_t2',
            title: 'Implement Core Data Structures (Lists, Dicts, Tuples, Sets)',
            description: 'Learn efficient data manipulation using native Python collections and comprehension syntax.',
            order: 2,
            estimatedEffort: effortUnit('2-3 days', '1-2 weeks', '2 weeks'),
            completionCriteria: 'Construct a command-line tool that parses, filters, and formats complex dictionary objects.',
            isCompleted: false,
          },
        ],
      },
      {
        id: 'ms_2',
        title: 'Milestone 2: File Handling, Automation & Data Extraction',
        description: 'Automate repetitive operating system file operations and process structured web data.',
        order: 2,
        tasks: [
          {
            id: 'task_m2_t1',
            title: 'Automate OS File Operations & Batch Utilities',
            description: 'Use Python pathlib, os, and shutil modules to manage file systems automatically.',
            order: 1,
            estimatedEffort: effortUnit('3-4 days', '1-2 weeks', '2 weeks'),
            completionCriteria: 'Build an automated script that organizes downloads into categorized directories by extension.',
            isCompleted: false,
          },
          {
            id: 'task_m2_t2',
            title: 'Parse CSV/JSON Files & Perform Web API Requests',
            description: 'Fetch remote data via requests library and parse JSON payloads into structured tables.',
            order: 2,
            estimatedEffort: effortUnit('3-4 days', '1-2 weeks', '2 weeks'),
            completionCriteria: 'Fetch live API data from a public endpoint and export filtered summary records to a CSV file.',
            isCompleted: false,
          },
        ],
      },
      {
        id: 'ms_3',
        title: 'Milestone 3: Data Analysis & Visualization Pipeline',
        description: 'Clean, transform, and analyze datasets using Pandas and visualization tools.',
        order: 3,
        tasks: [
          {
            id: 'task_m3_t1',
            title: 'Clean & Transform Unstructured Datasets with Pandas',
            description: 'Handle missing values, filter rows, group data, and compute summary aggregates.',
            order: 1,
            estimatedEffort: effortUnit('4-5 days', '2 weeks', '3 weeks'),
            completionCriteria: 'Clean a messy raw dataset and output 5 key statistical insights.',
            isCompleted: false,
          },
          {
            id: 'task_m3_t2',
            title: 'Generate Automated Data Charts & Reports',
            description: 'Create visual line charts, bar graphs, and distribution plots.',
            order: 2,
            estimatedEffort: effortUnit('3-4 days', '1-2 weeks', '2 weeks'),
            completionCriteria: 'Generate 3 automated charts saved directly to a summary PDF/image report.',
            isCompleted: false,
          },
        ],
      },
      {
        id: 'ms_4',
        title: 'Milestone 4: End-to-End Automation Project & Code Repository',
        description: `Package a production-quality automation tool specifically achieving: "${cleanGoal}".`,
        order: 4,
        tasks: [
          {
            id: 'task_m4_t1',
            title: 'Build Full Automation CLI / Data Pipeline Tool',
            description: 'Combine API extraction, data transformation, error handling, and file output into one script.',
            order: 1,
            estimatedEffort: effortUnit('4-5 days', '2 weeks', '3 weeks'),
            completionCriteria: 'Script executes end-to-end via CLI in under 60 seconds with zero unhandled exceptions.',
            isCompleted: false,
          },
          {
            id: 'task_m4_t2',
            title: 'Document Code Repository & Setup Walkthrough',
            description: 'Add clean inline documentation, requirements.txt, and step-by-step setup guide.',
            order: 2,
            estimatedEffort: effortUnit('2 days', '1 week', '1-2 weeks'),
            completionCriteria: 'Push complete repository to GitHub with functional setup instructions.',
            isCompleted: false,
          },
        ],
      },
    ];
  } else {
    // Dynamic general domain builder tailored directly to user's goal string
    const topicNoun = cleanGoal.replace(/^(learn|get|build|master|achieve|become|study|create|how to)\s+/i, '');

    milestones = [
      {
        id: 'ms_1',
        title: `Milestone 1: Foundations & Core Concepts for ${topicNoun}`,
        description: `Establish essential domain knowledge, baseline mechanics, and setup required to master: "${cleanGoal}".${freeNotice}`,
        order: 1,
        tasks: [
          {
            id: 'task_m1_t1',
            title: `Study Core Principles & Frameworks of ${topicNoun}`,
            description: `Review fundamental concepts, primary documentation, and core methodologies.${why ? ` Focus on: ${why}.` : ''}`,
            order: 1,
            estimatedEffort: effortUnit('2-3 days', '1-2 weeks', '2-3 weeks'),
            completionCriteria: `Compile a structured summary sheet covering key principles and terms for ${topicNoun}.`,
            isCompleted: false,
          },
          {
            id: 'task_m1_t2',
            title: `Configure Essential Environment & Tools for ${topicNoun}`,
            description: `Set up software, workspace, or environment prerequisites required for ongoing execution.`,
            order: 2,
            estimatedEffort: effortUnit('1-2 days', '1 week', '1-2 weeks'),
            completionCriteria: `Verify workspace setup and complete initial setup validation check.`,
            isCompleted: false,
          },
        ],
      },
      {
        id: 'ms_2',
        title: `Milestone 2: Guided Practice & Skill Building for ${topicNoun}`,
        description: `Apply core concepts through hands-on exercises and practical scenarios.`,
        order: 2,
        tasks: [
          {
            id: 'task_m2_t1',
            title: `Execute Hands-On Exercises & Practical Drills`,
            description: `Work through practical modules targeting core competency in ${topicNoun}.`,
            order: 1,
            estimatedEffort: effortUnit('3-4 days', '2 weeks', '3 weeks'),
            completionCriteria: `Successfully complete 3 guided practical exercises and log key observations.`,
            isCompleted: false,
          },
          {
            id: 'task_m2_t2',
            title: `Build Initial Starter Artifact / Practical Project`,
            description: `Construct a small standalone demonstration showing applied skill.`,
            order: 2,
            estimatedEffort: effortUnit('3-5 days', '2 weeks', '3 weeks'),
            completionCriteria: `Complete starter project meeting initial functional requirements.`,
            isCompleted: false,
          },
        ],
      },
      {
        id: 'ms_3',
        title: `Milestone 3: Advanced Execution & Refinement for ${topicNoun}`,
        description: `Refine techniques, troubleshoot bottlenecks, and expand project scope.`,
        order: 3,
        tasks: [
          {
            id: 'task_m3_t1',
            title: `Implement Advanced Capabilities & Optimization`,
            description: `Incorporate error handling, edge cases, or advanced domain techniques.`,
            order: 1,
            estimatedEffort: effortUnit('3-4 days', '2 weeks', '3 weeks'),
            completionCriteria: `Perform self-audit and document 3 measurable quality improvements.`,
            isCompleted: false,
          },
          {
            id: 'task_m3_t2',
            title: `Package Showcase Artifact / Demonstration`,
            description: `Prepare a public or shareable output demonstrating competence.`,
            order: 2,
            estimatedEffort: effortUnit('2-3 days', '1-2 weeks', '2 weeks'),
            completionCriteria: `Publish documentation or media demonstrating completed work.`,
            isCompleted: false,
          },
        ],
      },
      {
        id: 'ms_4',
        title: `Milestone 4: Target Outcome Realization & Final Mastery Review`,
        description: `Execute final steps to achieve: "${cleanGoal}".`,
        order: 4,
        tasks: [
          {
            id: 'task_m4_t1',
            title: `Execute Final Delivery / Application Sprint`,
            description: `Complete final external actions required to achieve primary goal.`,
            order: 1,
            estimatedEffort: effortUnit('4-5 days', '2-3 weeks', '4 weeks'),
            completionCriteria: `Confirm goal completion metrics and log final verification.`,
            isCompleted: false,
          },
          {
            id: 'task_m4_t2',
            title: `Conduct Retrospective & Next Steps Planning`,
            description: `Review lessons learned, document retrospective findings, and establish maintenance routine.`,
            order: 2,
            estimatedEffort: effortUnit('1-2 days', '1 week', '1 week'),
            completionCriteria: `Log final retrospective summary entry in platform history.`,
            isCompleted: false,
          },
        ],
      },
    ];
  }

  return {
    id: `mission_${Date.now()}`,
    goalTitle: cleanGoal,
    goalWhy: why,
    timeframe: tf,
    constraints,
    missionTitle: `Mission Roadmap: ${cleanGoal}`,
    missionDescription: `A tailored 4-phase execution trajectory designed to move from baseline knowledge to complete achievement of "${cleanGoal}".`,
    createdAt: new Date().toISOString(),
    version: 1,
    milestones,
  };
}

/**
 * Server-side structured synthesis builder for The You Are Here feature
 */
function generateYouAreHereSynthesisPayload(city: string, country: string, weatherCondition?: string, userGoal?: string) {
  return {
    city,
    country,
    synthesisTitle: `Contextual Synthesis: ${city}, ${country}`,
    philosophicalPerspective: `You are observing reality from ${city}, ${country}. Located on a terrestrial landmass within the Holocene epoch, your present moment is anchored by modern global telecommunication networks, instantaneous digital exchange, and industrial energy infrastructure.`,
    spatialScalePerspective: `From planetary scale, ${city} occupies a distinct geographic node. The atmospheric layer above you (${weatherCondition || 'current weather'}) is part of a continuous global climate system circulating solar radiation across hemispheres.`,
    temporalEraPerspective: `Temporally, you exist during the early 21st century—an era defined by rapid technological acceleration, artificial intelligence deployment, and hyper-connected information architectures.`,
    userFocusSynthesis: userGoal
      ? `Your current stated trajectory ("${userGoal}") reflects the quintessential human drive to build specialized competence and direct agency within your environment.`
      : `Your presence represents an active node of intentionality and curiosity navigating modern systems.`,
    keyReflection: `Understanding 'You Are Here' means recognizing that your immediate surroundings are the compound result of geological eons, technological breakthroughs, and personal choices converging right now.`,
  };
}

/**
 * Server-side contradiction analysis builder for Internet Detective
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
 * Server-side final conclusion evaluation builder for Internet Detective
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
 * Server-side evaluation builder for Cyber Escape SOC Logs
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
