/**
 * One Goal Feature Types & Mission Interfaces
 */

export interface TaskItem {
  id: string;
  title: string;
  description: string;
  order: number;
  estimatedEffort: string;
  completionCriteria: string;
  isCompleted: boolean;
}

export interface MilestoneItem {
  id: string;
  title: string;
  description: string;
  order: number;
  tasks: TaskItem[];
  reflection?: string;
}

export interface MissionData {
  id: string;
  goalTitle: string;
  goalWhy?: string;
  timeframe?: string;
  constraints?: string;
  missionTitle: string;
  missionDescription: string;
  milestones: MilestoneItem[];
  createdAt: string;
  version: number;
}

export interface GoalInputParams {
  goal: string;
  why?: string;
  currentSituation?: string;
  timeframe?: string;
  constraints?: string;
}

export interface OneGoalSessionSummary {
  goalTitle: string;
  missionTitle: string;
  completedTasksCount: number;
  totalTasksCount: number;
  completedMilestonesCount: number;
  totalMilestonesCount: number;
  progressPercentage: number;
  completedAt: string;
}
