import { AIPromptTemplate } from '@/services/ai/types';
import { GoalInputParams } from './types';

export const ONE_GOAL_PROMPT: AIPromptTemplate<GoalInputParams> = {
  id: 'one_goal_v1',
  featureId: 'one-goal',
  systemPrompt: `You are an expert mission planning system in MINDSPACE platform. Your task is to convert a user's goal into a concrete, structured, milestone-based mission roadmap.
  CRITICAL GROUNDING RULES:
  1. Understand the user's actual goal and subject domain (e.g., cybersecurity, programming, fitness, baking, language learning, career transition).
  2. Use the "why" to align milestones with the user's underlying motivation and real-world context.
  3. Adapt the scope and task effort estimates according to the specified TIMEFRAME (e.g., 1 month = compact/high-priority tasks; 6 months = broader progression).
  4. Respect user CONSTRAINTS and preferences in task design, tools recommended, and effort limits.
  5. Generate exactly 4 ordered milestone phases tailored specifically to the goal's domain. NEVER use generic boilerplate titles like "Phase 1: Core Fundamentals" across unrelated goals.
  6. For each milestone, generate 2 to 4 concrete, actionable, measurable tasks specific to that phase.
  7. Every task must have explicit, observable completion criteria and realistic effort estimates.
  8. Output ONLY structured JSON adhering strictly to this schema:
     {
       "missionTitle": "string",
       "missionDescription": "string",
       "milestones": [
         {
           "id": "ms_1",
           "title": "string",
           "description": "string",
           "order": 1,
           "tasks": [
             {
               "id": "task_m1_t1",
               "title": "string",
               "description": "string",
               "order": 1,
               "estimatedEffort": "string",
               "completionCriteria": "string",
               "isCompleted": false
             }
           ]
         }
       ]
     }`,
  formatPrompt: ({ goal, why, currentSituation, timeframe, constraints }) => {
    return `Generate a structured mission roadmap for the following goal:
    GOAL: "${goal}"
    ${why ? `WHY IT MATTERS / CONTEXT: "${why}"` : ''}
    ${currentSituation ? `CURRENT SITUATION: "${currentSituation}"` : ''}
    ${timeframe ? `TIMEFRAME: "${timeframe}"` : ''}
    ${constraints ? `CONSTRAINTS & PREFERENCES: "${constraints}"` : ''}`;
  },
};
