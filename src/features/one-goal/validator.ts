import { MissionData, MilestoneItem, TaskItem } from './types';

/**
 * Validates raw AI JSON payload against the MissionData contract
 */
export function validateMissionDataResponse(data: unknown): MissionData {
  if (!data || typeof data !== 'object') {
    throw new Error('Invalid AI response: Expected an object');
  }

  const obj = data as Record<string, unknown>;

  if (typeof obj.missionTitle !== 'string' || !obj.missionTitle) {
    throw new Error('Invalid AI response: Missing missionTitle string');
  }
  if (!Array.isArray(obj.milestones) || obj.milestones.length === 0) {
    throw new Error('Invalid AI response: Missing or empty milestones array');
  }

  const parseTask = (t: any, mIdx: number, tIdx: number): TaskItem => ({
    id: String(t.id || `task_m${mIdx + 1}_t${tIdx + 1}`),
    title: String(t.title || `Task ${tIdx + 1}`),
    description: String(t.description || 'Task description.'),
    order: Number(t.order || tIdx + 1),
    estimatedEffort: String(t.estimatedEffort || '30-60 mins'),
    completionCriteria: String(t.completionCriteria || 'Complete task activities.'),
    isCompleted: Boolean(t.isCompleted),
  });

  const parseMilestone = (m: any, mIdx: number): MilestoneItem => {
    const tasksRaw = Array.isArray(m.tasks) ? m.tasks : [];
    return {
      id: String(m.id || `ms_${mIdx + 1}`),
      title: String(m.title || `Milestone ${mIdx + 1}`),
      description: String(m.description || 'Milestone description.'),
      order: Number(m.order || mIdx + 1),
      tasks: tasksRaw.map((t: any, tIdx: number) => parseTask(t, mIdx, tIdx)),
      reflection: m.reflection ? String(m.reflection) : undefined,
    };
  };

  return {
    id: String(obj.id || `mission_${Date.now()}`),
    goalTitle: String(obj.goalTitle || obj.missionTitle),
    goalWhy: obj.goalWhy ? String(obj.goalWhy) : undefined,
    timeframe: obj.timeframe ? String(obj.timeframe) : undefined,
    constraints: obj.constraints ? String(obj.constraints) : undefined,
    missionTitle: String(obj.missionTitle),
    missionDescription: String(obj.missionDescription || 'Structured execution mission.'),
    milestones: obj.milestones.map(parseMilestone),
    createdAt: String(obj.createdAt || new Date().toISOString()),
    version: Number(obj.version || 1),
  };
}
